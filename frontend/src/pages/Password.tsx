import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../utils';

export function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const submit = async (e: FormEvent) => { e.preventDefault(); try { await authApi.forgot(email); setSent(true); } catch (e2) { toast(errMsg(e2), 'error'); } };
  return (
    <div className="grid min-h-[60vh] place-items-center px-4"><form onSubmit={submit} className="card w-full max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-extrabold">Forgot password</h1>
      {sent ? <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">If that email is registered, a reset link has been sent. (In development the link is printed in the backend console.)</p> : <>
        <p className="text-sm text-ink-500">Enter your email and we’ll send you a link to reset your password.</p>
        <input required type="email" className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn-primary w-full">Send reset link</button></>}
      <Link to="/login" className="block text-center text-sm font-semibold text-brand-600">Back to login</Link>
    </form></div>
  );
}

export function ResetPassword() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const [pw, setPw] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try { await authApi.reset(sp.get('token') || '', pw); toast('Password updated. Please log in.'); nav('/login'); } catch (e2) { toast(errMsg(e2), 'error'); }
  };
  return (
    <div className="grid min-h-[60vh] place-items-center px-4"><form onSubmit={submit} className="card w-full max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-extrabold">Set a new password</h1>
      <input required type="password" minLength={6} className="input" placeholder="New password (min 6 characters)" value={pw} onChange={(e) => setPw(e.target.value)} />
      <button className="btn-primary w-full">Update password</button>
    </form></div>
  );
}
