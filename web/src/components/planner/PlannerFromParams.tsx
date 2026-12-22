"use client";

import { useSearchParams } from "next/navigation";
import { JourneyPlanner, type PlannerConfig } from "./JourneyPlanner";
import type { JourneyRequest } from "@/lib/whatsapp";

/**
 * Reads ?about=, ?interest= and ?destination= so context buttons across the
 * site can prefill the planner ("Do not make customers repeat information").
 */
export function PlannerFromParams({
  config,
  lookup,
}: {
  config: PlannerConfig;
  /** name/slug (lower-case) → prefill fragment */
  lookup: Record<string, Partial<Pick<JourneyRequest, "interests" | "destinations">>>;
}) {
  const params = useSearchParams();
  const keys = ["about", "interest", "destination"].map((k) => params.get(k)?.trim().toLowerCase()).filter(Boolean) as string[];
  const prefill: Partial<JourneyRequest> = { interests: [], destinations: [] };
  for (const k of keys) {
    const hit = lookup[k];
    if (hit?.interests) prefill.interests!.push(...hit.interests);
    if (hit?.destinations) prefill.destinations!.push(...hit.destinations);
  }
  prefill.interests = Array.from(new Set(prefill.interests));
  prefill.destinations = Array.from(new Set(prefill.destinations));
  return <JourneyPlanner key={keys.join("|")} config={config} prefill={prefill} />;
}
