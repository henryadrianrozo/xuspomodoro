// Appears while the intention field has focus. Chips are optional: a session
// with free text and no chip is valid, it just does not roll into chip totals.
//
// Picks fire on mouseDown with the default prevented, so the choice lands
// before the intention field's blur can hide this row out from under the
// cursor. Same for the + button.
export default function ChipRow({
  chips,
  selected,
  onPick,
  draft,
  onStartDraft,
  onDraftChange,
  onDraftKey,
  onDraftBlur
}) {
  return (
    <>
      <div className="chip-hint">Add a chip if you&apos;d like to track this in your history long-term</div>
      <div className="chip-row">
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip${selected === c.name ? ' is-on' : ''}`}
            aria-pressed={selected === c.name}
            onMouseDown={(e) => {
              e.preventDefault();
              onPick(c.name);
            }}
          >
            {c.name}
          </button>
        ))}
        {draft === null ? (
          <button
            type="button"
            className="chip-add"
            aria-label="New chip"
            onMouseDown={(e) => {
              e.preventDefault();
              onStartDraft();
            }}
          >
            +
          </button>
        ) : (
          <input
            className="chip-input"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={onDraftKey}
            onBlur={onDraftBlur}
            placeholder="Name"
            aria-label="New chip name"
            autoFocus
          />
        )}
      </div>
    </>
  );
}
