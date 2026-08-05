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

let link = null;

// The app owns the tab icon at runtime. app/icon.svg still serves the manifest,
// the installed app, and social cards; this only replaces what the tab shows.
export function setFavicon(kind) {
  if (typeof document === 'undefined') return;
  const fill = kind ? FAVICON_COLORS[kind] || MINI_COLOR : IDLE_COLOR;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const g = canvas.getContext('2d');
  if (!g) return;
  // Idle draws smaller with a red ring around it, so it reads as "nothing
  // running, but this is XUsPomodoro" instead of a flat, anonymous gray dot.
  // The radius drops to keep the ring inside the 32x32 canvas rather than
  // clipping at the edge.
  g.beginPath();
  g.arc(16, 16, kind ? 13 : 12, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (!kind) {
    g.lineWidth = 2;
    g.strokeStyle = IDLE_STROKE;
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
