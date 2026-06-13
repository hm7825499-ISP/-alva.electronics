'use client';

import { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Box, Film, Star, Trash } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { ProductImage } from '@/components/shop/ProductImage';
import { ProductForm } from '@/components/admin/ProductForm';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Modal } from '@/components/admin/ui';
import { finalPrice, formatMoney } from '@/lib/utils';
import type { Product } from '@/lib/types';

export default function AdminProducts() {
  const hydrated = useHydrated();
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const deleteProduct = useStore((s) => s.deleteProduct);
  const deleteProducts = useStore((s) => s.deleteProducts);

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const term = q.toLowerCase();
    return products.filter((p) =>
      (!cat || p.categoryId === cat) &&
      (!term || p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)),
    );
  }, [products, q, cat]);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const toggleSel = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const allOnPage = filtered.length > 0 && filtered.every((p) => selected.includes(p.id));

  return (
    <div>
      <AdminHeader
        title="Products"
        subtitle={`${products.length} total · ${products.filter((p) => p.stock <= 0).length} out of stock`}
        actions={
          <button onClick={() => setCreating(true)} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700">
            <Plus className="h-4 w-4" /> Add Product
          </button>
        }
      />

      <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-black/10 px-3 py-2">
          <Search className="h-4 w-4 text-black/35" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full text-sm outline-none" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
        </select>
        {selected.length > 0 && (
          <button
            onClick={() => { if (confirm(`Delete ${selected.length} product(s)?`)) { deleteProducts(selected); setSelected([]); } }}
            className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            <Trash className="h-4 w-4" /> Delete ({selected.length})
          </button>
        )}
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-left text-xs font-semibold uppercase tracking-wide text-black/45">
              <th className="px-4 py-3">
                <input type="checkbox" checked={allOnPage} onChange={() => setSelected(allOnPage ? [] : filtered.map((p) => p.id))} className="h-4 w-4 accent-brand-600" />
              </th>
              <th className="px-2 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Cost</th>
              <th className="px-4 py-3">Margin</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Media</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const margin = p.price - p.purchasePrice;
              const mPct = p.price > 0 ? Math.round((margin / p.price) * 100) : 0;
              return (
                <tr key={p.id} className="border-b border-black/[0.04] last:border-0 hover:bg-black/[0.015]">
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSel(p.id)} className="h-4 w-4 accent-brand-600" />
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#f3f4f8]">
                        <ProductImage name={p.name} imageUrl={p.imageUrl} imageFileId={p.imageFileIds[0]} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-medium text-cocoa-900">
                          <span className="line-clamp-1">{p.name}</span>
                          {p.featured && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                        </div>
                        <div className="text-xs text-black/40">{p.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-black/55">{categories.find((c) => c.id === p.categoryId)?.name ?? '—'}</td>
                  <td className="px-4 py-3 font-medium text-amber-600">{formatMoney(finalPrice(p), settings)}</td>
                  <td className="px-4 py-3 text-black/55">{formatMoney(p.purchasePrice, settings)}</td>
                  <td className="px-4 py-3"><span className="font-medium text-emerald-600">{mPct}%</span></td>
                  <td className="px-4 py-3"><span className={p.stock <= 0 ? 'font-semibold text-rose-600' : 'text-black/70'}>{p.stock}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 text-black/40">
                      <span className="flex items-center gap-0.5 text-xs">{p.imageFileIds.length || (p.imageUrl ? 1 : 0)}🖼</span>
                      {p.videoFileIds.length > 0 && <span className="flex items-center gap-0.5 text-xs"><Film className="h-3.5 w-3.5" />{p.videoFileIds.length}</span>}
                      {p.modelFileId && <Box className="h-4 w-4 text-brand-600" />}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setEditing(p)} className="rounded-lg p-2 text-black/55 hover:bg-brand-50 hover:text-brand-700" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => { if (confirm(`Delete “${p.name}”?`)) deleteProduct(p.id); }} className="rounded-lg p-2 text-black/55 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="p-12 text-center text-black/45">No products found.</div>}
      </Card>

      {creating && <Modal title="Add Product" onClose={() => setCreating(false)} wide><ProductForm onClose={() => setCreating(false)} /></Modal>}
      {editing && <Modal title="Edit Product" onClose={() => setEditing(null)} wide><ProductForm initial={editing} onClose={() => setEditing(null)} /></Modal>}
    </div>
  );
}
