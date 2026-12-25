const CODE_CACHE = 'olympus-code-v224';
// Permanent static asset cache (images, WebP, audio) — NOT wiped on routine code version bumps!
const ASSETS_CACHE = 'olympus-static-assets-v10';

const ASSET_EXT_RE = /\.(?:webp|png|jpe?g|svg|gif|ico|m4a|mp3|wav|woff2?)$/i;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CODE_CACHE && k !== ASSETS_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

function fetchWithTimeout(request, timeoutMs = 2800) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // 1. Static images / audio: CACHE-FIRST (instant 0ms repeat loads; never re-downloads unchanged assets!)
  if (ASSET_EXT_RE.test(url.pathname) || url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then((cache) =>
        cache.match(event.request).then((hit) => {
          if (hit) return hit;
          return fetch(event.request).then((res) => {
            if (res && res.status === 200) {
              cache.put(event.request, res.clone());
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // 2. HTML / JS / CSS: Network-first with 6.5s timeout fallback
  // Force HTTP cache revalidation on HTML navigations so GitHub Pages max-age=600 never traps users on an older version!
  const isHtmlNav = event.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  const netReq = isHtmlNav ? new Request(event.request, { cache: 'no-cache' }) : event.request;
  event.respondWith(
    caches.open(CODE_CACHE).then((cache) =>
      fetchWithTimeout(netReq, 6500)
        .then((res) => {
          if (res && res.status === 200) {
            cache.put(event.request, res.clone());
          }
          return res;
        })
        .catch(() =>
          cache.match(event.request).then((hit) => hit || cache.match(event.request, { ignoreSearch: true }))
        )
    )
  );
});
