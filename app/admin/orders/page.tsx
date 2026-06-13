'use client';

import { useMemo, useState } from 'react';
import { Search, ChevronDown, Package, CheckCircle2, RotateCcw, Star, Printer, Banknote, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { AdminHeader } from '@/components/admin/AdminShell';
import { Card, StatusChip } from '@/components/admin/ui';
import { useFileURL } from '@/lib/files';
import { sendStatusEmail } from '@/lib/email';
import { FileField } from '@/components/admin/FileField';
import { OrderReceipt } from '@/components/admin/OrderReceipt';
import { formatMoney } from '@/lib/utils';
import { ORDER_STATUSES, type Order, type OrderStatus } from '@/lib/types';

export default function AdminOrders() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const confirmPayment = useStore((s) => s.confirmPayment);
  const brandName = useStore((s) => s.brand.name);
  const markRefunded = useStore((s) => s.markRefunded);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [printOrder, setPrintOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const t = q.toLowerCase();
    return orders.filter((o) =>
      (!status || o.status === status) &&
      (!t || o.number.toLowerCase().includes(t) || o.shippingDetails.fullName.toLowerCase().includes(t) || o.shippingDetails.phone.includes(t)),
    );
  }, [orders, q, status]);

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-black/5" />;

  return (
    <div>
      <AdminHeader title="Orders" subtitle={`${orders.length} total · ${orders.filter((o) => o.status === 'pending').length} pending`} />

      <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-black/10 px-3 py-2">
          <Search className="h-4 w-4 text-black/35" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order #, name, phone…" className="w-full text-sm outline-none" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | '')} className="rounded-lg border border-black/10 px-3 py-2 text-sm capitalize outline-none focus:border-brand-500">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </Card>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-16 text-center">
          <Package className="h-12 w-12 text-black/15" />
          <p className="text-black/50">No orders found.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => {
            const method = settings.paymentMethods.find((m) => m.id === o.paymentMethodId)?.label ?? o.paymentMethodId;
            const totDiscount = o.discount + o.couponDiscount + o.onlineDiscount;
            const open = openId === o.id;
            return (
              <Card key={o.id} className="overflow-hidden">
                <button onClick={() => setOpenId(open ? null : o.id)} className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left">
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="font-display font-bold text-cocoa-900">{o.number}</div>
                      <div className="text-xs text-black/45">{new Date(o.createdAt).toLocaleString('en-PK')}</div>
                    </div>
                    <div className="hidden text-sm sm:block">
                      <div className="font-medium text-cocoa-900">{o.shippingDetails.fullName}</div>
                      <div className="text-xs text-black/45">{o.shippingDetails.city} · {o.shippingDetails.phone}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {totDiscount > 0 && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">− {formatMoney(totDiscount, settings)}</span>}
                    {o.paymentStatus === 'awaiting' && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">Unverified</span>}
                    {o.paymentStatus === 'confirmed' && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Paid</span>}
                    {o.returnRequested && <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-600">Return</span>}
                    <span className="hidden text-xs text-black/50 sm:inline">{method}</span>
                    <span className="font-display font-bold text-cocoa-900">{formatMoney(o.total, settings)}</span>
                    <StatusChip status={o.status} />
                    <ChevronDown className={`h-4 w-4 text-black/40 transition ${open ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {open && (
                  <div className="border-t border-black/[0.06] bg-[#fafbfd] px-5 py-4">
                    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
                      <div>
                        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-black/45">Items</div>
                        <ul className="space-y-1.5 text-sm">
                          {o.items.map((it) => (
                            <li key={it.productId} className="flex justify-between">
                              <span className="text-black/70">{it.name} × {it.qty}</span>
                              <span className="font-medium">{formatMoney(it.price * it.qty, settings)}</span>
                            </li>
                          ))}
                        </ul>
                        <dl className="mt-3 space-y-1 border-t border-black/[0.06] pt-3 text-sm">
                          {totDiscount > 0 && (
                            <div className="mb-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
                              <span className="font-bold">Discount given: {formatMoney(totDiscount, settings)}</span>
                              <span className="text-emerald-700"> — {[
                                o.discount > 0 ? `product offer ${formatMoney(o.discount, settings)}` : '',
                                o.couponDiscount > 0 ? `coupon ${o.couponCode} ${formatMoney(o.couponDiscount, settings)}` : '',
                                o.onlineDiscount > 0 ? `online payment ${formatMoney(o.onlineDiscount, settings)}` : '',
                              ].filter(Boolean).join(' · ')}</span>
                            </div>
                          )}
                          {o.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Product discount</dt><dd>- {formatMoney(o.discount, settings)}</dd></div>}
                          {o.couponDiscount > 0 && <div className="flex justify-between text-emerald-700"><dt>Coupon ({o.couponCode})</dt><dd>- {formatMoney(o.couponDiscount, settings)}</dd></div>}
                          <div className="flex justify-between"><dt className="text-black/55">Shipping</dt><dd>{o.shipping === 0 ? 'Free' : formatMoney(o.shipping, settings)}</dd></div>
                          {o.codFee > 0 && <div className="flex justify-between"><dt className="text-black/55">COD fee</dt><dd>+ {formatMoney(o.codFee, settings)}</dd></div>}
                          {o.onlineDiscount > 0 && <div className="flex justify-between text-emerald-700"><dt>Online payment discount</dt><dd>- {formatMoney(o.onlineDiscount, settings)}</dd></div>}
                          <div className="flex justify-between pt-1 text-base font-bold text-cocoa-900"><dt>Total</dt><dd>{formatMoney(o.total, settings)}</dd></div>
                        </dl>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-black/45">Customer</div>
                          <div className="rounded-xl border border-black/[0.07] bg-white p-3 text-sm">
                            <div className="font-semibold text-cocoa-900">{o.shippingDetails.fullName}</div>
                            <div className="text-black/60">{o.shippingDetails.phone}</div>
                            <div className="text-black/60">{o.shippingDetails.email}</div>
                            <div className="mt-1 text-black/60">{o.shippingDetails.address}, {o.shippingDetails.city}, {o.shippingDetails.province}</div>
                            {o.shippingDetails.notes && <div className="mt-1 text-xs text-black/45">Note: {o.shippingDetails.notes}</div>}
                          </div>
                        </div>
                        <div>
                          <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-black/45">Update status</div>
                          <select value={o.status} onChange={(e) => { const ns = e.target.value as OrderStatus; updateOrderStatus(o.id, ns); if ((ns === 'shipped' || ns === 'delivered') && o.shippingDetails.email) void sendStatusEmail({ ...o, status: ns }, ns, brandName); }} className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm capitalize outline-none focus:border-brand-500">
                            {ORDER_STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
                          </select>
                        </div>

                        <div>
                          <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-black/45">Payment</div>
                          <div className="rounded-xl border border-black/[0.07] bg-white p-3 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-black/60">{method}</span>
                              {o.paymentStatus === 'confirmed'
                                ? <span className="font-semibold text-emerald-600">Confirmed</span>
                                : o.paymentStatus === 'awaiting'
                                  ? <span className="font-semibold text-amber-600">Awaiting</span>
                                  : <span className="text-black/45">Cash on delivery</span>}
                            </div>
                            {o.paymentProofFileId && <PaymentProof fileId={o.paymentProofFileId} />}
                            {o.paymentStatus === 'awaiting' && (
                              <button onClick={() => confirmPayment(o.id)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                                <CheckCircle2 className="h-4 w-4" /> Confirm payment
                              </button>
                            )}
                          </div>
                        </div>

                        {o.returnRequested && (
                          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm">
                            <div className="flex items-center gap-1.5 font-semibold text-rose-600"><RotateCcw className="h-4 w-4" /> Return / refund requested</div>
                            <p className="mt-1 text-xs text-black/55">Contact the customer to process the return.</p>
                          </div>
                        )}

                        {o.feedback && (
                          <div className="rounded-xl border border-black/[0.07] bg-white p-3 text-sm">
                            <div className="mb-1 text-xs font-bold uppercase tracking-wide text-black/45">Customer feedback</div>
                            <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < o.feedback!.rating ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />)}</div>
                            {o.feedback.comment && <p className="mt-1 text-black/65">“{o.feedback.comment}”</p>}
                          </div>
                        )}

                        {o.refund?.status === 'requested' && <RefundBox order={o} onRefund={markRefunded} />}
                        {o.refund?.status === 'done' && (
                          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm">
                            <div className="flex items-center gap-1.5 font-semibold text-emerald-700"><Banknote className="h-4 w-4" /> Refunded to {o.refund.accountName}</div>
                            <div className="font-mono text-xs text-black/60">{o.refund.accountNumber} · {o.refund.method}</div>
                            {o.refund.proofFileId && <PaymentProof fileId={o.refund.proofFileId} />}
                          </div>
                        )}

                        <button onClick={() => setPrintOrder(o)} className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/15 px-3 py-2 text-sm font-semibold text-cocoa-800 hover:border-brand-400">
                          <Printer className="h-4 w-4" /> Print A6 delivery slip
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {printOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/50 p-4">
          <div className="receipt-print max-h-[90vh] overflow-auto rounded-xl bg-white shadow-2xl">
            <OrderReceipt order={printOrder} />
          </div>
          <div className="no-print fixed bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
            <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"><Printer className="h-4 w-4" /> Print</button>
            <button onClick={() => setPrintOrder(null)} className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-cocoa-900 hover:bg-black/5"><X className="h-4 w-4" /> Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RefundBox({ order, onRefund }: { order: Order; onRefund: (id: string, fileId: string) => void }) {
  const [fileId, setFileId] = useState<string | undefined>(undefined);
  if (!order.refund) return null;
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
      <div className="flex items-center gap-1.5 font-semibold text-amber-700"><Banknote className="h-4 w-4" /> Refund requested</div>
      <div className="mt-1.5 rounded-lg bg-white p-2">
        <div className="text-black/60">{order.refund.method}</div>
        <div className="font-semibold text-cocoa-900">{order.refund.accountName}</div>
        <div className="font-mono text-cocoa-900">{order.refund.accountNumber}</div>
      </div>
      <div className="mt-2"><FileField label="Upload refund screenshot" accept="image/*" kind="image" fileId={fileId} onChange={setFileId} /></div>
      <button
        disabled={!fileId}
        onClick={() => fileId && onRefund(order.id, fileId)}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
      ><CheckCircle2 className="h-4 w-4" /> Mark as refunded</button>
    </div>
  );
}

function PaymentProof({ fileId }: { fileId: string }) {
  const url = useFileURL(fileId);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="mt-2 block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="payment proof" className="h-28 w-full rounded-lg border border-black/10 object-cover" />
      <span className="mt-1 block text-xs font-semibold text-brand-700">View full screenshot ↗</span>
    </a>
  );
}
