import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Package, User } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const link = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-brand-500 text-white shadow-lift' : 'hover:bg-brand-50'}`;

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 gap-8 px-4 py-8 lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="card mb-6 h-fit p-3 lg:mb-0">
          <div className="mb-3 flex items-center gap-3 border-b px-3 pb-4">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">{user?.name[0]}</span>
            <div className="min-w-0"><p className="truncate font-semibold">{user?.name}</p><p className="truncate text-xs text-ink-500">{user?.email}</p></div>
          </div>
          <nav className="flex gap-2 overflow-x-auto lg:flex-col">
            <NavLink to="/account" end className={link}><User className="h-4 w-4" />Profile</NavLink>
            <NavLink to="/orders" className={link}><Package className="h-4 w-4" />My orders</NavLink>
            <NavLink to="/account/addresses" className={link}><MapPin className="h-4 w-4" />Addresses</NavLink>
            <button className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50" onClick={() => { logout(); nav('/'); }}><LogOut className="h-4 w-4" />Logout</button>
          </nav>
        </aside>
        <section className="min-w-0"><Outlet /></section>
      </main>
      <Footer />
    </div>
  );
}
