-- CreateEnum
CREATE TYPE "RecurringStatus" AS ENUM ('active', 'paused', 'cancelled');

-- CreateEnum
CREATE TYPE "RecurringDeliveryStatus" AS ENUM ('upcoming', 'skipped', 'ordered', 'missed');

-- CreateEnum
CREATE TYPE "RecurringFrequency" AS ENUM ('weekly', 'fortnightly', 'four_weekly');

-- AlterTable
ALTER TABLE "delivery_zones" ADD COLUMN     "delivery_days" INTEGER[] DEFAULT ARRAY[]::INTEGER[];

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "delivery_date" DATE;

-- CreateTable
CREATE TABLE "app_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "weekly_baskets_enabled" BOOLEAN NOT NULL DEFAULT true,
    "recurring_cutoff_hours" INTEGER NOT NULL DEFAULT 48,
    "reminder_hours" INTEGER NOT NULL DEFAULT 24,
    "support_phone" TEXT,
    "support_whatsapp" TEXT,
    "support_email" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recurring_baskets" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "frequency" "RecurringFrequency" NOT NULL,
    "delivery_day" INTEGER NOT NULL,
    "zone_id" UUID NOT NULL,
    "address" TEXT NOT NULL,
    "contact_phone" TEXT NOT NULL,
    "note" TEXT,
    "status" "RecurringStatus" NOT NULL DEFAULT 'active',
    "paused_until" DATE,
    "cancelled_at" TIMESTAMP(3),
    "cancel_reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recurring_baskets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recurring_basket_items" (
    "basket_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "recurring_basket_items_pkey" PRIMARY KEY ("basket_id","product_id")
);

-- CreateTable
CREATE TABLE "recurring_deliveries" (
    "id" UUID NOT NULL,
    "basket_id" UUID NOT NULL,
    "delivery_date" DATE NOT NULL,
    "cutoff_at" TIMESTAMP(3) NOT NULL,
    "status" "RecurringDeliveryStatus" NOT NULL DEFAULT 'upcoming',
    "customised" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT,
    "left_out" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "reminder_sent_at" TIMESTAMP(3),
    "order_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recurring_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recurring_delivery_items" (
    "delivery_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "recurring_delivery_items_pkey" PRIMARY KEY ("delivery_id","product_id")
);

-- CreateIndex
CREATE INDEX "recurring_baskets_user_id_created_at_idx" ON "recurring_baskets"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "recurring_baskets_status_idx" ON "recurring_baskets"("status");

-- CreateIndex
CREATE UNIQUE INDEX "recurring_deliveries_order_id_key" ON "recurring_deliveries"("order_id");

-- CreateIndex
CREATE INDEX "recurring_deliveries_status_cutoff_at_idx" ON "recurring_deliveries"("status", "cutoff_at");

-- CreateIndex
CREATE UNIQUE INDEX "recurring_deliveries_basket_id_delivery_date_key" ON "recurring_deliveries"("basket_id", "delivery_date");

-- AddForeignKey
ALTER TABLE "recurring_baskets" ADD CONSTRAINT "recurring_baskets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_baskets" ADD CONSTRAINT "recurring_baskets_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "delivery_zones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_basket_items" ADD CONSTRAINT "recurring_basket_items_basket_id_fkey" FOREIGN KEY ("basket_id") REFERENCES "recurring_baskets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_basket_items" ADD CONSTRAINT "recurring_basket_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_deliveries" ADD CONSTRAINT "recurring_deliveries_basket_id_fkey" FOREIGN KEY ("basket_id") REFERENCES "recurring_baskets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_deliveries" ADD CONSTRAINT "recurring_deliveries_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_delivery_items" ADD CONSTRAINT "recurring_delivery_items_delivery_id_fkey" FOREIGN KEY ("delivery_id") REFERENCES "recurring_deliveries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recurring_delivery_items" ADD CONSTRAINT "recurring_delivery_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Guards the database keeps even if code has a bug.
-- ---------------------------------------------------------------------------

ALTER TABLE "delivery_zones" ALTER COLUMN "delivery_days" SET NOT NULL;
ALTER TABLE "recurring_deliveries" ALTER COLUMN "left_out" SET NOT NULL;

-- Delivery days are ISO weekdays.
ALTER TABLE "delivery_zones" ADD CONSTRAINT "delivery_zones_days_valid"
  CHECK ("delivery_days" <@ ARRAY[1,2,3,4,5,6,7]);

-- One settings row, with sensible bounds.
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_single_row" CHECK ("id" = 1);
ALTER TABLE "app_settings" ADD CONSTRAINT "app_settings_hours_valid" CHECK (
  "recurring_cutoff_hours" BETWEEN 1 AND 336
  AND "reminder_hours" BETWEEN 0 AND 168
);
INSERT INTO "app_settings" ("id", "updated_at") VALUES (1, CURRENT_TIMESTAMP);

ALTER TABLE "recurring_baskets" ADD CONSTRAINT "recurring_baskets_day_valid"
  CHECK ("delivery_day" BETWEEN 1 AND 7);
ALTER TABLE "recurring_basket_items" ADD CONSTRAINT "recurring_basket_items_quantity_range"
  CHECK ("quantity" BETWEEN 1 AND 99);
ALTER TABLE "recurring_delivery_items" ADD CONSTRAINT "recurring_delivery_items_quantity_range"
  CHECK ("quantity" BETWEEN 1 AND 99);

-- A delivery that created an order says which one; others don't.
ALTER TABLE "recurring_deliveries" ADD CONSTRAINT "recurring_deliveries_order_matches_status"
  CHECK (("status" = 'ordered') = ("order_id" IS NOT NULL));

-- At most one upcoming delivery per basket.
CREATE UNIQUE INDEX "recurring_deliveries_one_upcoming_per_basket"
  ON "recurring_deliveries" ("basket_id") WHERE "status" = 'upcoming';
