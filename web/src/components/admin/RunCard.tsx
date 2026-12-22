import { StatusChip } from "@/components/orx";
import { deleteRun } from "@/lib/admin/actions";
import type { DeliveryRun, Stop, StopOrder } from "@/lib/mall/types";
import { adminText, fill, formatTime, localPhone, mapsLink } from "@/lib/mall/text";
import { ConfirmAction } from "./ConfirmAction";
import { RunStopsEditor } from "./RunStopsEditor";

const t = adminText();

/** One driver's trip for the day: its stops and, once started, each stop's result. */
export function RunCard({ run, ready }: { run: DeliveryRun; ready: StopOrder[] }) {
  const d = t.dispatch;
  const done = run.stops.filter((s) => s.outcome).length;
  const who = run.driver.name ?? localPhone(run.driver.phone);
  return (
    <article aria-label={who} className="flex flex-col gap-4 rounded-md border border-hairline bg-card p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-subtitle font-semibold text-fg">{who}</h3>
          <p className="text-caption text-fg-muted tabular-nums">
            {localPhone(run.driver.phone)} · {fill(d.stops, { done, total: run.stops.length })}
            {run.startedAt && <> · {fill(d.started, { time: formatTime(run.startedAt) })}</>}
            {run.finishedAt && <> · {fill(d.finished, { time: formatTime(run.finishedAt) })}</>}
          </p>
          {run.lastLocation && run.status === "on_trip" && <LastLocation run={run} />}
        </div>
        <StatusChip kind="trip" status={run.status} />
      </header>
      {run.status === "planned" ? (
        <>
          <RunStopsEditor runId={run.id} stops={run.stops} ready={ready} />
          <div>
            <ConfirmAction
              label={d.deleteRun}
              question={d.deleteConfirm}
              confirmLabel={d.deleteRun}
              keepLabel={t.zones.cancel}
              icon="trash"
              action={deleteRun.bind(null, run.id)}
            />
          </div>
        </>
      ) : (
        <StopList stops={run.stops} />
      )}
    </article>
  );
}

export function LastLocation({ run }: { run: DeliveryRun }) {
  const p = run.lastLocation;
  if (!p) return null;
  return (
    <p className="text-caption text-fg-muted">
      {fill(t.dispatch.lastSeen, { time: formatTime(p.recordedAt) })} ·{" "}
      <a href={mapsLink(p.lat, p.lng)} target="_blank" rel="noreferrer" className="font-semibold text-action underline-offset-4 hover:underline">
        {t.dispatch.openMap}
      </a>
    </p>
  );
}

/** Stops of a started or finished trip, with what happened at each. */
export function StopList({ stops }: { stops: Stop[] }) {
  return (
    <ol className="flex flex-col divide-y divide-hairline rounded-md border border-hairline">
      {stops.map((s) => (
        <li key={s.id} className="flex items-start gap-3 p-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mist-white text-body-small font-semibold text-fg tabular-nums">
            {s.position}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-body-small font-semibold text-fg">
              {s.order.number} · {s.order.customerName ?? localPhone(s.order.contactPhone)}
            </span>
            <span className="text-caption text-fg-muted">{s.order.address}</span>
            <span className="text-caption text-fg">{outcome(s)}</span>
          </div>
          <StatusChip kind="delivery" status={s.order.deliveryStatus} />
        </li>
      ))}
    </ol>
  );
}

function outcome(s: Stop): string | null {
  const d = t.dispatch;
  if (s.outcome === "delivered" && s.completedAt) {
    return [fill(d.delivered, { time: formatTime(s.completedAt) }), s.codeChecked ? d.codeChecked : null].filter(Boolean).join(" · ");
  }
  if (s.outcome === "failed")
    return (
      fill(d.failed, {
        reason: s.failReason ? t.failReasons[s.failReason] : "",
      }) + (s.note ? ` (“${s.note}”)` : "")
    );
  if (s.arrivedAt) return fill(d.arrived, { time: formatTime(s.arrivedAt) });
  return null;
}
