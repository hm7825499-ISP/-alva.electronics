'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search, Heart, ShoppingCart, Menu, X, Phone, MapPin, Mail, Package, LayoutGrid, User,
} from 'lucide-react';
import { useStore, computeSummary, useCurrentCustomer, useMemberDiscount } from '@/store/useStore';
import { useFileURL } from '@/lib/files';
import { cn, finalPrice, formatMoney } from '@/lib/utils';
import { ProductImage } from './ProductImage';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const brand = useStore((s) => s.brand);
  const settings = useStore((s) => s.settings);
  const products = useStore((s) => s.products);
  const cart = useStore((s) => s.cart);
  const wishlistCount = useStore((s) => s.wishlist.length);
  const openCart = useStore((s) => s.openCart);
  const customer = useCurrentCustomer();
  const memberDisc = useMemberDiscount();
  const logoUrl = useFileURL(brand.logoFileId);

  const { count } = computeSummary(products, cart, settings);

  const ql = q.trim().toLowerCase();
  const matches = ql
    ? products.filter((p) => p.name.toLowerCase().includes(ql) || p.brand.toLowerCase().includes(ql)).slice(0, 6)
    : [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
  };

  return (
    <header className="relative z-30 bg-white shadow-sm">
      {/* utility bar */}
      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-violet-600 text-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-1.5 text-[11px] lg:px-6">
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 sm:flex"><Mail className="h-3 w-3" /> {settings.contact.email}</span>
            <span className="font-semibold text-amber-300">⚡ Today&apos;s Deals — up to 20% off</span>
          </div>
          <div className="flex items-center gap-3">
            {memberDisc > 0 && <span className="hidden rounded bg-amber-400 px-1.5 py-0.5 font-bold text-cocoa-900 sm:inline">🎁 {memberDisc}% member price</span>}
            <Link href="/account" className="hover:underline">{customer ? `Hi, ${customer.name.split(' ')[0]}` : 'Login / Sign up'}</Link>
            <Link href="/track" className="hidden hover:underline sm:inline">Track Order</Link>
            <span className="rounded bg-white/15 px-1.5 py-0.5 font-semibold">PKR</span>
          </div>
        </div>
      </div>

      {/* main header */}
      <div className="border-b border-black/[0.06]">
        <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-4 py-2.5 lg:px-6">
          <button onClick={() => setMenuOpen(true)} className="lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={brand.name} className="h-11 w-auto" />
            ) : (
              <>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white"><LayoutGrid className="h-5 w-5" /></span>
                <span className="font-display text-lg font-bold tracking-tight text-cocoa-900">{brand.name}</span>
              </>
            )}
          </Link>

          <nav className="ml-3 hidden items-center gap-6 lg:flex">
            {NAV.map((n) => {
              const base = n.href.split('?')[0];
              const active = base === '/' ? pathname === '/' : pathname.startsWith(base) && base !== '/';
              return (
                <Link
                  key={n.href + n.label}
                  href={n.href}
                  className={cn(
                    'text-[13px] font-semibold uppercase tracking-wide transition',
                    active ? 'text-brand-700' : 'text-black/65 hover:text-brand-700',
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-5 md:flex">
            <div className="flex items-center gap-2 text-[13px]">
              <MapPin className="h-4 w-4 text-brand-600" />
              <div className="leading-tight">
                <div className="text-[10px] uppercase tracking-wide text-black/45">Our Store</div>
                <div className="font-semibold">{settings.contact.city}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[13px]">
              <Phone className="h-4 w-4 text-brand-600" />
              <div className="leading-tight">
                <div className="text-[10px] uppercase tracking-wide text-black/45">Call Us</div>
                <div className="font-semibold">{settings.contact.phone}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* gradient search row */}
      <div className="bg-gradient-to-r from-brand-600 to-violet-600">
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 py-2 lg:px-6">
          <Link href="/shop" className="hidden items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-white/25 lg:flex">
            <Menu className="h-4 w-4" /> Shop by Categories
          </Link>

          <div className="relative flex-1">
            <form onSubmit={(e) => { submit(e); setSearchOpen(false); }} className="flex overflow-hidden rounded-lg bg-white">
              <input
                value={q}
                onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                placeholder="Search earbuds, smartwatches…"
                className="w-full px-4 py-2 text-[13px] outline-none"
              />
              <button type="submit" aria-label="Search" className="flex items-center bg-amber-400 px-4 text-cocoa-900 transition hover:bg-amber-300">
                <Search className="h-4 w-4" />
              </button>
            </form>
            {searchOpen && !ql && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 rounded-xl border border-black/10 bg-white p-3 shadow-xl">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-black/40">Popular searches</div>
                <div className="flex flex-wrap gap-2">
                  {[['Earbuds', '/shop?cat=cat_earbuds'], ['Smartwatches', '/shop?cat=cat_smartwatch'], ['Deals', '/shop?sort=discount'], ['New Arrivals', '/shop?sort=new'], ['Top Rated', '/shop?sort=rating']].map(([label, href]) => (
                    <Link key={label} href={href} onMouseDown={(e) => e.preventDefault()} onClick={() => setSearchOpen(false)} className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100">{label}</Link>
                  ))}
                </div>
              </div>
            )}
            {searchOpen && matches.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl">
                {matches.map((p) => (
                  <Link key={p.id} href={`/product?id=${p.id}`} onClick={() => { setQ(''); setSearchOpen(false); }} className="flex items-center gap-3 px-3 py-2 transition hover:bg-brand-50">
                    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#eef4f0]"><ProductImage name={p.name} imageUrl={p.imageUrl} imageFileId={p.imageFileIds[0]} /></span>
                    <span className="flex-1 truncate text-sm font-medium text-cocoa-900">{p.name}</span>
                    <span className="shrink-0 text-sm font-bold text-amber-600">{formatMoney(finalPrice(p), settings)}</span>
                  </Link>
                ))}
                <Link href={`/shop?q=${encodeURIComponent(q.trim())}`} onClick={() => setSearchOpen(false)} className="block bg-brand-50 px-3 py-2 text-center text-xs font-bold text-brand-700">View all results →</Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 text-white">
            <Link href="/account" aria-label="My account" title="My Account" className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15">
              <User className="h-[18px] w-[18px]" />
              {memberDisc > 0 && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-brand-600" />}
            </Link>
            <Link href="/orders" aria-label="My orders" title="My Orders" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15">
              <Package className="h-[18px] w-[18px]" />
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15">
              <Heart className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && <Badge n={wishlistCount} />}
            </Link>
            <button onClick={openCart} aria-label="Cart" className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15">
              <ShoppingCart className="h-[18px] w-[18px]" />
              {count > 0 && <Badge n={count} />}
            </button>
          </div>
        </div>
      </div>

      {/* mobile nav drawer */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="fixed left-0 top-0 z-50 h-full w-72 bg-white p-5">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-display text-lg font-bold">{brand.name}</span>
              <button onClick={() => setMenuOpen(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-col gap-1">
              {NAV.map((n) => (
                <Link key={n.href + n.label} href={n.href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold hover:bg-brand-50">
                  {n.label}
                </Link>
              ))}
              <Link href="/account" onClick={() => setMenuOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold hover:bg-brand-50">{customer ? 'My Account' : 'Login / Sign up'}</Link>
              <Link href="/orders" onClick={() => setMenuOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold hover:bg-brand-50">My Orders</Link>
              <Link href="/admin" onClick={() => setMenuOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold hover:bg-brand-50">Admin Panel</Link>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-cocoa-900">
      {n}
    </span>
  );
}
