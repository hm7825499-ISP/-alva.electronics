'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Truck, ClipboardList, Package, Images, Megaphone,
  PackagePlus, Wallet, Building2, Store, Settings, Menu, X, ExternalLink, Bell, FileText, Users,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useFileURL } from '@/lib/files';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/delivery', label: 'Delivery', icon: Truck },
  { href: '/admin/orders', label: 'Order', icon: ClipboardList },
  { href: '/admin/products', label: 'Product', icon: Package },
  { href: '/admin/banners', label: 'Banners', icon: Images },
  { href: '/admin/promotions', label: 'My Promotion', icon: Megaphone },
  { href: '/admin/purchases', label: 'Purchase Manage', icon: PackagePlus },
  { href: '/admin/finance', label: 'Finance', icon: Wallet },
  { href: '/admin/brand', label: 'Brand', icon: Building2 },
  { href: '/admin/shop', label: 'Shop', icon: Store },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/content', label: 'Pages & FAQ', icon: FileText },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const brand = useStore((s) => s.brand);
  const orders = useStore((s) => s.orders);
  const logoUrl = useFileURL(brand.logoFileId);

  const pending = orders.filter((o) => o.status === 'pending').length;

  const SidebarInner = (
    <>
      <Link href="/admin" onClick={() => setOpen(false)} className="mb-6 flex items-center gap-2.5 px-1">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={brand.name} className="h-9 w-auto" />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white">
            <LayoutDashboard className="h-5 w-5" />
          </span>
        )}
        <div>
          <div className="font-display text-[15px] font-bold leading-none text-cocoa-900">{brand.name.split(' ')[0]}</div>
          <div className="mt-0.5 text-[11px] text-black/45">Admin Panel</div>
        </div>
      </Link>

      {/* admin identity */}
      <div className="mb-5 flex items-center gap-3 rounded-xl border border-black/[0.06] bg-[#f6f3ec] px-3 py-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-violet-600 text-sm font-bold text-white">Z</span>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-cocoa-900">Store Admin</div>
          <div className="text-[11px] text-black/45">Administrator</div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                active ? 'bg-brand-600 text-white shadow-sm' : 'text-black/60 hover:bg-brand-50 hover:text-brand-700',
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="flex-1">{item.label}</span>
              {item.href === '/admin/orders' && pending > 0 && (
                <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold', active ? 'bg-white/25 text-white' : 'bg-amber-400 text-cocoa-900')}>{pending}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <Link href="/" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-cocoa-800 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-cocoa-900">
        <ExternalLink className="h-4 w-4" /> View Shop
      </Link>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f7f5ef] lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r border-black/[0.06] bg-white px-4 py-5 lg:flex">
        {SidebarInner}
      </aside>

      {/* mobile top bar */}
      <div className="flex items-center justify-between border-b border-black/[0.06] bg-white px-4 py-3 lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-6 w-6" /></button>
        <span className="font-display font-bold text-cocoa-900">{brand.name.split(' ')[0]} Admin</span>
        <Link href="/" aria-label="View shop"><ExternalLink className="h-5 w-5" /></Link>
      </div>

      {/* mobile drawer */}
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
          <aside className="fixed left-0 top-0 z-50 flex h-full w-[270px] flex-col bg-white px-4 py-5 lg:hidden">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3" aria-label="Close"><X className="h-5 w-5" /></button>
            {SidebarInner}
          </aside>
        </>
      )}

      <main className="min-w-0 flex-1 p-4 lg:p-8">{children}</main>
    </div>
  );
}

/** Reusable page header for admin screens (title + optional actions). */
export function AdminHeader({ title, subtitle, actions, showBell }: {
  title: string; subtitle?: string; actions?: React.ReactNode; showBell?: boolean;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="font-display text-xl font-bold text-cocoa-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-black/50">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {showBell && (
          <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-black/55 hover:text-brand-700" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-amber-400" />
          </button>
        )}
        {actions}
      </div>
    </div>
  );
}
