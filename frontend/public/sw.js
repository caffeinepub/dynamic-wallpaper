const CACHE_NAME = 'dynamic-wallpaper-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/assets/generated/wallpaper-1.dim_1920x1080.jpg',
  '/assets/generated/wallpaper-2.dim_1920x1080.jpg',
  '/assets/generated/wallpaper-3.dim_1920x1080.jpg',
  '/assets/generated/wallpaper-4.dim_1920x1080.jpg',
  '/assets/generated/pwa-icon.dim_512x512.png',
  '/assets/generated/pwa-icon-192.dim_192x192.png',
  '/assets/generated/apple-touch-icon.dim_180x180.png',
];

// ICP canister endpoints — always go to network
function isICPRequest(url) {
  return (
    url.includes('.ic0.app') ||
    url.includes('.icp0.io') ||
    url.includes('localhost:4943') ||
    url.includes('127.0.0.1:4943') ||
    url.includes('api.open-meteo.com')
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {
        // Silently ignore failures for individual assets during install
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // Always use network for ICP canister calls and external APIs
  if (isICPRequest(url)) {
    return;
  }

  // Cache-first strategy for static assets
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => {
          // Only cache successful GET responses
          if (
            event.request.method === 'GET' &&
            response.status === 200 &&
            response.type !== 'opaque'
          ) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => {
          // For navigation requests, serve the cached index.html as fallback
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
    })
  );
});
