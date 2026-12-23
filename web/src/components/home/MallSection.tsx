import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { UiIcon, type UiIconName } from "@/components/orx";
import { Eyebrow } from "@/components/ui/Brand";
import { Photo, PhotoCredit } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { getCategories, getDeliveryZones } from "@/lib/mall/catalogue";
import { formatRwf } from "@/lib/money";

const features: { icon: UiIconName; title: string; text: string }[] = [
  {
    icon: "basket",
    title: "Shop and pay by mobile money",
    text: "Fill your basket, choose your delivery area and pay with MTN MoMo or Airtel Money. Nothing is taken until you approve it on your phone.",
  },
  {
    icon: "repeat",
    title: "A weekly basket that repeats",
    text: "Set your usual items once. Change, skip or pause any delivery before its deadline, and pay for each one as it comes.",
  },
  {
    icon: "truck",
    title: "Follow your delivery",
    text: "See when your order is packed and on the way, how many stops are before yours, and the code to give the driver at your door.",
  },
];

/** The Mall on the home page: what it offers, and where it delivers today (from the admin's zones). */
export function MallSection() {
  return (
    <section aria-labelledby="mall-title" className="section-y bg-sand-soft">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Eyebrow>New · ORELAXER Mall</Eyebrow>
          <h2 id="mall-title" className="t-heading mt-6 max-w-[16ch]">
            Everyday essentials, delivered in Kigali.
          </h2>
          <p className="t-lead mt-6 max-w-2xl text-stone">
            Fresh produce, pantry staples and household goods, ordered online and brought to your door by our own drivers.
          </p>

          <ul className="mt-10 grid gap-8 sm:grid-cols-3 lg:gap-6">
            {features.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 120}>
                <span className="grid size-12 place-items-center rounded-full bg-card text-kivu ring-1 ring-line">
                  <UiIcon name={f.icon} className="size-6" />
                </span>
                <h3 className="mt-5 text-subtitle font-semibold">{f.title}</h3>
                <p className="t-body mt-2 text-stone">{f.text}</p>
              </Reveal>
            ))}
          </ul>

          <Suspense fallback={null}>
            <MallFacts />
          </Suspense>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="btn btn-primary">
              Shop now
            </Link>
            <Link href="/weekly-basket" className="btn btn-outline">
              Start a weekly basket
            </Link>
          </div>
        </div>

        <Reveal variant="sunrise" className="relative hidden lg:col-span-5 lg:block">
          <div className="relative h-full min-h-[34rem] arch overflow-hidden">
            <Photo image="tea-harvest" fill sizes="(min-width:1024px) 34vw, 0px" />
          </div>
          <PhotoCredit image="tea-harvest" className="mt-3 text-stone" />
        </Reveal>
      </div>
    </section>
  );
}

/** Delivery areas, lowest fee and shop departments, as set in the admin. Hidden if the shop can't be reached. */
async function MallFacts() {
  // Per request, so a build made while the API is down does not keep the facts hidden.
  await connection();
  const [zones, categories] = await Promise.all([getDeliveryZones(), getCategories()]).catch(() => [[], []] as const);
  if (zones.length === 0) return null;
  const lowest = Math.min(...zones.map((z) => z.feeRwf));
  const areas = zones.map((z) => z.name.replace(/^Kigali:\s*/, ""));

  return (
    <div className="mt-10 flex flex-col gap-5 border-t border-line pt-8">
      <p className="t-body">
        <span className="font-semibold">Delivering to {areas.join(", ")}</span>
        <span className="text-stone"> · {lowest === 0 ? "free delivery" : `delivery from ${formatRwf(lowest)}`}</span>
      </p>
      {categories.length > 0 && (
        <ul aria-label="Shop departments" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`/shop/${c.slug}`}
                className="inline-flex min-h-touch items-center rounded-full border border-line bg-card px-4 text-body-small hover:border-kivu hover:text-kivu focus-visible:outline-2 focus-visible:outline-focus"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
