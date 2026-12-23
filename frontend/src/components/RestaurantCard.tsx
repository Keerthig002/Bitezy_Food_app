import { Link } from 'react-router-dom';
import { Clock, Leaf, Star, Bike } from 'lucide-react';
import { Img } from './ui';
import { money } from '../utils';
import type { Restaurant } from '../types';

export default function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <Link to={`/restaurants/${r.id}`} className="group card block overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative h-44 overflow-hidden">
        <Img src={r.imageUrl} alt={r.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {r.offer && <span className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-brand-600">🏷️ {r.offer}</span>}
        {r.vegOnly && <span className="chip absolute right-3 top-3 bg-green-600 text-white"><Leaf className="h-3 w-3" />Pure Veg</span>}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-semibold">{r.name}</h3>
          <span className="chip shrink-0 bg-green-600 text-white"><Star className="h-3 w-3 fill-current" />{r.ratingAvg.toFixed(1)}</span>
        </div>
        <p className="mt-1 line-clamp-1 text-sm text-ink-500">{r.cuisines}</p>
        <div className="mt-3 flex items-center gap-4 text-xs text-ink-700">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{r.deliveryTimeMin} min</span>
          <span className="flex items-center gap-1"><Bike className="h-3.5 w-3.5" />{r.deliveryFee > 0 ? money(r.deliveryFee) : 'Free'}</span>
          <span className="line-clamp-1 text-ink-500">{r.city}</span>
        </div>
      </div>
    </Link>
  );
}
