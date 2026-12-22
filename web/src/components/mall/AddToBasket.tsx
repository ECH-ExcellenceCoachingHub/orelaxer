"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, QuantityStepper } from "@/components/orx";
import { setBasketQuantity } from "@/lib/mall/actions";
import { fill, mallText } from "@/lib/mall/text";
import { cn } from "@/lib/cn";

/**
 * "Add" button that turns into a quantity stepper once the item is in the
 * basket. The change shows at once; the server's basket replaces it when the
 * page re-renders. Signed-out shoppers are sent to sign in first.
 */
export function AddToBasket({
  productId,
  name,
  quantity,
  signedIn,
  returnTo,
  size = "compact",
}: {
  productId: string;
  name: string;
  quantity: number;
  signedIn: boolean;
  /** Where to come back to after signing in. */
  returnTo: string;
  size?: "compact" | "full";
}) {
  const t = mallText();
  const router = useRouter();
  const [shown, setShown] = useOptimistic(quantity);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const change = (next: number) => {
    if (!signedIn) {
      router.push(`/sign-in?next=${encodeURIComponent(returnTo)}`);
      return;
    }
    setError(null);
    startTransition(async () => {
      setShown(next);
      const res = await setBasketQuantity(productId, next);
      if (!res.ok) {
        if (res.reason === "signin") router.push(`/sign-in?next=${encodeURIComponent(returnTo)}`);
        else setError(res.message || t.basket.updateFailed);
      }
    });
  };

  return (
    <div className={cn("flex flex-col items-end gap-1", size === "full" && "items-stretch")} aria-busy={pending || undefined}>
      {shown > 0 ? (
        <QuantityStepper value={shown} onChange={change} itemName={name} labels={t.stepper} />
      ) : (
        <Button
          variant={size === "full" ? "primary" : "secondary"}
          icon="plus"
          onClick={() => change(1)}
          fullWidth={size === "full"}
          aria-label={size === "full" ? undefined : fill(t.product.addNamed, { name })}
        >
          {size === "full" ? t.product.addToBasket : t.product.add}
        </Button>
      )}
      <p role="status" className="text-caption text-error empty:hidden">
        {error}
      </p>
    </div>
  );
}
