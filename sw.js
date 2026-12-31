// Só existe para apagar o jogo antigo que ficou guardado nos aparelhos; o jogo novo mora em calonegos/.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^quatro-do-caos/.test(x) || x === 'os-calonegos-1').map(x => caches.delete(x)))).then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true })).then(l => self.registration.unregister().then(() => l.forEach(c => c.navigate && !/calonegos\//.test(c.url) && c.navigate(c.url).catch(() => 0))))));
