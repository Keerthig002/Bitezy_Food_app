import { Outlet, useNavigate } from 'react-router-dom';
import { Bike, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DeliveryLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-ink-100/60">
      <header className="sticky top-0 z-20 bg-ink-900 text-white"><div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 font-extrabold"><span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500"><Bike className="h-5 w-5" /></span>Bitezy Rider</div>
        <div className="flex items-center gap-3 text-sm"><span className="hidden sm:inline">{user?.name}</span><button className="btn-ghost text-white hover:bg-white/10" onClick={() => { logout(); nav('/delivery/login'); }}><LogOut className="h-4 w-4" />Logout</button></div>
      </div></header>
      <main className="mx-auto max-w-3xl p-4"><Outlet /></main>
    </div>
  );
}
