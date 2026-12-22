# ORELAXER: Rwanda journeys & stays

The website for **ORELAXER**, a one-stop travel and tourism company based in Rwanda. *Your Journey. Our Responsibility.*

It is built with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Motion (Framer Motion) and Leaflet with OpenStreetMap.

---

## Quick start

```bash
# Node.js 20.9+ (22 LTS recommended)
npm install
cp .env.example .env.local      # then fill in real contact details
npm run dev                     # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (prerenders all pages) |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint (Next.js and React Compiler rules) |
| `npx tsc --noEmit` | Type check |

## Configuration: contact details and the WhatsApp number

**All contact information is read from environment variables** in [`src/config/site.ts`](src/config/site.ts). None is hard-coded or invented. See [`.env.example`](.env.example) for every variable.

The most important one is the WhatsApp number:

```
NEXT_PUBLIC_WHATSAPP_NUMBER=2507XXXXXXXX   # digits only, country code first, no + or spaces
```

| When `NEXT_PUBLIC_WHATSAPP_NUMBER` is… | Then… |
| --- | --- |
| set | Every WhatsApp button opens `https://wa.me/<number>?text=<encoded message>` with a message that fits the page. |
| empty | Buttons fall back to the journey planner. Forms offer "Send by email" (if `NEXT_PUBLIC_CONTACT_EMAIL` is set) and "Copy request text". |

`NEXT_PUBLIC_*` values are compiled into the build, so **rebuild and redeploy after changing them.**

## How the WhatsApp booking system works

1. **Journey planner** (`/plan`): 8 steps plus a review step.
   - The steps cover interests, destinations, dates, travellers, style, arrangements, special requests and contact details.
   - Every step is validated, and the review step lets travellers edit any answer.
   - The draft is kept in `sessionStorage` for the tab only.
2. **Message builder** ([`src/lib/whatsapp.ts`](src/lib/whatsapp.ts)) creates a structured, readable brief and URL-encodes it.
3. **Nothing is sent automatically.** WhatsApp opens with the message prefilled, and the traveller presses send.
4. **Context-aware buttons** across the site prefill relevant messages. Examples: the destination name, the experience, accommodation filters, transport details.
5. **Inquiry forms** on Accommodation, Transport and Contact share one send panel: WhatsApp, an email fallback, copy-to-clipboard and a message preview.
6. All copy makes clear that a request is **not a confirmed booking**.

## Project structure

```
src/
  app/                     Routes (App Router)
    page.tsx               Home (12 sections)
    discover/[slug]        Destinations + interactive map
    experiences/[slug]     Experiences
    accommodation/         Stay finder (filters) + request form
    transport/             Services, road times + request form
    services/ about/ contact/ faq/
    inspiration/[slug]     Travel articles
    plan/                  Smart WhatsApp journey planner
    privacy/ terms/ credits/
    sitemap.ts robots.ts manifest.ts not-found.tsx
  components/
    home/                  Homepage sections
    layout/                Header, Footer, floating WhatsApp, privacy notice
    planner/               Journey planner
    forms/                 Shared fields + SendPanel
    map/                   Leaflet map (lazy-loaded)
    ui/                    Brand marks, Photo, PageHero, Reveal, Gallery…
  config/site.ts           ← business details (from env)
  content/                 Destinations, experiences, stays, transport, FAQs, articles, images
  i18n/                    Locale config + dictionaries (en; fr/rw prepared)
  lib/                     whatsapp.ts, seo.tsx, helpers
  fonts/                   Self-hosted Cormorant Garamond + Manrope (OFL)
public/
  brand/                   Official logo, icons, patterns (from brand identity pack)
  images/photos/           Licensed Rwanda photography (see /credits)
docs/                      Research, design system, business info needed, testing…
```

## Editing content

All copy lives in typed files in `src/content/`:

- Add a destination: append to `destinations.ts`. Pages, the sitemap, the map pins and the planner options update automatically.
- Add a testimonial: only from a **real, verifiable** guest with consent. Add it to `testimonials.ts` with `verified: true` and a source. The homepage section switches from its empty state automatically.
- Add a photo: add the file to `public/images/photos/`, add its credit to `image-credits.json` and its alt text and caption to `images.ts`. A page fails loudly in development if a credit is missing.

## Deployment

The site builds to fully static pages, with one exception: the planner reads `?interest=` and similar parameters on the client. It runs on any Node host, and was designed for **Vercel**:

1. Push the project to a Git repository and import it in Vercel. Vercel detects Next.js; no configuration is needed.
2. Add the environment variables from `.env.example` under Project → Settings → Environment Variables.
   - Set `NEXT_PUBLIC_SITE_URL` to the final domain.
   - On preview deployments, set `NEXT_PUBLIC_ALLOW_INDEXING=false`.
3. Add the custom domain, then deploy.
4. After launch, submit `https://<domain>/sitemap.xml` in Google Search Console.

**Self-hosting:** `npm run build && npm start`, behind a reverse proxy with HTTPS. Node 20.9+ is required. Image optimisation runs on the server, so allow it about 1 GB of memory.

## Documentation

| Doc | Contents |
| --- | --- |
| [docs/01-research-and-creative-direction.md](docs/01-research-and-creative-direction.md) | How art and warmth are used on great websites, and the creative concept |
| [docs/02-design-system.md](docs/02-design-system.md) | Colours, type, spacing, components, motion, patterns |
| [docs/03-image-credits.md](docs/03-image-credits.md) | Every photo with author, licence and source |
| [docs/04-i18n.md](docs/04-i18n.md) | Adding French and Kinyarwanda |
| [docs/05-backend-roadmap.md](docs/05-backend-roadmap.md) | Future inquiries API, CMS, availability, payments |
| [docs/06-testing-report.md](docs/06-testing-report.md) | What was tested and the results |
| [docs/business-information-required.md](docs/business-information-required.md) | **Information the business must supply before launch** |
