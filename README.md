# XUsPomodoro

A Pomodoro and quick timer that keeps everything in your browser.

One focus timer, two breaks that never start on their own, and three quick
timers. Name what you are working on and it lands in your history. Add a chip to
group many sessions into one long-term total. No account, no sync, no tracking,
no ads. Free.

Part of [XUsAll](https://www.xusall.com), which builds free software for people
instead of profit.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start
```

Next.js 14 App Router, React 18, plain CSS, zero UI dependencies.

## Where things are

| Path | What it is |
|---|---|
| `app/` | Routes, global CSS, metadata, and the SEO and manifest endpoints |
| `components/PomodoroApp.js` | The whole app state: timers, persistence, keyboard |
| `components/` | Everything else, presentational and prop-driven |
| `lib/` | Storage, formatting, tier geometry, audio, tab chrome, import and export |
| `public/sw.js` | Service worker, app shell only |
| `design_handoff_pomodoro_timer/` | The original design handoff. Historical record, do not edit |
| `AGENTS.md` | Project brain for any coding agent. Read before changing anything (`CLAUDE.md` just imports it) |
| `DESIGN_SYSTEM.md` | The design rules, and a child of xusall's parent system |

## Your data

Everything lives in one `localStorage` key in your own browser. The app makes no
network calls of any kind. Export to JSON or CSV from the sidebar. Clearing your
browser data clears the app.
