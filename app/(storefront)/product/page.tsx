'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Heart, Minus, Plus, ShoppingCart, Zap, Truck, ShieldCheck, RotateCcw, Star, MessageSquare, Bell, Camera } from 'lucide-react';
import { useStore, useMemberDiscount } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { cn, finalPrice, formatMoney, deliveryEstimate } from '@/lib/utils';
import { saveFile, useFileURL } from '@/lib/files';
import { ProductGallery } from '@/components/shop/ProductGallery';
import { ProductCard } from '@/components/shop/ProductCard';
import { Stars } from '@/components/shop/Stars';
import { Reveal } from '@/components/shop/Reveal';
import type { Product } from '@/lib/types';
import { ProductImage } from '@/components/shop/ProductImage';

function ProductInner() {
  const params = useSearchParams();
  const id = params.get('id') ?? '';
  const router = useRouter();
  const hydrated = useHydrated();

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);
  const addToCart = useStore((s) => s.addToCart);
  const openCart = useStore((s) => s.openCart);
  const closeCart = useStore((s) => s.closeCart);
  const toggleWish = useStore((s) => s.toggleWish);
  const wished = useStore((s) => s.wishlist.includes(id));
  const trackProductView = useStore((s) => s.trackProductView);
  const brand = useStore((s) => s.brand);

  const allReviews = useStore((s) => s.productReviews);
  const addReview = useStore((s) => s.addReview);
  const pushRecent = useStore((s) => s.pushRecent);
  const recentIds = useStore((s) => s.recentlyViewed);
  const orders = useStore((s) => s.orders);
  const addMessage = useStore((s) => s.addMessage);
  const memberDisc = useMemberDiscount();

  const [qty, setQty] = useState(1);
  const [rvName, setRvName] = useState('');
  const [rvRating, setRvRating] = useState(5);
  const [rvComment, setRvComment] = useState('');
  const [rvImg, setRvImg] = useState<string | undefined>(undefined);
  const [rvImgPreview, setRvImgPreview] = useState<string | null>(null);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyDone, setNotifyDone] = useState(false);
  const [rvDone, setRvDone] = useState(false);
  const tracked = useRef(false);

  const product = products.find((p) => p.id === id);

  // analytics: one view per page visit
  useEffect(() => {
    if (hydrated && product && !tracked.current) {
      tracked.current = true;
      trackProductView(product.id);
      pushRecent(product.id);
    }
  }, [hydrated, product, trackProductView, pushRecent]);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5" />;

  if (!product) {
    return (
      <div className="rounded-2xl border border-black/[0.07] bg-white p-16 text-center">
        <p className="text-lg font-medium text-cocoa-900">Product not found</p>
        <Link href="/shop" className="mt-4 inline-block rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-semibold text-white hover:bg-cocoa-900">Back to shop</Link>
      </div>
    );
  }

  const cat = categories.find((c) => c.id === product.categoryId);
  const fp = finalPrice(product);
  const memberFp = Math.round(fp * (1 - memberDisc / 100));
  const related = products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 5);
  const reviews = allReviews.filter((r) => r.productId === product.id);
  const recent = recentIds.filter((rid) => rid !== product.id).map((rid) => products.find((p) => p.id === rid)).filter(Boolean).slice(0, 5) as Product[];
  const bundle = [product, ...related.slice(0, 2)];
  const bundleTotal = bundle.reduce((sum, p) => sum + finalPrice(p), 0);
  const avg = reviews.length ? reviews.reduce((a, b) => a + b.rating, 0) / reviews.length : product.rating;
  const dist = [5, 4, 3, 2, 1].map((star) => reviews.filter((r) => r.rating === star).length);
  const soldCount = orders.reduce((n, o) => n + (o.items.some((it) => it.productId === product.id) ? 1 : 0), 0);
  const out = product.stock <= 0;

  const buyNow = () => {
    addToCart(product.id, qty);
    closeCart();
    router.push('/checkout');
  };

  return (
    <div className="space-y-12 pb-24 lg:pb-0">
      <p className="text-sm text-black/50">
        <Link href="/" className="hover:underline">Home</Link> <span className="mx-1.5">/</span>
        <Link href="/shop" className="hover:underline">Shop</Link> <span className="mx-1.5">/</span>
        {cat && <><Link href={`/shop?cat=${cat.id}`} className="hover:underline">{cat.name}</Link> <span className="mx-1.5">/</span></>}
        <span className="font-medium text-cocoa-800">{product.name}</span>
      </p>

      <div className="grid items-start gap-10 lg:grid-cols-2">
        <ProductGallery product={product} />

        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">{product.brand}{cat ? ` · ${cat.name}` : ''}</span>
          <h1 className="mt-1.5 font-display text-xl font-bold leading-tight text-cocoa-900 sm:text-2xl">{product.name}</h1>
          <div className="mt-2"><Stars rating={product.rating} reviews={product.reviews} /></div>

          <div className="mt-4 flex items-end gap-3">
            <span className="font-display text-2xl font-bold text-amber-500">{formatMoney(memberDisc > 0 ? memberFp : fp, settings)}</span>
            {memberDisc > 0 ? (
              <>
                <span className="pb-1 text-base text-black/40 line-through">{formatMoney(fp, settings)}</span>
                <span className="mb-1 rounded-md bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">Member −{memberDisc}%</span>
              </>
            ) : product.discountPercent > 0 ? (
              <>
                <span className="pb-1 text-base text-black/40 line-through">{formatMoney(product.price, settings)}</span>
                <span className="mb-1 rounded-md bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">-{product.discountPercent}%</span>
              </>
            ) : null}
          </div>
          {memberDisc > 0 && <p className="mt-1 text-xs font-semibold text-brand-700">🎁 Your {memberDisc}% first-order member price is applied</p>}

          <p className="mt-4 text-sm leading-relaxed text-black/60">{product.description}</p>

          <div className={cn('mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold', out ? 'bg-rose-50 text-rose-600' : product.stock < 10 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700')}>
            <span className={cn('h-2 w-2 rounded-full', out ? 'bg-rose-500' : product.stock < 10 ? 'animate-pulse bg-amber-500' : 'bg-emerald-500')} />
            {out ? 'Out of stock' : product.stock < 10 ? `Hurry! Only ${product.stock} left` : `In stock · ${product.stock} available`}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-cocoa-700"><Truck className="h-4 w-4 text-brand-600" /> Get it by <b className="text-cocoa-900">{deliveryEstimate()}</b></span>
            {soldCount > 0 && <span className="flex items-center gap-1.5 text-cocoa-700">🔥 <b className="text-cocoa-900">{soldCount}+</b> sold</span>}
          </div>

          {out && (
            <div className="mt-4 rounded-xl border border-black/[0.08] bg-[#f6f3ea] p-4">
              {notifyDone ? (
                <p className="text-sm font-medium text-emerald-700">✓ We&apos;ll email you the moment it&apos;s back in stock.</p>
              ) : (
                <>
                  <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-cocoa-900"><Bell className="h-4 w-4 text-brand-600" /> Notify me when available</div>
                  <div className="flex gap-2">
                    <input value={notifyEmail} onChange={(e) => setNotifyEmail(e.target.value)} placeholder="Your email" className="flex-1 rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
                    <button onClick={() => { if (notifyEmail.includes('@')) { addMessage({ type: 'newsletter', name: '', email: notifyEmail.trim(), body: `Back-in-stock request: ${product.name}` }); setNotifyDone(true); } }} className="rounded-lg bg-cocoa-800 px-4 py-2 text-sm font-bold text-white hover:bg-cocoa-900">Notify</button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* qty + actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-black/15">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3.5 py-2.5" aria-label="Decrease"><Minus className="h-4 w-4" /></button>
              <span className="min-w-10 text-center font-bold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} disabled={qty >= product.stock} className="px-3.5 py-2.5 disabled:opacity-40" aria-label="Increase"><Plus className="h-4 w-4" /></button>
            </div>
            <button
              onClick={() => { addToCart(product.id, qty); openCart(); }}
              disabled={out}
              className="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </button>
            <button
              onClick={buyNow}
              disabled={out}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-cocoa-900 transition hover:bg-amber-300 disabled:opacity-50"
            >
              <Zap className="h-4 w-4" /> Buy Now
            </button>
            <button
              onClick={() => toggleWish(product.id)}
              aria-label="Toggle wishlist"
              className={cn('flex h-11 w-11 items-center justify-center rounded-xl border transition', wished ? 'border-rose-300 bg-rose-50 text-rose-500' : 'border-black/15 hover:border-rose-300 hover:text-rose-500')}
            >
              <Heart className={cn('h-5 w-5', wished && 'fill-rose-500')} />
            </button>
          </div>

          {/* trust */}
          <div className="mt-7 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-3 sm:p-5" style={{ border: '1px solid rgba(0,0,0,0.07)' }}>
            {[
              { icon: Truck, t: 'Fast Delivery', s: `Free over ${settings.currencySymbol} ${settings.freeShippingOver.toLocaleString('en-PK')}` },
              { icon: ShieldCheck, t: '12-Month Warranty', s: `Official ${brand.name} warranty` },
              { icon: RotateCcw, t: '7-Day Returns', s: 'Easy replacement' },
            ].map(({ icon: Icon, t, s }) => (
              <div key={t} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
                <div className="leading-tight">
                  <div className="text-sm font-bold text-cocoa-900">{t}</div>
                  <div className="text-xs text-black/50">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* specifications */}
      {product.specs.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-wide text-cocoa-900">Specifications</h2>
          <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
            <table className="w-full text-sm">
              <tbody>
                {product.specs.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-[#f8f9fc]' : 'bg-white'}>
                    <td className="w-1/3 px-5 py-3 font-semibold text-cocoa-800">{row.label}</td>
                    <td className="px-5 py-3 text-black/65">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* sticky mobile buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-black/10 bg-white/95 px-4 py-3 shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.15)] backdrop-blur lg:hidden">
        <div className="flex-1">
          <div className="text-[11px] text-black/45">Price</div>
          <div className="font-display text-lg font-bold text-amber-500">{formatMoney(memberDisc > 0 ? memberFp : fp, settings)}</div>
        </div>
        <button onClick={buyNow} disabled={out} className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-cocoa-900 disabled:opacity-50">
          <Zap className="h-4 w-4" /> Buy Now
        </button>
        <button onClick={() => { addToCart(product.id, qty); openCart(); }} disabled={out} className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">
          <ShoppingCart className="h-4 w-4" /> Add
        </button>
      </div>

      {/* reviews */}
      <Reveal>
        <section>
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold uppercase tracking-wide text-cocoa-900">
            <MessageSquare className="h-5 w-5 text-brand-600" /> Customer Reviews
            {reviews.length > 0 && <span className="text-sm font-normal text-black/45">({reviews.length})</span>}
          </h2>
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* list */}
            <div className="space-y-3">
              {reviews.length > 0 && (
                <div className="rounded-2xl border border-black/[0.07] bg-white p-5 shadow-card">
                  <div className="flex items-center gap-5">
                    <div className="shrink-0 text-center">
                      <div className="font-display text-4xl font-bold text-cocoa-900">{avg.toFixed(1)}</div>
                      <div className="flex justify-center">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(avg) ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />)}</div>
                      <div className="mt-1 text-xs text-black/45">{reviews.length} reviews</div>
                    </div>
                    <div className="flex-1 space-y-1">
                      {dist.map((c, idx) => {
                        const star = 5 - idx;
                        const pct = reviews.length ? Math.round((c / reviews.length) * 100) : 0;
                        return (
                          <div key={star} className="flex items-center gap-2 text-xs">
                            <span className="w-3 text-black/50">{star}</span>
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} /></div>
                            <span className="w-7 text-right text-black/40">{c}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
              {reviews.length === 0 ? (
                <div className="rounded-2xl border border-black/[0.07] bg-white p-8 text-center text-black/50">No reviews yet — be the first to review this product!</div>
              ) : reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-black/[0.07] bg-white p-4 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-semibold text-cocoa-900">{r.name || 'Anonymous'}<span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">✓ Verified</span></span>
                    <span className="text-xs text-black/40">{new Date(r.createdAt).toLocaleDateString('en-PK')}</span>
                  </div>
                  <div className="mt-1 flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />)}</div>
                  {r.comment && <p className="mt-2 text-sm leading-relaxed text-black/70">{r.comment}</p>}
                  {r.imageFileId && <ReviewImage fileId={r.imageFileId} />}
                </div>
              ))}
            </div>

            {/* write form */}
            <div className="h-fit rounded-2xl border border-black/[0.07] bg-white p-5 shadow-card lg:sticky lg:top-24">
              <div className="font-display font-bold text-cocoa-900">Write a review</div>
              {rvDone ? (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">Thanks for your review! 🎉</p>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button key={i} onClick={() => setRvRating(i + 1)} aria-label={`${i + 1} star`}>
                        <Star className={`h-7 w-7 transition ${i < rvRating ? 'fill-amber-400 text-amber-400' : 'text-black/20 hover:text-amber-300'}`} />
                      </button>
                    ))}
                  </div>
                  <input value={rvName} onChange={(e) => setRvName(e.target.value)} placeholder="Your name" className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
                  <textarea value={rvComment} onChange={(e) => setRvComment(e.target.value)} rows={3} placeholder="Share your experience…" className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-black/15 px-3 py-2 text-sm text-black/55 transition hover:border-brand-400">
                    <Camera className="h-4 w-4" /> {rvImgPreview ? 'Photo added ✓' : 'Add a photo (optional)'}
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const id = await saveFile(f); setRvImg(id); setRvImgPreview(URL.createObjectURL(f)); }} />
                  </label>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {rvImgPreview && <img src={rvImgPreview} alt="review" className="h-20 rounded-lg border border-black/10 object-cover" />}
                  <button
                    onClick={() => {
                      addReview({ productId: product.id, name: rvName.trim() || 'Anonymous', rating: rvRating, comment: rvComment.trim(), imageFileId: rvImg });
                      setRvName(''); setRvComment(''); setRvRating(5); setRvImg(undefined); setRvImgPreview(null); setRvDone(true);
                      setTimeout(() => setRvDone(false), 3500);
                    }}
                    className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                  >Submit review</button>
                </div>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      {/* frequently bought together */}
      {related.length >= 1 && (
        <Reveal>
          <section className="rounded-2xl border border-black/[0.07] bg-white p-5 shadow-card">
            <h2 className="mb-4 font-display text-lg font-bold text-cocoa-900">Frequently Bought Together</h2>
            <div className="flex flex-wrap items-center gap-3">
              {bundle.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-24">
                    <div className="aspect-square overflow-hidden rounded-lg bg-[#eef4f0]"><ProductImage name={p.name} imageUrl={p.imageUrl} imageFileId={p.imageFileIds[0]} /></div>
                    <div className="mt-1 line-clamp-1 text-[11px] font-medium text-cocoa-900">{p.name}</div>
                    <div className="text-[11px] font-bold text-amber-600">{formatMoney(finalPrice(p), settings)}</div>
                  </div>
                  {i < bundle.length - 1 && <span className="text-2xl font-bold text-black/25">+</span>}
                </div>
              ))}
              <div className="ml-auto text-right">
                <div className="text-xs text-black/45">Bundle total</div>
                <div className="font-display text-xl font-bold text-cocoa-900">{formatMoney(bundleTotal, settings)}</div>
                <button onClick={() => { bundle.forEach((p) => addToCart(p.id, 1)); openCart(); }} className="mt-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700">Add all to cart</button>
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* related */}
      {related.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-wide text-cocoa-900">Related Products</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <Reveal>
          <section>
            <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-wide text-cocoa-900">Recently Viewed</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {recent.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        </Reveal>
      )}
    </div>
  );
}

function ReviewImage({ fileId }: { fileId: string }) {
  const url = useFileURL(fileId);
  if (!url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="customer review" className="mt-2 h-24 w-24 rounded-lg border border-black/10 object-cover" />;
}

export default function ProductPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-black/5" />}>
      <ProductInner />
    </Suspense>
  );
}
