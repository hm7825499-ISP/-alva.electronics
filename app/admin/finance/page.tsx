'use client';

import { useMemo, useState } from 'react';
import {
  Wallet, TrendingUp, TrendingDown, Plus, Trash2, Users, AlertTriangle, Receipt,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, Field, NumField, Modal } from '@/components/admin/ui';
import { formatMoney } from '@/lib/utils';

function thisMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function AdminFinance() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);
  const expenses = useStore((s) => s.expenses);
  const addExpense = useStore((s) => s.addExpense);
  const deleteExpense = useStore((s) => s.deleteExpense);
  const partners = useStore((s) => s.partners);
  const addPartner = useStore((s) => s.addPartner);
  const updatePartner = useStore((s) => s.updatePartner);
  const deletePartner = useStore((s) => s.deletePartner);

  const [expOpen, setExpOpen] = useState(false);
  const [exp, setExp] = useState({ title: '', amount: 0, month: thisMonth() });
  const [ptrOpen, setPtrOpen] = useState(false);
  const [ptr, setPtr] = useState({ name: '', phone: '', email: '', profitPercent: 0, notes: '' });

  const fin = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'cancelled');
    const revenue = active.reduce((s, o) => s + o.total, 0);
    const cogs = active.reduce((s, o) => s + o.items.reduce((c, it) => c + it.cost * it.qty, 0), 0);
    const shippingCollected = active.reduce((s, o) => s + o.shipping, 0);
    const codFees = active.reduce((s, o) => s + o.codFee, 0);
    const onlineGiven = active.reduce((s, o) => s + o.onlineDiscount, 0);
    const couponGiven = active.reduce((s, o) => s + o.couponDiscount, 0);
    const grossProfit = revenue - cogs;
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;

    // per-product
    const map = new Map<string, { units: number; rev: number; cost: number }>();
    active.forEach((o) => o.items.forEach((it) => {
      const cur = map.get(it.productId) ?? { units: 0, rev: 0, cost: 0 };
      cur.units += it.qty; cur.rev += it.price * it.qty; cur.cost += it.cost * it.qty;
      map.set(it.productId, cur);
    }));
    const perProduct = [...map.entries()]
      .map(([id, v]) => ({ name: products.find((p) => p.id === id)?.name ?? '(deleted)', ...v, profit: v.rev - v.cost }))
      .sort((a, b) => b.profit - a.profit);

    return { revenue, cogs, shippingCollected, codFees, onlineGiven, couponGiven, grossProfit, totalExpenses, netProfit, perProduct };
  }, [orders, products, expenses]);

  const totalPct = partners.reduce((s, p) => s + p.profitPercent, 0);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  return (
    <div>
      <AdminHeader title="Finance" subtitle="Profit & loss, expenses and partner profit-sharing" />

      {/* headline P&L */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-black/55"><Wallet className="h-4 w-4" /> Total Sales</div>
          <div className="mt-1 font-display text-2xl font-bold text-cocoa-900">{formatMoney(fin.revenue, settings)}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-black/55"><TrendingDown className="h-4 w-4" /> Cost of Goods</div>
          <div className="mt-1 font-display text-2xl font-bold text-cocoa-900">{formatMoney(fin.cogs, settings)}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-black/55"><Receipt className="h-4 w-4" /> Expenses</div>
          <div className="mt-1 font-display text-2xl font-bold text-cocoa-900">{formatMoney(fin.totalExpenses, settings)}</div>
        </Card>
        <Card className={`p-5 ${fin.netProfit >= 0 ? 'ring-2 ring-emerald-200' : 'ring-2 ring-rose-200'}`}>
          <div className="flex items-center gap-2 text-black/55"><TrendingUp className="h-4 w-4" /> Net Profit</div>
          <div className={`mt-1 font-display text-2xl font-bold ${fin.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{formatMoney(fin.netProfit, settings)}</div>
          <div className="mt-0.5 text-xs text-black/45">Gross {formatMoney(fin.grossProfit, settings)}</div>
        </Card>
      </div>

      {/* breakdown chips */}
      <Card className="mt-4 flex flex-wrap gap-x-8 gap-y-3 p-5 text-sm">
        <Chip label="Shipping collected" v={formatMoney(fin.shippingCollected, settings)} />
        <Chip label="COD fees collected" v={formatMoney(fin.codFees, settings)} />
        <Chip label="Online discounts given" v={`− ${formatMoney(fin.onlineGiven, settings)}`} red />
        <Chip label="Coupon discounts given" v={`− ${formatMoney(fin.couponGiven, settings)}`} red />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* expenses */}
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
            <h2 className="font-display text-lg font-bold text-cocoa-900">Monthly Expenses</h2>
            <button onClick={() => { setExp({ title: '', amount: 0, month: thisMonth() }); setExpOpen(true); }} className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add</button>
          </div>
          <div className="divide-y divide-black/[0.06]">
            {expenses.length === 0 && <div className="p-8 text-center text-black/45">No expenses logged.</div>}
            {expenses.map((e) => (
              <div key={e.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="font-medium text-cocoa-900">{e.title}</div>
                  <div className="text-xs text-black/45">{e.month}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-cocoa-900">{formatMoney(e.amount, settings)}</span>
                  <button onClick={() => deleteExpense(e.id)} className="rounded-lg p-1.5 text-black/45 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* partners */}
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-cocoa-900"><Users className="h-5 w-5" /> Partners</h2>
            <button onClick={() => { setPtr({ name: '', phone: '', email: '', profitPercent: 0, notes: '' }); setPtrOpen(true); }} className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Add</button>
          </div>
          {totalPct > 100 && (
            <div className="flex items-center gap-2 border-b border-rose-100 bg-rose-50 px-5 py-2.5 text-sm font-medium text-rose-600">
              <AlertTriangle className="h-4 w-4" /> Partner shares total {totalPct}% — over 100%.
            </div>
          )}
          <div className="divide-y divide-black/[0.06]">
            {partners.length === 0 && <div className="p-8 text-center text-black/45">No partners added.</div>}
            {partners.map((p) => (
              <div key={p.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-cocoa-900">{p.name}</div>
                    <div className="text-xs text-black/45">{[p.phone, p.email].filter(Boolean).join(' · ') || '—'}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-display font-bold text-brand-700">{p.profitPercent}%</div>
                      <div className="text-xs text-black/45">{formatMoney(Math.round((fin.netProfit * p.profitPercent) / 100), settings)}</div>
                    </div>
                    <button onClick={() => { if (confirm(`Remove ${p.name}?`)) deletePartner(p.id); }} className="rounded-lg p-1.5 text-black/45 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-black/45">Share %</span>
                  <input type="range" min={0} max={100} value={p.profitPercent} onChange={(e) => updatePartner(p.id, { profitPercent: Number(e.target.value) })} className="flex-1 accent-brand-600" />
                </div>
              </div>
            ))}
          </div>
          {partners.length > 0 && (
            <div className="border-t border-black/[0.06] px-5 py-3 text-sm">
              <div className="flex justify-between"><span className="text-black/55">Total allocated</span><span className="font-semibold">{totalPct}% · {formatMoney(Math.round((fin.netProfit * Math.min(totalPct, 100)) / 100), settings)}</span></div>
              <div className="flex justify-between"><span className="text-black/55">Your retained share</span><span className="font-semibold text-emerald-600">{Math.max(0, 100 - totalPct)}% · {formatMoney(Math.round((fin.netProfit * Math.max(0, 100 - totalPct)) / 100), settings)}</span></div>
            </div>
          )}
        </Card>
      </div>

      {/* per-product profitability */}
      <Card className="mt-6 overflow-x-auto p-0">
        <div className="border-b border-black/[0.06] px-5 py-4"><h2 className="font-display text-lg font-bold text-cocoa-900">Profit by Product</h2></div>
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-left text-xs font-semibold uppercase tracking-wide text-black/45">
              <th className="px-5 py-3">Product</th><th className="px-4 py-3">Units sold</th><th className="px-4 py-3">Revenue</th><th className="px-4 py-3">Cost</th><th className="px-5 py-3 text-right">Profit</th>
            </tr>
          </thead>
          <tbody>
            {fin.perProduct.map((r) => (
              <tr key={r.name} className="border-b border-black/[0.04] last:border-0 hover:bg-black/[0.015]">
                <td className="px-5 py-3 font-medium text-cocoa-900">{r.name}</td>
                <td className="px-4 py-3 text-black/70">{r.units}</td>
                <td className="px-4 py-3 text-black/70">{formatMoney(r.rev, settings)}</td>
                <td className="px-4 py-3 text-black/55">{formatMoney(r.cost, settings)}</td>
                <td className="px-5 py-3 text-right font-bold text-emerald-600">{formatMoney(r.profit, settings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {fin.perProduct.length === 0 && <div className="p-12 text-center text-black/45">No sales yet — profit appears once orders come in.</div>}
      </Card>

      {expOpen && (
        <Modal title="Add Expense" onClose={() => setExpOpen(false)}>
          <div className="space-y-4">
            <Field label="Title" value={exp.title} onChange={(v) => setExp((s) => ({ ...s, title: v }))} placeholder="e.g. Facebook ads, packaging, rent" />
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Amount (Rs)" value={exp.amount} onChange={(v) => setExp((s) => ({ ...s, amount: v }))} />
              <div>
                <label className="mb-1 block text-sm font-medium text-black/70">Month</label>
                <input type="month" value={exp.month} onChange={(e) => setExp((s) => ({ ...s, month: e.target.value }))} className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
              <button onClick={() => setExpOpen(false)} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
              <button onClick={() => { if (exp.title.trim() && exp.amount > 0) { addExpense(exp); setExpOpen(false); } }} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700">Add expense</button>
            </div>
          </div>
        </Modal>
      )}

      {ptrOpen && (
        <Modal title="Add Partner" onClose={() => setPtrOpen(false)}>
          <div className="space-y-4">
            <Field label="Partner name" value={ptr.name} onChange={(v) => setPtr((s) => ({ ...s, name: v }))} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Phone" value={ptr.phone} onChange={(v) => setPtr((s) => ({ ...s, phone: v }))} />
              <Field label="Email" value={ptr.email} onChange={(v) => setPtr((s) => ({ ...s, email: v }))} />
            </div>
            <NumField label="Profit share %" value={ptr.profitPercent} onChange={(v) => setPtr((s) => ({ ...s, profitPercent: v }))} />
            <Field label="Notes (optional)" value={ptr.notes} onChange={(v) => setPtr((s) => ({ ...s, notes: v }))} />
            <div className="flex justify-end gap-3 border-t border-black/[0.07] pt-4">
              <button onClick={() => setPtrOpen(false)} className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Cancel</button>
              <button onClick={() => { if (ptr.name.trim()) { addPartner(ptr); setPtrOpen(false); } }} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700">Add partner</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Chip({ label, v, red }: { label: string; v: string; red?: boolean }) {
  return (
    <div>
      <div className="text-xs text-black/45">{label}</div>
      <div className={`font-semibold ${red ? 'text-rose-600' : 'text-cocoa-900'}`}>{v}</div>
    </div>
  );
}
