export default function Switch({ checked, onToggle, label }) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
    >
      <span className="switch-knob" />
    </button>
  );
}
