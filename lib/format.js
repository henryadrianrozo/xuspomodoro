// Formatting and date helpers. All of these are pure and all of them are used
// in more than one place, which is why they live here rather than inline.

export const DAY_MS = 86400000;

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}

export function startOfDay(t) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

// "1h 55m", "55m", "2h". Used for every accumulated total in the app.
export function fmtDur(min) {
  const m = Math.round(min);
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h) return r ? `${h}h ${r}m` : `${h}h`;
  return `${r}m`;
}

// "24:59". Minutes are never zero-padded, seconds always are.
export function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function timeOf(ts) {
  return new Date(ts)
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
    .replace(' ', '');
}

export function dateLabel(ts) {
  const today = startOfDay(Date.now());
  if (ts === today) return 'Today';
  if (ts === today - DAY_MS) return 'Yesterday';
  return new Date(ts).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}
