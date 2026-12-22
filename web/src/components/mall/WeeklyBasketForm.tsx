"use client";

import { useActionState, useId, useMemo, useState } from "react";
import { Banner, Button, Price, QuantityStepper, TextField } from "@/components/orx";
import type { mallEn } from "@/i18n/dictionaries/mall-en";
import { cn } from "@/lib/cn";
import { previewFirstDelivery } from "@/lib/mall/schedule";
import { fill, formatDateTime, formatDay } from "@/lib/mall/text";
import type { DeliveryZone, Frequency, Product } from "@/lib/mall/types";
import { createWeeklyBasket, updateWeeklyBasket } from "@/lib/mall/weekly-actions";

type Strings = (typeof mallEn)["weekly"];

export type WeeklyFormValues = {
  name: string;
  frequency: Frequency;
  zoneId: string;
  deliveryDay: number | null;
  address: string;
  contactPhone: string;
  note: string;
  items: Record<string, number>;
};

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "four_weekly"];
const field =
  "min-h-touch w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus";

/**
 * WB-002 to WB-008 (create) and the basket editor. Items, zone and day are
 * client state; the summary previews the first delivery and an estimate at
 * today's prices. The API checks everything again.
 */
export function WeeklyBasketForm({
  basketId,
  initial,
  zones,
  products,
  cutoffHours,
  now,
  dayNames,
  t,
}: {
  /** Set when editing. */
  basketId?: string;
  initial: WeeklyFormValues;
  zones: DeliveryZone[];
  products: Product[];
  cutoffHours: number;
  /** Server time (ms) when the page rendered, for the first-delivery preview. */
  now: number;
  /** Index 1..7 → weekday name. */
  dayNames: string[];
  t: Strings;
}) {
  const f = t.form;
  const action = basketId ? updateWeeklyBasket.bind(null, basketId, f) : createWeeklyBasket.bind(null, f);
  const [state, formAction, pending] = useActionState(action, null);
  const [items, setItems] = useState(initial.items);
  const [zoneId, setZoneId] = useState(initial.zoneId);
  const [day, setDay] = useState<number | null>(initial.deliveryDay);
  const [query, setQuery] = useState("");
  const ids = { zone: useId(), day: useId(), freq: useId(), note: useId(), search: useId() };

  const zone = zones.find((z) => z.id === zoneId);
  const days = zone?.deliveryDays ?? [];
  const chosenDay = day !== null && days.includes(day) ? day : null;
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const chosen = Object.entries(items)
    .filter(([, q]) => q > 0)
    .map(([id, quantity]) => ({ product: byId.get(id), quantity }))
    .filter((c): c is { product: Product; quantity: number } => !!c.product);
  const subtotal = chosen.filter((c) => c.product.inStock).reduce((sum, c) => sum + c.product.priceRwf * c.quantity, 0);
  const count = chosen.reduce((n, c) => n + c.quantity, 0);
  const first = !basketId && chosenDay ? previewFirstDelivery(now, chosenDay, cutoffHours) : null;
  const shown = query.trim() ? products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())) : products;
  const setQty = (id: string, q: number) => setItems((prev) => ({ ...prev, [id]: q }));

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <input type="hidden" name="items" value={JSON.stringify(chosen.map((c) => ({ productId: c.product.id, quantity: c.quantity })))} />
      <input type="hidden" name="deliveryDay" value={chosenDay ?? ""} />

      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5">
          <TextField name="name" label={f.name} hint={f.nameHint} required minLength={2} maxLength={60} defaultValue={initial.name} />

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-body-small font-semibold text-fg">{f.howOften}</legend>
            <div className="flex flex-wrap gap-2">
              {FREQUENCIES.map((fr) => (
                <label key={fr} className={chip}>
                  <input type="radio" name="frequency" value={fr} defaultChecked={initial.frequency === fr} className="size-4 accent-action" />
                  {t.frequency[fr]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            <label htmlFor={ids.zone} className="text-body-small font-semibold text-fg">
              {f.zone}
            </label>
            <select id={ids.zone} name="zoneId" value={zoneId} onChange={(e) => setZoneId(e.target.value)} aria-describedby={`${ids.zone}-hint`} className={field}>
              <option value="">{f.chooseZone}</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
            <p id={`${ids.zone}-hint`} className="text-caption text-fg-muted">
              {f.zoneHint}
            </p>
          </div>

          <fieldset className="flex flex-col gap-2" aria-describedby={`${ids.day}-hint`}>
            <legend className="mb-2 text-body-small font-semibold text-fg">{f.day}</legend>
            {days.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {days.map((d) => (
                  <label key={d} className={chip}>
                    <input type="radio" name="dayChoice" checked={chosenDay === d} onChange={() => setDay(d)} className="size-4 accent-action" />
                    {dayNames[d]}
                  </label>
                ))}
              </div>
            )}
            <p id={`${ids.day}-hint`} className="text-caption text-fg-muted">
              {!zone ? f.chooseZoneFirst : days.length === 0 ? f.noDays : f.dayHint}
            </p>
          </fieldset>

          <TextField name="address" label={f.address} hint={f.addressHint} required minLength={5} maxLength={300} autoComplete="street-address" defaultValue={initial.address} />
          <TextField name="contactPhone" label={f.phone} hint={f.phoneHint} type="tel" autoComplete="tel" defaultValue={initial.contactPhone} />
          <div className="flex flex-col gap-2">
            <label htmlFor={ids.note} className="text-body-small font-semibold text-fg">
              {f.note}
            </label>
            <textarea id={ids.note} name="note" rows={2} maxLength={500} defaultValue={initial.note} className={field} />
          </div>
        </section>

        <section aria-labelledby={`${ids.search}-h`} className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5">
          <div className="flex flex-col gap-1">
            <h2 id={`${ids.search}-h`} className="text-title font-semibold text-fg">
              {f.items}
            </h2>
            <p className="text-caption text-fg-muted">{f.itemsHint}</p>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={ids.search} className="sr-only">
              {f.search}
            </label>
            <input id={ids.search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={f.search} className={field} />
          </div>
          <ul className="flex max-h-[32rem] flex-col overflow-y-auto">
            {shown.map((p) => {
              const q = items[p.id] ?? 0;
              return (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline py-3 first:border-t-0">
                  <div className="flex min-w-0 flex-col">
                    <span className="text-body font-semibold text-fg">{p.name}</span>
                    <span className="text-caption text-fg-muted">
                      {p.unit} · <Price amount={p.priceRwf} className="text-caption" />
                    </span>
                    {!p.inStock && <span className="text-caption text-warning">{f.outOfStock}</span>}
                  </div>
                  {q > 0 ? (
                    <QuantityStepper value={q} onChange={(n) => setQty(p.id, n)} itemName={p.name} />
                  ) : (
                    <Button type="button" variant="secondary" icon="plus" onClick={() => setQty(p.id, 1)} aria-label={`${f.add} ${p.name}`}>
                      {f.add}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <aside className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5 lg:sticky lg:top-[calc(var(--header-h)+6rem)]">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-title font-semibold text-fg">{f.summary}</h2>
          <span className="text-caption text-fg-muted">{fill(f.itemCount, { count })}</span>
        </div>
        {first && (
          <div className="rounded-sm bg-info-tint p-3">
            <p className="text-caption text-fg-muted">{f.firstDelivery}</p>
            <p className="text-subtitle font-semibold text-fg">{formatDay(first.date, true)}</p>
            <p className="text-caption text-fg-muted">{fill(f.deadline, { date: formatDateTime(first.cutoffAt) })}</p>
          </div>
        )}
        <dl className="flex flex-col gap-2 text-body">
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">{f.subtotal}</dt>
            <dd>
              <Price amount={subtotal} />
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">{f.fee}</dt>
            <dd>{zone ? <Price amount={zone.feeRwf} /> : "—"}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-hairline pt-2 font-semibold">
            <dt>{f.total}</dt>
            <dd>
              <Price amount={subtotal + (zone?.feeRwf ?? 0)} />
            </dd>
          </div>
        </dl>
        <p className="text-caption text-fg-muted">{f.estimateNote}</p>
        <div role="alert">{state?.error && <Banner tone="error">{state.error}</Banner>}</div>
        <Button type="submit" fullWidth loading={pending} disabled={chosen.length === 0}>
          {pending ? f.saving : basketId ? f.save : f.create}
        </Button>
        <Button href={basketId ? `/weekly-basket/${basketId}` : "/weekly-basket"} variant="tertiary" fullWidth>
          {f.cancel}
        </Button>
      </aside>
    </form>
  );
}

const chip = cn(
  "flex min-h-touch cursor-pointer items-center gap-2 rounded-sm border border-control-border bg-card px-3 text-body-small text-fg",
  "has-checked:border-action has-checked:bg-info-tint has-focus-visible:outline-2 has-focus-visible:outline-focus",
);
