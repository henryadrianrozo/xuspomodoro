import './globals.css';
import SpectrumBar from '@/components/SpectrumBar';
import { SITE_NAME, SITE_URL, PARENT_URL, CONTACT_EMAIL } from '@/lib/site';
import { STORAGE_KEY } from '@/lib/tiers';

const DESCRIPTION =
  'A simple, secure, robust Pomodoro timer and utility app. One focus timer, two breaks, three quick timers, and a running history of what you finished. Free, no account, works offline.';

export const metadata = {
  title: {
    default: 'XUsPomodoro | A simple, robust Pomodoro timer',
    template: `%s | ${SITE_NAME}`
  },
  description: DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    url: SITE_URL,
    title: 'XUsPomodoro | A simple, robust Pomodoro timer',
    description: DESCRIPTION
  },
  twitter: {
    card: 'summary_large_image',
    title: 'XUsPomodoro | A simple, robust Pomodoro timer',
    description: DESCRIPTION
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : undefined
  }
};

// Both themes are first class, so the browser chrome follows the resolved one
// rather than being pinned to a single value.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfeff' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0c0c' }
  ]
};

// Runs before first paint so a dark-theme user never sees a white flash. It
// reads the same single storage key the app writes, and fails silently to
// light, which is the default anyway. The 'auto' hour check (dark 8pm-7am
// local time) mirrors lib/tiers.js's isAutoDark, duplicated here in plain JS
// since this inline script runs before hydration and cannot import modules.
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'null');var t=(s&&s.settings&&s.settings.theme)||'light';var h=new Date().getHours();var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches)||(t==='auto'&&(h>=20||h<7));document.documentElement.setAttribute('data-theme',d?'dark':'light')}catch(e){document.documentElement.setAttribute('data-theme','light')}})()`;

const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      description: DESCRIPTION,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@id': `${PARENT_URL}/#organization` }
    },
    {
      '@type': 'Organization',
      '@id': `${PARENT_URL}/#organization`,
      name: 'XUsAll',
      url: PARENT_URL,
      email: CONTACT_EMAIL,
      slogan: 'People over profits.'
    }
  ]
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline script below rewrites data-theme
    // before React hydrates, so the server's "light" and the client's resolved
    // value legitimately differ on this one attribute. Suppressing is the
    // intended use here, not a workaround; the alternative is a white flash on
    // every dark-theme load.
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }}
        />
      </head>
      <body>
        <SpectrumBar />
        {children}
      </body>
    </html>
  );
}
