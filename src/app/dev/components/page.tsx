import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { photo } from "@/content/images";
import {
  Banner,
  Button,
  DataTable,
  DeliveryTimeline,
  EmptyState,
  Kpi,
  Price,
  ProductCardSkeleton,
  StatusChip,
  StayCard,
  Tag,
  TravelCard,
} from "@/components/orx";
import { STATUS_KINDS, type StatusKind } from "@orelaxer/tokens/statuses";
import { tokens } from "@orelaxer/tokens/tokens";
import { InteractiveDemos } from "./InteractiveDemos";

export const metadata: Metadata = {
  title: "Component gallery (internal)",
  robots: { index: false, follow: false },
};

/**
 * Internal gallery of the shared components, for design review and QA.
 * Hidden in production unless ORX_COMPONENT_GALLERY=1. All data here is demo data.
 */
export default function ComponentGallery() {
  if (process.env.NODE_ENV === "production" && process.env.ORX_COMPONENT_GALLERY !== "1") notFound();

  const kivu = photo("kivu-golden-canoe");
  const gorilla = photo("gorilla-mother-infant");

  return (
    <main className="container-x flex flex-col gap-12 pt-[calc(var(--header-h)+2rem)] pb-16">
      <header className="flex flex-col gap-2">
        <p className="text-label font-semibold text-virunga-tan-deep uppercase">Internal · demo data</p>
        <h1 className="font-display text-headline text-fg">ORELAXER components</h1>
        <p className="max-w-2xl text-body text-fg-muted">
          Every component reads colour, type, radius and shadow from the generated tokens. Values shown (prices, days,
          zones) are demo data; real delivery days and fees come from admin settings.
        </p>
      </header>

      <Section title="Colour tokens">
        <ul className="grid grid-cols-2 gap-3 tablet:grid-cols-4 desktop:grid-cols-6">
          {Object.entries(tokens.color).map(([name, value]) => (
            <li key={name} className="overflow-hidden rounded-md border border-hairline bg-card">
              <span className="block h-12" style={{ background: value }} />
              <span className="block p-2 text-caption">
                <strong className="block text-fg">{name}</strong>
                <span className="text-fg-muted">{value}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Type tokens">
        <div className="flex flex-col gap-3">
          <p className="font-display text-display text-fg">Rwanda, beautifully arranged.</p>
          <p className="font-display text-headline text-fg">An hour with the mountain gorillas</p>
          <p className="font-display text-quote text-fg italic">Murakaza neza — welcome.</p>
          <p className="text-title font-semibold text-fg">Your weekly basket</p>
          <p className="text-subtitle font-semibold text-fg">Delivery details</p>
          <p className="text-body text-fg">We deliver on the days served in your area.</p>
          <p className="text-body-small text-fg">Change or skip until the cut-off for your area</p>
          <p className="text-label font-semibold text-virunga-tan-deep uppercase">Experience Rwanda</p>
          <Price amount={12500} />
          <p className="text-caption text-fg-muted">Prices confirmed at procurement</p>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Add to basket</Button>
          <Button variant="secondary" icon="repeat">
            Add to weekly basket
          </Button>
          <Button variant="tertiary">View details</Button>
          <Button variant="danger">Cancel order</Button>
          <Button loading>Starting payment</Button>
          <Button disabled>Unavailable</Button>
          <Button href="/dev/components" iconEnd="chevron-right">
            As a link
          </Button>
        </div>
      </Section>

      <Section title="Status chips: one per field, never merged">
        <div className="flex flex-col gap-4">
          {(Object.keys(STATUS_KINDS) as StatusKind[]).map((kind) => (
            <div key={kind} className="flex flex-col gap-2">
              <p className="text-label font-semibold text-fg-muted uppercase">{kind}</p>
              <div className="flex flex-wrap gap-2">
                {STATUS_KINDS[kind].map((s) => (
                  <StatusChip key={s.id} kind={kind} status={s.id as never} />
                ))}
              </div>
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <p className="text-label font-semibold text-fg-muted uppercase">An order card shows each field separately</p>
            <div className="flex flex-wrap gap-2">
              <StatusChip kind="order" status="packed" kindLabel="Order" />
              <StatusChip kind="payment" status="paid" kindLabel="Payment" />
              <StatusChip kind="delivery" status="out_for_delivery" kindLabel="Delivery" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Tag tone="recurring" icon="repeat" label="Weekly" />
          </div>
        </div>
      </Section>

      <Section title="Banners">
        <div className="grid gap-3 tablet:grid-cols-2">
          <Banner tone="warning" title="Confirm this week's basket">
            Confirm and pay before your area&rsquo;s cut-off. Nothing is charged automatically.
          </Banner>
          <Banner tone="success" title="Payment received">
            Your order is confirmed.
          </Banner>
          <Banner tone="error" title="Payment failed">
            Nothing was charged. Try again or choose another method.
          </Banner>
          <Banner tone="info">Prices for fresh produce are confirmed at procurement.</Banner>
        </div>
      </Section>

      <InteractiveDemos />

      <Section title="Delivery timeline">
        <DeliveryTimeline
          label="Delivery progress"
          className="max-w-md"
          steps={[
            { label: "Order confirmed", detail: "Mon 09:12", state: "done" },
            { label: "Packed", detail: "Tue 08:40", state: "done" },
            { label: "On the way", detail: "Driver assigned", state: "current" },
            { label: "Delivered", state: "upcoming" },
          ]}
        />
      </Section>

      <Section title="Travel">
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          <TravelCard
            href="/experiences"
            eyebrow="Lake Kivu"
            title="A slow morning on the water"
            summary="Canoe out with local fishermen as the mist lifts."
            meta={["Half day", "From Karongi"]}
            image={{ src: kivu.src, alt: kivu.alt }}
          />
          <TravelCard
            href="/experiences"
            eyebrow="Volcanoes National Park"
            title="An hour with the mountain gorillas"
            meta={["Full day", "Permit required"]}
            image={{ src: gorilla.src, alt: gorilla.alt }}
          />
        </div>
        <div className="mt-4 grid gap-3 tablet:grid-cols-2">
          <StayCard stay={{ source: "partner", href: "/accommodation", name: "Demo partner lodge", area: "Musanze", fromPerNight: 145000, image: { src: gorilla.src, alt: "" } }} />
          <StayCard stay={{ source: "places", href: "/accommodation", name: "Demo Google Places listing", area: "Rubavu", rating: 4.4, image: { src: kivu.src, alt: "" } }} />
        </div>
      </Section>

      <Section title="Dashboard">
        <div className="grid gap-3 tablet:grid-cols-3">
          <Kpi label="Orders today" value="128" trend={{ direction: "up", text: "12% on last Tuesday", good: true }} />
          <Kpi label="Unpaid weekly baskets" value="9" hint="Before Thursday's cut-off" />
          <Kpi label="Failed deliveries" value="2" trend={{ direction: "down", text: "From 5 last week", good: true }} />
        </div>
        <DataTable
          className="mt-4"
          caption="Recent orders (demo)"
          rowKey={(r) => r.id}
          rows={[
            { id: "ORX-1042", customer: "Demo customer A", total: 48500, order: "packed", payment: "paid", delivery: "out_for_delivery" },
            { id: "ORX-1043", customer: "Demo customer B", total: 23000, order: "placed", payment: "pending", delivery: "scheduled" },
            { id: "ORX-1044", customer: "Demo customer C", total: 61200, order: "cancelled", payment: "refunded", delivery: "cancelled" },
          ] as const}
          columns={[
            { key: "id", header: "Order", render: (r) => <span className="font-semibold">{r.id}</span> },
            { key: "customer", header: "Customer", hideBelowTablet: true, render: (r) => r.customer },
            { key: "order", header: "Order status", render: (r) => <StatusChip kind="order" status={r.order} /> },
            { key: "payment", header: "Payment", render: (r) => <StatusChip kind="payment" status={r.payment} /> },
            { key: "delivery", header: "Delivery", render: (r) => <StatusChip kind="delivery" status={r.delivery} /> },
            { key: "total", header: "Total", align: "end", render: (r) => <Price amount={r.total} /> },
          ]}
        />
      </Section>

      <Section title="Loading and empty">
        <div className="grid grid-cols-2 gap-3 tablet:grid-cols-4">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
        <EmptyState title="Your basket is empty" action={<Button href="/dev/components">Browse the Mall</Button>}>
          Add items from the Mall, or set up a weekly basket.
        </EmptyState>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-hairline pt-6">
      <h2 className="text-title font-semibold text-fg">{title}</h2>
      {children}
    </section>
  );
}
