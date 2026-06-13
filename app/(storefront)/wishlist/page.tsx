'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { ProductCard } from '@/components/shop/ProductCard';

export default function WishlistPage() {
  const hydrated = useHydrated();
  const products = useStore((s) => s.products);
  const wishlist = useStore((s) => s.wishlist);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5 dark:bg-white/5" />;

  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div>
      <h1 className="mb-6 flex items-center gap-2 font-display text-2xl font-bold">
        <Heart className="h-6 w-6 text-pink-600" /> My Wishlist
      </h1>
      {items.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 p-16 text-center">
          <Heart className="h-14 w-14 text-black/15 dark:text-white/15" />
          <p className="text-lg font-medium">No saved items yet</p>
          <Link href="/shop" className="btn-primary">Browse products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
