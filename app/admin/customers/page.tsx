'use client';

import { Users, BadgePercent, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { formatMoney } from '@/lib/utils';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card } from '@/components/admin/ui';

export default function AdminCustomers() {
  const hydrated = useHydrated();
  const customers = useStore((s) => s.customers);
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  const rows = customers.map((c) => {
    const myOrders = orders.filter((o) => o.customerId === c.id || o.shippingDetails.email.toLowerCase() === c.email);
    const spent = myOrders.reduce((s, o) => s + o.total, 0);
    return { c, count: myOrders.length, spent };
  });
  const withDiscount = customers.length;
  const stillActive = customers.filter((c) => !c.hasOrdered).length;

  return (
    <div>
      <AdminHeader title="Customers" subtitle="Members and their first-order discount status" />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><div className="text-xs font-bold uppercase tracking-wide text-black/45">Total members</div><div className="mt-1 font-display text-2xl font-bold text-cocoa-900">{withDiscount}</div></Card>
        <Card className="p-5"><div className="text-xs font-bold uppercase tracking-wide text-black/45">Discount active</div><div className="mt-1 font-display text-2xl font-bold text-brand-700">{stillActive}</div></Card>
        <Card className="p-5"><div className="text-xs font-bold uppercase tracking-wide text-black/45">Discount used</div><div className="mt-1 font-display text-2xl font-bold text-cocoa-900">{withDiscount - stillActive}</div></Card>
      </div>

      <Card className="p-0">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-16 text-center text-black/50">
            <Users className="h-12 w-12 text-black/15" />
            No customers yet. When someone signs up (e.g. via the 10%-off popup), they appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] text-left text-xs uppercase tracking-wide text-black/45">
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">First-order discount</th>
                  <th className="px-5 py-3 text-center">Orders</th>
                  <th className="px-5 py-3 text-right">Spent</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ c, count, spent }) => (
                  <tr key={c.id} className="border-b border-black/[0.04]">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-cocoa-900">{c.name}</div>
                      <div className="text-xs text-black/45">{c.email}</div>
                    </td>
                    <td className="px-5 py-3 text-black/55">{new Date(c.createdAt).toLocaleDateString('en-PK')}</td>
                    <td className="px-5 py-3">
                      {c.hasOrdered ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.05] px-2.5 py-1 text-xs font-semibold text-black/55"><CheckCircle2 className="h-3.5 w-3.5" /> {c.discountPercent}% used</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700"><BadgePercent className="h-3.5 w-3.5" /> {c.discountPercent}% active</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-center font-semibold">{count}</td>
                    <td className="px-5 py-3 text-right font-semibold text-cocoa-900">{formatMoney(spent, settings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
