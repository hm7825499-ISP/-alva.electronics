'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Film, Box } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { useFileURL } from '@/lib/files';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field, Modal } from '@/components/admin/ui';
import { FileField } from '@/components/admin/FileField';
import type { Banner, BannerMedia, BannerAspect } from '@/lib/types';
import { BANNER_ASPECTS } from '@/lib/types';

type Draft = Omit<Banner, 'id' | 'createdAt'>;
const empty: Draft = { title: '', subtitle: '', ctaText: 'Shop Now', ctaHref: '/shop', mediaType: 'image', aspect: '16/9', fileId: undefined, imageUrl: '' };

function Thumb({ b }: { b: Banner }) {
  const url = useFileURL(b.mediaType !== 'model' ? b.fileId : undefined);
  const src = b.imageUrl || url;
  if (b.mediaType === 'image' && src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={b.title} className="h-full w-full object-cover" />;
  }
  if (b.mediaType === 'video' && url) return <video src={url} className="h-full w-full object-cover" muted />;
  return (
    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-600 to-violet-600 text-white">
      {b.mediaType === 'model' ? <Box className="h-6 w-6" /> : b.mediaType === 'video' ? <Film className="h-6 w-6" /> : <ImageIcon className="h-6 w-6" />}
    </span>
  );
}

export default function AdminBanners() {
  const hydrated = useHydrated();
  const banners = useStore((s) => s.banners);
  const addBanner = useStore((s) => s.addBanner);
  const updateBanner = useStore((s) => s.updateBanner);
  const deleteBanner = useStore((s) => s.deleteBanner);
  const moveBanner = useStore((s) => s.moveBanner);

  const [editing, setEditing] = useState<Banner | null>(null);
  const [creating, setCreating] = useState(false);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  return (
    <div>
      <AdminHeader
        title="Banners"
        subtitle="Homepage hero slides — images, videos or 3D models. They auto-rotate."
        actions={<button onClick={() => setCreating(true)} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add Banner</button>}
      />

      {banners.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-16 text-center">
          <ImageIcon className="h-12 w-12 text-black/15" />
          <p className="text-black/50">No banners yet — your homepage shows a default gradient hero.</p>
          <button onClick={() => setCreating(true)} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Add your first banner</button>
        </Card>
      ) : (
        <div className="space-y-3">
          {banners.map((b, i) => (
            <Card key={b.id} className="flex flex-wrap items-center gap-4 p-3">
              <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl"><Thumb b={b} /></div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase text-brand-700">{b.mediaType}</span>
                  <span className="font-semibold text-cocoa-900 line-clamp-1">{b.title || '(no title)'}</span>
                </div>
                <div className="mt-0.5 text-sm text-black/50 line-clamp-1">{b.subtitle}</div>
                <div className="mt-0.5 text-xs text-black/40">CTA: {b.ctaText} → {b.ctaHref}</div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => moveBanner(b.id, -1)} disabled={i === 0} className="rounded-lg p-2 text-black/50 hover:bg-black/5 disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button onClick={() => moveBanner(b.id, 1)} disabled={i === banners.length - 1} className="rounded-lg p-2 text-black/50 hover:bg-black/5 disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button onClick={() => setEditing(b)} className="rounded-lg p-2 text-black/55 hover:bg-brand-50 hover:text-brand-700" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => { if (confirm('Delete this banner?')) deleteBanner(b.id); }} className="rounded-lg p-2 text-black/55 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {(creating || editing) && (
        <BannerModal
          initial={editing ?? undefined}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSave={(d) => { if (editing) updateBanner(editing.id, d); else addBanner(d); setCreating(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function BannerModal({ initial, onClose, onSave }: { initial?: Banner; onClose: () => void; onSave: (d: Draft) => void }) {
  const [d, setD] = useState<Draft>(() => initial ? { ...initial, imageUrl: initial.imageUrl ?? '' } : { ...empty });
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((s) => ({ ...s, [k]: v }));

  const accept = d.mediaType === 'image' ? 'image/*' : d.mediaType === 'video' ? 'video/*' : '.glb,model/gltf-binary';

  return (
    <Modal title={initial ? 'Edit Banner' : 'Add Banner'} onClose={onClose}>
      <div className="space-y-4">
        <Field label="Title" value={d.title} onChange={(v) => set('title', v)} placeholder="e.g. Smartwatch — New Arrival" />
        <Field label="Subtitle" value={d.subtitle} onChange={(v) => set('subtitle', v)} placeholder="Short supporting line" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Button text" value={d.ctaText} onChange={(v) => set('ctaText', v)} />
          <Field label="Button link" value={d.ctaHref} onChange={(v) => set('ctaHref', v)} placeholder="/shop?cat=cat_smartwatch" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-black/70">Media type</label>
          <div className="grid grid-cols-3 gap-2">
            {(['image', 'video', 'model'] as BannerMedia[]).map((m) => (
              <button key={m} onClick={() => set('mediaType', m)} className={`rounded-lg border py-2 text-sm font-semibold capitalize transition ${d.mediaType === m ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-black/10 hover:border-brand-300'}`}>
                {m === 'model' ? '3D (.glb)' : m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-black/70">Banner size / shape</label>
          <select value={d.aspect} onChange={(e) => set('aspect', e.target.value as BannerAspect)} className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500">
            {BANNER_ASPECTS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
          <p className="mt-1 text-xs text-black/45">Pick any shape — wide, tall or square. The image fills the chosen ratio.</p>
        </div>
        <FileField label={`Upload ${d.mediaType === 'model' ? '.glb model' : d.mediaType}`} accept={accept} kind={d.mediaType} fileId={d.fileId} onChange={(id) => set('fileId', id)} hint="Recommended hero size ≈ 1920 × 550 px" />
        {d.mediaType === 'image' && <Field label="Or paste image URL" value={d.imageUrl ?? ''} onChange={(v) => set('imageUrl', v)} placeholder="https://…" />}

        <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
          <button onClick={onClose} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
          <button onClick={() => onSave(d)} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700">{initial ? 'Save' : 'Add banner'}</button>
        </div>
      </div>
    </Modal>
  );
}
