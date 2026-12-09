import type { Metadata } from "next";
import { Suspense } from "react";
import { site } from "@/config/site";
import { destinations } from "@/content/destinations";
import { experiences } from "@/content/experiences";
import { stayTypes } from "@/content/stays";
import { transportServices } from "@/content/transport";
import type { ImageKey } from "@/content/images";
import { Photo } from "@/components/ui/Photo";
import { Eyebrow } from "@/components/ui/Brand";
import { JourneyPlanner, type PlannerConfig } from "@/components/planner/JourneyPlanner";
import { PlannerFromParams } from "@/components/planner/PlannerFromParams";
import { pageMetadata } from "@/lib/seo";
import type { JourneyRequest } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Plan your Rwanda journey",
  description:
    "Tell us about your trip in a few simple steps (interests, dates, travellers and style) and send a complete travel request to ORELAXER on WhatsApp.",
  path: "/plan",
  image: "burera-travellers",
});

const STEP_VISUALS: ImageKey[] = [
  "gorilla-susa-portrait",
  "burera-islands",
  "nyungwe-sunrise",
  "burera-travellers",
  "kivu-palms-view",
  "road-kivu-belt",
  "kivu-terrace-view",
  "culture-intore-gasogi",
  "kivu-golden-canoe",
];

function buildLookup() {
  const lookup: Record<string, Partial<Pick<JourneyRequest, "interests" | "destinations">>> = {};
  for (const d of destinations) {
    lookup[d.name.toLowerCase()] = { destinations: [d.name] };
    lookup[d.slug] = { destinations: [d.name] };
  }
  for (const e of experiences) {
    const where = e.where.length === 1 ? [destinations.find((d) => d.slug === e.where[0])!.name] : [];
    lookup[e.name.toLowerCase()] = { interests: [e.interest], destinations: where };
    lookup[e.slug] = lookup[e.name.toLowerCase()];
  }
  for (const s of stayTypes) lookup[s.slug] = { interests: ["Hotel or accommodation"] };
  for (const t of transportServices) lookup[t.slug] = { interests: [t.slug === "airport-transfers" ? "Airport transfer" : "Car hire"] };
  lookup["accommodation"] = { interests: ["Hotel or accommodation"] };
  lookup["transport"] = { interests: ["Car hire"] };
  return lookup;
}

export default function PlanPage() {
  const config: PlannerConfig = {
    whatsappNumber: site.contact.whatsappNumber,
    email: site.contact.email,
    destinations: destinations.map((d) => d.name),
    visuals: STEP_VISUALS.map((k) => <Photo key={k} image={k} fill sizes="(min-width:1024px) 38vw, 0px" />),
  };

  return (
    <div className="pt-[var(--header-h)]">
      <section className="pattern-chevron-sand border-b border-line">
        <div className="container-x py-14 lg:py-20">
          <div className="max-w-3xl bg-mist/90 py-2 pr-6 backdrop-blur-[1px]">
            <Eyebrow>Smart journey planner</Eyebrow>
            <h1 className="t-heading mt-5">Tell us about your journey.</h1>
            <p className="t-lead mt-5 max-w-2xl text-stone">
              A few simple questions, about three minutes. At the end, you&rsquo;ll review a complete request and send it to our team on WhatsApp in one tap, with nothing to retype.
            </p>
          </div>
        </div>
      </section>
      <section className="container-x py-12 lg:py-20" aria-label="Journey planner">
        <Suspense fallback={<JourneyPlanner config={config} />}>
          <PlannerFromParams config={config} lookup={buildLookup()} />
        </Suspense>
      </section>
    </div>
  );
}
