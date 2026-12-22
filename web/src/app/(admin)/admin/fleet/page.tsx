import type { Metadata } from "next";
import { Suspense } from "react";
import { FleetMap } from "@/components/admin/FleetMap";
import { StopList } from "@/components/admin/RunCard";
import { EmptyState, Skeleton, StatusChip } from "@/components/orx";
import { AutoRefresh } from "@/components/ui/AutoRefresh";
import { getFleet } from "@/lib/mall/account";
import { adminText, fill, formatTime, localPhone, mapsLink } from "@/lib/mall/text";
import { isStale } from "@/lib/admin/dispatch";

const t = adminText();
const f = t.fleet;

export const metadata: Metadata = { title: f.title };

/** ADM-055: drivers on the road now and their last reported position. */
export default function FleetPage() {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{f.title}</h1>
        <p className="text-body-small text-fg-muted">{f.intro}</p>
      </header>
      <AutoRefresh seconds={30} />
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-md" />}>
        <Fleet />
      </Suspense>
    </>
  );
}

async function Fleet() {
  const runs = await getFleet();
  if (!runs) return null;
  if (runs.length === 0)
    return (
      <EmptyState icon="truck" title={f.empty}>
        {f.emptyHint}
      </EmptyState>
    );

  const pins = runs.flatMap((r) => {
    const p = r.lastLocation;
    if (!p) return [];
    const name = r.driver.name ?? localPhone(r.driver.phone);
    return [
      {
        id: r.id,
        name,
        lat: p.lat,
        lng: p.lng,
        stale: isStale(p.recordedAt),
        label: fill(f.pin, { name, time: formatTime(p.recordedAt) }),
      },
    ];
  });

  return (
    <>
      {pins.length > 0 && <FleetMap pins={pins} label={f.map} />}
      <div className="grid gap-4 xl:grid-cols-2">
        {runs.map((run) => {
          const who = run.driver.name ?? localPhone(run.driver.phone);
          const next = run.stops.find((s) => !s.outcome);
          const p = run.lastLocation;
          return (
            <article key={run.id} aria-label={who} className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="text-subtitle font-semibold text-fg">{who}</h2>
                  <p className="text-caption text-fg-muted tabular-nums">
                    <a href={`tel:${run.driver.phone}`} className="font-semibold text-action underline-offset-4 hover:underline">
                      {f.call} {localPhone(run.driver.phone)}
                    </a>
                    {run.startedAt && (
                      <>
                        {" "}
                        ·{" "}
                        {fill(t.dispatch.started, {
                          time: formatTime(run.startedAt),
                        })}
                      </>
                    )}
                  </p>
                </div>
                <StatusChip kind="trip" status={run.status} />
              </header>
              <p className="text-body-small text-fg">
                {!p ? (
                  f.noSignal
                ) : (
                  <>
                    <span className={isStale(p.recordedAt) ? "font-semibold text-error" : undefined}>
                      {fill(isStale(p.recordedAt) ? f.stale : t.dispatch.lastSeen, { time: formatTime(p.recordedAt) })}
                    </span>{" "}
                    ·{" "}
                    <a href={mapsLink(p.lat, p.lng)} target="_blank" rel="noreferrer" className="font-semibold text-action underline-offset-4 hover:underline">
                      {t.dispatch.openMap}
                    </a>
                  </>
                )}
              </p>
              <p className="text-body-small text-fg">
                <span className="font-semibold">{f.next}: </span>
                {next ? `${next.order.number} · ${next.order.address}` : f.allDone}
              </p>
              <StopList stops={run.stops} />
            </article>
          );
        })}
      </div>
    </>
  );
}
