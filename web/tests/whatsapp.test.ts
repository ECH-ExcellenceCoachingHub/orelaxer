import { describe, expect, it } from "vitest";
import {
  buildContactMessage,
  buildJourneyMessage,
  buildStayMessage,
  buildTransportMessage,
  contextMessage,
  emptyJourneyRequest,
  formatDate,
  mailtoUrl,
  nightsBetween,
  validateAll,
  validateStep,
  whatsappUrl,
  type JourneyRequest,
} from "@/lib/whatsapp";

// A clearly fictitious test number, never shipped.
const TEST_NUMBER = "250700000001";
const TODAY = "2027-01-10";

const complete = (): JourneyRequest => ({
  ...emptyJourneyRequest(),
  interests: ["Gorilla trekking", "Lake Kivu getaway"],
  destinations: ["Volcanoes National Park", "Lake Kivu"],
  arrival: "2027-07-14",
  departure: "2027-07-20",
  adults: 2,
  children: 1,
  style: "Comfort",
  arrangements: ["Accommodation", "Airport pickup"],
  name: "Amina Test & Co",
  country: "Kenya",
  whatsapp: "+254 700 000 000",
  email: "amina@example.com",
  notes: "Vegetarian; 50% of us are early risers? #first-trip",
});

describe("whatsappUrl", () => {
  it("builds a wa.me link with a fully encoded message", () => {
    const msg = "Hello ORELAXER Team!\n\n*BOLD* & 100% ready? #trip é ü";
    const url = whatsappUrl(msg, TEST_NUMBER)!;
    expect(url.startsWith(`https://wa.me/${TEST_NUMBER}?text=`)).toBe(true);
    const text = url.split("?text=")[1];
    expect(text).not.toMatch(/[\s&#?]/); // nothing that could break the query string
    expect(decodeURIComponent(text)).toBe(msg); // lossless round trip
  });

  it("strips formatting from the configured number", () => {
    expect(whatsappUrl("hi", "+250 700-000-001")).toBe(`https://wa.me/${TEST_NUMBER}?text=hi`);
  });

  it("returns null when no valid number is configured", () => {
    expect(whatsappUrl("hi", "")).toBeNull();
    expect(whatsappUrl("hi", "1234")).toBeNull();
  });
});

describe("journey message", () => {
  it("contains every section of the brief in order", () => {
    const m = buildJourneyMessage(complete());
    // Follows the brief: customer → travel → interests → destinations → services → preferences → notes.
    const order = ["Hello ORELAXER Team!", "*CUSTOMER DETAILS*", "Amina Test & Co", "*TRAVEL DETAILS*", "Wed, 14 Jul 2027", "Tue, 20 Jul 2027", "2 Adults, 1 Child", "*INTERESTS*", "Gorilla trekking", "*DESTINATIONS*", "Volcanoes National Park", "*SERVICES REQUIRED*", "Airport pickup", "Travel style: Comfort", "*ADDITIONAL INFORMATION*", "Please help me arrange this journey"];
    let last = -1;
    for (const part of order) {
      const at = m.indexOf(part);
      expect(at, part).toBeGreaterThan(last);
      last = at;
    }
    expect(m).toContain("6 nights");
  });

  it("survives encoding with special characters intact", () => {
    const m = buildJourneyMessage(complete());
    const url = whatsappUrl(m, TEST_NUMBER)!;
    expect(decodeURIComponent(url.split("?text=")[1])).toBe(m);
    expect(url.length).toBeLessThan(4000);
  });
});

describe("validation", () => {
  it("accepts a complete request", () => {
    expect(Object.values(validateAll(complete(), TODAY)).some(Boolean)).toBe(false);
  });

  it("requires at least one interest", () => {
    const r = { ...complete(), interests: [] };
    expect(validateStep(0, r, TODAY).interests).toBeTruthy();
  });

  it("rejects past arrival and departure before arrival", () => {
    expect(validateStep(2, { ...complete(), arrival: "2026-01-01" }, TODAY).arrival).toBeTruthy();
    expect(validateStep(2, { ...complete(), departure: "2027-07-10" }, TODAY).departure).toBeTruthy();
  });

  it("requires a name and a way to reply", () => {
    const e = validateStep(7, { ...complete(), name: " ", whatsapp: "12", email: "not-an-email" }, TODAY);
    expect(e.name).toBeTruthy();
    expect(e.whatsapp).toBeTruthy();
    expect(e.email).toBeTruthy();
  });
});

describe("other builders", () => {
  it("formats dates independent of timezone", () => {
    expect(formatDate("2027-01-02")).toBe("Sat, 2 Jan 2027");
    expect(formatDate("")).toBe("");
    expect(nightsBetween("2027-01-01", "2027-01-04")).toBe(3);
    expect(nightsBetween("2027-01-04", "2027-01-01")).toBeNull();
  });

  it("builds transport, stay, contact and context messages", () => {
    const t = buildTransportMessage({ service: "Airport pickup & drop-off", pickup: "Kigali International Airport", destination: "Kigali Marriott", date: "2027-03-01", time: "22:30", passengers: 3, luggage: "Standard", returnTrip: true, flightNumber: "WB 101", name: "Test", notes: "" });
    expect(t).toMatch(/Pickup: Kigali International Airport/);
    expect(t).toMatch(/Flight number: WB 101/);
    expect(t).toMatch(/Return trip: Yes/);

    const s = buildStayMessage({ destination: "Lake Kivu", type: "Lakeside resorts", budget: "Comfort", guests: 4, rooms: "", checkIn: "2027-03-01", checkOut: "2027-03-04", name: "Test", notes: "" });
    expect(s).toContain("(3 nights)");
    expect(s).not.toContain("Rooms:");

    expect(buildContactMessage({ name: "Test", email: "", topic: "Transport", message: "Hello" })).not.toContain("Email:");
    expect(contextMessage({ kind: "destination", name: "Lake Kivu" })).toContain("*Lake Kivu*");
    expect(contextMessage({ kind: "experience", name: "Gorilla trekking", destination: "Volcanoes National Park" })).toContain("Gorilla trekking");
  });

  it("encodes mailto subject and body", () => {
    const u = mailtoUrl("team@example.com", "Hi & welcome", "Line 1\nLine 2");
    expect(u).toBe("mailto:team@example.com?subject=Hi%20%26%20welcome&body=Line%201%0ALine%202");
  });
});
