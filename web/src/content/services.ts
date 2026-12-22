import type { IconName } from "./types";
import type { ImageKey } from "./images";

export type Service = {
  slug: string;
  name: string;
  summary: string;
  points: string[];
  icon: IconName;
  image: ImageKey;
  href: string;
};

/** The ORELAXER one-stop service model. */
export const services: Service[] = [
  {
    slug: "destinations",
    name: "Destinations",
    summary: "Honest advice on where to go and how to combine it, from the volcanoes to the lakes.",
    points: ["Route planning across Rwanda", "Seasonal guidance", "Realistic travel times"],
    icon: "location",
    image: "burera-islands",
    href: "/discover",
  },
  {
    slug: "experiences",
    name: "Experiences",
    summary: "Gorilla trekking, safaris, boat trips, culture and adventure, arranged with permits and timings in hand.",
    points: ["Permit applications", "Guides and activities", "Sensible daily pacing"],
    icon: "trekking",
    image: "gorilla-susa-portrait",
    href: "/experiences",
  },
  {
    slug: "accommodation",
    name: "Accommodation",
    summary: "Stays matched to your style and budget, from lodges and lakeside resorts to apartments and guesthouses.",
    points: ["Shortlists with honest pros and cons", "Reservations handled", "Special requests passed on"],
    icon: "stay",
    image: "kivu-palms-view",
    href: "/accommodation",
  },
  {
    slug: "transportation",
    name: "Transportation",
    summary: "Airport transfers, private vehicles, chauffeurs and intercity transfers, all coordinated with your plans.",
    points: ["Airport meet-and-greet", "Drivers who know the roads", "Luggage moved between stays"],
    icon: "transport",
    image: "road-kivu-belt-aerial",
    href: "/transport",
  },
  {
    slug: "planning",
    name: "Travel planning",
    summary: "One itinerary that brings everything together, with a clear quotation before you commit.",
    points: ["Personal itinerary", "Clear, itemised quotation", "One point of contact"],
    icon: "planning",
    image: "hills-mist",
    href: "/plan",
  },
  {
    slug: "support",
    name: "Visitor support",
    summary: "A local team on WhatsApp throughout your journey, for changes, questions and reassurance.",
    points: ["On-trip WhatsApp support", "Local tips and etiquette", "Help when plans change"],
    icon: "support",
    image: "kivu-terrace-view",
    href: "/contact",
  },
];
