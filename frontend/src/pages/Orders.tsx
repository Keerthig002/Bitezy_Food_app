import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../services/api';
import { Empty, ErrorBox, Img, Spinner } from '../components/ui';
import { errMsg, fmtDate, money, STATUS_LABEL, statusColor } from '../utils';
import type { Order } from '../types';

export default function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { orderApi.list().then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e))); }, []);
  if (error) return <ErrorBox message={error} />;
  if (!orders) return <Spinner />;
  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold">My orders</h1>
      {orders.length === 0 ? <Empty icon="🧾" title="No orders yet" hint="Your past and current orders will appear here." action={<Link to="/restaurants" className="btn-primary">Order now</Link>} /> :
        <div className="space-y-4">{orders.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="card flex gap-4 p-4 transition hover:shadow-lift">
            <Img src={o.restaurantImage} className="hidden h-20 w-20 rounded-xl object-cover sm:block" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{o.restaurantName}</h3><span className={`chip ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span></div>
              <p className="text-xs text-ink-500">#{o.orderNo} • {fmtDate(o.createdAt)}</p>
              <p className="mt-1 line-clamp-1 text-sm text-ink-700">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
              <div className="mt-2 flex items-center justify-between text-sm"><span className="text-ink-500">Payment: {o.paymentStatus.replace('_', ' ')}</span><b>{money(o.total)}</b></div>
            </div>
          </Link>))}</div>}
    </div>
  );
}
