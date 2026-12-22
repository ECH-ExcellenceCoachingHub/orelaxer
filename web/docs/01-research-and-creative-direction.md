# ORELAXER website: research and creative direction

Phase 1 output. This file records what was studied, what was decided and why, so that later design and copy decisions can be traced back to evidence.

## 1. Source material studied

The full ORELAXER brand package (`Documents/orelaxer/ORELAXER BRAND IDENTITY`) was reviewed, not only the guidelines PDF:

| Asset | What it gives the website |
|---|---|
| Brand Guidelines v1 (25 pp.) | Positioning, voice, palette and proportions, type scale, graphic language, photo direction, licence rules |
| `05_COLOUR_AND_TYPOGRAPHY` | Exact tokens (CSS/JSON) and the OFL font files for Cormorant Garamond and Manrope |
| `03_LOGO` | Outlined SVG masters: horizontal, primary, stacked, icon and small icon in full colour, reversed, white, mono, plus a favicon set |
| `06_GRAPHIC_ELEMENTS` | Imigongo chevron and diamond tiles, horizon rule, reflection bars, arch-frame mask, and 14 line icons on a 48 px grid |
| `07_PHOTOGRAPHY` | Shortlist of 18 Unsplash images with credits, plus four gaps (culture, stays, team, premium gorillas) |
| Design audit | Open business items: the contact details in templates are placeholders (+250 788 000 000, hello@orelaxer.com, KG 7 Ave) |

### Brand rules that constrain the web build

These come straight from the guidelines and override personal taste:

- **One serif headline per layout.** Everything else is set in Manrope. Labels use capitals with wide tracking; sentences are never set in capitals.
- **Cormorant never below 20 px on screen.** Use Manrope for prices, tables and numbers, because Cormorant has old-style figures.
- **Colour proportion:** roughly Mist White 45, Kivu Blue 20, Warm Sand 15, Volcanic Ink 10, Teal 6, Tan 4. No gradients *between* brand colours, no saturated blues, and **no more than one accent per layout**.
- **Accessible pairs:** Ink on Mist 13.8:1, Kivu Blue on Mist 6.3:1, Mist on Kivu Blue 6.3:1. Teal and Tan are for large type, graphics and accents only, never body text.
- **Patterns are quiet:** low contrast, tone-on-tone, never behind body text, never at equal weight with the logo.
- **Icons:** 2.5 px line, rounded caps, no fills. **No gorillas or animals as icons**; wildlife belongs in photography.
- **Photo overlays:** Volcanic Ink at 40–85 %, as a top or bottom gradient only, never a flat tint over the whole image.
- **Logo:** use the outlined masters only. Never retype, recolour, rotate or add effects. Clear space equals the radius of the sun-O. The horizontal version has a minimum width of 100 px.

## 2. Research: how art makes a website feel warm and artistic

The question asked was how art is used on websites to create warmth and engagement. Studying premium travel, hospitality and heritage-brand sites, plus design commentary, turned up six patterns. Each is followed by how ORELAXER applies it.

### 2.1 Authored marks over generated decoration
The strongest recent example is Hermès's January 2026 redesign. It commissioned 12 hand-drawn illustrations, one per section, and commentary credits them with making the site feel *authored rather than generated*. Warmth comes from evidence of a human hand.

**ORELAXER application:** The brand already has authored marks: the Imigongo chevron and diamond, built by hand in code from the traditional relief art, and the sun-O with its reflection bars. The site uses these as its "hand" instead of stock illustration. Each section receives one carefully placed craft element, never a wallpaper.

### 2.2 Heritage pattern as texture, not ornament
Hospitality sites that do this well, such as Baan Sri Dha in Chiang Mai and Banyan Tree, repeat a single heritage-derived motif at low contrast as background texture. They pair it with natural-material photography and an earthy palette.

**ORELAXER application:** Imigongo is a living Rwandan art form. It is believed to date to the late 18th or early 19th century and is attributed to Prince Kakira. Artisans, many of them women's cooperatives near Nyakarambi in Kirehe, revived it after 1994. Traditional imigongo uses black, white and red. The site does **not** imitate those colours. It uses the brand's tonal interpretations: sand-on-mist and tonal blue. That respects the art while keeping the palette calm. The About page and the cultural experiences page tell the real story of the craft, so the pattern carries meaning rather than serving as ethnic decoration.

### 2.3 Restraint signals luxury
Editorial luxury travel sites are consistently described as knowing what to leave out. They use generous whitespace, few elements per screen and a characterful serif. Dünhofenhütte and the Framer villa case studies make warmth come from simplicity.

**ORELAXER application:** One idea per section. Long vertical rhythm. Large Cormorant headlines with short Manrope supporting copy, kept to the guideline's 45–75 characters per line.

### 2.4 Photography is the primary storyteller
Industry commentary on travel design treats high-fidelity imagery as the main way of transporting a visitor somewhere. Some concepts, such as Here & Away, go further and turn photographs into navigation.

**ORELAXER application:** Photography carries the destinations. The destination index on the home page *is* a set of photographs, with no generic cards. Wherever possible, images are authentic Rwandan work by Rwandan photographers.

### 2.5 Frames and windows create intimacy
Arched and shaped image frames turn a photo from a rectangle into a *view*: a window or a doorway. They are common in hospitality design because they read as architectural and welcoming.

**ORELAXER application:** The brand's arch frame echoes the sun arc of the logo. It is used as the signature photo window: in the hero composition, on experience pages and on the journey planner. It is limited to one or two per page so it stays special.

### 2.6 Slow, physical motion
Award-winning heritage sites such as Prior Holdings (Awwwards and FWA Site of the Day) use few animations, and slow ones: reveals that behave like light, paper or water rather than UI.

**ORELAXER application:** The site has three motion ideas, all taken from the logo:
1. **Sunrise reveal:** images unmask upward from a horizon line.
2. **Reflection:** the reflection bars draw in under section headings.
3. **Drift:** slight parallax on large landscape photographs.

All motion respects `prefers-reduced-motion`.

## 3. Visual direction: "the calm explorer's field journal"

The concept is a premium travel magazine crossed with a host's handwritten notebook:

- **Day and evening rhythm.** The brand story contrasts exploration by day with relaxation by evening, and the page alternates the same way. Light Mist White and Warm Sand "day" sections hold destinations and experiences. Kivu Blue and Volcanic Ink "evening" sections hold storytelling, the service promise and the planner.
- **Editorial grid.** A 12-column grid with deliberate asymmetry: images bleed off one edge, text columns sit off-centre, and captions with photographer credits sit beside the images, as in a magazine.
- **Field-note details.** Small Manrope labels in capitals (location, coordinates, the best season) act like annotations in a journal. They make the site feel researched and knowledgeable, which reinforces trust.
- **Kinyarwanda touches.** *Murakaza neza* (welcome) and *Murakoze* (thank you) appear in small, sincere moments, as the tone of voice guidance invites.

## 4. Photography research and sourcing decision

- The brand shortlist names 18 **Unsplash** images. Unsplash blocks automated downloading, so in this build environment those images could not be fetched without a logged-in account. They remain recorded as a sourcing route in the licence register.
- **Wikimedia Commons** was used as the primary free source instead. It hosts substantial authentic Rwandan photography, much of it from Rwandan contributors through projects such as Wiki Loves Africa. Each file carries a machine-readable licence. Only **CC0, CC BY and CC BY-SA** files at least 1600 px wide were considered, because those licences permit commercial use with attribution.
- Every image used is recorded in `docs/image-credits.md` and `src/content/images.ts`, with its photographer, licence, licence URL and source page. Photographer credits are also shown on the site, both beside images and on the `/credits` page.
- **Gaps that still need commissioned or partner photography**, per the brand's own gap list: Intore and Imigongo artisans with model releases (C1), partner hotel interiors with written permission (C2), ORELAXER team photography (C3), and premium editorial gorilla photography (C4). Where Commons had no authentic Rwandan image for a need, such as specific luxury hotel interiors, the site uses an honest alternative (a Rwandan landscape, or the brand's pattern art) rather than a generic stock image passed off as Rwanda.

## 5. Factual research used in copy

Copy states facts conservatively and points visitors to confirmation:

- **Seasons:** Rwanda has a long dry season from about June to mid-September and a short dry spell from about mid-December to early February. The long rains fall from about March to May, and the short rains around October and November. Sources: Visit Rwanda and multiple specialist operators.
- **Gorilla trekking:** Permits are issued by the Rwanda Development Board (RDB) and are limited in number. Visits allow one hour with a habituated family, and the minimum age is 15. Permit prices change and are subject to RDB promotions; RDB extended promotional rates to 31 December 2026. **The site therefore does not publish permit prices.** It states that ORELAXER confirms current fees and availability with the customer.
- **Nyungwe canopy walkway:** It is suspended high above the forest floor in a valley of the montane rainforest. Visit Rwanda and Google Arts & Culture describe it at about 70 m.
- **Intore:** Inscribed on UNESCO's Representative List of the Intangible Cultural Heritage of Humanity in 2024.

## 6. Information still required from the business

See `docs/business-information-required.md`. The main items are the real WhatsApp number, email, office address, social handles, registration and licensing details, and payment terms.

## Sources

- Hermès 2026 redesign commentary: https://www.nucleus.co.uk/opinion/The-Architecture-Of-Digital-Luxury
- Luxury travel design patterns: https://mediaboom.com/news/luxury-travel-website-design/
- Spain Collection case study (Codrops): https://tympanus.net/codrops/2025/12/18/spain-collection-evolving-a-luxury-website-into-a-digital-ecosystem/
- Here & Away editorial concept: https://abduzeedo.com/here-away-web-design-treats-travel-editorial
- Prior Holdings (Immersive Garden): https://immersive-g.com/projects/prior-holding
- Hospitality designs (DesignRush): https://www.designrush.com/best-designs/websites/hospitality
- Imigongo: https://en.wikipedia.org/wiki/Imigongo · https://www.afar.com/magazine/from-the-ashes-rwandas-traditional-imigongo-art-is-on-the-rise · https://www.nationalgeographic.com/culture/article/imigongo-cow-dung-art-rwandan-widows-recover-genocide
- Intore (UNESCO): https://ich.unesco.org/en/RL/intore-02129
- Canopy walkway: https://www.visitrwanda.com/interests/canopy-walkway/
- Gorilla permit promotions: https://www.newtimes.co.rw/article/32426/news/tourism/promotional-rates-for-gorilla-trekking-extended
- Seasons: https://www.expertafrica.com/rwanda/info/rwanda-weather-and-climate · https://www.safaribookings.com/rwanda/best-time
