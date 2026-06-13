'use client';

import { useState } from 'react';
import { Plus, Trash2, Megaphone, Tag, Star, Power } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field, NumField, Toggle, Modal } from '@/components/admin/ui';
import { finalPrice, formatMoney } from '@/lib/utils';

export default function AdminPromotions() {
  const hydrated = useHydrated();
  const coupons = useStore((s) => s.coupons);
  const addCoupon = useStore((s) => s.addCoupon);
  const updateCoupon = useStore((s) => s.updateCoupon);
  const deleteCoupon = useStore((s) => s.deleteCoupon);
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  const updateProduct = useStore((s) => s.updateProduct);

  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState('');
  const [percent, setPercent] = useState(10);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const featured = products.filter((p) => p.featured);
  const onSale = products.filter((p) => p.discountPercent > 0);

  return (
    <div>
      <AdminHeader title="My Promotion" subtitle="Coupons, featured products and active discounts" />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><Tag className="h-4 w-4" /> Active coupons</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{coupons.filter((c) => c.active).length}</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><Star className="h-4 w-4" /> Featured</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{featured.length}</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><Megaphone className="h-4 w-4" /> On sale</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{onSale.length}</div></Card>
      </div>

      {/* coupons */}
      <Card className="mt-6 p-0">
        <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
          <h2 className="font-display text-lg font-bold text-cocoa-900">Coupon Codes</h2>
          <button onClick={() => setCreating(true)} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> New Coupon</button>
        </div>
        <div className="divide-y divide-black/[0.06]">
          {coupons.length === 0 && <div className="p-8 text-center text-black/45">No coupons yet.</div>}
          {coupons.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="rounded-lg border-2 border-dashed border-brand-300 bg-brand-50 px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-brand-700">{c.code}</span>
                <span className="font-display text-lg font-bold text-amber-500">{c.percent}% off</span>
              </div>
              <div className="flex items-center gap-4">
                <Toggle on={c.active} onChange={(v) => updateCoupon(c.id, { active: v })} label={c.active ? 'Active' : 'Disabled'} />
                <button onClick={() => { if (confirm(`Delete coupon ${c.code}?`)) deleteCoupon(c.id); }} className="rounded-lg p-2 text-black/55 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* featured manager */}
      <Card className="mt-6 p-0">
        <div className="border-b border-black/[0.06] px-5 py-4">
          <h2 className="font-display text-lg font-bold text-cocoa-900">Featured on Homepage</h2>
          <p className="text-sm text-black/50">Toggle which products appear in featured/“best seller” style spots.</p>
        </div>
        <div className="grid gap-3 p-5 sm:grid-cols-2">
          {products.map((p) => (
            <label key={p.id} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${p.featured ? 'border-amber-300 bg-amber-50/50' : 'border-black/[0.07] hover:border-brand-300'}`}>
              <div className="min-w-0">
                <div className="line-clamp-1 text-sm font-semibold text-cocoa-900">{p.name}</div>
                <div className="text-xs text-black/45">{formatMoney(finalPrice(p), settings)}{p.discountPercent > 0 ? ` · -${p.discountPercent}%` : ''}</div>
              </div>
              <Toggle on={p.featured} onChange={(v) => updateProduct(p.id, { featured: v })} />
            </label>
          ))}
        </div>
      </Card>

      {creating && (
        <Modal title="New Coupon" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <Field label="Coupon code" value={code} onChange={(v) => setCode(v.toUpperCase())} placeholder="e.g. EID25" />
            <NumField label="Discount %" value={percent} onChange={setPercent} />
            <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
              <button onClick={() => setCreating(false)} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
              <button
                onClick={() => { if (code.trim() && percent > 0) { addCoupon({ code, percent, active: true }); setCode(''); setPercent(10); setCreating(false); } }}
                className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
              >Create coupon</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
