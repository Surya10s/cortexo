-- Gift message and marketing consent on orders. Only adds columns with defaults: existing orders are unchanged.
ALTER TABLE "Order" ADD COLUMN "isGift" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Order" ADD COLUMN "giftNote" TEXT;
ALTER TABLE "Order" ADD COLUMN "marketingOptIn" BOOLEAN NOT NULL DEFAULT false;
