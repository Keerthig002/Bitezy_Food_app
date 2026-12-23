import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Empty, Img, VegMark } from '../components/ui';
import { money } from '../utils';
import { Spinner } from '../components/ui';

export function Summary({ p, children }: { p: import('../types').Pricing; children?: React.ReactNode }) {
  return (
    <div className="card h-fit space-y-3 p-6">
      <h3 className="text-lg font-bold">Order summary</h3>
      <Row l="Item total" v={money(p.subtotal)} />
      <Row l="Delivery fee" v={p.deliveryFee > 0 ? money(p.deliveryFee) : 'FREE'} />
      <Row l="Taxes & charges (5%)" v={money(p.tax)} />
      {p.discount > 0 && <Row l={`Discount${p.couponCode ? ` (${p.couponCode})` : ''}`} v={`-${money(p.discount)}`} green />}
      <div className="flex justify-between border-t pt-3 text-lg font-extrabold"><span>To pay</span><span>{money(p.total)}</span></div>
      {children}
    </div>
  );
}
const Row = ({ l, v, green }: { l: string; v: string; green?: boolean }) => <div className={`flex justify-between text-sm ${green ? 'text-green-600' : 'text-ink-700'}`}><span>{l}</span><span>{v}</span></div>;

export default function Cart() {
  const { cart, setQty, clear } = useCart();
  const nav = useNavigate();
  if (!cart) return <Spinner />;
  if (cart.items.length === 0) return <Empty icon="🛒" title="Your cart is empty" hint="Add something delicious from a restaurant to get started." action={<Link to="/restaurants" className="btn-primary">Browse restaurants</Link>} />;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between"><div><h1 className="text-2xl font-extrabold">Your cart</h1><Link to={`/restaurants/${cart.restaurantId}`} className="text-sm font-medium text-brand-600">from {cart.restaurantName}</Link></div>
        <button className="btn-danger" onClick={() => window.confirm('Clear all items from your cart?') && clear()}><Trash2 className="h-4 w-4" />Clear cart</button></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          {cart.items.map((i) => (
            <div key={i.id} className="card flex items-center gap-4 p-4">
              <Img src={i.imageUrl} className="h-20 w-20 rounded-xl object-cover" />
              <div className="min-w-0 flex-1"><VegMark veg={i.veg} /><p className="font-semibold">{i.name}</p>{i.selection && <p className="text-xs text-ink-500">{i.selection}</p>}<p className="text-sm text-ink-700">{money(i.unitPrice)}</p></div>
              <div className="flex items-center rounded-xl border border-brand-200 text-brand-600">
                <button className="p-2 hover:bg-brand-50" onClick={() => setQty(i.id, i.quantity - 1)} aria-label="Decrease"><Minus className="h-4 w-4" /></button>
                <span className="w-7 text-center text-sm font-bold">{i.quantity}</span>
                <button className="p-2 hover:bg-brand-50" onClick={() => setQty(i.id, i.quantity + 1)} aria-label="Increase"><Plus className="h-4 w-4" /></button>
              </div>
              <p className="w-20 text-right font-semibold">{money(i.lineTotal)}</p>
              <button className="p-2 text-ink-500 hover:text-red-600" onClick={() => setQty(i.id, 0)} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
        <Summary p={cart.pricing}><button className="btn-primary w-full py-3" onClick={() => nav('/checkout')}>Proceed to checkout</button></Summary>
      </div>
    </div>
  );
}
