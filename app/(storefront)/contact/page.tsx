'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock4, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { isValidEmail } from '@/lib/auth';

export default function ContactPage() {
  const hydrated = useHydrated();
  const settings = useStore((s) => s.settings);
  const brand = useStore((s) => s.brand);
  const addMessage = useStore((s) => s.addMessage);

  const [f, setF] = useState({ name: '', email: '', body: '' });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5" />;

  const c = settings.contact;
  const cards = [
    { icon: Phone, t: 'Phone', v: c.phone },
    { icon: MessageCircle, t: 'WhatsApp', v: c.whatsapp },
    { icon: Mail, t: 'Email', v: c.email },
    { icon: MapPin, t: 'Address', v: c.address },
    { icon: Clock4, t: 'Working Hours', v: c.hours },
  ].filter((x) => x.v?.trim());

  const submit = () => {
    if (!f.name.trim()) return setErr('Please enter your name.');
    if (!isValidEmail(f.email)) return setErr('Please enter a valid email.');
    if (!f.body.trim()) return setErr('Please write your message.');
    addMessage({ type: 'contact', name: f.name.trim(), email: f.email.trim(), body: f.body.trim() });
    setSent(true);
  };

  return (
    <div className="-mx-4 -mt-6 lg:-mx-6">
      <div className="bg-cream py-12 text-center">
        <h1 className="font-display text-2xl font-bold text-cocoa-900 sm:text-3xl">Contact Us</h1>
        <p className="mt-2 text-sm text-cocoa-600">
          <Link href="/" className="hover:underline">Home</Link><span className="mx-2">/</span><span className="font-medium">Contact Us</span>
        </p>
      </div>

      <div className="mx-auto max-w-[1320px] px-4 py-10 lg:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map(({ icon: Icon, t, v }) => (
            <div key={t} className="rounded-2xl border border-black/[0.07] bg-white p-5 text-center shadow-card">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border-2 border-amber-400 text-amber-500"><Icon className="h-5 w-5" /></span>
              <div className="mt-3 font-display text-sm font-bold text-cocoa-900">{t}</div>
              <div className="mt-1 break-words text-sm text-black/55">{v}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.07] bg-white p-7 shadow-card">
            <h2 className="font-display text-lg font-bold text-cocoa-900">About {brand.name}</h2>
            <p className="mt-3 text-sm leading-relaxed text-black/60">{brand.description}</p>
            <p className="mt-3 text-sm font-semibold text-brand-700">{brand.tagline}</p>
          </div>

          <div className="rounded-2xl border border-black/[0.07] bg-white p-7 shadow-card">
            {sent ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <p className="mt-3 font-display text-lg font-bold text-cocoa-900">Message sent!</p>
                <p className="mt-1 text-sm text-black/55">We&apos;ll get back to you within 24 hours.</p>
              </div>
            ) : (
              <>
                <h2 className="font-display text-lg font-bold text-cocoa-900">Send us a message</h2>
                <div className="mt-4 space-y-3.5">
                  <input value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setErr(''); }} placeholder="Your name *" className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
                  <input value={f.email} onChange={(e) => { setF({ ...f, email: e.target.value }); setErr(''); }} placeholder="Your email *" className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
                  <textarea value={f.body} onChange={(e) => { setF({ ...f, body: e.target.value }); setErr(''); }} placeholder="Your message *" rows={5} className="w-full resize-none rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
                </div>
                {err && <p className="mt-2 text-sm text-rose-600">{err}</p>}
                <button onClick={submit} className="mt-4 flex items-center gap-2 rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-cocoa-900">
                  <Send className="h-4 w-4" /> Send Message
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
