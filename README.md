# ORELAXER: Mall & Travel platform

ORELAXER is a Rwandan Mall (groceries and household goods, including weekly baskets) and travel service (stays, car hire, experiences). This repository holds every part of it. Each project lives in its own folder and installs and runs on its own.

| Folder | What it is | Stack |
|---|---|---|
| [`backend/`](backend/README.md) | API for every client: accounts, catalogue, baskets, orders, payments, delivery, travel, suppliers | NestJS 12, PostgreSQL (Neon) via Prisma |
| [`web/`](web/README.md) | Public website and Mall, admin dashboard (`/admin`), supplier portal (`/supplier`) | Next.js 16, React 19, Tailwind 4 |
| [`customer_app/`](customer_app/) | Customer mobile app (Mall, weekly basket, travel, tracking) | Flutter |
| [`driver_app/`](driver_app/) | Delivery driver app (routes, live GPS, proof of delivery) | Flutter |
| [`packages/tokens/`](packages/tokens/README.md) | Design tokens and status vocabularies: one source, generated into each project | Node (no dependencies) |
| [`packages/orx_ui/`](packages/orx_ui/README.md) | Flutter design system shared by both apps | Flutter |
| `design/` | Design handoff files (not served by any app) | â€” |

## Rules every project follows

- **Separate statuses.** Order, payment, booking and delivery status are separate fields.
- **No stored payment authority.** Customers confirm and pay each weekly delivery themselves.
- **Delivery settings come from admin.** Zones, days, cut-offs and fees come from admin settings and are never hard-coded.
- **Approved translations only.** French and Kinyarwanda text ships only when its status is Approved; until then, English is shown.
- **No hard-coded styling.** Colours and font sizes come from `packages/tokens`.

## Repo-wide commands (run here)

```bash
npm run tokens         # regenerate tokens into web/ and packages/orx_ui
npm run check          # tokens up to date, no hard-coded styles, token tests, web lint/types/tests
```

Each project also has its own commands: `npm run dev` in `web/`, `flutter run` in each app, and so on.
