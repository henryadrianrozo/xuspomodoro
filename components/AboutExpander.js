'use client';

import { useState } from 'react';

// The only interactive part of the About page, so it is the only part that
// ships JavaScript. Everything around it is server rendered and crawlable.
export default function AboutExpander() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="about-toggle" onClick={() => setOpen((v) => !v)}>
        {open ? 'Less on the technique' : 'More on the technique'}
      </button>
      {open && (
        <div className="about-more">
          <p>
            Francesco Cirillo named the technique in the late 1980s, after the tomato-shaped kitchen
            timer he used as a student.
          </p>
          <p>
            Two things do the work. Committing to 25 minutes is easier than committing to a task of
            unknown length, which is why timeboxing cuts procrastination. And attention measurably
            degrades over long uninterrupted stretches, while short deliberate pauses restore it. Breaks
            away from a screen restore more than breaks spent scrolling.
          </p>
          <p>
            The rhythm is a starting point. Some work does better at 50 minutes, some days only support
            15. What holds is the structure: one task, a defined end, a real break.
          </p>
        </div>
      )}
    </>
  );
}
