'use client';

import Link from 'next/link';
import { ShieldCheck, Truck, Headphones, BadgeCheck, ArrowRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { Reveal } from '@/components/shop/Reveal';

export default function AboutPage() {
  const hydrated = useHydrated();
  const brand = useStore((s) => s.brand);
  const about = useStore((s) => s.policies.about);

  const values = [
    { icon: BadgeCheck, t: '100% Genuine', s: 'QC-tested products, local warranty.' },
    { icon: Truck, t: 'Nationwide Delivery', s: 'Fast shipping with COD across Pakistan.' },
    { icon: ShieldCheck, t: 'Secure & Honest', s: 'Transparent pricing, easy returns.' },
    { icon: Headphones, t: 'Real Support', s: 'We reply quickly and care about you.' },
  ];

  return (
    <div className="py-2">
      <Reveal>
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cocoa-900 via-cocoa-800 to-ink px-6 py-14 text-center text-white sm:px-12">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-brand-400">Our Story</span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-5xl">About {hydrated ? brand.name : 'Us'}</h1>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-white/75">{hydrated ? about : ''}</p>
          <Link href="/shop" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-400">
            Explore Products <ArrowRight className="h-4 w-4" />
          </Link>
          <div className="animate-floaty pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-brand-500/20 blur-2xl" />
        </section>
      </Reveal>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((v, i) => {
          const Icon = v.icon;
          return (
            <Reveal key={v.t} delay={i * 90}>
              <div className="hover-lift h-full rounded-2xl border border-black/[0.07] bg-white p-6 text-center shadow-card">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white"><Icon className="h-6 w-6" /></span>
                <div className="mt-3 font-display font-bold text-cocoa-900">{v.t}</div>
                <p className="mt-1 text-sm text-black/55">{v.s}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
