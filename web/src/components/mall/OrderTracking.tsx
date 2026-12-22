import { Banner, DeliveryTimeline, type TimelineStep } from "@/components/orx";
import { AutoRefresh } from "@/components/ui/AutoRefresh";
import type { Tracking } from "@/lib/mall/types";
import { fill, formatDateTime, formatTime, localPhone, mallText, mapsLink } from "@/lib/mall/text";

const t = mallText().track;

/** Delivery states in which the page keeps itself up to date. */
const LIVE = ["scheduled", "assigned", "out_for_delivery"];

/** WEB-008, DL-010 to DL-018: where a paid order is, the driver, and the code for the door. */
export function OrderTracking({ tracking }: { tracking: Tracking }) {
  const missed = tracking.deliveryStatus === "failed_attempt" || tracking.deliveryStatus === "returned";
  const firstOpen = tracking.timeline.findIndex((s) => !s.done);
  const steps: TimelineStep[] = tracking.timeline.map((s, i) => ({
    label: t.steps[s.key],
    detail: s.at ? formatDateTime(s.at) : undefined,
    state: s.done ? "done" : i === firstOpen ? (missed ? "problem" : "current") : "upcoming",
  }));
  const driverName = tracking.driver?.name ?? t.driverFallback;

  return (
    <section aria-labelledby="track-h" className="flex flex-col gap-5 rounded-md border border-hairline bg-card p-5">
      <h2 id="track-h" className="text-title font-semibold text-fg">
        {t.title}
      </h2>
      {LIVE.includes(tracking.deliveryStatus) && <AutoRefresh seconds={30} />}

      {tracking.deliveryStatus === "failed_attempt" && (
        <Banner tone="error" title={t.failedTitle}>
          {fill(t.failedBody, {
            reason: t.failReasons[tracking.failReason ?? "other"],
          })}
        </Banner>
      )}
      {tracking.deliveryStatus === "returned" && <Banner tone="warning">{t.returned}</Banner>}

      {tracking.deliveryCode && (
        <div className="flex flex-col gap-2 rounded-md border border-action bg-info-tint p-4">
          <p className="text-body-small font-semibold text-fg">{t.codeTitle}</p>
          <p className="text-headline font-semibold tracking-widest text-fg tabular-nums">{tracking.deliveryCode}</p>
          <p className="text-caption text-fg-muted">{t.codeBody}</p>
        </div>
      )}

      {tracking.driver && (
        <div className="flex flex-col gap-2">
          <p className="text-body-small font-semibold text-fg">{t.driver}</p>
          <p className="text-body text-fg">
            {driverName} ·{" "}
            <a href={`tel:${tracking.driver.phone}`} className="font-semibold text-action underline-offset-4 hover:underline">
              {fill(t.call, { name: localPhone(tracking.driver.phone) })}
            </a>
          </p>
          {tracking.trip && <TripLine trip={tracking.trip} />}
          <p className="text-caption text-fg-muted">{t.refreshing}</p>
        </div>
      )}

      <DeliveryTimeline steps={steps} label={t.title} />
    </section>
  );
}

function TripLine({ trip }: { trip: NonNullable<Tracking["trip"]> }) {
  if (trip.state === "not_started") return <p className="text-body-small text-fg">{t.notStarted}</p>;
  if (trip.state === "paused") {
    return (
      <p className="text-body-small text-fg">
        {fill(t.paused, {
          time: trip.lastSeenAt ? formatTime(trip.lastSeenAt) : "—",
        })}
      </p>
    );
  }
  if (trip.state === "on_the_way") {
    return <p className="text-body-small text-fg">{trip.stopsBefore === 1 ? t.oneStopBefore : fill(t.stopsBefore, { count: trip.stopsBefore })}</p>;
  }
  return (
    <div className="flex flex-col gap-1">
      <p className="text-body-small font-semibold text-fg">{t.next}</p>
      {trip.position && (
        <p className="text-caption text-fg-muted">
          <a
            href={mapsLink(trip.position.lat, trip.position.lng)}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-action underline-offset-4 hover:underline"
          >
            {t.whereNow}
          </a>{" "}
          · {fill(t.updated, { time: formatTime(trip.position.recordedAt) })}
        </p>
      )}
    </div>
  );
}
