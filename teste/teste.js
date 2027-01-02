/* Modo de teste dos apps (pasta teste/).
   Carregado ANTES de qualquer outro script. Faz três coisas:
   1. Nada é salvo: localStorage, sessionStorage, IndexedDB e Cache ficam só na memória
      desta aba e somem ao recarregar. Nenhum service worker é instalado.
   2. Nada vai para as planilhas: qualquer chamada ao Apps Script, ao Gemini ou a outro
      site com envio de dados é respondida aqui mesmo (servidor de exemplo) ou bloqueada.
   3. Troca Grátis / Pago (só simulação, sem cobrança) e cores exclusivas da versão paga.
   O plano e a cor escolhidos ficam só no endereço (?plano=pago&cor=...), não no aparelho.

   Para marcar um recurso como pago dentro de um app de teste:
     TESTE.pago()                        -> true na versão paga
     TESTE.exigePago('Nome do recurso')  -> true se pode usar; na grátis mostra o aviso
     <button data-pago="Nome do recurso"> -> na grátis ganha um cadeado e abre o aviso
*/
(function () {
  'use strict';
  var CFG = window.TESTE_CFG || {};

  // ---------- 1. armazenamento só na memória ----------
  function Memoria(inicial) {
    var d = Object.create(null);
    Object.keys(inicial || {}).forEach(function (k) { d[k] = String(inicial[k]); });
    var s = {
      getItem: function (k) { k = String(k); return k in d ? d[k] : null; },
      setItem: function (k, v) { d[String(k)] = String(v); },
      removeItem: function (k) { delete d[String(k)]; },
      clear: function () { Object.keys(d).forEach(function (k) { delete d[k]; }); },
      key: function (i) { return Object.keys(d)[i] || null; }
    };
    Object.defineProperty(s, 'length', { get: function () { return Object.keys(d).length; } });
    return s;
  }
  var semente = {};
  Object.keys(CFG.semente || {}).forEach(function (k) {
    var v = CFG.semente[k]; semente[k] = typeof v === 'string' ? v : JSON.stringify(v);
  });
  var LS = Memoria(semente), SS = Memoria();
  function trocar(nome, valor) {
    try { Object.defineProperty(window, nome, { configurable: true, get: function () { return valor; } }); } catch (e) {}
  }
  trocar('localStorage', LS);
  trocar('sessionStorage', SS);
  if (window.localStorage !== LS) { // navegador não deixou trocar: não abre o app
    document.documentElement.innerHTML = '<body style="font:18px system-ui;padding:24px">Este navegador não permite o modo de teste. Abra no Chrome.</body>';
    throw new Error('modo de teste indisponível');
  }

  // IndexedDB: abrir sempre falha (os apps seguem sem ele).
  trocar('indexedDB', {
    open: function () {
      var r = { result: null, error: new Error('teste') };
      setTimeout(function () { if (r.onerror) r.onerror({ target: r }); }, 0);
      return r;
    },
    deleteDatabase: function () { var r = {}; setTimeout(function () { if (r.onsuccess) r.onsuccess({}); }, 0); return r; }
  });

  // Cache Storage na memória.
  var caixas = {};
  function Caixa() {
    var m = {};
    var url = function (r) { return typeof r === 'string' ? new URL(r, location.href).href : r.url; };
    return {
      put: function (r, resp) { m[url(r)] = resp.clone(); return Promise.resolve(); },
      match: function (r) { var x = m[url(r)]; return Promise.resolve(x ? x.clone() : undefined); },
      delete: function (r) { var t = url(r) in m; delete m[url(r)]; return Promise.resolve(t); },
      keys: function () { return Promise.resolve(Object.keys(m).map(function (u) { return new Request(u); })); },
      add: function () { return Promise.resolve(); }, addAll: function () { return Promise.resolve(); }
    };
  }
  trocar('caches', {
    open: function (n) { return Promise.resolve(caixas[n] = caixas[n] || Caixa()); },
    has: function (n) { return Promise.resolve(n in caixas); },
    delete: function (n) { var t = n in caixas; delete caixas[n]; return Promise.resolve(t); },
    keys: function () { return Promise.resolve(Object.keys(caixas)); },
    match: function () { return Promise.resolve(undefined); }
  });

  // Nenhum service worker (nada fica instalado nem em cache no aparelho).
  if (navigator.serviceWorker) {
    try {
      var nunca = new Promise(function () {});
      navigator.serviceWorker.register = function () { return nunca; };
      navigator.serviceWorker.getRegistration = function () { return Promise.resolve(undefined); };
      navigator.serviceWorker.getRegistrations = function () { return Promise.resolve([]); };
      Object.defineProperty(navigator.serviceWorker, 'ready', { configurable: true, get: function () { return nunca; } });
    } catch (e) {}
  }
  if (window.Notification && Notification.requestPermission) Notification.requestPermission = function () { return Promise.resolve('denied'); };

  // ---------- 2. rede: nada sai para as planilhas ----------
  var LIVRES = /^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|esm\.sh)$/;
  function destino(u) { try { return new URL(u, location.href); } catch (e) { return null; } }
  function metodoDe(input, init) { return String((init && init.method) || (input && input.method) || 'GET').toUpperCase(); }
  var fetchReal = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var u = destino(typeof input === 'string' ? input : input && input.url), met = metodoDe(input, init);
    if (!u) return Promise.reject(new TypeError('endereço inválido'));
    if (u.origin === location.origin) return fetchReal(input, init);
    if (LIVRES.test(u.hostname) && met === 'GET') return fetchReal(input, init);
    if (CFG.backend) {
      var corpo = init && init.body;
      return Promise.resolve(corpo && typeof corpo !== 'string' && corpo.text ? corpo.text() : corpo).then(function (txt) {
        var r = CFG.backend(u, met, txt);
        if (r == null) throw new TypeError('bloqueado na versão de teste');
        return new Response(JSON.stringify(r), { status: 200, headers: { 'Content-Type': 'application/json' } });
      });
    }
    return Promise.reject(new TypeError('bloqueado na versão de teste'));
  };
  var abrirXhr = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, url) {
    var u = destino(url);
    if (!u || (u.origin !== location.origin && !LIVRES.test(u.hostname))) throw new Error('bloqueado na versão de teste');
    return abrirXhr.apply(this, arguments);
  };
  if (navigator.sendBeacon) navigator.sendBeacon = function () { return false; };
  trocar('WebSocket', function () { throw new Error('bloqueado na versão de teste'); });

  // ---------- 3. plano grátis / pago e cores ----------
  var q = new URLSearchParams(location.search);
  var estado = { plano: q.get('plano') === 'pago' ? 'pago' : 'gratis', cor: q.get('cor') || 'original' };
  var TEMAS = CFG.temas || {};
  if (!TEMAS[estado.cor] || (TEMAS[estado.cor].pago && estado.plano !== 'pago')) estado.cor = 'original';
  function guardarNoEndereco() {
    var p = new URLSearchParams(location.search);
    if (estado.plano === 'pago') p.set('plano', 'pago'); else p.delete('plano');
    if (estado.cor !== 'original') p.set('cor', estado.cor); else p.delete('cor');
    var s = p.toString();
    history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  var ouvintes = [];
  var TESTE = window.TESTE = {
    app: CFG.app || '',
    pago: function () { return estado.plano === 'pago'; },
    plano: function () { return estado.plano; },
    cor: function () { return estado.cor; },
    aoMudar: function (fn) { ouvintes.push(fn); },
    exigePago: function (nome, depois) { if (TESTE.pago()) return true; avisoPago(nome, depois); return false; },
    mudarPlano: function (p) {
      estado.plano = p === 'pago' ? 'pago' : 'gratis';
      if (estado.plano !== 'pago' && TEMAS[estado.cor] && TEMAS[estado.cor].pago) estado.cor = 'original';
      guardarNoEndereco(); aplicarCor(); marcarPagos(); pintarAba();
      ouvintes.forEach(function (fn) { try { fn(estado.plano); } catch (e) {} });
    },
    memoria: LS
  };

  function aplicarCor() {
    var el = document.getElementById('teste-cor');
    if (!el) { el = document.createElement('style'); el.id = 'teste-cor'; (document.body || document.documentElement).appendChild(el); }
    var t = TEMAS[estado.cor];
    el.textContent = t && t.css ? t.css : '';
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta && t && t.barra) meta.content = t.barra;
    ouvintes.forEach(function (fn) { try { fn(estado.plano, estado.cor); } catch (e) {} });
  }

  // ---------- interface: aba lateral "TESTE" ----------
  var CSS = '' +
    '#teste-aba{position:fixed;left:0;top:42%;z-index:2147483600;writing-mode:vertical-rl;transform:rotate(180deg);' +
    'font:700 11px/1 system-ui,Roboto,sans-serif;letter-spacing:.08em;padding:10px 5px;border-radius:0 8px 8px 0;border:0;' +
    'background:#37474f;color:#fff;opacity:.88;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer;width:auto;min-height:0;margin:0}' +
    '#teste-aba.pago{background:#b8860b}' +
    '#teste-veu{position:fixed;inset:0;z-index:2147483601;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}' +
    '#teste-folha{background:#fff;color:#1f1f1f;width:100%;max-width:480px;max-height:86vh;overflow:auto;border-radius:20px 20px 0 0;' +
    'padding:18px 18px calc(18px + env(safe-area-inset-bottom));font:15px/1.4 system-ui,Roboto,sans-serif;box-sizing:border-box}' +
    '#teste-folha *{box-sizing:border-box;font-family:inherit}' +
    '#teste-folha h3{margin:0 0 4px;font-size:18px}#teste-folha p{margin:4px 0 12px;color:#555}' +
    '#teste-folha .t-sub{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#777;margin:16px 0 8px}' +
    '#teste-folha .t-plano{display:flex;background:#eee;border-radius:12px;padding:4px;gap:4px}' +
    '#teste-folha .t-plano button{flex:1;border:0;border-radius:9px;padding:11px;font-weight:700;background:transparent;color:#444;margin:0;min-height:0;width:auto}' +
    '#teste-folha .t-plano button.on{background:#fff;color:#111;box-shadow:0 1px 3px rgba(0,0,0,.18)}' +
    '#teste-folha .t-plano button.on.pg{background:#b8860b;color:#fff}' +
    '#teste-folha .t-cores{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}' +
    '#teste-folha .t-cor{border:2px solid #ddd;border-radius:14px;padding:8px 6px;background:#fff;color:#222;font-size:13px;font-weight:600;position:relative;margin:0;min-height:0;width:auto}' +
    '#teste-folha .t-cor.on{border-color:#111}' +
    '#teste-folha .t-cor i{display:flex;height:30px;border-radius:8px;overflow:hidden;margin-bottom:6px}' +
    '#teste-folha .t-cor i b{flex:1}' +
    '#teste-folha .t-cor .cad{position:absolute;top:4px;right:6px;font-size:14px}' +
    '#teste-folha .t-cor.trancada{opacity:.7}' +
    '#teste-folha ul{margin:0;padding-left:20px;color:#333}#teste-folha li{margin:3px 0}' +
    '#teste-folha .t-bt{display:block;width:100%;border:0;border-radius:12px;padding:13px;margin:8px 0 0;font-weight:700;background:#263238;color:#fff;min-height:0}' +
    '#teste-folha .t-bt.sec{background:#eceff1;color:#263238}' +
    '#teste-folha .t-bt.ouro{background:#b8860b}' +
    '[data-pago].teste-trancado{position:relative}' +
    '[data-pago].teste-trancado::after{content:"🔒";position:absolute;top:-6px;right:-6px;font-size:14px}';

  function el(tag, attrs, html) { var e = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fechar() { var v = document.getElementById('teste-veu'); if (v) v.remove(); }
  function folha(html) {
    fechar();
    var v = el('div', { id: 'teste-veu' }), f = el('div', { id: 'teste-folha', role: 'dialog', 'aria-modal': 'true' }, html);
    v.appendChild(f); document.body.appendChild(v);
    v.addEventListener('click', function (e) { if (e.target === v) fechar(); });
    return f;
  }
  function pintarAba() {
    var a = document.getElementById('teste-aba'); if (!a) return;
    a.textContent = 'TESTE · ' + (TESTE.pago() ? 'PAGO' : 'GRÁTIS');
    a.className = TESTE.pago() ? 'pago' : '';
  }
  function avisoPago(nome, depois) {
    var f = folha('<h3>🔒 ' + esc(nome || 'Recurso') + '</h3><p>Isto faz parte da versão paga. Aqui é só uma simulação: nada é cobrado.</p>' +
      '<button class="t-bt ouro" data-t="assinar">Simular assinatura</button><button class="t-bt sec" data-t="fechar">Agora não</button>');
    f.onclick = function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      if (b.dataset.t === 'assinar') { TESTE.mudarPlano('pago'); fechar(); if (depois) depois(); }
      else fechar();
    };
  }
  function abrirPainel() {
    var nomes = Object.keys(TEMAS);
    var cores = nomes.map(function (k) {
      var t = TEMAS[k], tranca = t.pago && !TESTE.pago();
      return '<button class="t-cor' + (k === estado.cor ? ' on' : '') + (tranca ? ' trancada' : '') + '" data-cor="' + k + '">' +
        (tranca ? '<span class="cad">🔒</span>' : '') + '<i>' + (t.amostra || []).map(function (c) { return '<b style="background:' + c + '"></b>'; }).join('') + '</i>' + esc(t.nome) + '</button>';
    }).join('');
    var pagos = (CFG.recursosPagos || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('');
    var f = folha('<h3>Versão de teste' + (CFG.nome ? ' · ' + esc(CFG.nome) : '') + '</h3>' +
      '<p>Nada aqui é salvo nem vai para as planilhas. Ao recarregar a página, tudo volta ao exemplo.</p>' +
      '<div class="t-sub">Plano</div><div class="t-plano"><button data-plano="gratis" class="' + (TESTE.pago() ? '' : 'on') + '">Grátis</button>' +
      '<button data-plano="pago" class="' + (TESTE.pago() ? 'on pg' : '') + '">Pago ✦</button></div>' +
      (cores ? (CFG.semCores ? '' : '<div class="t-sub">Cores</div><div class="t-cores">' + cores + '</div>') : '') +
      (CFG.notaCores ? '<p style="margin-top:10px">' + esc(CFG.notaCores) + '</p>' : '') +
      (pagos ? '<div class="t-sub">Só na versão paga</div><ul>' + pagos + '</ul>' : '') +
      '<button class="t-bt sec" data-t="recomecar">Recomeçar do exemplo</button>' +
      '<button class="t-bt sec" data-t="todos">Ver todos os apps de teste</button>' +
      '<button class="t-bt" data-t="fechar">Fechar</button>');
    f.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.plano) { TESTE.mudarPlano(b.dataset.plano); abrirPainel(); return; }
      if (b.dataset.cor) {
        var t = TEMAS[b.dataset.cor];
        var escolher = function () { estado.cor = b.dataset.cor; guardarNoEndereco(); aplicarCor(); };
        if (t.pago && !TESTE.pago()) { avisoPago('Cor ' + t.nome, function () { escolher(); abrirPainel(); }); return; }
        escolher(); abrirPainel(); return;
      }
      if (b.dataset.t === 'recomecar') { location.reload(); return; }
      if (b.dataset.t === 'todos') { location.href = '../' + (TESTE.pago() ? '?plano=pago' : ''); return; }
      if (b.dataset.t === 'fechar') fechar();
    };
  }
  function marcarPagos() {
    document.querySelectorAll('[data-pago]').forEach(function (b) { b.classList.toggle('teste-trancado', !TESTE.pago()); });
  }
  TESTE.abrirPainel = abrirPainel;

  function montar() {
    document.head.appendChild(el('style', { id: 'teste-css' }, CSS));
    var a = el('button', { id: 'teste-aba', type: 'button', 'aria-label': 'Opções da versão de teste' });
    a.onclick = abrirPainel;
    document.body.appendChild(a);
    pintarAba(); aplicarCor(); marcarPagos();
    new MutationObserver(function () { marcarPagos(); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pago]');
      if (b && !TESTE.pago()) { e.preventDefault(); e.stopPropagation(); avisoPago(b.dataset.pago); }
    }, true);
  }
  if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
})();
