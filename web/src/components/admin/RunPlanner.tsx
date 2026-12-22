"use client";

import { useActionState, useId } from "react";
import { Button, StatusChip } from "@/components/orx";
import { createRun } from "@/lib/admin/actions";
import type { AdminDriver, StopOrder } from "@/lib/mall/types";
import { adminText, fill, formatDay, localPhone } from "@/lib/mall/text";
import { formatRwf } from "@/lib/money";
import { FormMessage } from "./fields";
import { KitchenButtons } from "./KitchenButtons";

const MISSED = ["failed_attempt", "returned"];

/** ADM-029/030/035: tick ready orders, choose a driver, plan a trip. Stops keep list order. */
export function RunPlanner({ date, ready, drivers }: { date: string; ready: StopOrder[]; drivers: AdminDriver[] }) {
  const t = adminText().dispatch;
  const selectId = useId();
  const [state, action, pending] = useActionState(createRun.bind(null, date), null);

  const zones = new Map<string, StopOrder[]>();
  for (const o of ready) zones.set(o.zoneName, [...(zones.get(o.zoneName) ?? []), o]);

  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      {[...zones].map(([zone, orders]) => (
        <fieldset key={zone} className="flex flex-col gap-2">
          <legend className="mb-2 text-subtitle font-semibold text-fg">{zone}</legend>
          <ul className="flex flex-col divide-y divide-hairline rounded-md border border-hairline">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <label className="flex flex-1 cursor-pointer gap-3">
                  <input type="checkbox" name="orderIds" value={o.id} className="mt-1 size-5 shrink-0 accent-action" />
                  <span className="flex flex-col gap-1">
                    <span className="text-body-small font-semibold text-fg">
                      {o.number} · {o.customerName ?? localPhone(o.contactPhone)}
                    </span>
                    <span className="text-caption text-fg-muted">{o.address}</span>
                    <span className="text-caption text-fg-muted tabular-nums">
                      {fill(t.items, { count: o.itemCount })} · {formatRwf(o.totalRwf)} · {localPhone(o.contactPhone)}
                      {o.deliveryDate && <> · {fill(t.due, { date: formatDay(o.deliveryDate) })}</>}
                    </span>
                    {o.note && <span className="text-caption text-fg">“{o.note}”</span>}
                    {MISSED.includes(o.deliveryStatus) && (
                      <span className="flex flex-wrap items-center gap-2">
                        <StatusChip kind="delivery" status={o.deliveryStatus} />
                        <span className="text-caption text-fg-muted">{t.missed}</span>
                      </span>
                    )}
                  </span>
                </label>
                <KitchenButtons orderId={o.id} status={o.status} />
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      <div className="flex flex-col gap-3 rounded-md border border-hairline bg-mist-white p-4 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <label htmlFor={selectId} className="text-body-small font-semibold text-fg">
            {t.driver}
          </label>
          <select
            id={selectId}
            name="driverId"
            required
            defaultValue=""
            className="min-h-touch w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          >
            <option value="" disabled>
              {t.choose}
            </option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {fill(t.driverBusy, {
                  name: d.name ?? localPhone(d.phone),
                  runs: d.runsToday,
                })}
              </option>
            ))}
          </select>
          <p className="text-caption text-fg-muted">{t.planHint}</p>
        </div>
        <Button type="submit" icon="truck" loading={pending}>
          {t.plan}
        </Button>
      </div>
    </form>
  );
}
