# XUsPomodoro project brain

<!-- STATUS:BEGIN -->
**Updated:** 2026-09-12 · `7370e84`  
**State:** Live at pomodoro.xusall.com. One focus timer, two breaks that never start on their own, three quick timers, browser-local history.  
**Last shipped:** The tomato favicon and a chip-row fix: centered plus icon, clearer input label, unlimited chips. Then a redeploy on the reconnected Git integration.  
**Missing:** Nothing outstanding in the product.  
**Next:** Nothing queued. The card on www.xusall.com has been live since 2026-08-04; the old note here saying it was missing was wrong.
<!-- STATUS:END -->

Read this first. It records what the project is, where the design came from,
which handoff decisions were deliberately overridden, and what is deliberately
not built.

**Live:** https://pomodoro.xusall.com · **Host:** Vercel project `xuspomodoro`
(linked, production deployment on `main`) · **Stack:** Next.js 16 App Router,
plain CSS, zero UI dependencies. No database, no accounts, no runtime data
fetching, no network calls of any kind.

## The mission, in one line

A simple, secure, robust Pomodoro timer and utility app. Free, no account, and
powerful without ever looking like it.

**Positioning note:** the crawler-facing copy leads with simple, secure, and
robust, not with privacy. Everything does stay in the browser and that is worth
one factual line, but privacy is not the pitch and should not headline the
title, description, manifest, OG card, or llms.txt. The in-app and About copy is
the handoff's verbatim wording and stays as written.

## The name

**XUsPomodoro**, one word, matching XUsAll, XUsNotes, and XUsDemocracy. The
design handoff writes it `XUs Pomodoro` with a space. That is wrong; the space
is overridden everywhere. There should be zero occurrences of `XUs Pomodoro` in
the tree outside `design_handoff_pomodoro_timer/`.

## Where the design comes from

`design_handoff_pomodoro_timer/` holds the original Claude Design handoff this
build was generated from: `README.md` (the written spec) and `Pomodoro.dc.html`
(a working prototype in a streaming component format, with all the logic in a
`class Component extends DCLogic` block near the bottom). It also ships JOIST
tokens, GT America fonts, and four source SVGs.

**That folder is a historical record. Do not edit it, and do not treat it as the
current spec.** `DESIGN_SYSTEM.md` at the project root is the canonical,
ongoing design doc; update that instead as the system evolves.

The handoff's own instruction was to recreate the design in the target
codebase's environment and patterns rather than lift the prototype. That
environment is the XUs family, and where the handoff and the family system
disagreed, the family won on the five points below.

## Five deliberate overrides of the handoff

Everything else in the handoff stands as written.

1. **Name.** One word, as above.
2. **Spectrum bar.** The handoff drew a 2px / 40s / eight-stop rainbow. Replaced
   with xusall's canonical bar: 1px, 60s, transform-animated, six spectrum stops
   looping seamlessly, frozen (not removed) under `prefers-reduced-motion`. The
   `.spectrum-bar` and `.spectrum-bar__track` rules in `app/globals.css` are
   byte-identical to `xusall/app/globals.css` on purpose. **If you change one,
   change both**, or the family signature drifts apart again, which is what it
   had already done across three properties before this build.
3. **Wordmark.** Family construction (`wm-x` / `wm-us` / `wm-pomodoro` spans
   colored by class), not the handoff's inline styles.
4. **Brand red is off-spectrum, currently `#FF3B30`.** The parent system says
   product colors come from the spectrum and are never invented per product, but
   the wordmark red and the focus tier fill are deliberately one color here: the
   brand color *is* the focus color. Registered in `DESIGN_SYSTEM.md`, the same
   allowance XUsNotes took for its off-spectrum violet. **It lives in three files
   and they must move together**, or the tab icon and the social card drift away
   from the app: `app/globals.css`, `lib/chrome.js`, `app/opengraph-image.js`.
   (The app icon, `app/icon.png`, is the shared XUsAll ring icon, not the brand red.)
5. **No shadows.** The handoff allowed two (info popover, settings dialog). The
   parent system bans them outright, so both were dropped. They keep their
   hairline; the dialog keeps its scrim. `grep box-shadow` should return nothing.

One further deviation, from the prototype rather than the spec: duration inputs
clamp on blur rather than on every keystroke, so clearing a field to retype does
not snap it to the minimum. Same limits, same results.

## Routes

| Path | File | What it is |
|---|---|---|
| `/` | `app/page.js` | The app. One screen: timers, intention, chips, today's dots. |
| `/about` | `app/about/page.js` | The Pomodoro Technique, how this app works, who we are. |

The handoff specified About as an in-app view. It is a real route instead, so
crawlers can see the copy. Navigation is still client-side via `next/link`, and
a running timer survives the trip because both routes read the same storage key.

## The timing rule, which matters more than any visual

**Never count down by decrementing a tick counter.** Background tabs get
throttled and sleeping machines lose time; a naive implementation reports a
25-minute session finishing at 31 minutes.

Instead, in `components/PomodoroApp.js`:

- Starting a timer stores the target end timestamp: `Date.now() + duration - 1`.
  The minus 1ms is why the first paint reads `24:59` and not `25:00`.
- Every render computes `end - Date.now()`.
- A 250ms interval exists **only** to trigger repaints and to notice that
  `remaining <= 0`. It never does the arithmetic.
- Pausing stores `left = end - Date.now()`; resuming sets `end = Date.now() + left`.
- The active timer is persisted, so a refresh or a crash restores the session.
  On load, a running timer whose end has already passed is completed
  retroactively and its dot recorded.

If you touch the timer, re-run the verification script described below. The
background-tab and retroactive-completion cases are the ones that break silently.

## State and storage

```
settings { focus, short, long, minis[{v}], sound, soundKind, notify, theme, tabTitle }
sessions [{ id, ts, type: focus|short|long, minutes, intention, chip }]
chips    [{ id, name, used }]
active   { kind, dur, end, paused, left, intention, chip } | null
```

One `localStorage` key, `pomodoro.v2` (`STORAGE_KEY` in `lib/tiers.js`), holding
all four. `kind` is `focus`, `short`, `long`, or `mini0..2`. **Mini timers are
never written to `sessions`**: no dots, no history, no totals. Reset means it
did not happen: no record of any kind.

UI-only state (intention text, selected chip, open panels, hovered dot, expanded
day, drafts) lives in React and is never persisted.

`lib/storage.js` is the only module that touches `localStorage`, and every read
goes through `load()`, which degrades a corrupt key to empty state rather than
throwing.

## Conventions

- **Plain CSS in one file** (`app/globals.css`), themed with custom properties.
  Light is the default, `[data-theme="dark"]` flips it, exactly XUsDemocracy's
  mechanism. Both themes are first class.
- **The domain lives in exactly one place:** `lib/site.js`. Never hardcode a
  hostname.
- **No em dashes or en dashes anywhere.** Not in copy, comments, docs, or commit
  messages. Rewrite with a comma, colon, or period. Check before committing:

  ```bash
  find app components lib . -maxdepth 3 \
    \( -name '*.js' -o -name '*.md' -o -name '*.css' -o -name '*.mjs' \) \
    -not -path '*/node_modules/*' -not -path '*/.next/*' -not -path '*/.git/*' \
    -not -path '*/design_handoff*' -print0 | xargs -0 grep -n '[—–]' | sort -u
  ```

  This machine's `grep` is ugrep, which silently matches nothing under the
  equivalent `grep -rn --include` form. Use the `find | xargs` form above, and
  sanity-check it first with `printf 'em—dash\n' | grep -n '[—–]'`.
- **Voice:** intelligent first. Professional, concise, warm at the edges, never
  chatty. Sentence case everywhere. No exclamation marks. Never "simply",
  "just", "easy", "seamless", "unlock", or "successfully": the result is the
  confirmation. Errors state what happened and what to do in one sentence. Empty
  states are invitations, not apologies (`No sessions yet` and nothing more).
- Comments explain *why*, not what. Visual rules live in `DESIGN_SYSTEM.md`.

## SEO and crawler surface

| Route | File | Notes |
|---|---|---|
| `/robots.txt` | `app/robots.js` | Allows everything. Names AI agents explicitly. |
| `/sitemap.xml` | `app/sitemap.js` | Two URLs, hand-written. |
| `/llms.txt` | `app/llms.txt/route.js` | Plain-text site map, llmstxt.org convention. |
| `/manifest.webmanifest` | `app/manifest.js` | |
| `/icon.png`, `/apple-icon.png` | `app/icon.png`, `app/apple-icon.png` | XUsAll ring icon, drawn by `design/AppIcon/make_icon.swift` (`web_icons.sh` regenerates). |
| `/opengraph-image` | `app/opengraph-image.js` | Deliberately not `runtime = 'edge'`, see the comment in the file. |

**Things that will bite you if you forget them:**

- `/about` sets its own bare title and canonical. Any new page must do the same
  or it will silently declare the home page as its canonical and inherit the
  root title template.
- **Two different icons, on purpose.** `app/icon.png` is the static identity: the
  XUsAll ring with a stopwatch, used by the manifest and the installed app.
  The *tab* icon is repainted at runtime by `lib/chrome.js` in the running
  tier's color (gray `#cdcfd0` when idle) on a `<link rel="icon" data-runtime>`
  element it owns. They are supposed to differ.
- **`GEOMETRY` in `lib/tiers.js` is in SVG viewBox units, not pixels.** The
  circles render at a fluid size set by `clamp()` in CSS and the SVG stretches
  to fill it. Do not put `width` or `height` attributes back on that SVG, and do
  not expect the radius numbers to match anything you measure on screen.
- **The main screen never reflows.** `.app` is anchored with `flex-start` rather
  than centered, and `.chip-slot` and `.today` hold reserved space. If you add
  anything to that column, give it a fixed slot too, or focusing the intention
  field will start moving under the cursor again.
- `<html>` carries `suppressHydrationWarning` because the inline theme script in
  `app/layout.js` rewrites `data-theme` before React hydrates. Removing it
  reintroduces a console warning; removing the script reintroduces a white flash
  on every dark-theme load.
- `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` are read in
  `app/layout.js` and omitted entirely when unset. Neither should be needed: the
  `xusall.com` domain is already verified at the DNS level in both Search
  Console and Bing Webmaster Tools, which covers this subdomain.

## PWA

`public/sw.js` uses two strategies, chosen per request rather than one blanket
rule: cache-first for `/_next/static/*` (content-hashed, so a cached copy can
never be stale) and network-first with cache fallback for navigations (HTML is
not hashed, so cache-first would pin users to an old build forever). Bump
`CACHE` when the precache list changes. Registration happens in `PomodoroApp`
after mount and only in production, so `npm run dev` is never served a stale
shell.

## Environment

| Variable | Required? | Effect |
|---|---|---|
| `NEXT_PUBLIC_SITE_HOST` | Optional | Overrides the canonical host. Defaults to `pomodoro.xusall.com`. |
| `GOOGLE_SITE_VERIFICATION` | Optional | Emits the Search Console meta tag. |
| `BING_SITE_VERIFICATION` | Optional | Emits the `msvalidate.01` meta tag. |

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # must pass clean
```

There is no test runner and no lint config, matching the rest of the family.
Verification is done by driving a real browser. The scripts written for this
build cover the timer under refresh, background-tab time loss, retroactive
completion, chips, history, export and import round trips, keyboard shortcuts,
theming without flash, and offline load. Re-create them under
`npm install puppeteer-core` in a scratch directory if you need to re-verify;
they are not committed, since the project carries no dev dependencies.

## Deliberately not built

Do not add: user accounts, cloud sync, streaks, badges, achievements, levels,
motivational quotes, confetti, mascots, daily targets, auto-starting breaks,
focus-mode blocking, an onboarding flow, a first-run tutorial, upsells, any
settings item not already present, or any modal other than settings. Breaks are
always started by the user. If a feature would need a sentence of explanation on
screen, it does not belong.

**One registered exception:** the duration preset pills in Settings
(`DURATION_PRESETS` in `lib/tiers.js`, rendered in `SettingsDialog.js`). They
fill the three existing duration fields at once rather than adding a new
persisted setting, and they link to `/about` for anyone unsure what 50/10
means. A deliberate, explained departure from "no settings item not already
present," the same way the brand-red override above is a registered exception
rather than silent drift.

The prototype seeded a week of sample sessions on first visit so the history was
demonstrable. That seed is deliberately absent here; the real empty states show.

## Next moves

The Vercel project is linked, `pomodoro.xusall.com` is assigned and serving
production, and the parent site's product card
(`~/Developer/henryadrianrozo/xusall/lib/products.js`) already points at it. What's left:

1. **Sitemap submission** to Search Console and Bing.

## Status block

At the end of a session, and in the same commit as any feature-sized piece of
work, update the `STATUS:BEGIN`/`STATUS:END` block at the top of
`AGENTS.md`: the date, the current commit hash, and the
State / Blocked / Next lines. Keep it to those few lines; the detail belongs in
the prose below it.

`~/Developer/PROJECT_STATUS.md` is generated from that block, so it is the only
place this project's status needs to be written. Nothing is copied anywhere
else by hand.

## Agent tools

This file is the single set of instructions for any coding agent (Codex reads
`AGENTS.md`; Claude Code reads `CLAUDE.md`, which contains only `@AGENTS.md`
and so imports this file). Write instructions here, never in `CLAUDE.md`.
