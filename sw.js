// Red primero (las actualizaciones llegan solas), caché como respaldo para jugar sin conexión.
// Al instalarse guarda todas las páginas, así un juego funciona sin conexión aunque nunca se haya abierto.
const CACHE = 'parada-v1';
const FILES = ['./', 'parada.html', 'rincones.html', 'memoria.html', 'sopa.html', 'estilo.css', 'mundos.js', 'logic.js', 'rincones.js', 'memoria.js', 'sopa.js', 'manifest.webmanifest', 'icon.svg', 'icon.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
