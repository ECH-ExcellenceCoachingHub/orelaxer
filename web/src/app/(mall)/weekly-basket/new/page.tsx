import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Banner, Skeleton } from "@/components/orx";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { WeeklyBasketForm } from "@/components/mall/WeeklyBasketForm";
import { getBasket, getMe } from "@/lib/mall/account";
import { getDeliveryZones, getProducts, getSettings } from "@/lib/mall/catalogue";
import { mallText, weekdayName } from "@/lib/mall/text";

const t = mallText();
const w = t.weekly;
/** Read outside the component body so rendering stays pure. */
const renderTime = () => Date.now();
const DAY_NAMES = ["", ...[1, 2, 3, 4, 5, 6, 7].map(weekdayName)];

export const metadata: Metadata = { title: w.form.newTitle, robots: { index: false } };

/** WB-002 to WB-008: plan a weekly basket. Starts from the Mall basket if there is one. */
export default function NewWeeklyBasketPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-headline font-semibold text-fg">{w.form.newTitle}</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
        <Body />
      </Suspense>
    </div>
  );
}

async function Body() {
  // Per request, never at build: the build must not depend on the API being up.
  await connection();
  const [me, settings, zones, products, basket] = await Promise.all([
    getMe(),
    getSettings(),
    getDeliveryZones(),
    getProducts({ pageSize: 100 }),
    getBasket().catch(() => null),
  ]);
  if (!me) return <SignInPrompt next="/weekly-basket/new" title={w.start} hint={w.signedOutHint} />;
  if (!settings.weeklyBasketsEnabled) return <Banner tone="info">{w.unavailable}</Banner>;
  return (
    <WeeklyBasketForm
      initial={{
        name: w.form.defaultName,
        frequency: "weekly",
        zoneId: zones.length === 1 ? zones[0].id : "",
        deliveryDay: null,
        address: "",
        contactPhone: "",
        note: "",
        items: Object.fromEntries((basket?.lines ?? []).filter((l) => l.available).map((l) => [l.productId, l.quantity])),
      }}
      zones={zones}
      products={products.items}
      cutoffHours={settings.recurringCutoffHours}
      now={renderTime()}
      dayNames={DAY_NAMES}
      t={w}
    />
  );
}
