import Link from 'next/link';
import { InfoIcon } from '@/components/Icons';

const SHORTCUTS = [
  ['Start / pause', 'Space'],
  ['Reset when paused', 'Escape'],
  ['Start focus from the field', 'Enter']
];

// The panel is nested inside the trigger's wrapper and separated from it by
// padding rather than a margin, so trigger, bridge, and panel form one
// continuous hover region. Moving the cursor down into the panel never crosses
// a gap, so it never closes. Click toggles it too, for touch.
export default function InfoPopover({ open, onOpen, onClose, onToggle }) {
  return (
    <div className="info-wrap" onMouseEnter={onOpen} onMouseLeave={onClose}>
      <button
        type="button"
        className="icon-btn"
        onClick={onToggle}
        aria-label="About this app and shortcuts"
        aria-expanded={open}
      >
        <InfoIcon />
      </button>
      {open && (
        <div className="popover">
          <div className="popover-panel">
            <div className="popover-line">
              A simple, robust Pomodoro and quick timer web app that lives entirely in your browser.
            </div>
            <div className="hair" />
            <div className="popover-rows">
              {SHORTCUTS.map(([label, key]) => (
                <div className="popover-row" key={key}>
                  <span>{label}</span>
                  <span>{key}</span>
                </div>
              ))}
            </div>
            <div className="hair" />
            <Link className="popover-about" href="/about">
              About
            </Link>
            <div className="hair" />
            <div className="popover-line">
              Enjoying what we do. Tips are greatly appreciated. This is independently run and hosted.
            </div>
            <a
              className="popover-about"
              href="https://ko-fi.com/xusall"
              target="_blank"
              rel="noopener noreferrer"
            >
              Tip here
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
