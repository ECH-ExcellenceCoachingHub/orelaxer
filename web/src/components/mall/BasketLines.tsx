"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BasketLine, QuantityStepper, Tag } from "@/components/orx";
import { setBasketQuantity } from "@/lib/mall/actions";
import type { BasketLine as Line } from "@/lib/mall/types";
import { mallText, productImage } from "@/lib/mall/text";

/** Basket lines with steppers and remove buttons (WEB-005). */
export function BasketLines({ lines }: { lines: Line[] }) {
  return (
    <ul className="border-t border-hairline">
      {lines.map((l) => (
        <li key={l.productId}>
          <Row line={l} />
        </li>
      ))}
    </ul>
  );
}

function Row({ line }: { line: Line }) {
  const t = mallText();
  const router = useRouter();
  const [quantity, setQuantity] = useOptimistic(line.quantity);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const change = (next: number) => {
    setError(null);
    startTransition(async () => {
      setQuantity(next);
      const res = await setBasketQuantity(line.productId, next);
      if (!res.ok) {
        if (res.reason === "signin") router.push("/sign-in?next=/basket");
        else setError(res.message || t.basket.updateFailed);
      }
    });
  };

  if (quantity === 0) return null;
  return (
    <div className={line.available ? undefined : "bg-error-tint/40"}>
      <BasketLine
        className="px-1"
        name={line.name}
        size={line.unit}
        image={productImage(line.imageUrl, line.name)}
        unitPrice={line.unitPriceRwf}
        quantity={quantity}
        labels={{ remove: t.basket.remove, weekly: t.product.weekly, each: t.basket.each }}
        onRemove={() => change(0)}
        stepper={
          line.available ? (
            <QuantityStepper value={quantity} onChange={change} min={1} itemName={line.name} labels={t.stepper} />
          ) : (
            <Tag tone="error" icon="cross" label={t.basket.unavailableLine} />
          )
        }
      />
      {error && (
        <p role="alert" className="px-1 pb-3 text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}
