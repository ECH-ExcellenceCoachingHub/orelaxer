# ORELAXER web design system

This design system is derived from *ORELAXER Brand Guidelines v1.0* and the Phase 1 handoff approved on 21 Dec 2026.

## 0. Tokens, rules and shared components

- **One source.** [`packages/tokens/src/orelaxer-tokens.json`](../../packages/tokens/src/orelaxer-tokens.json) generates the CSS variables (`--orx-*`), the Tailwind theme, the TypeScript constants and the Flutter tokens. Run `npm run tokens` after editing it. See [`packages/tokens/README.md`](../../packages/tokens/README.md).
- **No hard-coded colours or font sizes.** Tailwind's default palette and size scale are switched off. Use token utilities: `bg-action`, `text-fg-muted`, `bg-success-tint`, `text-body`, `text-caption`, `rounded-sm`, `shadow-elevation-1`, `min-h-touch`. `npm run check:styles` fails the build on hex, `rgb()` or literal sizes in `src/` and `packages/orx_ui/`. A line can opt out with `orx-allow: <reason>`.
- **The website's short colour names remain as aliases:** `kivu`, `ink`, `mist`, `sand`, `tan`, `teal`, `stone`, `line` (= hairline), `kivu-deep` (= kivu-blue-pressed). `sand-soft` is derived with `color-mix`.
- **Documented exception: the marketing editorial scale.** `.t-display`, `.t-heading`, `.t-title`, `.t-quote`, `.t-body`, `.t-lead` and `.hero-display` keep their fluid sizes, which run larger than the tokens. This stays until the owner decides whether the marketing pages adopt the token scale. New screens use the token sizes.
- **Shared components** are in [`src/components/orx/`](../src/components/orx/), with Flutter equivalents in [`packages/orx_ui/`](../../packages/orx_ui/README.md):
  - AppBar, Banner, BasketLine, Button, CategoryTile, DataTable, DateStrip, DeliveryTimeline, EmptyState, Kpi
  - OtpInput, Price, ProductCard, QuantityStepper, Skeleton, StatusChip and Tag, StayCard, Tabs, TextField, TravelCard

  The internal gallery is at `/dev/components`. It returns 404 in production unless `ORX_COMPONENT_GALLERY=1` is set.
- **Statuses.** Order, payment, delivery and booking status are separate fields with separate vocabularies (`packages/tokens/src/statuses.json`). A StatusChip always shows an icon and a word.
- **Money** is whole RWF, shown as "RWF 12,500" (`src/lib/money.ts`).

The sections below describe the marketing site's visual language.

## 1. Concept: the calm explorer's field journal

Every page moves between **day** (exploration: mist backgrounds, open photography, sunrise reveals) and **evening** (relaxation: Volcanic Ink sections, sand type, slower motion). Warmth comes from three things:

- **The hand-made.** Imigongo chevron and diamond patterns are used as tactile texture, always tone-on-tone and never behind body text.
- **Editorial restraint.** Generous space, a serif voice, and asymmetric compositions instead of uniform card grids.
- **Honest photography.** Real Rwanda only, credited, with one gentle colour grade so images feel like one set.

The research behind these choices is in [`01-research-and-creative-direction.md`](01-research-and-creative-direction.md).

## 2. Colour

| Token | Hex | Role | Share (guideline) |
| --- | --- | --- | --- |
| `mist` | #F7F3EC | Page background | 45% |
| `kivu` | #2F5F73 | Primary: buttons, links, blue sections | 20% |
| `sand` | #E6D7BF | Panels, image placeholders, type on dark | 15% |
| `ink` | #16282F | Text, evening sections, header on scroll | 10% |
| `teal` | #5B8A84 | Labels, icons, reflection bars | 6% |
| `tan` | #B4875A | Warm accent: numerals, rules, active map pin | 4% |
| `stone` | #5E6B6F | Secondary text | n/a |
| `sand-soft` | #EFE5D4 | Tonal panel tint (derived) | n/a |
| `line` | #E3DCCF | Hairlines (token `hairline`) | n/a |
| `kivu-deep` | #244A5A | Pressed/hover state (token `kivu-blue-pressed`) | n/a |

**Contrast** (WCAG 2.2):

- Ink on Mist is 13.8:1.
- Kivu on Mist is 6.3:1, so it is used for body links and buttons.
- Stone on Mist is about 5.3:1 and is acceptable for secondary text.
- Teal and Tan are used only for **labels (≥12 px bold capitals), large type, icons and graphics**, never for body copy.
- On Ink, text is Mist (≥ 80% opacity) or Sand.

## 3. Typography

Both fonts are self-hosted via `next/font/local`. They are variable WOFF2 files subset to Latin and Latin Extended (about 105 KB in total), with `display: swap`.

| Class | Font | Size (fluid) | Use |
| --- | --- | --- | --- |
| `.t-display` | Cormorant Garamond 500 | 44 → 100 px, lh 1.0 | One per page (H1 in heroes) |
| `.t-heading` | Cormorant 500 | 34 → 60 px | Section headings (H2) |
| `.t-title` | Cormorant 500 | 26 → 36 px | Card and sub-section titles |
| `.t-quote` | Cormorant 400 *italic* | 22 → 30 px | Pull quotes, the promise |
| `.t-label` | Manrope 600 CAPS, +0.24em | 12 px | Eyebrows, metadata |
| `.t-lead` | Manrope 400 | 17 → 20 px | Intro paragraphs |
| `.t-body` | Manrope 400 | 15.6 → 17 px, lh 1.65 | Body |
| `.t-caption` | Manrope 400 | 13 px | Photo captions and credits |

**Rules**

- The italic serif is used for emphasis inside headlines, e.g. "Rwanda, *beautifully* arranged."
- Labels are always preceded by a short rule (the **Eyebrow** component).
- Body measure is at most about 70 characters.

## 4. Layout and spacing

- **Container:** `.container-x`, at most 1440 px, with a fluid gutter `clamp(20px, 4vw, 56px)`.
- **Vertical rhythm:** `.section-y`, padding `clamp(80px, 11vw, 160px)`.
- **Grid:** 12 columns on desktop. Editorial sections offset columns, for example `lg:col-start-8`, and stagger cards (`md:mt-28`) for a magazine feel.
- **Breakpoints:** xs 416, sm 640, md 768, lg 1024, xl 1280, 2xl 1536. Desktop navigation appears at xl and above; below that, the full-screen menu is used.

## 5. Graphic language (Brand guidelines, pp. 15–16)

| Element | Implementation |
| --- | --- |
| **Imigongo chevron / diamond** | Utilities `.pattern-chevron-sand`, `-blue`, `-ink` and `.pattern-diamond-sand`, `-blue`, built from the official tile SVGs. Used on bands, utility-page headers and the 404 page. Text sits on a solid panel above it. |
| **Horizon rule** | `<HorizonRule />`: a hairline with reflection bars at its centre, used as a section divider. |
| **Reflection bars** | `<ReflectionBars />`: three tapering bars (the sun's reflection on Lake Kivu). Used as list bullets, the opening mark of the final CTA, and the loading state of the planner. They can animate (`animated`). |
| **Arch frame** | `.arch` and `.arch-soft`: a semicircular top, echoing the sun-O. Used for signature photographs (the home hero as it closes on scroll, Stay, the planner visual, About). |
| **Brand icons** | `<BrandIcon name=… />`: the official 14 line icons, inlined with `currentColor` and a 2.5 stroke. |

## 6. Components

| Component | Location | Notes |
| --- | --- | --- |
| Buttons | `.btn` with `.btn-primary`, `.btn-light`, `.btn-outline`, `.btn-ghost-link` | 48 px minimum height (44 px for compact), with a visible focus ring. |
| Form fields | `.input`, `.field-label`, `.field-hint`, `.field-error`; `components/forms/Fields.tsx` | Labels are always visible. Errors use `role="alert"` and `aria-describedby`. |
| Choice chips | `.chip` and `.chip-mark` | These are real radio or checkbox inputs. Styling uses `:has(input:checked)`. |
| `PageHero` / `SimpleHero` | `components/ui/PageHero.tsx` | Photo hero for content pages; patterned light hero for utility pages. Both include breadcrumbs with JSON-LD. |
| `Photo` | `components/ui/Photo.tsx` | Wraps `next/image`, pulls alt text, caption and credit from the image registry, and outputs AVIF or WebP. |
| `Gallery` | `components/ui/Gallery.tsx` | A 12-column editorial pattern of fixed-ratio frames, so there is no layout shift. |
| `Reveal` | `components/ui/Reveal.tsx` | IntersectionObserver reveal with three variants: `rise`, `fade`, and `sunrise` (a clip-path unmask). |
| `WhatsAppLink` | `components/ui/WhatsAppLink.tsx` | Context-aware. Falls back to `/plan` if no number is configured. |
| `SendPanel` | `components/forms/SendPanel.tsx` | WhatsApp, email and copy, plus a preview. Validation runs before any of them opens. |

## 7. Motion

Motion is slow and physical: sunrise, tide, drift.

- **Easing:** `--ease-calm` (`cubic-bezier(.22,1,.36,1)`) for entrances; `--ease-tide` for loops.
- **Durations:** about 0.45 s for interface feedback, 0.8–1.2 s for reveals, 1.6–1.8 s for image hover zooms, 24 s for the hero's slow zoom.
- **Reduced motion:** with `prefers-reduced-motion`, all animation and transitions are reduced to about 0 ms, smooth scrolling is disabled, and Motion components skip their transforms.
- **No scroll-jacking** and no parallax on body text.

## 8. Photography

- Only real photographs taken in Rwanda are used, and each location was checked against the source description.
- Licences are CC0, CC BY or CC BY-SA. Credits appear beside each image and on `/credits`.
- Each image was given a single treatment: resized to at most 2400 px wide, slight warmth (red ×1.025, blue ×0.975), shadows lifted (black point at 10/255), contrast ×0.97 and saturation ×0.96.
- Images are served through `next/image` at quality 60, 75 or 85. Heroes are preloaded; everything else is lazy-loaded.
- **Never use** AI-generated images, or photos from other countries labelled as Rwanda.

## 9. Accessibility checklist (built in)

- Skip link, landmarks, one H1 per page, and breadcrumbs as `nav`.
- Visible focus everywhere, including on dark sections (`.on-dark` switches the outline to sand).
- The mobile menu traps focus by closing on Escape and returns focus to the trigger.
- The map has an equivalent list of buttons, so it never depends on the canvas alone.
- Forms announce errors and the first invalid field receives focus.
- Colour is never the only signal; for example, planner progress also has text.
