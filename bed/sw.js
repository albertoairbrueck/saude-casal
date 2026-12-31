const V = 'bed-v50', ARQ = ['./', 'index.html', 'style.css', 'api.js', 'exercicios.js', 'alimentos.js', 'saude.js', 'dietas.js', 'telas-saude.js', 'telas-dia.js', 'foto.js', 'telas-mais.js', 'avatar/bed3d.js', 'avatar/avatar3d.js', 'telas-avatar.js', 'app.js', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(ARQ))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && (k.startsWith('bed-') || /^v\d+$/.test(k))).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Rede primeiro (sempre a versão mais nova); sem internet, usa a cópia guardada. Chamadas ao servidor (POST) não passam por aqui.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.mp4$/.test(new URL(e.request.url).pathname)) return; // vídeos vão direto pela rede (o navegador pede por partes)
  // cache: 'no-cache' confere com o GitHub se o arquivo mudou, então cores e telas novas aparecem na hora.
  const pedido = e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(fetch(pedido).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
