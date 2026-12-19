const CACHE = 'cyberpunk-pet-v2-5';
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
  './assets/images/fundos/banheiro.webp',
  './assets/images/fundos/cozinha.webp',
  './assets/images/fundos/play.webp',
  './assets/images/fundos/quarto.webp',
  './assets/images/icon-192.png',
  './assets/images/icon-512.png',
  './assets/images/icons/alimentar.webp',
  './assets/images/icons/banho.webp',
  './assets/images/icons/brincar.webp',
  './assets/images/icons/conversar.webp',
  './assets/images/icons/dormir.webp',
  './assets/images/icons/jogos.webp',
  './assets/images/icons/loja.webp',
  './assets/images/icons/missoes.webp',
  './assets/images/montagem/.gitkeep',
  './assets/images/pets/.gitkeep',
  './assets/images/pets/dragao/adulto.webp',
  './assets/images/pets/dragao/bebe-apaixonado.webp',
  './assets/images/pets/dragao/bebe-bravo.webp',
  './assets/images/pets/dragao/bebe-dormindo.webp',
  './assets/images/pets/dragao/bebe-feliz.webp',
  './assets/images/pets/dragao/bebe-fome.webp',
  './assets/images/pets/dragao/bebe-neutro.webp',
  './assets/images/pets/dragao/bebe-triste.webp',
  './assets/images/pets/dragao/bebe.webp',
  './assets/images/pets/dragao/jovem-apaixonado.webp',
  './assets/images/pets/dragao/jovem-bravo.webp',
  './assets/images/pets/dragao/jovem-dormindo.webp',
  './assets/images/pets/dragao/jovem-feliz.webp',
  './assets/images/pets/dragao/jovem-fome.webp',
  './assets/images/pets/dragao/jovem-triste.webp',
  './assets/images/pets/dragao/jovem.webp',
  './assets/images/pets/dragao/lendario-apaixonado.webp',
  './assets/images/pets/dragao/lendario-bravo.webp',
  './assets/images/pets/dragao/lendario-dormindo.webp',
  './assets/images/pets/dragao/lendario-feliz.webp',
  './assets/images/pets/dragao/lendario-fome.webp',
  './assets/images/pets/dragao/lendario-triste.webp',
  './assets/images/pets/dragao/lendario.webp',
  './assets/images/pets/gato/adulto-apaixonado.webp',
  './assets/images/pets/gato/adulto-bravo.webp',
  './assets/images/pets/gato/adulto-dormindo.webp',
  './assets/images/pets/gato/adulto-feliz.webp',
  './assets/images/pets/gato/adulto-fome.webp',
  './assets/images/pets/gato/adulto-triste.webp',
  './assets/images/pets/gato/adulto.webp',
  './assets/images/pets/gato/bebe-apaixonado.webp',
  './assets/images/pets/gato/bebe-bravo.webp',
  './assets/images/pets/gato/bebe-dormindo.webp',
  './assets/images/pets/gato/bebe-feliz.webp',
  './assets/images/pets/gato/bebe-fome.webp',
  './assets/images/pets/gato/bebe-neutro.webp',
  './assets/images/pets/gato/bebe-triste.webp',
  './assets/images/pets/gato/bebe.webp',
  './assets/images/pets/gato/jovem-apaixonado.webp',
  './assets/images/pets/gato/jovem-bravo.webp',
  './assets/images/pets/gato/jovem-dormindo.webp',
  './assets/images/pets/gato/jovem-feliz.webp',
  './assets/images/pets/gato/jovem-fome.webp',
  './assets/images/pets/gato/jovem-triste.webp',
  './assets/images/pets/gato/jovem.webp',
  './assets/images/pets/gato/lendario-apaixonado.webp',
  './assets/images/pets/gato/lendario-bravo.webp',
  './assets/images/pets/gato/lendario-dormindo.webp',
  './assets/images/pets/gato/lendario-feliz.webp',
  './assets/images/pets/gato/lendario-fome.webp',
  './assets/images/pets/gato/lendario-triste.webp',
  './assets/images/pets/gato/lendario.webp',
  './assets/images/pets/robo/adulto-apaixonado.webp',
  './assets/images/pets/robo/adulto-bravo.webp',
  './assets/images/pets/robo/adulto-dormindo.webp',
  './assets/images/pets/robo/adulto-feliz.webp',
  './assets/images/pets/robo/adulto-fome.webp',
  './assets/images/pets/robo/adulto-triste.webp',
  './assets/images/pets/robo/adulto.webp',
  './assets/images/pets/robo/bebe-apaixonado.webp',
  './assets/images/pets/robo/bebe-bravo.webp',
  './assets/images/pets/robo/bebe-dormindo.webp',
  './assets/images/pets/robo/bebe-feliz.webp',
  './assets/images/pets/robo/bebe-fome.webp',
  './assets/images/pets/robo/bebe-neutro.webp',
  './assets/images/pets/robo/bebe-triste.webp',
  './assets/images/pets/robo/bebe.webp',
  './assets/images/pets/robo/jovem-apaixonado.webp',
  './assets/images/pets/robo/jovem-bravo.webp',
  './assets/images/pets/robo/jovem-dormindo.webp',
  './assets/images/pets/robo/jovem-feliz.webp',
  './assets/images/pets/robo/jovem-fome.webp',
  './assets/images/pets/robo/jovem-triste.webp',
  './assets/images/pets/robo/jovem.webp',
  './assets/images/pets/robo/lendario-apaixonado.webp',
  './assets/images/pets/robo/lendario-bravo.webp',
  './assets/images/pets/robo/lendario-dormindo.webp',
  './assets/images/pets/robo/lendario-feliz.webp',
  './assets/images/pets/robo/lendario-fome.webp',
  './assets/images/pets/robo/lendario-triste.webp',
  './assets/images/pets/robo/lendario.webp',
  './assets/images/pets/tamagotchi/adulto-apaixonado.webp',
  './assets/images/pets/tamagotchi/adulto-bravo.webp',
  './assets/images/pets/tamagotchi/adulto-dormindo.webp',
  './assets/images/pets/tamagotchi/adulto-feliz.webp',
  './assets/images/pets/tamagotchi/adulto-fome.webp',
  './assets/images/pets/tamagotchi/adulto-triste.webp',
  './assets/images/pets/tamagotchi/adulto.webp',
  './assets/images/pets/tamagotchi/bebe-apaixonado.webp',
  './assets/images/pets/tamagotchi/bebe-bravo.webp',
  './assets/images/pets/tamagotchi/bebe-dormindo.webp',
  './assets/images/pets/tamagotchi/bebe-feliz.webp',
  './assets/images/pets/tamagotchi/bebe-fome.webp',
  './assets/images/pets/tamagotchi/bebe-neutro.webp',
  './assets/images/pets/tamagotchi/bebe-triste.webp',
  './assets/images/pets/tamagotchi/bebe.webp',
  './assets/images/pets/tamagotchi/jovem-apaixonado.webp',
  './assets/images/pets/tamagotchi/jovem-bravo.webp',
  './assets/images/pets/tamagotchi/jovem-dormindo.webp',
  './assets/images/pets/tamagotchi/jovem-feliz.webp',
  './assets/images/pets/tamagotchi/jovem-fome.webp',
  './assets/images/pets/tamagotchi/jovem-triste.webp',
  './assets/images/pets/tamagotchi/jovem.webp',
  './assets/images/pets/tamagotchi/lendario-apaixonado.webp',
  './assets/images/pets/tamagotchi/lendario-bravo.webp',
  './assets/images/pets/tamagotchi/lendario-dormindo.webp',
  './assets/images/pets/tamagotchi/lendario-feliz.webp',
  './assets/images/pets/tamagotchi/lendario-fome.webp',
  './assets/images/pets/tamagotchi/lendario-triste.webp',
  './assets/images/pets/tamagotchi/lendario.webp'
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
