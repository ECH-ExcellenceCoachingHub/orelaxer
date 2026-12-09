# Backend roadmap

The site launches as a **static, server-free** front end. Enquiries travel by WhatsApp or email, which the traveller sends themselves. This is deliberate: there is no fake booking engine, no stored personal data, and no claim that something is "confirmed".

When ORELAXER is ready, these upgrades fit the existing structure without a redesign.

## 1. Inquiries API (first step)

All forms already build a typed object: `JourneyRequest`, `StayRequest`, `TransportRequest` or `ContactRequest` (in `src/lib/whatsapp.ts`). The upgrade:

1. Add a Server Action or Route Handler, `app/api/inquiries/route.ts`, that validates the object again on the server (for example with zod).
2. Store it in a CRM or database such as HubSpot, Airtable or Postgres, and notify the team by email or WhatsApp Business API.
3. In `SendPanel`, add "Send to ORELAXER" next to WhatsApp, and return a reference number. The wording stays "request received", **not "booked"**.
4. Add spam protection (Cloudflare Turnstile), rate limiting, and a privacy-policy update.

## 2. Content management

The content types in `src/content/types.ts` map one-to-one onto a headless CMS such as Sanity, Contentful, Payload or Strapi. Swap the imports for fetches inside `"use cache"` functions, and revalidate on publish with `revalidateTag`.

## 3. Accommodation availability

Only add this once partner agreements exist. Connect a channel manager or partner API behind an adapter, and show "on request" when live data is unavailable. **Never show cached prices as live.**

## 4. Payments

Deposits are taken **after** a written quotation is approved. Use a hosted payment page (for example Flutterwave, which supports Mobile Money in Rwanda, or Stripe), linked from the quotation rather than taken on the website. This keeps card data off ORELAXER systems.

## 5. Analytics

Use a privacy-friendly option (Plausible or Umami), or GA4 behind a consent banner. Track these events: `planner_step`, `whatsapp_open`, `email_open`, `copy_request`. Update `/privacy` at the same time.
