# Zelox Electronics — Online Store (Next.js)

Earbuds & Smartwatches ke liye complete e-commerce website + admin panel.
Pure front-end (Next.js + Zustand + IndexedDB) — koi server/DB nahi, sab kuch
aapke browser me locally chalta hai. Domain lene se pehle test karne ke liye perfect.

---

## 1. Chalana (2 commands)

```bash
npm install
npm run dev
```

Phir browser me kholo:
- Store (public): http://localhost:3000
- Admin panel:    http://localhost:3000/admin

> Pehli baar demo products + categories khud aa jate hain taake design bhara hua dikhe.
> Inhe Admin → Settings → Danger Zone se kabhi bhi reset/clear kar sakte ho.

---

## 2. Testing ka tariqa (zaroori)

- Sirf **ek** `npm run dev` chalao.
- **Do tabs** kholo: ek `/` (store) aur ek `/admin`.
- Admin me change karke store wali tab **refresh** kar lo — data wahi browser me
  save hota hai (localStorage + IndexedDB), isliye instantly nazar aata hai.

---

## 3. Public website (jo customer dekhega)

- **Home** — Image-2 (SaveMart) style: gradient top bar, logo + nav + Our Store / Call Us,
  search row, **auto-rotate banner carousel**, feature pills, Best Sellers rail,
  "Deals of the Day" (live countdown), Earbuds / Smartwatches sections, New Arrivals.
  Products hamesha **3 per row** (ek line me teen, phir agli line me teen…).
- **Shop** — filters (category, price), sorting, search.
- **Product page** — multiple photos + videos + 3D (.glb) gallery, poori **specifications table**,
  Add to Cart / Buy Now / Wishlist, related products.
- **Cart** — Image-1 (Clothing) style: cream band, tan table header, cocoa buttons,
  coupon box, Order Summary card. "Proceed to Checkout" se aage shipping/email form khulta hai.
- **Checkout** — guest checkout (account zaroori nahi). Basic info: naam, phone (03XXXXXXXXX),
  email, address, city, province. Payment method choose hota hai:
  - **COD** → +Rs {codFee} fixed fee
  - **Online** (JazzCash / Easypaisa / Card / Bank) → automatic **−{onlineDiscountPercent}% discount**
- **Orders** — order history + status + tracking ID (jab admin set kare).
- **Contact** — saare contact details + message form.
- **Footer** — newsletter + brand social icons (jo Brand page me bharo wahi clickable aate hain).
- **Right-click / open-in-new-tab** har product/link par chalta hai (real `<a>` links).

### Coupons (demo)
`SAVE10` (10%), `WELCOME` (15%), `ZELOX20` (20%) — Admin → My Promotion se naye bhi bana sakte ho.

---

## 4. Admin panel (http://localhost:3000/admin)

> Note: admin local testing ke liye khula hai (koi login nahi). Live jane se pehle
> ispe password/login lagana Phase-2 ka kaam hai (neeche dekho).

Sidebar sections:

1. **Dashboard** — sales, visitors, product views, orders, conversion + Top Products table + chart.
2. **Delivery** — To Ship / In Transit / Delivered tabs, tracking ID dalna, shipped/delivered mark karna.
3. **Order** — saare orders, search/filter, customer detail, status update.
4. **Product** — add/edit/delete. Har product me:
   - multiple **photos**, multiple **videos**, ek **.glb 3D model**
   - selling price + **purchase cost** (margin auto), discount, stock, rating, reviews, featured
   - **Specifications editor** ("Load template" button se Earbuds/Smartwatch ke ready fields aa jate hain)
5. **Banners** — homepage hero slides. Image / Video / 3D (.glb) upload, reorder (▲▼), edit, delete.
   Multiple banners → auto rotate. (Standard hero size ≈ 1920×550 px)
6. **My Promotion** — coupons banao/on-off karo + kaunse products homepage par featured hon.
7. **Purchase Manage** — stock purchase record karo (product, qty, unit cost, supplier) →
   stock automatically barh jata hai.
8. **Finance** — poora hisaab:
   - Total Sales, Cost of Goods, Expenses, **Net Profit**
   - Shipping collected / COD fees / online & coupon discounts ka breakdown
   - **Monthly Expenses** add/delete (title, amount, month)
   - **Partners** add karo + profit % do → har partner ka net profit me se hissa auto-calculate
   - har product ki profitability table
9. **Brand** — Zelox Electronics identity: naam, tagline, description, **logo upload**,
   Instagram / Facebook / LinkedIn / YouTube / TikTok / Twitter links (jo bharo wahi site par icon ban ke aate hain).
10. **Shop** — categories add/edit/delete + store overview.
11. **Settings** — currency, shipping fee, free-shipping limit, **COD fee**, **online discount %**,
    payment methods on/off, contact details, homepage fallback hero, aur Danger Zone (reset/clear).

---

## 5. Files kahan save hote hain?

- Text data (products, orders, settings, finance, partners…) → browser **localStorage** (`zelox-state`).
- Uploaded media (photos, videos, .glb, logo) → browser **IndexedDB**.
- Matlab jis browser me kaam karoge data wahi rahega. Doosre browser/incognito me fresh hoga.
  (Live multi-device data Phase-2 me real database se aayega.)

---

## 6. Phase-2 (jab live/professional karna ho)

Ye cheezein real server ke saath aati hain (abhi local front-end me simulate hui hain):
- Real **database** (Postgres/MySQL) + multi-device sync
- **Admin login** + roles
- Live **payment gateways**: JazzCash, Easypaisa, Stripe/Card, bank — actual integration
- Email/SMS confirmation + courier (Leopards/TCS) tracking API
- Optional customer accounts (abhi guest checkout hai, jaisa aapne kaha)

---

## 7. Deploy (free, jab ready ho)

1. Code GitHub par push karo.
2. https://vercel.com par "New Project" → repo import → Deploy.
3. Build command `next build` apne aap detect ho jata hai.
4. Baad me apna domain Vercel me add kar do.

---

## Tech stack
Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Zustand · Three.js / R3F (3D) · lucide-react

Bana ke test karo, koi cheez change/add karwani ho to bata dena. 🚀
