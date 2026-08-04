# JOIST — Bilt Design System

JOIST is Bilt's internal design system — a unified library of tokens, components, and patterns shared across web and native apps. Two platform packages ship in parallel: **bds-web** (web) and **bds-mobile** (React Native), both fed by a design-token monorepo that bridges Figma and code.

## Version history
- **v1.0** (Nov 2024 – Jun 2025) — first phase; core foundations.
- **v2.0** (started Apr 2025) — "build the base to create easy parity between design and platforms".
- **v3.0** (started Jan 2026) — refinement, higher-order components, complex components.

## Sources used to build this design system
| Source | Path / Link |
|---|---|
| Brand Guidelines 2026 | `uploads/Brand Guidelines 2026 .pdf` |
| GT America font files | `uploads/GT-America-*.{ttf,woff,woff2,otf}` |
| Figma — B2B Patterns | mounted (29 pages incl. Data-table, Nav, Stepper, Tags, Marketing…) |
| Figma — Icon Library | mounted (1,500+ icons; `🔳✅ icon/<name>/<name>-regular`) |
| Figma — Color Library | mounted (primitive + functional tokens + APCA pairing tool) |
| Figma — Typography Library | mentioned, awaiting re-mount |
| Figma — Foundation Library | mentioned, awaiting re-mount |
| Figma — Hotels, Travel Tab | mentioned, awaiting re-mount |
| GitHub — bds-web / bds-mobile / token monorepo | **not yet accessible** — see caveats |

## Foundations
- **Semantic color tokens** in three domains: `element/*` (structural), `action/*` (interactive), `status/*` (feedback). A `color="status"` prop drives tier/state-based coloring rather than hardcoded hex.
- **Spacing + layout** on a 4pt grid via `theme.newTheme.space` and `theme.newTheme.layout`.
- **Elevation** = internal outline (inset 1px low-alpha) **plus** external drop shadow. Never a shadow alone.
- **Icon tokens** unified across all components — one icon set, sized by token.
- **Motion** uses cubic-bezier easings in `--easing-standard`, `--easing-emphasized`, `--easing-decelerate`, `--easing-accelerate`.

## Component library (partial)
Cards · Sheets (Cover, Dialog, Interstitial, Filter, BaseSheetPartial) · Rails (Navigation, FloatingContent, ElevatedToolbar) · InteractiveRow · Buttons (Button, ButtonLink, SegmentedButton, NavigationButton) · Chips (Group, Filter, Assist) · Carousel · Stepper · CategoryTile · ResultsView · ContextMenu · TextEntry · Markdown primitives.

---

## CONTENT FUNDAMENTALS

Bilt's voice is **understated, neighbourly, and confident**. It never shouts, never over-explains, never uses emoji in product UI.

**Tone**
- Conversational but precise. Short sentences. Plain nouns — "Points", "Rent Day", "Neighborhoods" — are treated as proper nouns and capitalized.
- Second person ("you") when talking to a member; first-person plural ("we") when Bilt acts on their behalf.
- Numbers carry meaning. Prices, point totals, dates get their own typographic treatment (tabular `numeral/*` tokens) rather than inline text.

**Casing**
- Sentence case for **all** UI copy — headings, subheadings, captions, labels, chips, buttons, nav, table headers. No Title Case, no UPPERCASE, no small-caps.
- JOIST does **not** use mono-uppercase "overline" labels, drop caps, or first-letter styling. These are legacy patterns we have deliberately moved away from.
- GT America Mono is reserved for: code, filenames, timestamps/metadata, and numerals inside tabular data. Never as a UI label.
- Currency and point values never abbreviate: "$1,234.89" and "9,467 pts" — never "$1.2k".

**Examples (from product + brand)**
- Hero: "Amazingly few discotheques provide jukeboxes." (brand guideline specimen)
- Rail labels: "Home", "Rent", "Travel", "Card", "Neighborhoods"
- Empty states: "Nothing here yet" (no exclamation)
- Confirmations: "You're booked" → followed by plain details, not celebratory copy.
- Errors: factual and single-sentence. "That card couldn't be added. Try again?" — no "Oops" or apology.

**Emoji**: never in production UI. Allowed in internal Figma frame names only (e.g. `🔳✅ icon/template`).

---

## VISUAL FOUNDATIONS

**Color vibe**
Neutral-dominant — almost editorial. Pages default to white (`#fdfeff`) with near-black ink (`#0c0c0c`). Accent is **dark blue** (`#186faa`) for primary actions, and a warm **coral** (`#e77f88`) as a brand accent that appears in status tags, promo moments, and illustrations. Light blue (`#a0d4ff`) carries the dark-theme primary. Surfaces step down through a cool-gray neutral ramp (`#f6f8fa → #e2e4e6 → #cdcfd0`).

**Type**
- **GT America Variable** for everything — display, headings, body, labels, chips, buttons.
- **GT America Mono Variable** for code, timestamps, metadata lines, and dense tabular numerals. Never as a UI label.
- Display sizes go large (56–96px) and use a light/regular weight — never bold display type.
- Headings pair with "standard / minimal / emphasis" variants (weights 400 / 300 / 500 at the same size) so a designer can shift emphasis without breaking the rhythm.
- Sentence case throughout — no uppercased overlines, no drop caps, no small-caps.

**Backgrounds & imagery**
- Flat white or flat near-black are the default. No gradient backgrounds on UI surfaces.
- The **Bilt Gradient** only appears in brand/marketing imagery — and even there, it evolves into **blurred photography**: motion blur, light blur, double exposure, smudge. Imagery is warm, intimate, urban — "the eye of a neighbor on the street, blurred city lights on an Uber ride home".
- No repeating patterns, textures, or illustrative SVG decoration on UI.

**Elevation & cards**
- Cards sit on a white surface with a ~12px radius and a hairline border (`rgba(0,0,0,0.04)` inset) plus a very soft drop (`0 2px 8px rgba(0,0,0,0.08)`). Almost no elevation at rest.
- Sheets slide up from the bottom with a stronger shadow (`0 -4px 32px rgba(0,0,0,0.12)`) and a 1px top inner highlight for the "lifted" feel.
- Rails (navigation, floating toolbars) use `--elevation-rail`: 0 0 0 1px border + 0 8px 32px drop.

**Borders & radii**
- Default stroke: `#cdcfd0` (1px).
- Radii ladder: 4 / 8 / 12 / 16 / 24 / 32 / 999. Buttons and chips are `999` (fully rounded). Cards are `12–16`. Sheets are `24` top-corners only.
- "Protection gradients" over photography are preferred; capsule backgrounds are only used when a gradient would break layout.

**Animation**
- Movement is crisp and short: 120–320ms. Default easing is `cubic-bezier(0.2, 0, 0, 1)` (standard).
- Fades and slides, never bounces. Sheets take 420ms with emphasized easing.
- Hover: 2% darker background (or `rgba(0,0,0,0.04)` overlay on tertiary). Press: 4% darker and `transform: scale(0.98)` on tappable surfaces.

**Transparency & blur**
- Reserved for sheet scrims (`rgba(0,0,0,0.28)`) and for overlay-vibrancy variants of cards placed over imagery. Not a decorative effect.

**Layout**
- Content max-width 1280px (dashboard) / 720px (reading).
- Page gutters are 24–32px. Dense B2B tables can flush to 16px.
- Fixed elements: top header (64px), left nav rail (64px collapsed / 240px expanded), right filter rail where applicable. Bottom sheets and bottom tab bars on mobile.

---

## ICONOGRAPHY

**System**: a unified, geometric 24×24 grid icon set (`🔳✅ icon/<name>/<name>-regular`) maintained in the **Icon Library** Figma (1,500+ symbols). Every icon has a single-color glyph that inherits `currentColor`. Variants include `regular`, `fill`, `highlight`, `inset`, and `template`.

**Style**: medium-weight strokes (~1.75px at 24px), generous corner rounding, no outlined+filled duplicates — the same glyph carries both treatments through variants. Bilt-specific glyphs (logo, bilt-points, bilt-coins, bilt-points-slash) live alongside generic ones (check, x, plus, warning).

**Delivery**: SVG exports live in `assets/icons/<name>.svg`. Drop them inline or as `<img>`. For tinting, embed inline and target `fill="currentColor"`.

**Emoji**: never as UI iconography. Unicode characters (→ ← ·) appear occasionally in flowing copy but never as a primary control icon.

**Substitutions flagged**: none. All icons used in this system come from the real Icon Library. A handful (funnel, sidebar, three-dot-horizontal, chart-line) were reconstructed from the Figma JSX rather than direct SVG export and may be marginally off — flagged for iteration.

---

## INDEX — files in this project

- `README.md` — this file.
- `SKILL.md` — skill manifest for Agent Skills / Claude Code.
- `bilt-design-principles.md` — **required reading.** Visual judgment, hierarchy, color semantics, composition, anti-patterns. Wins over other context on conflicts.
- `joist-design-system.md` — **required reading.** The top-down design workflow: frame → layout → toolbar → hero → action panel → sections.
- `colors_and_type.css` — all design tokens as CSS vars + type utility classes.
- `fonts/` — GT America Variable (proportional + mono, 2 .woff2 files covering full weight/italic range).
- `assets/icons/` — SVG icon set drawn from the JOIST Icon Library.
- `preview/` — per-asset HTML cards surfaced in the Design System tab.
- `ui_kits/web/` — bds-web recreation: components + `index.html` click-through.
- `ui_kits/mobile/` — bds-mobile recreation: components + `index.html` click-through.

---

## CAVEATS (important — please help iterate)

1. **GitHub access**: The JOIST repo (`bds-web`, `bds-mobile`, design-token monorepo) is not accessible through the connected GitHub App. All token names and structure are inferred from the Brand Guidelines + Figma. Real repo values may differ; please connect the repos so I can reconcile.
2. **Figma files are single-mount**: The workspace rotates between one .fig at a time. Color, Icon, and B2B Patterns libraries are all in scope but were not all available simultaneously. Typography, Foundation, Hotels, and Travel Tab libraries still need to be pulled.
3. **GT America Regular weight** wasn't in the font zip — the current CSS falls back to Medium at weight 400. Please provide `GT-America-Standard-Regular.woff2` to correct body weight.
4. **Semantic token names** match the Brand Guidelines (`element/background/surface`, `action/foreground/content/primary`, …) but the exact mapping to code variables is my best guess. Confirm against the bds-web source.
5. **Spacing scale**: no spacing numerics were exposed in the Brand PDF. The ladder here (`0 / 2 / 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 / 80 / 96`) matches a standard 4pt grid and should be ratified against `theme.newTheme.space`.
