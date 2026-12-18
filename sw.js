const CACHE = 'cyberpunk-pet-v2-2';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './css/cyberpunk.css',
  './css/pet.css',
  './css/game.css',
  './js/i18n.js',
  './js/matrix.js',
  './js/pet.js',
  './js/game.js',
  './js/audio.js',
  './js/petview.js',
  './js/minigames.js',
  './js/llm.js',
  './js/ai.js',
  './js/simulator.js',
  './js/ui.js',
  './js/main.js',
  './manifest.webmanifest',
  './assets/images/icon-192.png',
  './assets/images/icon-512.png',
  './assets/images/pets/tamagotchi.jpg',
  './assets/images/pets/gato.jpg',
  './assets/images/pets/robo.jpg',
  './assets/images/pets/dragao.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  // Só apaga caches desta versão (v2 paralela); nunca toca nos caches da v1.
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith('cyberpunk-pet-v2-') && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Network-first for navigation and external image generation; cache-first for local assets
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(res=>{ const copy=res.clone(); caches.open(CACHE).then(c=>c.put('./index.html',copy)); return res; }).catch(()=>caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c=>c.put(req, copy));
    return res;
  }).catch(()=>cached)));
});
