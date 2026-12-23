import { useEffect, useState } from 'react';
import CrudPage, { Field } from '../../components/CrudPage';
import { Img, Spinner } from '../../components/ui';
import { adminApi, catalogApi } from '../../services/api';
import { fmtDate, money } from '../../utils';

const pill = (on: boolean, yes: string, no: string) => <span className={`chip ${on ? 'bg-green-100 text-green-700' : 'bg-ink-100 text-ink-500'}`}>{on ? yes : no}</span>;
const nameCell = (r: any) => <div className="flex items-center gap-3"><Img src={r.imageUrl} className="h-10 w-10 rounded-lg object-cover" /><span className="font-medium">{r.name}</span></div>;

export function AdminRestaurants() {
  const fields: Field[] = [
    { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'cuisines', label: 'Cuisines (comma separated)', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'textarea' }, { name: 'imageUrl', label: 'Card image', type: 'image' }, { name: 'bannerUrl', label: 'Banner image', type: 'image' },
    { name: 'addressLine', label: 'Address', type: 'text' }, { name: 'city', label: 'City', type: 'text' },
    { name: 'lat', label: 'Latitude', type: 'number', step: 'any', help: 'Used as the pickup point on the tracking map' }, { name: 'lng', label: 'Longitude', type: 'number', step: 'any' },
    { name: 'deliveryFee', label: 'Delivery fee (₹)', type: 'number', step: '0.01' }, { name: 'deliveryTimeMin', label: 'Delivery time (min)', type: 'number' },
    { name: 'ratingAvg', label: 'Rating (0-5)', type: 'number', step: '0.1' }, { name: 'offer', label: 'Offer text', type: 'text' },
    { name: 'vegOnly', label: 'Pure veg restaurant', type: 'checkbox' }, { name: 'available', label: 'Available / open', type: 'checkbox' },
  ];
  return <CrudPage title="Restaurants" path="restaurants" fields={fields} defaults={{ available: true, deliveryFee: 30, deliveryTimeMin: 30, ratingAvg: 4, vegOnly: false }}
    columns={[{ label: 'Restaurant', render: nameCell }, { label: 'Cuisines', render: (r) => r.cuisines }, { label: 'City', render: (r) => r.city }, { label: 'Rating', render: (r) => r.ratingAvg?.toFixed(1) },
      { label: 'Fee / Time', render: (r) => `${money(r.deliveryFee)} / ${r.deliveryTimeMin}m` }, { label: 'Status', render: (r) => pill(r.available, 'Open', 'Closed') }]} />;
}

export function AdminFoods() {
  const [opts, setOpts] = useState<{ rest: any[]; cat: any[] } | null>(null);
  useEffect(() => { Promise.all([adminApi.list('restaurants'), catalogApi.categories()]).then(([a, b]) => setOpts({ rest: a.data, cat: b.data })); }, []);
  if (!opts) return <Spinner />;
  const fields: Field[] = [
    { name: 'restaurantId', label: 'Restaurant', type: 'select', required: true, options: opts.rest.map((r) => ({ value: r.id, label: r.name })) },
    { name: 'categoryId', label: 'Category', type: 'select', required: true, options: opts.cat.map((c) => ({ value: c.id, label: c.name })) },
    { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'price', label: 'Price (₹)', type: 'number', step: '0.01', required: true },
    { name: 'description', label: 'Description', type: 'textarea' }, { name: 'imageUrl', label: 'Image', type: 'image' },
    { name: 'customizations', label: 'Customisation options (JSON, optional)', type: 'textarea', help: 'e.g. [{"name":"Size","required":true,"options":[{"label":"Regular","price":0},{"label":"Large","price":60}]}]' },
    { name: 'veg', label: 'Vegetarian', type: 'checkbox' }, { name: 'available', label: 'Available', type: 'checkbox' },
  ];
  const validate = (v: any) => { if (!v.customizations) return null; try { if (!Array.isArray(JSON.parse(v.customizations))) return 'Customisations must be a JSON array'; return null; } catch { return 'Customisations is not valid JSON'; } };
  return <CrudPage title="Food items" path="foods" fields={fields} validate={validate} defaults={{ veg: true, available: true }}
    columns={[{ label: 'Item', render: nameCell }, { label: 'Restaurant', render: (r) => r.restaurantName }, { label: 'Category', render: (r) => r.categoryName }, { label: 'Price', render: (r) => money(r.price) },
      { label: 'Type', render: (r) => pill(r.veg, 'Veg', 'Non-veg') }, { label: 'Status', render: (r) => pill(r.available, 'Available', 'Hidden') }]} />;
}

export function AdminCategories() {
  const fields: Field[] = [{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'imageUrl', label: 'Image', type: 'image' }];
  return <CrudPage title="Categories" path="categories" fields={fields} defaults={{}} columns={[{ label: 'Category', render: nameCell }]} />;
}

export function AdminCoupons() {
  const fields: Field[] = [
    { name: 'code', label: 'Coupon code', type: 'text', required: true }, { name: 'description', label: 'Description', type: 'text' },
    { name: 'type', label: 'Discount type', type: 'select', required: true, options: [{ value: 'PERCENT', label: 'Percentage' }, { value: 'FIXED', label: 'Fixed amount' }] },
    { name: 'discountValue', label: 'Discount value (% or ₹)', type: 'number', step: '0.01', required: true },
    { name: 'minOrder', label: 'Minimum order (₹)', type: 'number', step: '0.01' }, { name: 'maxDiscount', label: 'Max discount (₹)', type: 'number', step: '0.01', help: 'Caps percentage coupons' },
    { name: 'expiresAt', label: 'Expiry date', type: 'datetime' }, { name: 'usageLimit', label: 'Total usage limit', type: 'number' }, { name: 'perUserLimit', label: 'Per-user limit', type: 'number' },
    { name: 'active', label: 'Active', type: 'checkbox' },
  ];
  return <CrudPage title="Coupons" path="coupons" fields={fields} defaults={{ type: 'PERCENT', active: true, minOrder: 0 }}
    columns={[{ label: 'Code', render: (r) => <b className="tracking-widest text-brand-600">{r.code}</b> }, { label: 'Discount', render: (r) => (r.type === 'PERCENT' ? `${r.discountValue}%` : money(r.discountValue)) + (r.maxDiscount ? ` (max ${money(r.maxDiscount)})` : '') },
      { label: 'Min order', render: (r) => money(r.minOrder) }, { label: 'Expires', render: (r) => (r.expiresAt ? fmtDate(r.expiresAt) : 'Never') }, { label: 'Used', render: (r) => `${r.usedCount}${r.usageLimit ? ` / ${r.usageLimit}` : ''}` },
      { label: 'Status', render: (r) => pill(r.active, 'Active', 'Inactive') }]} />;
}
