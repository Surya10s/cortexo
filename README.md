# Shop

Next.js 15 + Prisma (Postgres) + Razorpay + Cloudinary + Resend (order emails).

## Setup
```
npm install
copy .env.example .env      # then fill in every value (see the comments inside)
npx prisma generate
npx prisma migrate deploy   # or: npx prisma migrate dev
npx prisma db seed          # SAFE: adds missing categories, 7 starter guides and the WELCOME10 coupon. Never overwrites or adds products.
npm run dev
```

> **Upgrading an existing store?** Run `npx prisma migrate deploy` once. The new migration (`20261211000000_learning_catalog`) only *adds* columns and tables, and back-fills each product's `soldCount` from your paid orders. Nothing is deleted.

## Educational-toy storefront: how it fits together
| What | Where |
|---|---|
| Age bands & skills (copy, URLs, filters) | `lib/taxonomy.ts` (edit the wording here) |
| Per-product learning content (benefits, how to play, safety, FAQs, SEO, video) | Admin > Products > edit. Empty sections are hidden on the storefront. The product list shows a content-completeness badge (x/9). |
| Curated collections / gift guides | Admin > Collections (tick "Show on homepage" for up to 4) |
| Learning hub articles | Admin > Learning hub (link to products by age, skill or specific slugs) |
| Search, filters, sorting | `lib/search.ts`, `lib/listingParams.ts`, `components/ProductListing.tsx` |
| SEO (metadata policy, JSON-LD) | `lib/seo.ts` (filtered/sorted/search URLs are `noindex` with a clean canonical) |
| Wishlist / recently viewed | Browser-only (`localStorage`), no login needed |

Optional env: `NEXT_PUBLIC_RETURN_DAYS=7` adds a `MerchantReturnPolicy` to product structured data. Set it **only** to your real return window.

Local demo toys (never run on production): `ALLOW_DEMO_DATA=yes npm run db:seed:demo`.

## Theme
Colors live in `theme/theme.config.ts`, fonts in `lib/fonts.tsx`. See `THEME.md`. `npm run check:theme` blocks hard-coded colors.

## Folder layout
```
app/
  layout.tsx            root: <html>/<body> + theme variables
  global-error.tsx      last-resort error page (themed)
  (shop)/               the storefront (announcement bar, navbar, footer, cart)
  admin/                the admin area, with its own sidebar layout
    login/              sign-in page
    (panel)/            dashboard, orders, products, categories, collections, learning hub, customers, reviews, coupons
    actions.ts          every admin server action (create / update / delete)
  api/                  checkout, payment verify, webhook, coupon check, image upload, cron
theme/theme.config.ts   THE place to change colors / brand
lib/fonts.tsx           THE place to change fonts
lib/cloudinary.ts       server-only: signed upload + delete (holds the API secret)
lib/image.ts            safe for the browser: optimizeImage() and image URL validation
```

## Admin (/admin)
Sign in with `ADMIN_PASSWORD`. Both `ADMIN_PASSWORD` (12+ chars) and `SESSION_SECRET` (32+ chars, different) must be set.

| Area | What you can do |
|---|---|
| Dashboard | 30-day and all-time revenue, 14-day sales chart, orders to ship, low stock, recent orders |
| Orders | search, filter by status, paginate, change status, ship with tracking (emails the customer), see email status and send again, delete unpaid/cancelled, export CSV |
| Products | search and filter, add, edit, duplicate, hide/show, feature, quick stock edit, delete (not if it has orders) |
| Categories | add, edit (with image), reorder, delete |
| Reviews | filter, hide / publish, delete |
| Coupons | add, edit, enable/disable, delete |

## Images (Cloudinary)
`CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>` in `.env`.
In the product and category forms click **Upload image**. The file goes to `/api/admin/upload`
(admin only, 4 MB max, real file type is checked), then to Cloudinary into `shop/products`, `shop/categories`.
Big photos are shrunk in the browser first. The stored value is just the image URL. You can also paste a URL.
The storefront serves images through Cloudinary transformations (auto format and quality, resized), see `lib/image.ts`.
When you remove or replace an image, or delete a product or category, the old file is deleted from Cloudinary too
(only if no other product still uses that URL).

## Before going live
1. Rotate any secret that was ever shared or committed (database password, Razorpay secret, Cloudinary API secret).
2. Set `RAZORPAY_WEBHOOK_SECRET` and add the webhook in Razorpay: events `payment.captured`, `order.paid`, `payment.failed`.
3. Set up order emails: see `EMAIL_SETUP.md` (Resend API key + verified sending domain).
4. Schedule a GET every 5 minutes to `/api/cron/notifications` (email retries) with the same header, and a daily GET to `/api/cron/cleanup` with `Authorization: Bearer <CRON_SECRET>`.
5. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` so rate limits are shared across servers (without them limits are per instance).
6. Edit the info page text (`app/(shop)/info/page.tsx`); have the Privacy and Terms reviewed by a professional.
7. Run `npm audit`.
