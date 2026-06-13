'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Gift } from 'lucide-react';
import { useStore, useMemberDiscount } from '@/store/useStore';

export function NewsletterPopup() {
  const signup = useStore((s) => s.signupCustomer);
  const pct = useStore((s) => s.settings.firstOrderDiscountPercent);
  const memberDisc = useMemberDiscount();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (sessionStorage.getItem('zelox-promo-seen')) return;
    const trigger = () => { setOpen(true); sessionStorage.setItem('zelox-promo-seen', '1'); cleanup(); };
    const onLeave = (e: MouseEvent) => { if (e.clientY <= 0) trigger(); };
    const timer = setTimeout(trigger, 25000);
    document.addEventListener('mouseleave', onLeave);
    function cleanup() { clearTimeout(timer); document.removeEventListener('mouseleave', onLeave); }
    return cleanup;
  }, []);

  // already a member with the discount? don't nag
  if (!open || memberDisc > 0) return null;

  const submit = () => {
    setErr('');
    const res = signup({ name, email, password });
    if (!res.ok) { setErr(res.error || 'Something went wrong.'); return; }
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-black/50 shadow hover:text-black"><X className="h-4 w-4" /></button>
        <div className="bg-gradient-to-br from-brand-600 via-brand-700 to-cocoa-900 px-6 py-9 text-center text-white">
          <Gift className="mx-auto h-10 w-10 text-amber-300" />
          <h3 className="mt-3 font-display text-2xl font-bold">Get {pct}% OFF</h3>
          <p className="mt-1 text-sm text-white/80">Create a free account & save on your first order</p>
        </div>
        <div className="p-6">
          {done ? (
            <div className="text-center">
              <p className="font-display text-lg font-bold text-cocoa-900">🎉 You&apos;re in!</p>
              <p className="mt-1 text-sm text-black/60">Your <b className="text-brand-700">{pct}% first-order discount</b> is now active — prices already show your member price.</p>
              <button onClick={() => setOpen(false)} className="mt-4 w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700">Start shopping</button>
            </div>
          ) : (
            <div className="space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
              {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
              <button onClick={submit} className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700">Create account & unlock {pct}%</button>
              <p className="text-center text-xs text-black/45">Already a member? <Link href="/account" onClick={() => setOpen(false)} className="font-semibold text-brand-700">Log in</Link></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
