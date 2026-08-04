# XUsPomodoro design system, v1

A child of `xusall/DESIGN_SYSTEM.md`. That document is the parent and governs
anything not addressed here: the spectrum, the typeface, the 8px thinking, the
ban on shadows and filled buttons, the voice. **Read it first.** This file
records only where XUsPomodoro extends or diverges from it, and why.

Tokens live in code at `app/globals.css` (`:root` and `[data-theme="dark"]`).
This document explains the *why*; the CSS is the source of truth for the values.

The product thesis, from the design handoff: a powerful tool that never looks
like one. Three permanent timer tiers, no automatic flow, no gamification.
Breaks are always started by the user.

---

## Where this diverges from the parent

**1. Two themes, not one.** The parent is dark only. XUsPomodoro is light by
default with a real dark theme, like XUsDemocracy and XUsNotes. A timer is
stared at for twenty-five minutes at a stretch, in every kind of room. Applied
by setting `data-theme` on `<html>`; an inline script in `app/layout.js` does it
before first paint so there is no flash.

**2. A brand color that is not from the spectrum.** `#E24B4A`. The parent says
product marks take their colors from the spectrum and never invent one. This
one is registered as an exception, the same allowance XUsNotes took for its
violet `#7c4dff`, and for a stronger reason: the wordmark red and the focus
timer fill are deliberately the same value. The brand color *is* the focus
color. Splitting them would put two near-identical reds on screen at once.

**3. Hairlines are 0.5px, not 1px.** Everything in this interface is small and
quiet, and a 1px rule reads as heavy at this scale. Borders and dividers are
`0.5px solid var(--hairline)` throughout. No exceptions, no heavier rules.

**4. Extra radii.** The parent lists 6px, 12px, and pill. This app also uses
18px (settings dialog), 14px (info popover), and 8px (settings number inputs).
Everything else is pill (`999px`).

Everything else follows the parent: no shadows anywhere, no gradients on
surfaces, no glows, no glassmorphism, borders do the separation work, focus is a
1px `--ink` outline offset 4px and never a spectrum-colored ring.

---

## Color

### Neutrals

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#fdfeff` | `#0c0c0c` | Page background |
| `--surface` | `#f6f8fa` | `#1a1c1e` | Mini timer fill, bar track |
| `--hairline` | `#e2e4e6` | `#2b2d2f` | All borders and dividers |
| `--ink` | `#0c0c0c` | `#f6f8fa` | Primary text |
| `--muted` | `#6a6a6a` | `#a4a6a8` | Secondary text |
| `--subtle` | `#a4a6a8` | `#6a6a6a` | Tertiary text, icons, placeholders |

### The three timer colors

Three colors, used exclusively for the timer tiers and the dots that record
them. Fills are identical in both themes; only the outer ring track changes, so
a running timer looks the same either way.

| Tier | Fill | Text on fill | Ring track (light) | Ring track (dark) |
|---|---|---|---|---|
| Focus | `#E24B4A` | `#FCEBEB` | `#F2CFCE` | `#4d2726` |
| Short break | `#97C459` | `#173404` | `#DDEBC7` | `#39481f` |
| Long break | `#AFA9EC` | `#26215C` | `#E3E1F8` | `#3b3760` |
| Mini | `var(--surface)` + hairline | `var(--muted)` | `var(--hairline)` | `var(--hairline)` |

**Text on a colored circle is always the darkest stop of the same family.**
Never black, never white-gray. That is what keeps a 44px number on a red circle
from reading as a warning.

`#E24B4A` also carries the wordmark and the armed "Clear all" control. No other
accent color appears anywhere in the app. The spectrum appears exactly once, in
the 1px bar, and it is branding: it carries no state and no progress.

---

## Type

Family stack, from the parent: `'Helvetica Neue', Helvetica, Arial, sans-serif`.
No webfonts are loaded. The handoff bundled GT America Variable as a JOIST
fallback; those files are not used.

Two weights only, 400 and 500. The wordmark is the single exception at 700, at
13px, where 500 would disappear into the chrome. Never heavier anywhere else.

`font-variant-numeric: tabular-nums` on `body` and all form controls, so
countdowns do not jitter as digits change. This is not optional: proportional
figures make a running clock visibly shudder.

Sentence case everywhere. No title case, no all caps, no small caps.

Sizes in use: 51 (focus circle), 32 (page h1), 25 (break circles), 19 (About
headings, sidebar summary numbers), 15 (body, intention input), 14 (nested About
copy, mini circles), 13 (wordmark, today label, settings inputs), 12.5 (chips,
Reset link, settings labels, sidebar rows), 12 (popover rows, small buttons),
11.5 (chip helper text, dot tooltips), 11 (sidebar section labels, meta), 10.5
(sidebar micro-actions and footnotes).

The centered stack uses larger type than the sidebar and settings on purpose.
Chrome stays quiet; the thing you actually look at while working does not.

---

## The timer circles

Three permanent tiers plus the mini row. **They never merge, morph, or move.**

| Tier | Outer box | Circle | Ring radius | Stroke | Circumference | Text |
|---|---|---|---|---|---|---|
| Focus | 226 | 208 | 110 | 2.5 | 691.2 | 51 |
| Break | 106 | 92 | 51.5 | 2 | 323.6 | 25 |
| Mini | 53 | 44 | 25 | 1.5 | 157.1 | 14 |

The radius, stroke, and circumference live in `GEOMETRY` in `lib/tiers.js`; box,
circle, and text size live on the `.circle--*` classes in `app/globals.css` as
`--box`, `--face`, and `--fs`. **All six move together.** Circumference must
equal `2 π r` or the arc will not read as full at rest, and box minus circle is
the ring gap.

These are one step up from the handoff's original sizes (196 / 92 / 46), which
sat too small on a desktop screen for something meant to be read across a room.
The proportions between the three tiers are unchanged.

Each circle is a button holding an absolutely positioned SVG rotated `-90deg`
(so the drain starts at twelve o'clock) plus the filled circle. The SVG holds a
track circle and, on top, the drain arc with `stroke-dasharray` set to the
circumference and `stroke-dashoffset` set to `C × (1 − remaining/duration)`. At
idle the offset is the full circumference, so only the lighter track shows.
Mini timers have a single arc in `var(--subtle)` and no track.

### The four states

- **Idle.** Whole number only: `25`, `5`, `15`. No colon, no seconds.
- **Running.** Switches to `m:ss` immediately. The ring drains. Every other
  timer object on the page drops to `opacity: 0.4`.
- **Paused.** The ring freezes and the fill takes
  `filter: saturate(0.3) brightness(1.04)`, so the state is unmistakable rather
  than merely a stopped number. A `Reset` link appears directly beneath.
- **Complete.** The circle returns to its idle number, a dot lands in the today
  row, the sound plays, the notification fires. **No modal, no panel, nothing to
  dismiss. The arriving dot is the confirmation.**

There is no edit affordance on the mini buttons: no pencil, no hover state, no
long-press, no context menu. Editing happens only in settings.

---

## Motion

`cubic-bezier(0.2, 0, 0, 1)` at 200ms for opacity and filter changes, which sits
inside the parent's 150 to 250ms band. The ring drain is the one exception:
`stroke-dashoffset` on a **250ms linear** transition, so the arc advances
smoothly between the 250ms repaint ticks instead of stepping.

The spectrum bar runs a seamless 60s linear loop on `transform` and is frozen,
not removed, under `prefers-reduced-motion: reduce`. Its rules are
byte-identical to `xusall/app/globals.css`. Change one, change both.

Nothing bounces, nothing springs, nothing rotates. No confetti, ever.

---

## Copy

Parent voice rules apply in full. Additionally, for this app:

- Cut every sentence that explains something a button already communicates.
- Errors state what happened and what to do in one sentence:
  `That file could not be read. Import a JSON file exported from this app.`
- Empty states are invitations, not apologies: `No sessions yet` and nothing
  more. Not "You haven't logged any sessions yet, get started above."
- Never "simply", "just", "easy", "seamless", "unlock", or "successfully".
- Make the local-only nature clear without being alarmist: one plain line on the
  About page and one next to the export buttons. That is all. Two mentions, not
  a privacy banner.

---

## What restraint means here

The parent says: when a decision is not covered, choose the quieter option. In
this app that has already ruled out auto-start toggles, streak goals, daily
targets, and focus-mode blocking, all of which were considered and named as
non-goals in the design handoff. They are not missing. They were declined.
