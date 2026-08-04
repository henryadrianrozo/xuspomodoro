# Handoff: XUs Pomodoro — local-first Pomodoro and quick timer

## Overview

A single-screen Pomodoro and quick-timer web app. One main screen, one toggleable
sidebar (history), one settings panel, one content page (About). No accounts, no
server, no sync — all state lives in the browser's `localStorage`.

Product thesis: a powerful tool that never looks like one. Three permanent timer
tiers, no automatic flow, no gamification. Breaks are always started by the user.

## About the design files

`Pomodoro.dc.html` in this bundle is a **design reference created in HTML** — a
working prototype that shows the intended look, behavior, and logic. It is not
production code to lift directly. The task is to **recreate this design in the
target codebase's existing environment** (React, Vue, SwiftUI, native, etc.)
using that codebase's established patterns, component library, and state
conventions. If there is no existing environment, pick the most appropriate
framework for the project and implement the design there.

The prototype is written in a streaming component format: markup in `<x-dc>`,
logic in a `class Component extends DCLogic` block near the bottom of the file
(a React class component minus `render()`; `renderVals()` returns the values the
markup binds to). Read the logic class for exact behavior — the timing,
persistence, and derived-data logic documented below is all there and is worth
porting closely.

Open it by serving the folder and loading `Pomodoro.dc.html` (it needs
`support.js` and `_ds/` beside it, both included).

## Fidelity

**High fidelity.** Final colors, typography, spacing, states, copy, and
interaction logic. Recreate the UI pixel-for-pixel using the codebase's existing
primitives where they exist. Every value below is the intended value.

---

## Design tokens

Declared as CSS custom properties on `:root`, overridden under
`[data-theme="dark"]`. Both themes are first class.

### Neutrals

| Token | Light | Dark |
|---|---|---|
| `--bg` page background | `#fdfeff` | `#0c0c0c` |
| `--surface` (mini timer fill, bar track) | `#f6f8fa` | `#1a1c1e` |
| `--hairline` all borders/dividers | `#e2e4e6` | `#2b2d2f` |
| `--ink` primary text | `#0c0c0c` | `#f6f8fa` |
| `--muted` secondary text | `#6a6a6a` | `#a4a6a8` |
| `--subtle` tertiary text, icons, placeholders | `#a4a6a8` | `#6a6a6a` |

### Semantic timer colors

Three colors only, used exclusively for the timer tiers. Fills are identical in
both themes; only the outer ring track changes.

| Tier | Fill | Text on fill | Ring track (light) | Ring track (dark) |
|---|---|---|---|---|
| Focus | `#E24B4A` | `#FCEBEB` | `#F2CFCE` | `#4d2726` |
| Short break | `#97C459` | `#173404` | `#DDEBC7` | `#39481f` |
| Long break | `#AFA9EC` | `#26215C` | `#E3E1F8` | `#3b3760` |
| Mini timers | `var(--surface)` + hairline border | `var(--muted)` | `var(--hairline)` | `var(--hairline)` |

Text on a colored circle is always the darkest stop of the same family — never
black, never white-gray.

The brand red `#E24B4A` is also used for the wordmark and for the enabled
"Clear all" destructive control. No other accent color appears anywhere.

### Typography

- Stack: `"Helvetica Neue", "GT America", Inter, system-ui, -apple-system, sans-serif`
  (GT America Variable is bundled under `_ds/.../fonts/` as the JOIST fallback).
- Two weights only: 400 regular and 500 medium. The wordmark is the single
  exception at 700. Never heavier elsewhere.
- `font-variant-numeric: tabular-nums` on `body` and all form controls, so
  countdowns do not jitter as digits change.
- Sentence case everywhere. No title case, no all caps, no small caps.

Sizes in use: 44px (focus circle), 32px (page h1), 22px (break circles), 19px
(About section headings, weight 500; sidebar summary numbers), 15px (body copy),
14px (nested About copy), 13.5px (intention input), 13px (wordmark, settings
inputs), 12.5px (settings labels, sidebar rows), 12px (mini circles, popover
rows, small buttons), 11.5px (chips, today label, Reset link), 11px (sidebar
section labels, meta), 10.5px (helper text, sidebar micro-actions).

### Geometry

- Radii: `999px` (circles, chips, pills, switches), `18px` (settings dialog),
  `14px` (info popover), `8px`/`6px` (settings inputs, tooltips).
- Borders: `0.5px solid var(--hairline)` everywhere. Hairlines only.
- **No shadows** except two: the info popover and settings dialog carry
  `0 2px 8px rgba(0,0,0,0.08)` (JOIST card elevation). No gradients on UI
  surfaces, no glows.
- Scrims: `rgba(0,0,0,0.28)` behind the sidebar and settings dialog.

### Motion

`cubic-bezier(0.2, 0, 0, 1)` (JOIST standard easing), 200ms for opacity/filter
changes. The ring drain uses `stroke-dashoffset` with a 250ms linear transition
so it advances smoothly between the 250ms repaint ticks.

---

## Screens / views

### 1. Main screen

Purpose: start a timer, name the session, see today at a glance.

Layout: one vertically and horizontally centered flex column,
`min-height: 100vh`, `padding: 56px 24px 64px`. Top to bottom:

1. Rainbow line (fixed to viewport, see below)
2. Intention field — 320 × 38px
3. Chip row — only while the intention field has focus
4. 36px gap
5. Focus circle — 180px
6. Break circles — 80px each, 28px apart, 26px below the focus circle
7. Today row — 34px below
8. Hairline divider — 240 × 0.5px, 34px above / 30px below
9. Mini timers — 38px each, 18px apart

The stack stays centered, so extra dot rows simply push the mini timers down.

**Toolbar** is *not* in the stack. It is fixed to the viewport corners at
`top: 18px`, `left: 20px` / `right: 20px`, so it reads as chrome rather than app
content. Icons only, `var(--subtle)`, no borders, no backgrounds, 8px padding
(≈35px hit area).

- Top left: sidebar toggle (19px), then the wordmark 6px to its right.
- Top right: info (19px), theme (18px), settings (19px), 2px apart.

**Wordmark**: `XUs Pomodoro`, Helvetica Neue 700, 13px, letter-spacing -0.01em.
`X` in `#E24B4A`, `Us` in `var(--ink)`, ` Pomodoro` in `#E24B4A`.

**Rainbow line**: 2px tall, fixed to the very top edge, full width,
`z-index: 100` (above the sidebar and every scrim, so it is never clipped).
`linear-gradient(90deg, #E24B4A, #E8A33F, #97C459, #3FB79C, #186faa, #8F87E8, #E77F88, #E24B4A)`
at `background-size: 300% 100%`, animated with
`@keyframes rbdrift { 0% {background-position: 0% 50%} 100% {background-position: 300% 50%} }`
over 40s linear infinite. Static under `prefers-reduced-motion: reduce`.
It is branding only — it carries no state and no progress information.

**Intention field**: 320 × 38px pill, hairline border, transparent background,
centered 13.5px text, placeholder `What are you working on?`. Free text,
recorded per session, surfaced in dot tooltips and sidebar history. `Enter`
blurs the field and starts a focus session.

**Chip row** (appears on intention focus, hides ~140ms after blur):

- Helper line above, 10.5px `var(--subtle)`, max-width 300px, centered:
  `Add a chip if you'd like to track this in your history long-term`
- Chips: 26px tall, 11px horizontal padding, 11.5px, fully rounded, 6px gaps,
  wrapping, centered in a 360px row. Sorted most-recently-used first.
  Unselected: transparent fill, hairline border, ink text. Selected: ink fill,
  bg-colored text, ink border.
- One chip per session maximum. Tapping the selected chip detaches it.
- A trailing 26 × 26px `+` opens a 96px inline text input; Enter confirms and
  immediately attaches the new chip, Escape cancels.
- Chips are entirely optional. A session with free text and no chip is valid and
  shows normally in history; it just does not roll into chip totals.
- Chips are created here and *managed* (rename / merge / delete) only in the
  sidebar.

**Timer circles** — three permanent tiers. They never merge, morph, or move.

| Tier | Outer box | Circle | Ring radius | Stroke | Circumference | Text |
|---|---|---|---|---|---|---|
| Focus | 196px | 180px | 95px | 2.5px | 596.9 | 44px |
| Break | 92px | 80px | 44.5px | 2px | 279.6 | 22px |
| Mini | 46px | 38px | 21.5px | 1.5px | 135.1 | 12px |

Each circle is a button containing an absolutely positioned SVG (rotated -90deg)
and the filled circle. The SVG holds two concentric circles: a track in the
tier's track color and, on top, the drain arc in the tier's fill color with
`stroke-dasharray` = circumference and `stroke-dashoffset` = `C × (1 − remaining/duration)`.
At idle the offset is the full circumference, so only the lighter track shows.
Mini timers have a single arc (no track) in `var(--subtle)`.

**The four states** (focus and break circles):

- **Idle** — whole number only: `25`, `5`, `15`. No colon, no seconds.
- **Running** — switches to `m:ss` immediately (25 → `24:59`; the end timestamp
  is set to `now + duration − 1ms` so the first paint reads 24:59). The ring
  drains. Every other timer object on the page drops to `opacity: 0.4`.
- **Paused** — clicking a running circle pauses it. The ring freezes, the fill
  gets `filter: saturate(0.3) brightness(1.04)` so the state is unmistakable,
  and a `Reset` text link (11.5px, `var(--muted)`) appears absolutely positioned
  directly beneath that circle. Clicking the circle again resumes.
- **Complete** — the circle returns to its idle whole number, a dot lands in the
  today row, the sound plays, the notification fires. No modal, no panel, no
  confirmation to dismiss. The arriving dot is the confirmation.

Clicking a different timer while one runs switches immediately, no confirmation;
the abandoned session is discarded. Reset means it did not happen: no dot, no
history entry, no record of any kind.

**Today row**: 11.5px `var(--muted)` line reading `Today · 1h 55m` (accumulated
focus time, breaks excluded); when the day is empty it reads `No sessions yet`
and nothing more. Below it, 9px dots with 8px gaps in a 111px-wide wrapping
centered row — exactly 7 per row, wrapping downward. Colored by session type
(focus red, short green, long purple), chronological left to right. Hovering a
dot shows a tooltip 16px above it (ink background, bg-colored text, 10.5px,
6px radius) reading `<intention> · <chip> · <time>`. Every dot also carries an
`aria-label` with type, duration, time, and intention — color is never the only
channel.

**Mini timers**: three 38px circles, `var(--surface)` fill, hairline border,
12px `var(--muted)` text. Press to start, press to pause. They fire sound and
notification and drive the tab title like any other timer, but produce no dots,
appear in no history, and count toward no totals. **There is no edit affordance
on the buttons** — no pencil, no hover state, no long-press, no context menu.
Editing happens only in settings.

### 2. Sidebar (history)

Toggled from the top-left icon. Overlays the content: fixed to the left edge,
340px wide, full height, `var(--bg)`, hairline right border, `z-index: 81` over a
`rgba(0,0,0,0.28)` scrim. Scrollable body, `padding: 26px 22px 8px`. Escape or a
scrim click closes it. Three stacked sections, no nested dropdowns:

**This week** — three inline stats, 19px numbers over 10.5px `var(--muted)`
labels, 22px apart: focus time, session count, daily average (week total ÷ 7).
Focus sessions only, last 7 days inclusive of today.

**By focus** — one row per chip, sorted by lifetime focus minutes descending:
12.5px name (click to rename inline), right-aligned 11px `<total> · <count>`
meta, a 3px `var(--muted)` bar on a `var(--surface)` track scaled to the largest
chip, and 10.5px `var(--subtle)` `Merge` / `Delete` actions. Merge reveals a row
of the other chips as 24px pills; picking one reassigns every session and deletes
the source. Delete keeps the sessions and clears their chip. Renaming rewrites
the chip on all its sessions. Empty state: `No chips yet`.

**History** — days in reverse chronological order, each row separated by a
hairline: 12.5px date (`Today`, `Yesterday`, else `Mon, Aug 3`), a right-aligned
run of 6px dots (max-width 130px, wrapping), and the day's focus total in 11px
`var(--muted)`. Clicking a day expands it into its sessions, newest first: a 6px
dot, the intention (or the tier name if blank) with the chip appended in
`var(--subtle)`, and `<minutes>m · <time>` on the right. Empty state:
`No sessions yet`.

**Footer** (pinned, hairline top border): `Export JSON` and `Export CSV` as 32px
pills, and one 10.5px `var(--subtle)` line: `Data stays in this browser.
Clearing browser data clears the app.` Export lives here, not buried in settings.

### 3. Settings

A centered dialog (not a page, and the only modal in the app): 440px wide,
`max-height: 86vh`, scrollable, 18px radius, hairline border, 24/26px padding,
over the standard scrim. Title `Settings` at 14px with an X close at top right.

- **Durations** — three number inputs in a row, 34px tall, 8px radius, labeled
  `Focus` / `Short break` / `Long break` in 11.5px `var(--muted)`. Clamped to
  1–180 / 1–60 / 1–90 minutes. These change the whole numbers on the three main
  circles.
- **Mini timers** — three bare number inputs in a row (1–180). No names: the
  button face always shows the number alone.
- **Alerts** — `Sound` switch; a row of three sound pills (`Soft`, `Chime`,
  `Wood`) that preview on selection; `Notifications` switch. If permission is
  denied the notification switch reads off and a 10.5px `var(--muted)` note
  explains: `This browser is blocking notifications. Allow them for this site in
  browser settings to turn them back on.`
- **Display** — theme pills (`Light` / `Dark` / `System`) and a
  `Browser tab countdown` switch.
- **Data** — `Export JSON`, `Export CSV`, `Import` (file input styled as a pill),
  a 10.5px line `Everything is stored in this browser only.`, then a pill text
  input `Type delete to clear all data` beside a `Clear all` button. The button
  sits at `opacity: 0.4` with hairline/muted styling and is disabled until the
  input reads `delete` (case-insensitive, trimmed), at which point it turns
  `#E24B4A` at full opacity.

Switches: 38 × 22px pill, hairline border, 2px padding, 16px knob.
Off = transparent track, `var(--subtle)` knob, knob left. On = `var(--ink)`
track, `var(--bg)` knob, knob right. `role="switch"` + `aria-checked`.

Deliberately absent, by design: auto-start toggles, streak goals, daily targets,
focus-mode blocking. Do not add them.

### 4. Info popover

Anchored under the info icon and nested *inside* the icon's wrapper, so the
trigger, the 6px vertical bridge, and the panel form one continuous hover
region — moving the cursor down into the panel never closes it. Opens on
`mouseenter` of that wrapper, closes on `mouseleave`; the icon also toggles it on
click for touch. 268px wide, 14px radius, 18px padding, hairline border, JOIST
card shadow. Contents: one 12.5px `var(--muted)` line
`A Pomodoro and quick timer that keeps everything in this browser.`, a hairline,
the three keyboard shortcuts as label/key rows (`Start / pause` — Space,
`Reset when paused` — Escape, `Start focus from the field` — Enter), a hairline,
and an `About` link. No onboarding tour, no coach marks, no first-visit tooltips.

### 5. About page

A full-screen view inside the app (not a separate document) with a
`← Back` link at 12.5px `var(--muted)`. 600px measure, `padding: 64px 24px 96px`,
`h1` `About` at 32px weight 400, letter-spacing -0.02em. Three sections with
19px weight-500 headings and 15px/1.7 body copy, separated by hairlines with
40px margins:

1. **Pomodoro Technique** — two short paragraphs, followed by a
   `More on the technique` / `Less on the technique` toggle that reveals three
   further paragraphs at 14px `var(--muted)`, indented 16px behind a hairline
   left border.
2. **How this app works** — three paragraphs.
3. **Who we are** — one paragraph. `XUs All` is set in weight 500 with the `X`
   in `#E24B4A`.

Exact copy is in the prototype; keep it verbatim.

---

## Interactions & behavior

- **Press a timer** → start it (or pause/resume it if it is already the active
  timer). Pressing a different timer starts that one and discards the current
  session silently.
- **Keyboard**: `Space` toggles start/pause on the active timer, or starts focus
  if none is running (ignored while an input is focused). `Escape` closes
  settings, then the sidebar, then resets a paused timer. `Enter` in the
  intention field starts a focus session. `Escape` in any input blurs it.
- **Notification permission** is requested on the first timer start, never on
  page load. If denied, the app keeps working silently and settings reflects the
  denied state.
- **Audio** is unlocked on the first user gesture (the first timer press
  provides it), so Safari and iOS do not swallow it. Sounds are synthesized with
  the Web Audio API — no audio files. Each is two or three oscillators with a
  12ms attack and an exponential decay: Soft = 523.25Hz + 784Hz sine (~0.9s),
  Chime = 880Hz + 1318.5Hz sine (~0.75s), Wood = 196Hz triangle + 392Hz square,
  short, struck twice 260ms apart.
- **Tab title** while any timer runs: minutes remaining plus a short label —
  `24m · Focus`, `4m · Break`, `9m · Timer`. Minutes only, never seconds, so it
  is scannable across a row of tabs. Idle title is the app name. Suppressed when
  the `Browser tab countdown` switch is off.
- **Favicon** is generated on a 32px canvas: a 13px-radius filled circle in the
  running tier's color, `#cdcfd0` when idle.
- **Theme**: the toolbar moon icon cycles light → dark → system; settings offers
  the three explicitly. `system` follows
  `matchMedia('(prefers-color-scheme: dark)')` live. Applied by setting
  `data-theme="light|dark"` on `<html>`. Default is **light**.

### Timing logic — the single most important non-visual requirement

Do **not** count down by decrementing a tick counter. Background tabs get
throttled and sleeping machines lose time; a naive implementation reports a
25-minute session finishing at 31 minutes.

Instead: when a timer starts, store the target end timestamp
(`Date.now() + duration − 1`). Every render, compute remaining as
`end − Date.now()`. A 250ms interval exists only to trigger repaints and to
detect `remaining <= 0`; it never does the arithmetic. Pausing stores
`left = end − Date.now()`; resuming sets `end = Date.now() + left`.

The active timer is persisted, so a refresh, an accidental tab close, or a crash
restores the session in progress. On load, a running timer whose end has already
passed is completed retroactively and its dot recorded.

---

## State management

```
settings   { focus, short, long, minis[{v}], sound, soundKind, notify, theme, tabTitle }
sessions   [{ id, ts (completion ms), type: focus|short|long, minutes, intention, chip }]
chips      [{ id, name, used (ms, for MRU sort) }]
active     { kind, dur (ms), end (ms), paused, left (ms), intention, chip } | null
```

`kind` is `focus`, `short`, `long`, or `mini0..2`. Mini timers are never written
to `sessions`.

UI-only state (not persisted): `intention`, selected `chip`, chip row open, new
chip draft, current view, sidebar/settings/info open, hovered dot, expanded day,
clear-confirmation text, chip rename/merge drafts, About expander.

Persistence: one `localStorage` key (`pomodoro.v2` in the prototype) holding
`{ settings, sessions, chips, active }`, written after every state change that
touches them. No network calls of any kind. On a first visit with no stored data
the prototype seeds a week of sample sessions and the chips `Reading`, `Coding`,
`Homework` so the history and totals are demonstrable — **drop the seed in
production** and let the real empty states show.

Export JSON (re-importable) and CSV (`date,time,type,minutes,intention,chip`)
are generated client-side as Blobs. Import replaces settings, sessions, and
chips. A malformed file surfaces one factual sentence: `That file could not be
read. Import a JSON file exported from this app.`

Make the local-only nature clear without being alarmist: one plain line on the
About page and one next to the export buttons. That is all.

---

## Copy tone

Intelligent first. Professional, concise, warm at the edges, never chatty.
Sentence case everywhere. No exclamation marks. Never "simply", "just", "easy",
"seamless", "unlock", or "successfully" — the result is the confirmation. Errors
state what happened and what to do in one sentence. Empty states are invitations,
not apologies (`No sessions yet` and nothing more). Cut every sentence that
explains something a button already communicates.

## Explicit non-goals

Do not add: user accounts, cloud sync, streaks, badges, achievements, levels,
motivational quotes, confetti, mascots, sound effects beyond the completion
chime, an onboarding flow, a first-run tutorial, upsells, any settings item not
listed above, or any modal other than settings. If a feature would need a
sentence of explanation on screen, it does not belong.

Not implemented in the prototype, requested for production: an installable PWA
with an offline service worker (manifest + registration to be added in the real
repo).

## Assets

- **Icons** — four glyphs from the JOIST Icon Library (`sidebar`, `info`,
  `settings`, `x`), inlined as SVG paths with `fill="currentColor"` so they
  inherit theme color. Originals are in the design system at
  `assets/icons/<name>.svg`. Use the codebase's own JOIST icon components
  instead of these copies if they exist.
- **Moon icon** (theme toggle) is a hand-drawn outline crescent — JOIST has no
  moon glyph. Replace it with the real one if the icon library has since gained
  it.
- **Fonts** — GT America Variable (`_ds/.../fonts/GT-America-VF.woff2`,
  `GT-America-Mono-VF.woff2`) as the JOIST fallback behind Helvetica Neue. Use
  the codebase's existing font pipeline rather than these files.
- No images, no illustration, no decorative SVG anywhere in the design.

## Files

| Path | What it is |
|---|---|
| `Pomodoro.dc.html` | The full prototype: markup, styles, and all logic |
| `support.js` | Runtime needed to open the prototype in a browser |
| `_ds/joist-design-system-.../colors_and_type.css` | JOIST tokens + type utilities |
| `_ds/joist-design-system-.../_ds_bundle.js` | JOIST component bundle |
| `_ds/joist-design-system-.../fonts/` | GT America Variable woff2 files |
| `icons/` | The four JOIST source SVGs, for reference |
