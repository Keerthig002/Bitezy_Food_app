import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MapPin, Navigation, Phone, Play, Radio, Square, Store } from 'lucide-react';
import { deliveryApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Empty, Spinner } from '../../components/ui';
import { errMsg, fmtDate, money, STATUS_LABEL, statusColor } from '../../utils';
import type { Order } from '../../types';

type Share = { orderId: number; mode: 'gps' | 'sim' } | null;

export default function DeliveryDashboard() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [share, setShare] = useState<Share>(null);
  const ordersRef = useRef<Order[]>([]);
  ordersRef.current = orders ?? [];

  const load = () => deliveryApi.orders().then((r) => setOrders(r.data)).catch((e) => toast(errMsg(e), 'error'));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []); // eslint-disable-line

  const act = async (id: number, status: string, ok: string) => {
    try { await deliveryApi.status(id, status); toast(ok); if (status === 'DELIVERED') setShare(null); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  // Location sharing: real GPS (watchPosition) or a clearly-labelled simulation along a straight line.
  useEffect(() => {
    if (!share) return;
    const o = ordersRef.current.find((x) => x.id === share.orderId);
    if (!o) return;
    if (share.mode === 'gps') {
      if (!navigator.geolocation) { toast('Geolocation is not supported on this device', 'error'); setShare(null); return; }
      let last = 0;
      const wid = navigator.geolocation.watchPosition((p) => {
        if (Date.now() - last < 4000) return;
        last = Date.now();
        deliveryApi.location(o.id, { lat: p.coords.latitude, lng: p.coords.longitude, simulated: false }).catch(() => {});
      }, (err) => { toast(`GPS error: ${err.message}`, 'error'); setShare(null); }, { enableHighAccuracy: true, maximumAge: 2000 });
      return () => navigator.geolocation.clearWatch(wid);
    }
    const from = [o.restaurantLat ?? 12.93, o.restaurantLng ?? 77.62];
    const to = [o.destLat ?? from[0] + 0.01, o.destLng ?? from[1] + 0.01];
    let step = 0; const total = 30;
    const send = () => { step = Math.min(step + 1, total); const f = step / total; deliveryApi.location(o.id, { lat: from[0] + (to[0] - from[0]) * f, lng: from[1] + (to[1] - from[1]) * f, simulated: true }).catch(() => {}); };
    send();
    const t = setInterval(() => { send(); if (step >= total) clearInterval(t); }, 3000);
    return () => clearInterval(t);
  }, [share?.orderId, share?.mode]); // eslint-disable-line

  if (!orders) return <Spinner />;
  const open = orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status));
  const done = orders.filter((o) => ['DELIVERED', 'CANCELLED'].includes(o.status));
  const nav = (lat?: number, lng?: number, addr?: string) => lat != null && lng != null ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr || '')}`;

  const Card = ({ o }: { o: Order }) => {
    const d = o.delivery!;
    const sharing = share?.orderId === o.id;
    return (
      <div className="card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><b>#{o.orderNo}</b><p className="text-xs text-ink-500">{fmtDate(o.createdAt)}</p></div>
          <div className="flex gap-2"><span className={`chip ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span><span className="chip bg-ink-100 text-ink-700">{d.status}</span></div></div>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-ink-100/70 p-3"><p className="label flex items-center gap-1"><Store className="h-3.5 w-3.5" />PICKUP</p><b>{o.restaurantName}</b><p className="text-ink-700">{o.restaurantAddress}</p><a className="mt-1 inline-flex items-center gap-1 text-brand-600" target="_blank" rel="noreferrer" href={nav(o.restaurantLat, o.restaurantLng, o.restaurantAddress)}><Navigation className="h-3.5 w-3.5" />Navigate</a></div>
          <div className="rounded-xl bg-ink-100/70 p-3"><p className="label flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />DROP</p><b>{o.customerName}</b><p className="text-ink-700">{o.address}</p><div className="mt-1 flex gap-3"><a className="inline-flex items-center gap-1 text-brand-600" target="_blank" rel="noreferrer" href={nav(o.destLat, o.destLng, o.address)}><Navigation className="h-3.5 w-3.5" />Navigate</a>{o.customerPhone && <a className="inline-flex items-center gap-1 text-brand-600" href={`tel:${o.customerPhone}`}><Phone className="h-3.5 w-3.5" />Call</a>}</div></div>
        </div>
        <p className="text-sm text-ink-700">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')} • <b>{money(o.total)}</b>{o.paymentMethod === 'COD' && o.paymentStatus === 'COD' && <span className="ml-1 font-semibold text-red-600">Collect cash</span>}</p>

        {d.status === 'ASSIGNED' && <button className="btn-primary w-full" onClick={() => act(o.id, 'ACCEPTED', 'Delivery accepted')}><CheckCircle2 className="h-4 w-4" />Accept delivery</button>}
        {d.status === 'ACCEPTED' && (o.status === 'READY_FOR_PICKUP'
          ? <button className="btn-primary w-full" onClick={() => act(o.id, 'PICKED_UP', 'Marked as picked up')}>Mark as picked up</button>
          : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">Waiting for the restaurant to mark the order Ready for Pickup (currently: {STATUS_LABEL[o.status]}).</p>)}
        {d.status === 'PICKED_UP' && <button className="btn-primary w-full" onClick={() => act(o.id, 'DELIVERED', 'Order delivered')}><CheckCircle2 className="h-4 w-4" />Mark as delivered</button>}

        {['ACCEPTED', 'PICKED_UP'].includes(d.status) && (
          <div className="rounded-xl border border-dashed border-brand-300 p-3">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Radio className={`h-4 w-4 ${sharing ? 'animate-pulse text-green-600' : 'text-ink-500'}`} />Live location {sharing ? (share!.mode === 'gps' ? '— sharing real GPS' : '— sharing SIMULATED position') : '— off'}</p>
            {sharing ? <button className="btn-danger" onClick={() => setShare(null)}><Square className="h-4 w-4" />Stop sharing</button> : (
              <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => setShare({ orderId: o.id, mode: 'gps' })}><Navigation className="h-4 w-4" />Share GPS location</button>
                <button className="btn-outline" onClick={() => setShare({ orderId: o.id, mode: 'sim' })}><Play className="h-4 w-4" />Simulate movement (test)</button></div>)}
            <p className="mt-2 text-xs text-ink-500">Simulation moves along a straight line from the restaurant to the customer and is labelled “Simulated” for the customer. Real GPS needs HTTPS and location permission.</p>
          </div>)}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">My deliveries</h1>
      {open.length === 0 ? <Empty icon="🛵" title="No active deliveries" hint="New assignments from the admin will show up here automatically." /> : open.map((o) => <Card key={o.id} o={o} />)}
      {done.length > 0 && <div><h2 className="mb-3 font-bold">History</h2><div className="card divide-y text-sm">{done.map((o) => <div key={o.id} className="flex justify-between p-3"><span>#{o.orderNo} • {o.restaurantName}</span><span className={`chip ${statusColor(o.status)}`}>{STATUS_LABEL[o.status]}</span></div>)}</div></div>}
    </div>
  );
}
