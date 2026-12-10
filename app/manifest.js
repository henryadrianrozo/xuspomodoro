import { SITE_NAME } from '@/lib/site';

// Web app manifest, served at /manifest.webmanifest. Installable because a
// timer belongs on a home screen, and offline because the app has no server to
// be offline from.
export const dynamic = 'force-static';

export default function manifest() {
  return {
    name: `${SITE_NAME}: a simple, robust Pomodoro timer`,
    short_name: SITE_NAME,
    description: 'A simple, secure, robust Pomodoro timer and utility app.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fdfeff',
    theme_color: '#fdfeff',
    categories: ['productivity', 'utilities'],
    icons: [
      { src: '/icon.png', type: 'image/png', sizes: '512x512', purpose: 'any' },
      { src: '/apple-icon.png', type: 'image/png', sizes: '180x180' }
    ]
  };
}
