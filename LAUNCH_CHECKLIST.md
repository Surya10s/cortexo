# Launch checklist

Everything here happens outside the code. Do it in order and tick each line off.

## 1. Environment variables (Vercel → Project → Settings → Environment Variables → Production)

Generate secrets on Windows with Node (run it again for each one; never reuse a value):

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your live address, e.g. `https://yourdomain.com` (https, no trailing slash) |
| `RAZORPAY_WEBHOOK_SECRET` | A generated secret; the same value goes into the Razorpay webhook (step 2) |
| `CRON_SECRET` | A generated secret (16+ characters) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | From a free Redis database at upstash.com (REST API section) |
| `ADMIN_PASSWORD` | A long random password (18+ characters). Only you know it. |
| `SESSION_SECRET` | A generated secret, different from the password |

Redeploy after changing any of these. Environment changes apply only to new deploys.

## 2. Razorpay webhook

Razorpay Dashboard → Accounts & Settings → Webhooks → Add New Webhook:

- URL: `https://yourdomain.com/api/webhook/razorpay`
- Secret: the same value as `RAZORPAY_WEBHOOK_SECRET`
- Events: `payment.captured`, `order.paid`, `payment.failed`, **`refund.created`, `refund.processed`, `refund.failed`**

Test mode and Live mode have separate webhooks, so add it in both.

## 3. Scheduled jobs

`vercel.json` already schedules two jobs on Vercel (Vercel adds the `CRON_SECRET` header itself):

- daily cleanup at 03:00 IST (abandoned orders, refund status refresh)
- a daily email safety net at 09:00 IST

Order emails still need a run **every 5 minutes** (retries, review requests). Vercel's free plan only allows daily jobs,
so use a free external scheduler:

1. Sign up at https://cron-job.org (free).
2. Create a cron job:
   - URL: `https://yourdomain.com/api/cron/notifications`
   - Schedule: every 5 minutes
   - Advanced → Headers → add `Authorization` with the value `Bearer <your CRON_SECRET>`
3. Press "Test run". The response should be JSON like `{"queued":0,"due":0,"sent":0,...}`. `401` means the header is wrong.

If you are on Vercel Pro you can instead change the notifications schedule in `vercel.json` to `*/5 * * * *`.

## 4. Database

- The refund table is created automatically: production deploys now run `prisma migrate deploy` before building
  (`scripts/vercel-build.mjs`). Check the deploy log for "applying database migrations". To do it by hand instead, run
  `npx prisma migrate deploy` with production `DATABASE_URL` / `DIRECT_URL`.
- **Region**: put the database and your server in the same region. For Indian customers the best fit is a Supabase project in
  `ap-south-1` (Mumbai) and Vercel Functions region `bom1` (Project → Settings → Functions). Moving a Supabase project means
  creating a new one and moving the data, so do it before launch if you're going to.
- **Supabase free tier** pauses after about a week without activity and has no point-in-time backups. Before real orders start,
  move to a paid plan and turn on backups.

## 5. Test everything in Razorpay test mode

With `rzp_test_` keys:

- [ ] Successful payment → order PAID, confirmation email arrives with a link to **your domain** (not localhost)
- [ ] Failed payment, then retry
- [ ] Close the payment window, then pay again
- [ ] Two browsers buying the last unit of a product
- [ ] Coupon with usage limit 1 used from two browsers
- [ ] Ship an order → shipping email; review email after `REVIEW_REQUEST_AFTER_DAYS` (set it to `0` temporarily to test)
- [ ] **Refunds**: refund part of an order (e.g. ₹50), then the rest. Both show "Processing" then "Refunded";
      the order list shows "refunded". Try refunding more than what is left (it must be refused).
- [ ] Make a refund in the Razorpay dashboard, then press "Check refund status" on the order: it appears in the list.

Then switch to `rzp_live_` keys (both `RAZORPAY_KEY_ID` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`, plus `RAZORPAY_KEY_SECRET`),
add the live webhook, buy your cheapest real toy and refund it from the admin (never publish a ₹1–₹10 test toy: anything under ₹50 stays out of the shop).

## 6. Business and legal (not code)

- **BIS / ISI mark**: India's Toys (Quality Control) Order requires toys for children up to 14 to carry the ISI mark
  under a BIS licence. Selling, storing or displaying toys without it is prohibited. Only list toys that carry the ISI mark,
  and keep each supplier's BIS licence number on file.
- **GST**: if you are GST-registered you must issue tax invoices. The shop does not create them, so use your accounting tool
  (e.g. Zoho Books, Vyapar) or ask your CA how to handle this.
- **Policies**: Razorpay checks your site during account activation. Make sure the privacy, terms, shipping, refund/returns
  and contact sections on `/info` are your real policies, with your business name, address, email and phone.
- **Admin password**: long and random, never shared. Consider limiting `/admin` to your IP in your host's firewall settings.

## 7. Tracking (Google and Meta)

GA4 page views work as soon as you deploy. Shop events reach GA4 only after this one tag exists in Tag Manager:

1. tagmanager.google.com → container GTM-5DSC4FDB → Triggers → New → Custom Event.
   Event name `view_item|add_to_cart|begin_checkout|purchase`, tick "Use regex matching". Save as "Shop events".
2. Tags → New → Google Analytics: GA4 Event. Measurement ID `G-00J2NC89BZ`, event name `{{Event}}`.
   More settings → Ecommerce → tick "Send Ecommerce data", source "Data Layer". Trigger: "Shop events".
3. Preview, buy a test item, check that `purchase` appears once, then Submit.
4. Do not add a Meta Pixel tag in Tag Manager: the site already sends it, and it would count twice.
5. Meta Events Manager → Test events: open the shop and check PageView, ViewContent, AddToCart, InitiateCheckout, Purchase.
6. Search Console and Meta domain verification: set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and `NEXT_PUBLIC_META_DOMAIN_VERIFICATION`, redeploy, press Verify.
   Then submit `https://littelleap.in/sitemap.xml`.
7. Product feed for Merchant Center and Meta Commerce Manager: `https://littelleap.in/feeds/products.xml`.
