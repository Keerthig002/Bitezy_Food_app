import { useCallback, useEffect, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Empty, ErrorBox, Modal, Spinner } from '../../components/ui';
import { errMsg, fmtDate, money, STATUS_LABEL, statusColor } from '../../utils';
import type { Order } from '../../types';

const NEXT: Record<string, string[]> = {
  PLACED: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['PREPARING', 'CANCELLED'], PREPARING: ['READY_FOR_PICKUP', 'CANCELLED'],
  READY_FOR_PICKUP: ['OUT_FOR_DELIVERY', 'CANCELLED'], OUT_FOR_DELIVERY: ['DELIVERED'],
};
const FILTERS = ['ALL', 'PLACED', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export default function AdminOrders() {
  const toast = useToast();
  const [data, setData] = useState<{ items: Order[]; totalPages: number } | null>(null);
  const [partners, setPartners] = useState<{ id: number; name: string }[]>([]);
  const [partnerError, setPartnerError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<number | null>(null);
  const request = useRef(0);
  const [status, setStatus] = useState('ALL');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [viewId, setViewId] = useState<number | null>(null);
  const view = data?.items.find(o => o.id === viewId);

  const load = useCallback(async () => {
    const id = ++request.current;
    try {
      const r = await adminApi.list('orders', { status, q, page, size: 15 });
      if (id !== request.current) return;
      setError('');
      if (page > 0 && page >= r.data.totalPages) setPage(Math.max(0, r.data.totalPages - 1));
      else setData(r.data);
    } catch (e) { if (id === request.current) setError(errMsg(e)); }
  }, [status, q, page]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => { clearInterval(timer); request.current++; };
  }, [load]);
  const loadPartners = () => adminApi.list('delivery-partners')
    .then(r => { setPartners(r.data); setPartnerError(''); })
    .catch(e => setPartnerError(errMsg(e)));
  useEffect(() => { loadPartners(); }, []);

  const act = async (id: number, fn: () => Promise<{ data: Order }>, ok: string) => {
    setBusy(id);
    try {
      const { data: updated } = await fn();
      setData(old => old && ({ ...old, items: old.items.map(o => o.id === id ? updated : o) }));
      toast(ok);
      await load();
    } catch (e) { toast(errMsg(e), 'error'); }
    finally { setBusy(null); }
  };
  const changeStatus = (o: Order, next: string) => {
    if (!next || (next === 'CANCELLED' && !window.confirm('Cancel this order?'))) return;
    act(o.id, () => adminApi.setStatus(o.id, next), STATUS_LABEL[next]);
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold">Orders</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input w-60" placeholder="Search order no, customer, restaurant" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
        <select className="input w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>{FILTERS.map((f) => <option key={f} value={f}>{f === 'ALL' ? 'All statuses' : STATUS_LABEL[f]}</option>)}</select>
      </div>
      {partnerError && <ErrorBox message={`Could not load delivery partners. ${partnerError}`} retry={loadPartners} />}
      {error ? <ErrorBox message={error} retry={load} /> : !data ? <Spinner /> : data.items.length === 0 ? <Empty icon="🧾" title="No orders found" /> : (
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-ink-100/70 text-xs uppercase text-ink-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Restaurant</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Delivery</th><th /></tr></thead>
          <tbody className="divide-y">{data.items.map((o) => (
            <tr key={o.id} className="align-middle hover:bg-brand-50/40">
              <td className="px-4 py-3"><b>{o.orderNo}</b><p className="text-xs text-ink-500">{fmtDate(o.createdAt)}</p></td>
              <td className="px-4 py-3">{o.customerName}</td><td className="px-4 py-3">{o.restaurantName}</td><td className="px-4 py-3 font-semibold">{money(o.total)}</td>
              <td className="px-4 py-3 text-xs">{o.paymentMethod}<br />{o.paymentStatus.replace('_', ' ')}</td>
              <td className="px-4 py-3"><span className={`chip ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span>
                {o.status === 'PLACED' && <button disabled={busy !== null} className="btn-primary mt-2 py-1 text-xs" onClick={() => changeStatus(o, 'CONFIRMED')}>Confirm order</button>}
                {NEXT[o.status] && <select disabled={busy !== null} aria-label={`Status for ${o.orderNo}`} className="input mt-1 w-40 py-1 text-xs" value="" onChange={(e) => changeStatus(o, e.target.value)}>
                  <option value="">Change status…</option>{NEXT[o.status].map((n) => <option key={n} value={n}>{STATUS_LABEL[n]}</option>)}</select>}</td>
              <td className="px-4 py-3">
                {['PLACED', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'].includes(o.status) && (!o.delivery || ['ASSIGNED', 'ACCEPTED'].includes(o.delivery.status)) ? (
                  <><select aria-label={`Delivery partner for ${o.orderNo}`} disabled={busy !== null || !partners.length} className="input w-40 py-1 text-xs" value={o.delivery?.partnerId ?? ''} onChange={(e) => {
                    const partnerId = Number(e.target.value);
                    if (partnerId) act(o.id, () => adminApi.assign(o.id, partnerId), 'Delivery partner assigned');
                  }}>
                    <option value="" disabled>{partners.length ? 'Assign partner…' : 'No partners available'}</option>{partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
                    {o.delivery && <p className="mt-1 text-xs text-ink-500">{o.delivery.status}</p>}</>
                ) : o.delivery ? <span className="text-xs">{o.delivery.partnerName}<br /><span className="text-ink-500">{o.delivery.status}</span></span> : '—'}</td>
              <td className="px-4 py-3"><button className="btn-ghost" aria-label={`View ${o.orderNo}`} onClick={() => setViewId(o.id)}><Eye className="h-4 w-4" /></button></td>
            </tr>))}</tbody></table></div>)}
      {data && data.totalPages > 1 && <div className="mt-4 flex items-center justify-center gap-3 text-sm"><button className="btn-outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1} of {data.totalPages}</span><button className="btn-outline" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button></div>}

      {view && <Modal title={`Order ${view.orderNo}`} onClose={() => setViewId(null)}>
        <div className="space-y-3 text-sm">
          <p>{STATUS_LABEL[view.status]} • {view.delivery ? `${view.delivery.partnerName} (${view.delivery.status})` : 'No partner assigned'}</p>
          <p><b>{view.customerName}</b> {view.customerPhone && `• ${view.customerPhone}`}</p><p className="text-ink-700">{view.address}</p>
          <ul className="divide-y rounded-xl border">{view.items.map((i, k) => <li key={k} className="flex justify-between px-3 py-2"><span>{i.quantity} × {i.name}{i.selection && <em className="block text-xs text-ink-500">{i.selection}</em>}</span><span>{money(i.price * i.quantity)}</span></li>)}</ul>
          <div className="space-y-1"><div className="flex justify-between"><span>Subtotal</span><span>{money(view.subtotal)}</span></div><div className="flex justify-between"><span>Delivery</span><span>{money(view.deliveryFee)}</span></div><div className="flex justify-between"><span>Tax</span><span>{money(view.tax)}</span></div>
            {view.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount ({view.couponCode})</span><span>-{money(view.discount)}</span></div>}<div className="flex justify-between border-t pt-2 font-extrabold"><span>Total</span><span>{money(view.total)}</span></div></div>
          {view.paymentStatus === 'REFUND_PENDING' && <p className="rounded-xl bg-amber-50 p-3 text-amber-700">A refund is pending for this order. Issue it from your Razorpay dashboard.</p>}
        </div></Modal>}
    </div>
  );
}
