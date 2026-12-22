-- Money is whole RWF and never negative; quantities stay within what one
-- basket line allows. The database refuses bad values even if code has a bug.

ALTER TABLE "products"       ADD CONSTRAINT "products_price_positive"        CHECK ("price_rwf" > 0);
ALTER TABLE "delivery_zones" ADD CONSTRAINT "delivery_zones_fee_not_negative" CHECK ("fee_rwf" >= 0);
ALTER TABLE "basket_items"   ADD CONSTRAINT "basket_items_quantity_range"     CHECK ("quantity" BETWEEN 1 AND 99);

ALTER TABLE "orders" ADD CONSTRAINT "orders_amounts_valid" CHECK (
  "subtotal_rwf" > 0
  AND "delivery_fee_rwf" >= 0
  AND "total_rwf" = "subtotal_rwf" + "delivery_fee_rwf"
);

ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_amounts_valid" CHECK (
  "quantity" BETWEEN 1 AND 99
  AND "unit_price_rwf" > 0
  AND "line_total_rwf" = "unit_price_rwf" * "quantity"
);

ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_positive" CHECK ("amount_rwf" > 0);

-- At most one payment waiting for approval per order.
CREATE UNIQUE INDEX "payments_one_pending_per_order" ON "payments" ("order_id") WHERE "status" = 'pending';