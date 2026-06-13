'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Banner, BrandInfo, CartLine, Category, Coupon, DayMetric, Expense, FAQ, HomeShortcut, Message,
  Order, OrderItem, Partner, Product, Purchase, Review, ShippingDetails, SitePolicies, StoreSettings, Customer,
} from '@/lib/types';
import {
  DEFAULT_BRAND, DEFAULT_CATEGORIES, DEFAULT_COUPONS, DEFAULT_SETTINGS, DEFAULT_SHORTCUTS,
  DEFAULT_FAQS, DEFAULT_POLICIES, seedProducts, buildDemo,
} from '@/lib/seed';
import { finalPrice, uid } from '@/lib/utils';

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface State {
  settings: StoreSettings;
  brand: BrandInfo;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  coupons: Coupon[];
  cart: CartLine[];
  couponCode: string | null; // applied coupon (validated)
  wishlist: string[];
  orders: Order[];
  purchases: Purchase[];
  partners: Partner[];
  expenses: Expense[];
  messages: Message[];
  homeShortcuts: HomeShortcut[];
  faqs: FAQ[];
  policies: SitePolicies;
  productReviews: Review[];
  recentlyViewed: string[];
  quickViewId: string | null;
  customers: Customer[];
  currentCustomerId: string | null;
  metrics: Record<string, DayMetric>;          // YYYY-MM-DD → site visits / product views
  productViews: Record<string, number>;        // productId → views

  cartOpen: boolean;
  theme: 'light' | 'dark';

  // settings / brand
  updateSettings: (patch: Partial<StoreSettings>) => void;
  updateBrand: (patch: Partial<BrandInfo>) => void;

  // categories
  addCategory: (c: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // products
  addProduct: (p: Omit<Product, 'id' | 'createdAt'>) => string;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  deleteProducts: (ids: string[]) => void;
  resetCatalog: () => void;
  clearCatalog: () => void;

  // banners
  addBanner: (b: Omit<Banner, 'id' | 'createdAt'>) => void;
  updateBanner: (id: string, patch: Partial<Banner>) => void;
  deleteBanner: (id: string) => void;
  moveBanner: (id: string, dir: -1 | 1) => void;

  // coupons
  addCoupon: (c: Omit<Coupon, 'id'>) => void;
  updateCoupon: (id: string, patch: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  applyCoupon: (code: string) => { ok: boolean; percent?: number };
  clearCoupon: () => void;

  // cart / wishlist
  addToCart: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWish: (productId: string) => void;

  // orders
  placeOrder: (shipping: ShippingDetails, paymentMethodId: string, paymentProofFileId?: string) => Order | null;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  setTracking: (id: string, trackingId: string) => void;
  cancelOrderByClient: (id: string, refund?: { method: string; accountName: string; accountNumber: string }) => boolean;   // within 1h, customer side
  markRefunded: (id: string, proofFileId: string) => void;
  requestReturn: (id: string) => void;            // customer asks for return
  confirmPayment: (id: string) => void;           // admin verifies screenshot
  submitFeedback: (id: string, rating: number, comment: string) => void;

  // purchases (stock-in)
  addPurchase: (p: Omit<Purchase, 'id' | 'createdAt'>) => void;
  deletePurchase: (id: string) => void;

  // partners / expenses / messages
  addPartner: (p: Omit<Partner, 'id'>) => void;
  updatePartner: (id: string, patch: Partial<Partner>) => void;
  deletePartner: (id: string) => void;
  addExpense: (e: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  addMessage: (m: Omit<Message, 'id' | 'createdAt'>) => void;
  deleteMessage: (id: string) => void;

  // home shortcuts (circle icons)
  addShortcut: (sc: Omit<HomeShortcut, 'id'>) => void;
  updateShortcut: (id: string, patch: Partial<HomeShortcut>) => void;
  deleteShortcut: (id: string) => void;
  moveShortcut: (id: string, dir: -1 | 1) => void;

  // content: faqs / policies / reviews
  addFaq: (f: Omit<FAQ, 'id'>) => void;
  updateFaq: (id: string, patch: Partial<FAQ>) => void;
  deleteFaq: (id: string) => void;
  updatePolicies: (patch: Partial<SitePolicies>) => void;
  addReview: (r: Omit<Review, 'id' | 'createdAt'>) => void;
  pushRecent: (id: string) => void;
  openQuickView: (id: string) => void;
  closeQuickView: () => void;

  // customer accounts
  signupCustomer: (data: { name: string; email: string; password: string; phone?: string }) => { ok: boolean; error?: string };
  loginCustomer: (email: string, password: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;

  // analytics
  trackVisit: () => void;
  trackProductView: (productId: string) => void;

  // ui / danger
  openCart: () => void;
  closeCart: () => void;
  toggleTheme: () => void;
  resetAll: () => void;
  loadDemoData: () => void;
}

const initialData = () => ({
  settings: DEFAULT_SETTINGS,
  brand: DEFAULT_BRAND,
  categories: DEFAULT_CATEGORIES,
  products: seedProducts(),
  banners: [] as Banner[],
  coupons: DEFAULT_COUPONS,
  cart: [] as CartLine[],
  couponCode: null as string | null,
  wishlist: [] as string[],
  orders: [] as Order[],
  purchases: [] as Purchase[],
  partners: [] as Partner[],
  expenses: [] as Expense[],
  messages: [] as Message[],
  homeShortcuts: DEFAULT_SHORTCUTS,
  faqs: DEFAULT_FAQS,
  policies: DEFAULT_POLICIES,
  productReviews: [] as Review[],
  recentlyViewed: [] as string[],
  quickViewId: null as string | null,
  customers: [] as Customer[],
  currentCustomerId: null as string | null,
  metrics: {} as Record<string, DayMetric>,
  productViews: {} as Record<string, number>,
});

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initialData(),
      cartOpen: false,
      theme: 'light',

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      updateBrand: (patch) => set((s) => ({ brand: { ...s.brand, ...patch } })),

      addCategory: (c) => set((s) => ({ categories: [...s.categories, { ...c, id: uid('cat') }] })),
      updateCategory: (id, patch) =>
        set((s) => ({ categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),

      addProduct: (p) => {
        const id = uid('prod');
        set((s) => ({ products: [{ ...p, id, createdAt: Date.now() }, ...s.products] }));
        return id;
      },
      updateProduct: (id, patch) =>
        set((s) => ({ products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deleteProduct: (id) =>
        set((s) => ({
          products: s.products.filter((p) => p.id !== id),
          cart: s.cart.filter((l) => l.productId !== id),
          wishlist: s.wishlist.filter((w) => w !== id),
        })),
      deleteProducts: (ids) =>
        set((s) => ({
          products: s.products.filter((p) => !ids.includes(p.id)),
          cart: s.cart.filter((l) => !ids.includes(l.productId)),
          wishlist: s.wishlist.filter((w) => !ids.includes(w)),
        })),
      resetCatalog: () =>
        set({ products: seedProducts(), categories: DEFAULT_CATEGORIES, cart: [], wishlist: [] }),
      clearCatalog: () => set({ products: [], cart: [], wishlist: [] }),

      addBanner: (b) =>
        set((s) => ({ banners: [...s.banners, { ...b, id: uid('ban'), createdAt: Date.now() }] })),
      updateBanner: (id, patch) =>
        set((s) => ({ banners: s.banners.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
      deleteBanner: (id) => set((s) => ({ banners: s.banners.filter((b) => b.id !== id) })),
      moveBanner: (id, dir) =>
        set((s) => {
          const i = s.banners.findIndex((b) => b.id === id);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= s.banners.length) return {};
          const arr = [...s.banners];
          [arr[i], arr[j]] = [arr[j], arr[i]];
          return { banners: arr };
        }),

      addCoupon: (c) =>
        set((s) => ({ coupons: [...s.coupons, { ...c, id: uid('cpn'), code: c.code.toUpperCase().trim() }] })),
      updateCoupon: (id, patch) =>
        set((s) => ({
          coupons: s.coupons.map((c) =>
            c.id === id ? { ...c, ...patch, code: (patch.code ?? c.code).toUpperCase().trim() } : c,
          ),
        })),
      deleteCoupon: (id) =>
        set((s) => {
          const removed = s.coupons.find((c) => c.id === id);
          return {
            coupons: s.coupons.filter((c) => c.id !== id),
            couponCode: removed && s.couponCode === removed.code ? null : s.couponCode,
          };
        }),
      applyCoupon: (code) => {
        const c = get().coupons.find((x) => x.active && x.code === code.toUpperCase().trim());
        if (!c) return { ok: false };
        set({ couponCode: c.code });
        return { ok: true, percent: c.percent };
      },
      clearCoupon: () => set({ couponCode: null }),

      addToCart: (productId, qty = 1) =>
        set((s) => {
          const line = s.cart.find((l) => l.productId === productId);
          if (line) {
            return {
              cart: s.cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + qty } : l)),
              cartOpen: true,
            };
          }
          return { cart: [...s.cart, { productId, qty }], cartOpen: true };
        }),
      setQty: (productId, qty) =>
        set((s) => ({
          cart: qty <= 0
            ? s.cart.filter((l) => l.productId !== productId)
            : s.cart.map((l) => (l.productId === productId ? { ...l, qty } : l)),
        })),
      removeFromCart: (productId) =>
        set((s) => ({ cart: s.cart.filter((l) => l.productId !== productId) })),
      clearCart: () => set({ cart: [], couponCode: null }),
      toggleWish: (productId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(productId)
            ? s.wishlist.filter((w) => w !== productId)
            : [...s.wishlist, productId],
        })),

      placeOrder: (shipping, paymentMethodId, paymentProofFileId) => {
        const { cart, products, settings, coupons, couponCode } = get();
        if (cart.length === 0) return null;
        const method = settings.paymentMethods.find((m) => m.id === paymentMethodId);
        if (!method) return null;

        const items: OrderItem[] = cart.map((l) => {
          const prod = products.find((p) => p.id === l.productId)!;
          return {
            productId: l.productId, name: prod.name,
            price: finalPrice(prod), cost: prod.purchasePrice, qty: l.qty,
          };
        });
        const subtotalGross = cart.reduce((sum, l) => {
          const prod = products.find((p) => p.id === l.productId)!;
          return sum + prod.price * l.qty;
        }, 0);
        const subtotalNet = items.reduce((sum, it) => sum + it.price * it.qty, 0);
        const discount = subtotalGross - subtotalNet;

        const coupon = coupons.find((c) => c.active && c.code === couponCode);
        const couponDiscount = coupon ? Math.round((subtotalNet * coupon.percent) / 100) : 0;
        const afterCoupon = subtotalNet - couponDiscount;

        const cust = get().customers.find((c) => c.id === get().currentCustomerId);
        const memberPct = cust && !cust.hasOrdered ? cust.discountPercent : 0;
        const memberDiscount = memberPct ? Math.round((afterCoupon * memberPct) / 100) : 0;
        const afterMember = afterCoupon - memberDiscount;

        const shippingCost =
          settings.freeShippingOver > 0 && afterMember >= settings.freeShippingOver
            ? 0 : settings.shippingFee;
        const codFee = method.type === 'cod' ? settings.codFee : 0;
        const onlineDiscount =
          method.type === 'online'
            ? Math.round((afterMember * settings.onlineDiscountPercent) / 100)
            : 0;
        const total = Math.max(0, afterMember + shippingCost + codFee - onlineDiscount);

        const order: Order = {
          id: uid('order'),
          number: 'ZX-' + Math.floor(100000 + Math.random() * 900000),
          items, subtotal: subtotalGross, discount,
          couponCode: coupon?.code ?? '', couponDiscount,
          shipping: shippingCost, codFee, onlineDiscount, total,
          paymentMethodId, status: 'pending', trackingId: '',
          shippingDetails: shipping, createdAt: Date.now(),
          paymentStatus: method.type === 'online' ? 'awaiting' : 'unpaid',
          paymentProofFileId,
          customerId: cust?.id,
          memberDiscount,
        };

        // reduce stock
        const stockPatch = get().products.map((p) => {
          const line = cart.find((l) => l.productId === p.id);
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
        });

        set((s) => ({
          orders: [order, ...s.orders],
          products: stockPatch,
          cart: [], couponCode: null, cartOpen: false,
          customers: cust ? s.customers.map((c) => (c.id === cust.id ? { ...c, hasOrdered: true } : c)) : s.customers,
        }));
        return order;
      },

      updateOrderStatus: (id, status) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id
              ? { ...o, status, deliveredAt: status === 'delivered' && !o.deliveredAt ? Date.now() : o.deliveredAt }
              : o,
          ),
        })),
      cancelOrderByClient: (id, refund) => {
        const o = get().orders.find((x) => x.id === id);
        if (!o) return false;
        const within1h = Date.now() - o.createdAt <= 3600_000;
        if (!within1h || (o.status !== 'pending' && o.status !== 'confirmed')) return false;
        set((s) => ({
          orders: s.orders.map((x) =>
            x.id === id
              ? { ...x, status: 'cancelled', refund: refund ? { ...refund, status: 'requested', createdAt: Date.now() } : x.refund }
              : x,
          ),
        }));
        return true;
      },
      markRefunded: (id, proofFileId) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id && o.refund ? { ...o, refund: { ...o.refund, status: 'done', proofFileId } } : o,
          ),
        })),
      requestReturn: (id) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, returnRequested: true } : o)) })),
      confirmPayment: (id) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, paymentStatus: 'confirmed' } : o)) })),
      submitFeedback: (id, rating, comment) =>
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id ? { ...o, feedback: { rating, comment, createdAt: Date.now() } } : o,
          ),
        })),
      setTracking: (id, trackingId) =>
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, trackingId } : o)) })),

      addPurchase: (p) =>
        set((s) => ({
          purchases: [{ ...p, id: uid('pur'), createdAt: Date.now() }, ...s.purchases],
          products: s.products.map((pr) =>
            pr.id === p.productId ? { ...pr, stock: pr.stock + p.qty } : pr,
          ),
        })),
      deletePurchase: (id) =>
        set((s) => {
          const rec = s.purchases.find((p) => p.id === id);
          return {
            purchases: s.purchases.filter((p) => p.id !== id),
            products: rec
              ? s.products.map((pr) =>
                  pr.id === rec.productId ? { ...pr, stock: Math.max(0, pr.stock - rec.qty) } : pr,
                )
              : s.products,
          };
        }),

      addPartner: (p) => set((s) => ({ partners: [...s.partners, { ...p, id: uid('ptr') }] })),
      updatePartner: (id, patch) =>
        set((s) => ({ partners: s.partners.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deletePartner: (id) => set((s) => ({ partners: s.partners.filter((p) => p.id !== id) })),

      addExpense: (e) => set((s) => ({ expenses: [{ ...e, id: uid('exp') }, ...s.expenses] })),
      deleteExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) })),

      addMessage: (m) =>
        set((s) => ({ messages: [{ ...m, id: uid('msg'), createdAt: Date.now() }, ...s.messages] })),
      deleteMessage: (id) => set((s) => ({ messages: s.messages.filter((m) => m.id !== id) })),

      addShortcut: (sc) => set((s) => ({ homeShortcuts: [...s.homeShortcuts, { ...sc, id: uid('sc') }] })),
      updateShortcut: (id, patch) =>
        set((s) => ({ homeShortcuts: s.homeShortcuts.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      deleteShortcut: (id) => set((s) => ({ homeShortcuts: s.homeShortcuts.filter((x) => x.id !== id) })),
      moveShortcut: (id, dir) =>
        set((s) => {
          const i = s.homeShortcuts.findIndex((x) => x.id === id);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= s.homeShortcuts.length) return {};
          const arr = [...s.homeShortcuts];
          [arr[i], arr[j]] = [arr[j], arr[i]];
          return { homeShortcuts: arr };
        }),

      addFaq: (f) => set((s) => ({ faqs: [...s.faqs, { ...f, id: uid('faq') }] })),
      updateFaq: (id, patch) => set((s) => ({ faqs: s.faqs.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      deleteFaq: (id) => set((s) => ({ faqs: s.faqs.filter((x) => x.id !== id) })),
      updatePolicies: (patch) => set((s) => ({ policies: { ...s.policies, ...patch } })),
      addReview: (r) =>
        set((s) => {
          const review: Review = { ...r, id: uid('rev'), createdAt: Date.now() };
          const all = [review, ...s.productReviews];
          const forP = all.filter((x) => x.productId === r.productId);
          const avg = forP.reduce((a, b) => a + b.rating, 0) / forP.length;
          return {
            productReviews: all,
            products: s.products.map((p) =>
              p.id === r.productId ? { ...p, rating: Math.round(avg * 10) / 10, reviews: forP.length } : p,
            ),
          };
        }),
      pushRecent: (id) => set((s) => ({ recentlyViewed: [id, ...s.recentlyViewed.filter((x) => x !== id)].slice(0, 10) })),
      openQuickView: (id) => set({ quickViewId: id }),
      closeQuickView: () => set({ quickViewId: null }),

      signupCustomer: ({ name, email, password, phone }) => {
        const em = email.trim().toLowerCase();
        if (!name.trim() || !em || !password) return { ok: false, error: 'Please fill in all fields.' };
        if (get().customers.some((c) => c.email === em)) return { ok: false, error: 'An account with this email already exists — please log in.' };
        const c: Customer = { id: uid('cust'), name: name.trim(), email: em, password, phone: phone?.trim(), hasOrdered: false, discountPercent: get().settings.firstOrderDiscountPercent, createdAt: Date.now() };
        set((s) => ({ customers: [c, ...s.customers], currentCustomerId: c.id }));
        return { ok: true };
      },
      loginCustomer: (email, password) => {
        const em = email.trim().toLowerCase();
        const c = get().customers.find((x) => x.email === em);
        if (!c || c.password !== password) return { ok: false, error: 'Invalid email or password.' };
        set({ currentCustomerId: c.id });
        return { ok: true };
      },
      logoutCustomer: () => set({ currentCustomerId: null }),

      trackVisit: () =>
        set((s) => {
          const k = todayKey();
          const d = s.metrics[k] ?? { visits: 0, views: 0 };
          return { metrics: { ...s.metrics, [k]: { ...d, visits: d.visits + 1 } } };
        }),
      trackProductView: (productId) =>
        set((s) => {
          const k = todayKey();
          const d = s.metrics[k] ?? { visits: 0, views: 0 };
          return {
            metrics: { ...s.metrics, [k]: { ...d, views: d.views + 1 } },
            productViews: { ...s.productViews, [productId]: (s.productViews[productId] ?? 0) + 1 },
          };
        }),

      openCart: () => set({ cartOpen: true }),
      closeCart: () => set({ cartOpen: false }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      resetAll: () => set({ ...initialData() }),
      loadDemoData: () =>
        set(() => {
          const d = buildDemo();
          return {
            products: d.products, orders: d.orders, purchases: d.purchases,
            partners: d.partners, expenses: d.expenses, metrics: d.metrics,
            productViews: d.productViews, productReviews: d.reviews,
          };
        }),
    }),
    {
      name: 'zelox-state',
      version: 7,
      // Preserve the user's data; fill in any newly added slices with defaults.
      migrate: (persisted: any) => {
        const p = persisted ?? {};
        return {
          ...initialData(),
          ...p,
          settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
          brand: { ...DEFAULT_BRAND, ...(p.brand ?? {}), name: (!p.brand?.name || p.brand.name === 'Your Brand') ? 'Alva Electronics' : p.brand.name },
          faqs: p.faqs ?? DEFAULT_FAQS,
          policies: { ...DEFAULT_POLICIES, ...(p.policies ?? {}) },
          productReviews: p.productReviews ?? [],
          recentlyViewed: p.recentlyViewed ?? [],
          quickViewId: null,
          customers: p.customers ?? [],
          currentCustomerId: p.currentCustomerId ?? null,
          homeShortcuts: p.homeShortcuts ?? DEFAULT_SHORTCUTS,
        };
      },
      partialize: (s) => ({
        settings: s.settings, brand: s.brand, categories: s.categories,
        products: s.products, banners: s.banners, coupons: s.coupons,
        cart: s.cart, couponCode: s.couponCode, wishlist: s.wishlist,
        orders: s.orders, purchases: s.purchases, partners: s.partners,
        expenses: s.expenses, messages: s.messages, homeShortcuts: s.homeShortcuts,
        faqs: s.faqs, policies: s.policies, productReviews: s.productReviews, recentlyViewed: s.recentlyViewed,
        customers: s.customers, currentCustomerId: s.currentCustomerId,
        metrics: s.metrics, productViews: s.productViews, theme: s.theme,
      }),
    },
  ),
);

export function computeSummary(products: Product[], cart: CartLine[], settings: StoreSettings) {
  const lines = cart
    .map((l) => {
      const product = products.find((p) => p.id === l.productId);
      return product ? { product, qty: l.qty } : null;
    })
    .filter((x): x is { product: Product; qty: number } => x !== null);

  const subtotalGross = lines.reduce((s, { product, qty }) => s + product.price * qty, 0);
  const subtotalNet = lines.reduce((s, { product, qty }) => s + finalPrice(product) * qty, 0);
  const discount = subtotalGross - subtotalNet;
  const free = settings.freeShippingOver > 0 && subtotalNet >= settings.freeShippingOver;
  const shipping = lines.length === 0 || free ? 0 : settings.shippingFee;
  const total = subtotalNet + shipping;
  const count = lines.reduce((s, { qty }) => s + qty, 0);

  return { lines, subtotalGross, subtotalNet, discount, shipping, total, count, free };
}

/** Active coupon record for the currently applied code (or null). */
export function useCurrentCustomer() {
  return useStore((s) => s.customers.find((c) => c.id === s.currentCustomerId) ?? null);
}
export function useMemberDiscount() {
  return useStore((s) => {
    const c = s.customers.find((x) => x.id === s.currentCustomerId);
    return c && !c.hasOrdered ? c.discountPercent : 0;
  });
}

export function useActiveCoupon() {
  return useStore((s) => s.coupons.find((c) => c.active && c.code === s.couponCode) ?? null);
}
