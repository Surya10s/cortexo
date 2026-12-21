-- Add buyer access token (backfill existing rows) and stock-shortage flag.
ALTER TABLE "Order" ADD COLUMN "accessToken" TEXT;
UPDATE "Order" SET "accessToken" = gen_random_uuid()::text WHERE "accessToken" IS NULL;
ALTER TABLE "Order" ALTER COLUMN "accessToken" SET NOT NULL;
CREATE UNIQUE INDEX "Order_accessToken_key" ON "Order"("accessToken");

ALTER TABLE "Order" ADD COLUMN "stockShort" BOOLEAN NOT NULL DEFAULT false;
