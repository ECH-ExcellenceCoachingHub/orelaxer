"use client";

import Link from "next/link";
import { UiIcon } from "@/components/orx";
import { fill, mallText } from "@/lib/mall/text";
import { itemCount, useBasket } from "./basket-store";

/** Basket button in the Mall bar; the count comes from this browser's basket. */
export function BasketLink() {
  const t = mallText().nav;
  const count = itemCount(useBasket());
  return (
    <Link
      href="/basket"
      aria-label={fill(t.basketCount, { count })}
      className="relative inline-flex min-h-touch items-center gap-2 rounded-full bg-action px-3 text-button sm:px-4 text-fg-inverse hover:bg-action-pressed"
    >
      <UiIcon name="basket" className="size-5" />
      <span aria-hidden="true" className="hidden sm:inline">
        {t.basket}
      </span>
      <span aria-hidden="true" className="min-w-6 rounded-full bg-card px-1.5 text-center text-caption font-semibold text-action tabular-nums">
        {count}
      </span>
    </Link>
  );
}
