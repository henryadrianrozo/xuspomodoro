import Link from 'next/link';
import AboutExpander from '@/components/AboutExpander';

// Its own bare title and canonical. Without them this page silently declares
// the home page as its canonical and inherits the root title template.
export const metadata = {
  title: 'About',
  description:
    'What the Pomodoro Technique is, how XUsPomodoro works, and who builds it. A simple, secure, robust Pomodoro timer and utility app, free and with no account.',
  alternates: { canonical: '/about' }
};

export default function About() {
  return (
    <div className="about">
      <div className="about-inner">
        <Link className="back-link" href="/" aria-label="Back">
          ← Back
        </Link>
        <h1>About</h1>

        <h2 className="about-h2">Pomodoro Technique</h2>
        <div className="about-body about-body--lead">
          <p>
            Work in one focused stretch, then take a real break. The standard rhythm is 25 minutes of
            focus, a 5 minute break, and a longer 15 minute break after four sessions.
          </p>
          <p>
            A fixed end makes starting easier, and the break is what keeps attention sharp across a full
            day.
          </p>
        </div>
        <AboutExpander />

        <hr className="about-rule" />

        <h2 className="about-h2">How this app works</h2>
        <div className="about-body">
          <p>
            One focus timer, two breaks, and three quick timers. Breaks don&apos;t start on their own.
            Completions are tallied in dots.
          </p>
          <p>
            Name what you&apos;re working on before you start and it lands in your history for that
            session. Add a chip to group many different sessions into one long-term total. Quick timers
            keep no record. Resets leave none either.
          </p>
          <p>
            Everything is stored in this browser. No account, no tracking, completely private. Clearing
            your browser data clears the app, so export from the sidebar if you&apos;d like to keep your
            records.
          </p>
        </div>

        <hr className="about-rule" />

        <h2 className="about-h2">Who we are</h2>
        <div className="about-body">
          <p>
            We are{' '}
            <span className="about-us">
              <span className="wm-x">X</span>UsAll
            </span>
            , a company that believes in technology as a tool for connection, progress, and people. We
            make accessible, useful tools for everyone.
          </p>
        </div>
      </div>
    </div>
  );
}
