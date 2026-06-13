'use client';

import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import type { SitePolicies } from '@/lib/types';
import { Reveal } from './Reveal';

export function PolicyView({ title, pkey, intro }: {
  title: string;
  pkey: keyof SitePolicies;
  intro?: string;
}) {
  const hydrated = useHydrated();
  const text = useStore((s) => s.policies[pkey]);
  const paras = (text || '').split(/\n+/).map((t) => t.trim()).filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl py-2">
      <Reveal>
        <div className="text-center">
          <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">Information</span>
          <h1 className="mt-3 font-display text-3xl font-bold text-cocoa-900 sm:text-4xl">{title}</h1>
          {intro && <p className="mx-auto mt-2 max-w-xl text-black/55">{intro}</p>}
        </div>
      </Reveal>
      <Reveal delay={90}>
        <div className="mt-7 space-y-4 rounded-2xl border border-black/[0.07] bg-white p-6 leading-relaxed text-cocoa-800 shadow-card sm:p-9">
          {hydrated
            ? paras.map((p, i) => <p key={i}>{p}</p>)
            : <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-4 animate-pulse rounded bg-black/5" />)}</div>}
        </div>
      </Reveal>
    </div>
  );
}
