"use client";

import { useActionState, useId, useState } from "react";
import { Banner, BasketLine, Button, Price, TextField } from "@/components/orx";
import { placeOrder, type CheckoutState } from "@/lib/mall/actions";
import type { Basket, DeliveryZone } from "@/lib/mall/types";
import { fill, mallText, productImage } from "@/lib/mall/text";
import { formatRwf } from "@/lib/money";

/** WEB-006 delivery details and order summary. Payment follows on the order page. */
export function CheckoutForm({ basket, zones, phone }: { basket: Basket; zones: DeliveryZone[]; phone: string }) {
  const t = mallText();
  const c = t.checkout;
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);
  // One key per visit: a double submit or a retry after a lost response places one order.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [zoneId, setZoneId] = useState(state?.fields?.zoneId ?? "");
  const zone = zones.find((z) => z.id === zoneId);
  const zoneSelect = useId();
  const noteId = useId();

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <section aria-labelledby="delivery-h" className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5">
        <h2 id="delivery-h" className="text-title font-semibold text-fg">
          {c.delivery}
        </h2>
        {state?.error && (
          <Banner
            tone="error"
            action={
              state.unavailable ? (
                <Button href="/basket" variant="secondary">
                  {c.fixBasket}
                </Button>
              ) : undefined
            }
          >
            {state.error}
          </Banner>
        )}
        <div className="flex flex-col gap-2">
          <label htmlFor={zoneSelect} className="text-body-small font-semibold text-fg">
            {c.zone}
          </label>
          <select
            id={zoneSelect}
            name="zoneId"
            required
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            aria-describedby={`${zoneSelect}-hint`}
            className="min-h-touch w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          >
            <option value="" disabled>
              {c.chooseZone}
            </option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} · {formatRwf(z.feeRwf)}
              </option>
            ))}
          </select>
          <p id={`${zoneSelect}-hint`} className="text-caption text-fg-muted">
            {c.zoneHint}
          </p>
        </div>
        <TextField
          name="address"
          label={c.address}
          hint={c.addressHint}
          required
          minLength={5}
          maxLength={300}
          autoComplete="street-address"
          defaultValue={state?.fields?.address}
        />
        <TextField
          name="contactPhone"
          label={c.contactPhone}
          hint={c.contactPhoneHint}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          defaultValue={state?.fields?.contactPhone ?? phone}
        />
        <div className="flex flex-col gap-2">
          <label htmlFor={noteId} className="text-body-small font-semibold text-fg">
            {c.note}
          </label>
          <textarea
            id={noteId}
            name="note"
            rows={3}
            maxLength={500}
            defaultValue={state?.fields?.note}
            className="w-full rounded-sm border border-control-border bg-card px-4 py-3 text-body text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          />
        </div>
      </section>

      <aside aria-labelledby="summary-h" className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5 lg:sticky lg:top-[calc(var(--header-h)+6rem)]">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="summary-h" className="text-title font-semibold text-fg">
            {c.summary}
          </h2>
          <Button href="/basket" variant="tertiary">
            {c.editBasket}
          </Button>
        </div>
        <p className="text-caption text-fg-muted">{fill(c.items, { count: basket.itemCount })}</p>
        <ul className="max-h-72 overflow-y-auto border-t border-hairline">
          {basket.lines.map((l) => (
            <li key={l.productId}>
              <BasketLine
                name={l.name}
                size={l.unit}
                image={productImage(l.imageUrl, l.name)}
                unitPrice={l.unitPriceRwf}
                quantity={l.quantity}
                labels={{ remove: t.basket.remove, weekly: t.product.weekly, each: t.basket.each }}
                stepper={<span className="text-caption text-fg-muted tabular-nums">× {l.quantity}</span>}
              />
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 text-body">
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">{c.subtotal}</dt>
            <dd className="tabular-nums">{formatRwf(basket.subtotalRwf)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fg-muted">{c.deliveryFee}</dt>
            <dd className="tabular-nums">{zone ? formatRwf(zone.feeRwf) : c.chooseZoneFirst}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-hairline pt-3">
            <dt className="text-subtitle font-semibold">{c.total}</dt>
            <dd>
              <Price amount={basket.subtotalRwf + (zone?.feeRwf ?? 0)} />
            </dd>
          </div>
        </dl>
        <Button type="submit" fullWidth loading={pending}>
          {pending ? c.placing : c.place}
        </Button>
        <p className="text-caption text-fg-muted">{c.payNext}</p>
      </aside>
    </form>
  );
}
