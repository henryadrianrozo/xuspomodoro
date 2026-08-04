import { ImageResponse } from 'next/og';

// Social share preview card.
//
// Deliberately NOT `runtime = 'edge'`. Edge opts the route out of static
// generation, so the image would render on every request instead of once at
// build time, and slow social crawlers sometimes give up rather than wait.
export const alt = 'XUsPomodoro: a Pomodoro and quick timer that stays in your browser';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fdfeff',
          fontFamily: 'Helvetica, Arial, sans-serif'
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: 999,
            background: '#e24b4a',
            color: '#fcebeb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 92,
            letterSpacing: '-0.02em'
          }}
        >
          25
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 56,
            fontSize: 46,
            fontWeight: 700,
            letterSpacing: '-0.01em'
          }}
        >
          <span style={{ color: '#e24b4a' }}>X</span>
          <span style={{ color: '#0c0c0c' }}>Us</span>
          <span style={{ color: '#e24b4a' }}>Pomodoro</span>
        </div>
        <div style={{ display: 'flex', marginTop: 18, fontSize: 24, color: '#6a6a6a' }}>
          Everything stays in your browser.
        </div>
      </div>
    ),
    size
  );
}
