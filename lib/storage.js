// One localStorage key holds everything. No network calls exist anywhere in
// this app, by design; clearing browser data clears the app.

import { DEFAULTS, STORAGE_KEY } from '@/lib/tiers';

const EMPTY = { settings: DEFAULTS, sessions: [], chips: [], active: null };

// Every read goes through here, so a hand-edited or truncated key degrades to
// empty state rather than throwing on load.
export function load() {
  if (typeof window === 'undefined') return EMPTY;
  let saved = null;
  try {
    saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
  } catch (e) {
    saved = null;
  }
  if (!saved) return EMPTY;

  const settings = { ...DEFAULTS, ...(saved.settings || {}) };
  settings.minis = (saved.settings && saved.settings.minis) || DEFAULTS.minis;

  return {
    settings,
    sessions: Array.isArray(saved.sessions) ? saved.sessions : [],
    chips: Array.isArray(saved.chips) ? saved.chips : [],
    active: saved.active || null
  };
}

export function save(data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        settings: data.settings,
        sessions: data.sessions,
        chips: data.chips,
        active: data.active
      })
    );
  } catch (e) {
    // A full or blocked store is not worth interrupting a timer over.
  }
}

export function clear() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}

// Read the stored theme without parsing the whole payload. Used by the inline
// no-flash script path and by the theme listener.
export function resolveTheme(theme, systemDark, autoDark) {
  const dark =
    theme === 'dark' || (theme === 'system' && systemDark) || (theme === 'auto' && autoDark);
  return dark ? 'dark' : 'light';
}
