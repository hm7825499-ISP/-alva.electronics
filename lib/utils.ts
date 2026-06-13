import { clsx, type ClassValue } from 'clsx';
import type { Product, StoreSettings } from './types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Final unit price after discount. */
export function finalPrice(p: Pick<Product, 'price' | 'discountPercent'>): number {
  return Math.round(p.price * (1 - p.discountPercent / 100));
}

export function formatMoney(amount: number, settings: Pick<StoreSettings, 'currencySymbol'>): string {
  const n = Math.round(amount).toLocaleString('en-PK');
  return `${settings.currencySymbol} ${n}`;
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/** Friendly "Get it by <date>" estimate (today + 2..4 working days). */
export function deliveryEstimate(minDays = 2, maxDays = 4): string {
  const d = new Date();
  d.setDate(d.getDate() + maxDays);
  return d.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' });
}
