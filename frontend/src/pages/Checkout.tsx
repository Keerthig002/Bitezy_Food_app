import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Plus, Tag } from 'lucide-react';
import { addressApi, cartApi, catalogApi, orderApi, paymentApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import AddressForm from '../components/AddressForm';
import { Empty, Modal, Spinner } from '../components/ui';
import { Summary } from './Cart';
import { errMsg, money } from '../utils';
import type { Address, Coupon, Pricing } from '../types';

function loadRazorpay(): Promise<boolean> {
  return new Promise((res) => {
    if ((window as any).Razorpay) return res(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => res(true); s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refresh } = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const [addrs, setAddrs] = useState<Address[] | null>(null);
  const [addrId, setAddrId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState('');
  const [couponErr, setCouponErr] = useState('');
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [method, setMethod] = useState<'ONLINE' | 'COD'>('ONLINE');
  const [busy, setBusy] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<number | null>(null);

  useEffect(() => { addressApi.list().then((r) => { setAddrs(r.data); setAddrId((r.data.find((a: Address) => a.defaultAddress) ?? r.data[0])?.id ?? null); }); catalogApi.coupons().then((r) => setCoupons(r.data)).catch(() => {}); }, []);
  const quote = async (c: string) => {
    try { const r = await cartApi.quote(c || undefined); setPricing(r.data); setCouponErr(''); setApplied(c); if (c) toast(r.data.couponMessage || 'Coupon applied'); }
    catch (e: any) { setCouponErr(errMsg(e)); if (c) { const r = await cartApi.quote().catch(() => null); if (r) setPricing(r.data); setApplied(''); } }
  };
  useEffect(() => { if (cart && cart.items.length) quote(applied); /* eslint-disable-next-line */ }, [cart?.count]);
  useEffect(() => { setPendingOrder(null); }, [addrId, applied, method]);

  if (!cart || addrs === null) return <Spinner />;
  if (cart.items.length === 0) return <Empty icon="🛒" title="Your cart is empty" action={<Link to="/restaurants" className="btn-primary">Browse restaurants</Link>} />;
  const p = pricing ?? cart.pricing;

  const pay = async () => {
    if (!addrId) { toast('Please select or add a delivery address', 'error'); return; }
    setBusy(true);
    try {
      let orderId = pendingOrder;
      if (!orderId) { orderId = (await orderApi.place({ addressId: addrId, couponCode: applied || undefined, paymentMethod: method })).data.id as number; setPendingOrder(orderId); }
      if (method === 'COD') { await refresh(); nav(`/order-success/${orderId}`); return; }

      if (!(await loadRazorpay())) throw new Error('Could not load Razorpay. Check your internet connection.');
      const info = (await paymentApi.create(orderId)).data;
      const oid = orderId;
      const rzp = new (window as any).Razorpay({
        key: info.keyId, amount: info.amount, currency: info.currency, order_id: info.razorpayOrderId, name: 'Bitezy', description: `Order ${info.orderNo}`,
        prefill: { name: info.name, email: info.email, contact: info.phone || '' }, theme: { color: '#f95716' },
        handler: async (resp: any) => {
          try {
            await paymentApi.verify({ orderId: oid, razorpayOrderId: resp.razorpay_order_id, razorpayPaymentId: resp.razorpay_payment_id, razorpaySignature: resp.razorpay_signature });
            await refresh(); nav(`/order-success/${oid}`);
          } catch (e) { toast(errMsg(e), 'error'); setBusy(false); }
        },
        modal: { ondismiss: async () => { await paymentApi.failed(oid, 'cancelled').catch(() => {}); toast('Payment cancelled. You can try again.', 'info'); setBusy(false); } },
      });
      rzp.on('payment.failed', async (r: any) => { await paymentApi.failed(oid, r?.error?.description).catch(() => {}); toast(r?.error?.description || 'Payment failed. Please try again.', 'error'); setBusy(false); });
      rzp.open();
    } catch (e) { toast(errMsg(e), 'error'); setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-extrabold">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <section className="card p-6"><h2 className="mb-1 font-bold">Customer</h2><p className="text-sm text-ink-700">{user?.name} • {user?.email}{user?.phone ? ` • ${user.phone}` : ''}</p></section>

          <section className="card p-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Delivery address</h2><button className="btn-outline py-1.5" onClick={() => setAdding(true)}><Plus className="h-4 w-4" />Add new</button></div>
            {addrs.length === 0 ? <p className="text-sm text-ink-500">You have no saved addresses yet. Add one to continue.</p> :
              <div className="grid gap-3 sm:grid-cols-2">{addrs.map((a) => (
                <label key={a.id} className={`cursor-pointer rounded-xl border p-4 text-sm transition ${addrId === a.id ? 'border-brand-500 bg-brand-50' : 'border-ink-300 hover:border-brand-300'}`}>
                  <input type="radio" className="mr-2 accent-brand-500" checked={addrId === a.id} onChange={() => setAddrId(a.id)} /><b>{a.label || 'Address'}</b>{a.defaultAddress && <span className="chip ml-2 bg-brand-100 text-brand-700">Default</span>}
                  <p className="mt-1 text-ink-700">{[a.line1, a.line2, `${a.city} - ${a.pincode}`].filter(Boolean).join(', ')}</p>
                  {(a.lat == null || a.lng == null) && <p className="mt-1 text-xs text-amber-600">No map coordinates saved: live tracking will show only the rider.</p>}
                </label>))}</div>}
          </section>

          <section className="card p-6">
            <h2 className="mb-3 font-bold">Apply coupon</h2>
            <div className="flex gap-2"><input className="input uppercase" placeholder="Enter coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
              <button className="btn-primary" onClick={() => quote(code.trim())} disabled={!code.trim()}>Apply</button>
              {applied && <button className="btn-outline" onClick={() => { setCode(''); quote(''); }}>Remove</button>}</div>
            {couponErr && <p className="mt-2 text-sm text-red-600">{couponErr}</p>}
            {applied && pricing?.couponMessage && <p className="mt-2 text-sm text-green-600">{pricing.couponMessage}</p>}
            {coupons.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{coupons.map((c) => (
              <button key={c.id} onClick={() => { setCode(c.code); quote(c.code); }} className="chip border border-dashed border-brand-300 bg-brand-50 px-3 py-1.5 text-brand-700" title={c.description}><Tag className="h-3 w-3" />{c.code} • min {money(c.minOrder)}</button>))}</div>}
          </section>

          <section className="card p-6">
            <h2 className="mb-3 font-bold">Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {([['ONLINE', 'Pay online (Razorpay)', 'UPI, cards, netbanking, wallets', CreditCard], ['COD', 'Cash on delivery', 'Pay when your food arrives', Banknote]] as const).map(([v, t, d, I]) => (
                <label key={v} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${method === v ? 'border-brand-500 bg-brand-50' : 'border-ink-300'}`}>
                  <input type="radio" className="accent-brand-500" checked={method === v} onChange={() => setMethod(v)} /><I className="h-5 w-5 text-brand-600" /><span><b className="block text-sm">{t}</b><span className="text-xs text-ink-500">{d}</span></span></label>))}
            </div>
          </section>
        </div>

        <Summary p={p}>
          <button className="btn-primary w-full py-3 text-base" disabled={busy} onClick={pay}>{busy ? 'Processing…' : method === 'COD' ? `Place order • ${money(p.total)}` : `Pay ${money(p.total)}`}</button>
          <p className="text-center text-xs text-ink-500">Amounts are recalculated securely on the server.</p>
        </Summary>
      </div>
      {adding && <Modal title="Add delivery address" onClose={() => setAdding(false)}><AddressForm onCancel={() => setAdding(false)} onSaved={async (a) => { const r = await addressApi.list(); setAddrs(r.data); setAddrId(a.id); setAdding(false); }} /></Modal>}
    </div>
  );
}
