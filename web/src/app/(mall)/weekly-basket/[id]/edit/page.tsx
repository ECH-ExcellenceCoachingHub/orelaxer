import type { Metadata } from "next";
import { Suspense } from "react";
import { Button, EmptyState, Skeleton } from "@/components/orx";
import { SignInPrompt } from "@/components/mall/SignInPrompt";
import { WeeklyBasketForm } from "@/components/mall/WeeklyBasketForm";
import { getRecurringBasket } from "@/lib/mall/account";
import { getDeliveryZones, getProducts, getSettings } from "@/lib/mall/catalogue";
import { fill, localPhone, mallText, weekdayName } from "@/lib/mall/text";
import type { Product } from "@/lib/mall/types";

const t = mallText();
const w = t.weekly;
/** Read outside the component body so rendering stays pure. */
const renderTime = () => Date.now();
const DAY_NAMES = ["", ...[1, 2, 3, 4, 5, 6, 7].map(weekdayName)];

export const metadata: Metadata = { title: w.title, robots: { index: false } };

/** Change a weekly basket: items and schedule for every future delivery. */
export default function EditWeeklyBasketPage({ params }: PageProps<"/weekly-basket/[id]/edit">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-md" />}>
      <Body params={params} />
    </Suspense>
  );
}

async function Body({ params }: Pick<PageProps<"/weekly-basket/[id]/edit">, "params">) {
  const { id } = await params;
  const [basket, settings, zones, products] = await Promise.all([getRecurringBasket(id), getSettings(), getDeliveryZones(), getProducts({ pageSize: 100 })]);
  if (basket === undefined) return <SignInPrompt next={`/weekly-basket/${id}/edit`} title={w.title} hint={w.signedOutHint} />;
  if (basket === null || basket.status === "cancelled") {
    return <EmptyState title={w.manage.notFound} action={<Button href="/weekly-basket">{w.manage.back}</Button>} />;
  }
  // Keep the basket's own items listed even if they fall outside the first page of products.
  const listed = new Set(products.items.map((p) => p.id));
  const extra: Product[] = basket.items
    .filter((i) => !listed.has(i.productId))
    .map((i) => ({ id: i.productId, slug: i.slug, name: i.name, description: null, unit: i.unit, priceRwf: i.priceRwf, imageUrl: i.imageUrl, inStock: i.available, categorySlug: "" }));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-headline font-semibold text-fg">{fill(w.form.editTitle, { name: basket.name })}</h1>
        <p className="text-body-small text-fg-muted">{w.form.editIntro}</p>
      </header>
      <WeeklyBasketForm
        basketId={basket.id}
        initial={{
          name: basket.name,
          frequency: basket.frequency,
          zoneId: basket.zone.id,
          deliveryDay: basket.deliveryDay,
          address: basket.address,
          contactPhone: localPhone(basket.contactPhone),
          note: basket.note ?? "",
          items: Object.fromEntries(basket.items.map((i) => [i.productId, i.quantity])),
        }}
        zones={zones.some((z) => z.id === basket.zone.id) ? zones : [basket.zone, ...zones]}
        products={[...extra, ...products.items]}
        cutoffHours={settings.recurringCutoffHours}
        now={renderTime()}
        dayNames={DAY_NAMES}
        t={w}
      />
    </div>
  );
}
