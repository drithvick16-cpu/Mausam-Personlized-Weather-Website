const APP_CACHE = 'mausam-app-shell-v4';
const APP_SHELL = [
  './index.html',
  './Mausam-2.html',
  './dashboard-theme.css',
  './sign-in.css',
  './icons/mausam-landscape.jpg',
  './manifest.webmanifest',
  './icons/mausam-icon-192.png',
  './icons/mausam-icon-512.png',
  './icons/mausam-icon.svg'
];
const APP_SCOPE = new URL(self.registration.scope);
const SHELL_PATHS = new Map(APP_SHELL.map(function (asset) {
  const url = new URL(asset, APP_SCOPE);
  return [url.pathname, url.href];
}));
SHELL_PATHS.set(APP_SCOPE.pathname, new URL('./index.html', APP_SCOPE).href);

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(function (cache) { return cache.addAll(APP_SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (cacheNames) {
      return Promise.all(cacheNames.map(function (cacheName) {
        return cacheName !== APP_CACHE && cacheName.indexOf('mausam-app-shell-') === 0
          ? caches.delete(cacheName)
          : undefined;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const cacheKey = SHELL_PATHS.get(url.pathname);
  if (url.origin !== APP_SCOPE.origin || !cacheKey) return;
  event.respondWith(loadShellResource(request, cacheKey));
});

async function loadShellResource(request, cacheKey) {
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) {
      try {
        const cache = await caches.open(APP_CACHE);
        await cache.put(cacheKey, response.clone());
      } catch (error) {
        console.warn('MAUSAM could not update its offline copy.', error);
      }
    }
    return response;
  } catch {
    const cache = await caches.open(APP_CACHE);
    return await cache.match(cacheKey) || Response.error();
  }
}
