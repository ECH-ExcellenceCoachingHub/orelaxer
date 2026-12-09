import type { ImageKey } from "./images";

export type IconName =
  | "trekking"
  | "safari"
  | "lake"
  | "culture"
  | "stay"
  | "transport"
  | "planning"
  | "support"
  | "flight"
  | "calendar"
  | "location"
  | "phone"
  | "mail"
  | "web";

export type Destination = {
  slug: string;
  name: string;
  shortName: string;
  region: string;
  /** One emotional line */
  tagline: string;
  /** Short card description */
  summary: string;
  intro: string[];
  whyVisit: string[];
  attractions: { name: string; text: string }[];
  activities: string[];
  bestTime: { headline: string; text: string };
  duration: string;
  gettingThere: string;
  experiences: string[]; // experience slugs
  hero: ImageKey;
  gallery: ImageKey[];
  coords: [number, number];
  category: "Wildlife & parks" | "Lakes & leisure" | "Culture & heritage" | "City";
  icon: IconName;
};

export type Experience = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  summary: string;
  description: string[];
  expect: string[];
  prepare: string[];
  duration: string;
  where: string[]; // destination slugs
  note?: string;
  hero: ImageKey;
  gallery: ImageKey[];
  icon: IconName;
  interest: string; // maps to planner interest
};

export type StayType = {
  slug: string;
  name: string;
  summary: string;
  suits: string;
  destinations: string[]; // destination slugs where this type is commonly available
  budgets: ("Budget-friendly" | "Comfort" | "Luxury")[];
  maxGuests: number; // typical group size handled per booking
  image: ImageKey;
};

export type TransportService = {
  slug: string;
  name: string;
  summary: string;
  details: string[];
  image: ImageKey;
  icon: IconName;
};

export type Article = {
  slug: string;
  title: string;
  dek: string;
  readingMinutes: number;
  category: string;
  hero: ImageKey;
  body: { heading?: string; paragraphs: string[] }[];
  related: { destinations: string[]; experiences: string[] };
};

export type Faq = { q: string; a: string };
export type FaqGroup = { title: string; items: Faq[] };

/** Testimonials are only ever added from real, verifiable guests. */
export type Testimonial = {
  quote: string;
  name: string;
  country: string;
  trip: string;
  date: string; // yyyy-mm
  source: "Google" | "TripAdvisor" | "Direct (written consent on file)";
  sourceUrl?: string;
  verified: true;
};
