import type { Rwf } from "@/lib/money";

/** What the browser basket keeps about a product (see components/mall/basket-store.ts). */
export type LocalProduct = { productId: string; slug: string; name: string; unit: string; priceRwf: Rwf; imageUrl: string | null };

/** The basket fields for a catalogue product; safe to call on the server. */
export const basketProduct = (p: { id: string; slug: string; name: string; unit: string; priceRwf: Rwf; imageUrl: string | null }): LocalProduct => ({
  productId: p.id,
  slug: p.slug,
  name: p.name,
  unit: p.unit,
  priceRwf: p.priceRwf,
  imageUrl: p.imageUrl,
});
