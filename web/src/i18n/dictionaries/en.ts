/**
 * Interface strings (navigation, buttons, notices). Long-form content
 * (destinations, experiences, articles) lives in src/content and will gain
 * per-locale files in the same shape when translations are commissioned.
 */
import { adminEn } from "./admin-en";
import { mallEn } from "./mall-en";

export const en = {
  nav: {
    home: "Home",
    discover: "Discover Rwanda",
    experiences: "Experiences",
    accommodation: "Accommodation",
    transport: "Transport",
    services: "Our Services",
    about: "About Us",
    contact: "Contact",
    plan: "Plan Your Journey",
    menu: "Menu",
    close: "Close",
    skip: "Skip to content",
  },
  cta: {
    planJourney: "Plan Your Journey",
    exploreRwanda: "Explore Rwanda",
    chatWhatsApp: "Chat on WhatsApp",
    needHelp: "Need help planning?",
    bookingEnquiry: "Booking enquiry",
    sendRequest: "Send my travel request",
  },
  notices: {
    notABooking: "A WhatsApp enquiry is a request for assistance, not a confirmed booking.",
    privacy: "This site uses no tracking cookies. Map tiles load from OpenStreetMap.",
  },
  promise: "Your Journey. Our Responsibility.",
  mall: mallEn,
  admin: adminEn,
};

/** Every other locale must provide the same keys. */
export type Dictionary = typeof en;
