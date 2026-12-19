const CACHE = 'cyberpunk-pet-v2-3';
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
  // HTML/JS/CSS: network-first para correções de segurança chegarem a quem já
  // tem o PWA instalado; o cache só serve de fallback offline.
  const isCode = req.mode === 'navigate' || /\.(?:html|js|css)$/.test(url.pathname);
  if (isCode) {
    event.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? './index.html' : req, copy)); }
      return res;
    }).catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req)));
    return;
  }
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => cached)));
});
