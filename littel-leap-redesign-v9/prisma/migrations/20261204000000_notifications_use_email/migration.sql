-- Notifications are now sent by email instead of WhatsApp.
-- Keeps existing rows: the recipient column is renamed and refilled from each order's email.
ALTER TABLE "Notification" RENAME COLUMN "toPhone" TO "toEmail";
UPDATE "Notification" n SET "toEmail" = lower(o."email") FROM "Order" o WHERE o."id" = n."orderId";
