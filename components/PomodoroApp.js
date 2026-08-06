'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Toolbar from '@/components/Toolbar';
import TimerCircle, { circleVars } from '@/components/TimerCircle';
import ChipRow from '@/components/ChipRow';
import TodayDots from '@/components/TodayDots';
import Sidebar from '@/components/Sidebar';
import SettingsDialog from '@/components/SettingsDialog';
import * as audio from '@/lib/audio';
import { setFavicon, setTitle } from '@/lib/chrome';
import { DAY_MS, clock, dateLabel, fmtDur, startOfDay, timeOf, uid } from '@/lib/format';
import { SITE_NAME } from '@/lib/site';
import { clear, load, resolveTheme, save } from '@/lib/storage';
import { DEFAULTS, TIER, durationOf, isAutoDark, isMini } from '@/lib/tiers';
import { exportCSV, exportJSON, importJSON } from '@/lib/transfer';

const EMPTY = { settings: DEFAULTS, sessions: [], chips: [], active: null };

// Mini timers are never written to sessions: they produce no dots, appear in no
// history, and count toward no totals.
function record(sessions, active) {
  if (isMini(active.kind)) return sessions;
  return sessions.concat([
    {
      id: uid(),
      ts: active.end,
      type: active.kind,
      minutes: Math.round(active.dur / 60000),
      intention: active.intention || '',
      chip: active.chip || null
    }
  ]);
}

function fireNotification(enabled, body) {
  if (!enabled || typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;
  try {
    // eslint-disable-next-line no-new
    new Notification(SITE_NAME, { body });
  } catch (e) {}
}

export default function PomodoroApp() {
  // Persisted. The server and the first client render both start from EMPTY, so
  // hydration matches; stored data arrives in the mount effect below.
  const [data, setData] = useState(EMPTY);
  const [mounted, setMounted] = useState(false);
  // Bumped by the 250ms interval purely to trigger a repaint. It is never the
  // source of a remaining-time calculation.
  const [tick, setTick] = useState(0);

  const [intention, setIntention] = useState('');
  const [chip, setChip] = useState(null);
  const [chipRowOpen, setChipRowOpen] = useState(false);
  const [chipDraft, setChipDraft] = useState(null);
  const [sidebar, setSidebar] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [info, setInfo] = useState(false);
  const [hoverDot, setHoverDot] = useState(null);
  const [openDay, setOpenDay] = useState(null);
  const [clearText, setClearText] = useState('');
  const [editChipId, setEditChipId] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [mergeChipId, setMergeChipId] = useState(null);
  // 'default' | 'granted' | 'denied' | 'unsupported'. Tracked as its own
  // three-state value rather than a denied-only flag, because 'default'
  // (never decided, e.g. Chrome's quiet permission chip dismissed without a
  // choice) used to read the same as granted and fail silently.
  const [notifyPermission, setNotifyPermission] = useState('default');
  const [sysDark, setSysDark] = useState(false);
  const [autoDark, setAutoDark] = useState(false);
  const [importError, setImportError] = useState('');

  // The interval and the window keydown listener are set up once and need the
  // current values without being torn down and rebuilt on every keystroke.
  const latest = useRef({});
  useEffect(() => {
    latest.current = { data, intention, chip, chipDraft, sidebar, settingsOpen };
  });

  // ---- load, theme, persistence

  useEffect(() => {
    const saved = load();
    const next = { ...saved, active: null };
    const a = saved.active;
    if (a) {
      // A refresh, an accidental tab close, or a crash restores the session in
      // progress. One whose end has already passed is completed retroactively
      // and its dot recorded, so time away is never silently lost.
      if (a.paused || a.end > Date.now()) next.active = a;
      else next.sessions = record(saved.sessions, a);
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSysDark(mq.matches);
    setAutoDark(isAutoDark());
    setNotifyPermission(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');
    setData(next);
    setMounted(true);

    const onChange = (e) => setSysDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    save(data);
  }, [data, mounted]);

  // A separate, coarse interval from the 250ms timer tick above, which only
  // runs while a session is active. The Auto theme has to keep flipping at
  // the hour boundary even when idle, but a minute of slack is invisible.
  useEffect(() => {
    if (!mounted) return;
    const id = setInterval(() => setAutoDark(isAutoDark()), 60000);
    return () => clearInterval(id);
  }, [mounted]);

  useEffect(() => {
    // Guarded on mounted so this never overwrites the inline no-flash script's
    // decision with the pre-load default.
    if (!mounted) return;
    document.documentElement.setAttribute(
      'data-theme',
      resolveTheme(data.settings.theme, sysDark, autoDark)
    );
  }, [mounted, data.settings.theme, sysDark, autoDark]);

  // ---- timer control

  const complete = useCallback(() => {
    const current = latest.current.data;
    const a = current.active;
    if (!a) return;
    setData((prev) => ({ ...prev, active: null, sessions: record(prev.sessions, a) }));
    if (current.settings.sound) audio.play(current.settings.soundKind);

    let body =
      a.kind === 'focus' ? 'Focus session complete' : isMini(a.kind) ? 'Timer complete' : 'Break complete';
    if (a.kind === 'focus') {
      const dayStart = startOfDay(Date.now());
      const todayFocusCount =
        current.sessions.filter((s) => s.type === 'focus' && s.ts >= dayStart).length + 1;
      if (todayFocusCount % 4 === 0) body = 'Focus session complete. Time for the long break.';
    }
    fireNotification(current.settings.notify, body);
  }, []);

  const reset = useCallback(() => {
    // Reset means it did not happen: no dot, no history entry, no record.
    setData((prev) => ({ ...prev, active: null }));
  }, []);

  const press = useCallback(
    (kind) => {
      // The first press is the gesture that unlocks audio, so Safari and iOS do
      // not swallow the completion sound later.
      audio.unlock();
      const { data: current, intention: currentIntention, chip: currentChip } = latest.current;
      const a = current.active;

      if (a && a.kind === kind) {
        setData((prev) => {
          const cur = prev.active;
          if (!cur) return prev;
          return cur.paused
            ? { ...prev, active: { ...cur, paused: false, end: Date.now() + cur.left } }
            : { ...prev, active: { ...cur, paused: true, left: cur.end - Date.now() } };
        });
        setTick((t) => t + 1);
        return;
      }

      // Requested on the first timer start, never on page load.
      if (typeof Notification !== 'undefined' && current.settings.notify) {
        if (Notification.permission === 'default') {
          Notification.requestPermission().then((p) => setNotifyPermission(p));
        }
      }

      const dur = durationOf(current.settings, kind) * 60000;
      const useChip = kind === 'focus' ? currentChip : null;
      setData((prev) => ({
        ...prev,
        chips: useChip
          ? prev.chips.map((c) => (c.name === useChip ? { ...c, used: Date.now() } : c))
          : prev.chips,
        active: {
          kind,
          dur,
          // Store the target end timestamp, never a tick counter. Minus 1ms so
          // the first paint reads 24:59 rather than 25:00.
          end: Date.now() + dur - 1,
          paused: false,
          left: dur,
          intention: kind === 'focus' ? currentIntention : '',
          chip: useChip
        }
      }));
      setTick((t) => t + 1);
    },
    []
  );

  // The interval exists only to trigger repaints and to notice that the end has
  // passed. It never does the arithmetic, so a throttled background tab or a
  // sleeping machine cannot make a 25 minute session finish at 31 minutes.
  useEffect(() => {
    if (!mounted) return;
    const id = setInterval(() => {
      const a = latest.current.data.active;
      if (!a) return;
      if (!a.paused && a.end - Date.now() <= 0) complete();
      else setTick((t) => t + 1);
    }, 250);
    return () => clearInterval(id);
  }, [mounted, complete]);

  // ---- keyboard

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') e.target.blur();
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        const a = latest.current.data.active;
        press(a ? a.kind : 'focus');
      }
      if (e.key === 'Escape') {
        const l = latest.current;
        if (l.settingsOpen) setSettingsOpen(false);
        else if (l.sidebar) setSidebar(false);
        else if (l.data.active && l.data.active.paused) reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mounted, press, reset]);

  // ---- tab title and favicon

  const active = data.active;
  const remaining = active ? (active.paused ? active.left : Math.max(0, active.end - Date.now())) : 0;

  useEffect(() => {
    if (!mounted) return;
    setTitle(active, remaining, data.settings.tabTitle);
    // remaining is intentionally read fresh above rather than tracked as a dep;
    // tick is what drives this effect while a timer runs.
  }, [mounted, active, data.settings.tabTitle, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mounted) return;
    setFavicon(active ? active.kind : null, active ? remaining / active.dur : null);
    // remaining is read fresh, same as the setTitle effect above; tick is what
    // drives the redraw cadence while a timer runs.
  }, [mounted, active, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- service worker

  useEffect(() => {
    if (!mounted) return;
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, [mounted]);

  // ---- derived

  const circle = (kind, variant) => {
    const on = Boolean(active && active.kind === kind);
    const label = isMini(kind) ? 'Timer' : TIER[kind].label;
    const minutes = durationOf(data.settings, kind);
    return {
      variant,
      vars: circleVars({ kind, variant, active, remaining }),
      text: on ? clock(remaining) : String(minutes),
      paused: on && active.paused,
      onPress: () => press(kind),
      aria: on
        ? `${label} ${active.paused ? 'paused' : 'running'}, ${clock(remaining)} remaining`
        : `Start ${label.toLowerCase()}, ${minutes} minutes`
    };
  };

  const dayStart = startOfDay(Date.now());
  const todaySessions = data.sessions
    .filter((s) => s.ts >= dayStart)
    .slice()
    .sort((a, b) => a.ts - b.ts);
  const todayFocus = todaySessions
    .filter((s) => s.type === 'focus')
    .reduce((n, s) => n + s.minutes, 0);
  const dots = todaySessions.map((s) => ({
    id: s.id,
    color: `var(${TIER[s.type].fill})`,
    aria: `${TIER[s.type].label}, ${s.minutes} minutes, ${timeOf(s.ts)}${
      s.intention ? `, ${s.intention}` : ''
    }`,
    tip: `${s.intention || TIER[s.type].label}${s.chip ? ` · ${s.chip}` : ''} · ${timeOf(s.ts)}`
  }));

  // Breaks are excluded from every total. Only focus time counts.
  const focusSessions = data.sessions.filter((s) => s.type === 'focus');
  const weekStart = dayStart - 6 * DAY_MS;
  const weekSessions = focusSessions.filter((s) => s.ts >= weekStart);
  const weekMinutes = weekSessions.reduce((n, s) => n + s.minutes, 0);
  const week = {
    total: fmtDur(weekMinutes),
    count: String(weekSessions.length),
    avg: fmtDur(weekMinutes / 7)
  };

  const totals = {};
  focusSessions.forEach((s) => {
    if (!s.chip) return;
    totals[s.chip] = totals[s.chip] || { m: 0, n: 0 };
    totals[s.chip].m += s.minutes;
    totals[s.chip].n += 1;
  });
  const ordered = data.chips
    .slice()
    .sort((a, b) => (totals[b.name] ? totals[b.name].m : 0) - (totals[a.name] ? totals[a.name].m : 0));
  const maxChip = Math.max(1, ...ordered.map((c) => (totals[c.name] ? totals[c.name].m : 0)));
  const chipStats = ordered.map((c) => {
    const t = totals[c.name] || { m: 0, n: 0 };
    return {
      id: c.id,
      name: c.name,
      meta: `${fmtDur(t.m)} · ${t.n}`,
      width: `${Math.round((t.m / maxChip) * 100)}%`,
      targets: ordered.filter((o) => o.id !== c.id).map((o) => ({ id: o.id, name: o.name }))
    };
  });

  const byDay = {};
  data.sessions.forEach((s) => {
    const d = startOfDay(s.ts);
    (byDay[d] = byDay[d] || []).push(s);
  });
  const days = Object.keys(byDay)
    .map(Number)
    .sort((a, b) => b - a)
    .map((d) => {
      const items = byDay[d].slice().sort((a, b) => b.ts - a.ts);
      return {
        key: d,
        date: dateLabel(d),
        total: fmtDur(items.filter((s) => s.type === 'focus').reduce((n, s) => n + s.minutes, 0)),
        dots: items
          .slice()
          .reverse()
          .map((s) => ({ id: s.id, color: `var(${TIER[s.type].fill})` })),
        open: openDay === d,
        items: items.map((s) => ({
          id: s.id,
          color: `var(${TIER[s.type].fill})`,
          label: s.intention || TIER[s.type].label,
          chip: s.chip ? `· ${s.chip}` : '',
          right: `${s.minutes}m · ${timeOf(s.ts)}`
        }))
      };
    });

  // Most recently used first.
  const mruChips = data.chips.slice().sort((a, b) => b.used - a.used);

  // ---- handlers

  const setSetting = (patch) => setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const closeChipRow = () => {
    // Long enough for a chip mouseDown to land, short enough that the row does
    // not linger after the field loses focus.
    setTimeout(() => {
      if (latest.current.chipDraft === null) setChipRowOpen(false);
    }, 140);
  };

  const commitNewChip = () => {
    const name = (chipDraft || '').trim();
    if (!name || data.chips.some((c) => c.name === name) || data.chips.length >= 20) {
      setChipDraft(null);
      return;
    }
    setData((prev) => ({ ...prev, chips: prev.chips.concat([{ id: uid(), name, used: Date.now() }]) }));
    setChip(name);
    setChipDraft(null);
  };

  // Shared by the chip row's own delete button and the sidebar's chip-stats
  // editor: keeps the sessions, only clears their chip, so past history is
  // never lost, just un-tagged.
  const deleteChip = (s) => {
    setData((prev) => ({
      ...prev,
      chips: prev.chips.filter((c) => c.id !== s.id),
      sessions: prev.sessions.map((x) => (x.chip === s.name ? { ...x, chip: null } : x))
    }));
    if (chip === s.name) setChip(null);
  };

  const chipEdit = {
    editingId: editChipId,
    mergingId: mergeChipId,
    draft: editDraft,
    onEdit: (s) => {
      setEditChipId(s.id);
      setEditDraft(s.name);
      setMergeChipId(null);
    },
    onDraftChange: setEditDraft,
    onDraftKey: (e) => {
      if (e.key === 'Enter') e.currentTarget.blur();
      if (e.key === 'Escape') setEditChipId(null);
    },
    // Renaming rewrites the chip on all its sessions, so lifetime totals follow
    // the rename rather than splitting in two.
    onCommit: (s) => {
      const name = editDraft.trim();
      setEditChipId(null);
      if (!name || name === s.name) return;
      setData((prev) => ({
        ...prev,
        chips: prev.chips.map((c) => (c.id === s.id ? { ...c, name } : c)),
        sessions: prev.sessions.map((x) => (x.chip === s.name ? { ...x, chip: name } : x))
      }));
      if (chip === s.name) setChip(name);
    },
    onMerge: (id) => {
      setMergeChipId(mergeChipId === id ? null : id);
      setEditChipId(null);
    },
    // Delete keeps the sessions and clears their chip.
    onDelete: deleteChip,
    // Reassigns every session and deletes the source.
    onMergeInto: (s, targetName) => {
      setMergeChipId(null);
      setData((prev) => ({
        ...prev,
        chips: prev.chips.filter((c) => c.id !== s.id),
        sessions: prev.sessions.map((x) => (x.chip === s.name ? { ...x, chip: targetName } : x))
      }));
      if (chip === s.name) setChip(targetName);
    }
  };

  const onImport = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setImportError('');
    importJSON(file)
      .then((payload) => setData((prev) => ({ ...prev, ...payload })))
      .catch((err) => setImportError(err.message));
  };

  const onClearAll = () => {
    if (clearText.trim().toLowerCase() !== 'delete') return;
    clear();
    setData((prev) => ({ ...prev, sessions: [], chips: [], active: null }));
    setChip(null);
    setIntention('');
    setClearText('');
    setSettingsOpen(false);
    setOpenDay(null);
  };

  const focusCircle = circle('focus', 'focus');
  const breakCircles = [circle('short', 'break'), circle('long', 'break')];
  const miniCircles = data.settings.minis.map((m, i) => circle(`mini${i}`, 'mini'));

  return (
    <>
      <div className="app">
        <Toolbar
          onToggleSidebar={() => setSidebar((v) => !v)}
          info={info}
          onOpenInfo={() => setInfo(true)}
          onCloseInfo={() => setInfo(false)}
          onToggleInfo={() => setInfo((v) => !v)}
          onCycleTheme={() =>
            setSetting({
              theme:
                data.settings.theme === 'light'
                  ? 'dark'
                  : data.settings.theme === 'dark'
                    ? 'system'
                    : 'light'
            })
          }
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <input
          className="intention"
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          onFocus={() => setChipRowOpen(true)}
          onBlur={closeChipRow}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.currentTarget.blur();
            press('focus');
          }}
          placeholder="What are you working on?"
          aria-label="Intention for this session"
        />

        {/* The slot is always rendered so the field above it never moves. */}
        <div className="chip-slot">
          {chipRowOpen && (
            <ChipRow
              chips={mruChips}
              selected={chip}
              onPick={(name) => setChip((cur) => (cur === name ? null : name))}
              onDelete={deleteChip}
              draft={chipDraft}
              onStartDraft={() => setChipDraft('')}
              onDraftChange={setChipDraft}
              onDraftKey={(e) => {
                if (e.key === 'Escape') setChipDraft(null);
                if (e.key === 'Enter') commitNewChip();
              }}
              onDraftBlur={() => setChipDraft(null)}
              atMax={data.chips.length >= 20}
            />
          )}
        </div>

        <div className="stack-gap" />

        <TimerCircle {...focusCircle} onReset={reset} />

        <div className="breaks-row">
          {breakCircles.map((c, i) => (
            <TimerCircle key={i} {...c} onReset={reset} />
          ))}
        </div>

        {/* No empty state on this screen. An empty dot row already says there
            is nothing yet; a line explaining that adds nothing. */}
        <TodayDots
          label={todaySessions.length ? `Today · ${fmtDur(todayFocus)}` : ''}
          dots={dots}
          hovered={hoverDot}
          onEnter={setHoverDot}
          onLeave={() => setHoverDot(null)}
        />

        <div className="divider" />

        <div className="minis-row">
          {miniCircles.map((c, i) => (
            <TimerCircle key={i} {...c} onReset={reset} />
          ))}
        </div>
      </div>

      {sidebar && (
        <Sidebar
          week={week}
          chipStats={chipStats}
          chipEdit={chipEdit}
          days={days}
          onClose={() => setSidebar(false)}
          onToggleDay={(key) => setOpenDay((cur) => (cur === key ? null : key))}
          onExportJSON={() => exportJSON(data)}
          onExportCSV={() => exportCSV(data)}
        />
      )}

      {settingsOpen && (
        <SettingsDialog
          settings={data.settings}
          notifyPermission={notifyPermission}
          importError={importError}
          clearText={clearText}
          onClose={() => {
            setSettingsOpen(false);
            setClearText('');
            setImportError('');
          }}
          onSetting={setSetting}
          onSetMini={(i, v) =>
            setSetting({ minis: data.settings.minis.map((m, j) => (j === i ? { ...m, v } : m)) })
          }
          onToggleSound={() => {
            audio.unlock();
            setSetting({ sound: !data.settings.sound });
          }}
          onPickSound={(id) => {
            audio.unlock();
            setSetting({ soundKind: id });
            if (data.settings.sound) audio.play(id);
          }}
          onToggleNotify={() => {
            if (notifyPermission === 'denied') return;
            const next = !data.settings.notify;
            setSetting({ notify: next });
            if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
              Notification.requestPermission().then((p) => setNotifyPermission(p));
            }
          }}
          onRequestNotify={() => {
            if (typeof Notification === 'undefined') return;
            Notification.requestPermission().then((p) => setNotifyPermission(p));
          }}
          onPickTheme={(id) => setSetting({ theme: id })}
          onToggleTabTitle={() => setSetting({ tabTitle: !data.settings.tabTitle })}
          onExportJSON={() => exportJSON(data)}
          onExportCSV={() => exportCSV(data)}
          onImport={onImport}
          onClearTextChange={setClearText}
          onClearAll={onClearAll}
        />
      )}
    </>
  );
}
