import type { StayType } from "./types";

/**
 * Accommodation is presented as categories ORELAXER can arrange, NOT as
 * specific partner properties, rates or availability. Photographs illustrate
 * the kind of stay and setting; they do not imply a partnership with any
 * property shown. Live inventory can be connected later (see docs).
 */
export const stayTypes: StayType[] = [
  {
    slug: "luxury-lodges",
    name: "Luxury lodges & hotels",
    summary: "Exceptional comfort, service and settings, from volcano-view lodges to the capital's finest hotels.",
    suits: "Honeymoons, special occasions and travellers who want every detail considered.",
    destinations: ["volcanoes-national-park", "akagera-national-park", "nyungwe-national-park", "kigali", "lake-kivu"],
    budgets: ["Luxury"],
    maxGuests: 20,
    image: "volcanoes-ridge-view",
  },
  {
    slug: "boutique-hotels",
    name: "Boutique hotels",
    summary: "Characterful, smaller hotels with personal service and a sense of place.",
    suits: "Couples and independent travellers who value design and atmosphere.",
    destinations: ["kigali", "lake-kivu", "volcanoes-national-park"],
    budgets: ["Comfort", "Luxury"],
    maxGuests: 12,
    image: "stay-kigali-pool",
  },
  {
    slug: "lakeside-resorts",
    name: "Lakeside resorts",
    summary: "Gardens, terraces and water views on the shores of Lake Kivu and the Twin Lakes.",
    suits: "Families, couples and anyone ending a busy itinerary with rest.",
    destinations: ["lake-kivu", "twin-lakes-burera-ruhondo"],
    budgets: ["Comfort", "Luxury"],
    maxGuests: 20,
    image: "kivu-palms-view",
  },
  {
    slug: "apartments",
    name: "Serviced apartments",
    summary: "Space, kitchens and privacy, ideal for longer stays and working trips in Kigali.",
    suits: "Families, long stays, business travellers and groups who like to self-cater.",
    destinations: ["kigali", "lake-kivu"],
    budgets: ["Budget-friendly", "Comfort", "Luxury"],
    maxGuests: 10,
    image: "kigali-city-hills",
  },
  {
    slug: "guesthouses",
    name: "Guesthouses & eco-lodges",
    summary: "Warm, simple and often family-run, close to parks, lakes and communities.",
    suits: "Budget-minded travellers, hikers and those who prefer authentic, local stays.",
    destinations: ["volcanoes-national-park", "lake-kivu", "nyungwe-national-park", "twin-lakes-burera-ruhondo", "nyanza-royal-heritage", "kigali"],
    budgets: ["Budget-friendly", "Comfort"],
    maxGuests: 12,
    image: "kivu-terrace-view",
  },
  {
    slug: "safari-camps",
    name: "Safari lodges & tented camps",
    summary: "Stays in and around Akagera, close to the wildlife and the sounds of the savannah.",
    suits: "Safari lovers who want dawn and dusk game drives.",
    destinations: ["akagera-national-park"],
    budgets: ["Comfort", "Luxury"],
    maxGuests: 16,
    image: "stay-lodge-fire",
  },
];

export const BUDGETS = ["Budget-friendly", "Comfort", "Luxury"] as const;
