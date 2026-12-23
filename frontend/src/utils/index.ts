import { API_ORIGIN } from '../services/api';

export const money = (n: number | string | undefined | null) => {
  const v = Number(n ?? 0);
  return '₹' + (Number.isInteger(v) ? v.toString() : v.toFixed(2));
};

export const errMsg = (e: any) => e?.response?.data?.message || (e?.code === 'ERR_NETWORK'
  ? 'Cannot reach the Bitezy server. Check your connection and try again.'
  : e?.message || 'Something went wrong');

const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6d5"/><stop offset="1" stop-color="#fda673"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="50%" y="52%" font-size="72" text-anchor="middle" dominant-baseline="middle">🍽️</text></svg>`
  );

export const imgUrl = (u?: string | null) => {
  if (!u) return PLACEHOLDER;
  if (/^(https?:|data:)/.test(u)) return u;
  return API_ORIGIN + u;
};
export const fallbackImg = PLACEHOLDER;

export const STATUS_STEPS = ['PLACED', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'];
export const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: 'Awaiting Payment', PLACED: 'Order Placed', CONFIRMED: 'Order Confirmed', PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for Pickup', OUT_FOR_DELIVERY: 'Out for Delivery', DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
};
export const statusColor = (s: string) =>
  s === 'DELIVERED' ? 'bg-green-100 text-green-700' : s === 'CANCELLED' ? 'bg-red-100 text-red-700' : s === 'OUT_FOR_DELIVERY' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700';

export const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '');

export function parseGroups(json?: string) {
  try { return json ? (JSON.parse(json) as import('../types').CustomizationGroup[]) : []; } catch { return []; }
}
