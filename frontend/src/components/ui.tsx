import { ReactNode, useEffect } from 'react';
import { Loader2, X } from 'lucide-react';
import { fallbackImg, imgUrl } from '../utils';

export function Img({ src, alt = '', className = '' }: { src?: string | null; alt?: string; className?: string }) {
  return <img src={imgUrl(src)} alt={alt} loading="lazy" className={className} onError={(e) => { if (e.currentTarget.src !== fallbackImg) e.currentTarget.src = fallbackImg; }} />;
}

export function VegMark({ veg, className = '' }: { veg: boolean; className?: string }) {
  const c = veg ? 'border-green-600' : 'border-red-600';
  const d = veg ? 'bg-green-600' : 'bg-red-600';
  return (
    <span title={veg ? 'Vegetarian' : 'Non-vegetarian'} className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 ${c} ${className}`}>
      <span className={`h-2 w-2 rounded-full ${d}`} />
    </span>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return <div className="flex items-center justify-center gap-2 py-16 text-ink-500"><Loader2 className="h-5 w-5 animate-spin" />{label}</div>;
}

export function Empty({ icon = '🍽️', title, hint, action }: { icon?: string; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <div className="mb-3 text-5xl">{icon}</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {hint && <p className="mt-1 max-w-sm text-sm text-ink-500">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="mx-auto my-10 max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
      <p className="font-semibold">Something went wrong</p>
      <p className="mt-1">{message}</p>
      {retry && <button className="btn-outline mt-4" onClick={retry}>Try again</button>}
    </div>
  );
}

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div className={`card max-h-[92vh] w-full overflow-y-auto p-6 animate-fade-up ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button className="rounded-full p-1 hover:bg-ink-100" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StatusPill({ text, cls }: { text: string; cls: string }) {
  return <span className={`chip ${cls}`}>{text}</span>;
}
