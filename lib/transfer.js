// Export and import. Everything is generated client-side as a Blob; nothing is
// uploaded anywhere.

import { timeOf } from '@/lib/format';
import { DEFAULTS } from '@/lib/tiers';

export const IMPORT_ERROR = 'That file could not be read. Import a JSON file exported from this app.';

function download(name, type, data) {
  const blob = new Blob([data], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// Re-importable: the shape here is exactly what importJSON expects back.
export function exportJSON({ settings, sessions, chips }) {
  download('pomodoro.json', 'application/json', JSON.stringify({ settings, sessions, chips }, null, 2));
}

export function exportCSV({ sessions }) {
  const rows = [['date', 'time', 'type', 'minutes', 'intention', 'chip']].concat(
    sessions.map((s) => [
      new Date(s.ts).toISOString().slice(0, 10),
      timeOf(s.ts),
      s.type,
      s.minutes,
      `"${String(s.intention || '').replace(/"/g, '""')}"`,
      s.chip || ''
    ])
  );
  download('pomodoro.csv', 'text/csv', rows.map((r) => r.join(',')).join('\n'));
}

// Resolves with the parsed payload, or rejects with the one factual sentence
// the caller should show. Import replaces settings, sessions, and chips.
export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(IMPORT_ERROR));
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('shape');
        resolve({
          settings: { ...DEFAULTS, ...(parsed.settings || {}) },
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          chips: Array.isArray(parsed.chips) ? parsed.chips : []
        });
      } catch (e) {
        reject(new Error(IMPORT_ERROR));
      }
    };
    reader.readAsText(file);
  });
}
