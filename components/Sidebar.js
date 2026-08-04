// History, overlaying the content rather than pushing it. Three stacked
// sections, no nested dropdowns. Escape or a scrim click closes it.
export default function Sidebar({
  week,
  chipStats,
  chipEdit,
  days,
  onClose,
  onToggleDay,
  onExportJSON,
  onExportCSV
}) {
  return (
    <>
      <button type="button" className="scrim scrim--sidebar" onClick={onClose} aria-label="Close sidebar" />
      <div className="sidebar">
        <div className="sidebar-body">
          <div className="section-label">This week</div>
          <div className="week-stats">
            <div>
              <div className="stat-n">{week.total}</div>
              <div className="stat-l">Focus time</div>
            </div>
            <div>
              <div className="stat-n">{week.count}</div>
              <div className="stat-l">Sessions</div>
            </div>
            <div>
              <div className="stat-n">{week.avg}</div>
              <div className="stat-l">Daily average</div>
            </div>
          </div>

          <div className="section-label">By focus</div>
          <div className="chip-stats">
            {chipStats.map((s) => (
              <div key={s.id}>
                <div className="chip-stat-head">
                  {chipEdit.editingId === s.id ? (
                    <input
                      className="chip-stat-rename"
                      value={chipEdit.draft}
                      onChange={(e) => chipEdit.onDraftChange(e.target.value)}
                      onKeyDown={chipEdit.onDraftKey}
                      onBlur={() => chipEdit.onCommit(s)}
                      aria-label="Rename chip"
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="chip-stat-name"
                      onClick={() => chipEdit.onEdit(s)}
                      title="Rename"
                    >
                      {s.name}
                    </button>
                  )}
                  <div className="chip-stat-meta">{s.meta}</div>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ '--w': s.width }} />
                </div>
                <div className="chip-stat-actions">
                  <button type="button" className="micro-btn" onClick={() => chipEdit.onMerge(s.id)}>
                    Merge
                  </button>
                  <button type="button" className="micro-btn" onClick={() => chipEdit.onDelete(s)}>
                    Delete
                  </button>
                </div>
                {chipEdit.mergingId === s.id && (
                  <div className="merge-row">
                    <span className="merge-label">Merge into</span>
                    {s.targets.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className="merge-pill"
                        onClick={() => chipEdit.onMergeInto(s, t.name)}
                      >
                        {t.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {chipStats.length === 0 && <div className="empty">No chips yet</div>}
          </div>

          <div className="section-label">History</div>
          <div className="history">
            {days.map((d) => (
              <div className="day" key={d.key}>
                <button
                  type="button"
                  className="day-head"
                  onClick={() => onToggleDay(d.key)}
                  aria-expanded={d.open}
                >
                  <span className="day-date">{d.date}</span>
                  <span className="day-dots">
                    {d.dots.map((dot) => (
                      <span key={dot.id} className="dot-sm" style={{ '--dot': dot.color }} />
                    ))}
                  </span>
                  <span className="day-total">{d.total}</span>
                </button>
                {d.open && (
                  <div className="day-items">
                    {d.items.map((it) => (
                      <div className="day-item" key={it.id}>
                        <span className="dot-sm" style={{ '--dot': it.color }} />
                        <span className="item-label">
                          {it.label}
                          {it.chip && <span className="item-chip"> {it.chip}</span>}
                        </span>
                        <span className="item-right">{it.right}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {days.length === 0 && <div className="empty">No sessions yet</div>}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="row-gap">
            <button type="button" className="pill-btn" onClick={onExportJSON}>
              Export JSON
            </button>
            <button type="button" className="pill-btn" onClick={onExportCSV}>
              Export CSV
            </button>
          </div>
          <div className="footnote">Data stays in this browser. Clearing browser data clears the app.</div>
        </div>
      </div>
    </>
  );
}
