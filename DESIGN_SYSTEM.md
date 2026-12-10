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

**2. A brand color that is not from the spectrum.** `#FF3B30`. The parent says
product marks take their colors from the spectrum and never invent one. This
one is registered as an exception, the same allowance XUsNotes took for its
violet `#7c4dff`, and for a stronger reason: the wordmark red and the focus
timer fill are deliberately the same value. The brand color *is* the focus
color. Splitting them would put two near-identical reds on screen at once.

It lives in three files and they move together, or the tab icon and the social
card drift away from the app: `app/globals.css` (`--focus-fill` and `--brand`),
`lib/chrome.js`, `app/opengraph-image.js`. The app icon (`app/icon.png`) is the
shared XUsAll ring icon instead, drawn by `design/AppIcon/make_icon.swift`.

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
them. **Bright and fully saturated**, because these are the loudest thing on
the page and the only place where color carries meaning. Fills are identical in
both themes; only the outer ring track changes, so a running timer looks the
same either way.

| Tier | Fill | Number on fill | Contrast | Ring track (light) | Ring track (dark) |
|---|---|---|---|---|---|
| Focus | `#FF3B30` | `#FFFFFF` | 3.55:1 | `#FFD3D0` | `#4D1D19` |
| Short break | `#7BE04A` | `#0C0C0C` | 11.74:1 | `#DEF7CE` | `#2E4A1B` |
| Long break | `#8E7BFF` | `#0C0C0C` | 5.99:1 | `#DFD9FF` | `#2E2860` |
| Mini | `var(--surface)` + hairline | `var(--muted)` | | `var(--hairline)` | `var(--hairline)` |

**The number on a colored circle is pure white or near-black, whichever
actually reads.** Never a tint of the fill. The earlier palette used the
darkest stop of each family, which at these sizes looked translucent rather
than deliberate.

Which one is not a preference. Measured against the fills above, white manages
only 1.67:1 on the lime and 3.27:1 on the periwinkle, so both breaks take
near-black. On the red, white clears the 3:1 floor for large text at 3.55:1 and
is the right call. **If you change a fill, re-measure before you keep its
number color.**

`#FF3B30` also carries the wordmark and the armed "Clear all" control, and it
is the one colored link in the app, on the About page expander. No other accent
appears anywhere. The spectrum appears exactly once, in the 1px bar, and it is
branding: it carries no state and no progress.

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

The three circle numbers are fluid and derive from their circle size, per the
ratios in the geometry table. Everything else is fixed: 32 (page h1), 19 (About
headings, sidebar summary numbers), 17 (intention input), 15 (body, Reset link),
14 (nested About copy), 13 (wordmark, today label, settings inputs), 12.5
(chips, settings labels, sidebar rows, About expander), 12 (popover rows, small
buttons), 11.5 (chip helper text, dot tooltips), 11 (sidebar section labels,
meta), 10.5 (sidebar micro-actions and footnotes).

The centered stack uses larger type than the sidebar and settings on purpose.
Chrome stays quiet; the thing you actually look at while working does not.

---

## The timer circles

Three permanent tiers plus the mini row. **They never merge, morph, or move.**

**The circles are fluid.** They scale with viewport height so the timer is as
large as the screen allows and never overflows a short one. Only `--face` is
clamped; `--box` and `--fs` derive from it by fixed ratios, so the three can
never drift apart:

| Tier | `--face` | `--box` ratio | `--fs` ratio | Rendered at 800 / 1000 / 1440 tall |
|---|---|---|---|---|
| Focus | `clamp(208px, 27vh, 300px)` | 1.0865 | 0.2452 | 216 / 270 / 300 |
| Break | `clamp(92px, 12vh, 132px)` | 1.1522 | 0.2717 | 96 / 120 / 132 |
| Mini | `clamp(58px, 7.6vh, 84px)` | 1.2045 | 0.3182 | 61 / 76 / 84 |

The mini tier is deliberately a larger share of the stack than the handoff's
proportions gave it. Quick timers get reached for about as often as the
Pomodoro does, and at the original ratio they read as a footnote.

Inside each circle the ring is an SVG with a **fixed `viewBox` that stretches to
fill `--box`**, so `GEOMETRY` in `lib/tiers.js` is in viewBox units rather than
pixels and holds at every rendered size:

| Tier | viewBox | Radius | Stroke | Circumference |
|---|---|---|---|---|
| Focus | 226 | 110 | 2.5 | 691.2 |
| Break | 106 | 51.5 | 2 | 323.6 |
| Mini | 53 | 25 | 1.5 | 157.1 |

Circumference must equal `2 π r` or the arc will not read as full at rest.
viewBox minus circle is the ring gap. Never put a `width` or `height` attribute
back on that SVG; CSS sizing is what makes it scale.

## Layout: nothing reflows

The stack is **anchored to the top, not vertically centered**. Centering meant
every element that appeared below re-centered the whole column, so opening the
chip row dragged the intention field upward under the cursor that had just
clicked it.

Two slots hold fixed space so their contents can come and go without moving
anything above them:

- `.chip-slot`, 76px: the hint line and one row of chips. Reserved whether or
  not the field has focus.
- `.today`, `min-height: 38px`: one label plus one dot row, so the first
  completed session of the day does not shove the mini timers down.

Both cost a permanent gap when empty. That is the price of a screen that never
jumps, and it is worth paying on the one control people click first. A chip list
long enough to wrap past one row, or a day past seven sessions, will still grow
its slot.

Each circle is a button holding an absolutely positioned SVG rotated `-90deg`
(so the drain starts at twelve o'clock) plus the filled circle. The SVG holds a
track circle and, on top, the drain arc with `stroke-dasharray` set to the
circumference and `stroke-dashoffset` set to `C × (1 − remaining/duration)`. At
idle the offset is the full circumference, so only the lighter track shows.
Mini timers have a single arc in `var(--subtle)` and no track.

### The four states

- **Idle.** Whole number only: `25`, `5`, `15`. No colon, no seconds. No line
  under the dots explaining that there are no sessions yet; the empty row says
  it. The sidebar keeps its empty states, because there a blank panel is
  genuinely ambiguous.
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
