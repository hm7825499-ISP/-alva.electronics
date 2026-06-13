'use client';

import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('rounded-xl border border-black/[0.07] bg-white', className)}>{children}</div>;
}

export function Field({ label, value, onChange, type = 'text', placeholder, className, textarea, rows = 3 }: {
  label: string; value: string; onChange: (v: string) => void; type?: string;
  placeholder?: string; className?: string; textarea?: boolean; rows?: number;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium text-black/70">{label}</label>
      {textarea ? (
        <textarea value={value} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
          className="w-full resize-none rounded-lg border border-black/10 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
      ) : (
        <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
      )}
    </div>
  );
}

export function NumField({ label, value, onChange, step = 1, className }: {
  label: string; value: number; onChange: (v: number) => void; step?: number; className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium text-black/70">{label}</label>
      <input type="number" value={Number.isFinite(value) ? value : 0} step={step}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex items-center gap-2.5" aria-pressed={on}>
      <span className={cn('relative h-5.5 inline-flex h-6 w-11 items-center rounded-full transition', on ? 'bg-brand-600' : 'bg-black/15')}>
        <span className={cn('inline-block h-4.5 h-5 w-5 transform rounded-full bg-white shadow transition', on ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </span>
      {label && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}

export function Modal({ title, onClose, children, wide }: {
  title: string; onClose: () => void; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 py-8">
      <div className={cn('w-full rounded-2xl bg-white shadow-2xl', wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-4">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 hover:bg-black/5"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

/** Small green/red delta chip like the Olshop dashboard ("vs yesterday (-0.05%) ↘"). */
export function Delta({ now, prev, suffix = 'vs yesterday' }: { now: number; prev: number; suffix?: string }) {
  let pct: number | null = null;
  if (prev > 0) pct = ((now - prev) / prev) * 100;
  else if (now > 0) pct = 100;
  const up = (pct ?? 0) >= 0;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-black/45">
      {suffix}
      <span className={cn('inline-flex items-center gap-0.5 font-bold', up ? 'text-emerald-600' : 'text-rose-500')}>
        ({pct === null ? '0.00' : pct.toFixed(2)}%)
        {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      </span>
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    shipped: 'bg-violet-100 text-violet-700',
    delivered: 'bg-emerald-100 text-emerald-700',
    cancelled: 'bg-rose-100 text-rose-600',
  };
  return <span className={cn('rounded-full px-2.5 py-1 text-xs font-bold capitalize', map[status] ?? 'bg-black/10')}>{status}</span>;
}
