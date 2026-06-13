'use client';

import { Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';

export function AnnouncementBar() {
  const hydrated = useHydrated();
  const text = useStore((s) => s.settings.announcement);
  if (!hydrated || !text?.trim()) return null;

  const items = Array.from({ length: 5 }, () => text);
  return (
    <div className="bg-cocoa-900 text-cream">
      <div className="overflow-hidden">
        <div className="flex w-max animate-marquee whitespace-nowrap py-2">
          {[0, 1].map((g) => (
            <div key={g} className="flex items-center" aria-hidden={g === 1}>
              {items.map((t, i) => (
                <span key={i} className="mx-6 flex items-center gap-2 text-[12px] font-semibold tracking-wide">
                  <Sparkles className="h-3.5 w-3.5 text-brand-400" /> {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
