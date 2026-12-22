# @orelaxer/tokens

One source of truth for ORELAXER colours, type, spacing, radius, shadows, sizes and status vocabularies. The website, the admin dashboard, the supplier portal, the backend and the two Flutter apps all read from it.

| Source (edit these) | What it holds |
|---|---|
| `src/orelaxer-tokens.json` | Design tokens. Copied from `design/handoff/12-developer-handoff/orelaxer-tokens.json` (21 Dec 2026), with the desktop type sizes from each style's usage note added as `fontSizeDesktop`. |
| `src/statuses.json` | Order, payment, delivery, booking and translation statuses, each with a label, tone and icon. These stay **separate fields** everywhere. |

| Generated (do not edit), written into each project | Used by |
|---|---|
| `web/src/design-tokens/tokens.css` | `--orx-*` custom properties (website, admin, supplier portal) |
| `web/src/design-tokens/tailwind-theme.css` | Tailwind v4 utilities (`bg-action`, `text-body`, `rounded-sm`, `shadow-elevation-1`, `min-h-touch`). Tailwind's default palette and font-size scale are switched off. |
| `web/src/design-tokens/tokens.ts`, `statuses.ts` | TypeScript (`import { tokens } from "@/design-tokens/tokens"`) |
| `packages/orx_ui/lib/src/generated/*.g.dart` | `customer_app` and `driver_app` through `package:orx_ui` |

Outputs are written into each project so no project imports files from outside its own folder (Next.js/Turbopack does not resolve files outside the app root).

```bash
# from the repo root
npm run tokens          # regenerate after editing a source file
npm run tokens:check    # fails if generated files are stale
npm run check:styles    # no hard-coded colours or font sizes in web/ and the Flutter code
npm run test:tokens     # generator and checker tests (node:test, no dependencies)
```

## Decisions recorded here

- **Radius follows the JSON:** buttons and inputs 6px, cards 8px, sheets and dialogs 12px. The handoff `orx_theme.dart` draft used 8 and 12; `packages/orx_ui` follows the JSON.
- **Status ids are proposals for phase 2.** The database enums in the NestJS and Prisma backend must use the same ids. The backend will check that they match.
- **Labels are English source text.** Translated labels come from reviewed language files in phase 7. French and Kinyarwanda are shown only once Approved.
