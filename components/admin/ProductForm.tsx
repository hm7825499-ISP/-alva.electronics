'use client';

import { useState } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import type { Product, SpecRow } from '@/lib/types';
import { useStore } from '@/store/useStore';
import { templateFor } from '@/lib/specs';
import { Field, NumField, Toggle } from './ui';
import { FileField } from './FileField';
import { MultiFileField } from './MultiFileField';

type Draft = Omit<Product, 'id' | 'createdAt'>;

const empty = (categoryId: string): Draft => ({
  name: '', categoryId, brand: '', description: '',
  price: 0, purchasePrice: 0, discountPercent: 0, stock: 0,
  rating: 4.5, reviews: 0, featured: false,
  returnable: true, returnDays: 7,
  imageFileIds: [], imageUrl: '', videoFileIds: [], modelFileId: undefined,
  specs: templateFor(categoryId),
});

export function ProductForm({ initial, onClose }: { initial?: Product; onClose: () => void }) {
  const categories = useStore((s) => s.categories);
  const addProduct = useStore((s) => s.addProduct);
  const updateProduct = useStore((s) => s.updateProduct);
  const storeBrand = useStore((s) => s.brand.name);

  const [d, setD] = useState<Draft>(() =>
    initial
      ? { ...initial, imageUrl: initial.imageUrl ?? '', specs: initial.specs.map((r) => ({ ...r })) }
      : empty(categories[0]?.id ?? 'cat_earbuds'),
  );
  const [err, setErr] = useState('');
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((s) => ({ ...s, [k]: v }));

  const setSpec = (i: number, patch: Partial<SpecRow>) =>
    setD((s) => ({ ...s, specs: s.specs.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) }));
  const addSpec = () => setD((s) => ({ ...s, specs: [...s.specs, { label: '', value: '' }] }));
  const removeSpec = (i: number) => setD((s) => ({ ...s, specs: s.specs.filter((_, idx) => idx !== i) }));
  const loadTemplate = () => setD((s) => ({ ...s, specs: templateFor(s.categoryId) }));

  const save = () => {
    if (!d.name.trim()) return setErr('Product name is required.');
    if (d.price <= 0) return setErr('Price must be greater than 0.');
    const clean: Draft = {
      ...d,
      name: d.name.trim(),
      brand: d.brand.trim() || storeBrand,
      imageUrl: d.imageUrl?.trim() || undefined,
      specs: d.specs.filter((r) => r.label.trim() || r.value.trim()),
    };
    if (initial) updateProduct(initial.id, clean);
    else addProduct(clean);
    onClose();
  };

  const margin = d.price - d.purchasePrice;
  const marginPct = d.price > 0 ? Math.round((margin / d.price) * 100) : 0;

  return (
    <div className="space-y-5">
      <Field label="Product name *" value={d.name} onChange={(v) => set('name', v)} placeholder="e.g. Buds Pro ANC" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-black/70">Category</label>
          <select value={d.categoryId} onChange={(e) => set('categoryId', e.target.value)} className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
          </select>
        </div>
        <Field label="Brand" value={d.brand} onChange={(v) => set('brand', v)} />
      </div>

      <Field label="Description" value={d.description} onChange={(v) => set('description', v)} textarea rows={3} />

      <div className="grid gap-4 sm:grid-cols-3">
        <NumField label="Selling price (Rs) *" value={d.price} onChange={(v) => set('price', v)} />
        <NumField label="Purchase cost (Rs)" value={d.purchasePrice} onChange={(v) => set('purchasePrice', v)} />
        <NumField label="Discount %" value={d.discountPercent} onChange={(v) => set('discountPercent', v)} />
      </div>
      {d.price > 0 && (
        <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          Margin per unit: Rs {margin.toLocaleString('en-PK')} ({marginPct}%)
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <NumField label="Stock" value={d.stock} onChange={(v) => set('stock', v)} />
        <NumField label="Rating (0–5)" value={d.rating} onChange={(v) => set('rating', v)} step={0.1} />
        <NumField label="Reviews count" value={d.reviews} onChange={(v) => set('reviews', v)} />
      </div>

      <label className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-[#f7f8fc] px-4 py-3">
        <span className="text-sm font-medium">Feature on homepage</span>
        <Toggle on={d.featured} onChange={(v) => set('featured', v)} />
      </label>

      <div className="space-y-3 rounded-xl border border-black/[0.07] p-4">
        <label className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-cocoa-900">Returns / refund allowed</div>
            <div className="text-xs text-black/45">Customer sees a “Request return” option after delivery.</div>
          </div>
          <Toggle on={d.returnable} onChange={(v) => set('returnable', v)} />
        </label>
        {d.returnable && (
          <NumField label="Return window (days after delivery)" value={d.returnDays} onChange={(v) => set('returnDays', v)} />
        )}
      </div>

      {/* media */}
      <div className="space-y-4 rounded-xl border border-black/[0.07] p-4">
        <div className="text-sm font-bold text-cocoa-900">Media</div>
        <MultiFileField label="Product photos" accept="image/*" kind="image" ids={d.imageFileIds} onChange={(ids) => set('imageFileIds', ids)} hint="First photo is the cover. Upload multiple angles." />
        <MultiFileField label="Product videos" accept="video/*" kind="video" ids={d.videoFileIds} onChange={(ids) => set('videoFileIds', ids)} hint="Optional — short demo/review clips." />
        <FileField label="3D model (.glb)" accept=".glb,model/gltf-binary" kind="model" fileId={d.modelFileId} onChange={(id) => set('modelFileId', id)} hint="Optional — shows a “3D View” on the product page." />
        <Field label="Or paste an image URL (cover fallback)" value={d.imageUrl ?? ''} onChange={(v) => set('imageUrl', v)} placeholder="https://…" />
      </div>

      {/* specs */}
      <div className="rounded-xl border border-black/[0.07] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-bold text-cocoa-900">Specifications</div>
          <button type="button" onClick={loadTemplate} className="flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100">
            <Sparkles className="h-3.5 w-3.5" /> Load {d.categoryId === 'cat_earbuds' ? 'earbuds' : 'smartwatch'} template
          </button>
        </div>
        <div className="space-y-2">
          {d.specs.map((row, i) => (
            <div key={i} className="flex gap-2">
              <input value={row.label} onChange={(e) => setSpec(i, { label: e.target.value })} placeholder="Label" className="w-2/5 rounded-lg border border-black/10 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500" />
              <input value={row.value} onChange={(e) => setSpec(i, { value: e.target.value })} placeholder="Value" className="flex-1 rounded-lg border border-black/10 px-2.5 py-1.5 text-sm outline-none focus:border-brand-500" />
              <button type="button" onClick={() => removeSpec(i)} className="rounded-lg px-2 text-black/35 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove spec"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          <button type="button" onClick={addSpec} className="flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            <Plus className="h-4 w-4" /> Add specification row
          </button>
        </div>
      </div>

      {err && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{err}</p>}

      <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
        <button onClick={onClose} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
        <button onClick={save} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700">{initial ? 'Save changes' : 'Add product'}</button>
      </div>
    </div>
  );
}
