import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RunCard } from "@/components/admin/RunCard";
import { RunPlanner } from "@/components/admin/RunPlanner";
import { Button, EmptyState, Skeleton, UiIcon } from "@/components/orx";
import { getDispatchBoard } from "@/lib/mall/account";
import { addDays, adminText, fill, formatDay } from "@/lib/mall/text";

const t = adminText();
const d = t.dispatch;

export const metadata: Metadata = { title: d.title };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** ADM-029 to ADM-035: the day's ready orders, and the trips planned for it. */
export default function DispatchPage({ searchParams }: PageProps<"/admin/dispatch">) {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{d.title}</h1>
        <p className="text-body-small text-fg-muted">{d.intro}</p>
      </header>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <Board searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Board({ searchParams }: Pick<PageProps<"/admin/dispatch">, "searchParams">) {
  const { date: raw } = await searchParams;
  const asked = typeof raw === "string" && DAY.test(raw) ? raw : undefined;
  const board = await getDispatchBoard(asked);
  if (!board) return null;
  const dayLink = (day: string) => `/admin/dispatch?date=${day}`;
  const plannable = board.drivers;

  return (
    <>
      <nav aria-label={d.day} className="flex flex-wrap items-center gap-2">
        <Link
          href={dayLink(addDays(board.date, -1))}
          aria-label={d.previous}
          className="grid size-touch place-items-center rounded-sm text-action hover:bg-info-tint focus-visible:outline-2 focus-visible:outline-focus"
        >
          <UiIcon name="chevron-left" className="size-5" />
        </Link>
        <p className="min-w-48 text-center text-subtitle font-semibold text-fg" aria-live="polite">
          {formatDay(board.date, true)}
        </p>
        <Link
          href={dayLink(addDays(board.date, 1))}
          aria-label={d.next}
          className="grid size-touch place-items-center rounded-sm text-action hover:bg-info-tint focus-visible:outline-2 focus-visible:outline-focus"
        >
          <UiIcon name="chevron-right" className="size-5" />
        </Link>
        <form action="/admin/dispatch" className="flex items-center gap-2">
          <label className="sr-only" htmlFor="dispatch-day">
            {d.day}
          </label>
          <input
            id="dispatch-day"
            type="date"
            name="date"
            defaultValue={board.date}
            className="min-h-touch rounded-sm border border-control-border bg-card px-3 text-body-small text-fg focus:border-focus focus:outline-2 focus:-outline-offset-1 focus:outline-focus"
          />
          <Button type="submit" variant="secondary">
            {d.show}
          </Button>
        </form>
        {asked && (
          <Button href="/admin/dispatch" variant="tertiary">
            {d.today}
          </Button>
        )}
      </nav>

      <section aria-labelledby="ready-h" className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5">
        <h2 id="ready-h" className="text-title font-semibold text-fg">
          {fill(d.ready, { count: board.ready.length })}
        </h2>
        {board.ready.length === 0 ? (
          <p className="text-body-small text-fg-muted">{d.readyEmpty}</p>
        ) : plannable.length === 0 ? (
          <EmptyState icon="truck" title={d.noDrivers} action={<Button href="/admin/drivers">{d.addDrivers}</Button>} />
        ) : (
          <RunPlanner key={board.date} date={board.date} ready={board.ready} drivers={plannable} />
        )}
      </section>

      <section aria-labelledby="runs-h" className="flex flex-col gap-4">
        <h2 id="runs-h" className="text-title font-semibold text-fg">
          {fill(d.runs, { count: board.runs.length })}
        </h2>
        {board.runs.length === 0 ? (
          <p className="text-body-small text-fg-muted">{d.runsEmpty}</p>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {board.runs.map((r) => (
              <RunCard key={r.id} run={r} ready={board.ready} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
