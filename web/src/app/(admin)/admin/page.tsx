import { Suspense } from "react";
import { Banner, Button, Kpi, Skeleton } from "@/components/orx";
import { getAdminRecurring, getAdminZones } from "@/lib/mall/account";
import { adminText } from "@/lib/mall/text";

const t = adminText();

/** ADM-002 overview, limited to what phase 3 manages. */
export default function AdminOverview() {
  return (
    <>
      <h1 className="text-headline font-semibold text-fg">{t.overview.title}</h1>
      <Suspense fallback={<Skeleton className="h-32 w-full rounded-md" />}>
        <OverviewBody />
      </Suspense>
    </>
  );
}

const count = (n: number, max: number) => (n >= max ? `${max}+` : String(n));

/** Baskets whose next delivery day starts within 7 days (Kigali). */
function dueWithinWeek(baskets: { next: { deliveryDate: string } | null }[]): number {
  const weekAhead = Date.now() + 7 * 86_400_000;
  return baskets.filter((b) => b.next && new Date(`${b.next.deliveryDate}T00:00:00+02:00`).getTime() <= weekAhead).length;
}

async function OverviewBody() {
  const [active, paused, zones] = await Promise.all([getAdminRecurring("active"), getAdminRecurring("paused"), getAdminZones()]);
  if (!active || !paused || !zones) return null;
  const due = dueWithinWeek(active);
  const noDays = zones.filter((z) => z.active && z.deliveryDays.length === 0);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label={t.overview.activeBaskets} value={count(active.length, 50)} />
        <Kpi label={t.overview.pausedBaskets} value={count(paused.length, 50)} />
        <Kpi label={t.overview.dueThisWeek} value={count(due, 50)} />
      </div>
      {noDays.length > 0 && (
        <Banner tone="warning" title={t.overview.zonesWithoutDays} action={<Button href="/admin/zones" variant="secondary">{t.overview.fixZones}</Button>}>
          {noDays.map((z) => z.name).join(", ")}. {t.overview.zonesWithoutDaysHint}
        </Banner>
      )}
    </>
  );
}
