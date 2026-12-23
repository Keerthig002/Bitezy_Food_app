import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Phone, Star } from 'lucide-react';
import { orderApi } from '../services/api';
import { useCustomerOrder } from '../hooks/useCustomerOrder';
import { useToast } from '../context/ToastContext';
import TrackingMap from '../components/TrackingMap';
import { ErrorBox, Spinner } from '../components/ui';
import { errMsg, fmtDate, money, STATUS_LABEL, STATUS_STEPS, statusColor } from '../utils';

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [live, setLive] = useState<{ pos: [number, number]; simulated: boolean; at: string } | null>(null);
  const [eta, setEta] = useState<{ min: number; km: number } | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const { order: o, setOrder: setO, error, load } = useCustomerOrder(id,
    d => setLive({ pos: [d.lat, d.lng], simulated: !!d.simulated, at: d.at }));
  if (error) return <ErrorBox message={error} retry={load} />;
  if (!o) return <Spinner />;

  const d = o.delivery;
  const partner: [number, number] | null = live?.pos ?? (d?.lat != null && d?.lng != null ? [d.lat, d.lng] : null);
  const simulated = live ? live.simulated : !!d?.simulated;
  const step = STATUS_STEPS.indexOf(o.status);
  const dest: [number, number] | null = o.destLat != null && o.destLng != null ? [o.destLat, o.destLng] : null;
  const rest: [number, number] | null = o.restaurantLat != null && o.restaurantLng != null ? [o.restaurantLat, o.restaurantLng] : null;
  const canCancel = ['PENDING_PAYMENT', 'PLACED', 'CONFIRMED'].includes(o.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Order #{o.orderNo}</h1><p className="text-sm text-ink-500">{o.restaurantName} • {fmtDate(o.createdAt)}</p></div>
        <span className={`chip px-4 py-1.5 text-sm ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span>
      </div>

      {o.status === 'CANCELLED' ? (
        <div className="card p-6 text-sm text-red-700">This order was cancelled.{o.paymentStatus === 'REFUND_PENDING' && ' Your refund is pending and will be processed by our team.'}</div>
      ) : (
        <div className="card overflow-x-auto p-6"><ol className="flex min-w-[34rem] items-start justify-between">
          {STATUS_STEPS.map((s, i) => (
            <li key={s} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span className={`absolute right-1/2 top-4 h-1 w-full -translate-y-1/2 ${i <= step ? 'bg-brand-500' : 'bg-ink-300'}`} />}
              <span className={`relative z-10 grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i <= step ? 'bg-brand-500 text-white' : 'bg-ink-100 text-ink-500'} ${i === step ? 'ring-4 ring-brand-200' : ''}`}>{i < step ? <Check className="h-4 w-4" /> : i + 1}</span>
              <span className={`mt-2 text-xs font-medium ${i <= step ? 'text-ink-900' : 'text-ink-500'}`}>{STATUS_LABEL[s]}</span>
            </li>))}
        </ol></div>
      )}

      {o.status === 'OUT_FOR_DELIVERY' && (
        <div className="card space-y-3 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">Live delivery tracking</h2>
            {eta && <span className="chip bg-blue-100 text-blue-700">~{eta.min} min • {eta.km} km away</span>}
          </div>
          {d && <p className="flex items-center gap-2 text-sm">🛵 <b>{d.partnerName}</b> is delivering your order{d.partnerPhone && <a href={`tel:${d.partnerPhone}`} className="ml-2 inline-flex items-center gap-1 text-brand-600"><Phone className="h-3.5 w-3.5" />Call</a>}</p>}
          {partner ? <>
            <TrackingMap dest={dest} restaurant={rest} partner={partner} onEta={(min, km) => setEta({ min, km })} />
            <p className="text-xs text-ink-500">{simulated ? <span className="font-semibold text-amber-600">⚠ Simulated location (test mode), not a real GPS position.</span> : 'Live GPS location shared by the delivery partner.'}</p>
          </> : <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-700">Waiting for the delivery partner to share their location…</div>}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-3 p-6">
          <h2 className="font-bold">Items</h2>
          {o.items.map((i, k) => <div key={k} className="flex justify-between text-sm"><span>{i.quantity} × {i.name}{i.selection && <span className="block text-xs text-ink-500">{i.selection}</span>}</span><span>{money(i.price * i.quantity)}</span></div>)}
          <div className="space-y-1 border-t pt-3 text-sm text-ink-700">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(o.subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{money(o.deliveryFee)}</span></div>
            <div className="flex justify-between"><span>Taxes</span><span>{money(o.tax)}</span></div>
            {o.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount {o.couponCode && `(${o.couponCode})`}</span><span>-{money(o.discount)}</span></div>}
            <div className="flex justify-between border-t pt-2 text-base font-extrabold text-ink-900"><span>Total</span><span>{money(o.total)}</span></div>
          </div>
        </div>
        <div className="card space-y-3 p-6 text-sm">
          <h2 className="font-bold">Details</h2>
          {d && o.status !== 'CANCELLED' && <div><p className="label">Delivery partner</p>{d.partnerName} • {d.status.replace('_', ' ')}</div>}
          <div><p className="label">Delivery address</p>{o.address}</div>
          <div><p className="label">Payment</p>{o.paymentMethod === 'COD' ? 'Cash on delivery' : 'Online'} • {o.paymentStatus.replace('_', ' ')}</div>
          <div><p className="label">Restaurant</p><Link className="font-medium text-brand-600" to={`/restaurants/${o.restaurantId}`}>{o.restaurantName}</Link></div>
          {canCancel && <button className="btn-danger" onClick={async () => { if (!window.confirm('Cancel this order?')) return; try { setO((await orderApi.cancel(o.id)).data); toast('Order cancelled'); } catch (e) { toast(errMsg(e), 'error'); } }}>Cancel order</button>}
        </div>
      </div>

      {o.status === 'DELIVERED' && !o.reviewed && (
        <div className="card space-y-3 p-6"><h2 className="font-bold">Rate your experience</h2>
          <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star className={`h-7 w-7 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-ink-300'}`} /></button>)}</div>
          <textarea className="input" rows={2} placeholder="Tell us more (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
          <button className="btn-primary" onClick={async () => { try { await orderApi.review(o.id, { rating, comment }); toast('Thanks for your feedback!'); load(); } catch (e) { toast(errMsg(e), 'error'); } }}>Submit review</button></div>
      )}
    </div>
  );
}
