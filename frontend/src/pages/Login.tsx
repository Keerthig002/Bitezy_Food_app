import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Utensils } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { cartApi } from '../services/api';
import { errMsg } from '../utils';

export default function Login({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const { user, login, register } = useAuth();
  const { refresh } = useCart();
  const toast = useToast();
  const nav = useNavigate();
  const state = (useLocation().state ?? {}) as { from?: string; pendingAdd?: any };
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const isReg = mode === 'register';

  if (user && !done) return <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'DELIVERY' ? '/delivery' : state.from || '/'} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const u = isReg ? await register(f) : await login('customer', f.email, f.password);
      setDone(true);
      if (state.pendingAdd && u.role === 'CUSTOMER') {
        try { await cartApi.add(state.pendingAdd); toast('Item added to your cart'); } catch (e2: any) { toast(errMsg(e2), 'error'); }
        await refresh();
      }
      toast(isReg ? 'Welcome to Bitezy!' : 'Logged in');
      nav(state.from || '/', { replace: true });
    } catch (e2) { toast(errMsg(e2), 'error'); } finally { setBusy(false); }
  };
  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  return (
    <div className="grid min-h-[75vh] place-items-center px-4 py-10">
      <form onSubmit={submit} className="card w-full max-w-md animate-fade-up space-y-4 p-8">
        <div className="text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-500 text-white"><Utensils /></span>
          <h1 className="mt-3 text-2xl font-extrabold">{isReg ? 'Create your account' : 'Welcome back'}</h1>
          <p className="text-sm text-ink-500">{isReg ? 'Sign up to start ordering' : 'Log in to continue'}</p></div>
        {isReg && <><div><label className="label">Full name</label><input required className="input" value={f.name} onChange={(e) => set('name', e.target.value)} /></div>
          <div><label className="label">Phone</label><input className="input" value={f.phone} onChange={(e) => set('phone', e.target.value)} /></div></>}
        <div><label className="label">Email</label><input required type="email" className="input" value={f.email} onChange={(e) => set('email', e.target.value)} /></div>
        <div><label className="label">Password</label><input required type="password" minLength={isReg ? 6 : 1} className="input" value={f.password} onChange={(e) => set('password', e.target.value)} /></div>
        {!isReg && <div className="text-right"><Link to="/forgot-password" className="text-sm font-medium text-brand-600">Forgot password?</Link></div>}
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait…' : isReg ? 'Sign up' : 'Log in'}</button>
        <p className="text-center text-sm text-ink-500">{isReg ? 'Already have an account?' : 'New to Bitezy?'} <Link state={state} to={isReg ? '/login' : '/register'} className="font-semibold text-brand-600">{isReg ? 'Log in' : 'Sign up'}</Link></p>
      </form>
    </div>
  );
}
