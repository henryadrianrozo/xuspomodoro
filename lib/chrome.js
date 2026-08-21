// Tab title and favicon. Both are derived from the active timer, so a row of
// tabs stays scannable without switching to this one.

import { SITE_NAME } from '@/lib/site';
import { isMini } from '@/lib/tiers';

// Mirrors the tier fills in app/globals.css. Kept as literals because a canvas
// cannot read a CSS custom property.
const FAVICON_COLORS = { focus: '#ff3b30', short: '#7be04a', long: '#8e7bff' };
// The exact --mini-fill value, the same seed-gold a mini circle's own
// drain-arc uses while it runs (circleVars() in components/TimerCircle.js),
// so the tab icon matches what is already on screen.
const MINI_COLOR = '#ae8a3c';
// The brand/focus red, matching the static app/icon.svg used everywhere else.
const IDLE_COLOR = '#ff3b30';
// The idle tomato's cap. Reuses the short-break green rather than a new hex,
// so the resting icon still only carries colors already in the palette.
const IDLE_CAP_COLOR = FAVICON_COLORS.short;
// Same radius idle and running, so starting or finishing a timer only swaps
// the cap for the ring rather than resizing the dot itself.
const DOT_R = 10;

let link = null;

// The app owns the tab icon at runtime. app/icon.svg still serves the manifest,
// the installed app, and social cards; this only replaces what the tab shows.
// While a timer runs, fraction is remaining / active.dur, the same value
// TimerCircle.js's circleVars() computes for the on-screen ring; this draws
// the canvas equivalent of that same stroke-dashoffset drain.
export function setFavicon(kind, fraction) {
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const g = canvas.getContext('2d');
  if (!g) return;

  if (!kind) {
    // Idle: a solid red circle, matching the static app/icon.svg used
    // everywhere else (manifest, installed app, social cards), with a small
    // green cap straddling the top edge so it reads as a tomato rather than
    // a plain dot.
    g.beginPath();
    g.arc(16, 16, DOT_R, 0, Math.PI * 2);
    g.fillStyle = IDLE_COLOR;
    g.fill();

    g.beginPath();
    g.arc(16, 16 - DOT_R, 3, 0, Math.PI * 2);
    g.fillStyle = IDLE_CAP_COLOR;
    g.fill();
  } else {
    // Running: same-size dot as idle (the cap swaps for a ring, nothing
    // resizes), colored to match the running tier, sweeping from a full
    // circle down to nothing as the timer drains, starting at 12 o'clock and
    // going clockwise, same as the on-screen ring.
    g.beginPath();
    g.arc(16, 16, DOT_R, 0, Math.PI * 2);
    g.fillStyle = FAVICON_COLORS[kind] || MINI_COLOR;
    g.fill();

    const start = -Math.PI / 2;
    const end = start + Math.PI * 2 * Math.max(0, Math.min(1, fraction));
    g.beginPath();
    g.arc(16, 16, 13, start, end);
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.strokeStyle = FAVICON_COLORS[kind] || MINI_COLOR;
    g.stroke();
  }

  if (!link || !link.isConnected) {
    link = document.querySelector('link[rel="icon"][data-runtime]');
  }
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    link.setAttribute('data-runtime', '');
    document.head.appendChild(link);
  }
  link.href = canvas.toDataURL();
}

// Minutes only, never seconds: a per-second title rewrite is noise in a tab
// strip and costs a repaint every tick.
export function setTitle(active, remainingMs, showCountdown) {
  if (typeof document === 'undefined') return;
  if (!active) {
    document.title = SITE_NAME;
    return;
  }
  if (!showCountdown) {
    document.title = SITE_NAME;
    return;
  }
  const label = active.kind === 'focus' ? 'Focus' : isMini(active.kind) ? 'Timer' : 'Break';
  const mins = Math.max(1, Math.floor(remainingMs / 60000));
  document.title = `${mins}m · ${label}`;
}
