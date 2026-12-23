import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, MapPin, Menu, Package, Search, ShoppingCart, User as UserIcon, Utensils, X, LayoutDashboard, Bike } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCity } from '../context/LocationContext';
import LocationModal from './LocationModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { city } = useCity();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mobile, setMobile] = useState(false);

  const submit = (e: FormEvent) => { e.preventDefault(); nav(`/restaurants?tab=dishes&q=${encodeURIComponent(q)}`); setMobile(false); };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-brand-600">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500 text-white"><Utensils className="h-5 w-5" /></span>
          <span className="hidden sm:inline">Bitezy</span>
        </Link>
        <button onClick={() => setLoc(true)} className="flex max-w-[11rem] items-center gap-1 rounded-xl px-2 py-2 text-sm font-medium hover:bg-brand-50">
          <MapPin className="h-4 w-4 shrink-0 text-brand-500" /><span className="truncate">{city || 'All cities'}</span><ChevronDown className="h-4 w-4 shrink-0" />
        </button>
        <form onSubmit={submit} className="relative mx-2 hidden flex-1 md:block">
          <Search className="absolute left-4 top-3 h-4 w-4 text-ink-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for restaurants, dishes or cuisines" className="w-full rounded-2xl border border-ink-300 bg-ink-100/60 py-2.5 pl-11 pr-4 text-sm outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100" />
        </form>
        <div className="ml-auto flex items-center gap-2">
          {(!user || user.role === 'CUSTOMER') && (
            <Link to="/cart" className="relative rounded-xl p-2.5 hover:bg-brand-50" aria-label="Cart">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">{count}</span>}
            </Link>
          )}
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-brand-50">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{user.name[0]?.toUpperCase()}</span>
                <span className="hidden max-w-[7rem] truncate text-sm font-medium lg:inline">{user.name}</span>
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-52 overflow-hidden p-1 text-sm" onClick={() => setMenu(false)}>
                  {user.role === 'CUSTOMER' && <><Link className="btn-ghost w-full justify-start" to="/account"><UserIcon className="h-4 w-4" />My account</Link><Link className="btn-ghost w-full justify-start" to="/orders"><Package className="h-4 w-4" />My orders</Link></>}
                  {user.role === 'ADMIN' && <Link className="btn-ghost w-full justify-start" to="/admin"><LayoutDashboard className="h-4 w-4" />Admin panel</Link>}
                  {user.role === 'DELIVERY' && <Link className="btn-ghost w-full justify-start" to="/delivery"><Bike className="h-4 w-4" />Delivery dashboard</Link>}
                  <button className="btn-ghost w-full justify-start text-red-600" onClick={() => { logout(); nav('/'); }}><LogOut className="h-4 w-4" />Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </>
          )}
          <button className="rounded-xl p-2 hover:bg-brand-50 md:hidden" onClick={() => setMobile(!mobile)} aria-label="Menu">{mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {mobile && (
        <form onSubmit={submit} className="border-t px-4 py-3 md:hidden">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search food or restaurants" className="input" />
        </form>
      )}
      {loc && <LocationModal onClose={() => setLoc(false)} />}
    </header>
  );
}
