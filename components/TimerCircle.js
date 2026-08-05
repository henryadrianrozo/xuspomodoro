import { GEOMETRY, TIER } from '@/lib/tiers';

// Live tier color and drain state ride in as custom properties rather than
// inline declarations, so the static geometry stays in globals.css and only the
// values that actually change per frame are written by React.
export function circleVars({ kind, variant, active, remaining }) {
  const geo = GEOMETRY[variant];
  const on = Boolean(active && active.kind === kind);
  // Every other timer object on the page drops back while one runs.
  const dim = active && !on ? '0.4' : '1';
  // At idle the offset is the full circumference, so only the lighter track
  // shows and the arc is invisible.
  const offset = on ? geo.circumference * (1 - remaining / active.dur) : geo.circumference;
  const base =
    variant === 'mini'
      ? { '--fill': 'var(--mini-fill)', '--track': 'var(--hairline)' }
      : {
          '--fill': `var(${TIER[kind].fill})`,
          '--ink-on': `var(${TIER[kind].ink})`,
          '--track': `var(${TIER[kind].track})`
        };
  return {
    ...base,
    '--dim': dim,
    '--ro': String(offset),
    // Paused is unmistakable at a glance, not just a stopped number.
    '--sat': on && active.paused ? 'saturate(0.3) brightness(1.04)' : 'none'
  };
}

export default function TimerCircle({ variant, vars, text, aria, paused, onPress, onReset }) {
  const geo = GEOMETRY[variant];
  return (
    <div className={`circle-wrap circle--${variant}`} style={vars}>
      <button className="circle-btn" type="button" onClick={onPress} aria-label={aria}>
        {/* No width or height attributes: CSS stretches this to the button and
            the viewBox does the rest, so the ring scales with the fluid circle
            size while every number below stays in fixed viewBox units. */}
        <svg className="circle-ring" viewBox={`0 0 ${geo.box} ${geo.box}`} aria-hidden="true">
          {variant !== 'mini' && (
            <circle
              cx={geo.center}
              cy={geo.center}
              r={geo.r}
              stroke="var(--track)"
              strokeWidth={geo.stroke}
            />
          )}
          <circle
            className="circle-arc"
            cx={geo.center}
            cy={geo.center}
            r={geo.r}
            stroke="var(--fill)"
            strokeWidth={geo.stroke}
            strokeLinecap="round"
            strokeDasharray={geo.circumference}
            style={{ strokeDashoffset: 'var(--ro)' }}
          />
        </svg>
        <span className="circle-face">{text}</span>
      </button>
      {paused && (
        <div className="reset-link">
          <button type="button" onClick={onReset}>
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
