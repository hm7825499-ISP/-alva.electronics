'use client';

import { useEffect, useState } from 'react';
import { ShoppingBag, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useHydrated } from '@/lib/hooks';

function timeAgo(ts: number) {
  const mins = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.round(hrs / 24)} day(s) ago`;
}

export function LivePurchasePopup() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const [idx, setIdx] = useState(-1);
  const [closed, setClosed] = useState(false);

  // only real orders that have items
  const pool = orders.filter((o) => o.items.length > 0).slice(0, 40);

  useEffect(() => {
    if (closed || pool.length === 0) return;
    let i = 0;
    const show = () => { setIdx(i % pool.length); i++; setTimeout(() => setIdx(-1), 5000); };
    const first = setTimeout(show, 4000);
    const loop = setInterval(show, 11000);
    return () => { clearTimeout(first); clearInterval(loop); };
  }, [closed, pool.length]);

  if (!hydrated || closed || idx < 0 || !pool[idx]) return null;
  const o = pool[idx];
  const firstName = o.shippingDetails.fullName.split(' ')[0] || 'Someone';

  return (
    <div className="fixed bottom-5 left-5 z-30 max-w-[300px] animate-[fadeUp_0.4s_ease]">
      <div className="flex items-center gap-3 rounded-2xl border border-black/[0.07] bg-white p-3 shadow-soft">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700"><ShoppingBag className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-cocoa-900">{firstName} from {o.shippingDetails.city}</p>
          <p className="truncate text-xs text-black/55">ordered {o.items[0].name}</p>
          <p className="text-[10px] text-brand-600">✓ {timeAgo(o.createdAt)}</p>
        </div>
        <button onClick={() => setClosed(true)} aria-label="Dismiss" className="text-black/30 hover:text-black/60"><X className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
