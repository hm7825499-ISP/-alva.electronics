'use client';

import { useState } from 'react';
import { AlertTriangle, RotateCcw, Trash2, Check, Plus, Database } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field, NumField, Toggle } from '@/components/admin/ui';
import type { ContactInfo, PaymentMethod } from '@/lib/types';
import { uid } from '@/lib/utils';

export default function AdminSettings() {
  const hydrated = useHydrated();
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetCatalog = useStore((s) => s.resetCatalog);
  const clearCatalog = useStore((s) => s.clearCatalog);
  const resetAll = useStore((s) => s.resetAll);
  const loadDemoData = useStore((s) => s.loadDemoData);
  const [saved, setSaved] = useState(false);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const setContact = (k: keyof ContactInfo, v: string) => updateSettings({ contact: { ...settings.contact, [k]: v } });
  const setMethod = (id: string, patch: Partial<PaymentMethod>) =>
    updateSettings({ paymentMethods: settings.paymentMethods.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  const addMethod = () =>
    updateSettings({ paymentMethods: [...settings.paymentMethods, { id: uid('pm'), label: 'New Method', type: 'online', enabled: true, accountName: '', accountNumber: '', instructions: 'Send the exact total, then upload your payment screenshot.' }] });
  const removeMethod = (id: string) =>
    updateSettings({ paymentMethods: settings.paymentMethods.filter((m) => m.id !== id) });
  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1500); };

  return (
    <div>
      <AdminHeader
        title="Settings"
        subtitle="Store, payments, contact and homepage configuration"
        actions={<button onClick={flash} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">{saved ? <><Check className="h-4 w-4" /> Saved</> : 'Saved automatically'}</button>}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* store basics */}
        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-cocoa-900">Store Basics</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Currency symbol" value={settings.currencySymbol} onChange={(v) => updateSettings({ currencySymbol: v })} />
            <Field label="Currency code" value={settings.currency} onChange={(v) => updateSettings({ currency: v })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumField label="Shipping fee (Rs)" value={settings.shippingFee} onChange={(v) => updateSettings({ shippingFee: v })} />
            <NumField label="Free shipping over (Rs)" value={settings.freeShippingOver} onChange={(v) => updateSettings({ freeShippingOver: v })} />
          </div>
        </Card>

        {/* payments */}
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-cocoa-900">Payments</h2>
            <button onClick={addMethod} className="flex items-center gap-1.5 rounded-lg bg-cocoa-800 px-3 py-2 text-sm font-semibold text-white hover:bg-cocoa-900"><Plus className="h-4 w-4" /> Add method</button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumField label="COD fee (+Rs)" value={settings.codFee} onChange={(v) => updateSettings({ codFee: v })} />
            <NumField label="Online discount (%)" value={settings.onlineDiscountPercent} onChange={(v) => updateSettings({ onlineDiscountPercent: v })} />
          </div>
          <div className="space-y-3 pt-1">
            <div className="text-sm font-medium text-black/60">Payment methods</div>
            {settings.paymentMethods.map((m) => (
              <div key={m.id} className="rounded-xl border border-black/[0.07] p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input value={m.label} onChange={(e) => setMethod(m.id, { label: e.target.value })} className="min-w-[130px] flex-1 rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold outline-none focus:border-brand-500" />
                  <select value={m.type} onChange={(e) => setMethod(m.id, { type: e.target.value as 'cod' | 'online' })} className="rounded-lg border border-black/10 px-2 py-2 text-xs outline-none focus:border-brand-500">
                    <option value="online">Online</option>
                    <option value="cod">COD</option>
                  </select>
                  <Toggle on={m.enabled} onChange={(v) => setMethod(m.id, { enabled: v })} />
                  <button onClick={() => removeMethod(m.id)} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                </div>
                {m.type === 'online' && (
                  <div className="mt-3 space-y-3">
                    <Field label="Account title / name" value={m.accountName ?? ''} onChange={(v) => setMethod(m.id, { accountName: v })} />
                    <Field label="Account / wallet number" value={m.accountNumber ?? ''} onChange={(v) => setMethod(m.id, { accountNumber: v })} />
                    <Field label="Instructions for customer" value={m.instructions ?? ''} onChange={(v) => setMethod(m.id, { instructions: v })} />
                  </div>
                )}
              </div>
            ))}
            <p className="text-xs text-black/45">For online methods, the account title &amp; number you enter here are shown to the customer at checkout. They send payment and upload a screenshot, which you confirm under <b>Orders</b>.</p>
          </div>
        </Card>

        {/* contact */}
        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-cocoa-900">Contact Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Phone" value={settings.contact.phone} onChange={(v) => setContact('phone', v)} />
            <Field label="WhatsApp" value={settings.contact.whatsapp} onChange={(v) => setContact('whatsapp', v)} />
          </div>
          <Field label="Email" value={settings.contact.email} onChange={(v) => setContact('email', v)} />
          <div className="grid grid-cols-2 gap-4">
            <Field label="City" value={settings.contact.city} onChange={(v) => setContact('city', v)} />
            <Field label="Working hours" value={settings.contact.hours} onChange={(v) => setContact('hours', v)} />
          </div>
          <Field label="Address" value={settings.contact.address} onChange={(v) => setContact('address', v)} />
        </Card>

        {/* homepage hero */}
        <Card className="space-y-4 p-6">
          <h2 className="font-display text-lg font-bold text-cocoa-900">Homepage Hero (fallback)</h2>
          <p className="-mt-2 text-sm text-black/50">Shown when no banners are added (manage rich slides in <b>Banners</b>).</p>
          <Field label="Hero title" value={settings.heroTitle} onChange={(v) => updateSettings({ heroTitle: v })} />
          <Field label="Hero subtitle" value={settings.heroSubtitle} onChange={(v) => updateSettings({ heroSubtitle: v })} textarea rows={3} />
        </Card>
      </div>

      {/* demo data */}
      <Card className="mt-6 p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-cocoa-900"><Database className="h-5 w-5 text-brand-600" /> Demo / Preview Data</h2>
        <p className="mt-1 text-sm text-black/55">See your whole store fully populated — products, 2 years of orders, customer reviews, homepage testimonials, finance and analytics. Perfect for screenshots and demos. Run <b>Factory reset</b> below to clear it before going live.</p>
        <button onClick={() => { if (confirm('Load 2 years of sample data? This replaces current products, orders, reviews and analytics.')) { loadDemoData(); flash(); } }} className="mt-4 flex items-center gap-2 rounded-xl bg-cocoa-800 px-5 py-3 text-sm font-bold text-white hover:bg-cocoa-900"><Database className="h-4 w-4" /> Load 2-year sample data</button>
      </Card>

      {/* danger zone */}
      <Card className="mt-6 border-rose-200 p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-rose-600"><AlertTriangle className="h-5 w-5" /> Danger Zone</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <button onClick={() => { if (confirm('Reset categories and clear products?')) resetCatalog(); }} className="flex items-center justify-center gap-2 rounded-xl border border-black/10 px-4 py-3 text-sm font-semibold hover:border-brand-400"><RotateCcw className="h-4 w-4" /> Reset catalog</button>
          <button onClick={() => { if (confirm('Delete ALL products? This cannot be undone.')) clearCatalog(); }} className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Clear all products</button>
          <button onClick={() => { if (confirm('Reset EVERYTHING (products, orders, settings, finance) to a clean slate?')) resetAll(); }} className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-700"><Trash2 className="h-4 w-4" /> Factory reset</button>
        </div>
        <p className="mt-3 text-xs text-black/45">Uploaded media stays in your browser&apos;s local storage until cleared.</p>
      </Card>
    </div>
  );
}
