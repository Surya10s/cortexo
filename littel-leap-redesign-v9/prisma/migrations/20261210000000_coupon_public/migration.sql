-- Coupons can be listed to customers at checkout. Existing coupons stay private until an admin ticks "Show at checkout".
ALTER TABLE "Coupon" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;

-- The welcome offer is meant to be seen
UPDATE "Coupon" SET "isPublic" = true WHERE "code" = 'WELCOME10';
