import { FormEvent, useEffect, useState } from 'react';
import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { addressApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AddressForm from '../components/AddressForm';
import { Empty, Modal, Spinner } from '../components/ui';
import { errMsg } from '../utils';
import type { Address } from '../types';

export function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '' });
  const submit = async (e: FormEvent) => { e.preventDefault(); try { setUser((await authApi.updateMe(f)).data); toast('Profile updated'); } catch (e2) { toast(errMsg(e2), 'error'); } };
  return (
    <div><h1 className="mb-6 text-2xl font-extrabold">My profile</h1>
      <form onSubmit={submit} className="card max-w-lg space-y-4 p-6">
        <div><label className="label">Name</label><input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Phone number</label><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <div><label className="label">Email</label><input required type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <button className="btn-primary">Save changes</button>
      </form></div>
  );
}

export function Addresses() {
  const toast = useToast();
  const [list, setList] = useState<Address[] | null>(null);
  const [edit, setEdit] = useState<Address | 'new' | null>(null);
  const load = () => addressApi.list().then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  if (!list) return <Spinner />;
  return (
    <div>
      <div className="mb-6 flex items-center justify-between"><h1 className="text-2xl font-extrabold">Saved addresses</h1><button className="btn-primary" onClick={() => setEdit('new')}><Plus className="h-4 w-4" />Add address</button></div>
      {list.length === 0 ? <Empty icon="📍" title="No saved addresses" hint="Add an address to speed up checkout." /> :
        <div className="grid gap-4 sm:grid-cols-2">{list.map((a) => (
          <div key={a.id} className="card p-5 text-sm">
            <div className="mb-1 flex items-center gap-2"><b>{a.label || 'Address'}</b>{a.defaultAddress && <span className="chip bg-brand-100 text-brand-700"><Star className="h-3 w-3 fill-current" />Default</span>}</div>
            <p className="text-ink-700">{[a.line1, a.line2, `${a.city} - ${a.pincode}`].filter(Boolean).join(', ')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {!a.defaultAddress && <button className="btn-outline py-1.5" onClick={async () => { await addressApi.makeDefault(a.id); load(); }}>Make default</button>}
              <button className="btn-ghost" onClick={() => setEdit(a)}><Pencil className="h-4 w-4" />Edit</button>
              <button className="btn-danger" onClick={async () => { if (!window.confirm('Delete this address?')) return; try { await addressApi.remove(a.id); load(); } catch (e) { toast(errMsg(e), 'error'); } }}><Trash2 className="h-4 w-4" />Delete</button>
            </div>
          </div>))}</div>}
      {edit && <Modal title={edit === 'new' ? 'Add address' : 'Edit address'} onClose={() => setEdit(null)}><AddressForm initial={edit === 'new' ? undefined : edit} onCancel={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} /></Modal>}
    </div>
  );
}
