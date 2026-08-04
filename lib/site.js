// Canonical site identity. Change these lines to move domains. Every absolute
// URL in the app (metadata, OG image, sitemap, llms.txt) derives from here.

export const SITE_HOST = process.env.NEXT_PUBLIC_SITE_HOST || 'pomodoro.xusall.com';
export const SITE_URL = `https://${SITE_HOST}`;
export const SITE_NAME = 'XUsPomodoro';
export const PARENT_URL = 'https://www.xusall.com';
export const CONTACT_EMAIL = 'xusalldevelopment@gmail.com';
