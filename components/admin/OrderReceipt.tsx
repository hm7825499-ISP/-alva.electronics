'use client';

import { useStore } from '@/store/useStore';
import { useFileURL } from '@/lib/files';
import { formatMoney } from '@/lib/utils';
import type { Order } from '@/lib/types';

/** A6 (105 × 148 mm) delivery slip the courier uses on dispatch. */
export function OrderReceipt({ order: o }: { order: Order }) {
  const brand = useStore((s) => s.brand);
  const settings = useStore((s) => s.settings);
  const logoUrl = useFileURL(brand.logoFileId);

  const method = settings.paymentMethods.find((m) => m.id === o.paymentMethodId)?.label ?? o.paymentMethodId;
  const isCod = o.paymentMethodId === 'cod' || o.paymentStatus === 'unpaid';

  return (
    <div className="mx-auto w-[105mm] bg-white p-[7mm] text-[11px] leading-tight text-black" style={{ fontFamily: 'system-ui, sans-serif' }}>
      {/* header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-2">
        <div className="flex items-center gap-2">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={brand.name} className="h-9 w-auto" />
          ) : (
            <div className="text-[15px] font-extrabold tracking-tight">{brand.name}</div>
          )}
        </div>
        <div className="text-right">
          <div className="text-[13px] font-extrabold uppercase tracking-wide">Delivery Slip</div>
          <div className="text-[10px]">{new Date(o.createdAt).toLocaleDateString('en-PK')}</div>
        </div>
      </div>

      {/* order + tracking */}
      <div className="mt-2 flex items-stretch justify-between gap-2">
        <div className="flex-1 rounded border border-black/40 px-2 py-1">
          <div className="text-[8px] uppercase tracking-wide text-black/55">Order #</div>
          <div className="font-mono text-[13px] font-bold">{o.number}</div>
        </div>
        <div className="flex-1 rounded border border-black/40 px-2 py-1">
          <div className="text-[8px] uppercase tracking-wide text-black/55">Tracking ID</div>
          <div className="font-mono text-[13px] font-bold">{o.trackingId || '—'}</div>
        </div>
      </div>

      {/* ship to */}
      <div className="mt-2">
        <div className="text-[8px] font-bold uppercase tracking-wide text-black/55">Deliver To</div>
        <div className="text-[13px] font-bold">{o.shippingDetails.fullName}</div>
        <div className="font-semibold">{o.shippingDetails.phone}</div>
        <div>{o.shippingDetails.address}, {o.shippingDetails.city}, {o.shippingDetails.province}</div>
        {o.shippingDetails.notes && <div className="mt-0.5 text-[10px] italic">Note: {o.shippingDetails.notes}</div>}
      </div>

      {/* items */}
      <table className="mt-2 w-full border-collapse text-[10px]">
        <thead>
          <tr className="border-y border-black/50 text-left">
            <th className="py-0.5">Item</th>
            <th className="py-0.5 text-center">Qty</th>
            <th className="py-0.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {o.items.map((it) => (
            <tr key={it.productId} className="border-b border-dashed border-black/25">
              <td className="py-0.5 pr-1">{it.name}</td>
              <td className="py-0.5 text-center">{it.qty}</td>
              <td className="py-0.5 text-right">{formatMoney(it.price * it.qty, settings)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* totals + payment */}
      <div className="mt-2 flex items-end justify-between">
        <div className="text-[10px]">
          <div>Payment: <span className="font-bold">{method}</span></div>
          <div>Status: <span className="font-bold capitalize">{o.status}</span></div>
        </div>
        <div className={`rounded px-2 py-1 text-right ${isCod ? 'bg-black text-white' : 'border border-black'}`}>
          <div className="text-[8px] uppercase tracking-wide">{isCod ? 'Cash to Collect' : 'Paid online — collect nothing'}</div>
          <div className="text-[15px] font-extrabold">{isCod ? formatMoney(o.total, settings) : formatMoney(0, settings)}</div>
        </div>
      </div>

      {/* from / return */}
      <div className="mt-2 border-t border-black/40 pt-1.5 text-[9px] text-black/70">
        <span className="font-bold">From:</span> {brand.name} · {settings.contact.phone} · {settings.contact.city}
      </div>
      <div className="mt-1 text-center text-[8px] text-black/45">Thank you for shopping with {brand.name}</div>
    </div>
  );
}
