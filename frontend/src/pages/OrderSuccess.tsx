import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ErrorBox, Spinner } from '../components/ui';
import { money, STATUS_LABEL } from '../utils';
import { useCustomerOrder } from '../hooks/useCustomerOrder';

export default function OrderSuccess() {
  const { id } = useParams();
  const { order: o, error, load } = useCustomerOrder(id);
  if (error) return <ErrorBox message={error} retry={load} />;
  if (!o) return <Spinner />;
  const pending = o.status === 'PLACED' || o.status === 'PENDING_PAYMENT';
  return (
    <div className="mx-auto max-w-lg px-4 py-14 text-center">
      {pending ? <Clock className="mx-auto h-20 w-20 text-amber-500" /> : o.status === 'CANCELLED'
        ? <XCircle className="mx-auto h-20 w-20 text-red-500" />
        : <CheckCircle2 className="mx-auto h-20 w-20 animate-fade-up text-green-500" />}
      <h1 aria-live="polite" className="mt-4 text-3xl font-extrabold">{STATUS_LABEL[o.status]}</h1>
      <p className="mt-2 text-ink-500">{o.status === 'PLACED' ? `Waiting for ${o.restaurantName} to confirm your order.` : o.restaurantName}</p>
      <div className="card mt-8 space-y-2 p-6 text-left text-sm">
        <div className="flex justify-between"><span className="text-ink-500">Order ID</span><b>{o.orderNo}</b></div>
        <div className="flex justify-between"><span className="text-ink-500">Amount</span><b>{money(o.total)}</b></div>
        <div className="flex justify-between"><span className="text-ink-500">Payment</span><b>{o.paymentMethod === 'COD' ? 'Cash on delivery' : o.paymentStatus === 'PAID' ? 'Paid online' : o.paymentStatus}</b></div>
        <div className="flex justify-between"><span className="text-ink-500">Deliver to</span><b className="max-w-[60%] text-right">{o.address}</b></div>
      </div>
      <div className="mt-8 flex justify-center gap-3"><Link to={`/orders/${o.id}`} className="btn-primary">Track order</Link><Link to="/" className="btn-outline">Continue browsing</Link></div>
    </div>
  );
}
