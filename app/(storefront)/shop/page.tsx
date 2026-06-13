'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { ProductCard } from '@/components/shop/ProductCard';
import { finalPrice } from '@/lib/utils';

const SORTS = [
  { id: 'featured', label: 'Featured' },
  { id: 'new', label: 'Newest' },
  { id: 'rating', label: 'Top rated' },
  { id: 'discount', label: 'Biggest discount' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

function ShopInner() {
  const params = useSearchParams();
  const hydrated = useHydrated();
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);

  const q = params.get('q')?.toLowerCase() ?? '';
  const initialCat = params.get('cat') ?? '';
  const initialSort = params.get('sort') ?? 'featured';

  const [selectedCats, setSelectedCats] = useState<string[]>(initialCat ? [initialCat] : []);
  const [sort, setSort] = useState(initialSort);

  const toggleCat = (id: string) =>
    setSelectedCats((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const catOk = selectedCats.length === 0 || selectedCats.includes(p.categoryId);
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catOk && qOk;
    });

    switch (sort) {
      case 'new': list = [...list].sort((a, b) => b.createdAt - a.createdAt); break;
      case 'rating': list = [...list].sort((a, b) => b.rating - a.rating); break;
      case 'discount': list = [...list].sort((a, b) => b.discountPercent - a.discountPercent); break;
      case 'price-asc': list = [...list].sort((a, b) => finalPrice(a) - finalPrice(b)); break;
      case 'price-desc': list = [...list].sort((a, b) => finalPrice(b) - finalPrice(a)); break;
      default: list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);
    }
    return list;
  }, [products, selectedCats, q, sort]);

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-2xl bg-black/5 dark:bg-white/5" />;
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      {/* filters */}
      <aside className="card h-fit w-full shrink-0 p-5 lg:sticky lg:top-24 lg:w-64">
        <div className="mb-4 flex items-center gap-2 font-display font-bold">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </div>

        <div className="mb-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-black/40 dark:text-white/40">Category</div>
          <div className="space-y-1.5">
            {categories.map((c) => (
              <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedCats.includes(c.id)}
                  onChange={() => toggleCat(c.id)}
                  className="h-4 w-4 accent-brand-600"
                />
                <span>{c.emoji} {c.name}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={() => setSelectedCats([])}
          className="text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
        >
          Clear filters
        </button>
      </aside>

      {/* results */}
      <div className="flex-1">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="text-sm text-black/55 dark:text-white/55">
            {q ? <>Results for “<span className="font-medium text-current">{q}</span>” · </> : null}
            {filtered.length} product{filtered.length !== 1 && 's'}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="soft-input w-auto py-2 text-sm">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="card p-12 text-center text-black/50 dark:text-white/50">No products match your filters.</div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-black/5 dark:bg-white/5" />}>
      <ShopInner />
    </Suspense>
  );
}
