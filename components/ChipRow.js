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
  onDelete,
  draft,
  onStartDraft,
  onDraftChange,
  onDraftKey,
  onDraftBlur,
  atMax
}) {
  return (
    <>
      <div className="chip-hint">Add a chip if you&apos;d like to track this in your history long-term</div>
      <div className="chip-row">
        {chips.map((c) => {
          const isOn = selected === c.name;
          const pick = (e) => {
            e.preventDefault();
            onPick(c.name);
          };
          // A chip cannot contain a nested button, so once selected it grows
          // a sibling delete button instead of putting one inside itself.
          return isOn ? (
            <span key={c.id} className="chip-wrap">
              <button type="button" className="chip is-on" aria-pressed="true" onMouseDown={pick}>
                {c.name}
              </button>
              <button
                type="button"
                className="chip-delete"
                aria-label={`Delete ${c.name}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete(c);
                }}
              >
                &times;
              </button>
            </span>
          ) : (
            <button key={c.id} type="button" className="chip" aria-pressed="false" onMouseDown={pick}>
              {c.name}
            </button>
          );
        })}
        {draft === null ? (
          !atMax && (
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
          )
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
