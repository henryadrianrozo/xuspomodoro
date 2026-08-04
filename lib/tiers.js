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

// Ring circumference has to match the rendered radius exactly or the arc will
// not read as full at rest: 2 * pi * r, rounded the way the design specifies.
export const GEOMETRY = {
  focus: { box: 196, center: 98, r: 95, stroke: 2.5, circumference: 596.9 },
  break: { box: 92, center: 46, r: 44.5, stroke: 2, circumference: 279.6 },
  mini: { box: 46, center: 23, r: 21.5, stroke: 1.5, circumference: 135.1 }
};

export const DURATION_LIMITS = {
  focus: [1, 180],
  short: [1, 60],
  long: [1, 90],
  mini: [1, 180]
};

export const SOUND_KINDS = [
  { id: 'soft', name: 'Soft' },
  { id: 'chime', name: 'Chime' },
  { id: 'wood', name: 'Wood' }
];

export const THEME_OPTIONS = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'system', name: 'System' }
];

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
