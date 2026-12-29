-- Sizes: a product can be another size of a main product (1 L, 3 L, 5 L).
ALTER TABLE "products" ADD COLUMN "parent_id" UUID;

-- CreateIndex
CREATE INDEX "products_parent_id_idx" ON "products"("parent_id");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
