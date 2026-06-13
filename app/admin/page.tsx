'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  Wallet, ShoppingCart, Package, Receipt, Percent, TrendingUp, TrendingDown,
  ExternalLink, ArrowRight, Eye, AlertTriangle,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { ProductImage } from '@/components/shop/ProductImage';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card } from '@/components/admin/ui';
import { finalPrice, formatMoney } from '@/lib/utils';

const RANGES = [{ d: 7, l: '7 Days' }, { d: 30, l: '30 Days' }, { d: 90, l: '90 Days' }];

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* ---- honest delta badge ---- */
function DeltaText({ now, prev, light }: { now: number; prev: number; light?: boolean }) {
  let pct: number | null = null;
  if (prev > 0) pct = ((now - prev) / prev) * 100;
  else if (now > 0) pct = 100;
  const up = (pct ?? 0) >= 0;
  const sub = light ? 'text-white/70' : 'text-black/45';
  const tone = light ? (up ? 'text-emerald-200' : 'text-rose-200') : (up ? 'text-emerald-600' : 'text-rose-500');
  return (
    <span className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${sub}`}>
      vs prev
      <span className={`inline-flex items-center gap-0.5 font-bold ${tone}`}>
        {pct === null ? '—' : `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`}
        {pct !== null && (up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />)}
      </span>
    </span>
  );
}

/* ---- charts (dependency-free SVG/CSS) ---- */
function AreaChart({ data, height = 160 }: { data: number[]; height?: number }) {
  const w = 640;
  const max = Math.max(1, ...data);
  const n = data.length;
  const step = n > 1 ? w / (n - 1) : w;
  const pts = data.map((v, i) => [i * step, height - (v / max) * (height - 16) - 6] as const);
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w},${height} L0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="zx-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0e5e4e" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0e5e4e" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={w} y1={height * f} y2={height * f} stroke="#000" strokeOpacity="0.05" strokeWidth="1" />
      ))}
      <path d={area} fill="url(#zx-area)" />
      <path d={line} fill="none" stroke="#0e5e4e" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function BarChart({ data, labels, height = 160 }: { data: number[]; labels: string[]; height?: number }) {
  const max = Math.max(1, ...data);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex w-full flex-1 items-end">
            <div className="w-full rounded-t-md bg-gradient-to-t from-brand-600 to-violet-500 transition-all" style={{ height: `${Math.max(3, (v / max) * 100)}%` }} title={String(v)} />
          </div>
          <span className="text-[9px] text-black/40">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

function Donut({ slices }: { slices: { label: string; value: number; color: string }[] }) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const R = 38, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#eef0f5" strokeWidth="13" />
        {slices.map((s) => {
          const frac = s.value / total;
          const seg = (
            <circle key={s.label} cx="50" cy="50" r={R} fill="none" stroke={s.color} strokeWidth="13"
              strokeDasharray={`${frac * C} ${C}`} strokeDashoffset={-acc * C} />
          );
          acc += frac;
          return seg;
        })}
      </svg>
      <div className="flex-1 space-y-2">
        {slices.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            <span className="text-black/60">{s.label}</span>
            <span className="ml-auto font-semibold text-cocoa-900">{Math.round((s.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HBars({ rows }: { rows: { label: string; value: number; color: string; suffix?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="truncate pr-2 capitalize text-black/60">{r.label}</span>
            <span className="shrink-0 font-semibold text-cocoa-900">{r.value}{r.suffix ?? ''}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-black/[0.06]">
            <div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: r.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function SummaryCard({ label, value, sub, icon: Icon, now, prev, filled, tint }: {
  label: string; value: string; sub?: string; icon: any; now: number; prev: number; filled?: boolean; tint?: string;
}) {
  return (
    <Card className={filled ? 'border-0 bg-gradient-to-br from-brand-600 to-violet-600 p-5 text-white' : `p-5 ${tint ?? ''}`}>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium ${filled ? 'text-white/80' : 'text-black/50'}`}>{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${filled ? 'bg-white/15 text-white' : 'bg-white text-brand-700 shadow-sm'}`}><Icon className="h-4 w-4" /></span>
      </div>
      <div className={`mt-2 font-display text-2xl font-bold ${filled ? 'text-white' : 'text-cocoa-900'}`}>{value}</div>
      {sub && <div className={`text-[11px] ${filled ? 'text-white/70' : 'text-black/45'}`}>{sub}</div>}
      <DeltaText now={now} prev={prev} light={filled} />
    </Card>
  );
}

export default function AdminDashboard() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  const metrics = useStore((s) => s.metrics);
  const productViews = useStore((s) => s.productViews);
  const [range, setRange] = useState(30);

  const d = useMemo(() => {
    const now = Date.now();
    const start = now - range * 86400000;
    const prevStart = now - 2 * range * 86400000;
    const active = orders.filter((o) => o.status !== 'cancelled');
    const period = active.filter((o) => o.createdAt >= start);
    const prev = active.filter((o) => o.createdAt >= prevStart && o.createdAt < start);

    const sumT = (a: typeof active) => a.reduce((s, o) => s + o.total, 0);
    const sumU = (a: typeof active) => a.reduce((s, o) => s + o.items.reduce((q, it) => q + it.qty, 0), 0);
    const revenue = sumT(period), prevRevenue = sumT(prev);
    const ordersN = period.length, prevOrdersN = prev.length;
    const units = sumU(period), prevUnits = sumU(prev);
    const avg = ordersN ? Math.round(revenue / ordersN) : 0;
    const prevAvg = prevOrdersN ? Math.round(prevRevenue / prevOrdersN) : 0;

    let visits = 0, views = 0, prevVisits = 0;
    for (const [k, m] of Object.entries(metrics)) {
      const t = new Date(`${k}T00:00:00`).getTime();
      if (t >= start) { visits += m.visits; views += m.views; }
      else if (t >= prevStart) { prevVisits += m.visits; }
    }
    const conv = visits ? (ordersN / visits) * 100 : 0;
    const prevConv = prevVisits ? (prevOrdersN / prevVisits) * 100 : 0;

    const days: { key: string; label: string; rev: number }[] = [];
    for (let i = range - 1; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      days.push({ key: dayKey(dt), label: String(dt.getDate()).padStart(2, '0'), rev: 0 });
    }
    const idx = new Map(days.map((x, i) => [x.key, i]));
    period.forEach((o) => { const i = idx.get(dayKey(new Date(o.createdAt))); if (i !== undefined) days[i].rev += o.total; });

    let bars: { label: string; value: number }[];
    if (range <= 7) bars = days.map((x) => ({ label: x.label, value: x.rev }));
    else {
      bars = [];
      for (let i = 0; i < days.length; i += 7) {
        const c = days.slice(i, i + 7);
        bars.push({ label: c[0].label, value: c.reduce((s, x) => s + x.rev, 0) });
      }
    }

    const catRev: Record<string, number> = {};
    period.forEach((o) => o.items.forEach((it) => {
      const cat = products.find((p) => p.id === it.productId)?.categoryId ?? 'other';
      catRev[cat] = (catRev[cat] ?? 0) + it.price * it.qty;
    }));

    const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    const statusCounts = statuses.map((st) => ({ label: st, value: orders.filter((o) => o.status === st).length }));
    const lowStock = [...products].sort((a, b) => a.stock - b.stock).slice(0, 5);

    const soldMap = new Map<string, number>(), revMap = new Map<string, number>();
    period.forEach((o) => o.items.forEach((it) => {
      soldMap.set(it.productId, (soldMap.get(it.productId) ?? 0) + it.qty);
      revMap.set(it.productId, (revMap.get(it.productId) ?? 0) + it.price * it.qty);
    }));
    const top = [...products]
      .map((p) => ({ p, sold: soldMap.get(p.id) ?? 0, rev: revMap.get(p.id) ?? 0, views: productViews[p.id] ?? 0 }))
      .sort((a, b) => b.rev - a.rev || b.views - a.views).slice(0, 6);

    return {
      revenue, prevRevenue, ordersN, prevOrdersN, units, prevUnits, avg, prevAvg,
      visits, views, prevVisits, conv, prevConv, days, bars,
      earbudsRev: catRev['cat_earbuds'] ?? 0, watchRev: catRev['cat_smartwatch'] ?? 0,
      statusCounts, lowStock, top,
    };
  }, [orders, products, metrics, productViews, range]);

  if (!hydrated) return <div className="h-[70vh] animate-pulse rounded-2xl bg-black/5" />;

  const statusColors: Record<string, string> = {
    pending: '#cda537', confirmed: '#1f8268', shipped: '#16201c', delivered: '#2e7d32', cancelled: '#cf3b3b',
  };

  return (
    <div>
      <AdminHeader
        title="Dashboard"
        subtitle={`Performance over the last ${range} days`}
        showBell
        actions={
          <>
            <div className="flex rounded-xl bg-black/[0.05] p-1">
              {RANGES.map((r) => (
                <button key={r.d} onClick={() => setRange(r.d)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${range === r.d ? 'bg-white text-brand-700 shadow-sm' : 'text-black/55 hover:text-black/80'}`}>
                  {r.l}
                </button>
              ))}
            </div>
            <Link href="/" className="hidden items-center gap-2 rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-sm font-semibold text-cocoa-900 transition hover:border-brand-400 sm:flex">
              View Shop <ExternalLink className="h-4 w-4" />
            </Link>
          </>
        }
      />

      {/* summary cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <SummaryCard filled label="Revenue" value={formatMoney(d.revenue, settings)} sub={`${d.ordersN} orders`} icon={Wallet} now={d.revenue} prev={d.prevRevenue} />
        <SummaryCard label="Orders" value={d.ordersN.toLocaleString('en-PK')} icon={ShoppingCart} now={d.ordersN} prev={d.prevOrdersN} tint="bg-sky-50/60" />
        <SummaryCard label="Units Sold" value={d.units.toLocaleString('en-PK')} icon={Package} now={d.units} prev={d.prevUnits} tint="bg-emerald-50/60" />
        <SummaryCard label="Avg Order" value={formatMoney(d.avg, settings)} icon={Receipt} now={d.avg} prev={d.prevAvg} tint="bg-amber-50/60" />
        <SummaryCard label="Conversion" value={`${d.conv.toFixed(2)}%`} sub={`${d.visits.toLocaleString('en-PK')} visitors`} icon={Percent} now={d.conv} prev={d.prevConv} tint="bg-violet-50/60" />
      </div>

      {/* two main charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-cocoa-900">Sales Trend</div>
              <div className="text-xs text-black/45">Daily revenue · last {range} days</div>
            </div>
            <div className="font-display text-lg font-bold text-cocoa-900">{formatMoney(d.revenue, settings)}</div>
          </div>
          <AreaChart data={d.days.map((x) => x.rev)} />
        </Card>

        <Card className="p-5">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-cocoa-900">Revenue Breakdown</div>
              <div className="text-xs text-black/45">{range <= 7 ? 'Per day' : 'Per week'}</div>
            </div>
            <div className="font-display text-lg font-bold text-cocoa-900">{d.units} units</div>
          </div>
          <BarChart data={d.bars.map((b) => b.value)} labels={d.bars.map((b) => b.label)} />
        </Card>
      </div>

      {/* three breakdowns */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-cocoa-900">Revenue by Category</span>
            <Link href="/admin/products" className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">View <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <Donut slices={[
            { label: 'Earbuds', value: d.earbudsRev, color: '#0e5e4e' },
            { label: 'Smartwatch', value: d.watchRev, color: '#c9a227' },
          ]} />
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-cocoa-900">Order Status</span>
            <Link href="/admin/orders" className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">View <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <HBars rows={d.statusCounts.map((s) => ({ label: s.label, value: s.value, color: statusColors[s.label] }))} />
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-bold text-cocoa-900"><AlertTriangle className="h-4 w-4 text-amber-500" /> Low Stock</span>
            <Link href="/admin/purchases" className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">Restock <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <HBars rows={d.lowStock.map((p) => ({
            label: p.name, value: p.stock, suffix: ' left',
            color: p.stock <= 0 ? '#cf3b3b' : p.stock < 10 ? '#cda537' : '#2e7d32',
          }))} />
        </Card>
      </div>

      {/* top products */}
      <Card className="mt-6 p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-cocoa-900">Top Products</h2>
            <p className="text-xs text-black/45">Best performers in the last {range} days</p>
          </div>
          <Link href="/admin/products" className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-cocoa-800 hover:border-brand-400">
            Manage <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-black/[0.06] text-left text-xs font-semibold uppercase tracking-wide text-black/45">
                <th className="px-5 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3"><Eye className="inline h-3.5 w-3.5" /> Viewed</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3"><ShoppingCart className="inline h-3.5 w-3.5" /> Sold</th>
                <th className="px-5 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {d.top.map(({ p, sold, rev, views }) => (
                <tr key={p.id} className="border-b border-black/[0.04] last:border-0 hover:bg-black/[0.015]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#f3f4f8]">
                        <ProductImage name={p.name} imageUrl={p.imageUrl} imageFileId={p.imageFileIds[0]} />
                      </div>
                      <span className="font-medium text-cocoa-900 line-clamp-1">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-black/55">{p.categoryId === 'cat_earbuds' ? 'Earbuds' : 'Smartwatch'}</td>
                  <td className="px-4 py-3"><span className={p.stock <= 0 ? 'font-semibold text-rose-600' : 'text-black/70'}>{p.stock}</span></td>
                  <td className="px-4 py-3 text-black/70">{views.toLocaleString('en-PK')}</td>
                  <td className="px-4 py-3 font-medium text-amber-600">{formatMoney(finalPrice(p), settings)}</td>
                  <td className="px-4 py-3 text-black/70">{sold}</td>
                  <td className="px-5 py-3 text-right font-bold text-cocoa-900">{formatMoney(rev, settings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
