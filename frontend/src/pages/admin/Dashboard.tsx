import { useEffect, useState } from 'react';
import { ClipboardCheck, ClipboardList, IndianRupee, Store, Users, UtensilsCrossed, Clock } from 'lucide-react';
import { adminApi } from '../../services/api';
import { ErrorBox, Spinner } from '../../components/ui';
import { errMsg, fmtDate, money, STATUS_LABEL, statusColor } from '../../utils';
import type { Order } from '../../types';

export default function AdminDashboard() {
  const [s, setS] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { adminApi.stats().then((r) => setS(r.data)).catch((e) => setError(errMsg(e))); }, []);
  if (error) return <ErrorBox message={error} />;
  if (!s) return <Spinner />;
  const cards = [
    ['Restaurants', s.restaurants, Store], ['Food items', s.foodItems, UtensilsCrossed], ['Customers', s.customers, Users], ['Total orders', s.orders, ClipboardList],
    ['Pending orders', s.pendingOrders, Clock], ['Completed orders', s.completedOrders, ClipboardCheck], ['Total sales', money(s.totalSales), IndianRupee],
  ] as const;
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([l, v, I]) => (
        <div key={l} className="card flex items-center gap-4 p-5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-100 text-brand-600"><I className="h-6 w-6" /></span><div><p className="text-sm text-ink-500">{l}</p><p className="text-2xl font-extrabold">{v}</p></div></div>))}</div>
      <div className="card overflow-x-auto"><h2 className="p-5 font-bold">Recent orders</h2>
        <table className="w-full text-left text-sm"><thead className="bg-ink-100/70 text-xs uppercase text-ink-500"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Restaurant</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th></tr></thead>
          <tbody className="divide-y">{(s.recentOrders as Order[]).map((o) => <tr key={o.id}><td className="px-5 py-3 font-medium">{o.orderNo}</td><td className="px-5 py-3">{o.customerName}</td><td className="px-5 py-3">{o.restaurantName}</td><td className="px-5 py-3">{money(o.total)}</td><td className="px-5 py-3"><span className={`chip ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span></td><td className="px-5 py-3 text-ink-500">{fmtDate(o.createdAt)}</td></tr>)}
            {s.recentOrders.length === 0 && <tr><td colSpan={6} className="px-5 py-8 text-center text-ink-500">No orders yet</td></tr>}</tbody></table></div>
    </div>
  );
}
