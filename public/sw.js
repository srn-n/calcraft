// Offline-first service worker.
// It saves only this site's own published files, all at once, when it installs. Nothing is added
// later, so no page data, query string or anything the user types can end up in the cache.
// `npm run build` fills in the two lines below (vite.config.js): the version is a fingerprint of
// every published file, so each deploy that changes something is a new version, with nothing to bump.
const VERSION = 'bouncy-__BUILD_ID__';
const FILES = ['__BUILD_FILES__'];
const SHELL = './';

self.addEventListener('install', (e) => {
  // Hashed files never change, so the browser's own copy is fine. Everything else is re-checked.
  const fresh = (f) => new Request(f, { cache: f.startsWith('./assets/') ? 'default' : 'no-cache' });
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map(fresh))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const pathOf = (f) => new URL(f, self.registration.scope).pathname;
const shellPaths = new Set([pathOf(SHELL), pathOf('./index.html')]);
const known = new Set(FILES.map(pathOf));
// Looked up by path only: ?anything finds the same file and never adds another copy.
const saved = (pathname) => caches.open(VERSION).then((c) => c.match(shellPaths.has(pathname) ? pathOf(SHELL) : pathname));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    // Network first, so an online visit always gets the newest version. Offline (or if the server is
    // down): the saved file, and the calculator for any other address.
    const offline = () => saved(url.pathname).then((hit) => hit || saved(pathOf(SHELL)));
    e.respondWith(fetch(req).then(async (res) => (res.status >= 500 && (await offline())) || res, async () => (await offline()) || Response.error()));
    return;
  }

  if (!known.has(url.pathname)) return; // not one of our files: the browser handles it as usual
  e.respondWith(saved(url.pathname).then((hit) => hit || fetch(req)));
});
