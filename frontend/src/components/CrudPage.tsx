import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Empty, Img, Modal, Spinner } from './ui';
import { errMsg } from '../utils';

export interface Field {
  name: string; label: string; type: 'text' | 'number' | 'textarea' | 'checkbox' | 'select' | 'image' | 'datetime';
  required?: boolean; options?: { value: any; label: string }[]; help?: string; step?: string;
}
export interface Column { label: string; render: (row: any) => React.ReactNode }

const toLocal = (iso?: string) => { if (!iso) return ''; const d = new Date(iso); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

/** Generic admin list + add/edit/delete screen driven by a field config. */
export default function CrudPage({ title, path, columns, fields, defaults, validate }: {
  title: string; path: string; columns: Column[]; fields: Field[]; defaults: Record<string, any>; validate?: (v: any) => string | null;
}) {
  const toast = useToast();
  const [rows, setRows] = useState<any[] | null>(null);
  const [edit, setEdit] = useState<any | null>(null);
  const [vals, setVals] = useState<any>({});
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => adminApi.list(path).then((r) => setRows(r.data)).catch((e) => toast(errMsg(e), 'error'));
  useEffect(() => { load(); }, [path]); // eslint-disable-line

  const open = (row?: any) => {
    const v: any = { ...defaults };
    if (row) fields.forEach((f) => { v[f.name] = f.type === 'datetime' ? toLocal(row[f.name]) : row[f.name] ?? (f.type === 'checkbox' ? false : ''); });
    setVals(v); setEdit(row ?? {});
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const msg = validate?.(vals); if (msg) { toast(msg, 'error'); return; }
    const body: any = {};
    fields.forEach((f) => {
      const v = vals[f.name];
      body[f.name] = f.type === 'number' ? (v === '' || v == null ? null : Number(v)) : f.type === 'datetime' ? (v ? new Date(v).toISOString() : null) : f.type === 'checkbox' ? !!v : v === '' ? null : v;
    });
    setBusy(true);
    try {
      if (edit.id) await adminApi.update(path, edit.id, body); else await adminApi.create(path, body);
      toast('Saved'); setEdit(null); load();
    } catch (e2) { toast(errMsg(e2), 'error'); } finally { setBusy(false); }
  };

  const del = async (row: any) => {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    try { await adminApi.remove(path, row.id); toast('Deleted'); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  const upload = async (name: string, file?: File) => {
    if (!file) return;
    try { const r = await adminApi.upload(file); setVals((v: any) => ({ ...v, [name]: r.data.url })); } catch (e) { toast(errMsg(e), 'error'); }
  };

  const shown = useMemo(() => (rows ?? []).filter((r) => !search || JSON.stringify(r).toLowerCase().includes(search.toLowerCase())), [rows, search]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        <div className="flex gap-2"><input className="input w-56" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="btn-primary" onClick={() => open()}><Plus className="h-4 w-4" />Add</button></div>
      </div>
      {!rows ? <Spinner /> : shown.length === 0 ? <Empty title="Nothing here yet" /> : (
        <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-ink-100/70 text-xs uppercase text-ink-500"><tr>{columns.map((c) => <th key={c.label} className="px-4 py-3">{c.label}</th>)}<th className="px-4 py-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y">{shown.map((r) => (
            <tr key={r.id} className="hover:bg-brand-50/40">{columns.map((c) => <td key={c.label} className="px-4 py-3 align-middle">{c.render(r)}</td>)}
              <td className="whitespace-nowrap px-4 py-3 text-right"><button className="btn-ghost" onClick={() => open(r)}><Pencil className="h-4 w-4" /></button><button className="btn-ghost text-red-600" onClick={() => del(r)}><Trash2 className="h-4 w-4" /></button></td></tr>))}</tbody>
        </table></div>)}

      {edit && (
        <Modal title={`${edit.id ? 'Edit' : 'Add'} ${title.replace(/s$/, '').toLowerCase()}`} onClose={() => setEdit(null)} wide>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.type === 'textarea' || f.type === 'image' ? 'sm:col-span-2' : ''}>
                {f.type !== 'checkbox' && <label className="label">{f.label}{f.required && ' *'}</label>}
                {f.type === 'textarea' ? <textarea className="input font-mono" rows={4} required={f.required} value={vals[f.name] ?? ''} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} />
                  : f.type === 'checkbox' ? <label className="flex items-center gap-2 pt-6 text-sm font-medium"><input type="checkbox" className="accent-brand-500" checked={!!vals[f.name]} onChange={(e) => setVals({ ...vals, [f.name]: e.target.checked })} />{f.label}</label>
                  : f.type === 'select' ? <select className="input" required={f.required} value={vals[f.name] ?? ''} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value === '' ? '' : isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value) })}><option value="">Select…</option>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                  : f.type === 'image' ? <div className="flex items-center gap-3"><Img src={vals[f.name]} className="h-16 w-16 rounded-xl object-cover" />
                      <div className="flex-1 space-y-2"><input className="input" placeholder="Image URL (or upload below)" value={vals[f.name] ?? ''} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} />
                        <label className="btn-outline cursor-pointer py-1.5"><Upload className="h-4 w-4" />Upload image<input type="file" accept="image/*" hidden onChange={(e) => upload(f.name, e.target.files?.[0])} /></label></div></div>
                  : <input className="input" type={f.type === 'datetime' ? 'datetime-local' : f.type} step={f.step} required={f.required} value={vals[f.name] ?? ''} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} />}
                {f.help && <p className="mt-1 text-xs text-ink-500">{f.help}</p>}
              </div>))}
            <div className="flex justify-end gap-2 pt-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={() => setEdit(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
          </form>
        </Modal>)}
    </div>
  );
}
