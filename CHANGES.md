## 2026-12-24 (2): gift bundles on the homepage, prices checked

- **Homepage**: "Gift bundles, chosen by age" (`components/GiftBundles.tsx`) right under the promises. It and the "Gift bundles" menu link show only while the
  `gift-bundles` collection is active and has a bundle on sale. Bundles are not repeated among the favourites.
- **Prices**: 14 lowered after comparing with online shops. `npx tsx scripts/toy-bundles.ts` previews them, `--apply --cloudinary` saves them. See `BUNDLES.md`.

## 2026-12-24: website audit, all four phases

**Before or right after deploying:** correct the ₹5 Activity Triangle and the ages of the Magnetic Colour & Counting Maze in Admin → Products.
The deploy adds three columns to `Order` (migration `20261224000000_gift_note_and_opt_in`); existing orders are unchanged.

**Trust**
- The shop's name is "Little Leap" everywhere: logo files, titles, emails, feed, payment window. `spellName()` in `theme/theme.config.ts` also corrects
  the old spelling in `NEXT_PUBLIC_STORE_NAME` and in products' brand field. The web address and email addresses stay littelleap.in.
- Prices under ₹50 are treated as mistakes (`ON_SALE`, `priceProblem` in `lib/constants.ts`): not shown, not sold, not in the feed. The admin refuses to
  publish them, or a price more than 80% below the MRP.
- Founder placeholder removed. `lib/business.ts` has `founder.story` to fill in; until then `brandStory` is shown.
- Returns explained by situation. An unboxing video is now helpful, not required.
- Dashboard list: flags toys listed for younger children than their own safety text allows, and toys over ₹1,000 without a video.
- "Bestseller" needs at least 5 sold (`BESTSELLER_MIN_SOLD`).

**Shopping**
- Homepage: new hero text with two buttons, age cards before the birthday finder, "A few favourites for little minds", skills as small links.
- Cards show age, main skill and one line about the toy. Shop has search and a shorter sort list.
- Toy page: "Is this toy right for your child?" (`components/RightForChild.tsx`, `ChildFit.tsx`), built only from the toy's own details.
- Age groups: a 2–4 toy no longer counts as a 4–6 toy, and age pages put the closest match first (`ageFit`).
- Cart shows the 2% online saving, the real total and progress to free shipping.

**Conversion**
- WhatsApp button (`components/WhatsAppButton.tsx`, number in `lib/business.ts`).
- Free gift message and an unticked "email me offers" box at checkout. Both appear in the order export; the message also in the order page and email.

**Search**
- `/toys-for/2-year-olds`, 3, 4, 6 and 8: guides with advice, safety, questions and matching toys (`lib/ageGuides.ts`), in the sitemap.

Tests: `tests/audit-fixes.test.ts`.

## 2026-12-23 (3): birthday finder and a new homepage

- **Birthday finder** (`components/BirthdayFinder.tsx`, `lib/childAge.ts`): a parent enters day, month and year, sees the child's age, up to three toys
  meant for that exact age, and a button to the right age section. A 2-year-old is never shown a "3 years +" toy here. The date is kept
  in that browser only (`localStorage`); it is not in links and not sent to the server. The fields sit outside a `<form>` and have no names so marketing tags do not pick them up.
- **Age pages** show a short note to parents who used the finder (`components/ChildAgeNote.tsx`): the child's age, or a link to the section that fits better.
- **Homepage**: hero with arch, circle, square and leaf pictures; birthday finder and age cards first; then toys, shop by skill, what we stand for
  (`components/Agenda.tsx`), reviews, quick answers (`components/GoodToKnow.tsx`). Prices, delivery and returns come from the shop's settings.
- `getShelf()` in `lib/data.ts`: a light list of all active toys, so the finder and pictures use the whole catalogue, not only the featured ones.
- "Shop by age" added to the menu. `/shop` links to the finder. Tests: `tests/child-age.test.ts`.

## 2026-12-23 (2): brand refresh, trust sections and payment safety net

**Look** (`theme/theme.config.ts`, `app/globals.css`): ivory and oat pages, charcoal text, burgundy kept for the logo, links and buttons, with
lavender, honey, sage and peach accents. Fonts and logo are unchanged; blank space inside the logo file was trimmed so it lines up.
- **Homepage**: one large picture, one line, one button; then featured toys, shop by age, why us, our story. Reviews appear only when real ones exist.
- **Your photos**: save `hero.jpg`, `hero-mobile.jpg` and `founder.jpg` in `public/banners` and deploy. Until then an illustration is shown (`components/ToyArt.tsx`).
- **Product cards**: photos sit on one oat colour, so different supplier backgrounds match. Prices drop ".00".
- **Product page**: swipeable gallery with the video as last slide, price and buttons before the details, then safety, delivery and returns beside the button.
  The phone bar's "Add to cart" now adds the toy instead of scrolling up.
- **Gallery photo types** (Admin > product > Gallery): In use, Close-up, Size guide, In the box.
- **Age, skill and category pages** start with their heading again; the longer guide stays below the toys. The shop shows 24 toys a page.

**Trust**: `lib/business.ts` holds business name, address, phone, grievance officer, returns and founder story. Empty fields are left out of the live shop,
marked with a dashed note on previews, and listed on the admin dashboard. The ISI badge needs a real licence number in the product's Specifications
("BIS licence: CM/L-1234567").

**Payments**
- A first-order or per-customer coupon works for one paid order. Any later payment with it is cancelled and flagged for refund.
- Payments whose webhook was missed are found by asking Razorpay (`reconcileUnpaidOrders`): every notifications cron run, the daily cleanup, and after normal activity.
- Email retries also run after webhooks and admin visits, at most every 3 minutes (`lib/maintenance.ts`).

**Marketing**: optional server-side Purchase event (`lib/metaCapi.ts`, off until `META_CAPI_ACCESS_TOKEN` is set). Feed now includes delivery cost.
**Other**: `npm run db:backup`; Zod 4 and patched build tools, `npm audit` reports 0 issues; Cross-Origin-Opener-Policy header.

## 2026-12-23: pre-launch audit fixes

No visual redesign. Each fix below was tested against the previous version; `tests/launch-audit.test.ts` guards them.

- **Caching**: the root layout had `force-dynamic`, so every page was rebuilt for every visitor. Removed: home, product, collection,
  article, info, cart and checkout pages are now served from cache. Admin edits, payments and reviews still show at once.
  `next build` therefore reads the database (production deploys already needed it for migrations).
- **Product pages were kept for a day by browsers** (`next.config.mjs`): the image cache rule for `/products/*` also matched pages and review forms.
- **Missing pages now return 404** instead of 200: `loading.tsx` files above pages that can be missing were removed (`/shop` keeps its own).
- **Tracking** (`lib/analytics.ts`, `components/Analytics.tsx`, `next.config.mjs`): the security policy blocked the Meta Pixel, and GA4 was loaded
  twice (directly and inside Tag Manager). Now: one Tag Manager, one Pixel, storefront only, live site only, one PageView per page. IDs are in
  `next.config.mjs`. `NEXT_PUBLIC_GA_ID` is no longer used, because Tag Manager loads GA4.
- **Purchase** is sent once, only by the browser that placed the order, only after the server has confirmed the payment. Event ID: `order-<order id>`.
- **Private order link**: the secret `t=` in order and review addresses is moved to an httpOnly cookie before the page loads (`middleware.ts`),
  so it can no longer reach Google or Meta. Links in emails work as before.
- **Payments**: two paid orders sharing products could deadlock and fail to confirm; product rows are now locked in one fixed order.
  A payment that arrives in the same moment as a cancellation is flagged for refund.
- **Coupons**: first-order and per-customer limits now recognise Gmail dots and `+tag` addresses, whichever was used first.
- **Checkout** refuses control characters in the address (was a server error).
- **Images**: photos in `/public` are resized and converted to WebP by Next (`lib/image.ts`). Cloudinary photos are unchanged.
- **SEO**: page titles and descriptions always in `<head>`; preview image and site name on every shared page; canonical on `/info`; permanent redirects for old `/info/...` links.
- **Dependencies**: PostCSS inside Next pinned to a patched version (`overrides`).
- **Removed** (no references anywhere): `components/TrustStrip.tsx`, `components/ProductCarousel.tsx`, two skeletons, stray logos in `app/`, unused images and Syne fonts in `public/`.

## 2026-12-22 (2): marketing setup

Nothing changes for shoppers until the new settings are filled in (see `.env.example`, "Marketing").

- `lib/analytics.ts`, `components/Analytics.tsx`: Google Analytics 4 and Meta Pixel, loaded only when
  `NEXT_PUBLIC_GA_ID` / `NEXT_PUBLIC_META_PIXEL_ID` are set. Events: view_item / ViewContent (product page),
  add_to_cart / AddToCart (cart and Buy now), begin_checkout / InitiateCheckout (checkout), purchase / Purchase
  (paid order page, sent once per order). The Content-Security-Policy allows their hosts only when the IDs are set.
- `app/feeds/products.xml`: product feed in Google's RSS format for Google Merchant Center and Meta Commerce
  Manager (also feeds Instagram product tags and the WhatsApp catalogue). Lists active products with real photos.
- `app/layout.tsx`: ownership tags for Google Search Console, Bing and Meta from
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`, `NEXT_PUBLIC_META_DOMAIN_VERIFICATION`.
- Privacy policy (info page) now mentions Google Analytics and the Meta Pixel.
- Fix: the order page headline was burgundy on burgundy after the redesign; it is white again.

## 2026-12-22: "curated toy boutique" redesign

Replaces the look from the entry below. Checkout, payments, coupons, sign-in, admin, orders, emails, database and API
code are unchanged.

- **Palette** (`theme/theme.config.ts`): burgundy #70002A (headings, buttons, brand), pastel pink #F5CEDA, warm cream
  #F5EDE0, dusty blue #455F8B (accent bands), soft green #D5E5C5, text #211A1C. All text pairs pass WCAG AA.
  Headings are burgundy by default (`app/globals.css`); a heading on a coloured band sets its own colour.
- **Fonts**: Fredoka (headings) and DM Sans (body). Logo recoloured: burgundy "Littel", blue "Leap" (cream and pink on dark).
- **Navigation**: Home, Shop all, About us, Contact, Cart. Search and wishlist left the header; the wishlist is still on
  product pages and in the footer, and search URLs still work.
- **Homepage**: hero, featured toys (with Add to cart), shop by age, why us, brand story, "From our families"
  (verified reviews, plus customer photos once added in `lib/banners.ts`), final call to action.
- **Shop and age pages**: age shortcuts and a short sort menu replace the filter panel. Old filter links still work.
- **Product cards**: large rounded photo, age, name, one-line benefit, price and a full-width Add to cart button.
- **Product page**: age badge, price, short description, skills, Add to cart, then short blocks: what makes it special,
  skills it helps develop, how to play (blue band), the details (box, safety, specifications), reviews, FAQs (blue band).
  "Pairs well with" now only shows real "frequently bought together" products.
- Removed: `components/FilterShell.tsx`, `components/QuickAdd.tsx`, Outfit font files.

## 2026-12-21 (2): new brand and storefront redesign ("Modern Playful Premium")

Replaces the "playful look" entry below. No checkout, payment, coupon, sign-in, admin, order, email-sending, WhatsApp,
database or API code was changed: only how pages look and read.

- **Brand**: new logo (a blue jigsaw piece with its missing yellow piece leaping out) and a bouncy Lilita One wordmark ("Leap" climbs like a jump), built by
  `scripts/build-logo.py` into `public/brand/`, `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`, `app/opengraph-image.png`
  and `components/BrandLogo.tsx`. Works on cream, white, blue and dark backgrounds.
- **Palette** (`theme/theme.config.ts`): Curiosity Blue #263D91, Discovery Yellow #FFCE55, Creative Coral #F07861,
  Growth Green #5D9B78 on cream #FAF7F0. Secondary text is #6B6861, not #77746D, because #77746D fails accessible contrast on cream.
  Coral and green always carry dark text; white text on them fails contrast.
- **Fonts**: Outfit (headings) and DM Sans (body), self-hosted in `app/fonts/` with their OFL licences. To change the heading font
  site-wide, swap the file in `lib/fonts.tsx`. The logo wordmark uses Lilita One (`scripts/fonts/`, built by `scripts/build-logo.py`). Fredoka and Nunito removed.
- **Header**: slim announcement bar (free shipping, prepaid discount, easy returns), sticky header with Shop, Shop by age,
  Shop by skill, Bestsellers and About us menus, search, wishlist and cart; full-screen cream menu on phones. No account link.
- **Homepage**: new hero ("Less scrolling. More discovering.") with a photo slot (`lib/banners.ts`), shop by age, bestsellers
  (shown as "Our favourites" until real sales exist), why parents choose us, learning through play, screen-free band,
  featured collections, parent reviews, recently added. `components/HeroCarousel.tsx` removed.
- **Shop, age, skill and category pages**: coloured headers per age and skill, written category guides (`lib/categoryCopy.ts`),
  filters for age, skill, price and in-stock, clearer pagination.
- **Product page**: buy box with age and skill chips; sections for why parents will love it, what your child can learn,
  how to play, details and safety, reviews and FAQs. Sections only show when the product has that information.
- The "8+ years" age group now reads "8–12 years" (link stays `/age/8-plus-years`).
- `scripts/images-to-cloudinary.ts`: moves product, gallery, category and collection images that point at files in `/public`
  to Cloudinary and saves the new links (preview by default, `--apply` to change, writes a backup of old values first).
- Cart, checkout, tracking, wishlist, learning hub, collections, info, 404 and order pages restyled to match.
  Order emails use the new colours (`lib/emailTemplates.ts`).

## 2026-12-21: playful look

- New cheerful palette in `theme/theme.config.ts`: tomato red + teal on sunny cream, deep plum ink, brighter pastel tints, new `sun` yellow.
  All text/background pairs checked for readability (white on buttons 4.8:1 and 5.1:1; ink on tints 11:1+).
- Rounder corners again (`tailwind.config.ts`), chunky "candy" buttons and friendly coloured section labels instead of spaced-out capitals (`app/globals.css`).
- Black removed from the storefront: hero, category tiles, gift finder, Add to cart / Buy now, cart and checkout buttons, header cart button,
  badges and footer now use the theme colours. Hard-coded styles flagged by `check:theme` dropped from 35 to 3.
- Homepage: sunny hero with soft shapes and a tilted photo, rainbow category and age tiles, colourful trust icons and guide cards.
- Teal announcement bar, mint footer with a wavy edge, friendlier product cards (age pill, rounded heading font).

## 2026-12-20: The Curated 20

- 20 new educational toys from the supplier catalogue, ready to import as hidden drafts: `scripts/curated-collection*.ts`,
  photos in `public/products/ll-*.jpg`, `npm run db:curated`. See `CURATED_20.md`.
- Fixed: on phones, a long product name in "Pairs well with" made product pages wider than the screen (`components/BoughtTogether.tsx`).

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
