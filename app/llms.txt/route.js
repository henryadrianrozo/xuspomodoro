import { CONTACT_EMAIL, PARENT_URL, SITE_URL } from '@/lib/site';

// Served at /llms.txt, following the llmstxt.org convention: a plain-text map
// of the site for language models.
//
// Same caveat as the parent site: no major AI company has committed to reading
// llms.txt. It is a proposed convention, not a standard. It costs one small
// route and is well formed if adoption arrives. The work that actually matters
// is the JSON-LD in the page head and clean semantic HTML.
export const dynamic = 'force-static';

const BODY = `# XUsPomodoro

> A simple, secure, robust Pomodoro timer and utility app. One focus timer, two breaks, and three quick timers, with a running history of what you finished. Free, no account, no ads, and it works offline. Part of the XUsAll family of free software.

Corrections and questions go to ${CONTACT_EMAIL}.

## Core pages

- [Timer](${SITE_URL}/): The app itself. Focus and break timers, session history, settings.
- [About](${SITE_URL}/about): What the Pomodoro Technique is, how this app works, and who builds it.

## How it works

Set an intention, press the focus circle, and work until it completes. Breaks are always started by the user: nothing auto-advances. Completed focus and break sessions land as colored dots in the day's row and in the history sidebar. Three quick timers handle everything that is not a Pomodoro; they keep no record.

Sessions can carry free text and an optional chip, which groups many sessions into one long-term total.

Timers run off a stored end timestamp rather than a tick counter, so a throttled background tab, a closed laptop, or a browser crash cannot stretch or lose a session. A timer in progress is restored on reload, and one that finished while you were away is recorded when you come back.

## Durability and data

Installable as a web app, and the whole thing runs offline once loaded. All data lives in this browser under a single storage key, so there is no server to go down and no account to lose access to. Export to JSON or CSV from the sidebar at any time. Clearing browser data clears the app.

## Deliberately not included

User accounts, cloud sync, streaks, badges, achievements, levels, motivational quotes, daily targets, auto-starting breaks, focus-mode blocking, onboarding flows, and upsells.

## Family

Part of [XUsAll](${PARENT_URL}), which builds free software for people instead of profit.
`;

export async function GET() {
  return new Response(BODY, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400'
    }
  });
}
