'use client';

import { useMemo, useState } from 'react';
import { Plus, Trash2, PackagePlus, Boxes } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field, NumField, Modal } from '@/components/admin/ui';
import { formatMoney } from '@/lib/utils';

export default function AdminPurchases() {
  const hydrated = useHydrated();
  const purchases = useStore((s) => s.purchases);
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  const addPurchase = useStore((s) => s.addPurchase);
  const deletePurchase = useStore((s) => s.deletePurchase);

  const [creating, setCreating] = useState(false);
  const [f, setF] = useState({ productId: '', qty: 1, unitCost: 0, supplier: '', note: '' });

  const totalSpend = useMemo(() => purchases.reduce((s, p) => s + p.qty * p.unitCost, 0), [purchases]);
  const totalUnits = useMemo(() => purchases.reduce((s, p) => s + p.qty, 0), [purchases]);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const name = (id: string) => products.find((p) => p.id === id)?.name ?? '(deleted product)';

  return (
    <div>
      <AdminHeader
        title="Purchase Manage"
        subtitle="Record stock purchases — quantity is added to product inventory automatically"
        actions={<button onClick={() => { setF({ productId: products[0]?.id ?? '', qty: 1, unitCost: products[0]?.purchasePrice ?? 0, supplier: '', note: '' }); setCreating(true); }} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Record Purchase</button>}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><Boxes className="h-4 w-4" /> Units purchased</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{totalUnits}</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><PackagePlus className="h-4 w-4" /> Purchase records</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{purchases.length}</div></Card>
        <Card className="p-5"><div className="text-black/55">Total spend</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{formatMoney(totalSpend, settings)}</div></Card>
      </div>

      <Card className="mt-6 overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-left text-xs font-semibold uppercase tracking-wide text-black/45">
              <th className="px-5 py-3">Date</th><th className="px-4 py-3">Product</th><th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Qty</th><th className="px-4 py-3">Unit cost</th><th className="px-4 py-3">Total</th><th className="px-5 py-3 text-right">—</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((p) => (
              <tr key={p.id} className="border-b border-black/[0.04] last:border-0 hover:bg-black/[0.015]">
                <td className="px-5 py-3 text-black/55">{new Date(p.createdAt).toLocaleDateString('en-PK')}</td>
                <td className="px-4 py-3 font-medium text-cocoa-900">{name(p.productId)}</td>
                <td className="px-4 py-3 text-black/60">{p.supplier || '—'}</td>
                <td className="px-4 py-3 text-black/70">{p.qty}</td>
                <td className="px-4 py-3 text-black/70">{formatMoney(p.unitCost, settings)}</td>
                <td className="px-4 py-3 font-bold text-cocoa-900">{formatMoney(p.qty * p.unitCost, settings)}</td>
                <td className="px-5 py-3 text-right">
                  <button onClick={() => { if (confirm('Delete this purchase? Stock will be reduced.')) deletePurchase(p.id); }} className="rounded-lg p-2 text-black/55 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {purchases.length === 0 && <div className="p-12 text-center text-black/45">No purchases recorded yet.</div>}
      </Card>

      {creating && (
        <Modal title="Record Purchase" onClose={() => setCreating(false)}>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-black/70">Product</label>
              <select value={f.productId} onChange={(e) => { const pid = e.target.value; setF((s) => ({ ...s, productId: pid, unitCost: products.find((p) => p.id === pid)?.purchasePrice ?? s.unitCost })); }} className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500">
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Quantity" value={f.qty} onChange={(v) => setF((s) => ({ ...s, qty: v }))} />
              <NumField label="Unit cost (Rs)" value={f.unitCost} onChange={(v) => setF((s) => ({ ...s, unitCost: v }))} />
            </div>
            <Field label="Supplier" value={f.supplier} onChange={(v) => setF((s) => ({ ...s, supplier: v }))} placeholder="e.g. China import / local vendor" />
            <Field label="Note (optional)" value={f.note} onChange={(v) => setF((s) => ({ ...s, note: v }))} />
            <div className="rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">Total: {formatMoney(f.qty * f.unitCost, settings)} · adds {f.qty} to stock</div>
            <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
              <button onClick={() => setCreating(false)} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
              <button onClick={() => { if (f.productId && f.qty > 0) { addPurchase(f); setCreating(false); } }} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700">Save & add stock</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
