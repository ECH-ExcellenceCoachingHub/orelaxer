"use client";

import { useActionState } from "react";
import { Button, TextField } from "@/components/orx";
import { saveZone } from "@/lib/admin/actions";
import type { AdminZone } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { CheckField, DayPicker, FormMessage } from "./fields";

/** ADM-027: one zone's name, fee, delivery days and visibility. */
export function ZoneForm({ zone, days, t }: { zone: AdminZone | null; days: { value: number; label: string }[]; t: typeof adminEn }) {
  const [state, action, pending] = useActionState(saveZone.bind(null, zone?.id ?? null), null);
  const z = t.zones;
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <TextField name="name" label={z.name} hint={z.nameHint} required minLength={2} maxLength={80} defaultValue={zone?.name ?? ""} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="feeRwf" label={z.fee} type="number" inputMode="numeric" min={0} required defaultValue={zone?.feeRwf ?? ""} />
        <TextField name="sortOrder" label={z.sortOrder} type="number" inputMode="numeric" min={0} defaultValue={zone?.sortOrder ?? 0} />
      </div>
      <DayPicker name="deliveryDays" legend={z.days} hint={z.daysHint} days={days} selected={zone?.deliveryDays ?? []} />
      <CheckField name="active" label={z.active} defaultChecked={zone?.active ?? true} />
      <div>
        <Button type="submit" loading={pending}>
          {pending ? t.saving : zone ? z.save : z.create}
        </Button>
      </div>
    </form>
  );
}
