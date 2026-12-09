# Changes

## Faster checkout
* **Buy with UPI** button next to Add to cart on every product page. It puts the item in the cart and opens checkout; returning customers (saved details) go straight to the UPI payment. Switch off the auto-open with `BUY_NOW_AUTO_PAY = false` in `lib/constants.ts`.
* **UPI app shortcuts** (GPay / PhonePe / Paytm) at checkout. On mobile, Razorpay opens showing only the tapped app, so the second "choose your UPI app" screen is gone. Apps are listed in `UPI_APPS` (`lib/constants.ts`).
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
