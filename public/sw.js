/* Offline support for The Centennial Game Lab.
 * Mirrors the runtime caching the Vite PWA build used:
 *  - page navigations: network first (5 s timeout), fall back to the cached page
 *  - /_next/static/* build assets (hashed, immutable): cache first
 *  - images and audio: cache first
 * Bump VERSION to drop old caches.
 */
const VERSION = "v1";
const PAGES = `workbox-runtime-${self.registration.scope}`;
const STATIC = `centennial-static-${VERSION}`;
const MEDIA = "centennial-game-assets";
const KEEP = [PAGES, STATIC, MEDIA];

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((n) => (n.startsWith("centennial-static-") || n.startsWith("workbox-")) && !KEEP.includes(n))
          .map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});

async function networkFirst(request, cacheName, timeoutMs) {
  const cache = await caches.open(cacheName);
  const network = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone());
    return response;
  });
  try {
    return await Promise.race([
      network,
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs)),
    ]);
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return network; // let the real error (or a late response) surface
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, PAGES, 5000));
    return;
  }
  if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC));
    return;
  }
  if (request.destination === "image" || request.destination === "audio") {
    event.respondWith(cacheFirst(request, MEDIA));
  }
});
