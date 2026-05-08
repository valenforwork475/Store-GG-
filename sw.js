// Service Worker: Network-first (no caching) - ensures latest code always loads
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
    // Delete ALL old caches on activate
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.map(k => caches.delete(k))))
            .then(() => clients.claim())
    );
});

// Always fetch from network - never serve from cache
self.addEventListener('fetch', event => {
    event.respondWith(fetch(event.request));
});
