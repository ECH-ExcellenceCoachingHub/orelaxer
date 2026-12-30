import { site } from "@/config/site";

/**
 * WhatsApp booking-message engine.
 *
 * Pure functions with no browser APIs, so they can be unit-tested and reused
 * by any future backend (e.g. to store the same request in a CRM).
 */

export const INTERESTS = [
  "Gorilla trekking",
  "Wildlife safari",
  "Lake Kivu getaway",
  "Hotel or accommodation",
  "Airport transfer",
  "Car hire",
  "Cultural experiences",
  "Complete Rwanda holiday",
  "Other services",
] as const;

export const TRAVEL_STYLES = ["Luxury", "Comfort", "Budget-friendly", "Flexible / let us advise"] as const;

export const ARRANGEMENTS = [
  "Accommodation",
  "Transportation",
  "Activities",
  "Airport pickup",
  "Tour guide",
  "Complete arrangements",
] as const;

export type JourneyRequest = {
  interests: string[];
  destinations: string[];
  otherDestination: string;
  arrival: string; // yyyy-mm-dd
  departure: string; // yyyy-mm-dd
  datesFlexible: boolean;
  adults: number;
  children: number;
  style: string;
  arrangements: string[];
  notes: string;
  name: string;
  country: string;
  email: string;
  whatsapp: string;
};

export const emptyJourneyRequest = (): JourneyRequest => ({
  interests: [],
  destinations: [],
  otherDestination: "",
  arrival: "",
  departure: "",
  datesFlexible: false,
  adults: 2,
  children: 0,
  style: "",
  arrangements: [],
  notes: "",
  name: "",
  country: "",
  email: "",
  whatsapp: "",
});

/** Formats an ISO date (yyyy-mm-dd) as "Tue, 12 Jan 2027", timezone-independent. */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function nightsBetween(arrival: string, departure: string): number | null {
  const a = Date.parse(arrival + "T00:00:00Z");
  const d = Date.parse(departure + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(d) || d <= a) return null;
  return Math.round((d - a) / 86_400_000);
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function travellersLabel(adults: number, children: number): string {
  const parts = [plural(adults, "Adult", "Adults")];
  if (children > 0) parts.push(plural(children, "Child", "Children"));
  return parts.join(", ");
}

export type ValidationErrors = Partial<Record<keyof JourneyRequest, string>>;

/** Validation per planner step. Step indices match the planner UI. */
export function validateStep(step: number, r: JourneyRequest, today: string): ValidationErrors {
  const e: ValidationErrors = {};
  if (step === 0 && r.interests.length === 0) e.interests = "Choose at least one interest.";
  if (step === 1 && r.destinations.length === 0 && !r.otherDestination.trim())
    e.destinations = "Choose a destination, or tell us where you'd like to go.";
  if (step === 2) {
    if (!r.arrival) e.arrival = "Add your arrival date.";
    else if (r.arrival < today) e.arrival = "Arrival can't be in the past.";
    if (!r.departure) e.departure = "Add your departure date.";
    else if (r.arrival && r.departure <= r.arrival) e.departure = "Departure must be after arrival.";
  }
  if (step === 3) {
    if (!Number.isInteger(r.adults) || r.adults < 1) e.adults = "At least one adult is required.";
    if (!Number.isInteger(r.children) || r.children < 0) e.children = "Enter 0 or more children.";
    if (r.adults + r.children > 60) e.adults = "For groups above 60, please contact us directly.";
  }
  if (step === 4 && !r.style) e.style = "Choose a travel style, or let us advise.";
  if (step === 7) {
    if (r.name.trim().length < 2) e.name = "Please enter your full name.";
    if (r.country.trim().length < 2) e.country = "Please enter your country of residence.";
    if (r.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email.trim()))
      e.email = "This email address doesn't look right.";
    const digits = r.whatsapp.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15)
      e.whatsapp = "Enter your WhatsApp number with country code, e.g. +44 7700 900123.";
  }
  return e;
}

export function validateAll(r: JourneyRequest, today: string): ValidationErrors {
  return [0, 1, 2, 3, 4, 7].reduce<ValidationErrors>(
    (acc, step) => ({ ...validateStep(step, r, today), ...acc }),
    {},
  );
}

const list = (items: string[]) => (items.length ? items.map((i) => `• ${i}`).join("\n") : "• Not specified");

/** Builds the structured WhatsApp message described in the project brief. */
export function buildJourneyMessage(r: JourneyRequest): string {
  const destinations = [...r.destinations, ...(r.otherDestination.trim() ? [r.otherDestination.trim()] : [])];
  const nights = nightsBetween(r.arrival, r.departure);

  const lines = [
    "Hello ORELAXER Team!",
    "",
    "I would like assistance planning my Rwanda journey.",
    "",
    "*CUSTOMER DETAILS*",
    `Name: ${r.name.trim()}`,
    `Country: ${r.country.trim()}`,
    `Email: ${r.email.trim() || "Not provided"}`,
    `WhatsApp: ${r.whatsapp.trim()}`,
    "",
    "*TRAVEL DETAILS*",
    `Arrival: ${formatDate(r.arrival)}`,
    `Departure: ${formatDate(r.departure)}${nights ? ` (${plural(nights, "night", "nights")})` : ""}`,
    ...(r.datesFlexible ? ["Dates: flexible"] : []),
    `Travellers: ${travellersLabel(r.adults, r.children)}`,
    "",
    "*INTERESTS*",
    list(r.interests),
    "",
    "*DESTINATIONS*",
    list(destinations),
    "",
    "*SERVICES REQUIRED*",
    list(r.arrangements),
    "",
    "*PREFERENCES*",
    `Travel style: ${r.style || "Not specified"}`,
    "",
    "*ADDITIONAL INFORMATION*",
    r.notes.trim() || "None",
    "",
    "Please help me arrange this journey and share suitable options and a quotation.",
    "",
    "Thank you!",
  ];
  return lines.join("\n");
}

/**
 * Builds a wa.me link. The text is percent-encoded with encodeURIComponent,
 * which correctly handles newlines, emoji-free bullets, accents and "&".
 * Returns null when no company number is configured.
 */
export function whatsappUrl(message: string, number: string = site.contact.whatsappNumber): string | null {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/* ------------------------------------------------------------------ */
/* Context-aware messages: used by WhatsApp buttons across the site. */
/* ------------------------------------------------------------------ */

export type WhatsAppContext =
  | { kind: "general" }
  | { kind: "destination"; name: string }
  | { kind: "experience"; name: string; destination?: string }
  | { kind: "stay"; type?: string; destination?: string; guests?: string; budget?: string }
  | { kind: "transport"; service?: string }
  | { kind: "article"; title: string };

export function contextMessage(ctx: WhatsAppContext): string {
  const greeting = "Hello ORELAXER Team!";
  const close = "\n\nCould you help me with options and a quotation? Thank you!";
  switch (ctx.kind) {
    case "destination":
      return `${greeting}\n\nI'm interested in visiting *${ctx.name}* in Rwanda.\n\nTravel dates: \nNumber of travellers: \nWhat I'd love to do there: ${close}`;
    case "experience":
      return `${greeting}\n\nI'd like to arrange *${ctx.name}*${ctx.destination ? ` (${ctx.destination})` : ""}.\n\nPreferred dates: \nNumber of travellers: \nAccommodation needed: Yes / No${close}`;
    case "stay": {
      const lines = [
        `${greeting}`,
        "",
        "I'm looking for accommodation in Rwanda.",
        "",
        `Destination: ${ctx.destination || ""}`,
        `Type of stay: ${ctx.type || ""}`,
        `Guests: ${ctx.guests || ""}`,
        `Budget range: ${ctx.budget || ""}`,
        "Check-in: ",
        "Check-out: ",
      ];
      return lines.join("\n") + close;
    }
    case "transport":
      return `${greeting}\n\nI need ${ctx.service ? `*${ctx.service.toLowerCase()}*` : "transport"} in Rwanda.\n\nPickup location: \nDestination: \nDate and time: \nPassengers: \nLuggage: ${close}`;
    case "article":
      return `${greeting}\n\nI just read "${ctx.title}" on your website and would like help planning a similar trip.${close}`;
    default:
      return `${greeting}\n\nI'd like help planning a trip to Rwanda.${close}`;
  }
}

export type TransportRequest = {
  service: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  passengers: number;
  luggage: string;
  returnTrip: boolean;
  flightNumber: string;
  name: string;
  notes: string;
};

export function buildTransportMessage(t: TransportRequest): string {
  return [
    "Hello ORELAXER Team!",
    "",
    "I would like to request transport in Rwanda.",
    "",
    "*TRANSPORT REQUEST*",
    `Service: ${t.service}`,
    `Pickup: ${t.pickup.trim()}`,
    `Destination: ${t.destination.trim()}`,
    `Date: ${formatDate(t.date)}`,
    `Time: ${t.time}`,
    `Passengers: ${t.passengers}`,
    `Luggage: ${t.luggage || "Not specified"}`,
    `Return trip: ${t.returnTrip ? "Yes" : "No"}`,
    ...(t.flightNumber.trim() ? [`Flight number: ${t.flightNumber.trim()}`] : []),
    "",
    "*NAME*",
    t.name.trim(),
    "",
    "*NOTES*",
    t.notes.trim() || "None",
    "",
    "Please confirm availability and share a quotation. Thank you!",
  ].join("\n");
}

export type ContactRequest = { name: string; email: string; topic: string; message: string };

export function buildContactMessage(c: ContactRequest): string {
  return [
    "Hello ORELAXER Team!",
    "",
    `*${c.topic}*`,
    "",
    c.message.trim(),
    "",
    `Name: ${c.name.trim()}`,
    ...(c.email.trim() ? [`Email: ${c.email.trim()}`] : []),
  ].join("\n");
}

/** WhatsApp *bold* markers read oddly in an email: drop them. */
export const plainText = (message: string) => message.replace(/\*/g, "");

export function mailtoUrl(to: string, subject: string, body: string): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainText(body))}`;
}

/** Gmail in the browser, for people with no email app set up on this device. */
export function gmailUrl(to: string, subject: string, body: string): string {
  const qs = new URLSearchParams({ view: "cm", fs: "1", to, su: subject, body: plainText(body) });
  return `https://mail.google.com/mail/?${qs}`;
}

/** Email subject matching a context message. */
export function contextSubject(ctx: WhatsAppContext): string {
  switch (ctx.kind) {
    case "destination":
      return `Enquiry: visiting ${ctx.name}`;
    case "experience":
      return `Booking enquiry: ${ctx.name}`;
    case "stay":
      return "Accommodation enquiry";
    case "transport":
      return ctx.service ? `Transport enquiry: ${ctx.service}` : "Transport enquiry";
    case "article":
      return `Enquiry: ${ctx.title}`;
    default:
      return "Website enquiry";
  }
}

export type StayRequest = {
  destination: string;
  type: string;
  budget: string;
  guests: number;
  rooms: string;
  checkIn: string;
  checkOut: string;
  name: string;
  notes: string;
};

export function buildStayMessage(s: StayRequest): string {
  const nights = (s.checkIn && s.checkOut ? nightsBetween(s.checkIn, s.checkOut) : 0) ?? 0;
  return [
    "Hello ORELAXER Team!",
    "",
    "I'm looking for accommodation in Rwanda.",
    "",
    "*ACCOMMODATION REQUEST*",
    `Destination: ${s.destination || "Open to suggestions"}`,
    `Type of stay: ${s.type || "Open to suggestions"}`,
    `Budget range: ${s.budget || "Not specified"}`,
    `Guests: ${s.guests}`,
    ...(s.rooms.trim() ? [`Rooms: ${s.rooms.trim()}`] : []),
    `Check-in: ${s.checkIn ? formatDate(s.checkIn) : "Flexible"}`,
    `Check-out: ${s.checkOut ? formatDate(s.checkOut) : "Flexible"}${nights > 0 ? ` (${nights} night${nights === 1 ? "" : "s"})` : ""}`,
    ...(s.notes.trim() ? ["", "*NOTES*", s.notes.trim()] : []),
    "",
    `Name: ${s.name.trim()}`,
    "",
    "Please share suitable options and a quotation. Thank you!",
  ].join("\n");
}

export type MallOrderRequest = {
  /** "WEB-000123" once the order is saved; staff find it in /admin by this. */
  orderNumber?: string;
  lines: { name: string; unit: string; slug: string; priceRwf: number; quantity: number }[];
  name: string;
  phone: string;
  zone: { name: string; feeRwf: number } | null;
  address: string;
  note: string;
};

const rwf = (n: number) => `RWF ${new Intl.NumberFormat("en-US").format(n)}`;

/** ORELAXER Mall order, sent on WhatsApp instead of through an account. */
export function buildMallOrderMessage(o: MallOrderRequest): string {
  const subtotal = o.lines.reduce((n, l) => n + l.priceRwf * l.quantity, 0);
  return [
    "Hello ORELAXER Team!",
    "",
    "I would like to order from the ORELAXER Mall.",
    "",
    o.orderNumber ? `*ORDER ${o.orderNumber}*` : "*ORDER*",
    // Each item links to its product page, so the team sees exactly which product and size.
    ...o.lines.flatMap((l, i) => [
      `${i + 1}. ${l.name}${l.unit ? ` (${l.unit})` : ""}`,
      `   Quantity: ${l.quantity} × ${rwf(l.priceRwf)} = ${rwf(l.priceRwf * l.quantity)}`,
      `   ${site.url}/shop/p/${l.slug}`,
    ]),
    "",
    `Subtotal: ${rwf(subtotal)}`,
    ...(o.zone ? [`Delivery (${o.zone.name}): ${rwf(o.zone.feeRwf)}`, `*Total: ${rwf(subtotal + o.zone.feeRwf)}*`] : []),
    "",
    "*DELIVERY*",
    `Name: ${o.name.trim()}`,
    `Phone: ${o.phone.trim()}`,
    ...(o.zone ? [`Zone: ${o.zone.name}`] : []),
    `Address: ${o.address.trim()}`,
    ...(o.note.trim() ? [`Note: ${o.note.trim()}`] : []),
    "",
    "Please confirm my order and how to pay. Thank you!",
  ].join("\n");
}
