'use client';

import Link from 'next/link';
import { X, ShoppingCart, Zap } from 'lucide-react';
import { useStore, useMemberDiscount } from '@/store/useStore';
import { finalPrice, formatMoney } from '@/lib/utils';
import { ProductImage } from './ProductImage';
import { Stars } from './Stars';

export function QuickView() {
  const id = useStore((s) => s.quickViewId);
  const close = useStore((s) => s.closeQuickView);
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  const addToCart = useStore((s) => s.addToCart);
  const openCart = useStore((s) => s.openCart);
  const memberDisc = useMemberDiscount();

  const product = products.find((p) => p.id === id);
  if (!id || !product) return null;

  const fp = finalPrice(product);
  const memberFp = Math.round(fp * (1 - memberDisc / 100));
  const out = product.stock <= 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />
      <div className="relative z-10 grid w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:grid-cols-2">
        <button onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white"><X className="h-4 w-4" /></button>
        <div className="aspect-square bg-[#eef4f0]"><ProductImage name={product.name} imageUrl={product.imageUrl} imageFileId={product.imageFileIds[0]} /></div>
        <div className="flex flex-col p-5">
          <span className="text-[10px] font-bold uppercase tracking-wide text-black/40">{product.brand}</span>
          <h3 className="font-display text-lg font-bold text-cocoa-900">{product.name}</h3>
          <div className="mt-1"><Stars rating={product.rating} reviews={product.reviews} /></div>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-display text-2xl font-bold text-amber-500">{formatMoney(memberDisc > 0 ? memberFp : fp, settings)}</span>
            {memberDisc > 0 ? (
              <><span className="text-sm text-black/40 line-through">{formatMoney(fp, settings)}</span><span className="rounded bg-brand-50 px-1.5 py-0.5 text-xs font-bold text-brand-700">Member −{memberDisc}%</span></>
            ) : product.discountPercent > 0 ? (
              <span className="text-sm text-black/40 line-through">{formatMoney(product.price, settings)}</span>
            ) : null}
          </div>
          <p className="mt-2 line-clamp-3 text-sm text-black/60">{product.description}</p>
          {!out && product.stock < 10 && <p className="mt-2 text-xs font-bold text-amber-600">Hurry! Only {product.stock} left</p>}
          <div className="mt-auto flex gap-2 pt-4">
            <button onClick={() => { addToCart(product.id); openCart(); close(); }} disabled={out} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-50">
              <ShoppingCart className="h-4 w-4" /> {out ? 'Out of stock' : 'Add to Cart'}
            </button>
            <Link href={`/product?id=${product.id}`} onClick={close} className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-cocoa-900 transition hover:bg-amber-300"><Zap className="h-4 w-4" /> Details</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
