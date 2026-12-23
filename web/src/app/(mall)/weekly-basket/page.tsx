import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { Banner, Button, Price, Skeleton, StatusChip, UiIcon } from "@/components/orx";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { getRecurringBaskets } from "@/lib/mall/account";
import { getSettings } from "@/lib/mall/catalogue";
import { fill, formatDay, mallText, weekdayName } from "@/lib/mall/text";

const t = mallText();
const w = t.weekly;

export const metadata: Metadata = { title: w.title, description: w.metaDescription };

/** WEB-007 weekly basket: how it works (WB-001) and the customer's baskets (WB-009). */
export default function WeeklyBasketPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex max-w-2xl flex-col gap-2">
        <h1 className="text-headline font-semibold text-fg">{w.title}</h1>
        <p className="text-body text-fg-muted">{w.intro}</p>
      </header>
      <ol className="grid gap-4 md:grid-cols-3">
        {w.steps.map((s, i) => (
          <li key={s.title} className="flex flex-col gap-2 rounded-md border border-hairline bg-card p-5">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-info-tint text-body-small font-semibold text-action">
              {i + 1}
            </span>
            <h2 className="text-subtitle font-semibold text-fg">{s.title}</h2>
            <p className="text-body-small text-fg-muted">{s.body}</p>
          </li>
        ))}
      </ol>
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-md" />}>
        <Baskets />
      </Suspense>
    </div>
  );
}

async function Baskets() {
  // Per request, never at build: the build must not depend on the API being up.
  await connection();
  const [settings, baskets] = await Promise.all([getSettings(), getRecurringBaskets()]);
  const deadline = <p className="text-caption text-fg-muted">{fill(w.deadlineExplained, { hours: settings.recurringCutoffHours })}</p>;
  if (!baskets) {
    return (
      <div className="flex flex-col gap-3">
        {deadline}
        <SignInPrompt next="/weekly-basket" title={w.start} hint={w.signedOutHint} />
      </div>
    );
  }
  return (
    <section aria-labelledby="yours-h" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="yours-h" className="text-title font-semibold text-fg">
            {w.yours}
          </h2>
          {deadline}
        </div>
        {settings.weeklyBasketsEnabled && (
          <Button href="/weekly-basket/new" icon="plus">
            {w.start}
          </Button>
        )}
      </div>
      {!settings.weeklyBasketsEnabled && <Banner tone="info">{w.unavailable}</Banner>}
      {baskets.length === 0 ? (
        <p className="text-body text-fg-muted">{w.none}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {baskets.map((b) => (
            <li key={b.id}>
              <Link
                href={`/weekly-basket/${b.id}`}
                className="flex flex-col gap-3 rounded-md border border-hairline bg-card p-4 hover:border-control-border focus-visible:outline-2 focus-visible:outline-focus sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-2">
                  <p className="text-subtitle font-semibold text-fg">
                    {b.name}
                    <span className="sr-only">, {w.open}</span>
                  </p>
                  <p className="text-caption text-fg-muted">
                    {fill(w.every, { frequency: w.frequency[b.frequency], day: weekdayName(b.deliveryDay) })} · {b.zone.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip kind="recurring" status={b.status} />
                    <span className="text-caption text-fg">{b.next ? fill(w.nextDelivery, { date: formatDay(b.next.deliveryDate) }) : w.noNext}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  {b.next && <Price amount={b.next.estimate.totalRwf} estimate />}
                  <UiIcon name="chevron-right" className="size-5 text-fg-muted" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
