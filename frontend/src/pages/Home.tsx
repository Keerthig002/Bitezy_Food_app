import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Tag } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCity } from '../context/LocationContext';
import RestaurantCard from '../components/RestaurantCard';
import FoodCard from '../components/FoodCard';
import { Img, Spinner } from '../components/ui';
import { money } from '../utils';
import type { Category, Coupon, Food, Restaurant } from '../types';

const HERO = [
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=70',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=70',
  'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=70',
];
const PROMOS = [
  { t: 'Welcome treat', d: 'Get 50% off your first order', c: 'WELCOME50', g: 'from-orange-500 to-red-500' },
  { t: 'Flat savings', d: '₹100 off above ₹599', c: 'FLAT100', g: 'from-amber-500 to-orange-600' },
  { t: 'Feast mode', d: '20% off, up to ₹150', c: 'FEAST20', g: 'from-rose-500 to-pink-600' },
];

export default function Home() {
  const { city } = useCity();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [veg, setVeg] = useState('');
  const [cats, setCats] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [rests, setRests] = useState<Restaurant[] | null>(null);
  const [fast, setFast] = useState<Restaurant[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);

  useEffect(() => { catalogApi.categories().then((r) => setCats(r.data)).catch(() => {}); catalogApi.coupons().then((r) => setCoupons(r.data)).catch(() => {}); }, []);
  useEffect(() => {
    setRests(null);
    catalogApi.restaurants({ city, sort: 'rating' }).then((r) => setRests(r.data)).catch(() => setRests([]));
    catalogApi.restaurants({ city, sort: 'time' }).then((r) => setFast(r.data.slice(0, 4))).catch(() => {});
    catalogApi.foods({ city, limit: 8 }).then((r) => setFoods(r.data)).catch(() => {});
  }, [city]);

  const search = (e: FormEvent) => { e.preventDefault(); nav(`/restaurants?tab=dishes&q=${encodeURIComponent(q)}${veg ? `&veg=${veg}` : ''}`); };

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-500 via-brand-600 to-red-600 text-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="chip bg-white/20 text-white">🔥 Free delivery on your first order</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">Craving something <span className="text-amber-200">delicious?</span> We’ll bring it hot.</h1>
            <p className="mt-4 max-w-lg text-lg text-white/90">Order from the best restaurants {city ? `in ${city}` : 'near you'} and track your delivery live on the map.</p>
            <form onSubmit={search} className="mt-8 rounded-2xl bg-white p-2 shadow-2xl">
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1"><Search className="absolute left-4 top-3.5 h-5 w-5 text-ink-500" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search biryani, pizza, restaurants…" className="w-full rounded-xl py-3 pl-12 pr-4 text-ink-900 outline-none" /></div>
                <button className="btn-primary px-8 py-3 text-base">Search</button>
              </div>
              <div className="flex gap-2 px-2 pb-1 pt-2 text-sm">
                {[['', 'All'], ['true', '🟢 Veg'], ['false', '🔴 Non-Veg']].map(([v, l]) => (
                  <button type="button" key={v} onClick={() => setVeg(v)} className={`chip border px-3 py-1 ${veg === v ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 text-ink-700'}`}>{l}</button>
                ))}
              </div>
            </form>
          </div>
          <div className="relative hidden h-[26rem] lg:block">
            <Img src={HERO[0]} className="absolute left-4 top-0 h-56 w-56 animate-float rounded-[2rem] border-4 border-white object-cover shadow-2xl" />
            <Img src={HERO[1]} className="absolute right-0 top-24 h-52 w-52 animate-float rounded-[2rem] border-4 border-white object-cover shadow-2xl [animation-delay:1s]" />
            <Img src={HERO[2]} className="absolute bottom-0 left-24 h-52 w-52 animate-float rounded-[2rem] border-4 border-white object-cover shadow-2xl [animation-delay:2s]" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12">
        <section className="grid gap-4 md:grid-cols-3">
          {PROMOS.map((p) => (
            <div key={p.c} className={`rounded-3xl bg-gradient-to-br ${p.g} p-6 text-white shadow-soft transition hover:-translate-y-1`}>
              <p className="text-sm font-medium opacity-90">{p.t}</p><p className="mt-1 text-2xl font-extrabold">{p.d}</p>
              <span className="mt-4 inline-block rounded-lg border border-dashed border-white/70 px-3 py-1 text-sm font-bold tracking-widest">{p.c}</span>
            </div>
          ))}
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-bold">What’s on your mind?</h2>
          <div className="flex gap-5 overflow-x-auto pb-3">
            {cats.map((c) => (
              <Link key={c.id} to={`/restaurants?tab=dishes&categoryId=${c.id}`} className="group w-24 shrink-0 text-center">
                <Img src={c.imageUrl} alt={c.name} className="mx-auto h-24 w-24 rounded-full object-cover shadow-soft transition group-hover:scale-105 group-hover:shadow-lift" />
                <p className="mt-2 text-sm font-medium">{c.name}</p>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between"><h2 className="text-2xl font-bold">Popular restaurants{city && ` in ${city}`}</h2><Link to="/restaurants" className="flex items-center gap-1 text-sm font-semibold text-brand-600">See all <ArrowRight className="h-4 w-4" /></Link></div>
          {rests === null ? <Spinner /> : rests.length === 0 ? <p className="py-8 text-ink-500">No restaurants found in this location yet. Try another city from the location picker.</p> :
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{rests.slice(0, 8).map((r) => <RestaurantCard key={r.id} r={r} />)}</div>}
        </section>

        {foods.length > 0 && (
          <section>
            <div className="mb-5 flex items-end justify-between"><h2 className="text-2xl font-bold">Popular dishes</h2><Link to="/restaurants?tab=dishes" className="flex items-center gap-1 text-sm font-semibold text-brand-600">See all <ArrowRight className="h-4 w-4" /></Link></div>
            <div className="grid gap-5 lg:grid-cols-2">{foods.map((f) => <FoodCard key={f.id} food={f} showRestaurant />)}</div>
          </section>
        )}

        {coupons.length > 0 && (
          <section>
            <h2 className="mb-5 text-2xl font-bold">Best offers & coupons</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {coupons.map((c) => (
                <div key={c.id} className="card flex items-center gap-4 border-dashed border-brand-300 p-4">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-100 text-brand-600"><Tag className="h-6 w-6" /></span>
                  <div className="min-w-0"><p className="font-bold tracking-widest text-brand-600">{c.code}</p><p className="text-sm text-ink-700">{c.description}</p><p className="text-xs text-ink-500">Min order {money(c.minOrder)}</p></div>
                </div>
              ))}
            </div>
          </section>
        )}

        {fast.length > 0 && (
          <section>
            <h2 className="mb-5 text-2xl font-bold">Recommended — fastest delivery</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{fast.map((r) => <RestaurantCard key={r.id} r={r} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
