"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/orx";
import { ORDER_STATUSES } from "@/design-tokens/statuses";
import { saveWebOrder } from "@/lib/admin/actions";
import type { WebOrder } from "@/lib/mall/types";
import type { adminEn } from "@/i18n/dictionaries/admin-en";
import { FormMessage } from "./fields";

/** A website order's status and the staff note. */
export function WebOrderForm({ order, t }: { order: WebOrder; t: typeof adminEn }) {
  const [state, action, pending] = useActionState(saveWebOrder.bind(null, order.id), null);
  const w = t.webOrders;
  const statusId = useId();
  const noteId = useId();
  const control =
    "w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus";
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <div className="flex flex-col gap-2">
        <label htmlFor={statusId} className="text-body-small font-semibold text-fg">
          {w.status}
        </label>
        <select id={statusId} name="status" defaultValue={order.status} aria-describedby={`${statusId}-hint`} className={`min-h-touch ${control}`}>
          {ORDER_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <p id={`${statusId}-hint`} className="text-caption text-fg-muted">
          {w.statusHint}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={noteId} className="text-body-small font-semibold text-fg">
          {w.staffNote}
        </label>
        <textarea id={noteId} name="staffNote" rows={4} maxLength={1000} defaultValue={order.staffNote ?? ""} className={control} />
      </div>
      <div>
        <Button type="submit" loading={pending}>
          {pending ? t.saving : w.save}
        </Button>
      </div>
    </form>
  );
}
