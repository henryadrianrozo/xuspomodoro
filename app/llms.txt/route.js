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

> A free Pomodoro and quick timer that keeps everything in the browser. One focus timer, two breaks that never start on their own, and three quick timers. No account, no sync, no tracking, no ads. Part of the XUsAll family of free, privacy-respecting software.

Corrections and questions go to ${CONTACT_EMAIL}.

## Core pages

- [Timer](${SITE_URL}/): The app itself. Focus and break timers, session history, settings.
- [About](${SITE_URL}/about): What the Pomodoro Technique is, how this app works, and who builds it.

## How it works

Set an intention, press the focus circle, and work until it completes. Breaks are always started by the user: nothing auto-advances. Completed focus and break sessions land as colored dots in the day's row and in the history sidebar. Three quick timers handle everything that is not a Pomodoro; they keep no record.

Sessions can carry free text and an optional chip, which groups many sessions into one long-term total.

## Privacy

All data lives in this browser's localStorage under a single key. The app makes no network calls of any kind: no account, no server, no sync, no analytics. Export to JSON or CSV from the sidebar. Clearing browser data clears the app.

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
