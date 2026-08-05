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
// --ink. The one ring color across every tier, rather than a tier-colored
// ring, so it reads the same regardless of which timer is running.
const PROGRESS_RING = '#0c0c0c';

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
    // Idle: a plain solid red circle, matching the static app/icon.svg used
    // everywhere else (manifest, installed app, social cards).
    g.beginPath();
    g.arc(16, 16, 13, 0, Math.PI * 2);
    g.fillStyle = IDLE_COLOR;
    g.fill();
  } else {
    // Running: a smaller dot leaves room for a black ring just outside it
    // that sweeps from a full circle down to nothing as the timer drains,
    // starting at 12 o'clock and going clockwise, same as the on-screen ring.
    g.beginPath();
    g.arc(16, 16, 10, 0, Math.PI * 2);
    g.fillStyle = FAVICON_COLORS[kind] || MINI_COLOR;
    g.fill();

    const start = -Math.PI / 2;
    const end = start + Math.PI * 2 * Math.max(0, Math.min(1, fraction));
    g.beginPath();
    g.arc(16, 16, 13, start, end);
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.strokeStyle = PROGRESS_RING;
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
