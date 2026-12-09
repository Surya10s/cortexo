-- Additive only: no data is changed or removed.
-- Admin order list sorts by createdAt; coupon checks/deletes and order deletes follow these foreign keys.
CREATE INDEX IF NOT EXISTS "Order_createdAt_idx" ON "Order"("createdAt");
CREATE INDEX IF NOT EXISTS "Order_couponId_idx" ON "Order"("couponId");
CREATE INDEX IF NOT EXISTS "Review_orderId_idx" ON "Review"("orderId");
