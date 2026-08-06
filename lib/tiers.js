// The three permanent timer tiers, the mini tier, and the geometry each one
// draws with. Nothing here is user-configurable except the durations, which
// live in settings.

export const STORAGE_KEY = 'pomodoro.v2';

export const DEFAULTS = {
  focus: 25,
  short: 5,
  long: 15,
  minis: [{ v: 3 }, { v: 10 }, { v: 30 }],
  sound: true,
  soundKind: 'soft',
  notify: true,
  theme: 'light',
  tabTitle: true
};

export const TIER = {
  focus: { label: 'Focus', fill: '--focus-fill', ink: '--focus-ink', track: '--focus-track' },
  short: { label: 'Short break', fill: '--short-fill', ink: '--short-ink', track: '--short-track' },
  long: { label: 'Long break', fill: '--long-fill', ink: '--long-ink', track: '--long-track' }
};

// SVG viewBox units, not pixels. The circles render at a fluid size set in CSS
// (see the .circle--* classes in app/globals.css) and the SVG stretches to fill
// it, so these numbers describe the drawing's own coordinate space and hold at
// every rendered size.
//
// Circumference has to equal 2 * pi * r or the arc will not read as full at
// rest. If you change a radius here, change its circumference in the same edit,
// and mirror both into the geometry table in DESIGN_SYSTEM.md.
export const GEOMETRY = {
  focus: { box: 226, center: 113, r: 110, stroke: 2.5, circumference: 691.2 },
  break: { box: 106, center: 53, r: 51.5, stroke: 2, circumference: 323.6 },
  mini: { box: 53, center: 26.5, r: 25, stroke: 1.5, circumference: 157.1 }
};

export const DURATION_LIMITS = {
  focus: [1, 180],
  short: [1, 60],
  long: [1, 90],
  mini: [1, 180]
};

// The classic rhythm and its 50/10 variant. 50/10 has no official long break;
// this keeps the classic technique's own ratio (long break = 3x short break:
// 15 = 3x5) rather than inventing an unrelated number.
export const DURATION_PRESETS = [
  { id: 'classic', name: 'Classic', focus: 25, short: 5, long: 15 },
  { id: '50-10', name: '50/10', focus: 50, short: 10, long: 30 }
];

export const SOUND_KINDS = [
  { id: 'soft', name: 'Soft' },
  { id: 'chime', name: 'Chime' },
  { id: 'wood', name: 'Wood' }
];

export const THEME_OPTIONS = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'system', name: 'System' },
  { id: 'auto', name: 'Auto' }
];

// Same local-clock cutoff as XUsNotes's autoThemeForNow(): dark from 8pm to
// 7am. Kept as one cutoff across the family rather than inventing a second.
export function isAutoDark(date = new Date()) {
  const h = date.getHours();
  return h >= 20 || h < 7;
}

export function isMini(kind) {
  return typeof kind === 'string' && kind.indexOf('mini') === 0;
}

export function miniIndex(kind) {
  return Number(kind.slice(4));
}

export function tierOf(kind) {
  return isMini(kind) ? { label: 'Timer' } : TIER[kind];
}

export function durationOf(settings, kind) {
  if (kind === 'focus') return settings.focus;
  if (kind === 'short') return settings.short;
  if (kind === 'long') return settings.long;
  const mini = settings.minis[miniIndex(kind)];
  return mini ? mini.v : 5;
}
