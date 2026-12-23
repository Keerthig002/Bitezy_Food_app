import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCity } from '../context/LocationContext';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import { Empty, ErrorBox, Spinner } from '../components/ui';
import { errMsg } from '../utils';
import type { Food, Restaurant } from '../types';

export default function Explore() {
  const [sp, setSp] = useSearchParams();
  const { city } = useCity();
  const tab = sp.get('tab') === 'dishes' ? 'dishes' : 'restaurants';
  const get = (k: string) => sp.get(k) ?? '';
  const [q, setQ] = useState(get('q'));
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [rests, setRests] = useState<Restaurant[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); setSp(n, { replace: true }); };
  useEffect(() => { catalogApi.cuisines().then((r) => setCuisines(r.data)).catch(() => {}); }, []);
  useEffect(() => setQ(get('q')), [sp.get('q')]); // eslint-disable-line

  const key = sp.toString() + '|' + city;
  const load = () => {
    setLoading(true); setError('');
    const common = { q: get('q') || undefined, veg: get('veg') || undefined, rating: get('rating') || undefined, maxTime: get('maxTime') || undefined, cuisine: get('cuisine') || undefined, city: city || undefined };
    const p = tab === 'dishes'
      ? catalogApi.foods({ ...common, minPrice: get('minPrice') || undefined, maxPrice: get('maxPrice') || undefined, categoryId: get('categoryId') || undefined }).then((r) => setFoods(r.data))
      : catalogApi.restaurants({ ...common, sort: get('sort') || undefined }).then((r) => setRests(r.data));
    p.catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  };
  useEffect(load, [key]); // eslint-disable-line

  const reset = () => { const n = new URLSearchParams(); n.set('tab', tab); setSp(n, { replace: true }); setQ(''); };
  const sel = 'input w-auto py-2';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl bg-ink-100 p-1">
          {(['restaurants', 'dishes'] as const).map((t) => <button key={t} onClick={() => set('tab', t)} className={`rounded-lg px-5 py-2 text-sm font-semibold capitalize transition ${tab === t ? 'bg-white text-brand-600 shadow' : 'text-ink-500'}`}>{t}</button>)}
        </div>
        <form className="min-w-[14rem] flex-1" onSubmit={(e) => { e.preventDefault(); set('q', q.trim()); }}>
          <input className="input" placeholder={`Search ${tab}, cuisines, categories…`} value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-2">
        {[['', 'All'], ['true', '🟢 Veg'], ['false', '🔴 Non-Veg']].map(([v, l]) => (
          <button key={v} onClick={() => set('veg', v)} className={`chip border px-4 py-2 text-sm ${get('veg') === v ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 bg-white hover:border-brand-500'}`}>{l}</button>
        ))}
        <select className={sel} value={get('rating')} onChange={(e) => set('rating', e.target.value)}><option value="">Any rating</option><option value="3.5">3.5+</option><option value="4">4.0+</option><option value="4.5">4.5+</option></select>
        <select className={sel} value={get('maxTime')} onChange={(e) => set('maxTime', e.target.value)}><option value="">Any delivery time</option><option value="20">Under 20 min</option><option value="30">Under 30 min</option><option value="40">Under 40 min</option></select>
        <select className={sel} value={get('cuisine')} onChange={(e) => set('cuisine', e.target.value)}><option value="">All cuisines</option>{cuisines.map((c) => <option key={c}>{c}</option>)}</select>
        {tab === 'dishes' ? (
          <>
            <input className={`${sel} w-28`} type="number" min={0} placeholder="Min ₹" value={get('minPrice')} onChange={(e) => set('minPrice', e.target.value)} />
            <input className={`${sel} w-28`} type="number" min={0} placeholder="Max ₹" value={get('maxPrice')} onChange={(e) => set('maxPrice', e.target.value)} />
          </>
        ) : (
          <select className={sel} value={get('sort')} onChange={(e) => set('sort', e.target.value)}><option value="">Sort: Rating</option><option value="time">Delivery time</option><option value="fee">Delivery fee</option></select>
        )}
        <button className="btn-ghost" onClick={reset}><RotateCcw className="h-4 w-4" />Reset</button>
      </div>

      {error ? <ErrorBox message={error} retry={load} /> : loading ? <Spinner /> : tab === 'restaurants' ? (
        rests.length === 0 ? <Empty title="No restaurants match your filters" hint="Try removing a filter or choosing a different location." action={<button className="btn-primary" onClick={reset}>Reset filters</button>} /> :
          <><p className="mb-4 text-sm text-ink-500">{rests.length} restaurants</p><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{rests.map((r) => <RestaurantCard key={r.id} r={r} />)}</div></>
      ) : foods.length === 0 ? <Empty icon="🥗" title="No dishes found" hint="Try a different search or reset the filters." action={<button className="btn-primary" onClick={reset}>Reset filters</button>} /> :
        <><p className="mb-4 text-sm text-ink-500">{foods.length} {foods.length === 1 ? 'dish' : 'dishes'}</p><div className="grid gap-5 lg:grid-cols-2">{foods.map((f) => <FoodCard key={f.id} food={f} showRestaurant />)}</div></>}
    </div>
  );
}
