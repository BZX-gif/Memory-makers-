# MEMORY MAKERS

**WEAR YOUR MEMORIES.** A premium, responsive streetwear storefront built with Next.js 16, TypeScript and Tailwind CSS — a headless tee shop that browses and sells tees — orders are placed on WhatsApp like the previous store, with hosted card checkout (Shopify/Stripe) as the secondary path. Everything customer-facing runs with **no backend of its own**: the cart lives in the browser's localStorage, product data lives in one swappable file, and buying happens **on WhatsApp** — clicking checkout prepares the itemised order message and hands the customer to `wa.me`, exactly like the previous store. A hosted card checkout (Shopify/Stripe) stays one click away as the secondary *Pay online* option.

> **Launch status:** Phase 2 is production-buildable. Every tee sells at the catalogue price (₹600, MRP ₹1,200) with free shipping. The catalogue holds 13 garment designs from 14 supplied photos; the 15th image is the supplied logo. Official names, fabric copy, size chart, and real reviews still need owner confirmation — they are marked `[YOUR …]` in the code. Stock counts are manual catalogue values (or live Shopify inventory when Shopify is configured), not a live warehouse feed.

Photo provenance: **[photo-by-photo migration report](docs/PRODUCT_MIGRATION.md)** · **[original-image checksums](docs/original-image-checksums.sha256)**.

---

## What is built

### Storefront
- **Approved homepage** (unchanged design): announcement bar → sticky nav with live bag count → hero tee with 3D tilt toward the cursor and polaroid parallax → marquee → film section → shop section of real product cards (dashed stitched border, drawn SVG tee until photos arrive, float animation, Quick-add pill, link to the product page) → Memory Tag story panel with the tag note → small FAQ → closing CTA → footer with email signup.
- **`/tees` shop grid** with category chips, filters (colour, size, price band) and sorting (newest, price low→high, high→low); filtered views are `noindex`.
- **`/tees/[slug]` product page**: gallery with zoom on hover/tap, colour swatches that recolour the SVG tee and swap the gallery, sizes S–XXL (sold-out sizes disabled), size-guide drawer, quantity stepper, big vermilion *Add to bag*, trust row, details accordions (Fabric and fit / Shipping and returns / Care), static reviews block, FAQ accordion, *You may also like* row of 3, sticky mobile add-to-bag bar, and `Product` JSON-LD.
- **Cart**: slide-over drawer from the right (image/name/size/colour/qty/remove, free-shipping progress `[YOUR THRESHOLD]`, subtotal, note field), full `/cart` page, localStorage persistence, and the empty state *"nothing here yet. what will you remember?"*.
- **WhatsApp buy flow (primary, restored from the previous store)**: *Checkout on WhatsApp* (drawer, cart page) and *Buy on WhatsApp* (product page) → `/checkout/` delivery form → submit opens `wa.me` with the itemised message (`MM-XXXXXX` reference, customer, line items, note, totals from the shared pricing module) and lands on the `/order/[reference]` handoff page with *Open WhatsApp*, *Copy message*, and *Clear bag & return to shop*. Drafts stay browser-local (localStorage/sessionStorage); the bag is only cleared when the customer chooses to.
- **Pages**: About, Shipping and Returns, Size Guide, Contact (client-side form → `POST /api/contact/`), Privacy and Terms templates, FAQ, Journal (editorial posts), and a custom 404 styled as a lost polaroid (*"this memory is missing"*).

### Commerce
- **WhatsApp (primary buy channel)**: the checkout form at `/checkout/` validates name/mobile/address/PIN, builds the order message with `buildWhatsAppMessage()` (every figure from `calculateOrderTotals()`), saves an `OrderDraft` locally, opens `https://wa.me/<number>?text=…`, and routes to the handoff page. The business number lives in `src/config/store.ts`; if it is unset the form shows an owner-setup notice and nothing is sent.
- **Option A (secondary) — Shopify Storefront API**: `src/app/api/checkout/route.ts` creates a Shopify cart with line items, sizes, colours and the bag note, then redirects to Shopify's hosted checkout. Variant resolution by handle + size + colour in `src/lib/shopify.ts`.
- **Option B (secondary) — Stripe Checkout**: used automatically when Shopify env is absent. Reachable from *Pay online instead* on the cart and checkout surfaces. INR amounts in paise, shipping options from `FREE_SHIPPING_THRESHOLD`, optional automatic tax, `metadata[note]`, success → `/cart/complete/`, cancel → `/cart/`, countries IN.
- **Single source of product data**: `src/lib/products.ts` — `getCatalogue()` is the only entry point; swap the body (local JSON → Shopify products fetch → any CMS) without touching a single component. `.env.example` ships with placeholders only, never real keys.
- One shared pricing module (`src/lib/pricing.ts`) drives every money figure: catalogue `price`/`compareAtPrice`, `calculateOrderTotals` → subtotal, shipping, total, free-shipping progress, savings.

### Experience (no backend)
- Lenis smooth scroll, letter-by-letter headline reveal, magnetic buttons, desktop custom cursor, film grain, once-per-session 3-2-1 film preloader (< 2.5 s), hero tee 3D tilt + polaroid parallax depths, product cards lift/tilt on hover, opt-in sound toggle (muted by default) — all respecting `prefers-reduced-motion`.
- **No heavy 3D**: React Three Fiber and garment scans are deliberately out of scope. A 3D viewer can be added later behind the product gallery without changing the commerce code.

### SEO, analytics, sharing
- Unique title/description per page via `src/lib/seo.ts`; Open Graph/Twitter cards; product OG images; `sitemap.xml` (all routes + products + posts, `CONTENT_UPDATED` stamp) and `robots.txt` (disallows `/cart`, `/api/`); permanent redirects for legacy `/shop`, `/product/*`, `/checkout/*`, `/collections/*` paths.
- Structured data: `Organization`, `WebSite`, `Product` + `Offer` (name, price, currency, availability, image, shipping), `ItemList`, `BreadcrumbList`, `FAQPage`, `Article`.
- **Consent-gated analytics**: brand-styled cookie banner (`src/components/analytics/CookieConsent.tsx`) stores `memory-makers:cookie-consent:v1`; `Analytics.tsx` injects GA4 (`NEXT_PUBLIC_GA4_ID`) and Meta Pixel (`NEXT_PUBLIC_META_PIXEL_ID`) only after opt-in and only when the env vars exist.

### Quality
- Lighthouse targets: mobile Perf 90+ / A11y 95+ / SEO 95+; initial JS budget < 150 KB gzipped; `next/image` lazy everywhere; CLS < 0.05.
- WCAG AA contrast, visible focus rings, full keyboard navigation (drawer/dialog traps and restores focus), alt text on every product image, `prefers-reduced-motion` honored on all animation.
- Browsers: Chrome, Safari (iOS 16+), Firefox, Edge; responsive 360–1920 px.
- Tests: `npm test` — 117 unit/render tests across pricing, cart reducer + persistence, catalogue filtering, contact validation, SEO schemas, and cart surface rendering.

---

## Technology

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS + two design worlds: `globals.css` atelier (paper `#f4f1e9`, ink, Archivo) and `memory-home.css` (ink bg, vermilion `#FF5A36`, lime `#D9F24A`)
- Framer Motion, Lenis, Lucide React
- Shopify Storefront API / Stripe Checkout (hosted)
- Vitest

---

## Run locally

Requirements: **Node.js 22.12+** and npm.

```bash
npm install
cp .env.example .env.local   # optional; store browses with no env at all
npm run dev                  # http://localhost:3000
```

```bash
npm run typecheck   # strict tsc --noEmit
npm test            # vitest run (117 tests)
npm run build       # production build (38 routes)
npm start           # serve the build on 0.0.0.0:3000
```

---

## Environment variables

All values are optional — with none configured the site browses, filters, and fills a cart, while checkout returns `503 checkout-not-configured`, the contact form returns `503 contact-not-configured`, and analytics simply never loads. Copy `.env.example` → `.env.local` (dev) or set them in Vercel (production).

| Variable | Used for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph |
| `SHOPIFY_STORE_DOMAIN` | Option A checkout (`your-store.myshopify.com`) |
| `SHOPIFY_STOREFRONT_TOKEN` | Option A Storefront API token |
| `SHOPIFY_API_VERSION` | Defaults to `2025-07` |
| `STRIPE_SECRET_KEY` | Option B checkout (server-only) |
| `STRIPE_AUTOMATIC_TAX` | Optional Stripe automatic tax |
| `STRIPE_SHIPPING_RATE_IDS` | Optional comma-separated shipping-rate IDs |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form → email to the client |
| `NEXT_PUBLIC_EMAIL_SIGNUP_URL` | Footer newsletter POST endpoint (no-cors) |
| `NEXT_PUBLIC_GA4_ID` | GA4, consent-gated |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel, consent-gated |

Never prefix a secret with `NEXT_PUBLIC_`. `.env.example` contains no real keys.

---

## Commerce setup

### Option A — Shopify Storefront API (preferred)

1. Create a Shopify store; add products whose **handles match the slugs** in `src/lib/products.ts` (e.g. `kakashi-yellow-tee`) and create variants for each size (S–XXL) and colour, with price ₹600 (compare-at ₹1,200).
2. In Shopify admin → **Settings → Apps and sales channels → Develop apps**, create a custom app and grant the **Storefront API** scopes (`unauthenticated_read_product_listings`, `unauthenticated_read_product_inventory`, `unauthenticated_read_checkouts`).
3. Copy the Storefront API token into `SHOPIFY_STOREFRONT_TOKEN` and your domain (`xxxx.myshopify.com`) into `SHOPIFY_STORE_DOMAIN`.
4. Configure the Shopify checkout: currency INR, shipping rates, tax, order confirmation emails, and the return/cancel URL — customers land back on `/cart/complete/` or `/cart/`.
5. Test with Shopify's **test gateway / Bogus** before going live. The cart note arrives as the order's note attribute.

Product *display* data (names, copy, images, SEO) stays in `src/lib/products.ts`; Shopify only supplies variant pricing, inventory, and the checkout. To make Shopify the catalogue too, replace the body of `getCatalogue()` in that one file.

### Option B — Stripe Checkout (fallback)

Used automatically when the Shopify variables are absent.

1. Create a Stripe account; enable **India** as a supported business location (prices are INR).
2. Copy the **secret key** (`sk_test_…` for testing) into `STRIPE_SECRET_KEY`.
3. Set `FREE_SHIPPING_THRESHOLD` in `src/lib/pricing.ts` to match your Stripe shipping options (leave `null` for free shipping on every order, the current policy).
4. Optional: set `STRIPE_AUTOMATIC_TAX=` and/or `STRIPE_SHIPPING_RATE_IDS=`.
5. Create products/prices in Stripe (or let checkout create them from the cart lines — the API route creates a Checkout Session line item per cart line with `product_data` metadata: slug, size, colour).
6. Test a full card payment in test mode; success URL → `/cart/complete/`, cancel URL → `/cart/`.

### Swapping product data

`src/lib/products.ts` is the single seam: `getCatalogue()`, `getProductBySlug()`, `filterProducts()` and the size/stock helpers are the only APIs components use. Replace the local array with a Shopify/Headless CMS fetch (async is already handled) and nothing else changes.

---

## Client asset & content list (placeholders to replace)

Search the repo for `[YOUR` / `[REPLACE` to find every marker. Summary:

| Placeholder | Where | What to supply |
| --- | --- | --- |
| `[YOUR TAG DETAILS]` | homepage tag note, FAQ, About, TeeDetail | One sentence on what the Memory Tag label physically is |
| `[YOUR SIZE CHART]` | size-guide drawer + page | Real measurement table (cm) for S–XXL |
| `[YOUR DAYS]` | trust row, Shipping page, FAQ | Dispatch days, e.g. "3–5 days" |
| `[YOUR SHIPPING TIME]` | TeeDetail accordion, FAQ | Delivery estimate |
| `[YOUR RETURN WINDOW]`, `[YOUR RETURN POLICY]`, `[YOUR RETURN SHIPPING POLICY]` | Shipping, TeeDetail, FAQ | Returns policy |
| `[YOUR FABRIC]`, `[YOUR CARE]` | TeeDetail accordion | Fabric composition + wash care |
| `[YOUR THRESHOLD]` | cart free-shipping bar | Rupee threshold (or keep free-always and remove) |
| `[YOUR COMPANY NAME]`, `[YOUR REGISTERED ADDRESS]`, `[YOUR JURISDICTION]`, `[YOUR DATE]` | Terms, Privacy | Legal entity details |
| `[YOUR EMAIL]`, `[YOUR INSTAGRAM]` | Contact/Footer | Public contact email + handle |
| `[YOUR EMAIL PROVIDER]` | footer signup consent line | e.g. "Mailchimp" |
| `[YOUR DROP DATES]`, `[YOUR STORY]` | About / journal | Editorial copy |
| `[REPLACE WITH REAL REVIEWS]` | product page reviews block | Real customer reviews (never auto-generated) |

Also owned by the client: official product names (catalogue still carries internal `Sample NN —` editing labels, stripped from display), final photography (cards currently draw the SVG tee), logo artwork (live text wordmark today), and the `NEXT_PUBLIC_SITE_URL`.

---

## SEO & analytics details

- One metadata factory (`src/lib/seo.ts`) — canonical paths always end with the trailing slash the router uses; filtered `/tees/?…` views are `noindex`.
- Sitemap: `src/app/sitemap.ts` (home, tees, every product, journal + posts, about, faq, size-guide, shipping, contact, privacy, terms) with `CONTENT_UPDATED` stamps.
- Robots: `src/app/robots.ts` — disallow `/cart` and `/api/`.
- OG image per product via the metadata factory; share cards regenerate from `scripts/generate-brand-assets.sh`.
- Analytics never loads before the cookie banner is accepted; declining stores the choice and loads nothing.

---

## Free deployment on Vercel

1. Push the branch to GitHub.
2. Vercel → **Add New → Project** → import the repository (auto-detected Next.js).
3. Build command `npm run build`, output defaults.
4. Set environment variables (table above) per environment; redeploy after changing any.
5. Deploy, then run the launch checklist below on the live URL.

---

## Launch checklist

**Domain & SSL**
- [ ] Attach the custom domain in Vercel (SSL is provisioned automatically).
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final `https://` domain and redeploy.
- [ ] Verify `https://<domain>/sitemap.xml`, `/robots.txt`, and a product OG card.
- [ ] Old URLs redirect (301): `/shop`, `/product/*`, `/checkout`, `/collections/*`.

**WhatsApp buy flow (primary)**
- [ ] `src/config/store.ts` holds the real WhatsApp Business number (digits only, country code first).
- [ ] Full path on a real phone: add → drawer → *Checkout on WhatsApp* → fill form → WhatsApp opens with the correct message → press Send → team receives it.
- [ ] Message shows the right items, sizes, colours, quantities, note, and totals (compare against the cart screen).
- [ ] `/order/[reference]` handoff loads in the same browser; *Open WhatsApp* and *Copy message* both work; bag clears only on *Clear bag*.
- [ ] Invalid form fields focus the first error; no message opens on invalid submit.

**Hosted checkout (secondary, test mode first)**
- [ ] Shopify: test checkout with the test payment method; or Stripe: `sk_test_…` card `4242 4242 4242 4242`.
- [ ] *Pay online instead* → hosted pay → `/cart/complete/` clears the bag; cancel returns to `/cart/` with the bag intact.
- [ ] Switch to live keys; place one real low-value order end-to-end.

**Tax & shipping**
- [ ] Currency INR; GST/tax settings in Shopify or `STRIPE_AUTOMATIC_TAX`.
- [ ] Shipping policy matches `[YOUR DAYS]` copy; threshold copy matches `FREE_SHIPPING_THRESHOLD`.
- [ ] Returns window text is legally accurate on Shipping, FAQ, and product accordions.

**Content & legal**
- [ ] Replace every `[YOUR …]` / `[REPLACE …]` placeholder (list above).
- [ ] Privacy + Terms reviewed with the real company name, address, and jurisdiction.
- [ ] Contact form tested: `RESEND_API_KEY` set, sender domain verified, email arrives.
- [ ] Newsletter endpoint tested with a real signup (consent line visible).

**Analytics & consent**
- [ ] GA4 + Meta Pixel IDs set; accept the cookie banner → network shows both beacons.
- [ ] Decline → no analytics requests.
- [ ] GA4 receives a `page_view` from the live domain; Pixel receives `PageView`.

**Quality gate**
- [ ] Lighthouse mobile on live URL: Perf 90+, A11y 95+, SEO 95+.
- [ ] Keyboard pass: tab through nav → product page → size guide → drawer → checkout button; focus never lost.
- [ ] `prefers-reduced-motion` honored (no preloader, no parallax).
- [ ] 360 px and 1920 px spot checks; iOS Safari add-to-bag + drawer scroll.
- [ ] `npm run typecheck` and `npm test` green; `npm run build` clean.

---

## Project structure

```text
public/images/products/real/   # 14 garment photos + supplied logo (checksums in docs/)
src/
  app/
    page.tsx                   # approved homepage
    layout.tsx                 # metadata, fonts, CookieConsent + Analytics
    tees/page.tsx              # shop grid (server; filters/sort via query)
    tees/[slug]/page.tsx       # product page (SSG, JSON-LD, revalidate=300)
    cart/page.tsx              # full bag
    cart/complete/page.tsx     # hosted-checkout return (clears bag)
    about/ faq/ size-guide/ shipping/ contact/ privacy/ terms/ journal/
    api/checkout/route.ts      # Shopify → Stripe hosted checkout
    api/contact/route.ts       # Resend email to the client
    sitemap.ts  robots.ts  not-found.tsx   # lost-polaroid 404
    memory-home.css            # homepage + tees accent styles
  components/
    home/  layout/  tees/  cart/  product/  contact/  journal/  analytics/
  context/CartContext.tsx      # localStorage cart, note, drawer, add notice
  context/useCheckout.ts       # shared beginCheckout / checkingOut / error
  lib/
    products.ts                # ← single source of catalogue data (swap here)
    pricing.ts                 # every money figure
    cart.ts                    # reducer, persistence, variant rules
    shopify.ts checkout-client.ts  # hosted checkout
    seo.ts  utils.ts  validation.ts  whatsapp.ts
  data/products.ts  data/journal.ts  data/faq.ts
  types/index.ts
```

---

## Verification

```bash
npm run typecheck   # 0 errors
npm test            # 117 passed
npm run build       # 38 routes, all prerendered except API
```

Manual test path: home → Quick-add on a chapter card → drawer opens with item → `/tees` filter + sort → product page (swatch recolour, size, size guide, **Buy on WhatsApp** → `/checkout/` form) → back → cart page edit + note → *Checkout on WhatsApp* → submit opens WhatsApp with the itemised message → `/order/MM-…` handoff → *Clear bag*. Secondary: *Pay online instead* → hosted test payment → `/cart/complete/` → bag empty. Decline cookie banner → no GA/Pixel requests.

---

## Notes on scope

- **No Supabase/Postgres/accounts.** Nothing is stored server-side by this app: cart and consent live in the browser; orders live in Shopify/Stripe.
- **No heavy 3D.** React Three Fiber and garment scans were deliberately skipped; the gallery's SVG/zoom experience leaves a clean seam for a future 3D viewer.
- **Reviews are never synthesised** — the block ships as a labelled placeholder.
- Supplied originals (photos, logo) are preserved byte-identical; see `docs/original-image-checksums.sha256`.
