// Guarda o jogo inteiro no aparelho na primeira visita: depois disso funciona sem internet.
const V = 'quatro-do-caos-7';
const ARQ = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/lilita.woff2', 'css/baloo.woff2', 'lib/three.min.js', 'img/icone-192.png', 'img/icone-512.png', ...['util', 'data', 'chars', 'art', 'map', 'audio', 'malha', 'figuras', 'motor', 'brilho', 'clima', 'impacto', 'controle', 'levar', 'cidade3d', 'corpo', 'vehicles', 'npc', 'luta', 'player', 'missions', 'ui', 'desempenho', 'main'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
