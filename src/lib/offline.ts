// Registers the offline-support service worker (public/sw.js) in production only.
// In dev, inside iframes, or with ?sw=off it removes any previously installed worker instead.
export async function registerOfflineApp(): Promise<void> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

  const refuse =
    process.env.NODE_ENV !== "production" ||
    window.self !== window.top ||
    new URLSearchParams(location.search).get("sw") === "off";

  if (refuse) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations
        .filter((r) => {
          const script = r.active?.scriptURL ?? r.waiting?.scriptURL ?? r.installing?.scriptURL;
          return new URL(script ?? location.origin).pathname === "/sw.js";
        })
        .map((r) => r.unregister()),
    );
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js");
    await registration.update();
    // Make sure the page the user is on is available offline next time.
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
  } catch {
    /* The online app remains usable if offline support is unavailable. */
  }
}
