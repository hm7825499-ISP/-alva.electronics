'use client';

import Link from 'next/link';
import { Heart, ShoppingCart, Box, Eye } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useStore, useMemberDiscount } from '@/store/useStore';
import { cn, finalPrice, formatMoney } from '@/lib/utils';
import { ProductImage } from './ProductImage';
import { Stars } from './Stars';

export function ProductCard({ product }: { product: Product }) {
  const settings = useStore((s) => s.settings);
  const addToCart = useStore((s) => s.addToCart);
  const openCart = useStore((s) => s.openCart);
  const toggleWish = useStore((s) => s.toggleWish);
  const openQuickView = useStore((s) => s.openQuickView);
  const wished = useStore((s) => s.wishlist.includes(product.id));
  const memberDisc = useMemberDiscount();

  const fp = finalPrice(product);
  const memberFp = Math.round(fp * (1 - memberDisc / 100));
  const hasDiscount = product.discountPercent > 0;
  const cover = product.imageFileIds[0];

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-black/[0.06] bg-white shadow-card ring-1 ring-transparent transition hover:-translate-y-0.5 hover:shadow-soft hover:ring-brand-200">
      <Link href={`/product?id=${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#f3f4f8]">
        <ProductImage
          name={product.name}
          imageUrl={product.imageUrl}
          imageFileId={cover}
          className="transition duration-500 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="absolute left-2 top-2 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            -{product.discountPercent}%
          </span>
        )}
        {product.modelFileId && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-white backdrop-blur">
            <Box className="h-2.5 w-2.5" /> 3D
          </span>
        )}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); toggleWish(product.id); }}
          aria-label="Toggle wishlist"
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-cocoa-900 opacity-0 shadow transition group-hover:opacity-100"
        >
          <Heart className={cn('h-3.5 w-3.5', wished && 'fill-rose-500 text-rose-500')} />
        </button>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); openQuickView(product.id); }}
          aria-label="Quick view"
          className="absolute right-2 top-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-cocoa-900 opacity-0 shadow transition group-hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-black/40">{product.brand}</span>
        <Link
          href={`/product?id=${product.id}`}
          className="line-clamp-2 min-h-[2.1rem] text-[13px] font-semibold leading-snug text-cocoa-900 transition hover:text-brand-700"
        >
          {product.name}
        </Link>
        <Stars rating={product.rating} reviews={product.reviews} />

        <div className="mt-auto flex items-end justify-between pt-1.5">
          <div className="min-w-0">
            <div className="font-display text-[15px] font-bold text-amber-500">{formatMoney(memberDisc > 0 ? memberFp : fp, settings)}</div>
            {memberDisc > 0 ? (
              <div className="flex items-center gap-1 text-[11px]"><span className="text-black/40 line-through">{formatMoney(fp, settings)}</span><span className="font-bold text-brand-600">−{memberDisc}%</span></div>
            ) : hasDiscount ? (
              <div className="text-[11px] text-black/40 line-through">{formatMoney(product.price, settings)}</div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => { addToCart(product.id); openCart(); }}
            aria-label="Add to cart"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white transition hover:bg-brand-700 active:scale-95"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
