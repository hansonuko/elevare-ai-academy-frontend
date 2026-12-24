// Minimal "offline shell" service worker — intentionally does NOT cache API responses or
// authenticated page content (wallet balances, course progress, etc.). Its only job is to
// hand back a static offline page when a navigation request fails with no network, instead
// of the browser's default dinosaur-game error screen. Bump CACHE_NAME to invalidate.
const CACHE_NAME = "elevare-offline-shell-v1";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.add(OFFLINE_URL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(OFFLINE_URL)),
  );
});
