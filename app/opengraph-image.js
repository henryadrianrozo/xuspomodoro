import { ImageResponse } from 'next/og';
import { ogFonts } from '@/lib/ogFont';

// Social share preview card.
//
// Deliberately NOT `runtime = 'edge'`. Edge opts the route out of static
// generation, so the image would render on every request instead of once at
// build time, and slow social crawlers sometimes give up rather than wait.
export const alt = 'XUsPomodoro: a simple, secure, robust Pomodoro timer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OgImage() {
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
            background: '#ff3b30',
            color: '#ffffff',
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
          <span style={{ color: '#ff3b30' }}>X</span>
          <span style={{ color: '#0c0c0c' }}>Us</span>
          <span style={{ color: '#ff3b30' }}>Pomodoro</span>
        </div>
        <div style={{ display: 'flex', marginTop: 18, fontSize: 24, color: '#6a6a6a' }}>
          Simple. Red. Timer.
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
