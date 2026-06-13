'use client';

import Link from 'next/link';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useStore, computeSummary } from '@/store/useStore';
import { finalPrice, formatMoney } from '@/lib/utils';
import { ProductImage } from './ProductImage';

export function CartDrawer() {
  const open = useStore((s) => s.cartOpen);
  const close = useStore((s) => s.closeCart);
  const products = useStore((s) => s.products);
  const cart = useStore((s) => s.cart);
  const settings = useStore((s) => s.settings);
  const setQty = useStore((s) => s.setQty);
  const removeFromCart = useStore((s) => s.removeFromCart);

  const { lines, subtotalNet, discount, shipping, total } = computeSummary(products, cart, settings);

  return (
    <>
      {open && <div className="fixed inset-0 z-50 bg-black/40" onClick={close} />}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl transition-transform ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
          <div className="flex items-center gap-2 font-display text-lg font-bold text-cocoa-900">
            <ShoppingBag className="h-5 w-5 text-brand-600" /> My Cart ({lines.length})
          </div>
          <button onClick={close} aria-label="Close cart"><X className="h-5 w-5" /></button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="h-12 w-12 text-black/15" />
            <p className="text-sm text-black/50">Your cart is empty.</p>
            <button onClick={close} className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Continue shopping</button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {lines.map(({ product, qty }) => (
                <div key={product.id} className="flex gap-3 rounded-xl border border-black/[0.06] p-2.5">
                  <Link href={`/product?id=${product.id}`} onClick={close} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f3f4f8]">
                    <ProductImage name={product.name} imageUrl={product.imageUrl} imageFileId={product.imageFileIds[0]} />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-2 text-sm font-medium">{product.name}</span>
                      <button onClick={() => removeFromCart(product.id)} aria-label="Remove">
                        <Trash2 className="h-4 w-4 text-black/30 hover:text-rose-500" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-lg border border-black/10">
                        <button onClick={() => setQty(product.id, qty - 1)} className="px-2 py-1" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="min-w-5 text-center text-sm font-semibold">{qty}</span>
                        <button onClick={() => setQty(product.id, qty + 1)} className="px-2 py-1" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <span className="text-sm font-bold text-amber-500">{formatMoney(finalPrice(product) * qty, settings)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-black/[0.06] px-5 py-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-black/55">Subtotal</dt><dd className="font-medium">{formatMoney(subtotalNet, settings)}</dd></div>
                {discount > 0 && <div className="flex justify-between text-rose-500"><dt>Discount</dt><dd>- {formatMoney(discount, settings)}</dd></div>}
                <div className="flex justify-between"><dt className="text-black/55">Shipping</dt><dd className="font-medium">{shipping === 0 ? 'Free' : formatMoney(shipping, settings)}</dd></div>
                <div className="flex justify-between border-t border-black/[0.06] pt-2 text-base font-bold"><dt>Total</dt><dd className="text-cocoa-900">{formatMoney(total, settings)}</dd></div>
              </dl>
              <p className="mt-1.5 text-[11px] text-black/45">COD fee / online discount apply at checkout.</p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Link href="/cart" onClick={close} className="rounded-xl border border-cocoa-800 py-2.5 text-center text-sm font-semibold text-cocoa-800 transition hover:bg-cream">View Cart</Link>
                <Link href="/checkout" onClick={close} className="rounded-xl bg-cocoa-800 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-cocoa-900">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
