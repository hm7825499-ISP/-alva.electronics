'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock3, Flame, Truck, Zap, ShieldCheck, RotateCcw, Headphones, Star } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { ProductCard } from '@/components/shop/ProductCard';
import { ProductImage } from '@/components/shop/ProductImage';
import { BannerCarousel } from '@/components/shop/BannerCarousel';
import { useFileURL } from '@/lib/files';
import type { HomeShortcut } from '@/lib/types';
import { Reveal } from '@/components/shop/Reveal';
import { finalPrice, formatMoney } from '@/lib/utils';

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-4 flex items-end justify-between border-b border-black/[0.07] pb-2.5">
      <h2 className="font-display text-base font-bold uppercase tracking-wide text-cocoa-900 sm:text-lg">{title}</h2>
      <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
        View All <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function DealCountdown() {
  const [left, setLeft] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now); end.setHours(23, 59, 59, 999);
      const ms = end.getTime() - now.getTime();
      const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1e3);
      setLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-cocoa-900 px-2.5 py-1 font-mono text-sm font-bold text-amber-300">
      <Clock3 className="h-4 w-4" /> {left}
    </span>
  );
}

function ShortcutCircle({ sc }: { sc: HomeShortcut }) {
  const url = useFileURL(sc.fileId);
  return (
    <Link href={sc.href} className="group flex w-[72px] shrink-0 flex-col items-center gap-2">
      <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-black/[0.08] bg-white shadow-card transition group-hover:-translate-y-0.5 group-hover:shadow-soft">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={sc.label} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-400 to-brand-600 text-2xl text-white">{sc.emoji || sc.label.charAt(0)}</span>
        )}
      </span>
      <span className="text-center text-[11px] font-semibold leading-tight text-cocoa-900">{sc.label}</span>
    </Link>
  );
}

export default function HomePage() {
  const hydrated = useHydrated();
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const homeShortcuts = useStore((s) => s.homeShortcuts);
  const orders = useStore((s) => s.orders);

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="h-[200px] animate-pulse rounded-2xl bg-black/5" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-black/5" />)}
        </div>
      </div>
    );
  }

  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4);
  const onSale = [...products].filter((p) => p.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent);
  const newArrivals = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  const earbuds = products.filter((p) => p.categoryId === 'cat_earbuds').slice(0, 6);
  const watches = products.filter((p) => p.categoryId === 'cat_smartwatch').slice(0, 6);
  const testimonials = orders.filter((o) => o.feedback && o.feedback.comment).slice(0, 6);

  return (
    <div className="space-y-8">
      <BannerCarousel />

      {/* category quick-nav (circles, managed from Admin → Shop) */}
      <section>
        <div className="flex justify-start gap-4 overflow-x-auto pb-1 sm:justify-center sm:gap-7 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {homeShortcuts.map((sc) => <ShortcutCircle key={sc.id} sc={sc} />)}
        </div>
      </section>

      {/* promo cards (Image 2 style) */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Link href="/shop?sort=discount" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-4 text-white transition hover:opacity-95">
          <div className="relative z-10">
            <div className="text-[11px] font-bold uppercase tracking-wide text-white/80">Flash Sale</div>
            <div className="mt-0.5 font-display text-lg font-bold leading-tight">Up to 20% Off</div>
            <div className="mt-2"><DealCountdown /></div>
          </div>
          <Flame className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/15" />
        </Link>
        <Link href="/shop" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cocoa-800 to-ink p-4 text-white transition hover:opacity-95">
          <div className="relative z-10">
            <div className="text-[11px] font-bold uppercase tracking-wide text-white/80">Free Shipping</div>
            <div className="mt-0.5 font-display text-lg font-bold leading-tight">Over {settings.currencySymbol} {settings.freeShippingOver.toLocaleString('en-PK')}</div>
            <div className="mt-1 text-xs text-white/85">Fast delivery all over Pakistan</div>
          </div>
          <Truck className="pointer-events-none absolute -bottom-4 -right-3 h-24 w-24 text-white/15" />
        </Link>
        <Link href="/shop" className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white transition hover:opacity-95">
          <div className="relative z-10">
            <div className="text-[11px] font-bold uppercase tracking-wide text-white/80">Pay Online &amp; Save</div>
            <div className="mt-0.5 font-display text-lg font-bold leading-tight">{settings.onlineDiscountPercent}% Instant Off</div>
            <div className="mt-1 text-xs text-white/85">JazzCash · Easypaisa · Card</div>
          </div>
          <Zap className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 text-white/15" />
        </Link>
      </section>

      {/* trust badges */}
      <Reveal>
        <section className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-card sm:grid-cols-4">
          {[
            { icon: Truck, t: 'Fast Delivery', s: 'Nationwide shipping' },
            { icon: ShieldCheck, t: 'Secure Payments', s: 'COD + verified online' },
            { icon: RotateCcw, t: 'Easy Returns', s: 'Hassle-free policy' },
            { icon: Headphones, t: 'Real Support', s: 'We’re here to help' },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.t} className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
                <div><div className="text-sm font-bold leading-tight text-cocoa-900">{b.t}</div><div className="text-xs text-black/50">{b.s}</div></div>
              </div>
            );
          })}
        </section>
      </Reveal>

      {/* best-sellers rail + on-sale grid */}
      {products.length > 0 && (
      <section className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit rounded-2xl border border-black/[0.07] bg-white p-4 shadow-card">
          <h3 className="mb-3 border-b border-black/[0.07] pb-2 font-display text-sm font-bold uppercase tracking-wide text-cocoa-900">Best Sellers</h3>
          <div className="space-y-3">
            {bestSellers.map((p) => (
              <Link key={p.id} href={`/product?id=${p.id}`} className="group flex items-center gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f3f4f8]">
                  <ProductImage name={p.name} imageUrl={p.imageUrl} imageFileId={p.imageFileIds[0]} />
                </div>
                <div className="min-w-0">
                  <div className="line-clamp-2 text-sm font-semibold leading-snug text-cocoa-900 group-hover:text-brand-700">{p.name}</div>
                  <div className="font-display text-sm font-bold text-amber-500">{formatMoney(finalPrice(p), settings)}</div>
                </div>
              </Link>
            ))}
          </div>

          {/* mini category promos */}
          <div className="mt-5 space-y-3">
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?cat=${c.id}`} className="flex items-center justify-between rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-3 text-white transition hover:opacity-95">
                <span className="font-display text-sm font-bold">{c.emoji} {c.name}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.07] pb-2.5">
            <h2 className="font-display text-base font-bold uppercase tracking-wide text-cocoa-900 sm:text-lg">On Sale — Deals of the Day</h2>
            <DealCountdown />
          </div>
          {onSale.length === 0 ? (
            <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center text-black/50">No active deals right now.</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {onSale.slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>
      )}

      {/* earbuds */}
      {earbuds.length > 0 && (
        <section>
          <SectionHeader title="Earbuds" href="/shop?cat=cat_earbuds" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {earbuds.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* promo strip */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#101012] via-brand-800 to-cocoa-900 px-6 py-10 text-white sm:px-12">
        <div className="relative z-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Pay online & save</div>
            <h3 className="mt-1 font-display text-xl font-bold sm:text-2xl">{settings.onlineDiscountPercent}% instant discount on online payments</h3>
            <p className="mt-1 text-sm text-white/80">JazzCash · Easypaisa · Cards · Bank transfer — applied automatically at checkout.</p>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-cocoa-900 transition hover:bg-amber-300">
            Shop Now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
      </section>

      {/* smartwatches */}
      {watches.length > 0 && (
        <section>
          <SectionHeader title="Smartwatches" href="/shop?cat=cat_smartwatch" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {watches.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* testimonials */}
      {testimonials.length > 0 && (
        <Reveal>
          <section>
            <div className="mb-4 border-b border-black/[0.07] pb-2.5 text-center">
              <h2 className="font-display text-base font-bold uppercase tracking-wide text-cocoa-900 sm:text-lg">What Our Customers Say</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((o, i) => (
                <Reveal key={o.id} delay={i * 80}>
                  <div className="hover-lift h-full rounded-2xl border border-black/[0.07] bg-white p-5 shadow-card">
                    <div className="flex">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className={`h-4 w-4 ${j < o.feedback!.rating ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />)}</div>
                    <p className="mt-2 text-sm leading-relaxed text-black/70">“{o.feedback!.comment}”</p>
                    <div className="mt-3 font-display text-sm font-bold text-cocoa-900">— {o.shippingDetails.fullName}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* new arrivals */}
      <section>
        <SectionHeader title="New Arrivals" href="/shop?sort=new" />
        {newArrivals.length === 0 ? (
          <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center text-black/50">
            No products yet — add some from the <Link href="/admin/products" className="font-semibold text-brand-700">Admin Panel</Link>.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
