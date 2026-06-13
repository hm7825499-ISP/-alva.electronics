'use client';

import { Plus, Trash2, Check } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field } from '@/components/admin/ui';

export default function AdminContent() {
  const hydrated = useHydrated();
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const policies = useStore((s) => s.policies);
  const updatePolicies = useStore((s) => s.updatePolicies);
  const faqs = useStore((s) => s.faqs);
  const addFaq = useStore((s) => s.addFaq);
  const updateFaq = useStore((s) => s.updateFaq);
  const deleteFaq = useStore((s) => s.deleteFaq);
  const [saved, setSaved] = useState(false);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1500); };

  return (
    <div>
      <AdminHeader
        title="Pages & Content"
        subtitle="Announcement bar, info pages and FAQs — these update across your website instantly"
        actions={<button onClick={flash} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">{saved ? <><Check className="h-4 w-4" /> Saved</> : 'Saved automatically'}</button>}
      />

      {/* announcement */}
      <Card className="mb-6 space-y-3 p-6">
        <h2 className="font-display text-lg font-bold text-cocoa-900">Announcement Bar</h2>
        <p className="-mt-1 text-sm text-black/50">The scrolling strip at the very top of your site. Leave empty to hide it.</p>
        <Field label="Announcement text" value={settings.announcement} onChange={(v) => updateSettings({ announcement: v })} placeholder="Free delivery all over Pakistan · COD available" />
      </Card>

      {/* page content */}
      <Card className="mb-6 space-y-4 p-6">
        <h2 className="font-display text-lg font-bold text-cocoa-900">Page Content</h2>
        <p className="-mt-2 text-sm text-black/50">Tip: leave a blank line between paragraphs.</p>
        <Field label="About Us" value={policies.about} onChange={(v) => updatePolicies({ about: v })} textarea rows={4} />
        <Field label="Buying Guide" value={policies.guide} onChange={(v) => updatePolicies({ guide: v })} textarea rows={4} />
        <div className="grid gap-4 lg:grid-cols-2">
          <Field label="Shipping & Delivery Policy" value={policies.shipping} onChange={(v) => updatePolicies({ shipping: v })} textarea rows={5} />
          <Field label="Return & Exchange Policy" value={policies.returns} onChange={(v) => updatePolicies({ returns: v })} textarea rows={5} />
          <Field label="Privacy Policy" value={policies.privacy} onChange={(v) => updatePolicies({ privacy: v })} textarea rows={5} />
          <Field label="Terms of Service" value={policies.terms} onChange={(v) => updatePolicies({ terms: v })} textarea rows={5} />
        </div>
      </Card>

      {/* faqs */}
      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-cocoa-900">FAQs</h2>
          <button onClick={() => addFaq({ q: 'New question?', a: 'Answer here.' })} className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add FAQ</button>
        </div>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <div key={f.id} className="rounded-xl border border-black/[0.07] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wide text-black/40">Q{i + 1}</span>
                <button onClick={() => { if (confirm('Delete this FAQ?')) deleteFaq(f.id); }} className="rounded-lg p-1.5 text-black/45 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="space-y-3">
                <Field label="Question" value={f.q} onChange={(v) => updateFaq(f.id, { q: v })} />
                <Field label="Answer" value={f.a} onChange={(v) => updateFaq(f.id, { a: v })} textarea rows={2} />
              </div>
            </div>
          ))}
          {faqs.length === 0 && <div className="py-6 text-center text-sm text-black/45">No FAQs yet. Click “Add FAQ”.</div>}
        </div>
      </Card>
    </div>
  );
}
