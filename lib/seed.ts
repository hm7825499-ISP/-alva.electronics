import type {
  BrandInfo, Category, Product, StoreSettings, HomeShortcut, Coupon, FAQ, SitePolicies,
} from './types';

export const DEFAULT_SETTINGS: StoreSettings = {
  currency: 'PKR',
  currencySymbol: 'Rs',
  shippingFee: 200,
  freeShippingOver: 5000,
  codFee: 50,
  onlineDiscountPercent: 3,
  paymentMethods: [
    { id: 'cod', label: 'Cash on Delivery', type: 'cod', enabled: true },
    { id: 'jazzcash', label: 'JazzCash', type: 'online', enabled: true, accountName: '', accountNumber: '', instructions: 'Send the exact total, then upload your payment screenshot.' },
    { id: 'easypaisa', label: 'Easypaisa', type: 'online', enabled: true, accountName: '', accountNumber: '', instructions: 'Send the exact total, then upload your payment screenshot.' },
    { id: 'bank', label: 'Bank Transfer', type: 'online', enabled: true, accountName: '', accountNumber: '', instructions: 'Transfer the exact total, then upload your receipt.' },
  ],
  contact: {
    phone: '0300-0000000',
    whatsapp: '0300-0000000',
    email: 'support@alvaelectronics.pk',
    address: 'Lahore, Punjab',
    city: 'Lahore',
    hours: 'Mon–Sat, 10am – 8pm',
  },
  heroTitle: 'Sound. Time. Style.',
  heroSubtitle: 'Premium earbuds & smartwatches with nationwide delivery and easy returns.',
  announcement: 'Free delivery all over Pakistan · Cash on Delivery available',
  firstOrderDiscountPercent: 10,
};

export const DEFAULT_BRAND: BrandInfo = {
  name: 'Alva Electronics',
  tagline: 'Hear more. Do more.',
  description:
    'A premium consumer-tech brand focused on true-wireless audio and smart wearables. Every product is QC-tested and backed by a local warranty with nationwide delivery.',
  socials: { instagram: '', facebook: '', linkedin: '', youtube: '', tiktok: '', twitter: '' },
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_earbuds', name: 'Earbuds', emoji: '🎧' },
  { id: 'cat_smartwatch', name: 'Smartwatches', emoji: '⌚' },
];

export const DEFAULT_SHORTCUTS: HomeShortcut[] = [
  { id: 'sc_all', label: 'All', href: '/shop', emoji: '🛍️' },
  { id: 'sc_earbuds', label: 'Earbuds', href: '/shop?cat=cat_earbuds', emoji: '🎧' },
  { id: 'sc_watch', label: 'Smartwatches', href: '/shop?cat=cat_smartwatch', emoji: '⌚' },
  { id: 'sc_deals', label: 'Deals', href: '/shop?sort=discount', emoji: '🔥' },
  { id: 'sc_new', label: 'New', href: '/shop?sort=new', emoji: '✨' },
];

export const DEFAULT_COUPONS: Coupon[] = [
  { id: 'cpn_save10', code: 'SAVE10', percent: 10, active: true },
  { id: 'cpn_welcome', code: 'WELCOME', percent: 15, active: true },
];

/** Catalog starts empty — add real products from the Admin panel. */
export function seedProducts(): Product[] {
  return [];
}

export const DEFAULT_FAQS: FAQ[] = [
  { id: 'faq1', q: 'Do you offer Cash on Delivery (COD)?', a: 'Yes. You can pay in cash when your order is delivered to your doorstep anywhere in Pakistan. A small COD handling fee may apply at checkout.' },
  { id: 'faq2', q: 'How long does delivery take?', a: 'Orders are usually dispatched within 24–48 hours and delivered in 2–4 working days depending on your city.' },
  { id: 'faq3', q: 'Can I return or exchange a product?', a: 'Yes, eligible products can be returned within the return window shown on the product page after delivery. The item must be unused and in original packaging.' },
  { id: 'faq4', q: 'How do I track my order?', a: 'Once your order is dispatched we add a tracking ID. You can see it on the “Track Order” page or in “My Orders”.' },
  { id: 'faq5', q: 'Is online payment safe?', a: 'Yes. For online payments you transfer to our account and upload a screenshot; we verify and confirm your order. Your information stays private.' },
];

export const DEFAULT_POLICIES: SitePolicies = {
  about:
    'We are a Pakistan-based consumer-tech store focused on premium true-wireless earbuds and smart wearables. Every product is QC-tested and backed by a local warranty. Our mission is simple: genuine products, honest prices, and fast nationwide delivery with Cash on Delivery.',
  guide:
    'New to wireless audio or smartwatches? Look for battery life, Bluetooth version, water resistance (IPX rating) and warranty. For earbuds, ANC (active noise cancellation) and codec support matter for sound. For smartwatches, check display type (AMOLED vs LCD), health sensors and app compatibility with your phone.',
  shipping:
    'We deliver all over Pakistan. Orders are dispatched within 24–48 hours and typically arrive in 2–4 working days. Shipping charges (and free-shipping threshold) are shown at checkout. You will receive a tracking ID once your parcel is dispatched.',
  returns:
    'Eligible products can be returned within the return window displayed on the product page, counted from the delivery date. Items must be unused, undamaged and in original packaging with all accessories. To start a return, open “My Orders”, choose the delivered order and tap “Request return / refund”. Refunds for online payments are sent back to your provided account after the item is received and checked.',
  privacy:
    'We collect only the information needed to process and deliver your orders — your name, contact number, email and delivery address. We do not sell your data. Payment screenshots are used solely to verify your order. You may contact us any time to update or remove your information.',
  terms:
    'By placing an order you agree to provide accurate delivery information and to pay the order total via the selected payment method. Prices, discounts and availability may change without notice. Orders can be cancelled within 1 hour of placing them. We reserve the right to refuse or cancel orders in case of pricing errors or suspected fraud.',
};

// ───────────────────────── DEMO DATA (2 years) ─────────────────────────
import type { Order, OrderItem, Purchase, Partner, Expense, DayMetric, Review, SpecRow } from './types';

function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86400000;

export function buildDemo() {
  const rnd = mulberry32(20240117);
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
  const between = (lo: number, hi: number) => Math.floor(lo + rnd() * (hi - lo + 1));
  const now = Date.now();

  const earbudSpecs: SpecRow[] = [
    { label: 'Bluetooth', value: '5.3' }, { label: 'Battery', value: 'Up to 30h (with case)' },
    { label: 'Driver', value: '11mm dynamic' }, { label: 'Water resistance', value: 'IPX5' },
  ];
  const watchSpecs: SpecRow[] = [
    { label: 'Display', value: '1.43" AMOLED' }, { label: 'Battery', value: 'Up to 7 days' },
    { label: 'Sensors', value: 'Heart-rate, SpO2' }, { label: 'Water resistance', value: 'IP68' },
  ];

  const earbudNames = ['AirPods Pro 2', 'Bass Buds ANC', 'SoundCore Liberty', 'Galaxy Buds Live', 'Nova Air 3', 'Pixel Buds A', 'Edge Pro Buds', 'Tune Flex 230', 'Air Solo Lite', 'Studio Buds+'];
  const watchNames = ['Galaxy Watch 6', 'Watch Ultra 2', 'NovaFit Pro', 'Amazfit GTR 4', 'Smart Watch S9', 'Active Fit 2', 'Pulse Charge 6', 'Sense Lite 2'];

  const products: Product[] = [];
  let pi = 0;
  const make = (name: string, cat: string, specs: SpecRow[], base: number) => {
    const price = base;
    const purchasePrice = Math.round(base * 0.58);
    const discountPercent = pick([0, 0, 10, 15, 20, 25]);
    products.push({
      id: `p_demo_${pi++}`, name, categoryId: cat, brand: 'Alva',
      description: `The ${name} delivers premium ${cat === 'cat_earbuds' ? 'true-wireless sound with deep bass and clear calls' : 'smart features, fitness tracking and all-day battery'}. QC-tested with local warranty and nationwide delivery.`,
      price, purchasePrice, discountPercent, stock: between(0, 90),
      rating: 4.5, reviews: 0, featured: rnd() < 0.4, returnable: rnd() < 0.85, returnDays: pick([7, 7, 14]),
      imageFileIds: [], imageUrl: undefined, videoFileIds: [], modelFileId: undefined,
      specs, createdAt: now - between(60, 720) * DAY,
    });
  };
  earbudNames.forEach((n) => make(n, 'cat_earbuds', earbudSpecs, between(1200, 6000)));
  watchNames.forEach((n) => make(n, 'cat_smartwatch', watchSpecs, between(2500, 12000)));

  // ── reviews ──
  const names = ['Ali Raza', 'Usman Javed', 'Hamza Tariq', 'Bilal Ahmed', 'Fatima Noor', 'Ayesha Khan', 'Saad Iqbal', 'Hassan Ali', 'Zainab Malik', 'Rida Habib', 'Abdullah Shah', 'Saqib Ali', 'Imran Sheikh', 'Noman Aslam', 'Maryam Said', 'Faizan Tariq', 'Talha Yousuf', 'Areeba Khan'];
  const comments = [
    'Quality bohat achi hai, price ke hisaab se best.',
    'Sound clear hai aur bass strong. Highly recommended!',
    'Delivery fast thi, packing achi. Product 100% original.',
    'Battery timing kamaal ki hai, din bhar chalti hai.',
    'Easypaisa se pay kiya, experience smooth raha.',
    'Display sharp hai, daily use ke liye perfect.',
    'ANC feature zabardast hai, noise cancel ho jata hai.',
    'First time order kiya aur experience boht acha raha.',
    'Value for money. Zaroor lo bhai logo.',
    'Build quality solid hai aur comfortable bhi.',
  ];
  const reviews: Review[] = [];
  products.forEach((p) => {
    const n = between(2, 7);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const rating = pick([5, 5, 5, 4, 4, 3]);
      sum += rating;
      reviews.push({ id: `rev_${p.id}_${i}`, productId: p.id, name: pick(names), rating, comment: pick(comments), createdAt: now - between(1, 700) * DAY });
    }
    p.reviews = n;
    p.rating = Math.round((sum / n) * 10) / 10;
  });

  // ── orders over 2 years ──
  const cities = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Sialkot', 'Gujranwala'];
  const fbComments = ['Bohat acha experience, product original mila.', 'Fast delivery aur quality top class.', 'Khush hoon, dobara order karunga.', 'Packing aur service dono achi thi.', 'Paise wasool product. Recommended.'];
  const methods = ['cod', 'jazzcash', 'easypaisa', 'bank'];
  const orders: Order[] = [];
  const fin = () => {};
  const N = 230;
  for (let i = 0; i < N; i++) {
    const ageDays = Math.floor(rnd() * 730);
    const createdAt = now - ageDays * DAY - between(0, DAY - 1);
    const lineCount = rnd() < 0.25 ? 2 : 1;
    const items: OrderItem[] = [];
    let subtotal = 0; let productDisc = 0;
    for (let l = 0; l < lineCount; l++) {
      const p = pick(products);
      const qty = rnd() < 0.85 ? 1 : 2;
      const unit = Math.round(p.price * (1 - p.discountPercent / 100));
      productDisc += (p.price - unit) * qty;
      subtotal += unit * qty;
      items.push({ productId: p.id, name: p.name, price: unit, cost: p.purchasePrice, qty });
    }
    const method = pick(methods);
    const isCod = method === 'cod';
    const hasCoupon = rnd() < 0.2;
    const couponDiscount = hasCoupon ? Math.round(subtotal * 0.1) : 0;
    const onlineDiscount = !isCod ? Math.round((subtotal - couponDiscount) * 0.03) : 0;
    const afterDisc = subtotal - couponDiscount - onlineDiscount;
    const shipping = afterDisc >= 5000 ? 0 : 200;
    const codFee = isCod ? 50 : 0;
    const total = afterDisc + shipping + codFee;

    const r = rnd();
    const status: Order['status'] = ageDays < 2 ? (r < 0.5 ? 'pending' : 'confirmed')
      : r < 0.62 ? 'delivered' : r < 0.72 ? 'delivered' : r < 0.82 ? 'shipped' : r < 0.9 ? 'confirmed' : r < 0.96 ? 'pending' : 'cancelled';
    const delivered = status === 'delivered';
    const city = pick(cities);
    const order: Order = {
      id: `o_demo_${i}`,
      number: `ZX-${between(100000, 999999)}`,
      items, subtotal, discount: productDisc, couponCode: hasCoupon ? 'SAVE10' : '', couponDiscount,
      onlineDiscount, shipping, codFee, total,
      paymentMethodId: method, status, trackingId: status === 'shipped' || delivered ? `TRK${between(10000000, 99999999)}` : '',
      shippingDetails: { fullName: pick(names), phone: `030${between(10000000, 99999999)}`, email: '', address: `House ${between(1, 400)}, Block ${pick(['A', 'B', 'C', 'D'])}`, city, province: 'Punjab', notes: '' },
      createdAt,
      deliveredAt: delivered ? createdAt + between(2, 5) * DAY : undefined,
      paymentStatus: isCod ? 'unpaid' : (rnd() < 0.9 ? 'confirmed' : 'awaiting'),
    };
    if (delivered && rnd() < 0.35) {
      order.feedback = { rating: pick([5, 5, 4, 4, 5]), comment: pick(fbComments), createdAt: order.deliveredAt! + DAY };
    }
    orders.push(order);
  }
  orders.sort((a, b) => b.createdAt - a.createdAt);
  fin();

  // ── purchases / partners / expenses ──
  const suppliers = ['Tech Imports Co', 'Lahore Wholesale', 'Karachi Distributors', 'China Direct'];
  const purchases: Purchase[] = [];
  for (let i = 0; i < 40; i++) {
    const p = pick(products);
    purchases.push({ id: `pur_${i}`, productId: p.id, qty: between(10, 60), unitCost: p.purchasePrice, supplier: pick(suppliers), note: 'Stock replenishment', createdAt: now - between(1, 720) * DAY });
  }
  const partners: Partner[] = [
    { id: 'pt1', name: 'Saif Ullah', phone: '03001234567', email: 'saif@example.com', profitPercent: 40, notes: 'Co-founder' },
    { id: 'pt2', name: 'Ahmed Hassan', phone: '03007654321', email: 'ahmed@example.com', profitPercent: 25, notes: 'Operations' },
  ];
  const expenses: Expense[] = [];
  for (let m = 0; m < 24; m++) {
    const d = new Date(now - m * 30 * DAY);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    expenses.push({ id: `ex_rent_${m}`, title: 'Shop rent', amount: 35000, month });
    expenses.push({ id: `ex_ads_${m}`, title: 'Facebook / TikTok ads', amount: between(8000, 25000), month });
    expenses.push({ id: `ex_sal_${m}`, title: 'Staff salaries', amount: 45000, month });
  }

  // ── analytics: 2 years of daily metrics + product views ──
  const metrics: Record<string, DayMetric> = {};
  for (let d = 0; d < 730; d++) {
    const date = new Date(now - d * DAY);
    const key = date.toISOString().slice(0, 10);
    const growth = 1 + (730 - d) / 1500; // gentle upward trend toward today
    const visits = Math.round(between(25, 90) * growth);
    metrics[key] = { visits, views: Math.round(visits * (2 + rnd() * 2)) };
  }
  const productViews: Record<string, number> = {};
  products.forEach((p) => { productViews[p.id] = between(40, 900); });

  return { products, orders, purchases, partners, expenses, metrics, productViews, reviews };
}
