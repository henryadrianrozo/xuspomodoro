import { SITE_NAME } from '@/lib/site';

// Web app manifest, served at /manifest.webmanifest. Installable because a
// timer belongs on a home screen, and offline because the app has no server to
// be offline from.
export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: `${SITE_NAME}: a private Pomodoro timer`,
    short_name: SITE_NAME,
    description: 'A Pomodoro and quick timer that keeps everything in this browser.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fdfeff',
    theme_color: '#fdfeff',
    categories: ['productivity', 'utilities'],
    icons: [
      { src: '/icon.svg', type: 'image/svg+xml', sizes: 'any', purpose: 'any' },
      { src: '/apple-icon', type: 'image/png', sizes: '180x180' }
    ]
  };
}
