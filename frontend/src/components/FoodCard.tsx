import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Img, Modal, VegMark } from './ui';
import { useCart } from '../context/CartContext';
import { money, parseGroups } from '../utils';
import type { Food } from '../types';

export default function FoodCard({ food, showRestaurant = false }: { food: Food; showRestaurant?: boolean }) {
  const { add } = useCart();
  const groups = parseGroups(food.customizations);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const start = () => {
    if (!food.available) return;
    if (groups.length === 0) { add(food); return; }
    const init: Record<string, string> = {};
    groups.forEach((g) => { if (g.required) init[g.name] = g.options[0].label; });
    setSel(init); setOpen(true);
  };
  const extra = groups.reduce((s, g) => s + (g.options.find((o) => o.label === sel[g.name])?.price ?? 0), 0);
  const missing = groups.some((g) => g.required && !sel[g.name]);

  return (
    <div className={`card flex gap-4 p-4 transition hover:shadow-lift ${!food.available ? 'opacity-60' : ''}`}>
      <div className="min-w-0 flex-1">
        <VegMark veg={food.veg} />
        <h4 className="mt-1.5 font-semibold">{food.name}</h4>
        <p className="mt-0.5 font-semibold text-ink-700">{money(food.price)}</p>
        {showRestaurant && <Link to={`/restaurants/${food.restaurantId}`} className="text-xs font-medium text-brand-600 hover:underline">{food.restaurantName}</Link>}
        <p className="mt-1.5 line-clamp-2 text-sm text-ink-500">{food.description}</p>
        {groups.length > 0 && <p className="mt-1 text-xs text-brand-600">Customisable</p>}
      </div>
      <div className="relative h-28 w-28 shrink-0 sm:h-32 sm:w-32">
        <Img src={food.imageUrl} alt={food.name} className="h-full w-full rounded-xl object-cover" />
        <button onClick={start} disabled={!food.available}
          className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-brand-200 bg-white px-5 py-1.5 text-sm font-bold text-brand-600 shadow-md transition hover:bg-brand-500 hover:text-white disabled:cursor-not-allowed disabled:text-ink-500">
          {food.available ? <>ADD <Plus className="h-3.5 w-3.5" /></> : 'Unavailable'}
        </button>
      </div>
      {open && (
        <Modal title={food.name} onClose={() => setOpen(false)}>
          <div className="space-y-5">
            {groups.map((g) => (
              <div key={g.name}>
                <p className="mb-2 text-sm font-semibold">{g.name} {g.required ? <span className="text-xs font-normal text-red-500">• Required</span> : <span className="text-xs font-normal text-ink-500">• Optional</span>}</p>
                <div className="space-y-2">
                  {g.options.map((o) => (
                    <label key={o.label} className="flex cursor-pointer items-center justify-between rounded-xl border border-ink-300 px-3 py-2 text-sm has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                      <span className="flex items-center gap-2">
                        <input type="radio" name={g.name} checked={sel[g.name] === o.label} onChange={() => setSel({ ...sel, [g.name]: o.label })} className="accent-brand-500"
                          onClick={() => { if (!g.required && sel[g.name] === o.label) { const n = { ...sel }; delete n[g.name]; setSel(n); } }} />
                        {o.label}
                      </span>
                      <span className="text-ink-500">{o.price > 0 ? `+${money(o.price)}` : 'Free'}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button className="btn-primary w-full" disabled={missing || busy} onClick={async () => { setBusy(true); await add(food, sel); setBusy(false); setOpen(false); }}>
              Add item • {money(food.price + extra)}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
