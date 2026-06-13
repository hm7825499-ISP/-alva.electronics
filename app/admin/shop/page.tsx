'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, FolderTree, ExternalLink, Package, Tag, ArrowUp, ArrowDown } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field, Modal } from '@/components/admin/ui';
import { FileField } from '@/components/admin/FileField';
import type { Category } from '@/lib/types';

export default function AdminShop() {
  const hydrated = useHydrated();
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const brand = useStore((s) => s.brand);
  const addCategory = useStore((s) => s.addCategory);
  const updateCategory = useStore((s) => s.updateCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const homeShortcuts = useStore((s) => s.homeShortcuts);
  const addShortcut = useStore((s) => s.addShortcut);
  const updateShortcut = useStore((s) => s.updateShortcut);
  const deleteShortcut = useStore((s) => s.deleteShortcut);
  const moveShortcut = useStore((s) => s.moveShortcut);

  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ name: '', emoji: '📦' });

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const count = (id: string) => products.filter((p) => p.categoryId === id).length;

  return (
    <div>
      <AdminHeader title="Shop" subtitle="Categories and quick store overview" />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><Package className="h-4 w-4" /> Products</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{products.length}</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><FolderTree className="h-4 w-4" /> Categories</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{categories.length}</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-black/55"><Tag className="h-4 w-4" /> On sale</div><div className="mt-1 font-display text-3xl font-bold text-cocoa-900">{products.filter((p) => p.discountPercent > 0).length}</div></Card>
      </div>

      <Card className="mt-6 p-0">
        <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
          <h2 className="font-display text-lg font-bold text-cocoa-900">Categories</h2>
          <button onClick={() => { setDraft({ name: '', emoji: '📦' }); setCreating(true); }} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add Category</button>
        </div>
        <div className="divide-y divide-black/[0.06]">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-xl">{c.emoji}</span>
                <div>
                  <div className="font-semibold text-cocoa-900">{c.name}</div>
                  <div className="text-xs text-black/45">{count(c.id)} product(s)</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Link href={`/shop?cat=${c.id}`} className="rounded-lg p-2 text-black/45 hover:bg-brand-50 hover:text-brand-700" aria-label="View"><ExternalLink className="h-4 w-4" /></Link>
                <button onClick={() => { setDraft({ name: c.name, emoji: c.emoji }); setEditing(c); }} className="rounded-lg p-2 text-black/55 hover:bg-brand-50 hover:text-brand-700" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => { if (count(c.id) > 0) { alert('Move/delete products in this category first.'); return; } if (confirm(`Delete ${c.name}?`)) deleteCategory(c.id); }} className="rounded-lg p-2 text-black/55 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* homepage shortcuts (circle icons) */}
      <Card className="mt-6 p-0">
        <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-cocoa-900">Homepage Shortcuts</h2>
            <p className="text-xs text-black/45">The round icons under the banner on the home page. Upload an image for each, or it falls back to the emoji/letter.</p>
          </div>
          <button onClick={() => addShortcut({ label: 'New', href: '/shop', emoji: '✨' })} className="flex shrink-0 items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add</button>
        </div>
        <div className="divide-y divide-black/[0.06]">
          {homeShortcuts.map((sc, i) => (
            <div key={sc.id} className="flex flex-wrap items-end gap-3 px-5 py-4">
              <div className="w-24"><FileField label="Image" accept="image/*" kind="image" fileId={sc.fileId} onChange={(id) => updateShortcut(sc.id, { fileId: id })} /></div>
              <div className="min-w-[120px] flex-1"><Field label="Label" value={sc.label} onChange={(v) => updateShortcut(sc.id, { label: v })} /></div>
              <div className="min-w-[160px] flex-1"><Field label="Link" value={sc.href} onChange={(v) => updateShortcut(sc.id, { href: v })} placeholder="/shop?cat=cat_earbuds" /></div>
              <div className="w-16"><Field label="Emoji" value={sc.emoji ?? ''} onChange={(v) => updateShortcut(sc.id, { emoji: v })} /></div>
              <div className="flex items-center gap-1 pb-1">
                <button onClick={() => moveShortcut(sc.id, -1)} disabled={i === 0} className="rounded-lg p-2 text-black/55 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-30" aria-label="Up"><ArrowUp className="h-4 w-4" /></button>
                <button onClick={() => moveShortcut(sc.id, 1)} disabled={i === homeShortcuts.length - 1} className="rounded-lg p-2 text-black/55 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-30" aria-label="Down"><ArrowDown className="h-4 w-4" /></button>
                <button onClick={() => { if (confirm('Delete this shortcut?')) deleteShortcut(sc.id); }} className="rounded-lg p-2 text-black/55 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
          {homeShortcuts.length === 0 && <div className="px-5 py-6 text-center text-sm text-black/45">No shortcuts. Click “Add” to create one.</div>}
        </div>
      </Card>

      {(creating || editing) && (
        <Modal title={editing ? 'Edit Category' : 'Add Category'} onClose={() => { setCreating(false); setEditing(null); }}>
          <div className="space-y-4">
            <div className="grid grid-cols-[80px_1fr] gap-4">
              <Field label="Emoji" value={draft.emoji} onChange={(v) => setDraft((s) => ({ ...s, emoji: v }))} />
              <Field label="Name" value={draft.name} onChange={(v) => setDraft((s) => ({ ...s, name: v }))} placeholder="e.g. Speakers" />
            </div>
            <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
              <button onClick={() => { setCreating(false); setEditing(null); }} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
              <button
                onClick={() => {
                  if (!draft.name.trim()) return;
                  if (editing) updateCategory(editing.id, draft); else addCategory(draft);
                  setCreating(false); setEditing(null);
                }}
                className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
              >{editing ? 'Save' : 'Add'}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
