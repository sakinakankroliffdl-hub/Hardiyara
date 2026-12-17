# Hadiyara — Luxury Gifts, Handbags & Fashion Accessories Storefront

Transform the e-commerce storefront, checkout flow, and administration console into **Hadiyara** (*"Spread love with gifts"*), featuring a refined `#c7765e` terracotta, `#ecc8ae` warm peach blush, black, and white visual identity set in **Atlante Display**, centered on gift-ready handbags, fashion accessories, and curated gift sets.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The choices below reflect your prompt specifications and clarifying selection (*Handbags and Fashion Accessories as Gifts*), along with recommended defaults for the two skipped questions so we can proceed smoothly once approved.

- **Confirmed Store Scope**: **Hadiyara** focuses on **Handbags and Fashion Accessories as Gifts** — combining signature leather handbags with curated gift-ready sets (such as handbag + silk scarf boxes, leather cardholder & charm gift duos) and complimentary gifting touches.
- **Clarified Color Token (`3ecc8ae` → `#ecc8ae`)**: Because `3` is Shift+`#` on standard keyboards and pairs harmonically with `#c7765e` terracotta, black, and white, we will use **Warm Peach Blush (`#ecc8ae`)** as the structural secondary surface color. *(If you preferred `#3cc8ae` mint teal instead, please let us know in your review feedback.)*
- **Font Strategy (`Atlante Display`)**: Because **Atlante Display** is a commercial TypeTogether typeface (hosted on Adobe Fonts / Typekit or self-hosted `.woff2`, rather than Google Fonts), we will configure `'Atlante Display'` first in the display font stack alongside high-contrast editorial serif fallbacks (`Bodoni Moda` and `Cormorant Garamond`) and allow admins to paste an Adobe Fonts / Typekit stylesheet link directly in Storefront Settings if you activate a license.
- **Catalog Reset vs. Order Preservation**: Existing customer orders in Firestore will be preserved, while the storefront catalog, categories, coupons, and editorial banners will be updated to **Hadiyara** gift collections with a one-click catalog sync in the admin console.

---

### 1. Overview & Core Concept

- **What It Does**: Provides an end-to-end luxury gifting storefront where shoppers browse gift-ready handbags, leather accessories, and curated gift boxes; switch between colour variations with live per-shade photography; add complimentary luxury wrapping, ribbon shades, and custom gift notes; pay via Cash on Delivery or server-verified Razorpay; and track orders in their client account.
- **Target Audience**: Gift buyers and luxury fashion shoppers seeking thoughtful, ready-to-present handbags, small leather goods, silk accessories, and curated celebration boxes for birthdays, anniversaries, weddings, and festive milestones.
- **Key Value**: Elevates standard handbag shopping into a cohesive gifting experience — combining dynamic multi-shade product galleries with tactile gift-box presentation and real-time Firebase inventory and order management.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Discovery & Editorial Browsing**: Shoppers arrive at the Hadiyara homepage featuring the *"Spread love with gifts"* hero campaign, shopping & gifting guarantees, circular gift category showcase, *Bestselling Gifts*, a full-width *Gifting Atelier* editorial banner, *New Arrivals*, verified client stories, and our gifting philosophy.
  2. **Filtering & Shade Selection**: In the Shop catalogue, users filter by category (*Gift Boxes, Tote Bags, Shoulder Bags, Handbags, Clutches, Fashion Accessories*), colour swatch, occasion tag, or price range, and sort by popularity, newest, or price.
  3. **Product Details & Gift Personalization**: Selecting a colour variation dynamically swaps the main image, thumbnail gallery, shade label, price, and live stock count. Buyers can toggle complimentary signature gift wrapping, choose a ribbon shade, and include a personalized gift message before adding to bag or buying immediately.
  4. **Bag, Checkout & Order Receipt**: The slide-over bag and cart page display each item's chosen colour and gifting note, apply promotional gift codes (such as `HADIYARA10` and `SPREADLOVE`), calculate complimentary express shipping thresholds, and complete checkout atomically via Cash on Delivery or Razorpay.
  5. **Admin Management**: Administrators manage products, per-colour images and stock, gift categories, order fulfillment statuses, coupons, customers, and storefront campaign banners from the dedicated admin dashboard.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: High-contrast modern luxury gifting editorial — airy crisp white canvas, warm blush peach framing, deep black typographic anchors, and terracotta focal CTAs.
  - *Color Palette & Mood*:
    - `--background` (`#FFFFFF`): Dominant 60% clean white canvas and spacious product cards.
    - `--surface` (`#ECC8AE` / soft tinted `#FBF4EE`): 30% structural surfaces, category backdrops, gift summary panels, and editorial bands.
    - `--foreground` (`#0A0A0A`): Crisp black headlines, primary borders, top announcement bar, and dark editorial footer.
    - `--accent` (`#C7765E`): 10% high-intent terracotta accent for primary buttons, active filters, promotional highlights, and interactive controls.
  - *Typography & Hierarchy*:
    - Display & Headings: `'Atlante Display', 'atlante-variable', 'Bodoni Moda', 'Cormorant Garamond', Georgia, serif` with `text-wrap: balance`.
    - Body & Controls: `'Plus Jakarta Sans', system-ui, sans-serif` (15–16px prose, 12–13px clean metadata).
    - Tabular Figures: `'JetBrains Mono'` (`tabular-nums`) for prices, stock counts, and order numbers.

- **Interactive Feedback & Motion**: Smooth 150–200ms hover elevations on product cards, instant colour-swatch image transitions, slide-over bag drawer feedback, inline validation alerts, and accessible loading/empty states across shop, checkout, account, and admin views.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Per-Order & Per-Item Gift Personalization Stored in Firestore**
  - *Chosen Approach*: Support optional gift wrapping, ribbon shade choice, and a gift message note directly in the cart and checkout state, persisted into each order document in Firestore and displayed on the client receipt and admin order inspector.
  - *Why*: Makes *"Spread love with gifts"* tangible throughout the purchase lifecycle rather than purely cosmetic copy.
  - *Alternatives Considered*: A plain static checkout note field — passed over because luxury gifting benefits from structured ribbon/wrap choices visible in fulfillment.

- **Decision 2: Color Token Interpretation (`#ecc8ae`) & Contrast Governance**
  - *Chosen Approach*: Pair `#FFFFFF` canvas and `#0A0A0A` black ink with `#ECC8AE` blush peach surfaces and `#C7765E` terracotta accents, ensuring dark black text (`#0A0A0A`) on `#ECC8AE` and crisp white text (`#FFFFFF`) on `#0A0A0A` or darkened terracotta (`#A85A44` where small text requires WCAG AA contrast).
  - *Why*: Preserves high legibility while faithfully expressing the brand's four-color identity.

- **Decision 3: Commercial Font Loading for Atlante Display**
  - *Chosen Approach*: Prioritize `'Atlante Display'` in the global font stack, add a Storefront Settings field for an optional Typekit / custom webfont stylesheet URL, and load `Bodoni Moda` as a visually aligned high-contrast serif fallback so typography looks editorial immediately without broken font requests.
  - *Why*: Prevents missing-glyph fallbacks in environments without a live Typekit ID while seamlessly activating Atlante Display whenever licensed.

---

### 4. Technical Architecture & Data Strategy

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Hadiyara Web Application                          │
├───────────────────────────────────┬───────────────────────────────────────┤
│          Storefront Views         │           Admin Console               │
│  Home · Shop · Product Detail     │  Overview · Products & Shades         │
│  Cart · Checkout · Order Receipt  │  Categories · Orders · Coupons        │
│  Account · About · Contact        │  Customers · Banner & Font Settings   │
└─────────────────┬─────────────────┴──────────────────┬────────────────────┘
                  │                                    │
                  ▼                                    ▼
┌───────────────────────────────────┐  ┌────────────────────────────────────┐
│     Client State & Contexts       │  │     Express Backend (/api/*)       │
│  AuthContext (Google Sign-In)     │  │  GET  /api/payments/config         │
│  StoreContext (Catalog, Cart,     │  │  POST /api/payments/razorpay/order │
│  Coupons, Gift Wrapping State)    │  │  POST /api/payments/razorpay/verify│
└─────────────────┬─────────────────┘  └──────────────────┬─────────────────┘
                  │                                       │
                  ▼                                       ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                   Firebase (Firestore, Auth, Storage)                     │
│  Collections: products · categories · carts · orders · users · coupons    │
│               settings · admins · newsletter · contactMessages            │
│  Security:    Hardened Firestore Rules + Atomic Stock Transactions        │
└───────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Products & Colour Variations**: Each product carries base details, occasion tags (e.g., *Birthday, Anniversary, Festive, Everyday Luxury*), and a structured `variations` array where every colour has its own `variationId`, `colorName`, `colorCode`, `images[]`, `stock`, and optional shade price.
  - **Cart & Order Extensions**: `Cart` and `Order` schemas include optional `isGiftWrapped` (boolean), `ribbonColor` (string), and `giftMessage` (string, bounded length) validated identically in TypeScript, `firebase-blueprint.json`, and `firestore.rules`.
  - **Storefront Settings**: Extended with `brandTagline` (*"Spread love with gifts"*) and optional `customFontUrl` so all branding, banners, and typography remain admin-editable.
- **Interactive Component & State Mapping**:
  - **Product Cards & Quick View**: Clicking a shade swatch immediately switches the displayed image, price, and stock availability; clicking the bag action writes the selected variation to cart and opens the slide-over bag drawer.
  - **Checkout Transaction Flow**: Validates recipient details, gift note fields, and payment choice (`COD` or `RAZORPAY`), verifies Razorpay signatures on the server when paid online, atomically decrements variation stock in Firestore, creates the order document, clears the cart, and routes to the itemized receipt.
  - **Catalog Migration**: Generates bespoke Hadiyara gift-boxed handbag and accessory imagery, updates seed definitions, deploys updated Firestore security rules, and synchronizes live Firestore catalog documents cleanly.
