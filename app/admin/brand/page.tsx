'use client';

import { useState } from 'react';
import { Instagram, Facebook, Linkedin, Youtube, Twitter, Music2, Check } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { useFileURL } from '@/lib/files';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field } from '@/components/admin/ui';
import { FileField } from '@/components/admin/FileField';
import type { BrandSocials } from '@/lib/types';

const SOCIALS: { key: keyof BrandSocials; label: string; icon: any; placeholder: string }[] = [
  { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/zelox' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'https://facebook.com/zelox' },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/company/zelox' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'https://youtube.com/@zelox' },
  { key: 'tiktok', label: 'TikTok', icon: Music2, placeholder: 'https://tiktok.com/@zelox' },
  { key: 'twitter', label: 'Twitter / X', icon: Twitter, placeholder: 'https://x.com/zelox' },
];

export default function AdminBrand() {
  const hydrated = useHydrated();
  const brand = useStore((s) => s.brand);
  const updateBrand = useStore((s) => s.updateBrand);
  const logoUrl = useFileURL(brand.logoFileId);
  const [saved, setSaved] = useState(false);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const setSocial = (k: keyof BrandSocials, v: string) => updateBrand({ socials: { ...brand.socials, [k]: v } });
  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1500); };

  return (
    <div>
      <AdminHeader
        title="Brand"
        subtitle="Your store identity, logo and social links (shown across the site footer & header)"
        actions={<button onClick={flash} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">{saved ? <><Check className="h-4 w-4" /> Saved</> : 'Saved automatically'}</button>}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-cocoa-900">Identity</h2>
            <Field label="Brand name" value={brand.name} onChange={(v) => updateBrand({ name: v })} />
            <Field label="Tagline" value={brand.tagline} onChange={(v) => updateBrand({ tagline: v })} placeholder="Hear more. Do more." />
            <Field label="Description" value={brand.description} onChange={(v) => updateBrand({ description: v })} textarea rows={4} />
          </Card>

          <Card className="space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-cocoa-900">Social Links</h2>
            <p className="-mt-2 text-sm text-black/50">Only filled links appear as clickable icons on the site.</p>
            {SOCIALS.map(({ key, label, icon: Icon, placeholder }) => (
              <div key={key}>
                <label className="mb-1 flex items-center gap-2 text-sm font-medium text-black/70"><Icon className="h-4 w-4 text-brand-700" /> {label}</label>
                <input value={brand.socials[key]} onChange={(e) => setSocial(key, e.target.value)} placeholder={placeholder} className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </div>
            ))}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 font-display text-lg font-bold text-cocoa-900">Logo</h2>
            {logoUrl && (
              <div className="mb-4 flex items-center justify-center rounded-xl bg-[#f3f4f8] p-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="logo" className="max-h-16 w-auto" />
              </div>
            )}
            <FileField label="Brand logo" accept="image/*" kind="image" fileId={brand.logoFileId} onChange={(id) => updateBrand({ logoFileId: id })} hint="PNG with transparent background works best (≈ 200×60)." />
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 font-display text-lg font-bold text-cocoa-900">Preview</h2>
            <div className="rounded-xl bg-ink p-5 text-white">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt={brand.name} className="h-9 w-auto" />
              ) : (
                <span className="font-display text-lg font-bold">{brand.name}</span>
              )}
              <p className="mt-2 text-sm text-white/70 line-clamp-3">{brand.description}</p>
              <div className="mt-3 flex gap-2">
                {SOCIALS.filter((s) => brand.socials[s.key]?.trim()).map(({ key, icon: Icon }) => (
                  <span key={key} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/80"><Icon className="h-4 w-4" /></span>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
