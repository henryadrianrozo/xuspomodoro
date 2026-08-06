import Link from 'next/link';
import AboutExpander from '@/components/AboutExpander';
import { PARENT_URL } from '@/lib/site';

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

        <h3 className="about-h3">What it is</h3>
        <div className="about-body">
          <p>
            A time management method that breaks work into short, timed intervals separated by real
            breaks. Each interval is a Pomodoro. Instead of committing to an open-ended task, you commit
            to one fixed, short stretch of it, which is easier to start and easier to sustain.
          </p>
        </div>

        <h3 className="about-h3">Where it started</h3>
        <div className="about-body">
          <p>
            Francesco Cirillo developed it in the late 1980s as a university student, naming it after
            the tomato-shaped kitchen timer he used to time his study sessions. Pomodoro is Italian for
            tomato.
          </p>
        </div>

        <h3 className="about-h3">Why it works</h3>
        <div className="about-body">
          <p>
            Two things do the work. Committing to a short, fixed interval is easier than committing to a
            task of unknown length, which is why timeboxing cuts procrastination. And attention
            measurably degrades over long uninterrupted stretches, while short, deliberate pauses
            restore it.
          </p>
        </div>

        <h3 className="about-h3">The rhythm</h3>
        <div className="about-body">
          <p>
            Four sessions make one round: 25 minutes of focus, a 5 minute break, three more times, with
            the fourth followed by a longer break instead of a short one. Cirillo&apos;s own guidance
            allows 15 to 30 minutes for that longer break; this app defaults to 15.
          </p>
        </div>

        <h3 className="about-h3">How it compares to 50/10</h3>
        <div className="about-body about-body--lead">
          <p>
            50/10 keeps the same 5 to 1 ratio of work to break, doubled: 50 minutes of focus, a 10
            minute break. It isn&apos;t part of Cirillo&apos;s original technique. It grew up alongside
            it, favored for complex or highly immersive work, where 25 minutes often ends just as
            concentration arrives. There&apos;s no standard long break for it; this app uses 30 minutes,
            the same 3 to 1 ratio the classic rhythm uses for its own.
          </p>
        </div>
        <AboutExpander moreLabel="Learn more on this technique">
          <p>
            The rhythm above is a starting point rather than a rule. Some work does better at 50
            minutes, some days only support 15. What holds constant is the structure: one task, a
            defined end, and a real break, ideally away from the screen, which restores more than a
            break spent scrolling.
          </p>
          <p>
            50/10 has no single point of origin. It grew informally, through productivity blogs and
            timer apps rather than any one source, tracking the broader shift toward protecting longer,
            uninterrupted blocks of focus for complex work over shorter, more frequent ones.
          </p>
        </AboutExpander>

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
        <AboutExpander moreLabel="Learn more about the features">
          <p>
            Focus, short break, and long break durations are all adjustable in Settings, with a
            one-click preset for the 50/10 technique alongside the classic 25/5/15. Three additional
            quick timers handle anything that isn&apos;t a Pomodoro at all: a kettle, a load of laundry,
            a phone call.
          </p>
          <p>
            Every completed focus and break session becomes a colored dot in the day&apos;s row and a
            full entry in the history sidebar, with its intention, chip, duration, and time. The sidebar
            also totals the current week and every chip&apos;s running total, so a chip can track one
            ongoing project across weeks or months of sessions.
          </p>
          <p>
            Records export to JSON or CSV at any time, and a JSON export can be imported back in, which
            also makes moving data between browsers or devices possible without an account. The app
            installs as a standalone web app and keeps working offline once loaded, since nothing it
            does depends on a network connection.
          </p>
          <p>
            Optional browser notifications and a completion sound mark the end of every session. The
            fourth focus session of the day gets a different notification than the rest, since it&apos;s
            the one that calls for the longer break. The browser tab shows a live countdown in its title
            and a progress ring on its icon while a timer runs.
          </p>
        </AboutExpander>

        <hr className="about-rule" />

        <h2 className="about-h2">Who we are</h2>
        <div className="about-body">
          <p>
            We are{' '}
            <a className="about-us" href={PARENT_URL} target="_blank" rel="noopener noreferrer">
              XUsAll
            </a>
            , a company that believes in technology as a tool for connection, progress, and people. We
            make accessible, useful tools for everyone.
          </p>
        </div>
      </div>
    </div>
  );
}
