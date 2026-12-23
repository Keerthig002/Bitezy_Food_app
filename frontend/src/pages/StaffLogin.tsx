import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Bike, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../utils';

export default function StaffLogin({ kind }: { kind: 'admin' | 'delivery' }) {
  const { user, login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const home = kind === 'admin' ? '/admin' : '/delivery';
  const from = useLocation().state?.from;
  const role = kind === 'admin' ? 'ADMIN' : 'DELIVERY';
  if (user?.role === role) return <Navigate to={typeof from === 'string' && from.startsWith(home + '/') ? from : home} replace />;
  const Icon = kind === 'admin' ? ShieldCheck : Bike;
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); try { await login(kind, email, password); } catch (e2) { toast(errMsg(e2), 'error'); } finally { setBusy(false); } };
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-ink-900 to-ink-700 px-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-8">
        <div className="text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-500 text-white"><Icon className="h-7 w-7" /></span>
          <h1 className="mt-3 text-2xl font-extrabold">{kind === 'admin' ? 'Admin login' : 'Delivery partner login'}</h1><p className="text-sm text-ink-500">Authorised staff only</p></div>
        <div><label className="label">Email</label><input required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className="label">Password</label><input required type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="block text-center text-sm text-ink-500 hover:text-brand-600">← Back to Bitezy</Link>
      </form>
    </div>
  );
}
