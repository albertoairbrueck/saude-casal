// Guarda o app no aparelho para abrir sem internet. Arquivos do app: rede primeiro (pega a versão nova).
// Fontes do Google: cópia guardada primeiro.
const V = 'mots-v1';
const ARQ = ['./', 'index.html', 'style.css?v=1', 'vocab.js?v=1', 'textos-fr.js?v=1', 'textos-fr-extra.js?v=1', 'textos-en.js?v=1', 'textos-en-extra.js?v=1', 'app.js?v=1', 'manifest.json', 'icon-192.png', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(ARQ))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mots-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(V).then(ca => ca.put(e.request, c)); return res; })));
    return;
  }
  if (u.origin !== location.origin) return;
  const pedido = e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(fetch(pedido).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
