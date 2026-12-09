# Business information required before launch

The website was built without inventing any company facts. The items below must come from ORELAXER. Most are set as **environment variables** (see `.env.example`), so no code change is needed. Items marked *content* need a small edit in `src/content/`.

## Blocking: needed for the site to work as intended

| # | Item | Where it goes | What happens until then |
| --- | --- | --- | --- |
| 1 | ✅ **WhatsApp number**: supplied, 0788 535 156 (`250788535156`) | `NEXT_PUBLIC_WHATSAPP_NUMBER` | Configured. |
| 2 | ✅ **Enquiries email**: supplied, info@orelaxer.com | `NEXT_PUBLIC_CONTACT_EMAIL` | Configured. |
| 3 | **Final domain** | `NEXT_PUBLIC_SITE_URL` | Canonical URLs and the sitemap default to `https://www.orelaxer.com`. |
| 4 | **Registered legal name** (e.g. "ORELAXER Ltd") | `NEXT_PUBLIC_LEGAL_NAME` | Footer and legal pages say "ORELAXER". |

> The brand pack's Design Audit lists **+250 788 000 000**, **hello@orelaxer.com** and **KG 7 Ave** as placeholders. They have deliberately **not** been used.

## Important: for trust and SEO

| # | Item | Where |
| --- | --- | --- |
| 5 | ✅ Phone number for display: +250 788 535 156 (same as WhatsApp; confirm it also takes calls) | `NEXT_PUBLIC_PHONE_DISPLAY` |
| 6 | Office address (street and building) | `NEXT_PUBLIC_ADDRESS_LINE` |
| 7 | Opening or response hours | `NEXT_PUBLIC_OPENING_HOURS` |
| 8 | Social media profile URLs | `NEXT_PUBLIC_*_URL` |
| 9 | **RDB tourism licence / registration number**, and any memberships (e.g. RTTA) | *Content*: add to the footer and About page **only once verified** |
| 10 | Year founded, team members, founder story | *Content*: the About page currently uses only the brand-strategy story |
| 11 | Booking conditions: deposit, payment methods, cancellation and refund policy | `/terms` and the FAQ "Booking & payments" group |
| 12 | Privacy contact person and data-retention period | `/privacy` |
| 13 | **Legal review** of Privacy and Terms against Rwanda's Law No. 058/2021 on data protection | `/privacy`, `/terms` |

## Content that can grow over time

| # | Item | Notes |
| --- | --- | --- |
| 14 | **Real guest testimonials** | Only verifiable reviews (e.g. Google or TripAdvisor links, or written consent). Add to `src/content/testimonials.ts`; the homepage section appears automatically. |
| 15 | Partner lodges and hotels | Only with written agreements and photo permission. The site currently shows *types* of stay, not named properties. |
| 16 | Own photography | Per the brand's gap list: Intore and Imigongo artisans with model releases, partner interiors, team portraits, premium gorilla photography. Replace keys in `src/content/images.ts`. |
| 17 | Sample itineraries and "from" prices | Only if ORELAXER wants to publish them, and kept up to date. |
| 18 | Professional French and Kinyarwanda translations | See `docs/04-i18n.md`. |
| 19 | Analytics choice (e.g. Plausible, or GA4 with consent) | If added, replace the privacy notice with a consent banner and update `/privacy`. |
| 20 | Google Business Profile | Helps local SEO and provides a source for real reviews. |

## Statements on the site that the business should confirm

These describe services, not facts about the company's history, but please confirm that they reflect how ORELAXER works:

- Airport pickups are available at any hour, and flight tracking is used when a flight number is shared (Transport).
- Self-drive and driver-guided options can be discussed on request (Private car hire).
- Accessible-travel requests are considered individually (Custom arrangements).
- Gorilla permits are applied for on the guest's behalf once an itinerary is approved (Experiences, FAQ).
- A team member replies personally to every enquiry (Contact, How it works).
