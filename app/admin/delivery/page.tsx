'use client';

import { useMemo, useState } from 'react';
import { Truck, Search, Check, PackageCheck } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, StatusChip } from '@/components/admin/ui';
import { formatMoney } from '@/lib/utils';
import type { OrderStatus } from '@/lib/types';

export default function AdminDelivery() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const setTracking = useStore((s) => s.setTracking);

  const [tab, setTab] = useState<'queue' | 'shipped' | 'delivered'>('queue');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<Record<string, string>>({});

  const buckets = useMemo(() => ({
    queue: orders.filter((o) => o.status === 'pending' || o.status === 'confirmed'),
    shipped: orders.filter((o) => o.status === 'shipped'),
    delivered: orders.filter((o) => o.status === 'delivered'),
  }), [orders]);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const list = buckets[tab].filter((o) => {
    const t = q.toLowerCase();
    return !t || o.number.toLowerCase().includes(t) || o.shippingDetails.fullName.toLowerCase().includes(t) || o.shippingDetails.city.toLowerCase().includes(t);
  });
  const shown = list.slice(0, 60);

  const TABS: { id: typeof tab; label: string; count: number }[] = [
    { id: 'queue', label: 'To Ship', count: buckets.queue.length },
    { id: 'shipped', label: 'In Transit', count: buckets.shipped.length },
    { id: 'delivered', label: 'Delivered', count: buckets.delivered.length },
  ];

  return (
    <div>
      <AdminHeader title="Delivery" subtitle="Manage shipping, tracking IDs and delivery status" />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-xl bg-black/[0.04] p-1">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === t.id ? 'bg-white text-brand-700 shadow-sm' : 'text-black/55 hover:text-black/80'}`}>
              {t.label} <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === t.id ? 'bg-brand-100 text-brand-700' : 'bg-black/10 text-black/50'}`}>{t.count}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2">
          <Search className="h-4 w-4 text-black/35" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="text-sm outline-none" />
        </div>
      </div>

      {list.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-16 text-center">
          <Truck className="h-12 w-12 text-black/15" />
          <p className="text-black/50">Nothing here right now.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.length > 60 && (
            <p className="text-sm text-black/50">Showing 60 of {list.length} — use search to narrow down.</p>
          )}
          {shown.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-cocoa-900">{o.number}</span>
                    <StatusChip status={o.status} />
                  </div>
                  <div className="mt-1 text-sm text-black/60">{o.shippingDetails.fullName} · {o.shippingDetails.phone}</div>
                  <div className="text-sm text-black/60">{o.shippingDetails.address}, {o.shippingDetails.city}, {o.shippingDetails.province}</div>
                  <div className="mt-1 text-xs text-black/40">{o.items.reduce((s, it) => s + it.qty, 0)} item(s) · {formatMoney(o.total, settings)} · {o.paymentMethodId === 'cod' ? 'COD' : 'Paid online'}</div>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  {o.status !== 'delivered' && (
                    <div className="flex items-center gap-2">
                      <input
                        value={draft[o.id] ?? o.trackingId}
                        onChange={(e) => setDraft((d) => ({ ...d, [o.id]: e.target.value }))}
                        placeholder="Tracking ID"
                        className="w-40 rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500"
                      />
                      <button onClick={() => setTracking(o.id, (draft[o.id] ?? o.trackingId).trim())} className="rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold hover:border-brand-400" aria-label="Save tracking"><Check className="h-4 w-4" /></button>
                    </div>
                  )}
                  {o.trackingId && o.status === 'delivered' && <span className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700">Tracking: {o.trackingId}</span>}
                  <div className="flex gap-2">
                    {tab === 'queue' && (
                      <button onClick={() => updateOrderStatus(o.id, 'shipped' as OrderStatus)} className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700">
                        <Truck className="h-4 w-4" /> Mark Shipped
                      </button>
                    )}
                    {tab === 'shipped' && (
                      <button onClick={() => updateOrderStatus(o.id, 'delivered' as OrderStatus)} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                        <PackageCheck className="h-4 w-4" /> Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
