'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X, Minus, Plus, ShoppingBag, Package, CreditCard, Headphones } from 'lucide-react';
import { useStore, computeSummary, useActiveCoupon, useMemberDiscount } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { finalPrice, formatMoney } from '@/lib/utils';
import { ProductImage } from '@/components/shop/ProductImage';
import { ProductCard } from '@/components/shop/ProductCard';

export default function CartPage() {
  const hydrated = useHydrated();
  const products = useStore((s) => s.products);
  const cart = useStore((s) => s.cart);
  const settings = useStore((s) => s.settings);
  const setQty = useStore((s) => s.setQty);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const clearCart = useStore((s) => s.clearCart);
  const applyCoupon = useStore((s) => s.applyCoupon);
  const clearCoupon = useStore((s) => s.clearCoupon);
  const activeCoupon = useActiveCoupon();

  const [promo, setPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState('');

  const { lines, subtotalNet, shipping, count } = computeSummary(products, cart, settings);
  const couponCut = activeCoupon ? Math.round((subtotalNet * activeCoupon.percent) / 100) : 0;
  const memberDisc = useMemberDiscount();
  const memberCut = memberDisc > 0 ? Math.round((subtotalNet - couponCut) * memberDisc / 100) : 0;
  const grandTotal = Math.max(0, subtotalNet + shipping - couponCut - memberCut);
  const inCart = new Set(cart.map((c) => c.productId));
  const upsell = products.filter((p) => !inCart.has(p.id)).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 5);

  const applyPromo = () => {
    const res = applyCoupon(promo);
    setPromoMsg(res.ok ? `Coupon applied — ${res.percent}% off` : 'Invalid coupon code');
  };

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5" />;

  return (
    <div className="-mx-4 -mt-6 lg:-mx-6">
      {/* breadcrumb band (Image 1) */}
      <div className="bg-cream py-12 text-center">
        <h1 className="font-display text-2xl font-bold text-cocoa-900 sm:text-3xl">Shopping Cart</h1>
        <p className="mt-2 text-sm text-cocoa-600">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2">/</span>
          <span className="font-medium">Shopping Cart</span>
        </p>
      </div>

      <div className="mx-auto max-w-[1320px] px-4 py-10 lg:px-6">
        {lines.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-black/[0.07] bg-white p-16 text-center">
            <ShoppingBag className="h-14 w-14 text-black/15" />
            <p className="text-lg font-medium text-cocoa-900">Your cart is empty</p>
            <Link href="/shop" className="rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-semibold text-white hover:bg-cocoa-900">Start shopping</Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
            {/* table */}
            <div>
              <div className="overflow-x-auto rounded-xl border border-black/[0.07] bg-white">
                <table className="w-full min-w-[560px] text-sm">
                  <thead>
                    <tr className="bg-tan-200 text-left text-[13px] font-bold uppercase tracking-wide text-cocoa-800">
                      <th className="px-4 py-3.5" colSpan={2}>Product</th>
                      <th className="px-4 py-3.5">Price</th>
                      <th className="px-4 py-3.5">Quantity</th>
                      <th className="px-4 py-3.5 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map(({ product, qty }) => (
                      <tr key={product.id} className="border-t border-black/[0.06]">
                        <td className="py-4 pl-3 pr-1">
                          <button onClick={() => removeFromCart(product.id)} aria-label="Remove" className="flex h-7 w-7 items-center justify-center rounded-full text-black/45 transition hover:bg-rose-50 hover:text-rose-600">
                            <X className="h-4 w-4" />
                          </button>
                        </td>
                        <td className="px-2 py-4">
                          <div className="flex items-center gap-3.5">
                            <Link href={`/product?id=${product.id}`} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f3f4f8]">
                              <ProductImage name={product.name} imageUrl={product.imageUrl} imageFileId={product.imageFileIds[0]} />
                            </Link>
                            <div>
                              <Link href={`/product?id=${product.id}`} className="font-semibold text-cocoa-900 hover:text-brand-700">{product.name}</Link>
                              <div className="mt-0.5 text-xs text-black/45">Brand : {product.brand}{product.discountPercent > 0 && <> &nbsp;|&nbsp; -{product.discountPercent}%</>}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-medium text-cocoa-800">{formatMoney(finalPrice(product), settings)}</td>
                        <td className="px-4 py-4">
                          <div className="inline-flex items-center rounded-lg border border-black/15">
                            <button onClick={() => setQty(product.id, qty - 1)} className="px-2.5 py-1.5" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                            <span className="min-w-8 text-center font-semibold">{qty}</span>
                            <button onClick={() => setQty(product.id, qty + 1)} className="px-2.5 py-1.5" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right font-bold text-cocoa-900">{formatMoney(finalPrice(product) * qty, settings)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* coupon row */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <input
                  value={promo}
                  onChange={(e) => { setPromo(e.target.value); setPromoMsg(''); }}
                  placeholder="Coupon Code"
                  className="w-48 rounded-lg border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-cocoa-700"
                />
                <button onClick={applyPromo} className="rounded-lg bg-cocoa-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa-900">Apply Coupon</button>
                {promoMsg && <span className={`text-sm ${activeCoupon ? 'text-emerald-600' : 'text-rose-600'}`}>{promoMsg}</span>}
                {activeCoupon && !promoMsg && <span className="text-sm text-emerald-600">“{activeCoupon.code}” applied — {activeCoupon.percent}% off</span>}
                <button onClick={() => { clearCart(); clearCoupon(); }} className="ml-auto text-sm font-semibold text-cocoa-800 underline underline-offset-4 hover:text-cocoa-900">
                  Clear Shopping Cart
                </button>
              </div>
            </div>

            {/* order summary (Image 1) */}
            <aside className="rounded-xl border border-black/[0.1] bg-white p-6">
              <h2 className="mb-4 font-display text-lg font-bold text-cocoa-900">Order Summary</h2>

              {/* free-shipping progress */}
              {settings.freeShippingOver > 0 && (
                <div className="mb-4 rounded-xl bg-brand-50 p-3">
                  {subtotalNet >= settings.freeShippingOver ? (
                    <p className="text-sm font-semibold text-brand-700">🎉 You&apos;ve unlocked FREE shipping!</p>
                  ) : (
                    <>
                      <p className="text-sm text-cocoa-800">Add <b className="text-brand-700">{formatMoney(settings.freeShippingOver - subtotalNet, settings)}</b> more for <b>FREE shipping</b></p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/10">
                        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-all duration-500" style={{ width: `${Math.min(100, (subtotalNet / settings.freeShippingOver) * 100)}%` }} />
                      </div>
                    </>
                  )}
                </div>
              )}

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-black/55">Items</dt><dd className="font-semibold">{count}</dd></div>
                <div className="flex justify-between"><dt className="text-black/55">Sub Total</dt><dd className="font-semibold">{formatMoney(subtotalNet, settings)}</dd></div>
                <div className="flex justify-between"><dt className="text-black/55">Shipping</dt><dd className="font-semibold">{shipping === 0 ? formatMoney(0, settings) : formatMoney(shipping, settings)}</dd></div>
                <div className="flex justify-between"><dt className="text-black/55">Taxes</dt><dd className="font-semibold">{formatMoney(0, settings)}</dd></div>
                <div className="flex justify-between text-rose-600"><dt>Coupon Discount{activeCoupon ? ` (${activeCoupon.code})` : ''}</dt><dd className="font-semibold">-{formatMoney(couponCut, settings)}</dd></div>
                {memberCut > 0 && <div className="flex justify-between text-brand-700"><dt>🎁 First-order member ({memberDisc}%)</dt><dd className="font-semibold">-{formatMoney(memberCut, settings)}</dd></div>}
                <div className="flex justify-between border-t border-black/10 pt-3 text-base"><dt className="font-bold text-cocoa-900">Total</dt><dd className="font-display font-bold text-cocoa-900">{formatMoney(grandTotal, settings)}</dd></div>
              </dl>
              <Link href="/checkout" className="mt-5 block w-full rounded-lg bg-cocoa-800 py-3 text-center text-sm font-bold text-white transition hover:bg-cocoa-900">
                Proceed to Checkout
              </Link>
              <p className="mt-2 text-center text-[11px] text-black/45">COD fee or online-payment discount is applied on the next step.</p>
            </aside>
          </div>
        )}

        {lines.length > 0 && upsell.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-wide text-cocoa-900">You May Also Like</h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {upsell.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* feature trio (Image 1) */}
        <div className="mt-14 grid gap-8 border-t border-black/[0.07] pt-10 sm:grid-cols-3">
          {[
            { icon: Package, title: 'Free Shipping', sub: `Free shipping for orders above ${settings.currencySymbol} ${settings.freeShippingOver.toLocaleString('en-PK')}` },
            { icon: CreditCard, title: 'Flexible Payment', sub: 'COD + multiple secure online payment options' },
            { icon: Headphones, title: '24x7 Support', sub: 'We support online all days.' },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-amber-400 text-amber-500"><Icon className="h-6 w-6" /></span>
              <div>
                <div className="font-display font-bold text-cocoa-900">{title}</div>
                <div className="mt-0.5 text-sm text-black/55">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
