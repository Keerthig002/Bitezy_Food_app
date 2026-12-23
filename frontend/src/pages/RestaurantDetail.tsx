import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bike, Clock, MapPin, ShoppingBag, Star, Tag } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCart } from '../context/CartContext';
import FoodCard from '../components/FoodCard';
import { Empty, ErrorBox, Img, Spinner } from '../components/ui';
import { errMsg, money } from '../utils';
import type { Food, Restaurant } from '../types';

export default function RestaurantDetail() {
  const { id } = useParams();
  const { cart } = useCart();
  const [r, setR] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<Food[]>([]);
  const [veg, setVeg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true); setError('');
    Promise.all([catalogApi.restaurant(id), catalogApi.menu(id)]).then(([a, b]) => { setR(a.data); setMenu(b.data); }).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [id]);

  const groups = useMemo(() => {
    const m = new Map<string, Food[]>();
    menu.filter((f) => veg === '' || f.veg === (veg === 'true')).forEach((f) => m.set(f.categoryName, [...(m.get(f.categoryName) ?? []), f]));
    return [...m.entries()];
  }, [menu, veg]);

  if (loading) return <Spinner />;
  if (error || !r) return <ErrorBox message={error || 'Restaurant not found'} />;

  return (
    <div>
      <div className="relative h-56 sm:h-72"><Img src={r.bannerUrl || r.imageUrl} className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-6 text-white">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{r.name}</h1><p className="mt-1 text-white/90">{r.cuisines}</p>
        </div></div>
      <div className="mx-auto max-w-5xl px-4">
        <div className="card relative z-10 -mt-6 grid gap-4 p-5 sm:grid-cols-4">
          <div className="flex items-center gap-2"><span className="chip bg-green-600 text-white"><Star className="h-3 w-3 fill-current" />{r.ratingAvg.toFixed(1)}</span><span className="text-xs text-ink-500">{r.ratingCount}+ ratings</span></div>
          <div className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-brand-500" />{r.deliveryTimeMin} min</div>
          <div className="flex items-center gap-2 text-sm"><Bike className="h-4 w-4 text-brand-500" />{r.deliveryFee > 0 ? `${money(r.deliveryFee)} delivery` : 'Free delivery'}</div>
          <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 shrink-0 text-brand-500" /><span className="line-clamp-1">{[r.addressLine, r.city].filter(Boolean).join(', ')}</span></div>
          {r.description && <p className="text-sm text-ink-500 sm:col-span-4">{r.description}</p>}
          {r.offer && <p className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 sm:col-span-4"><Tag className="h-4 w-4" />{r.offer}</p>}
        </div>

        <div className="sticky top-[65px] z-30 -mx-4 mt-6 flex items-center gap-2 overflow-x-auto bg-[#fffaf6]/95 px-4 py-3 backdrop-blur">
          {[['', 'All'], ['true', '🟢 Veg'], ['false', '🔴 Non-Veg']].map(([v, l]) => <button key={v} onClick={() => setVeg(v)} className={`chip shrink-0 border px-4 py-1.5 ${veg === v ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-300 bg-white'}`}>{l}</button>)}
          <span className="mx-2 h-5 w-px shrink-0 bg-ink-300" />
          {groups.map(([c]) => <a key={c} href={`#cat-${c.replace(/\W/g, '')}`} className="shrink-0 rounded-full px-3 py-1 text-sm font-medium text-ink-700 hover:bg-brand-50 hover:text-brand-600">{c}</a>)}
        </div>

        {groups.length === 0 ? <Empty title="No items to show" hint="Try changing the veg / non-veg filter." /> : groups.map(([c, items]) => (
          <section key={c} id={`cat-${c.replace(/\W/g, '')}`} className="scroll-mt-32 pb-8">
            <h2 className="mb-4 text-xl font-bold">{c} <span className="text-sm font-normal text-ink-500">({items.length})</span></h2>
            <div className="space-y-5">{items.map((f) => <FoodCard key={f.id} food={f} />)}</div>
          </section>
        ))}
      </div>

      {cart && cart.count > 0 && (
        <Link to="/cart" className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl items-center justify-between rounded-2xl bg-brand-500 px-5 py-4 font-semibold text-white shadow-lift transition hover:bg-brand-600">
          <span>{cart.count} item{cart.count > 1 ? 's' : ''} • {money(cart.pricing.subtotal)}</span><span className="flex items-center gap-2">View cart <ShoppingBag className="h-5 w-5" /></span>
        </Link>
      )}
    </div>
  );
}
