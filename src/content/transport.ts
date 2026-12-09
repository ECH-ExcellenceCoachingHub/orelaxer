import type { TransportService } from "./types";

/**
 * Transport services ORELAXER arranges. No fleet size, vehicle models or
 * prices are claimed; these are confirmed per request.
 */
export const transportServices: TransportService[] = [
  {
    slug: "airport-transfers",
    name: "Airport pickup & drop-off",
    summary: "Met on arrival at Kigali International Airport and driven to your hotel, any hour of the day.",
    details: ["Flight tracking when you share your flight number", "Meet-and-greet in arrivals", "Return drop-off timed to your departure"],
    image: "kigali-airport",
    icon: "flight",
  },
  {
    slug: "private-car-hire",
    name: "Private car hire",
    summary: "A vehicle for your trip, sized for your group and luggage, by the day or for your whole journey.",
    details: ["Saloon, SUV and 4×4 options subject to availability", "Daily or multi-day hire", "Ask us about driver-guided or self-drive options"],
    image: "road-kivu-belt",
    icon: "transport",
  },
  {
    slug: "chauffeur-services",
    name: "Chauffeur services",
    summary: "Professional drivers who know Rwanda's roads, for meetings, events or a relaxed day in Kigali.",
    details: ["Hourly or daily", "Business and event transport", "Discreet, punctual and courteous"],
    image: "kigali-boulevard",
    icon: "transport",
  },
  {
    slug: "tourist-transport",
    name: "Tourist transport & safari vehicles",
    summary: "Comfortable vehicles for touring and national parks, including safari-ready 4×4s for Akagera.",
    details: ["Vehicles suited to park roads", "Driver-guides available on request", "Group transport for larger parties"],
    image: "akagera-tour-vehicle",
    icon: "safari",
  },
  {
    slug: "intercity-transfers",
    name: "Intercity transfers",
    summary: "Door-to-door transfers between Kigali, Musanze, Rubavu, Karongi, Huye, Nyungwe and Akagera.",
    details: ["Fixed pickup times", "Scenic stops on request", "Luggage moved between hotels"],
    image: "road-kivu-belt-aerial",
    icon: "location",
  },
  {
    slug: "custom-arrangements",
    name: "Custom travel arrangements",
    summary: "Multi-stop road trips, event logistics and anything in between, planned around you.",
    details: ["Multi-day touring itineraries", "Group and event logistics", "Accessible-travel requests considered individually"],
    image: "tea-road-2",
    icon: "planning",
  },
];

export const LUGGAGE_OPTIONS = [
  "Light: hand luggage only",
  "Standard: one suitcase per person",
  "Heavy: extra or oversized bags",
  "Special: equipment, bikes or wheelchair",
] as const;
