import type { Order } from './types';

// EmailJS — sends transactional emails straight from the browser (no backend).
// Configure these in .env.local (see .env.example). If missing, email is skipped silently.
const SERVICE = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

export const emailConfigured = () => Boolean(SERVICE && PUBLIC_KEY);

type Params = Record<string, string | number>;

async function send(templateId: string | undefined, params: Params): Promise<boolean> {
  if (!SERVICE || !PUBLIC_KEY || !templateId) return false;
  if (!params.to_email) return false;
  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: SERVICE, template_id: templateId, user_id: PUBLIC_KEY, template_params: params }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const itemsText = (o: Order) => o.items.map((i) => `${i.name} x${i.qty}`).join(', ');

export function sendOrderConfirmation(o: Order, storeName: string, symbol: string) {
  return send(process.env.NEXT_PUBLIC_EMAILJS_TPL_CONFIRM, {
    to_email: o.shippingDetails.email,
    customer_name: o.shippingDetails.fullName,
    order_number: o.number,
    order_total: `${symbol} ${o.total.toLocaleString('en-PK')}`,
    order_items: itemsText(o),
    address: `${o.shippingDetails.address}, ${o.shippingDetails.city}`,
    store_name: storeName,
    status: o.status,
  });
}

export function sendStatusEmail(o: Order, status: 'shipped' | 'delivered', storeName: string) {
  const tpl = status === 'shipped'
    ? process.env.NEXT_PUBLIC_EMAILJS_TPL_SHIPPED
    : process.env.NEXT_PUBLIC_EMAILJS_TPL_DELIVERED;
  return send(tpl, {
    to_email: o.shippingDetails.email,
    customer_name: o.shippingDetails.fullName,
    order_number: o.number,
    tracking_id: o.trackingId || '—',
    order_total: `${o.total.toLocaleString('en-PK')}`,
    store_name: storeName,
    status,
  });
}
