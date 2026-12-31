# ORELAXER developer handoff (design phase, 21 Dec 2026)

Files in this folder support the "ORELAXER user flows and developer handoff" doc.
Nothing here is production code; it is a starting point for the build team.

| File | What it is |
|---|---|
| `orelaxer-tokens.json` | Design tokens (colour, type, spacing, radius, shadow, size). Source of truth. |
| `tokens.css` | The same tokens as CSS custom properties for the website and dashboards. |
| `orx_theme.dart` | Flutter `ThemeData` built from the tokens, plus `OrxStatusColors`. Needs Flutter 3.27 or later. |
| `component-map.csv` | All 257 screens with the design-system components each uses and suggested file paths. Mapped by keyword: confirm each row against the canvas. |
| `app_en.arb`, `app_fr.arb`, `app_rw.arb` | String-file skeletons. Each key has an `x-translation-status` (Draft, Machine-suggested, Pending review, Approved). |

## Rules carried into code

- Payment status, order status, booking status and delivery status are separate fields.
- No stored payment authority: each weekly delivery is confirmed and paid by the customer.
- Delivery zones, days, cut-offs, windows and fees come from admin settings. The values in the designs are demo data.
- French and Kinyarwanda strings ship only when their status is Approved. Until then, the build fills the empty `fr` and `rw` values from English (add this step to the l10n build script, since `flutter gen-l10n` does not do it by itself).
- Never hard-code colours or font sizes in screens.
