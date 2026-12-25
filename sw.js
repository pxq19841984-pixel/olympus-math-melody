const CODE_CACHE = 'olympus-code-v227';
// Permanent static asset cache (images, WebP, audio) — NEVER wipe on routine code bumps!
const ASSETS_CACHE = 'olympus-static-assets-v10';

const ASSET_EXT_RE = /\.(?:webp|png|jpe?g|svg|gif|ico|m4a|mp3|wav|woff2?)$/i;
const VERSIONED_CODE_RE = /\.(?:js|css)$/i;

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

function fetchWithTimeout(request, timeoutMs = 4500) {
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

  // 2. Versioned JS / CSS (?v=NNN): IMMUTABLE CACHE-FIRST (0ms repeat loads; NEVER artificially aborted on slow networks!)
  if (VERSIONED_CODE_RE.test(url.pathname) && url.searchParams.has('v')) {
    event.respondWith(
      caches.open(CODE_CACHE).then((cache) =>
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

  // 3. HTML navigations & unversioned files: Network-first when cached copy exists,
  //    NEVER return undefined when cache is empty (wait for real network fetch instead of aborting!).
  const isHtmlNav = event.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  const netReq = isHtmlNav ? new Request(event.request, { cache: 'no-cache' }) : event.request;
  event.respondWith(
    caches.open(CODE_CACHE).then((cache) =>
      cache.match(event.request).then((cachedHit) => {
        if (cachedHit) {
          // We have a safe fallback: race network with 4.5s timeout so slow networks still open fast!
          return fetchWithTimeout(netReq, 4500)
            .then((res) => {
              if (res && res.status === 200) cache.put(event.request, res.clone());
              return res;
            })
            .catch(() => cachedHit);
        }
        // Cold cache: NEVER abort with a short timeout — wait for real fetch so page/module never fails with undefined!
        return fetch(netReq).then((res) => {
          if (res && res.status === 200) cache.put(event.request, res.clone());
          return res;
        });
      })
    )
  );
});
