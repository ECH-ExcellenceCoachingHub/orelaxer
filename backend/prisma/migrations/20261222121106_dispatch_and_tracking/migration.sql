-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('planned', 'on_trip', 'finished');

-- CreateEnum
CREATE TYPE "StopOutcome" AS ENUM ('delivered', 'failed');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "delivery_code" TEXT;

-- CreateTable
CREATE TABLE "delivery_runs" (
    "id" UUID NOT NULL,
    "driver_id" UUID NOT NULL,
    "date" DATE NOT NULL,
    "status" "TripStatus" NOT NULL DEFAULT 'planned',
    "started_at" TIMESTAMP(3),
    "finished_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "delivery_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_stops" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "arrived_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "outcome" "StopOutcome",
    "fail_reason" TEXT,
    "note" TEXT,
    "code_checked" BOOLEAN NOT NULL DEFAULT false,
    "notified_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "delivery_stops_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "driver_locations" (
    "id" BIGSERIAL NOT NULL,
    "run_id" UUID NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "accuracy_m" DOUBLE PRECISION,
    "recorded_at" TIMESTAMP(3) NOT NULL,
    "received_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "driver_locations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "delivery_runs_driver_id_date_idx" ON "delivery_runs"("driver_id", "date");

-- CreateIndex
CREATE INDEX "delivery_runs_date_idx" ON "delivery_runs"("date");

-- CreateIndex
CREATE INDEX "delivery_stops_order_id_idx" ON "delivery_stops"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "delivery_stops_run_id_position_key" ON "delivery_stops"("run_id", "position");

-- CreateIndex
CREATE INDEX "driver_locations_run_id_recorded_at_idx" ON "driver_locations"("run_id", "recorded_at");

-- AddForeignKey
ALTER TABLE "delivery_runs" ADD CONSTRAINT "delivery_runs_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_stops" ADD CONSTRAINT "delivery_stops_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "delivery_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delivery_stops" ADD CONSTRAINT "delivery_stops_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "driver_locations" ADD CONSTRAINT "driver_locations_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "delivery_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Rules the schema can't express ------------------------------------------

-- An order is on at most one run at a time: one stop without an outcome.
CREATE UNIQUE INDEX "delivery_stops_one_open_per_order"
  ON "delivery_stops"("order_id") WHERE "outcome" IS NULL;

ALTER TABLE "delivery_stops" ADD CONSTRAINT "delivery_stops_position_positive"
  CHECK ("position" >= 1);

-- A failed stop says why; a delivered one doesn't.
ALTER TABLE "delivery_stops" ADD CONSTRAINT "delivery_stops_outcome_consistent" CHECK (
  ("outcome" IS NULL AND "completed_at" IS NULL AND "fail_reason" IS NULL)
  OR ("outcome" = 'delivered' AND "completed_at" IS NOT NULL AND "fail_reason" IS NULL)
  OR ("outcome" = 'failed' AND "completed_at" IS NOT NULL AND "fail_reason" IS NOT NULL)
);

-- Trip timestamps follow its status.
ALTER TABLE "delivery_runs" ADD CONSTRAINT "delivery_runs_status_times" CHECK (
  ("status" = 'planned' AND "started_at" IS NULL AND "finished_at" IS NULL)
  OR ("status" = 'on_trip' AND "started_at" IS NOT NULL AND "finished_at" IS NULL)
  OR ("status" = 'finished' AND "started_at" IS NOT NULL AND "finished_at" IS NOT NULL)
);

ALTER TABLE "driver_locations" ADD CONSTRAINT "driver_locations_on_earth" CHECK (
  "lat" BETWEEN -90 AND 90 AND "lng" BETWEEN -180 AND 180
);

ALTER TABLE "orders" ADD CONSTRAINT "orders_delivery_code_digits"
  CHECK ("delivery_code" IS NULL OR "delivery_code" ~ '^[0-9]{4}$');
