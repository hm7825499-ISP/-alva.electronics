'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Package, Star, RotateCcw, CheckCircle2, Hourglass, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { formatMoney } from '@/lib/utils';
import { useFileURL } from '@/lib/files';
import type { Order, OrderStatus, Product, StoreSettings } from '@/lib/types';

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-stone-200 text-stone-700',
  shipped: 'bg-violet-100 text-violet-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-rose-100 text-rose-600',
};

function OrderCard({ order: o, products, settings }: { order: Order; products: Product[]; settings: StoreSettings }) {
  const cancelOrderByClient = useStore((s) => s.cancelOrderByClient);
  const requestReturn = useStore((s) => s.requestReturn);
  const submitFeedback = useStore((s) => s.submitFeedback);
  const addToCart = useStore((s) => s.addToCart);
  const openCart = useStore((s) => s.openCart);

  const [fbOpen, setFbOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [refundOpen, setRefundOpen] = useState(false);
  const [rMethod, setRMethod] = useState('');
  const [rName, setRName] = useState('');
  const [rNumber, setRNumber] = useState('');
  const paidOnline = o.paymentStatus === 'awaiting' || o.paymentStatus === 'confirmed';

  const method = settings.paymentMethods.find((m) => m.id === o.paymentMethodId)?.label ?? o.paymentMethodId;
  const minsLeft = Math.max(0, Math.ceil((3600_000 - (Date.now() - o.createdAt)) / 60000));
  const canCancel = (o.status === 'pending' || o.status === 'confirmed') && minsLeft > 0;

  const base = o.deliveredAt ?? o.createdAt;
  const returnEligible = o.status === 'delivered' && !o.returnRequested && o.items.some((it) => {
    const p = products.find((pp) => pp.id === it.productId);
    return p?.returnable && Date.now() <= base + p.returnDays * 86400000;
  });

  return (
    <div className="rounded-2xl border border-black/[0.07] bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-3">
        <div>
          <span className="font-display font-bold text-cocoa-900">{o.number}</span>
          <span className="ml-3 text-xs text-black/45">{new Date(o.createdAt).toLocaleString('en-PK')}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-black/50">{method}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLE[o.status]}`}>{o.status}</span>
        </div>
      </div>

      {/* payment status (online) */}
      {o.paymentStatus === 'awaiting' && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
          <Hourglass className="h-4 w-4" /> Waiting for payment confirmation — we&apos;re verifying your screenshot.
        </div>
      )}
      {o.paymentStatus === 'confirmed' && o.status !== 'cancelled' && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> Payment confirmed.
        </div>
      )}
      {o.refund?.status === 'requested' && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
          <Hourglass className="mt-0.5 h-4 w-4 shrink-0" /> Refund requested — we&apos;ll send it to {o.refund.accountName} · {o.refund.accountNumber} ({o.refund.method}).
        </div>
      )}
      {o.refund?.status === 'done' && (
        <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Refund sent to {o.refund.accountName} · {o.refund.accountNumber}.</div>
          {o.refund.proofFileId && <RefundProof fileId={o.refund.proofFileId} />}
        </div>
      )}

      <ul className="mt-3 space-y-1.5 text-sm">
        {o.items.map((it) => (
          <li key={it.productId} className="flex justify-between">
            <span className="text-black/65">{it.name} × {it.qty}</span>
            <span className="font-medium">{formatMoney(it.price * it.qty, settings)}</span>
          </li>
        ))}
      </ul>

      <dl className="mt-3 space-y-1 border-t border-black/[0.06] pt-3 text-sm">
        {o.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Product discount</dt><dd>- {formatMoney(o.discount, settings)}</dd></div>}
        {o.couponDiscount > 0 && <div className="flex justify-between text-emerald-700"><dt>Coupon ({o.couponCode})</dt><dd>- {formatMoney(o.couponDiscount, settings)}</dd></div>}
        <div className="flex justify-between"><dt className="text-black/55">Shipping</dt><dd>{o.shipping === 0 ? 'Free' : formatMoney(o.shipping, settings)}</dd></div>
        {o.codFee > 0 && <div className="flex justify-between"><dt className="text-black/55">COD fee</dt><dd>+ {formatMoney(o.codFee, settings)}</dd></div>}
        {o.onlineDiscount > 0 && <div className="flex justify-between text-emerald-700"><dt>Online payment discount</dt><dd>- {formatMoney(o.onlineDiscount, settings)}</dd></div>}
        <div className="flex justify-between pt-1 text-base font-bold text-cocoa-900"><dt>Total</dt><dd>{formatMoney(o.total, settings)}</dd></div>
      </dl>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-black/45">
        <span>Deliver to: {o.shippingDetails.fullName}, {o.shippingDetails.city} ({o.shippingDetails.phone})</span>
        {o.trackingId && <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">Tracking: {o.trackingId}</span>}
      </div>

      {/* actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-black/[0.06] pt-3">
        {canCancel && (
          <button
            onClick={() => {
              if (paidOnline) { setRefundOpen(true); return; }
              if (!cancelOrderByClient(o.id)) alert('This order can no longer be cancelled.');
            }}
            className="flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            <X className="h-4 w-4" /> {paidOnline ? 'Cancel & request refund' : 'Cancel order'}
            <span className="ml-1 text-xs font-normal text-black/45">({minsLeft} min left)</span>
          </button>
        )}

        {returnEligible && (
          <button
            onClick={() => { if (confirm('Request a return / refund for this order?')) requestReturn(o.id); }}
            className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold text-cocoa-800 hover:border-brand-400"
          >
            <RotateCcw className="h-4 w-4" /> Request return / refund
          </button>
        )}
        {o.returnRequested && (
          <span className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
            <RotateCcw className="h-4 w-4" /> Return requested — we&apos;ll contact you.
          </span>
        )}

        {o.status === 'delivered' && !o.feedback && !fbOpen && (
          <button onClick={() => setFbOpen(true)} className="flex items-center gap-1.5 rounded-lg bg-cocoa-800 px-3 py-2 text-sm font-semibold text-white hover:bg-cocoa-900">
            <Star className="h-4 w-4" /> Leave feedback
          </button>
        )}
        <button onClick={() => { o.items.forEach((it) => addToCart(it.productId, it.qty)); openCart(); }} className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold text-cocoa-800 hover:border-brand-400">
          <RotateCcw className="h-4 w-4" /> Order again
        </button>
        {o.feedback && (
          <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            Your rating:
            <span className="inline-flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3.5 w-3.5 ${i < o.feedback!.rating ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />
              ))}
            </span>
          </span>
        )}
      </div>

      {/* refund details form (online-paid cancel) */}
      {refundOpen && o.status !== 'cancelled' && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="mb-1 text-sm font-bold text-cocoa-900">Where should we send your refund?</div>
          <p className="mb-3 text-xs text-black/55">You paid online, so share the account to receive your refund. We&apos;ll transfer it back and upload the proof here.</p>
          <div className="space-y-2">
            <input value={rMethod} onChange={(e) => setRMethod(e.target.value)} placeholder="Method (JazzCash / Easypaisa / Bank)" className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
            <input value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Account title / name" className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
            <input value={rNumber} onChange={(e) => setRNumber(e.target.value)} placeholder="Account / wallet number" className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500" />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={() => setRefundOpen(false)} className="rounded-lg border border-black/10 px-4 py-2 text-sm font-semibold hover:border-brand-400">Back</button>
            <button
              onClick={() => {
                if (!rMethod.trim() || !rName.trim() || !rNumber.trim()) { alert('Please fill all refund fields.'); return; }
                const ok = cancelOrderByClient(o.id, { method: rMethod.trim(), accountName: rName.trim(), accountNumber: rNumber.trim() });
                if (!ok) alert('This order can no longer be cancelled.'); else setRefundOpen(false);
              }}
              className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-bold text-white hover:bg-rose-700"
            >Cancel order &amp; request refund</button>
          </div>
        </div>
      )}

      {/* feedback form */}
      {fbOpen && !o.feedback && (
        <div className="mt-3 rounded-xl border border-black/[0.08] bg-[#faf8f3] p-4">
          <div className="mb-2 text-sm font-bold text-cocoa-900">How was your experience?</div>
          <div className="mb-3 flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <button key={i} onClick={() => setRating(i + 1)} aria-label={`${i + 1} star`}>
                <Star className={`h-7 w-7 ${i < rating ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Tell us what you liked or what we can improve…"
            className="w-full rounded-lg border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <div className="mt-2 flex justify-end gap-2">
            <button onClick={() => setFbOpen(false)} className="rounded-lg border border-black/10 px-4 py-2 text-sm font-semibold hover:border-brand-400">Cancel</button>
            <button onClick={() => { submitFeedback(o.id, rating, comment.trim()); setFbOpen(false); }} className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-bold text-white hover:bg-brand-700">Submit feedback</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RefundProof({ fileId }: { fileId: string }) {
  const url = useFileURL(fileId);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="mt-2 block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="refund proof" className="h-24 rounded-lg border border-black/10 object-cover" />
      <span className="mt-1 block text-xs font-semibold text-emerald-700">View refund proof ↗</span>
    </a>
  );
}

export default function OrdersPage() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const settings = useStore((s) => s.settings);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5" />;

  return (
    <div>
      <h1 className="mb-6 flex items-center gap-2 font-display text-2xl font-bold text-cocoa-900">
        <Package className="h-6 w-6 text-brand-600" /> My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-black/[0.07] bg-white p-16 text-center">
          <Package className="h-14 w-14 text-black/15" />
          <p className="text-lg font-medium text-cocoa-900">No orders yet</p>
          <Link href="/shop" className="rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-semibold text-white hover:bg-cocoa-900">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.length > 30 && (
            <p className="text-sm text-black/50">Showing your 30 most recent orders ({orders.length} total).</p>
          )}
          {orders.slice(0, 30).map((o) => (
            <OrderCard key={o.id} order={o} products={products} settings={settings} />
          ))}
        </div>
      )}
    </div>
  );
}
