-- Coupon rules: first-order-only and per-customer limits
ALTER TABLE "Coupon" ADD COLUMN "firstOrderOnly" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "perCustomerLimit" INTEGER;

-- Order: prepaid discount is now stored so subtotal - discount - prepaidDiscount + shipping = total
ALTER TABLE "Order" ADD COLUMN "prepaidDiscount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "refundDue" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "Order_phone_idx" ON "Order"("phone");

-- WELCOME10 is a welcome offer: first paid order only
UPDATE "Coupon" SET "firstOrderOnly" = true WHERE "code" = 'WELCOME10';
