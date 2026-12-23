import { FormEvent, useState } from 'react';
import { Crosshair } from 'lucide-react';
import { addressApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../utils';
import type { Address } from '../types';

export default function AddressForm({ initial, onSaved, onCancel }: { initial?: Address; onSaved: (a: Address) => void; onCancel: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({ label: initial?.label ?? 'Home', line1: initial?.line1 ?? '', line2: initial?.line2 ?? '', city: initial?.city ?? '', pincode: initial?.pincode ?? '', lat: initial?.lat ?? ('' as any), lng: initial?.lng ?? ('' as any), makeDefault: initial?.defaultAddress ?? false });
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF({ ...f, [k]: v });

  const locate = () => {
    if (!navigator.geolocation) return toast('Geolocation not supported', 'error');
    navigator.geolocation.getCurrentPosition((p) => setF((x) => ({ ...x, lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) })), () => toast('Could not get your location', 'error'));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    const body = { ...f, lat: f.lat === '' ? null : Number(f.lat), lng: f.lng === '' ? null : Number(f.lng) };
    try {
      const r = initial ? await addressApi.update(initial.id, body) : await addressApi.create(body);
      toast('Address saved'); onSaved(r.data);
    } catch (e2) { toast(errMsg(e2), 'error'); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Label</label><select className="input" value={f.label} onChange={(e) => set('label', e.target.value)}><option>Home</option><option>Work</option><option>Other</option></select></div>
        <div><label className="label">Pincode</label><input required className="input" value={f.pincode} onChange={(e) => set('pincode', e.target.value)} /></div>
      </div>
      <div><label className="label">Address line 1</label><input required className="input" value={f.line1} onChange={(e) => set('line1', e.target.value)} /></div>
      <div><label className="label">Address line 2 (landmark)</label><input className="input" value={f.line2} onChange={(e) => set('line2', e.target.value)} /></div>
      <div><label className="label">City</label><input required className="input" value={f.city} onChange={(e) => set('city', e.target.value)} /></div>
      <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
        <div><label className="label">Latitude</label><input className="input" type="number" step="any" value={f.lat} onChange={(e) => set('lat', e.target.value)} /></div>
        <div><label className="label">Longitude</label><input className="input" type="number" step="any" value={f.lng} onChange={(e) => set('lng', e.target.value)} /></div>
        <button type="button" className="btn-outline" onClick={locate} title="Use my location"><Crosshair className="h-4 w-4" /></button>
      </div>
      <p className="text-xs text-ink-500">Coordinates are used for live delivery tracking on the map.</p>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-500" checked={f.makeDefault} onChange={(e) => set('makeDefault', e.target.checked)} />Set as default address</label>
      <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button></div>
    </form>
  );
}
