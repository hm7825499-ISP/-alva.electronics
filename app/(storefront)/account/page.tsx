'use client';

import { useState } from 'react';
import Link from 'next/link';
import { User, LogOut, BadgePercent, Package, CheckCircle2 } from 'lucide-react';
import { useStore, useCurrentCustomer } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { formatMoney } from '@/lib/utils';
import { Reveal } from '@/components/shop/Reveal';

export default function AccountPage() {
  const hydrated = useHydrated();
  const customer = useCurrentCustomer();
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);
  const signup = useStore((s) => s.signupCustomer);
  const login = useStore((s) => s.loginCustomer);
  const logout = useStore((s) => s.logoutCustomer);

  const [tab, setTab] = useState<'login' | 'signup'>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5" />;

  // logged in → dashboard
  if (customer) {
    const myOrders = orders.filter((o) => o.customerId === customer.id || o.shippingDetails.email.toLowerCase() === customer.email);
    return (
      <div className="mx-auto max-w-2xl py-2">
        <Reveal>
          <div className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><User className="h-6 w-6" /></span>
                <div>
                  <div className="font-display text-lg font-bold text-cocoa-900">Hi, {customer.name.split(' ')[0]} 👋</div>
                  <div className="text-sm text-black/50">{customer.email}</div>
                </div>
              </div>
              <button onClick={logout} className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold text-cocoa-800 hover:border-rose-300 hover:text-rose-600"><LogOut className="h-4 w-4" /> Logout</button>
            </div>

            <div className={`mt-5 flex items-center gap-3 rounded-xl p-4 ${customer.hasOrdered ? 'bg-black/[0.03]' : 'bg-brand-50'}`}>
              <BadgePercent className={`h-6 w-6 ${customer.hasOrdered ? 'text-black/30' : 'text-brand-600'}`} />
              {customer.hasOrdered ? (
                <div className="text-sm text-black/55">Your {customer.discountPercent}% first-order discount has been used. You&apos;re now on standard pricing.</div>
              ) : (
                <div className="text-sm text-cocoa-900"><b className="text-brand-700">{customer.discountPercent}% first-order discount is active!</b> Prices across the store already show your member price — valid until your first order.</div>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <h2 className="mb-3 mt-7 flex items-center gap-2 font-display text-lg font-bold text-cocoa-900"><Package className="h-5 w-5 text-brand-600" /> My Orders</h2>
          {myOrders.length === 0 ? (
            <div className="rounded-2xl border border-black/[0.07] bg-white p-8 text-center text-black/50">No orders yet. <Link href="/shop" className="font-semibold text-brand-700">Start shopping →</Link></div>
          ) : (
            <div className="space-y-2">
              {myOrders.slice(0, 10).map((o) => (
                <Link key={o.id} href="/orders" className="flex items-center justify-between rounded-xl border border-black/[0.07] bg-white px-4 py-3 text-sm shadow-card transition hover:border-brand-300">
                  <span className="font-semibold text-cocoa-900">{o.number}</span>
                  <span className="capitalize text-black/50">{o.status}</span>
                  <span className="font-bold text-cocoa-900">{formatMoney(o.total, settings)}</span>
                </Link>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    );
  }

  // logged out → login / signup
  const submit = () => {
    setErr('');
    const res = tab === 'signup' ? signup({ name, email, password }) : login(email, password);
    if (!res.ok) setErr(res.error || 'Something went wrong.');
  };

  return (
    <div className="mx-auto max-w-md py-2">
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-card">
          <div className="grid grid-cols-2">
            {(['signup', 'login'] as const).map((t) => (
              <button key={t} onClick={() => { setTab(t); setErr(''); }} className={`py-3.5 text-sm font-bold capitalize transition ${tab === t ? 'bg-brand-600 text-white' : 'bg-black/[0.03] text-black/55 hover:text-cocoa-900'}`}>
                {t === 'signup' ? 'Sign Up' : 'Log In'}
              </button>
            ))}
          </div>
          <div className="space-y-3 p-6">
            {tab === 'signup' && (
              <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">
                <CheckCircle2 className="h-4 w-4" /> New members get {settings.firstOrderDiscountPercent}% off their first order!
              </div>
            )}
            {tab === 'signup' && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />}
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="Password" className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
            <button onClick={submit} className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700">{tab === 'signup' ? 'Create account' : 'Log in'}</button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
