'use client';

import { useState } from 'react';

// The only interactive part of the About page, so it is the only part that
// ships JavaScript. The expanded content is always in the server-rendered
// HTML; a CSS class controls whether it's visible, not conditional
// rendering. A crawler that never executes JavaScript still sees this text,
// even though a first-time human visitor sees it collapsed.
export default function AboutExpander({ moreLabel, lessLabel = 'Show less', children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="about-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? lessLabel : moreLabel}
      </button>
      <div className={`about-more${open ? ' is-open' : ''}`}>{children}</div>
    </>
  );
}
