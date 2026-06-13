'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2, Truck, Banknote, Smartphone, CreditCard, Landmark, ShieldCheck, Hourglass,
} from 'lucide-react';
import { useStore, computeSummary, useActiveCoupon, useMemberDiscount } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';
import { isValidEmail, isValidPkPhone } from '@/lib/auth';
import { formatMoney } from '@/lib/utils';
import { saveFile } from '@/lib/files';
import { Confetti } from '@/components/shop/Confetti';
import { sendOrderConfirmation } from '@/lib/email';
import { PROVINCES, type Order, type ShippingDetails } from '@/lib/types';

const METHOD_ICONS: Record<string, any> = {
  cod: Banknote, jazzcash: Smartphone, easypaisa: Smartphone, card: CreditCard, bank: Landmark,
};

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const products = useStore((s) => s.products);
  const cart = useStore((s) => s.cart);
  const settings = useStore((s) => s.settings);
  const brandName = useStore((s) => s.brand.name);
  const placeOrder = useStore((s) => s.placeOrder);
  const activeCoupon = useActiveCoupon();

  const enabledMethods = settings.paymentMethods.filter((m) => m.enabled);
  const [methodId, setMethodId] = useState(enabledMethods[0]?.id ?? 'cod');
  const [placed, setPlaced] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [proofId, setProofId] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState<ShippingDetails>({
    fullName: '', phone: '', email: '', address: '', city: '', province: PROVINCES[0], notes: '',
  });
  const set = (k: keyof ShippingDetails, v: string) => { setForm((f) => ({ ...f, [k]: v })); setError(''); };

  const { lines, subtotalNet, discount, shipping, count } = computeSummary(products, cart, settings);
  const couponCut = activeCoupon ? Math.round((subtotalNet * activeCoupon.percent) / 100) : 0;
  const afterCoupon = subtotalNet - couponCut;
  const memberDisc = useMemberDiscount();
  const memberCut = memberDisc > 0 ? Math.round((afterCoupon * memberDisc) / 100) : 0;
  const afterMember = afterCoupon - memberCut;
  const selected = settings.paymentMethods.find((m) => m.id === methodId);
  const codFee = selected?.type === 'cod' ? settings.codFee : 0;
  const onlineDiscount = selected?.type === 'online'
    ? Math.round((afterMember * settings.onlineDiscountPercent) / 100) : 0;
  const shippingNow = settings.freeShippingOver > 0 && afterMember >= settings.freeShippingOver ? 0 : (lines.length ? settings.shippingFee : 0);
  const grandTotal = Math.max(0, afterMember + shippingNow + codFee - onlineDiscount);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-black/5" />;

  // ── confirmation ──
  if (placed) {
    const methodLabel = settings.paymentMethods.find((m) => m.id === placed.paymentMethodId)?.label ?? placed.paymentMethodId;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-card">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
        <h1 className="mt-4 font-display text-2xl font-bold text-cocoa-900">Order placed successfully!</h1>
        <p className="mt-2 text-sm text-black/55">
          Order <span className="font-bold text-cocoa-900">{placed.number}</span> · Payment: <span className="font-semibold">{methodLabel}</span>
        </p>
        <Confetti />
        <p className="mt-1 text-sm text-black/55">We&apos;ll contact you at <b>{placed.shippingDetails.phone}</b> to confirm.</p>
        {placed.paymentStatus === 'awaiting' && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700">
            <Hourglass className="h-4 w-4" /> Waiting for payment confirmation
          </p>
        )}
        <dl className="mx-auto mt-6 max-w-xs space-y-1.5 text-left text-sm">
          {placed.couponDiscount > 0 && <Row k={`Coupon (${placed.couponCode})`} v={`- ${formatMoney(placed.couponDiscount, settings)}`} red />}
          {(placed.memberDiscount ?? 0) > 0 && <Row k="First-order member discount" v={`- ${formatMoney(placed.memberDiscount!, settings)}`} red />}
          {placed.codFee > 0 && <Row k="COD fee" v={`+ ${formatMoney(placed.codFee, settings)}`} />}
          {placed.onlineDiscount > 0 && <Row k={`Online payment discount (${settings.onlineDiscountPercent}%)`} v={`- ${formatMoney(placed.onlineDiscount, settings)}`} red />}
          <Row k="Total paid / payable" v={formatMoney(placed.total, settings)} bold />
        </dl>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/orders" className="rounded-xl bg-cocoa-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cocoa-900">View My Orders</Link>
          <Link href="/shop" className="rounded-xl border border-black/10 px-5 py-2.5 text-sm font-semibold hover:border-brand-400">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-black/[0.07] bg-white p-16 text-center">
        <Truck className="h-14 w-14 text-black/15" />
        <p className="text-lg font-medium text-cocoa-900">Nothing to checkout</p>
        <Link href="/shop" className="rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-semibold text-white hover:bg-cocoa-900">Browse products</Link>
      </div>
    );
  }

  const submit = () => {
    if (!form.fullName.trim()) return setError('Full name is required.');
    if (!isValidPkPhone(form.phone)) return setError('Phone must be a valid Pakistani number (03XXXXXXXXX).');
    if (!isValidEmail(form.email)) return setError('Please enter a valid email address.');
    if (!form.address.trim()) return setError('Delivery address is required.');
    if (!form.city.trim()) return setError('City is required.');
    if (selected?.type === 'online' && !proofId) return setError('Please upload your payment screenshot to continue.');
    const order = placeOrder(form, methodId, proofId ?? undefined);
    if (order) {
      setPlaced(order);
      if (order.shippingDetails.email) void sendOrderConfirmation(order, brandName, settings.currencySymbol);
    }
  };

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl font-bold text-cocoa-900">Checkout</h1>
      <p className="mb-6 text-sm text-black/50">
        <Link href="/" className="hover:underline">Home</Link> <span className="mx-1.5">/</span>
        <Link href="/cart" className="hover:underline">Cart</Link> <span className="mx-1.5">/</span>
        <span className="font-medium text-cocoa-800">Checkout</span>
      </p>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* shipping details */}
          <section className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-card">
            <h2 className="mb-4 font-display text-lg font-bold text-cocoa-900">Shipping Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name *" value={form.fullName} onChange={(v) => set('fullName', v)} />
              <Input label="Phone (03XXXXXXXXX) *" value={form.phone} onChange={(v) => set('phone', v)} />
              <Input label="Email *" value={form.email} onChange={(v) => set('email', v)} type="email" className="sm:col-span-2" />
              <Input label="Full address *" value={form.address} onChange={(v) => set('address', v)} className="sm:col-span-2" />
              <Input label="City *" value={form.city} onChange={(v) => set('city', v)} />
              <div>
                <label className="mb-1 block text-sm font-medium">Province</label>
                <select value={form.province} onChange={(e) => set('province', e.target.value)} className="w-full rounded-xl border border-black/10 px-3 py-2.5 text-sm outline-none focus:border-brand-500">
                  {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <Input label="Order notes (optional)" value={form.notes} onChange={(v) => set('notes', v)} className="sm:col-span-2" />
            </div>
          </section>

          {/* payment methods */}
          <section className="rounded-2xl border border-black/[0.07] bg-white p-6 shadow-card">
            <h2 className="mb-4 font-display text-lg font-bold text-cocoa-900">Payment Method</h2>
            <div className="space-y-2.5">
              {enabledMethods.map((m) => {
                const Icon = METHOD_ICONS[m.id] ?? CreditCard;
                const active = methodId === m.id;
                return (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-center gap-3.5 rounded-xl border p-3.5 transition ${active ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-100' : 'border-black/10 hover:border-brand-300'}`}
                  >
                    <input type="radio" name="pay" checked={active} onChange={() => setMethodId(m.id)} className="h-4 w-4 accent-brand-600" />
                    <Icon className="h-5 w-5 text-brand-700" />
                    <span className="flex-1 text-sm font-semibold text-cocoa-900">{m.label}</span>
                    {m.type === 'cod' ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-600">+ {formatMoney(settings.codFee, settings)} fee</span>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">− {settings.onlineDiscountPercent}% discount</span>
                    )}
                  </label>
                );
              })}
            </div>
            {selected?.type === 'online' && (
              <div className="mt-4 space-y-3 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                <div className="text-sm font-bold text-cocoa-900">Send {formatMoney(grandTotal, settings)} to:</div>
                {selected.accountNumber ? (
                  <div className="rounded-lg bg-white p-3 text-sm">
                    <div className="flex justify-between"><span className="text-black/55">Account title</span><span className="font-semibold text-cocoa-900">{selected.accountName || '—'}</span></div>
                    <div className="mt-1 flex justify-between"><span className="text-black/55">{selected.label} number</span><span className="font-mono font-bold text-cocoa-900">{selected.accountNumber}</span></div>
                    {selected.instructions && <p className="mt-2 text-xs text-black/50">{selected.instructions}</p>}
                  </div>
                ) : (
                  <p className="text-xs text-black/55">Account details will be shared on our confirmation call — you can still upload your payment proof here.</p>
                )}
                <div>
                  <label className="mb-1 block text-sm font-medium text-black/70">Upload payment screenshot *</label>
                  <input
                    type="file" accept="image/*"
                    onChange={async (e) => {
                      const f = e.target.files?.[0]; if (!f) return;
                      setUploading(true);
                      try { const id = await saveFile(f); setProofId(id); setProofPreview(URL.createObjectURL(f)); setError(''); }
                      finally { setUploading(false); }
                    }}
                    className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-cocoa-800 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                  />
                  {uploading && <p className="mt-1 text-xs text-black/45">Uploading…</p>}
                  {proofPreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={proofPreview} alt="payment proof" className="mt-2 h-28 rounded-lg border border-black/10 object-cover" />
                  )}
                </div>
                <p className="flex items-center gap-1.5 text-xs text-black/50"><Hourglass className="h-3.5 w-3.5" /> After you place the order we verify your payment, then confirm it.</p>
              </div>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-xs text-black/45">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Your screenshot is stored privately and only used to confirm your order.
            </p>
          </section>
        </div>

        {/* summary */}
        <aside className="rounded-2xl border border-black/[0.1] bg-white p-6 shadow-card">
          <h2 className="mb-4 font-display text-lg font-bold text-cocoa-900">Order Summary</h2>
          <div className="max-h-44 space-y-2 overflow-y-auto pr-1 text-sm">
            {lines.map(({ product, qty }) => (
              <div key={product.id} className="flex justify-between gap-3">
                <span className="line-clamp-1 text-black/65">{product.name} × {qty}</span>
              </div>
            ))}
          </div>
          <dl className="mt-4 space-y-2 border-t border-black/[0.07] pt-4 text-sm">
            <Row k={`Items (${count})`} v={formatMoney(subtotalNet, settings)} />
            {discount > 0 && <Row k="Product discounts" v={`- ${formatMoney(discount, settings)}`} red />}
            {couponCut > 0 && <Row k={`Coupon (${activeCoupon!.code})`} v={`- ${formatMoney(couponCut, settings)}`} red />}
            {memberCut > 0 && <Row k={`First-order member (${memberDisc}%)`} v={`- ${formatMoney(memberCut, settings)}`} red />}
            <Row k="Shipping" v={shippingNow === 0 ? 'Free' : formatMoney(shippingNow, settings)} />
            {codFee > 0 && <Row k="COD fee" v={`+ ${formatMoney(codFee, settings)}`} />}
            {onlineDiscount > 0 && <Row k={`Online discount (${settings.onlineDiscountPercent}%)`} v={`- ${formatMoney(onlineDiscount, settings)}`} red />}
            <div className="flex justify-between border-t border-black/10 pt-2.5 text-base">
              <dt className="font-bold text-cocoa-900">Total</dt>
              <dd className="font-display font-bold text-cocoa-900">{formatMoney(grandTotal, settings)}</dd>
            </div>
          </dl>
          {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
          <button onClick={submit} className="mt-4 w-full rounded-xl bg-cocoa-800 py-3 text-sm font-bold text-white transition hover:bg-cocoa-900">
            Place Order — {formatMoney(grandTotal, settings)}
          </button>
        </aside>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', className = '' }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-black/10 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />
    </div>
  );
}

function Row({ k, v, red, bold }: { k: string; v: string; red?: boolean; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${red ? 'text-rose-600' : ''}`}>
      <dt className={bold ? 'font-bold text-cocoa-900' : 'text-black/55'}>{k}</dt>
      <dd className={bold ? 'font-bold text-cocoa-900' : 'font-medium'}>{v}</dd>
    </div>
  );
}
