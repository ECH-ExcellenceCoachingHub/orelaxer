"use client";

import { Button, QuantityStepper } from "@/components/orx";
import { fill, mallText } from "@/lib/mall/text";
import { cn } from "@/lib/cn";
import { setQuantity, useQuantity, type LocalProduct } from "./basket-store";

/**
 * "Add" button that turns into a quantity stepper once the item is in the
 * basket. The basket is kept in this browser: no sign-in needed.
 */
export function AddToBasket({ product, size = "compact" }: { product: LocalProduct; size?: "compact" | "full" }) {
  const t = mallText();
  const quantity = useQuantity(product.productId);
  const change = (next: number) => setQuantity(product, next);

  return (
    <div className={cn("flex flex-col items-end gap-1", size === "full" && "items-stretch")}>
      {size === "full" && quantity > 0 && <p className="text-body-small font-semibold text-success">{t.product.inBasket}</p>}
      {quantity > 0 ? (
        <QuantityStepper value={quantity} onChange={change} itemName={product.name} labels={t.stepper} />
      ) : (
        <Button
          variant={size === "full" ? "primary" : "secondary"}
          icon="plus"
          onClick={() => change(1)}
          fullWidth={size === "full"}
          aria-label={size === "full" ? undefined : fill(t.product.addNamed, { name: product.name })}
        >
          {size === "full" ? t.product.addToBasket : t.product.add}
        </Button>
      )}
    </div>
  );
}

