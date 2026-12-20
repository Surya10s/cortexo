# Production hardening: what is done, and what only YOU can verify

## Fixed in code (with tests)

| Area | Change |
|---|---|
| Payment verification | After the signature check, the payment is fetched from Razorpay and must match the order id, INR, the exact server-side total (paise) and be `captured`. Logic lives in `lib/paymentCheck.ts`. Amount is normalised with `Number()` (Razorpay's types allow `number \| string`). |
| Verify route | A customer retrying `/api/payment/verify` after the webhook already confirmed (or the admin already shipped) the order no longer gets a false "needs attention" error. |
| Rate limiting | `lib/rateLimit.ts` now uses shared Upstash Redis when `UPSTASH_REDIS_REST_URL/TOKEN` are set (admin login, checkout, coupon, verify, track, review, upload, cart). Falls back to per-instance memory if unset or Redis is down. All 8 call sites now `await` it. |
| Coupon usage limits | `lib/couponReservation.ts`: inside the order-creating transaction a per-coupon Postgres advisory lock serialises checkouts; paid uses + other buyers' unpaid orders (30 min) must stay under `usageLimit`. The buyer's own retries are not blocked. |
| Silent payment problems | A payment for an unknown order, a wrong amount, or an already-cancelled order now logs `payment.needs_attention`. Set an alert on that log event. |
| Env checks | Production requires HTTPS site URL and live Razorpay keys; warns when Upstash is missing. `engines.node >= 20.9`. |

Tests: `npm test` (60 tests: pricing, signatures, sessions, order state machine, payment check, rate limiter incl. Redis failure, coupon reservation, email outbox).

## Still true after this patch (known limits, not bugs)

1. `firstOrderOnly` / `perCustomerLimit` are checked at checkout, not locked. A customer who opens two payment windows and pays both can use a per-customer coupon twice. Exposure is one extra discount per abuser.
2. Stock is deducted at payment, not reserved at checkout. If two people pay for the last unit, the second order is held as `stockShort` (admin restocks or refunds). This is handled and tested, but it is not a hold.
3. A refund is a manual step in the Razorpay dashboard (`refundDue` flag in admin).
4. Admin is one shared password with no 2FA. Use a long random password; consider IP allow-listing `/admin` at your host/CDN.
5. CSP allows `'unsafe-inline'` scripts (needed by Next without nonces).

## Launch gates: run these on a machine with internet (not verified in the sandbox where this was patched)

1. `npm ci && npm run typecheck && npm test && npm run build`  (all must pass)
2. `npx prisma migrate deploy` against the production database; confirm `/api/health` returns `{"status":"ok"}`.
3. Razorpay **test mode** end to end: successful payment, failed payment then retry, closing the modal, duplicate webhook, delayed webhook (kill the browser after paying), cancelled-order late payment, last-unit stock race, coupon with usageLimit=1 from two browsers, email retry.
4. Razorpay Dashboard: add webhook `https://<your-domain>/api/webhook/razorpay` with events `payment.captured`, `order.paid`, `payment.failed` and the same secret as `RAZORPAY_WEBHOOK_SECRET`.
5. Set `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`.
6. Schedule `GET /api/cron/notifications` (every 5 min) and `GET /api/cron/cleanup` (daily) with `Authorization: Bearer <CRON_SECRET>`.
7. Resend: verify your sending domain (see `EMAIL_SETUP.md`).
8. Supabase: enable backups (Point-in-Time Recovery on a paid plan), and rotate any secret that was ever pasted in chat/email.
9. Only then switch to `rzp_live_` keys, place one real low-value order, refund it, and check the admin, email and webhook logs.
