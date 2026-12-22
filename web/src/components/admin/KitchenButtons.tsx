"use client";

import { useState, useTransition } from "react";
import { setOrderStatus } from "@/lib/admin/actions";
import { adminText } from "@/lib/mall/text";
import type { OrderStatus } from "@/design-tokens/statuses";
import { statusMeta } from "@/design-tokens/statuses";
import { cn } from "@/lib/cn";

const STEPS = ["confirmed", "procuring", "packed"] as const;

/** Moves an order through confirmed → being sourced → packed. Delivery status is untouched. */
export function KitchenButtons({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const t = adminText().dispatch;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-1">
      <div role="group" aria-label={t.kitchen} className="flex flex-wrap gap-1">
        {STEPS.map((s) => {
          const current = s === status;
          return (
            <button
              key={s}
              type="button"
              disabled={pending || current}
              aria-pressed={current}
              onClick={() =>
                startTransition(async () => {
                  setError(null);
                  const res = await setOrderStatus(orderId, s);
                  if (res?.error) setError(res.error);
                })
              }
              className={cn(
                "min-h-touch rounded-full border px-3 text-caption focus-visible:outline-2 focus-visible:outline-focus",
                current ? "border-action bg-info-tint font-semibold text-action" : "border-control-border bg-card text-fg hover:bg-mist-white",
                pending && !current && "opacity-45",
              )}
            >
              {statusMeta("order", s).label}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="text-caption text-error">
          {error}
        </p>
      )}
    </div>
  );
}
