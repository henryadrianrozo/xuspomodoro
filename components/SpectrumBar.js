// The 1px animated bar fixed to the very top of the viewport, above everything
// including the sidebar and every scrim, so it is never clipped. Ported from
// xusall unchanged: this is the shared family signature and it should be
// identical across properties. Pure CSS, no JS; prefers-reduced-motion freezes
// it via app/globals.css rather than removing it.
//
// It is branding only. It carries no state and no progress information.
export default function SpectrumBar() {
  return (
    <div className="spectrum-bar" aria-hidden="true">
      <div className="spectrum-bar__track" />
    </div>
  );
}
