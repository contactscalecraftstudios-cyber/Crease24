const CACHE = 'crease24-v13';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.webmanifest',
  './icon.svg',
  './assets/ui/hero_stadium.jpg',
  './assets/ui/hero_day.jpg',
  './assets/ui/turf_real.jpg',
  './assets/ui/crowd_real.jpg',
  './assets/models/player-high.glb',
  './assets/models/player-match.glb',
  './src/data.js',
  './src/live_feed.js',
  './src/career.js',
  './src/audio.js',
  './src/model_loader.js',
  './src/scene.js',
  './src/game.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && e.request.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
