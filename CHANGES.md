# Changes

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
