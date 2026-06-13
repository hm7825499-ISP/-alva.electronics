// ───────────────────────────────────────────────────────────
// Zelox Electronics — domain types (v2, guest checkout).
// Uploaded files (images/videos/.glb/logo) live in IndexedDB,
// referenced by id (see lib/files).
// ───────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  brand: string;
  description: string;
  price: number;          // selling price
  purchasePrice: number;  // your cost (for profit reports)
  discountPercent: number;
  stock: number;
  rating: number;
  reviews: number;
  featured: boolean;
  returnable: boolean;    // can customer request a return?
  returnDays: number;     // days after delivery the return window stays open
  imageFileIds: string[]; // uploaded photos (first = cover)
  imageUrl?: string;      // optional pasted URL (cover fallback)
  videoFileIds: string[]; // uploaded videos
  modelFileId?: string;   // .glb 3D model
  specs: SpecRow[];
  createdAt: number;
}

export interface CartLine { productId: string; qty: number; }

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderFeedback {
  rating: number;   // 1–5
  comment: string;
  createdAt: number;
}

export type PaymentStatus = 'unpaid' | 'awaiting' | 'confirmed';

export interface RefundInfo {
  method: string;          // wallet/bank the customer wants the refund to
  accountName: string;     // account title to refund to
  accountNumber: string;   // account / wallet number to refund to
  status: 'requested' | 'done';
  proofFileId?: string;    // admin-uploaded refund screenshot
  createdAt: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number; // unit charged (after product discount)
  cost: number;  // unit purchase cost snapshot (for profit)
  qty: number;
}

export interface ShippingDetails {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  province: string;
  notes: string;
}

export interface Order {
  id: string;
  number: string;
  items: OrderItem[];
  subtotal: number;        // gross before product discounts
  discount: number;        // product discounts total
  couponCode: string;      // applied coupon ('' if none)
  couponDiscount: number;
  shipping: number;
  codFee: number;          // +Rs fee when COD
  onlineDiscount: number;  // −% when paying online
  total: number;
  paymentMethodId: string;
  status: OrderStatus;
  trackingId: string;      // courier tracking (admin Delivery)
  shippingDetails: ShippingDetails;
  createdAt: number;
  deliveredAt?: number;          // set when status becomes 'delivered'
  paymentStatus: PaymentStatus;  // online: awaiting→confirmed; cod: unpaid
  paymentProofFileId?: string;   // customer-uploaded payment screenshot
  returnRequested?: boolean;     // customer asked for a return/refund
  feedback?: OrderFeedback;      // post-delivery feedback
  refund?: RefundInfo;           // refund details when an online-paid order is cancelled
  customerId?: string;           // logged-in customer who placed it
  memberDiscount?: number;       // first-order member discount amount
}

export interface PaymentMethod {
  id: string;
  label: string;
  type: 'cod' | 'online';
  enabled: boolean;
  accountName?: string;     // account title shown to customer (online)
  accountNumber?: string;   // account / wallet number shown to customer
  instructions?: string;    // optional note (e.g. 'Send exact amount')
}

export interface ContactInfo {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  hours: string;
}

export interface StoreSettings {
  currency: string;
  currencySymbol: string;
  shippingFee: number;
  freeShippingOver: number;
  codFee: number;
  onlineDiscountPercent: number;
  paymentMethods: PaymentMethod[];
  contact: ContactInfo;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;   // top announcement bar text ('' = hidden)
  firstOrderDiscountPercent: number;  // member first-order discount %
}

export interface BrandSocials {
  instagram: string;
  facebook: string;
  linkedin: string;
  youtube: string;
  tiktok: string;
  twitter: string;
}

export interface BrandInfo {
  name: string;
  tagline: string;
  description: string;
  logoFileId?: string;
  socials: BrandSocials;
}

export type BannerMedia = 'image' | 'video' | 'model';
export type BannerAspect = '21/9' | '16/9' | '16/6' | '3/2' | '4/3' | '1/1' | '4/5' | '3/4';
export const BANNER_ASPECTS: { value: BannerAspect; label: string }[] = [
  { value: '21/9', label: 'Ultra-wide 21:9' },
  { value: '16/6', label: 'Wide strip 16:6' },
  { value: '16/9', label: 'Standard 16:9' },
  { value: '3/2', label: 'Landscape 3:2' },
  { value: '4/3', label: 'Classic 4:3' },
  { value: '1/1', label: 'Square 1:1' },
  { value: '4/5', label: 'Portrait 4:5' },
  { value: '3/4', label: 'Tall 3:4' },
];

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  mediaType: BannerMedia;
  aspect: BannerAspect;
  fileId?: string;
  imageUrl?: string;
  createdAt: number;
}

export interface FAQ {
  id: string;
  q: string;
  a: string;
}

export interface Review {
  id: string;
  productId: string;
  name: string;
  rating: number;   // 1–5
  comment: string;
  imageFileId?: string;  // optional customer photo
  createdAt: number;
}

export interface SitePolicies {
  about: string;
  guide: string;
  shipping: string;
  returns: string;
  privacy: string;
  terms: string;
}

export interface HomeShortcut {
  id: string;
  label: string;
  href: string;
  fileId?: string;  // uploaded circle image (optional)
  emoji?: string;   // fallback if no image
}

export interface Customer {
  id: string;
  name: string;
  email: string;            // lowercased, unique
  password: string;         // client-side demo only (real auth = Firebase phase)
  phone?: string;
  hasOrdered: boolean;      // once true, the first-order discount stops applying
  discountPercent: number;  // first-order discount %
  createdAt: number;
}

export interface Coupon {
  id: string;
  code: string;     // stored uppercase
  percent: number;  // % off subtotal
  active: boolean;
}

export interface Purchase {
  id: string;
  productId: string;
  qty: number;
  unitCost: number;
  supplier: string;
  note: string;
  createdAt: number;
}

export interface Partner {
  id: string;
  name: string;
  phone: string;
  email: string;
  profitPercent: number;
  notes: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  month: string; // YYYY-MM
}

export interface Message {
  id: string;
  type: 'contact' | 'newsletter';
  name: string;
  email: string;
  body: string;
  createdAt: number;
}

/** Lightweight local analytics for the admin dashboard. */
export interface DayMetric { visits: number; views: number; }

export const PROVINCES = [
  'Punjab','Sindh','Khyber Pakhtunkhwa','Balochistan',
  'Islamabad Capital Territory','Gilgit-Baltistan','Azad Kashmir',
];

export const ORDER_STATUSES: OrderStatus[] = ['pending','confirmed','shipped','delivered','cancelled'];
