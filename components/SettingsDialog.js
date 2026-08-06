import { useEffect, useState } from 'react';
import Link from 'next/link';
import Switch from '@/components/Switch';
import { CloseIcon } from '@/components/Icons';
import { DURATION_LIMITS, DURATION_PRESETS, SOUND_KINDS, THEME_OPTIONS } from '@/lib/tiers';

// Clamping on every keystroke means clearing the field to retype snaps it to
// the minimum and fights you. The draft is free while the field has focus and
// the clamp lands on blur, which reaches the same values without the fight.
function NumberField({ value, min, max, onCommit, label, ariaLabel }) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = () => {
    const n = Math.round(Number(draft));
    const next = Number.isFinite(n) && draft.trim() !== '' ? Math.max(min, Math.min(max, n)) : min;
    setDraft(String(next));
    onCommit(next);
  };

  const input = (
    <input
      className="num-input"
      type="number"
      min={min}
      max={max}
      value={draft}
      aria-label={ariaLabel}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur();
      }}
    />
  );

  if (!label) return input;
  return (
    <label className="field">
      {label}
      {input}
    </label>
  );
}

export default function SettingsDialog({
  settings,
  notifyPermission,
  importError,
  clearText,
  onClose,
  onSetting,
  onSetMini,
  onToggleSound,
  onPickSound,
  onToggleNotify,
  onRequestNotify,
  onPickTheme,
  onToggleTabTitle,
  onExportJSON,
  onExportCSV,
  onImport,
  onClearTextChange,
  onClearAll
}) {
  const armed = clearText.trim().toLowerCase() === 'delete';

  return (
    <>
      <button type="button" className="scrim scrim--dialog" onClick={onClose} aria-label="Close settings" />
      <div className="dialog" role="dialog" aria-modal="true" aria-label="Settings">
        <div className="dialog-head">
          <div className="dialog-title">Settings</div>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close settings">
            <CloseIcon />
          </button>
        </div>

        <div className="section-label">Durations</div>
        <div className="field-row">
          <NumberField
            label="Focus"
            ariaLabel="Focus minutes"
            value={settings.focus}
            min={DURATION_LIMITS.focus[0]}
            max={DURATION_LIMITS.focus[1]}
            onCommit={(v) => onSetting({ focus: v })}
          />
          <NumberField
            label="Short break"
            ariaLabel="Short break minutes"
            value={settings.short}
            min={DURATION_LIMITS.short[0]}
            max={DURATION_LIMITS.short[1]}
            onCommit={(v) => onSetting({ short: v })}
          />
          <NumberField
            label="Long break"
            ariaLabel="Long break minutes"
            value={settings.long}
            min={DURATION_LIMITS.long[0]}
            max={DURATION_LIMITS.long[1]}
            onCommit={(v) => onSetting({ long: v })}
          />
        </div>
        <div className="pill-row" style={{ marginTop: '10px' }}>
          {DURATION_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pill${
                settings.focus === p.focus && settings.short === p.short && settings.long === p.long
                  ? ' is-on'
                  : ''
              }`}
              aria-pressed={
                settings.focus === p.focus && settings.short === p.short && settings.long === p.long
              }
              onClick={() => onSetting({ focus: p.focus, short: p.short, long: p.long })}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="note" style={{ marginTop: '8px' }}>
          Not sure? <Link className="inline-link" href="/about">Learn more about the technique</Link>.
        </div>

        {/* No names here: the button face always shows the number alone. */}
        <div className="section-label">Mini timers</div>
        <div className="field-row">
          {settings.minis.map((m, i) => (
            <div className="field" key={i}>
              <NumberField
                ariaLabel="Mini timer minutes"
                value={m.v}
                min={DURATION_LIMITS.mini[0]}
                max={DURATION_LIMITS.mini[1]}
                onCommit={(v) => onSetMini(i, v)}
              />
            </div>
          ))}
        </div>

        <div className="section-label">Alerts</div>
        <div className="setting-group">
          <div className="switch-row">
            <span className="switch-label">Sound</span>
            <Switch checked={settings.sound} onToggle={onToggleSound} label="Sound" />
          </div>
          <div className="pill-row">
            {SOUND_KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                className={`pill${settings.soundKind === k.id ? ' is-on' : ''}`}
                aria-pressed={settings.soundKind === k.id}
                onClick={() => onPickSound(k.id)}
              >
                {k.name}
              </button>
            ))}
          </div>
          <div className="switch-row">
            <span className="switch-label">Notifications</span>
            <Switch
              checked={settings.notify && notifyPermission === 'granted'}
              onToggle={onToggleNotify}
              label="Notifications"
            />
          </div>
          {settings.notify && notifyPermission === 'denied' && (
            <div className="note">
              This browser is blocking notifications. Allow them for this site in browser settings to turn
              them back on.
            </div>
          )}
          {settings.notify && notifyPermission === 'default' && (
            <div className="note">
              Notifications need one more step: allow them when your browser asks, or{' '}
              <button type="button" className="inline-link" onClick={onRequestNotify}>
                enable them now
              </button>
              .
            </div>
          )}
        </div>

        <div className="section-label">Display</div>
        <div className="setting-group">
          <div className="pill-row">
            {THEME_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`pill${settings.theme === t.id ? ' is-on' : ''}`}
                aria-pressed={settings.theme === t.id}
                onClick={() => onPickTheme(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
          <div className="switch-row">
            <span className="switch-label">Browser tab countdown</span>
            <Switch checked={settings.tabTitle} onToggle={onToggleTabTitle} label="Tab title countdown" />
          </div>
        </div>

        <div className="section-label">Data</div>
        <div className="data-row">
          <button type="button" className="pill-btn" onClick={onExportJSON}>
            Export JSON
          </button>
          <button type="button" className="pill-btn" onClick={onExportCSV}>
            Export CSV
          </button>
          <label className="pill-btn file-pill">
            Import
            <input type="file" accept="application/json" onChange={onImport} style={{ display: 'none' }} />
          </label>
        </div>
        <div className="footnote" style={{ marginBottom: '14px' }}>
          Everything is stored in this browser only.
        </div>
        {importError && (
          <div className="note" style={{ marginBottom: '14px' }} role="alert">
            {importError}
          </div>
        )}
        <div className="clear-row">
          <input
            className="clear-input"
            value={clearText}
            onChange={(e) => onClearTextChange(e.target.value)}
            placeholder="Type delete to clear all data"
            aria-label="Type delete to confirm"
          />
          <button
            type="button"
            className={`clear-btn${armed ? ' is-armed' : ''}`}
            disabled={!armed}
            onClick={onClearAll}
          >
            Clear all
          </button>
        </div>
      </div>
    </>
  );
}
