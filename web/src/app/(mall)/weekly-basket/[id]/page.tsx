import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Banner, Button, EmptyState, Price, Skeleton, StatusChip } from "@/components/orx";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { BasketControls, NextDeliveryItems } from "@/components/mall/WeeklyActions";
import { getRecurringBasket } from "@/lib/mall/account";
import { fill, formatDateTime, formatDay, localPhone, mallText, weekdayName } from "@/lib/mall/text";
import { OPEN_PAYMENT_STATES, type RecurringDelivery } from "@/lib/mall/types";

const t = mallText();
const w = t.weekly;
const m = w.manage;

export const metadata: Metadata = { title: w.title, robots: { index: false } };

/** Manage one weekly basket: next delivery (WB-010/011/016), pause and cancel (WB-012/013), payments (WB-017). */
export default function WeeklyBasketDetail({ params, searchParams }: PageProps<"/weekly-basket/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
      <Body params={params} searchParams={searchParams} />
    </Suspense>
  );
}

/** Tomorrow in Kigali, "YYYY-MM-DD": the earliest end date for a pause. */
function tomorrowKigali(): string {
  const local = Date.now() + 2 * 3_600_000;
  return new Date(local - (local % 86_400_000) + 86_400_000).toISOString().slice(0, 10);
}

async function Body({ params, searchParams }: Pick<PageProps<"/weekly-basket/[id]">, "params" | "searchParams">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const basket = await getRecurringBasket(id);
  if (basket === undefined) return <SignInPrompt next={`/weekly-basket/${id}`} title={w.title} hint={w.signedOutHint} />;
  if (basket === null) return <EmptyState title={m.notFound} action={<Button href="/weekly-basket">{m.back}</Button>} />;
  const next = basket.next;
  const cancelled = basket.status === "cancelled";

  return (
    <div className="flex flex-col gap-6">
      <Button href="/weekly-basket" variant="tertiary" icon="chevron-left" className="self-start">
        {m.back}
      </Button>
      {query.created && next && (
        <div role="status">
          <Banner tone="success">{m.created}</Banner>
        </div>
      )}
      <header className="flex flex-col gap-2">
        <h1 className="text-headline font-semibold text-fg">{basket.name}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <StatusChip kind="recurring" status={basket.status} />
          <span className="text-body-small text-fg-muted">
            {fill(w.every, { frequency: w.frequency[basket.frequency], day: weekdayName(basket.deliveryDay) })} · {basket.zone.name}
          </span>
        </div>
      </header>

      {cancelled && <Banner tone="info">{m.cancelled}</Banner>}
      {basket.status === "paused" && basket.pausedUntil && (
        <Banner tone="recurring" title={fill(m.paused, { date: formatDay(basket.pausedUntil, true) })}>
          {m.pausedBody}
        </Banner>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="flex flex-col gap-6">
          {next && (
            <section aria-labelledby="next-h" className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2 id="next-h" className="text-caption font-semibold text-fg-muted uppercase">
                    {m.next}
                  </h2>
                  <p className="text-title font-semibold text-fg">{formatDay(next.deliveryDate, true)}</p>
                  {next.editable && <p className="text-body-small text-fg-muted">{fill(m.deadline, { date: formatDateTime(next.cutoffAt) })}</p>}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-caption text-fg-muted">{m.estimate}</span>
                  <Price amount={next.estimate.totalRwf} className="text-title" />
                </div>
              </div>
              {!next.editable && (
                <Banner tone="info" title={m.locked}>
                  {m.lockedBody}
                </Banner>
              )}
              {next.customised && <p className="text-caption font-semibold text-kivu-teal">{m.onlyThis}</p>}
              <NextDeliveryItems key={`${next.id}-${next.items.map((i) => `${i.productId}:${i.quantity}`).join(",")}`} basketId={basket.id} delivery={next} t={m} />
              <p className="text-caption text-fg-muted">{m.estimateNote}</p>
            </section>
          )}

          <section aria-labelledby="history-h" className="flex flex-col gap-3">
            <h2 id="history-h" className="text-title font-semibold text-fg">
              {m.history}
            </h2>
            {basket.past.length === 0 ? (
              <p className="text-body-small text-fg-muted">{m.noHistory}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {basket.past.map((d) => (
                  <PastDelivery key={d.id} d={d} />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5">
          <dl className="flex flex-col gap-3 text-body-small">
            <div>
              <dt className="font-semibold text-fg">{m.schedule}</dt>
              <dd className="text-fg-muted">{fill(w.every, { frequency: w.frequency[basket.frequency], day: weekdayName(basket.deliveryDay) })}</dd>
            </div>
            <div>
              <dt className="font-semibold text-fg">{m.deliverTo}</dt>
              <dd className="text-fg-muted">
                {basket.address}
                <br />
                {basket.zone.name}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-fg">{m.driverCalls}</dt>
              <dd className="text-fg-muted tabular-nums">{localPhone(basket.contactPhone)}</dd>
            </div>
          </dl>
          {!cancelled && <BasketControls basketId={basket.id} paused={basket.status === "paused"} minPauseDate={tomorrowKigali()} t={m} />}
        </aside>
      </div>
    </div>
  );
}

function PastDelivery({ d }: { d: RecurringDelivery }) {
  const reason = d.reason && d.reason in m.reasons ? m.reasons[d.reason as keyof typeof m.reasons] : null;
  const canPay = d.order && d.order.status !== "cancelled" && OPEN_PAYMENT_STATES.includes(d.order.paymentStatus);
  return (
    <li className="flex flex-col gap-2 rounded-md border border-hairline bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body font-semibold text-fg">{formatDay(d.deliveryDate, true)}</p>
        <StatusChip kind="recurringDelivery" status={d.status} />
      </div>
      {reason && <p className="text-caption text-fg-muted">{reason}</p>}
      {d.leftOut.length > 0 && <p className="text-caption text-fg-muted">{fill(m.leftOut, { items: d.leftOut.join(", ") })}</p>}
      {d.order && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/orders/${d.order.id}`} className="text-body-small font-semibold text-action underline-offset-4 hover:underline">
              {fill(m.viewOrder, { number: d.order.number })}
            </Link>
            <StatusChip kind="payment" status={d.order.paymentStatus} />
          </div>
          <div className="flex items-center gap-3">
            <Price amount={d.order.totalRwf} />
            {canPay && (
              <Button href={`/orders/${d.order.id}`} variant="primary">
                {m.payNow}
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
