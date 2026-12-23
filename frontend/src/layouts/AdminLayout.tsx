import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bike, ClipboardList, FolderTree, LayoutDashboard, LogOut, Store, Ticket, Users, UtensilsCrossed, Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const link = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-500 text-white' : 'text-ink-300 hover:bg-white/10 hover:text-white'}`;
const items = [
  ['/admin', LayoutDashboard, 'Dashboard', true], ['/admin/restaurants', Store, 'Restaurants'], ['/admin/foods', UtensilsCrossed, 'Food items'], ['/admin/categories', FolderTree, 'Categories'],
  ['/admin/orders', ClipboardList, 'Orders'], ['/admin/coupons', Ticket, 'Coupons'], ['/admin/delivery', Bike, 'Delivery'], ['/admin/customers', Users, 'Customers'],
] as const;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-ink-100/60 lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-ink-900 p-4 lg:sticky lg:top-0 lg:h-screen">
        <div className="mb-6 flex items-center gap-2 px-2 text-lg font-extrabold text-white"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500"><Utensils className="h-5 w-5" /></span>Bitezy Admin</div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {items.map(([to, I, l, end]) => <NavLink key={to} to={to} end={!!end} className={link}><I className="h-4 w-4" />{l}</NavLink>)}
        </nav>
        <div className="mt-6 hidden border-t border-white/10 pt-4 text-sm text-ink-300 lg:block">
          <p className="truncate px-2">{user?.email}</p>
          <button className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 hover:bg-white/10" onClick={() => { logout(); nav('/admin/login'); }}><LogOut className="h-4 w-4" />Logout</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8"><Outlet /></main>
    </div>
  );
}
