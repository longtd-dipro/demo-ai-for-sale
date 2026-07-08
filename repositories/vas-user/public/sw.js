// Minimal service worker so GET /sw.js returns 200 instead of 404.
// Prevents 404 when browser or extensions request /sw.js.
self.addEventListener('install', function () {
  self.skipWaiting();
});
self.addEventListener('activate', function () {
  self.clients.claim();
});
