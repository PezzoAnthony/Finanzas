/* Service Worker: funcionamiento sin conexión. Sube VERSION cada vez que cambies algún archivo. */
const VERSION = 'finanzas-v1';
const ARCHIVOS = ['./', './index.html', './manifest.json', './css/styles.css',
  './js/categorias.js', './js/mercadona_db.js', './js/core.js', './js/ui.js', './js/inicio.js', './js/registrar.js',
  './js/analitica.js', './js/patrimonio.js', './js/metas.js', './js/ajustes.js', './js/app.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
const CHART = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    await c.addAll(ARCHIVOS);
    /* Si el CDN falla, la app se instala igualmente y lo cachea más tarde */
    await c.add(new Request(CHART, { mode: 'no-cors' })).catch(() => {});
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  /* Solo borra cachés de esta app: en github.io otras webs tuyas comparten origen */
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('finanzas-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    if (guardado) return guardado;
    const res = await fetch(e.request);
    if (res.ok || e.request.url === CHART) c.put(e.request, res.clone());
    return res;
  }));
});
