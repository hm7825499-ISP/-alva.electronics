'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { Reveal } from '@/components/shop/Reveal';

export default function FaqPage() {
  const hydrated = useHydrated();
  const faqs = useStore((s) => s.faqs);
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-3xl py-2">
      <Reveal>
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700"><MessageCircleQuestion className="h-6 w-6" /></span>
          <h1 className="mt-3 font-display text-3xl font-bold text-cocoa-900 sm:text-4xl">Frequently Asked Questions</h1>
          <p className="mt-2 text-black/55">Everything you need to know before you order.</p>
        </div>
      </Reveal>

      <div className="mt-7 space-y-3">
        {hydrated && faqs.map((f, i) => {
          const isOpen = open === f.id;
          return (
            <Reveal key={f.id} delay={i * 60}>
              <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-card">
                <button onClick={() => setOpen(isOpen ? null : f.id)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                  <span className="font-semibold text-cocoa-900">{f.q}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-brand-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 leading-relaxed text-black/65">{f.a}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={120}>
        <div className="mt-8 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-center text-white">
          <div className="font-display text-lg font-bold">Still have a question?</div>
          <p className="mt-1 text-sm text-white/80">Our team is happy to help.</p>
          <Link href="/contact" className="mt-4 inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-cocoa-900 transition hover:bg-white/90">Contact Us</Link>
        </div>
      </Reveal>
    </div>
  );
}
