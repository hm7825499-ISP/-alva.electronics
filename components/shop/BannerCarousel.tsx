'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useFileURL } from '@/lib/files';
import { ModelViewer } from '@/components/canvas/ModelViewer';
import type { Banner } from '@/lib/types';

function SlideMedia({ banner }: { banner: Banner }) {
  const url = useFileURL(banner.fileId);
  if (banner.mediaType === 'model' && banner.fileId) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-[#0e1c3a] via-brand-800 to-violet-600">
        <ModelViewer modelFileId={banner.fileId} />
      </div>
    );
  }
  if (banner.mediaType === 'video' && url) {
    return <video src={url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />;
  }
  const src = banner.imageUrl || url;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={banner.title} className="absolute inset-0 h-full w-full object-cover" />;
  }
  return <div className="absolute inset-0 bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600" />;
}

function BannerCard({ banner }: { banner: Banner }) {
  return (
    <Link
      href={banner.ctaHref || '/shop'}
      style={{ aspectRatio: banner.aspect.replace('/', ' / ') }}
      className="group relative block w-[82%] shrink-0 snap-start self-start overflow-hidden rounded-2xl sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
    >
      <SlideMedia banner={banner} />
      {(banner.title || banner.subtitle || banner.ctaText) && (
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/65 via-black/15 to-transparent p-4">
          {banner.title && <h3 className="font-display text-base font-bold leading-tight text-white drop-shadow sm:text-lg">{banner.title}</h3>}
          {banner.subtitle && <p className="mt-0.5 line-clamp-1 text-[11px] text-white/85">{banner.subtitle}</p>}
          {banner.ctaText && (
            <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-cocoa-900 transition group-hover:bg-amber-300">
              {banner.ctaText} <ArrowRight className="h-3 w-3" />
            </span>
          )}
        </div>
      )}
    </Link>
  );
}

export function BannerCarousel() {
  const banners = useStore((s) => s.banners);
  const settings = useStore((s) => s.settings);
  const scroller = useRef<HTMLDivElement>(null);

  // auto-advance by one card width; loop back at the end
  useEffect(() => {
    if (banners.length <= 1) return;
    const el = scroller.current;
    if (!el) return;
    const t = setInterval(() => {
      const card = el.firstElementChild as HTMLElement | null;
      const step = card ? card.offsetWidth + 16 : el.clientWidth;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: 'smooth' });
    }, 4000);
    return () => clearInterval(t);
  }, [banners.length]);

  const nudge = (dir: -1 | 1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 16 : el.clientWidth;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  // fallback: single compact hero when no banners are added yet
  if (banners.length === 0) {
    return (
      <section className="relative h-[200px] overflow-hidden rounded-2xl sm:h-[230px]">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 right-16 h-32 w-32 rounded-full bg-amber-400/25 blur-2xl" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 text-white sm:px-10">
          <h2 className="max-w-md font-display text-xl font-bold leading-tight drop-shadow sm:text-2xl">{settings.heroTitle}</h2>
          <p className="mt-2 max-w-sm text-xs text-white/90 sm:text-sm">{settings.heroSubtitle}</p>
          <Link href="/shop" className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-cocoa-900 transition hover:bg-amber-300">
            Shop Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="relative">
      <div
        ref={scroller}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {banners.map((b) => <BannerCard key={b.id} banner={b} />)}
      </div>

      {banners.length > 1 && (
        <>
          <button onClick={() => nudge(-1)} aria-label="Previous" className="absolute -left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-cocoa-900 shadow-md ring-1 ring-black/5 hover:bg-brand-50">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => nudge(1)} aria-label="Next" className="absolute -right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-cocoa-900 shadow-md ring-1 ring-black/5 hover:bg-brand-50">
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </section>
  );
}
