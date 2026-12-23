// Service worker antigo da raiz (Better Every Day antes de ir para bed/).
// Esta versão só se remove e apaga os caches antigos dela, para não cobrir os outros apps.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => /^v\d+$/.test(k)).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
));
