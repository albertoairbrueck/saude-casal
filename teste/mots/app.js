/* Mots & Words: leitura e vocabulário em francês e inglês.
   Tudo fica salvo no próprio aparelho (localStorage). Sem conta, sem servidor. */
'use strict';

/* ================= dados ================= */
const TEXTOS = [...TEXTOS_FR, ...(typeof TEXTOS_FR2 !== 'undefined' ? TEXTOS_FR2 : []),
  ...TEXTOS_EN, ...(typeof TEXTOS_EN2 !== 'undefined' ? TEXTOS_EN2 : [])];
const POR_ID = Object.fromEntries(TEXTOS.map(t => [t.id, t]));
const CATS = [
  ['todos', 'Todos'], ['infantil', 'Infantis'], ['classico', 'Clássicos'], ['poesia', 'Poesia'],
  ['descoberta', 'Descobertas'], ['misterio', 'Mistérios reais'], ['terror', 'Terror'], ['mundo', 'Curiosidades']
];
const NOME_CAT = Object.fromEntries(CATS);
const FONTE = {
  original: 'Texto original, em domínio público', trecho: 'Trecho do original, em domínio público',
  adaptado: 'Recontado e encurtado a partir do original', proprio: 'Texto escrito para o app'
};
const LINGUA = { fr: 'francês', en: 'inglês' };
const VOZ_LANG = { fr: 'fr-FR', en: 'en-US' };

function linhas(s) {
  return s.trim().split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const [pt, fr, en] = l.split('|'); return { pt, fr, en };
  });
}
TEMAS.forEach(t => { t.pal = linhas(t.p); t.fra = linhas(t.f); });
const TEMA_ID = Object.fromEntries(TEMAS.map(t => [t.id, t]));
// Dicionário reserva para palavras fora do glossário do texto: vocabulário dos ambientes e glossários dos outros textos.
const DIC = { fr: {}, en: {} };
function chaveDic(s) { return semAcento(String(s).toLowerCase()).replace(/[’]/g, "'").replace(/\(.*?\)/g, '').replace(/^(le|la|les|un|une|the|a|an|to)\s+/, '').replace(/^l'/, '').trim(); }
TEMAS.forEach(t => t.pal.forEach(w => ['fr', 'en'].forEach(l => w[l].split(/[,\/]/).forEach(x => { const k = chaveDic(x); if (k && !DIC[l][k]) DIC[l][k] = w.pt; }))));
TEXTOS.forEach(t => Object.entries(t.gloss).forEach(([k, v]) => { const c = chaveDic(k); if (c && !DIC[t.lang][c]) DIC[t.lang][c] = v; }));
function procuraDic(lang, pal) {
  const k = chaveDic(pal); const d = DIC[lang];
  if (d[k]) return d[k];
  // plural simples
  if (k.endsWith('s') && d[k.slice(0, -1)]) return d[k.slice(0, -1)];
  if (k.endsWith('x') && d[k.slice(0, -1)]) return d[k.slice(0, -1)];
  if (lang === 'en' && k.endsWith('es') && d[k.slice(0, -2)]) return d[k.slice(0, -2)];
  return '';
}

/* ================= estado salvo ================= */
const CHAVE = 'mots-words-v1';
const PADRAO = { nome: '', vozes: { fr: '', en: '' }, vel: 0.9, dias: {}, lidos: {}, cartoes: {}, temas: {}, filtro: { lang: 'fr', cat: 'todos' }, verTema: 'ambos' };
let E;
try { E = Object.assign({}, PADRAO, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { E = Object.assign({}, PADRAO); }
E.vozes = Object.assign({ fr: '', en: '' }, E.vozes); E.filtro = Object.assign({ lang: 'fr', cat: 'todos' }, E.filtro);
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { aviso('Não deu para salvar no aparelho.'); } }

/* ================= datas ================= */
function dstr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function hoje() { return dstr(new Date()); }
function somaDias(s, n) { const [a, m, d] = s.split('-').map(Number); return dstr(new Date(a, m - 1, d + n)); }
function diasEntre(a, b) { const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number); return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5); }
const INICIO = '2026-12-23';
function indiceDia() { return diasEntre(INICIO, hoje()); }
function mod(n, m) { return ((n % m) + m) % m; }
function temaDoDia() { return TEMAS[mod(indiceDia(), TEMAS.length)]; }
function registrar() { const h = hoje(); E.dias[h] = (E.dias[h] || 0) + 1; salvar(); }
function serie() {
  let n = 0, d = hoje();
  if (!E.dias[d]) d = somaDias(d, -1);
  while (E.dias[d]) { n++; d = somaDias(d, -1); }
  return n;
}
function textoDoDia() {
  const lang = indiceDia() % 2 === 0 ? 'fr' : 'en';
  const lista = TEXTOS.filter(t => t.lang === lang);
  const ini = mod(Math.floor(indiceDia() / 2) * 7, lista.length);
  for (let i = 0; i < lista.length; i++) { const t = lista[(ini + i) % lista.length]; if (!E.lidos[t.id]) return t; }
  return lista[ini];
}

/* ================= utilidades ================= */
const $ = s => document.querySelector(s);
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function tipografia(s, lang) { return lang === 'fr' ? s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : s; }
function embaralha(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function sorteia(a, n, exceto) { return embaralha(a.filter(x => x !== exceto)).slice(0, n); }
let avisoT;
function aviso(msg) { const a = $('#aviso'); a.textContent = msg; a.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('on'), 2400); }
function semAcento(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function normaliza(s) {
  s = semAcento(String(s).toLowerCase()).replace(/[’`´]/g, "'").replace(/\(.*?\)/g, ' ');
  s = s.replace(/(\d)[ ,.](?=\d{3}\b)/g, '$1');
  s = s.replace(/[^a-z0-9' -]/g, ' ').replace(/-/g, ' ');
  s = s.replace(/^\s*(le|la|les|un|une|des|du|the|a|an|to|o|os|as)\s+/, '').replace(/^\s*l'\s*/, '');
  return s.replace(/'/g, '').replace(/\s+/g, ' ').trim();
}
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[n];
}
// 'ok' exato (sem acentos e artigos), 'quase' com um errinho de digitação, 'no' errado
function confere(resp, aceitas) {
  const r = normaliza(resp); if (!r) return 'no';
  let quase = false;
  for (const a0 of aceitas) {
    for (const a of String(a0).split(/\s*\/\s*|,\s+| ou /)) {
      const n = normaliza(a); if (!n) continue;
      if (n === r) return 'ok';
      if (n.length >= 5 && lev(n, r) <= 1) quase = true;
    }
  }
  return quase ? 'quase' : 'no';
}

/* ================= ícones ================= */
const I = {
  hoje: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  ler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/></svg>',
  pal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="4" y="6" width="13" height="14" rx="1.5"/><path d="M7 3.5h12.5V17"/><path d="M7 11h7M7 14.5h5"/></svg>',
  rev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 4v4.7h-4.7"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20v-4.7h4.7"/></svg>',
  voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  grafico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
  som: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pausa: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chama: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.6 3-5.5 3.5-9 2 1.2 3 3 3 4.5 1-1 1.5-2.3 1.5-3.5 2.5 2 5 4.6 5 8 0 3.4-2.6 6-6.5 6z"/></svg>',
  estrela: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>'
};
const selo = l => `<span class="lg ${l}" aria-label="${LINGUA[l]}">${l === 'fr' ? 'Fr' : 'En'}</span>`;

/* ================= voz ================= */
const temVoz = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let VOZES = [];
function carregaVozes() { if (temVoz) VOZES = speechSynthesis.getVoices() || []; }
if (temVoz) { carregaVozes(); speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', carregaVozes) : (speechSynthesis.onvoiceschanged = carregaVozes); setTimeout(carregaVozes, 600); setTimeout(carregaVozes, 2000); }
function vozesDe(lang) {
  return VOZES.filter(v => (v.lang || '').replace('_', '-').toLowerCase().startsWith(lang));
}
function pontoVoz(v, lang) {
  let p = 0; const n = (v.name || '').toLowerCase(), l = (v.lang || '').replace('_', '-').toLowerCase();
  if (l === (lang === 'fr' ? 'fr-fr' : 'en-us')) p += 4; else if (lang === 'en' && l === 'en-gb') p += 3;
  if (/premium|enhanced|aprimorad|melhorad|neural|natural|google/.test(n)) p += 3;
  if (/amélie|amelie|thomas|audrey|aurélie|samantha|ava|daniel|serena|karen|moira/.test(n)) p += 1;
  if (/eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bad news|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|kathy|bahh/.test(n)) p -= 6;
  return p;
}
function vozPara(lang) {
  const lista = vozesDe(lang); if (!lista.length) return null;
  const escolhida = lista.find(v => v.voiceURI === E.vozes[lang] || v.name === E.vozes[lang]);
  if (escolhida) return escolhida;
  return lista.slice().sort((a, b) => pontoVoz(b, lang) - pontoVoz(a, lang))[0];
}
let falaToken = 0;
function falar(texto, lang, fim, rate) {
  if (!temVoz) { aviso('Este navegador não tem voz. Tente pelo Safari ou Chrome.'); fim && fim(false); return; }
  const tok = ++falaToken;
  // cancelar e falar em seguida às vezes falha no Safari, então só cancela se houver fala
  try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch (e) {}
  const u = new SpeechSynthesisUtterance(texto.replace(/[«»“”"]/g, ''));
  u.lang = VOZ_LANG[lang]; const v = vozPara(lang); if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = rate || E.vel; u.pitch = 1;
  let acabou = false;
  const termina = ok => { if (acabou || tok !== falaToken) return; acabou = true; clearInterval(vigia); fim && fim(ok); };
  u.onend = () => termina(true); u.onerror = () => termina(false);
  // O Safari às vezes não avisa que terminou: este vigia confere se a fala parou.
  let parado = 0; const vigia = setInterval(() => {
    if (tok !== falaToken) { clearInterval(vigia); return; }
    if (!speechSynthesis.speaking && !speechSynthesis.pending) { if (++parado >= 3) termina(true); } else parado = 0;
  }, 500);
  speechSynthesis.speak(u);
  if (!vozesDe(lang).length && VOZES.length) aviso('Não achei voz em ' + LINGUA[lang] + ' neste aparelho. Veja em Ajustes.');
}
function pararFala() { falaToken++; if (temVoz) try { speechSynthesis.cancel(); } catch (e) {} }

/* ================= navegação ================= */
let rotaAtual = '';
function ir(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener('hashchange', render);

function topo(opts) {
  const t = $('#topo');
  if (opts.voltar) {
    t.innerHTML = `<button class="ico" data-a="voltar" aria-label="Voltar">${I.voltar}</button><div class="titulo-tela">${esc(opts.titulo || '')}</div>${opts.dir || ''}`;
  } else {
    t.innerHTML = `<div class="marca">Mots <b>&amp;</b> Words</div>
      <button class="ico" data-a="ir" data-h="#/progresso" aria-label="Progresso">${I.grafico}</button>
      <button class="ico" data-a="ir" data-h="#/ajustes" aria-label="Ajustes">${I.ajustes}</button>`;
  }
}
function abas(atual) {
  const n = devidos().length;
  const b = (h, k, nome, ico, extra) => `<button class="ab" data-a="ir" data-h="${h}" ${atual === k ? 'aria-current="page"' : ''}>${ico}<span>${nome}</span>${extra || ''}</button>`;
  $('#abas').innerHTML = b('#/', 'hoje', 'Hoje', I.hoje) + b('#/ler', 'ler', 'Ler', I.ler) + b('#/palavras', 'pal', 'Palavras', I.pal) +
    b('#/revisar', 'rev', 'Revisar', I.rev, n ? `<span class="bolha">${n > 99 ? '99+' : n}</span>` : '');
}

function render() {
  pararFala(); fecharFolha(); leitor = null;
  const h = location.hash.replace(/^#\/?/, '');
  const [r, a, b] = h.split('/');
  document.body.classList.remove('sem-abas');
  const app = $('#app');
  const rota = r || 'hoje';
  if (rota !== rotaAtual) window.scrollTo(0, 0);
  rotaAtual = rota + '/' + (a || '');
  ({
    hoje: telaHoje, ler: telaLer, texto: () => telaTexto(a), palavras: telaPalavras, tema: () => telaTema(a),
    praticar: () => telaPraticar(a, b), revisar: telaRevisar, progresso: telaProgresso, ajustes: telaAjustes, instalar: telaInstalar
  }[rota] || telaHoje)(app);
  app.focus({ preventScroll: true });
}

/* ================= toque: um único ouvinte para tudo ================= */
const ACOES = {};
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = ACOES[el.dataset.a]; if (!f) return;
  ev.preventDefault(); f(el, ev);
});
ACOES.ir = el => ir(el.dataset.h);
ACOES.fechar = () => fecharFolha();
ACOES.voltar = () => { if (history.length > 1) history.back(); else ir('#/'); };
ACOES.ouvir = el => {
  el.classList.add('on'); falar(el.dataset.t, el.dataset.l, () => el.classList.remove('on'));
};

/* ================= HOJE ================= */
function dataLonga() {
  return new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
}
function saudacao() {
  const h = new Date().getHours(); const nome = E.nome ? ', ' + esc(E.nome) : '';
  if (h < 12) return 'Bonjour' + nome; if (h < 18) return 'Good afternoon' + nome; return 'Bonsoir' + nome;
}
function telaHoje(app) {
  topo({}); abas('hoje');
  const t = temaDoDia(), n = TEMAS.indexOf(t) + 1, tx = textoDoDia(), dev = devidos().length, s = serie();
  const amostra = sorteia(t.pal, 3).map(p => p.fr.replace(/ \(.*?\)/, '')).join(', ');
  app.innerHTML = `
    <section class="saud">
      <h1>${saudacao()}</h1>
      <div class="data">${dataLonga()}</div>
      ${s ? `<div class="serie">${I.chama}<span>${s} ${s === 1 ? 'dia' : 'dias seguidos'} estudando</span></div>` : ''}
    </section>

    <section class="bloco">
      <h2>Palavras de hoje</h2>
      <div class="ficha">
        <div class="cab"><span>Ambiente do dia</span><span class="num">nº ${n} de ${TEMAS.length}</span></div>
        <div class="nome">${esc(t.pt)}</div>
        <div class="trad"><span>${selo('fr')}${esc(t.fr)}</span><span>${selo('en')}${esc(t.en)}</span></div>
        <div class="amostra">${esc(amostra)}…</div>
        <div class="linha-bt">
          <button class="bt" data-a="ir" data-h="#/tema/${t.id}">Ver as palavras</button>
          <button class="bt claro" data-a="praticarEsc" data-t="${t.id}">Praticar</button>
        </div>
      </div>
    </section>

    <section class="bloco">
      <h2>Leitura de hoje</h2>
      <button class="cartao toque" data-a="ir" data-h="#/texto/${tx.id}">
        <div class="leitura-dia">${selo(tx.lang)}
          <div><div class="tt">${esc(tipografia(tx.titulo, tx.lang))}</div><div class="au">${esc(autorDe(tx))}, ${NOME_CAT[tx.cat].toLowerCase()}, ${tx.nivel}</div><div class="rs">${esc(tx.resumo)}</div></div>
        </div>
      </button>
    </section>

    <section class="bloco">
      <h2>Revisão</h2>
      <div class="cartao rev-linha">
        ${dev ? `<div class="n">${dev}</div>` : ''}
        <div style="flex:1">${dev ? `${dev === 1 ? 'palavra espera' : 'palavras esperam'} por você hoje.` : 'Nada para revisar agora. As palavras que você praticar voltam aqui nos dias certos.'}</div>
      </div>
      ${dev ? '<div class="linha-bt"><button class="bt cheio" data-a="ir" data-h="#/revisar">Revisar agora</button></div>' : ''}
    </section>
    ${instalarDica()}`;
}
function ehIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function instalado() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
function instalarDica() {
  if (instalado()) return '';
  return `<section class="bloco"><div class="caixa">Para abrir como um app, coloque na tela de início do celular.
    <div><button class="link" data-a="ir" data-h="#/instalar">Ver como instalar</button></div></div></section>`;
}
ACOES.praticarEsc = el => {
  const id = el.dataset.t; const t = TEMA_ID[id];
  abrirFolha(`<div class="pal" style="font-size:24px">Praticar ${esc(t.pt.toLowerCase())}</div>
    <p class="sem">Em qual língua?</p>
    <div class="linha-bt"><button class="bt" data-a="ir" data-h="#/praticar/${id}/fr">Francês</button>
    <button class="bt" data-a="ir" data-h="#/praticar/${id}/en">Inglês</button></div>`);
};

/* ================= LER (lista) ================= */
function telaLer(app) {
  topo({}); abas('ler');
  const f = E.filtro;
  const lista = TEXTOS.filter(t => t.lang === f.lang && (f.cat === 'todos' || t.cat === f.cat));
  const lidosN = TEXTOS.filter(t => t.lang === f.lang && E.lidos[t.id]).length;
  const totalN = TEXTOS.filter(t => t.lang === f.lang).length;
  const linha = t => {
    const l = E.lidos[t.id];
    return `<li><button class="item" data-a="ir" data-h="#/texto/${t.id}">
      <div class="meio"><div class="tt">${esc(tipografia(t.titulo, t.lang))}</div><div class="au">${esc(autorDe(t))}</div><div class="rs">${esc(t.resumo)}</div></div>
      <div class="fim"><span class="nivel">${t.nivel}</span>${l ? `<span class="feito">${I.ok}${l.nota}/${l.total}</span>` : ''}</div>
    </button></li>`;
  };
  const itens = f.cat !== 'todos' ? `<ul class="lista">${lista.map(linha).join('')}</ul>` :
    CATS.slice(1).map(([k, n]) => { const g = lista.filter(t => t.cat === k); return g.length ? `<div class="grupo-t">${n}</div><ul class="lista">${g.map(linha).join('')}</ul>` : ''; }).join('');
  app.innerHTML = `
    <h1 style="margin:10px 0 4px">Ler</h1>
    <p class="sub">${lidosN} de ${totalN} textos em ${LINGUA[f.lang]} lidos. Toque numa palavra para ver a tradução.</p>
    <div class="seg" role="group" aria-label="Língua">
      <button data-a="filtroLang" data-v="fr" aria-pressed="${f.lang === 'fr'}">Francês</button>
      <button data-a="filtroLang" data-v="en" aria-pressed="${f.lang === 'en'}">Inglês</button>
    </div>
    <div class="chips" role="group" aria-label="Tipo de texto">
      ${CATS.filter(([k]) => k === 'todos' || TEXTOS.some(t => t.lang === f.lang && t.cat === k)).map(([k, n]) => `<button class="chip" data-a="filtroCat" data-v="${k}" aria-pressed="${f.cat === k}">${n}</button>`).join('')}
    </div>
    ${itens || '<div class="vazio">Nenhum texto aqui.</div>'}`;
}
ACOES.filtroLang = el => { E.filtro.lang = el.dataset.v; salvar(); telaLer($('#app')); };
ACOES.filtroCat = el => { E.filtro.cat = el.dataset.v; salvar(); const x = window.scrollY; telaLer($('#app')); window.scrollTo(0, x); };

/* ================= TEXTO ================= */
let leitor = null; // { t, frases:[{el,txt}], i, tocando }
function quebraFrases(par) {
  const out = []; const re = /[^.!?…]+(?:[.!?…]+["»”’)\]]*|$)\s*/g; let m;
  while ((m = re.exec(par)) !== null) { if (!m[0]) { re.lastIndex++; continue; } if (m[0].trim()) out.push(m[0]); }
  // junta pedaços muito curtos (ex.: "M." ou "— Oh !") à frase seguinte
  const j = []; for (const s of out) { if (j.length && j[j.length - 1].trim().length < 5) j[j.length - 1] += s; else j.push(s); }
  return j.length ? j : [par];
}
function marcaGlossario(frase, chaves) {
  // devolve HTML com palavras tocáveis; expressões do glossário ficam sublinhadas
  const baixo = frase.toLowerCase(); const marcas = [];
  const letra = c => c && /[\p{L}\p{N}]/u.test(c);
  for (const k of chaves) {
    const kl = k.toLowerCase(); let i = 0;
    while ((i = baixo.indexOf(kl, i)) !== -1) {
      const fim = i + kl.length;
      if (!letra(baixo[i - 1]) && !letra(baixo[fim]) && !marcas.some(m => i < m[1] && fim > m[0])) marcas.push([i, fim, k]);
      i = fim;
    }
  }
  marcas.sort((a, b) => a[0] - b[0]);
  let html = '', pos = 0;
  const palavras = s => s.split(/([\p{L}\p{N}][\p{L}\p{N}'’\-]*)/u).map((x, i) => i % 2 ? `<span class="w">${esc(x)}</span>` : esc(x)).join('');
  for (const [a, b, k] of marcas) { html += palavras(frase.slice(pos, a)) + `<span class="g" data-k="${esc(k)}">${esc(frase.slice(a, b))}</span>`; pos = b; }
  return html + palavras(frase.slice(pos));
}
function telaTexto(id) {
  const t = POR_ID[id]; const app = $('#app');
  if (!t) { ir('#/ler'); return; }
  document.body.classList.add('sem-abas');
  topo({ voltar: true, titulo: LINGUA[t.lang][0].toUpperCase() + LINGUA[t.lang].slice(1) + ', ' + t.nivel });
  const chaves = Object.keys(t.gloss).sort((a, b) => b.length - a.length);
  const pars = tipografia(t.corpo, t.lang).split(/\n\s*\n/);
  let nf = 0;
  const corpo = pars.map(p => {
    if (t.poema) return '<p>' + p.split('\n').map(v => `<span class="verso fr-s" data-i="${nf++}">${marcaGlossario(v.trim(), chaves)}</span>`).join('') + '</p>';
    return '<p>' + quebraFrases(p.replace(/\n/g, ' ')).map(s => `<span class="fr-s" data-i="${nf++}">${marcaGlossario(s, chaves)}</span>`).join('') + '</p>';
  }).join('');
  const lido = E.lidos[t.id];
  app.innerHTML = `
    <div class="cab-texto">
      <h1>${esc(tipografia(t.titulo, t.lang))}</h1>
      <div class="au">${t.fonte === 'proprio' ? esc(t.obra || '') : esc(t.autor) + (t.obra ? `, <i>${esc(t.obra)}</i>` : '')}</div>
      <div class="meta">${selo(t.lang)}<span class="nivel">${t.nivel}</span><span class="nivel">${NOME_CAT[t.cat]}</span>${lido ? `<span class="feito">${I.ok}lido, ${lido.nota}/${lido.total}</span>` : ''}</div>
      <div class="fonte" style="margin-top:8px">${FONTE[t.fonte] || ''}</div>
      <div class="resumo">${esc(t.resumo)}</div>
    </div>
    <div class="player">
      <button class="play" data-a="tocar" aria-label="Ouvir o texto">${I.play}</button>
      <div class="inf"><b id="pl-st">Ouvir o texto</b><span id="pl-vz">${esc(nomeVoz(t.lang))}</span></div>
      <button class="vel" data-a="velocidade" aria-label="Velocidade da voz">${velTxt()}</button>
    </div>
    <article class="corpo ${t.poema ? 'poema' : 'prosa'}" lang="${t.lang}">${corpo}</article>
    <div class="orn">· · ·</div>
    <h2>Palavras do texto</h2>
    <p class="sub" style="margin-top:4px">As sublinhadas no texto. Toque na estrela para revisar depois.</p>
    <ul class="lista glos">${chaves.slice().sort((a, b) => a.localeCompare(b, t.lang)).map(k => glosItem(t, k)).join('')}</ul>
    <div class="linha-bt"><button class="bt claro cheio" data-a="guardarTodas" data-id="${t.id}">Guardar todas para revisar</button></div>
    <div class="orn">· · ·</div>
    <h2>Perguntas sobre o texto</h2>
    <p class="sub" style="margin-top:4px">${t.q.length} perguntas, de marcar e de escrever.</p>
    <div id="quiz"><div class="linha-bt"><button class="bt cheio" data-a="iniciarQuiz" data-id="${t.id}">Começar as perguntas</button></div></div>`;
  leitor = { t, frases: [...app.querySelectorAll('.fr-s')], i: 0, tocando: false };
}
function autorDe(t) { return t.fonte === 'proprio' ? (t.obra || '') : t.autor; }
function chaveCartaoTexto(t, k) { return 't:' + t.lang + ':' + k.toLowerCase(); }
function glosItem(t, k) {
  const ck = chaveCartaoTexto(t, k), on = !!E.cartoes[ck];
  return `<li><div class="p"><b>${esc(k)}</b><span>${esc(t.gloss[k])}</span></div>
    <button class="mini" data-a="ouvir" data-t="${esc(k)}" data-l="${t.lang}" aria-label="Ouvir">${I.som}</button>
    <button class="mini ${on ? 'on' : ''}" data-a="estrela" data-id="${t.id}" data-k="${esc(k)}" aria-label="Guardar para revisar" aria-pressed="${on}">${I.estrela}</button></li>`;
}
function nomeVoz(lang) { const v = vozPara(lang); return v ? 'Voz: ' + v.name.replace(/\s*\(.*\)/, '') : (temVoz ? 'Voz padrão do aparelho' : 'Sem voz neste navegador'); }
function velTxt() { return (Math.round(E.vel * 100) / 100).toString().replace('.', ',') + '×'; }
const VELS = [0.7, 0.8, 0.9, 1, 1.1];
ACOES.velocidade = el => {
  const i = VELS.indexOf(E.vel); E.vel = i < 0 ? 0.9 : VELS[(i + 1) % VELS.length]; salvar(); el.textContent = velTxt();
  if (leitor && leitor.tocando) { pararFala(); lerFrase(); }
};
function marcaLendo() {
  leitor.frases.forEach(f => f.classList.remove('lendo'));
  const f = leitor.frases[leitor.i]; if (!f) return;
  f.classList.add('lendo');
  const r = f.getBoundingClientRect(), topoH = 140;
  if (r.top < topoH || r.bottom > window.innerHeight - 40) window.scrollTo({ top: window.scrollY + r.top - topoH - 20, behavior: 'smooth' });
}
function estadoPlayer() {
  const b = document.querySelector('.play'); const st = $('#pl-st'); if (!b || !leitor) return;
  b.innerHTML = leitor.tocando ? I.pausa : I.play; b.setAttribute('aria-label', leitor.tocando ? 'Pausar' : 'Ouvir o texto');
  st.textContent = leitor.tocando ? 'Lendo…' : (leitor.i > 0 && leitor.i < leitor.frases.length ? 'Pausado, toque para continuar' : 'Ouvir o texto');
}
function lerFrase() {
  if (!leitor) return;
  if (leitor.i >= leitor.frases.length) { leitor.tocando = false; leitor.i = 0; leitor.frases.forEach(f => f.classList.remove('lendo')); estadoPlayer(); registrar(); return; }
  marcaLendo(); const meu = leitor;
  falar(leitor.frases[leitor.i].textContent, leitor.t.lang, ok => {
    if (leitor !== meu || !meu.tocando) return;
    meu.i++; setTimeout(() => { if (leitor === meu && meu.tocando) lerFrase(); }, 180);
  });
}
ACOES.tocar = () => {
  if (!leitor) return;
  if (leitor.tocando) { leitor.tocando = false; pararFala(); estadoPlayer(); return; }
  leitor.tocando = true; estadoPlayer(); lerFrase();
};

/* folha da palavra */
document.addEventListener('click', ev => {
  const w = ev.target.closest('#app .w, #app .g'); if (!w || !leitor) return;
  const t = leitor.t; const frase = w.closest('.fr-s');
  document.querySelectorAll('.w.sel,.g.sel').forEach(x => x.classList.remove('sel')); w.classList.add('sel');
  const k = w.dataset.k; let pal = w.textContent.replace(/[’']$/, '');
  if (!k && t.lang === 'fr' && !achaGloss(t, pal)) pal = pal.replace(/^(jusqu|lorsqu|puisqu|qu|l|d|j|n|s|c|m|t)['’]/i, '');
  const trad = k ? t.gloss[k] : achaGloss(t, pal);
  const reserva = !trad ? procuraDic(t.lang, pal) : '';
  const ck = chaveCartaoTexto(t, k || pal), on = !!E.cartoes[ck];
  abrirFolha(`<div class="pega"></div><div class="pal" lang="${t.lang}">${esc(k || pal)}</div>
    ${trad ? `<div class="trd">${esc(trad)}</div>` : reserva ? `<div class="trd">${esc(reserva)}</div><div class="sem">Tradução mais comum. Confira o sentido na frase.</div>` : `<div class="sem">Esta palavra não está no glossário. Use “Traduzir a frase” para ver o sentido.</div>`}
    ${frase ? `<div class="ctx">“${esc(frase.textContent.trim())}”</div>` : ''}
    ${!trad && !reserva ? `<input class="campo" id="minha-trad" placeholder="Sua tradução (opcional)" autocomplete="off">` : ''}
    <div class="linha-bt">
      <button class="bt claro" data-a="ouvir" data-t="${esc(k || pal)}" data-l="${t.lang}">${I.som} Ouvir</button>
      ${frase ? `<button class="bt claro" data-a="lerDaqui" data-i="${frase.dataset.i}">Ler daqui</button>` : ''}
    </div>
    <div class="linha-bt">
      <button class="bt ${on ? 'claro' : ''}" data-a="guardarPal" data-k="${esc(k || pal)}" data-tr="${esc(trad || reserva || '')}" data-ctx="${esc(frase ? frase.textContent.trim() : '')}" ${on ? 'disabled' : ''}>${on ? 'Já está na revisão' : 'Guardar para revisar'}</button>
      <a class="bt claro" href="https://translate.google.com/?sl=${t.lang}&tl=pt&text=${encodeURIComponent(frase ? frase.textContent.trim() : pal)}&op=translate" target="_blank" rel="noopener">Traduzir a frase</a>
    </div>`);
  falar(k || pal, t.lang);
});
function achaGloss(t, pal) { const p = pal.toLowerCase(); const k = Object.keys(t.gloss).find(x => x.toLowerCase() === p); return k ? t.gloss[k] : ''; }
ACOES.lerDaqui = el => { if (!leitor) return; fecharFolha(); leitor.i = +el.dataset.i; leitor.tocando = true; estadoPlayer(); lerFrase(); };
ACOES.guardarPal = el => {
  const t = leitor.t; const k = el.dataset.k; const inp = $('#minha-trad');
  const tr = el.dataset.tr || (inp && inp.value.trim()) || '';
  addCartao(chaveCartaoTexto(t, k), { f: k, lang: t.lang, pt: tr, ctx: el.dataset.ctx, de: t.titulo });
  aviso('Guardada. Ela aparece na revisão de amanhã.'); fecharFolha(); atualizaEstrelas();
};
ACOES.estrela = el => {
  const t = POR_ID[el.dataset.id]; const k = el.dataset.k; const ck = chaveCartaoTexto(t, k);
  if (E.cartoes[ck]) { delete E.cartoes[ck]; salvar(); aviso('Tirada da revisão.'); }
  else { addCartao(ck, { f: k, lang: t.lang, pt: t.gloss[k], de: t.titulo }); aviso('Guardada para revisar.'); }
  atualizaEstrelas();
};
ACOES.guardarTodas = el => {
  const t = POR_ID[el.dataset.id]; let n = 0;
  for (const k of Object.keys(t.gloss)) { const ck = chaveCartaoTexto(t, k); if (!E.cartoes[ck]) { addCartao(ck, { f: k, lang: t.lang, pt: t.gloss[k], de: t.titulo }, true); n++; } }
  salvar(); atualizaEstrelas(); abas(''); aviso(n ? n + ' palavras guardadas para revisar.' : 'Todas já estavam na revisão.');
};
function atualizaEstrelas() {
  document.querySelectorAll('[data-a="estrela"]').forEach(b => { const t = POR_ID[b.dataset.id]; const on = !!E.cartoes[chaveCartaoTexto(t, b.dataset.k)]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}

/* folha genérica */
function abrirFolha(html) {
  const f = $('#folha'); f.innerHTML = `<div class="painel" role="dialog" aria-modal="true"><button class="ico fechar" data-a="fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${html}</div>`; f.hidden = false;
}
function fecharFolha() { const f = $('#folha'); if (f) { f.hidden = true; f.innerHTML = ''; } document.querySelectorAll('.w.sel,.g.sel').forEach(x => x.classList.remove('sel')); }
$('#folha').addEventListener('click', ev => { if (ev.target.id === 'folha') fecharFolha(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') fecharFolha(); });

/* ================= PERGUNTAS DO TEXTO ================= */
let Q = null;
ACOES.iniciarQuiz = el => {
  const t = POR_ID[el.dataset.id]; if (leitor) { leitor.tocando = false; pararFala(); estadoPlayer(); }
  Q = { t, i: 0, res: [], respondida: false };
  mostraPergunta(); $('#quiz').scrollIntoView({ behavior: 'smooth', block: 'start' });
};
function barraQ() { return `<div class="progresso-q">${Q.t.q.map((_, i) => `<i class="${Q.res[i] === true ? 'ok' : Q.res[i] === false ? 'no' : i === Q.i ? 'at' : ''}"></i>`).join('')}</div>`; }
function mostraPergunta() {
  const q = Q.t.q[Q.i]; const box = $('#quiz'); Q.respondida = false; const lang = Q.t.lang;
  if (q.t === 'm') {
    const ordem = embaralha(q.o.map((o, i) => i));
    box.innerHTML = `<div class="quiz">${barraQ()}<div class="perg" lang="${lang}">${esc(tipografia(q.p, lang))}</div>
      <div class="opcoes">${ordem.map(i => `<button class="op" data-a="respM" data-i="${i}" lang="${lang}">${esc(tipografia(q.o[i], lang))}</button>`).join('')}</div><div id="ret"></div></div>`;
  } else {
    box.innerHTML = `<div class="quiz">${barraQ()}<div class="perg" lang="${lang}">${esc(tipografia(q.p, lang))}</div>
      <form data-form="respE" autocomplete="off"><input class="campo" id="resp" lang="${lang}" placeholder="Escreva aqui" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
      <div class="linha-bt"><button class="bt" type="submit">Conferir</button><button class="bt claro" type="button" data-a="dicaE">Ver dica</button></div></form><div id="ret"></div></div>`;
  }
}
ACOES.respM = el => {
  if (Q.respondida) return; Q.respondida = true;
  const q = Q.t.q[Q.i]; const i = +el.dataset.i; const certo = i === q.c;
  document.querySelectorAll('.op').forEach(b => { b.disabled = true; const bi = +b.dataset.i; if (bi === q.c) b.classList.add('certa'); else if (b === el) b.classList.add('errada'); else b.classList.add('apagada'); });
  Q.res[Q.i] = certo;
  retorno(certo, certo ? 'Isso mesmo.' : 'A resposta certa está marcada em verde.', q.e);
};
ACOES.dicaE = () => { const q = Q.t.q[Q.i]; aviso(q.d || 'Releia o texto, a resposta está lá.'); };
document.addEventListener('submit', ev => {
  const f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault();
  ({ respE: respE, respV: respV })[f.dataset.form]();
});
function respE() {
  if (Q.respondida) return; const inp = $('#resp'); const v = inp.value; if (!v.trim()) { inp.focus(); return; }
  Q.respondida = true; inp.blur(); inp.disabled = true;
  document.querySelectorAll('#quiz form button').forEach(b => b.disabled = true);
  const q = Q.t.q[Q.i]; const r = confere(v, q.r);
  Q.res[Q.i] = r !== 'no';
  retorno(r !== 'no', r === 'ok' ? 'Isso mesmo.' : r === 'quase' ? `Quase perfeito. O certo é <b>${esc(q.r[0])}</b>.` : `A resposta esperada era <b>${esc(q.r[0])}</b>.`, q.e);
}
function retorno(ok, msg, extra) {
  const ult = Q.i === Q.t.q.length - 1;
  $('#ret').innerHTML = `<div class="retorno ${ok ? 'ok' : 'no'}">${msg}${extra ? `<div style="margin-top:6px">${esc(extra)}</div>` : ''}</div>
    <div class="linha-bt"><button class="bt cheio" data-a="proxQ">${ult ? 'Ver resultado' : 'Próxima pergunta'}</button></div>`;
  $('#ret').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
ACOES.proxQ = () => {
  if (!Q) return;
  if (Q.i < Q.t.q.length - 1) { Q.i++; mostraPergunta(); $('#quiz').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const nota = Q.res.filter(Boolean).length, total = Q.t.q.length;
  const ant = E.lidos[Q.t.id]; if (!ant || nota >= ant.nota) E.lidos[Q.t.id] = { nota, total, data: hoje() };
  registrar();
  const prox = proximoTexto(Q.t);
  $('#quiz').innerHTML = `<div class="fim-quiz"><div class="placar">${nota}<small>/${total}</small></div>
    <p style="margin-top:10px">${nota === total ? 'Todas certas. Très bien!' : nota >= total - 1 ? 'Muito bem, quase todas.' : 'Bom treino. Vale reler o texto com calma.'}</p></div>
    <div class="linha-bt"><button class="bt claro" data-a="iniciarQuiz" data-id="${Q.t.id}">Refazer</button>
    ${prox ? `<button class="bt" data-a="ir" data-h="#/texto/${prox.id}">Próximo texto</button>` : ''}</div>
    <div class="linha-bt"><button class="bt claro cheio" data-a="ir" data-h="#/ler">Voltar para a lista</button></div>`;
};
function proximoTexto(t) {
  const l = TEXTOS.filter(x => x.lang === t.lang); const i = l.indexOf(t);
  for (let k = 1; k < l.length; k++) { const c = l[(i + k) % l.length]; if (!E.lidos[c.id]) return c; }
  return null;
}

/* ================= PALAVRAS (ambientes) ================= */
function telaPalavras(app) {
  topo({}); abas('pal');
  const hj = temaDoDia(); const ordem = [hj, ...TEMAS.filter(t => t !== hj)];
  app.innerHTML = `<h1 style="margin:10px 0 4px">Palavras</h1>
    <p class="sub">Um ambiente novo a cada dia. Você pode abrir qualquer um quando quiser.</p>
    <div class="grupo-t">Hoje</div>
    <ul class="lista">${linhaTema(hj, true)}</ul>
    <div class="grupo-t">Todos os ambientes</div>
    <ul class="lista">${ordem.slice(1).map(t => linhaTema(t)).join('')}</ul>`;
}
function linhaTema(t) {
  const v = E.temas[t.id];
  return `<li><button class="item" data-a="ir" data-h="#/tema/${t.id}"><div class="meio"><div class="tt">${esc(t.pt)}</div>
    <div class="au">${esc(t.fr)} / ${esc(t.en)}</div></div>
    <div class="fim">${v ? `<span class="feito">${I.ok}${v.fr ? 'Fr' : ''}${v.fr && v.en ? ' e ' : ''}${v.en ? 'En' : ''}</span>` : `<span class="nivel">${t.pal.length}</span>`}</div></button></li>`;
}
function telaTema(id) {
  const t = TEMA_ID[id]; const app = $('#app'); if (!t) { ir('#/palavras'); return; }
  topo({ voltar: true, titulo: t.pt }); abas('pal');
  const ver = E.verTema || 'ambos';
  const lin = (l, txt, cls) => `<div class="lin ${cls || ''}">${selo(l)}<span class="tx" lang="${l}">${esc(tipografia(txt, l))}</span><button class="mini" data-a="ouvir" data-t="${esc(txt.replace(/\s*\((m|f|m\.\/f)\.\)/g, ''))}" data-l="${l}" aria-label="Ouvir">${I.som}</button></div>`;
  const bloco = it => `<div class="palavra">${'<span class="pt">' + esc(it.pt) + '</span>'}${ver !== 'en' ? lin('fr', it.fr) : ''}${ver !== 'fr' ? lin('en', it.en) : ''}</div>`;
  app.innerHTML = `
    <div class="cab-texto"><h1>${esc(t.pt)}</h1><div class="au">${esc(t.fr)} / ${esc(t.en)}</div></div>
    <div class="seg" role="group" aria-label="Mostrar">
      <button data-a="verTema" data-v="fr" aria-pressed="${ver === 'fr'}">Francês</button>
      <button data-a="verTema" data-v="ambos" aria-pressed="${ver === 'ambos'}">Os dois</button>
      <button data-a="verTema" data-v="en" aria-pressed="${ver === 'en'}">Inglês</button>
    </div>
    <div class="linha-bt" style="margin-top:4px">
      <button class="bt" data-a="ir" data-h="#/praticar/${t.id}/fr">Praticar francês</button>
      <button class="bt" data-a="ir" data-h="#/praticar/${t.id}/en">Praticar inglês</button>
    </div>
    <h2 style="margin-top:24px">Palavras</h2>
    ${t.pal.map(bloco).join('')}
    <h2 style="margin-top:28px">Frases do dia a dia</h2>
    <div class="frase">${t.fra.map(bloco).join('')}</div>
    <p class="sub" style="margin-top:18px">No francês, (m.) e (f.) mostram se a palavra é masculina ou feminina quando o artigo é l'.</p>`;
}
ACOES.verTema = el => { E.verTema = el.dataset.v; salvar(); const y = window.scrollY; telaTema(location.hash.split('/')[2]); window.scrollTo(0, y); };

/* ================= PRATICAR ================= */
let P = null;
function semGenero(s) { return s.replace(/\s*\((m|f|m\.\/f)\.\)/g, '').trim(); }
function telaPraticar(id, lang) {
  const t = TEMA_ID[id]; const app = $('#app'); if (!t || !LINGUA[lang]) { ir('#/palavras'); return; }
  document.body.classList.add('sem-abas');
  topo({ voltar: true, titulo: t.pt + ' em ' + LINGUA[lang] });
  const pal = t.pal, fra = t.fra;
  const qs = [];
  const tipos = ['ver', 'pt', 'ouvir', 'escrever', 'ver', 'pt', 'ouvir', 'escrever', 'pt', 'ver'];
  const escolhidas = embaralha(pal).slice(0, tipos.length);
  escolhidas.forEach((w, k) => {
    let tipo = tipos[k]; if (tipo === 'ouvir' && !temVoz) tipo = 'ver';
    if (tipo === 'ver') qs.push({ tipo, w, alvo: w.pt, op: embaralha([w.pt, ...sorteia(pal, 3, w).map(x => x.pt)]) });
    else if (tipo === 'pt' || tipo === 'ouvir') qs.push({ tipo, w, alvo: w[lang], op: embaralha([w[lang], ...sorteia(pal, 3, w).map(x => x[lang])]) });
    else qs.push({ tipo, w });
  });
  embaralha(fra).slice(0, 2).forEach(f => qs.push({ tipo: 'frase', w: f, alvo: f[lang], op: embaralha([f[lang], ...sorteia(fra, 2, f).map(x => x[lang])]) }));
  P = { t, lang, qs, i: 0, ok: 0, errou: [], respondida: false };
  app.innerHTML = '<div id="pq"></div>';
  mostraP();
}
function mostraP() {
  const q = P.qs[P.i], lang = P.lang; const box = $('#pq'); P.respondida = false;
  const barra = `<div class="progresso-q">${P.qs.map((_, i) => `<i class="${i < P.i ? (P.errou.includes(i) ? 'no' : 'ok') : i === P.i ? 'at' : ''}"></i>`).join('')}</div>`;
  const ops = (lista, l) => `<div class="opcoes">${lista.map((o, i) => `<button class="op" data-a="respP" data-i="${i}" ${l ? `lang="${l}"` : ''}>${esc(l ? tipografia(semGenero(o), l) : o)}</button>`).join('')}</div>`;
  let h = barra;
  if (q.tipo === 'ver') h += `<div class="dica-sub">O que quer dizer?</div><div class="perg grande" lang="${lang}">${esc(tipografia(semGenero(q.w[lang]), lang))}</div>
      <div style="text-align:center;margin-bottom:16px"><button class="mini" data-a="ouvir" data-t="${esc(semGenero(q.w[lang]))}" data-l="${lang}" aria-label="Ouvir" style="display:inline-grid">${I.som}</button></div>${ops(q.op)}`;
  else if (q.tipo === 'pt') h += `<div class="dica-sub">Como se diz em ${LINGUA[lang]}?</div><div class="perg grande">${esc(q.w.pt)}</div>${ops(q.op, lang)}`;
  else if (q.tipo === 'ouvir') h += `<div class="dica-sub">Ouça e escolha a palavra</div>
      <div style="text-align:center;margin:10px 0 22px"><button class="play" style="width:72px;height:72px;display:inline-grid" data-a="ouvirP" aria-label="Ouvir de novo">${I.som}</button></div>${ops(q.op, lang)}`;
  else if (q.tipo === 'frase') h += `<div class="dica-sub">Qual é a tradução desta frase?</div><div class="perg" style="text-align:center">${esc(q.w.pt)}</div>${ops(q.op, lang)}`;
  else h += `<div class="dica-sub">Escreva em ${LINGUA[lang]} (o artigo e os acentos podem ficar de fora)</div><div class="perg grande">${esc(q.w.pt)}</div>
      <form data-form="respV" autocomplete="off"><input class="campo" id="respv" lang="${lang}" placeholder="Escreva aqui" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
      <div class="linha-bt"><button class="bt" type="submit">Conferir</button><button class="bt claro" type="button" data-a="naoSei">Não sei</button></div></form>`;
  box.innerHTML = h + '<div id="retp"></div>';
  // fala direto, ainda dentro do toque, porque o Safari do iPhone só deixa falar a partir de um toque
  if (q.tipo === 'ouvir') falar(semGenero(q.alvo), lang);
}
ACOES.ouvirP = () => { const q = P.qs[P.i]; falar(semGenero(q.alvo), P.lang); };
ACOES.respP = el => {
  if (P.respondida) return; P.respondida = true;
  const q = P.qs[P.i]; const esc_ = q.op[+el.dataset.i]; const certo = esc_ === q.alvo;
  document.querySelectorAll('#pq .op').forEach(b => { b.disabled = true; const o = q.op[+b.dataset.i]; if (o === q.alvo) b.classList.add('certa'); else if (b === el) b.classList.add('errada'); else b.classList.add('apagada'); });
  fimP(certo);
};
ACOES.naoSei = () => { if (P.respondida) return; P.respondida = true; $('#respv').disabled = true; document.querySelectorAll('#pq form button').forEach(b => b.disabled = true); fimP(false, 'no'); };
function respV() {
  if (P.respondida) return; const inp = $('#respv'); if (!inp.value.trim()) { inp.focus(); return; }
  P.respondida = true; inp.blur(); inp.disabled = true; document.querySelectorAll('#pq form button').forEach(b => b.disabled = true);
  const q = P.qs[P.i]; const r = confere(inp.value, [q.w[P.lang]]); fimP(r !== 'no', r);
}
function fimP(certo, r) {
  const q = P.qs[P.i], lang = P.lang;
  if (certo) P.ok++; else P.errou.push(P.i);
  const alvo = semGenero(q.w[lang]);
  const ult = P.i === P.qs.length - 1;
  let msg = certo ? (r === 'quase' ? `Quase perfeito. Escreve-se <b>${esc(alvo)}</b>.` : 'Isso mesmo.') : `Resposta: <b lang="${lang}">${esc(alvo)}</b> = ${esc(q.w.pt)}`;
  $('#retp').innerHTML = `<div class="retorno ${certo ? 'ok' : 'no'}">${msg}</div>
    <div class="linha-bt"><button class="bt claro" data-a="ouvir" data-t="${esc(alvo)}" data-l="${lang}">${I.som} Ouvir</button><button class="bt" data-a="proxP">${ult ? 'Ver resultado' : 'Próxima'}</button></div>`;
  falar(alvo, lang);
}
ACOES.proxP = () => {
  if (!P) return;
  if (P.i < P.qs.length - 1) { P.i++; mostraP(); window.scrollTo(0, 0); return; }
  // terminou: as palavras do ambiente entram na revisão
  const t = P.t, lang = P.lang; let novas = 0;
  t.pal.forEach((w, k) => { const ck = `v:${t.id}:${k}:${lang}`; if (!E.cartoes[ck]) { addCartao(ck, { f: w[lang], lang, pt: w.pt, out: w[lang === 'fr' ? 'en' : 'fr'], de: t.pt }, true); novas++; } });
  E.temas[t.id] = Object.assign({}, E.temas[t.id], { [lang]: hoje() }); registrar();
  const total = P.qs.length;
  $('#pq').innerHTML = `<div class="fim-quiz"><div class="placar">${P.ok}<small>/${total}</small></div>
    <p style="margin-top:10px">${P.ok === total ? 'Perfeito!' : P.ok >= total - 2 ? 'Muito bem!' : 'Bom treino. Repetir ajuda a fixar.'}</p>
    ${novas ? `<p class="sub">${novas} palavras de ${esc(t.pt.toLowerCase())} entraram na sua revisão. Elas voltam amanhã.</p>` : ''}</div>
    <div class="linha-bt"><button class="bt claro" data-a="ir" data-h="#/praticar/${t.id}/${lang}">Praticar de novo</button>
    <button class="bt" data-a="ir" data-h="#/praticar/${t.id}/${lang === 'fr' ? 'en' : 'fr'}">Agora em ${lang === 'fr' ? 'inglês' : 'francês'}</button></div>
    <div class="linha-bt"><button class="bt claro cheio" data-a="ir" data-h="#/">Voltar para o início</button></div>`;
};

/* ================= REVISÃO (repetição espaçada) ================= */
const INTERVALO = [0, 1, 2, 4, 8, 16, 35, 70];
function addCartao(k, d, semSalvar) { E.cartoes[k] = Object.assign({ cx: 1, prox: somaDias(hoje(), 1), criado: hoje() }, d); if (!semSalvar) salvar(); }
function devidos() { const h = hoje(); return Object.entries(E.cartoes).filter(([, c]) => c.prox <= h); }
let R = null;
function telaRevisar(app) {
  topo({}); abas('rev');
  const dev = embaralha(devidos());
  const total = Object.keys(E.cartoes).length;
  if (!dev.length) {
    app.innerHTML = `<h1 style="margin:10px 0 4px">Revisar</h1>
      <div class="vazio"><h2>Tudo em dia</h2>
      <p>${total ? `Você tem ${total} ${total === 1 ? 'palavra guardada. Ela volta' : 'palavras guardadas. Elas voltam'} aqui no dia certo para não ${total === 1 ? 'ser esquecida' : 'serem esquecidas'}.` : 'Pratique um ambiente ou guarde palavras dos textos, e elas aparecem aqui a partir do dia seguinte.'}</p></div>
      ${total ? `<div class="linha-bt"><button class="bt claro cheio" data-a="revisarExtra">Revisar ${total >= 10 ? '10 palavras' : total === 1 ? 'a palavra' : 'as ' + total + ' palavras'} mesmo assim</button></div>` : `<div class="linha-bt"><button class="bt cheio" data-a="ir" data-h="#/tema/${temaDoDia().id}">Ver as palavras de hoje</button></div>`}`;
    return;
  }
  R = { fila: dev.map(([k]) => k), i: 0, ok: 0, extra: false };
  mostraR();
}
ACOES.revisarExtra = () => { R = { fila: embaralha(Object.keys(E.cartoes)).slice(0, 10), i: 0, ok: 0, extra: true }; mostraR(); };
function mostraR() {
  const app = $('#app'); const k = R.fila[R.i];
  if (!k) {
    registrar(); abas('rev');
    app.innerHTML = `<h1 style="margin:10px 0 4px">Revisar</h1><div class="fim-quiz"><div class="placar">${R.ok}<small>/${R.fila.length}</small></div>
      <p style="margin-top:10px">Revisão feita. As que você lembrou voltam daqui a alguns dias; as outras, amanhã.</p></div>
      <div class="linha-bt"><button class="bt cheio" data-a="ir" data-h="#/">Voltar para o início</button></div>`;
    return;
  }
  const c = E.cartoes[k];
  app.innerHTML = `<h1 style="margin:10px 0 4px">Revisar</h1>
    <div class="conta">${R.i + 1} de ${R.fila.length}</div>
    <div class="cartao-rev" id="crev">${selo(c.lang)}
      <div class="frente" lang="${c.lang}">${esc(tipografia(semGenero(c.f), c.lang))}</div>
      <button class="mini" data-a="ouvir" data-t="${esc(semGenero(c.f))}" data-l="${c.lang}" aria-label="Ouvir">${I.som}</button>
      ${c.ctx ? `<div class="ctx" lang="${c.lang}">“${esc(c.ctx.length > 140 ? c.ctx.slice(0, 140) + '…' : c.ctx)}”</div>` : ''}
      <div id="verso"></div>
    </div>
    <div class="linha-bt" id="rbts"><button class="bt cheio" data-a="virar">Mostrar a tradução</button></div>`;
  falar(semGenero(c.f), c.lang);
}
ACOES.virar = () => {
  const c = E.cartoes[R.fila[R.i]]; const pt = c.pt || procuraDic(c.lang, c.f);
  $('#verso').innerHTML = `<div class="verso-c"><div class="pt">${pt ? esc(pt) : '<span class="sub">Sem tradução guardada</span>'}</div>
    ${c.out ? `<div class="out">${c.lang === 'fr' ? 'Em inglês' : 'Em francês'}: ${esc(semGenero(c.out))}</div>` : ''}${c.de ? `<div class="out">De: ${esc(c.de)}</div>` : ''}</div>`;
  $('#rbts').innerHTML = `<button class="bt claro" data-a="notaR" data-v="0">Não lembrei</button><button class="bt" data-a="notaR" data-v="1">Lembrei</button>`;
};
ACOES.notaR = el => {
  const k = R.fila[R.i]; const c = E.cartoes[k]; const lembrou = el.dataset.v === '1';
  document.querySelectorAll('#rbts button').forEach(b => b.disabled = true);
  if (!R.extra || !lembrou) {
    if (lembrou) { c.cx = Math.min(c.cx + 1, INTERVALO.length - 1); c.prox = somaDias(hoje(), INTERVALO[c.cx]); R.ok++; }
    else { c.cx = 1; c.prox = somaDias(hoje(), 1); }
  } else R.ok++;
  salvar(); R.i++; mostraR(); abas('rev');
};

/* ================= PROGRESSO ================= */
function telaProgresso(app) {
  document.body.classList.add('sem-abas');
  topo({ voltar: true, titulo: 'Seu progresso' });
  const cs = Object.values(E.cartoes);
  const lidos = l => TEXTOS.filter(t => t.lang === l && E.lidos[t.id]).length;
  const firmes = cs.filter(c => c.cx >= 4).length;
  const agora = new Date(); const ano = agora.getFullYear(), m = agora.getMonth();
  const primeiro = new Date(ano, m, 1).getDay(); const ndias = new Date(ano, m + 1, 0).getDate();
  let cal = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => `<span class="ds">${d}</span>`).join('');
  for (let i = 0; i < primeiro; i++) cal += '<span></span>';
  for (let d = 1; d <= ndias; d++) { const s = dstr(new Date(ano, m, d)); cal += `<span class="${E.dias[s] ? 'on' : ''} ${s === hoje() ? 'hj' : ''}">${d}</span>`; }
  const nomeMes = agora.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  app.innerHTML = `
    <div class="numeros">
      <div><b>${serie()}</b><span>dias seguidos</span></div>
      <div><b>${Object.keys(E.dias).length}</b><span>dias de estudo no total</span></div>
      <div><b>${lidos('fr')}</b><span>textos em francês</span></div>
      <div><b>${lidos('en')}</b><span>textos em inglês</span></div>
      <div><b>${cs.length}</b><span>palavras na revisão</span></div>
      <div><b>${firmes}</b><span>palavras bem fixadas</span></div>
    </div>
    <h2 style="margin-top:26px">${nomeMes[0].toUpperCase() + nomeMes.slice(1)}</h2>
    <div class="mes">${cal}</div>
    <p class="sub" style="margin-top:14px">Uma palavra conta como bem fixada depois de você lembrar dela em quatro revisões seguidas.</p>
    <h2 style="margin-top:26px">Ambientes praticados</h2>
    <p>${Object.keys(E.temas).length} de ${TEMAS.length}</p>`;
}

/* ================= AJUSTES ================= */
function opcoesVoz(lang) {
  const lista = vozesDe(lang).slice().sort((a, b) => pontoVoz(b, lang) - pontoVoz(a, lang));
  if (!lista.length) return '<option value="">Nenhuma voz encontrada</option>';
  const atual = vozPara(lang);
  return lista.map(v => `<option value="${esc(v.voiceURI || v.name)}" ${atual && (v.voiceURI || v.name) === (atual.voiceURI || atual.name) ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('');
}
function telaAjustes(app) {
  document.body.classList.add('sem-abas');
  topo({ voltar: true, titulo: 'Ajustes' }); carregaVozes();
  app.innerHTML = `
    <div class="ajuste"><label for="nome">Seu nome</label><input class="campo" id="nome" value="${esc(E.nome)}" placeholder="Para o bom-dia da tela inicial" autocomplete="off"></div>
    <div class="ajuste"><label for="vfr">Voz em francês</label><div class="lado"><select id="vfr" data-l="fr">${opcoesVoz('fr')}</select>
      <button class="mini" data-a="testarVoz" data-l="fr" aria-label="Testar voz em francês">${I.som}</button></div></div>
    <div class="ajuste"><label for="ven">Voz em inglês</label><div class="lado"><select id="ven" data-l="en">${opcoesVoz('en')}</select>
      <button class="mini" data-a="testarVoz" data-l="en" aria-label="Testar voz em inglês">${I.som}</button></div></div>
    <div class="ajuste"><label for="velr">Velocidade da voz: <span id="velv">${velTxt()}</span></label>
      <input type="range" id="velr" min="0.6" max="1.2" step="0.05" value="${E.vel}"></div>
    <h2 style="margin-top:26px">Vozes mais naturais no iPhone</h2>
    <div class="caixa">O iPhone tem vozes melhores que ficam guardadas para baixar. Baixe uma em francês e uma em inglês e depois escolha aqui em cima.
      <ol class="passos"><li>Abra <b>Ajustes</b> do iPhone.</li><li>Toque em <b>Acessibilidade</b>, depois <b>Conteúdo Falado</b>, depois <b>Vozes</b>.</li>
      <li>Escolha <b>Francês</b> e baixe uma voz marcada como <b>Aprimorada</b> ou <b>Premium</b> (por exemplo Amélie ou Thomas). Faça o mesmo em <b>Inglês</b>.</li>
      <li>Feche e abra o app de novo para a voz nova aparecer.</li></ol>
      No Android, as vozes ficam em Configurações, Acessibilidade, Conversão de texto em voz.</div>
    <h2 style="margin-top:26px">Instalar</h2>
    <div class="linha-bt"><button class="bt claro cheio" data-a="ir" data-h="#/instalar">Como colocar na tela de início</button></div>
    <h2 style="margin-top:26px">Sobre os textos</h2>
    <div class="caixa">Os textos marcados como originais e os recontados vêm de obras em domínio público (La Fontaine, Perrault, Hugo, Baudelaire, Verne, Daudet, Maupassant, Austen, Dickens, Wilde, Carroll, Potter, Baum, Twain, Poe, Frost, Dickinson, Wordsworth, Shakespeare e outros). Os textos de descobertas, mistérios reais e curiosidades foram escritos para o app. O Pequeno Príncipe aparece só como um resumo, porque o livro ainda tem direitos autorais em vários países.</div>
    <h2 style="margin-top:26px">Recomeçar</h2>
    <p class="sub">Apaga leituras, revisões e dias de estudo deste aparelho.</p>
    <div class="linha-bt"><button class="bt claro cheio" data-a="apagar">Apagar meu progresso</button></div>`;
  $('#nome').addEventListener('input', e => { E.nome = e.target.value.trim().slice(0, 30); salvar(); });
  ['vfr', 'ven'].forEach(id => $('#' + id).addEventListener('change', e => { E.vozes[e.target.dataset.l] = e.target.value; salvar(); falar(e.target.dataset.l === 'fr' ? 'Bonjour, comment allez-vous ?' : 'Hello, how are you today?', e.target.dataset.l); }));
  $('#velr').addEventListener('input', e => { E.vel = +e.target.value; $('#velv').textContent = velTxt(); salvar(); });
  // as vozes do iPhone às vezes chegam depois
  if (temVoz && !VOZES.length) setTimeout(() => { if (location.hash === '#/ajustes') telaAjustes($('#app')); }, 1200);
}
ACOES.testarVoz = el => falar(el.dataset.l === 'fr' ? 'Demain, dès l\'aube, à l\'heure où blanchit la campagne, je partirai.' : 'Once upon a time there were four little rabbits.', el.dataset.l);
ACOES.apagar = el => {
  if (el.dataset.c !== '1') { el.dataset.c = '1'; el.textContent = 'Toque de novo para confirmar'; setTimeout(() => { el.dataset.c = ''; el.textContent = 'Apagar meu progresso'; }, 4000); return; }
  const nome = E.nome, vozes = E.vozes, vel = E.vel; E = Object.assign(JSON.parse(JSON.stringify(PADRAO)), { nome, vozes, vel }); salvar(); aviso('Progresso apagado.'); ir('#/');
};

/* ================= INSTALAR ================= */
function telaInstalar(app) {
  document.body.classList.add('sem-abas');
  topo({ voltar: true, titulo: 'Instalar' });
  app.innerHTML = `
    <h1 style="margin:10px 0 12px">Colocar na tela de início</h1>
    ${instalado() ? '<div class="caixa">O app já está aberto pela tela de início. Tudo certo.</div>' : ''}
    <h2>No iPhone (Safari)</h2>
    <ol class="passos">
      <li>Abra este endereço no <b>Safari</b>.</li>
      <li>Toque no botão <b>Compartilhar</b> (o quadrado com a seta para cima), na barra de baixo.</li>
      <li>Role a lista e toque em <b>Adicionar à Tela de Início</b>.</li>
      <li>Toque em <b>Adicionar</b>. O ícone com o “&amp;” aparece junto dos outros apps.</li>
    </ol>
    <h2 style="margin-top:22px">No Android (Chrome)</h2>
    <ol class="passos">
      <li>Abra este endereço no <b>Chrome</b>.</li>
      <li>Toque nos <b>três pontinhos</b> no canto de cima.</li>
      <li>Toque em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.</li>
    </ol>
    <div class="caixa">O progresso fica guardado no próprio celular. Cada aparelho tem o seu, então o do Alberto e o da Marjory não se misturam.</div>`;
}

/* ================= início ================= */
render();
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
