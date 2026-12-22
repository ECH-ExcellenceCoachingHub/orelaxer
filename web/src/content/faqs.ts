import type { FaqGroup } from "./types";

/**
 * Answers are transparent about what ORELAXER does and does not do.
 * Regulatory facts (visas, health, permits) point travellers to official sources,
 * because rules change.
 */
export const faqGroups: FaqGroup[] = [
  {
    title: "Planning a Rwanda visit",
    items: [
      {
        q: "When is the best time to visit Rwanda?",
        a: "Rwanda can be visited all year. The long dry season (about June to mid-September) and the short dry spell (about mid-December to early February) are the most popular, especially for gorilla trekking and safaris. The rainy seasons (roughly March–May and October–November) bring green landscapes, fewer visitors and some muddy trails. Tell us what you would like to do and we will advise on timing.",
      },
      {
        q: "How many days do I need?",
        a: "As a guide: 3–4 days allows Kigali and gorilla trekking; 6–8 days adds Lake Kivu and either Akagera or Nyungwe; 10–14 days lets you see most of the country at a relaxed pace. We tailor every itinerary.",
      },
      {
        q: "Do I need a visa?",
        a: "Visa rules depend on your nationality and can change. Rwanda offers e-visa and visa-on-arrival options for many travellers. Please check the official Rwanda Directorate General of Immigration and Emigration (via Irembo) before you travel. We are happy to point you to the right information.",
      },
      {
        q: "Are there health requirements?",
        a: "Entry health requirements, such as yellow fever vaccination certificates for travellers arriving from certain countries, change over time. Please check official government guidance and speak with a travel health professional before your trip.",
      },
    ],
  },
  {
    title: "Gorilla trekking",
    items: [
      {
        q: "How do gorilla permits work?",
        a: "Gorilla trekking permits for Volcanoes National Park are issued by the Rwanda Development Board (RDB). Numbers are limited each day, so we recommend requesting them as early as possible. We confirm the current permit price and availability when you enquire, as fees and promotional rates change.",
      },
      {
        q: "Is there a minimum age?",
        a: "Yes. Trekkers must be at least 15 years old. Younger family members can enjoy other activities nearby, which we can arrange.",
      },
      {
        q: "How fit do I need to be?",
        a: "Treks range from under an hour to several hours each way, sometimes on steep, muddy ground at altitude. A reasonable level of fitness helps. Rangers try to match groups with suitable gorilla families, and local porters can carry your bag and help on the trail.",
      },
      {
        q: "How long do we spend with the gorillas?",
        a: "One hour, once the group reaches the gorilla family. This limit protects the gorillas and keeps the experience calm.",
      },
    ],
  },
  {
    title: "Accommodation",
    items: [
      {
        q: "Which hotels do you work with?",
        a: "We arrange stays across a range of hotels, lodges, resorts, apartments and guesthouses, and recommend options that suit your budget, style and route. We will always tell you which property we propose before anything is reserved.",
      },
      {
        q: "Can I see prices online?",
        a: "Not yet. Rates and availability vary by season and property, so we confirm them for your exact dates in a written quotation. We do not show estimated prices that might mislead you.",
      },
    ],
  },
  {
    title: "Transportation",
    items: [
      {
        q: "Can you collect me from Kigali International Airport?",
        a: "Yes. Share your flight number and arrival time, and a driver will meet you in arrivals. We can also arrange your return drop-off.",
      },
      {
        q: "What are the roads like?",
        a: "Rwanda's main roads are generally paved and well maintained, and traffic drives on the right. Journeys are often slower than distances suggest because of the hilly terrain, so we plan realistic travel times.",
      },
      {
        q: "Is anything different on the last Saturday of the month?",
        a: "Yes. Umuganda, the national community work morning, takes place on the last Saturday of each month. Many businesses pause and road travel may be restricted until around midday. We plan transfers around it.",
      },
    ],
  },
  {
    title: "Booking and payments",
    items: [
      {
        q: "How does booking with ORELAXER work?",
        a: "1) Send your travel request through our journey planner or WhatsApp. 2) We reply to understand your needs. 3) We send a written itinerary and quotation. 4) Only after you accept and complete the agreed payment steps do we make reservations and send confirmations.",
      },
      {
        q: "Is my WhatsApp request a confirmed booking?",
        a: "No. A WhatsApp or website request is an enquiry. Nothing is reserved or confirmed until we have sent you a written quotation, you have accepted it, and we have issued a booking confirmation.",
      },
      {
        q: "How do I pay?",
        a: "Accepted payment methods, deposit requirements and cancellation terms are set out in your written quotation before you commit. We never ask for card details over WhatsApp.",
      },
    ],
  },
  {
    title: "Travel arrangements",
    items: [
      {
        q: "Can you help during my trip?",
        a: "Yes. Our team is available on WhatsApp throughout your journey for changes, questions and local advice.",
      },
      {
        q: "Anything I should know before I pack?",
        a: "Rwanda restricts single-use plastic bags, so avoid packing items in them. Bring layers (evenings in the hills and mountains are cool), rain gear and comfortable walking shoes.",
      },
    ],
  },
];

export const allFaqs = faqGroups.flatMap((g) => g.items);
