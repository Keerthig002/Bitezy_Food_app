import { FormEvent, useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Empty, Modal, Spinner } from '../../components/ui';
import { errMsg, fmtDate, money, STATUS_LABEL, statusColor } from '../../utils';
import type { Order } from '../../types';

export function AdminCustomers() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [sel, setSel] = useState<{ c: any; orders: Order[] } | null>(null);
  useEffect(() => { adminApi.list('customers').then((r) => setRows(r.data)); }, []);
  if (!rows) return <Spinner />;
  return (
    <div><h1 className="mb-6 text-2xl font-extrabold">Customers</h1>
      {rows.length === 0 ? <Empty icon="👥" title="No customers yet" /> : <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="bg-ink-100/70 text-xs uppercase text-ink-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Orders</th><th className="px-4 py-3">Spent</th><th /></tr></thead>
        <tbody className="divide-y">{rows.map((c) => <tr key={c.id}><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3">{c.email}</td><td className="px-4 py-3">{c.phone}</td><td className="px-4 py-3 text-ink-500">{fmtDate(c.joinedAt)}</td><td className="px-4 py-3">{c.orderCount}</td><td className="px-4 py-3">{money(c.totalSpent)}</td>
          <td className="px-4 py-3"><button className="btn-outline py-1.5" onClick={async () => setSel({ c, orders: (await adminApi.list(`customers/${c.id}/orders`)).data })}>Orders</button></td></tr>)}</tbody></table></div>}
      {sel && <Modal wide title={`${sel.c.name}’s orders`} onClose={() => setSel(null)}>{sel.orders.length === 0 ? <p className="text-sm text-ink-500">No orders yet.</p> :
        <ul className="divide-y text-sm">{sel.orders.map((o) => <li key={o.id} className="flex flex-wrap justify-between gap-2 py-3"><span><b>{o.orderNo}</b> • {o.restaurantName}<br /><span className="text-xs text-ink-500">{fmtDate(o.createdAt)} • {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</span></span><span className="text-right"><b>{money(o.total)}</b><br /><span className={`chip ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span></span></li>)}</ul>}</Modal>}
    </div>
  );
}

export function AdminDelivery() {
  const toast = useToast();
  const [partners, setPartners] = useState<any[] | null>(null);
  const [active, setActive] = useState<any[]>([]);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const load = () => { adminApi.list('delivery-partners').then((r) => setPartners(r.data)); adminApi.list('deliveries/active').then((r) => setActive(r.data)); };
  useEffect(() => { load(); const t = setInterval(() => adminApi.list('deliveries/active').then((r) => setActive(r.data)), 10000); return () => clearInterval(t); }, []);
  const add = async (e: FormEvent) => { e.preventDefault(); try { await adminApi.create('delivery-partners', f); toast('Delivery partner created'); setAdding(false); setF({ name: '', email: '', phone: '', password: '' }); load(); } catch (e2) { toast(errMsg(e2), 'error'); } };
  if (!partners) return <Spinner />;
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-extrabold">Delivery management</h1><button className="btn-primary" onClick={() => setAdding(true)}>Add delivery partner</button></div>
      <section><h2 className="mb-3 font-bold">Active deliveries</h2>
        {active.length === 0 ? <div className="card p-6 text-sm text-ink-500">No active deliveries. Assign partners from the Orders page.</div> : <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-ink-100/70 text-xs uppercase text-ink-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Partner</th><th className="px-4 py-3">Delivery</th><th className="px-4 py-3">Order status</th><th className="px-4 py-3">Last location</th></tr></thead>
          <tbody className="divide-y">{active.map((a) => <tr key={a.orderId}><td className="px-4 py-3 font-medium">{a.orderNo}</td><td className="px-4 py-3">{a.partnerName}</td><td className="px-4 py-3">{a.status}</td><td className="px-4 py-3">{STATUS_LABEL[a.orderStatus]}</td>
            <td className="px-4 py-3">{a.lat != null ? <a className="inline-flex items-center gap-1 text-brand-600" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${a.lat}&mlon=${a.lng}#map=16/${a.lat}/${a.lng}`}><MapPin className="h-4 w-4" />{fmtDate(a.lastUpdate)}{a.simulated && ' (simulated)'}</a> : <span className="text-ink-500">Not sharing</span>}</td></tr>)}</tbody></table></div>}</section>
      <section><h2 className="mb-3 font-bold">Delivery partners</h2>
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-ink-100/70 text-xs uppercase text-ink-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Phone</th></tr></thead>
          <tbody className="divide-y">{partners.map((p) => <tr key={p.id}><td className="px-4 py-3 font-medium">{p.name}</td><td className="px-4 py-3">{p.email}</td><td className="px-4 py-3">{p.phone}</td></tr>)}{partners.length === 0 && <tr><td colSpan={3} className="px-4 py-6 text-center text-ink-500">No delivery partners yet</td></tr>}</tbody></table></div></section>
      {adding && <Modal title="Add delivery partner" onClose={() => setAdding(false)}><form onSubmit={add} className="space-y-3">
        {(['name', 'email', 'phone', 'password'] as const).map((k) => <div key={k}><label className="label capitalize">{k}</label><input required={k !== 'phone'} type={k === 'password' ? 'password' : k === 'email' ? 'email' : 'text'} minLength={k === 'password' ? 6 : undefined} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>)}
        <button className="btn-primary w-full">Create</button></form></Modal>}
    </div>
  );
}
