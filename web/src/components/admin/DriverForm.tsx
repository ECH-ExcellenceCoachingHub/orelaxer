"use client";

import { useActionState } from "react";
import { Button, TextField } from "@/components/orx";
import { addDriver } from "@/lib/admin/actions";
import { adminText } from "@/lib/mall/text";
import { FormMessage } from "./fields";

/** ADM-031: give a phone number the driver role. */
export function DriverForm() {
  const t = adminText();
  const d = t.drivers;
  const [state, action, pending] = useActionState(addDriver, null);
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="phone" label={d.phone} hint={d.phoneHint} type="tel" inputMode="tel" autoComplete="off" required />
        <TextField name="name" label={d.name} hint={d.nameHint} required minLength={2} maxLength={80} />
      </div>
      <div>
        <Button type="submit" icon="plus" loading={pending}>
          {pending ? t.saving : d.save}
        </Button>
      </div>
    </form>
  );
}
