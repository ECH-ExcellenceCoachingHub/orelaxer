-- DropIndex
DROP INDEX "recurring_deliveries_basket_id_delivery_date_key";

-- CreateIndex
CREATE INDEX "recurring_deliveries_basket_id_delivery_date_idx" ON "recurring_deliveries"("basket_id", "delivery_date");
