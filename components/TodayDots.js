// The arriving dot is the confirmation that a session completed. There is no
// modal and nothing to dismiss.
//
// Every dot carries an aria-label with type, duration, time, and intention, so
// color is never the only channel carrying the information.
export default function TodayDots({ label, dots, hovered, onEnter, onLeave }) {
  return (
    <div className="today">
      {label && <div className="today-label">{label}</div>}
      <div className="dot-row">
        {dots.map((d, i) => (
          <span
            key={d.id}
            className="dot"
            style={{ '--dot': d.color }}
            role="img"
            aria-label={d.aria}
            onMouseEnter={() => onEnter(i)}
            onMouseLeave={onLeave}
          >
            {hovered === i && <span className="dot-tip">{d.tip}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
