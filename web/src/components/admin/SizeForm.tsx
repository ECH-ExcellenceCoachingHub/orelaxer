"use client";

import { useActionState } from "react";
import { Button, TextField } from "@/components/orx";
import { saveSize } from "@/lib/admin/actions";
import type { AdminProduct } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { CheckField, FormMessage } from "./fields";

/** Adds a size to product `mainId` (size null), or edits one size: amount, price and stock. */
export function SizeForm({ mainId, size, t }: { mainId: string; size: AdminProduct | null; t: typeof adminEn }) {
  const [state, action, pending] = useActionState(saveSize.bind(null, mainId, size?.id ?? null), null);
  const p = t.products;
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField name="unit" label={p.sizeUnit} hint={p.sizeUnitHint} required maxLength={40} defaultValue={size?.unit ?? ""} />
        <TextField name="unitRw" label={p.sizeUnitRw} hint={p.unitRwHint} lang="rw" maxLength={40} defaultValue={size?.unitRw ?? ""} />
        <TextField
          name="priceRwf"
          label={p.priceRwf}
          hint={p.priceHint}
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          defaultValue={size?.priceRwf ?? ""}
        />
      </div>
      <CheckField name="inStock" label={p.inStockField} hint={p.inStockHint} defaultChecked={size?.inStock ?? true} />
      {size && <CheckField name="active" label={p.showSize} hint={p.activeHint} defaultChecked={size.active} />}
      <div>
        <Button type="submit" loading={pending} icon={size ? undefined : "plus"}>
          {pending ? t.saving : size ? p.saveSize : p.addSize}
        </Button>
      </div>
    </form>
  );
}
