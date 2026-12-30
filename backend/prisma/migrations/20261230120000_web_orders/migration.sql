-- Website orders: sent from orelaxer.com by WhatsApp or email, without an account.
-- CreateEnum
CREATE TYPE "WebOrderChannel" AS ENUM ('whatsapp', 'email');

-- CreateTable
CREATE TABLE "web_orders" (
    "id" UUID NOT NULL,
    "number" SERIAL NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'placed',
    "channel" "WebOrderChannel" NOT NULL,
    "customer_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "zone_id" UUID,
    "zone_name" TEXT,
    "address" TEXT NOT NULL,
    "note" TEXT,
    "subtotal_rwf" INTEGER NOT NULL,
    "delivery_fee_rwf" INTEGER NOT NULL,
    "total_rwf" INTEGER NOT NULL,
    "staff_note" TEXT,
    "client_request_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "web_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "web_order_lines" (
    "id" UUID NOT NULL,
    "web_order_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "product_name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "unit_price_rwf" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "line_total_rwf" INTEGER NOT NULL,

    CONSTRAINT "web_order_lines_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "web_orders_number_key" ON "web_orders"("number");

-- CreateIndex
CREATE UNIQUE INDEX "web_orders_client_request_id_key" ON "web_orders"("client_request_id");

-- CreateIndex
CREATE INDEX "web_orders_status_created_at_idx" ON "web_orders"("status", "created_at");

-- CreateIndex
CREATE INDEX "web_orders_created_at_idx" ON "web_orders"("created_at");

-- CreateIndex
CREATE INDEX "web_order_lines_web_order_id_idx" ON "web_order_lines"("web_order_id");

-- AddForeignKey
ALTER TABLE "web_orders" ADD CONSTRAINT "web_orders_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "delivery_zones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "web_order_lines" ADD CONSTRAINT "web_order_lines_web_order_id_fkey" FOREIGN KEY ("web_order_id") REFERENCES "web_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "web_order_lines" ADD CONSTRAINT "web_order_lines_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

