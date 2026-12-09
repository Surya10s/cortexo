# Order emails (Resend)

Customers get three emails. Each one is queued in the `Notification` table, sent **after** the page response (checkout is never slowed
down), retried automatically (1, 5, 30, 120 minutes), and shown per order in **Admin > Order > Customer emails** with a **Send again** button.

| When | Trigger |
|---|---|
| Order confirmed | verified payment (held if stock was short until you press **Re-check stock**) |
| Shipped, with tracking | admin **Mark as shipped** |
| Review request | admin marks **Delivered**, or automatically **7 days after shipping** (`REVIEW_REQUEST_AFTER_DAYS`) |

## Setup (about 10 minutes)
1. Create an account at <https://resend.com> and **Domains > Add domain** (use the domain you own, e.g. `yourdomain.com`).
2. Add the DNS records Resend shows (SPF, DKIM; add DMARC too) at your domain registrar and wait for **Verified**.
   Without a verified domain, Resend only delivers to your own address, so real customers would get nothing.
3. **API Keys > Create** (permission: *Sending access*, domain: yours). Copy the key.
4. Set these in `.env` / your host's environment variables and redeploy:
   ```
   RESEND_API_KEY="re_..."
   EMAIL_FROM="Your Store <orders@yourdomain.com>"
   NEXT_PUBLIC_STORE_NAME="Your Store"
   NEXT_PUBLIC_SUPPORT_EMAIL="support@yourdomain.com"   # used as Reply-To and shown in the email footer
   NEXT_PUBLIC_SITE_URL="https://yourdomain.com"        # links in emails are built from this
   ```
5. Schedule `GET /api/cron/notifications` every 5 minutes with header `Authorization: Bearer <CRON_SECRET>`
   (cron-job.org works; Vercel's free plan only allows daily crons). It sends retries and catches any email that was missed.

## Test it
Place a test order (Razorpay test mode) with your own email. If nothing arrives, open the order in the admin: the email's status and the
exact error from Resend are shown there. Fix the cause, then press **Send again**.

## Later: adding WhatsApp
Only `lib/email.ts` (sender) and `lib/emailTemplates.ts` (content) are provider-specific; the queue, retries and admin UI are reusable.
