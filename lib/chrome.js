// Tab title and favicon. Both are derived from the active timer, so a row of
// tabs stays scannable without switching to this one.

import { SITE_NAME } from '@/lib/site';
import { isMini } from '@/lib/tiers';

// Mirrors the tier fills in app/globals.css. Kept as literals because a canvas
// cannot read a CSS custom property.
const FAVICON_COLORS = { focus: '#ff3b30', short: '#7be04a', long: '#8e7bff' };
// The exact --subtle value, the same gray a mini circle's own drain-arc uses
// while it runs (circleVars() in components/TimerCircle.js), so the tab icon
// matches what is already on screen rather than inventing a separate color.
const MINI_COLOR = '#a4a6a8';
const IDLE_COLOR = '#cdcfd0';
const IDLE_STROKE = '#ff3b30';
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
    // Idle draws smaller with a static red ring around it, so it reads as
    // "nothing running, but this is XUsPomodoro" instead of a flat, anonymous
    // gray dot. The radius drops to keep the ring inside the 32x32 canvas
    // rather than clipping at the edge.
    g.beginPath();
    g.arc(16, 16, 12, 0, Math.PI * 2);
    g.fillStyle = IDLE_COLOR;
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = IDLE_STROKE;
    g.stroke();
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
