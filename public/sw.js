/* XUsPomodoro service worker.
 *
 * The app makes no network calls of its own, so "offline" only means being
 * able to load the shell. That is all this does.
 *
 * Two strategies, chosen per request rather than one blanket rule:
 *
 *   /_next/static/*  cache first. These filenames are content-hashed, so a
 *                    cached copy can never be stale and a network round trip
 *                    would be wasted.
 *   navigations      network first, cache fallback. HTML is not hashed, so
 *                    cache-first would pin users to an old build forever.
 *                    Offline falls back to the cached page, then to "/".
 *
 * Bump CACHE when the precache list changes; the activate handler drops every
 * cache that does not match.
 */

const CACHE = 'xuspomodoro-v1';
const PRECACHE = ['/', '/about'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('/')))
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/') || url.pathname === '/icon.svg') {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return response;
          })
      )
    );
  }
});
