## 2026-12-16: faster pages

- Storefront cache lifetime 60 s → 1 hour (`lib/data.ts` and the `revalidate` of 9 pages). Changes still show at once, because every
  admin edit, payment and review already refreshes the cache; the timer is only a safety net. Pages are rebuilt from the database
  far less often, so more visits are served straight from the cache.

## 2026-12-15 (4): logo everywhere

- `scripts/build-logo.py` builds every logo file from the Fredoka font, matching the header wordmark exactly.
- New browser-tab icon (`app/icon.svg`, `app/favicon.ico`), iPhone icon (`app/apple-icon.png`), link-preview image
  (`app/opengraph-image.png`), and `public/brand/` (logo.svg, logo-light.svg, logo.png, mark.svg, mark.png).
- Emails show the logo at the top (white header); the Razorpay payment window shows the "L." mark.
- Fixed: link previews and search-engine data pointed at `/logo.png`, which did not exist.

## 2026-12-15 (3): starter products

- `scripts/starter-products-data.ts` + `scripts/starter-products.ts` (`npm run db:starter`): your first 6 products with full learning
  content, added as hidden drafts (stock 0, placeholder photo `public/products/coming-soon.png`). Never overwrites a product that exists.
- `tests/starter-products.test.ts` checks every product's data (skills, ages, FAQs, SEO lengths, price below MRP).

## 2026-12-15 (2): refunds from the admin, scheduled jobs, launch checklist

- **Refunds** (order page → Refund panel): refund any amount up to what is left, several partial refunds allowed, a reason is saved,
  and a confirm dialog shows the exact amount. Each refund is saved before Razorpay is called (per-order lock), so two clicks or two
  admins cannot over-refund, and Razorpay itself rejects anything above the payment. A lost response is looked up by receipt and
  never repeated. Webhook events `refund.created/processed/failed` update the status, and refunds made in the Razorpay dashboard
  are recorded too. "Check refund status" pulls the latest from Razorpay. The order list shows a "refunded" badge.
  Files: `lib/refundLogic.ts` (tested rules), `lib/refunds.ts`, `components/admin/RefundForm.tsx`, migration `20261215000000_refunds`.
- Orders with refunds can no longer be deleted (kept for your accounts).
- `vercel.json`: daily cleanup (03:00 IST, also refreshes pending refunds) and a daily email safety net. 5-minute emails: see LAUNCH_CHECKLIST.md.
- `vercel-build`: production deploys run `prisma migrate deploy` before building; preview deploys never migrate.
- `LAUNCH_CHECKLIST.md`: everything to do outside the code.

## 2026-12-15: navbar, loading states, admin rows, review email links

- Navbar (`components/HeaderClient.tsx`): fixed header height (the 72→64px shrink moved the page and made it flicker near the top),
  two scroll thresholds, menu now starts under the header (it was hidden behind it below the announcement bar), `scrollbar-gutter: stable`
  so opening the menu no longer shifts the page sideways.
- Loading: skeletons for shop/listing pages, product page, articles, utility pages and the review form; admin gets the top progress bar,
  a spinner on the clicked sidebar item, and a table-shaped skeleton.
- Admin: whole rows open the item (`components/admin/ClickableRow.tsx`) in orders, products, categories, collections, articles, coupons,
  customers (→ their orders) and the dashboard lists. Buttons/inputs inside rows still work; Ctrl/⌘-click opens a new tab.
- Emails: site URL falls back to Vercel's production domain; in production an email whose links would point to localhost is held in
  the queue (log `notify.site_url_missing`) and sent by the next cron run once `NEXT_PUBLIC_SITE_URL` is set.

## 2026-12-14: P2024 connection-pool timeouts (build + homepage)

- `lib/dbUrl.ts` + `lib/prisma.ts`: pool normalised at startup: `connection_limit` raised to ≥5 (was 1 from the env URL),
  default `pool_timeout=20`, `connect_timeout=15`, `pgbouncer=true` on Supabase's 6543 pooler. `DB_CONNECTION_LIMIT` overrides.
- `lib/data.ts`: cached reads are wrapped in React `cache()`, so Navbar, Footer and the page share one result per render
  instead of each querying on a cold cache.
- `getTaxonomyCounts`: 1 query instead of 13 sequential COUNTs (`inAgeGroupSql` in `lib/taxonomy.ts` mirrors `ageGroupWhere`).
- Favicon moved to `app/favicon.ico` (was at the project root, so `/favicon.ico` returned 404).
- Tests: `tests/db-pool.test.ts`.

# Changes

## Educational-toy storefront (this release)
**Design system**: new teal / sunshine / coral palette with pastel tiles (`theme/theme.config.ts`), self-hosted Fredoka + Nunito (no Google request, no layout shift), rounded cards, new header with mega-menus + autocomplete search, mobile drawer, new footer, 404 page.
**Discovery**: homepage rebuilt (hero, shop by age / skill / category, best sellers, trending (last 30 days of real orders), Pinterest-style masonry board, curated collections, gifts by age & budget, learning hub, real reviews only). New pages: `/age/[slug]`, `/skills/[slug]`, `/collections`, `/collections/[slug]`, `/learn`, `/learn/[slug]`, `/wishlist`.
**Search & filters**: multi-word search across name/brand/description/materials/category/skill, "toys for 3 year old" age parsing, autocomplete (`/api/search/suggest`), filters for category / age / skill / price / rating / stock, 6 sort orders, mobile filter drawer, crawlable pagination.
**Product pages**: age badge, skill chips, benefits, step-by-step how to play, ways to play (beginner / advanced / with a parent / challenge), in the box, materials & size, safety, video (click-to-load), product FAQs, "frequently bought together" from real order history (otherwise honestly labelled "Pairs well with"), similar toys, recently viewed, wishlist, share.
**SEO**: canonical + unique metadata everywhere; filtered/sorted/search URLs are `noindex`; real 404 status codes; sitemap with products, categories, collections, articles and non-empty age/skill hubs; Product + Offer + shipping, BreadcrumbList, FAQPage, Article, Organization, WebSite+SearchAction JSON-LD (AggregateRating/Review **only** when real reviews exist).
**Admin**: product form (age, skills, benefits, how-to-play, safety, FAQs, video, SEO, alt text), Collections, Learning hub, Customers (derived from orders), content-completeness badge.
**Data**: migration `20261211000000_learning_catalog`; `Product.soldCount` is maintained inside the payment transaction (and reversed on cancel).
**Safety**: the seed no longer overwrites existing rows and no longer adds unrelated demo products.
**Fixes**: category page title no longer duplicated the brand; storefront `loading.tsx` removed so missing pages return a real 404.
**Untouched on purpose**: the Razorpay flow, order logic, coupons, emails and admin auth (audited, see tests).

## Faster checkout
* **Buy now** button next to Add to cart (and in the mobile sticky bar). It puts the item in the cart and opens checkout so the customer can confirm their address.
* **Auto-fill:** typing a pincode fills City and State (`/api/pincode/[pin]`, India Post data, done server-side). Details are still remembered on the device for repeat orders.
* **Coupons list:** public coupons appear under "Apply coupon" with the exact saving, a one-tap Apply, and an "Add Rs.X more to unlock" hint. New admin checkbox **Show at checkout**; coupons stay private unless ticked. Needs the new migration `20261210000000_coupon_public` (`npm run db:deploy`).

## Global theme system
* New `theme/theme.config.ts`: one place for primary / secondary / text / background / status colors (burgundy `#A3003F` stays primary). Shades are derived automatically.
* `lib/fonts.tsx` now exposes `--font-heading` / `--font-body`; Tailwind has `font-heading` and `font-body`, and body text uses the body font everywhere.
* Tailwind tokens (`bg-primary`, `text-ink`, `border-line`, `bg-surface`...) replace ~600 hard-coded `stone-*`, `black`, `white` and `#A3003F` usages across the storefront, admin, and the embedded `<style>` blocks (Navbar, Announcement bar, Product listing).
* Razorpay popup color, email header/button color, browser theme-color and the store name now come from the theme config.
* Shared `.btn`, `.btn-primary`, `.input`, `.card` classes in `globals.css`; admin and shop use the same ones.
* `npm run check:theme` guard, `THEME.md` guide.

## Production hardening
* Added `app/global-error.tsx` and `app/admin/(panel)/error.tsx` (previously a failure outside the storefront showed Next's bare error page, and one failing admin page blanked the panel).
* Removed the unused `resend` dependency.
* Store name no longer hard-coded in checkout / metadata.

## Order notifications now use email (Resend), WhatsApp removed
* Meta business verification is not needed any more. See `EMAIL_SETUP.md`.
* Removed: `lib/whatsapp.ts`, `WHATSAPP_SETUP.md`, `tests/whatsapp.test.ts`, all `WHATSAPP_*` settings, WhatsApp wording in checkout, success, track and admin pages.
* Added: `lib/email.ts` (Resend sender), `lib/emailTemplates.ts` (confirmation, shipped, review emails; HTML + plain text, all customer text escaped), `tests/email.test.ts`.
* The retry queue is kept. Migration `20261204000000_notifications_use_email` renames `Notification.toPhone` to `toEmail` and keeps existing rows.
* Checkout still asks for a mobile number (courier needs it); the order email is what customers are notified on.

## Fix: admin order page "Unknown field `notifications`"
* Cause: the generated Prisma client was older than `schema.prisma`. `npm install` now runs `prisma generate` automatically (`postinstall`).

## Cleanup
* Removed unused `components/PaymentIcons.tsx`, the stale `AUDIT_REPORT.md` and the build artifact `tsconfig.tsbuildinfo`.
* `resend` npm package is not used (the API is called directly): run `npm uninstall resend` once to drop it from `package-lock.json`.
