import { useEffect, useState } from 'react';
import { Crosshair, MapPin, Search } from 'lucide-react';
import { Modal } from './ui';
import { useCity } from '../context/LocationContext';

const POPULAR = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata'];
interface Hit { label: string; city: string }

const cityOf = (a: any) => a?.city || a?.town || a?.village || a?.state_district || a?.county || '';

export default function LocationModal({ onClose }: { onClose: () => void }) {
  const { city, setCity } = useCity();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (q.trim().length < 3) { setHits([]); return; }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=in&q=${encodeURIComponent(q)}`);
        const d = await r.json();
        setHits(d.map((x: any) => ({ label: x.display_name, city: cityOf(x.address) })).filter((h: Hit) => h.city));
      } catch { setHits([]); }
    }, 400);
    return () => clearTimeout(t);
  }, [q]);

  const choose = (c: string) => { setCity(c); onClose(); };

  const locate = () => {
    if (!navigator.geolocation) { setMsg('Geolocation is not supported by your browser'); return; }
    setBusy(true); setMsg('');
    navigator.geolocation.getCurrentPosition(async (p) => {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${p.coords.latitude}&lon=${p.coords.longitude}`);
        const c = cityOf((await r.json()).address);
        if (c) choose(c); else setMsg('Could not work out your city. Please search for it.');
      } catch { setMsg('Could not detect your city. Please search for it.'); }
      setBusy(false);
    }, () => { setBusy(false); setMsg('Location permission denied'); });
  };

  return (
    <Modal title="Choose your location" onClose={onClose}>
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-ink-500" />
        <input autoFocus className="input pl-9" placeholder="Search area, city…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <button className="btn-ghost mt-2 w-full justify-start text-brand-600" onClick={locate} disabled={busy}><Crosshair className="h-4 w-4" />{busy ? 'Detecting…' : 'Use my current location'}</button>
      {msg && <p className="mt-1 text-xs text-red-600">{msg}</p>}
      {hits.length > 0 && (
        <ul className="mt-2 divide-y rounded-xl border">
          {hits.map((h, i) => (
            <li key={i}><button className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-brand-50" onClick={() => choose(h.city)}><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /><span><b>{h.city}</b><br /><span className="line-clamp-1 text-xs text-ink-500">{h.label}</span></span></button></li>
          ))}
        </ul>
      )}
      <p className="label mt-5">Popular cities</p>
      <div className="flex flex-wrap gap-2">
        {POPULAR.map((c) => <button key={c} onClick={() => choose(c)} className={`chip border px-4 py-1.5 ${c === city ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 hover:border-brand-500'}`}>{c}</button>)}
        <button onClick={() => choose('')} className={`chip border px-4 py-1.5 ${city === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 hover:border-brand-500'}`}>All cities</button>
      </div>
    </Modal>
  );
}
