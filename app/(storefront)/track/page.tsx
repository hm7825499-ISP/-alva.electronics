'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PackageSearch, Check, Truck, Home, ClipboardCheck, XCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { formatMoney } from '@/lib/utils';
import type { Order } from '@/lib/types';
import { Reveal } from '@/components/shop/Reveal';

const STEPS = [
  { key: 'pending', label: 'Placed', icon: ClipboardCheck },
  { key: 'confirmed', label: 'Confirmed', icon: Check },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
] as const;

export default function TrackPage() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);
  const [q, setQ] = useState('');
  const [result, setResult] = useState<Order | null | 'none'>(null);

  const search = () => {
    const norm = q.trim().toLowerCase().replace(/\s/g, '');
    if (!norm) return;
    const found = orders.find(
      (o) => o.number.toLowerCase().replace(/\s/g, '') === norm
        || o.number.toLowerCase().replace('zx-', '') === norm
        || o.trackingId.toLowerCase() === norm,
    );
    setResult(found ?? 'none');
  };

  const activeIndex = (o: Order) => STEPS.findIndex((s) => s.key === o.status);

  return (
    <div className="mx-auto max-w-2xl py-2">
      <Reveal>
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><PackageSearch className="h-6 w-6" /></span>
          <h1 className="mt-3 font-display text-3xl font-bold text-cocoa-900 sm:text-4xl">Track Your Order</h1>
          <p className="mt-2 text-black/55">Enter your order number (e.g. ZX-123456) or tracking ID.</p>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="mt-6 flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
            placeholder="ZX-123456"
            className="flex-1 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500"
          />
          <button onClick={search} className="rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-cocoa-900">Track</button>
        </div>
      </Reveal>

      {hydrated && result === 'none' && (
        <div className="mt-6 rounded-2xl border border-black/[0.07] bg-white p-8 text-center text-black/55 shadow-card">
          No order found with that number. Double-check it, or see all your orders in <Link href="/orders" className="font-semibold text-brand-700">My Orders</Link>.
        </div>
      )}

      {hydrated && result && result !== 'none' && (
        <div className="mt-6 rounded-2xl border border-black/[0.07] bg-white p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
            <span className="font-display font-bold text-cocoa-900">{result.number}</span>
            <span className="text-xs text-black/45">{new Date(result.createdAt).toLocaleString('en-PK')}</span>
          </div>

          {result.status === 'cancelled' ? (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 font-semibold text-rose-600">
              <XCircle className="h-5 w-5" /> This order was cancelled.
            </div>
          ) : (
            <div className="mt-6 flex items-center justify-between">
              {STEPS.map((step, i) => {
                const Icon = step.icon;
                const done = i <= activeIndex(result);
                return (
                  <div key={step.key} className="flex flex-1 flex-col items-center text-center">
                    <div className="flex w-full items-center">
                      <div className={`h-0.5 flex-1 ${i === 0 ? 'opacity-0' : done ? 'bg-brand-500' : 'bg-black/10'}`} />
                      <span className={`flex h-9 w-9 items-center justify-center rounded-full transition ${done ? 'bg-brand-600 text-white' : 'bg-black/[0.06] text-black/35'}`}><Icon className="h-4 w-4" /></span>
                      <div className={`h-0.5 flex-1 ${i === STEPS.length - 1 ? 'opacity-0' : i < activeIndex(result) ? 'bg-brand-500' : 'bg-black/10'}`} />
                    </div>
                    <span className={`mt-2 text-[11px] font-semibold ${done ? 'text-cocoa-900' : 'text-black/40'}`}>{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {result.trackingId && (
            <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-sm">
              <span className="text-black/55">Courier tracking ID: </span><span className="font-bold text-brand-700">{result.trackingId}</span>
            </div>
          )}

          <ul className="mt-4 space-y-1.5 border-t border-black/[0.06] pt-4 text-sm">
            {result.items.map((it) => (
              <li key={it.productId} className="flex justify-between">
                <span className="text-black/65">{it.name} × {it.qty}</span>
                <span className="font-medium">{formatMoney(it.price * it.qty, settings)}</span>
              </li>
            ))}
            <li className="flex justify-between border-t border-black/[0.06] pt-2 font-bold text-cocoa-900"><span>Total</span><span>{formatMoney(result.total, settings)}</span></li>
          </ul>
        </div>
      )}
    </div>
  );
}
