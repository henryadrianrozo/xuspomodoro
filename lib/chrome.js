// Tab title and favicon. Both are derived from the active timer, so a row of
// tabs stays scannable without switching to this one.

import { SITE_NAME } from '@/lib/site';
import { isMini } from '@/lib/tiers';

// Mirrors the tier fills in app/globals.css. Kept as literals because a canvas
// cannot read a CSS custom property.
const FAVICON_COLORS = { focus: '#ff3b30', short: '#7be04a', long: '#8e7bff' };
const IDLE_COLOR = '#cdcfd0';

let link = null;

// The app owns the tab icon at runtime. app/icon.svg still serves the manifest,
// the installed app, and social cards; this only replaces what the tab shows.
export function setFavicon(kind) {
  if (typeof document === 'undefined') return;
  const color = kind ? FAVICON_COLORS[kind] || '#ff3b30' : IDLE_COLOR;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.beginPath();
  g.arc(16, 16, 13, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();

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
