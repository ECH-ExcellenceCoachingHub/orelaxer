-- Kinyarwanda copy for the Mall, entered by the admin. Empty means "use the English".
ALTER TABLE "categories" ADD COLUMN "name_rw" TEXT;

ALTER TABLE "products" ADD COLUMN "name_rw" TEXT,
ADD COLUMN "description_rw" TEXT,
ADD COLUMN "unit_rw" TEXT;
