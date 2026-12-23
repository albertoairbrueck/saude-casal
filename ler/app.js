'use strict';
// ===== utilidades
const $ = s => document.querySelector(s);
function el(tag, at = {}, ...filhos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(at)) {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'html') n.innerHTML = v;
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  for (const f of filhos.flat()) if (f != null) n.append(f.nodeType ? f : document.createTextNode(f));
  return n;
}
const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sortear = (a, n, fora = []) => embaralhar(a.filter(x => !fora.includes(x))).slice(0, n);
const espera = ms => new Promise(r => setTimeout(r, ms));
const minusc = t => t.toLocaleLowerCase('pt-BR');
const falaPal = p => (PAL[p] && PAL[p].f) || minusc(p);
const falaSil = t => { const m = minusc(t); return m.length === 1 ? (SOM_SOZINHO[m] || m) : m; };

// ===== dados guardados no celular
const CHAVE = 'ler-escrever-v1';
const PADRAO = { feitas: {}, nome: '', vel: 0.85, dias: [] };
let est = (() => { try { return Object.assign({}, PADRAO, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { return Object.assign({}, PADRAO); } })();
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch (e) {} };

// ===== voz (português do Brasil)
const Voz = {
  ok: 'speechSynthesis' in window, voz: null, vez: 0,
  // vozes em português que o celular oferece: Brasil primeiro, as de internet (mais naturais) antes
  lista() {
    if (!this.ok) return [];
    const nota = v => (/pt[-_]BR/i.test(v.lang) ? 0 : 2) + (v.localService === false || /network|online|natural|neural/i.test(v.name) ? 0 : 1);
    return speechSynthesis.getVoices().filter(v => /^pt/i.test(v.lang)).sort((a, b) => nota(a) - nota(b) || a.name.localeCompare(b.name));
  },
  escolher() {
    if (!this.ok) return;
    const vs = this.lista();
    this.voz = vs.find(v => v.voiceURI === est.voz) || vs[0] || null;
    this.reserva = vs.find(v => v.localService !== false) || null;
  },
  parar() { this.vez++; if (this.ok) speechSynthesis.cancel(); },
  // devolve true se terminou de falar sem ser interrompida
  falar(texto, rate = 1) {
    return new Promise(res => {
      const vez = this.vez;
      if (!this.ok || !texto) return setTimeout(() => res(vez === this.vez), 400);
      // letra com acento sozinha vira o som dela (senão a voz diz "i acento agudo")
      texto = texto.replace(/(^|[\s:,.;!?])([áéíóúâêôãõ])(?=$|[\s:,.;!?])/gi, (m, a, c) => a + SOM_SOZINHO[c.toLowerCase()]);
      const u = new SpeechSynthesisUtterance(texto);
      u.lang = 'pt-BR'; if (this.voz) u.voice = this.voz;
      u.rate = rate * est.vel; u.pitch = 1;
      let fim = false;
      const acabou = () => { if (fim) return; fim = true; clearTimeout(t); res(vez === this.vez); };
      u.onend = acabou;
      u.onerror = e => {
        // voz de internet sem conexão: fala de novo com uma voz do próprio celular
        if (!fim && vez === this.vez && this.reserva && u.voice && u.voice !== this.reserva && e.error !== 'interrupted' && e.error !== 'canceled') {
          fim = true; clearTimeout(t); const voz = this.voz; this.voz = this.reserva;
          this.falar(texto, rate).then(r => { this.voz = voz; res(r); });
        } else acabou();
      };
      const t = setTimeout(acabou, 1800 + texto.length * 130 / est.vel);
      try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) { acabou(); }
    });
  },
  async varias(lista) { for (const x of lista) { if (!(await this.falar(x))) return false; } return true; }
};
if (Voz.ok) { Voz.escolher(); speechSynthesis.onvoiceschanged = () => Voz.escolher(); }

// ===== sons de acerto e erro
const Som = {
  ctx: null,
  tocar(notas) {
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx; if (c.state === 'suspended') c.resume();
      let t = c.currentTime + 0.02;
      for (const [f, d] of notas) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.05); t += d * 0.85;
      }
    } catch (e) {}
  },
  certo() { this.tocar([[660, 0.14], [990, 0.3]]); },
  erro() { this.tocar([[330, 0.16], [262, 0.3]]); },
  fim() { this.tocar([[523, 0.15], [659, 0.15], [784, 0.15], [1047, 0.5]]); }
};

const ELOGIOS = ['Muito bem!', 'Isso mesmo!', 'Parabéns!', 'Que beleza!', 'Acertou!', 'Ótimo!', 'Muito bom!'];
const TENTE = ['Quase! Tente de novo.', 'Não foi dessa vez. Tente outra.', 'Vamos tentar de novo.'];
const elogio = () => { const e = ELOGIOS[Math.floor(Math.random() * ELOGIOS.length)]; return est.nome && Math.random() < 0.35 ? e.replace('!', `, ${est.nome}!`) : e; };

// ===== montagem das lições
const ORDEM = UNIDADES.map(u => u.id);
function palavrasAte(u) { // palavras com figura das unidades até esta, para servir de opção errada
  const out = new Set();
  for (const x of UNIDADES.slice(0, ORDEM.indexOf(u.id) + 1)) {
    if (x.tipo === 'vogais') VOGAIS.forEach(v => v.p.forEach(p => out.add(p)));
    (x.pal || []).forEach(p => out.add(p));
  }
  return [...out].filter(p => PAL[p]);
}
function outrasFiguras(alvo, base, n = 2) {
  const fig = PAL[alvo].e;
  let lista = [...new Set(base)].filter(p => p !== alvo && PAL[p].e !== fig);
  if (lista.length < n) lista = Object.keys(PAL).filter(p => p !== alvo && PAL[p].e !== fig);
  return sortear(lista, n);
}
function silabasVizinhas(u) { // sílabas de outras famílias, para comparar sons
  const out = [];
  for (const x of UNIDADES.slice(0, ORDEM.indexOf(u.id) + 1)) if (x.sil) out.push(...x.sil);
  return out;
}

const LICOES = { // nome e ícone de cada uma das 3 lições de uma unidade
  vogais: [['Ouvir', '👂'], ['Figuras', '🖼️'], ['Escrever', '✍️']],
  familia: [['Sílabas', '👂'], ['Palavras', '📖'], ['Escrever', '✍️']],
  palavras: [['Palavras', '👂'], ['Ler', '📖'], ['Escrever', '✍️']],
  minusculas: [['Letras', '🔤'], ['Ler', '📖'], ['Mais', '📖']],
  frases: [['Ler', '📖'], ['Ler mais', '📖'], ['É verdade?', '✅']],
  simnao: [['Parte 1', '✅'], ['Parte 2', '✅'], ['Parte 3', '✅']],
  avisos: [['Conhecer', '👂'], ['Figuras', '🖼️'], ['Ler', '📖']]
};

function montarLicao(u, n) {
  const ex = [];
  const base = palavrasAte(u);
  if (u.tipo === 'vogais') {
    if (n === 1) {
      VOGAIS.forEach(v => ex.push({ tipo: 'apVogal', l: v.l, p: v.p[0] }));
      embaralhar(VOGAIS).forEach(v => ex.push({ tipo: 'ouvir', alvo: v.l, fala: SOM_VOGAL[v.l], ops: [v.l, ...sortear(VOGAIS.map(x => x.l), 2, [v.l])] }));
    } else if (n === 2) {
      embaralhar(VOGAIS).forEach(v => { const certo = v.p[Math.floor(Math.random() * 2)]; ex.push({ tipo: 'letraFig', l: v.l, certo, ops: [certo, ...sortear(VOGAIS.filter(x => x !== v).map(x => x.p[0]), 2)] }); });
      sortear(VOGAIS, 3).forEach(v => ex.push({ tipo: 'ouvir', alvo: v.l, fala: SOM_VOGAL[v.l], ops: [v.l, ...sortear(VOGAIS.map(x => x.l), 2, [v.l])] }));
    } else {
      VOGAIS.forEach(v => ex.push({ tipo: 'tracar', l: v.l, fala: SOM_VOGAL[v.l] }));
      sortear(VOGAIS, 3).forEach(v => ex.push({ tipo: 'ouvir', alvo: v.l, fala: SOM_VOGAL[v.l], ops: [v.l, ...sortear(VOGAIS.map(x => x.l), 2, [v.l])] }));
    }
  } else if (u.tipo === 'familia') {
    const sil = u.sil, viz = silabasVizinhas(u);
    const opsSil = s => { // mesma família ou mesma vogal de outra família
      const mesmaVogal = viz.filter(x => x.v === s.v && x.t !== s.t);
      const mesmaFam = sil.filter(x => x.t !== s.t);
      const pool = embaralhar([...sortear(mesmaVogal, 1), ...sortear(mesmaFam, 2)]).slice(0, 2);
      return embaralhar([s, ...pool]);
    };
    if (n === 1) {
      sil.forEach(s => ex.push({ tipo: 'apSilaba', s }));
      let fila = embaralhar(sil); while (fila.length < 5) fila = fila.concat(embaralhar(sil));
      fila.slice(0, Math.max(5, sil.length)).forEach(s => ex.push({ tipo: 'ouvirSil', s, ops: opsSil(s) }));
    } else if (n === 2) {
      u.pal.forEach(p => ex.push({ tipo: 'apPalavra', p }));
      embaralhar(u.pal).forEach(p => ex.push({ tipo: 'palFig', p, ops: embaralhar([p, ...outrasFiguras(p, base)]) }));
      embaralhar(u.pal).forEach(p => ex.push({ tipo: 'figPal', p, ops: embaralhar([p, ...outrasFiguras(p, base)]) }));
    } else {
      embaralhar(u.pal).forEach(p => ex.push({ tipo: 'montar', p, extra: sortear(sil.map(s => s.t), 2, PAL[p].s) }));
      embaralhar(u.pal.filter(p => p.length <= 6)).slice(0, 3).forEach(p => ex.push({ tipo: 'escrever', p }));
      sortear(sil, 2).forEach(s => ex.push({ tipo: 'ouvirSil', s, ops: opsSil(s) }));
    }
  } else if (u.tipo === 'palavras') {
    const ps = u.pal;
    if (n === 1) {
      if (u.intro) ex.push({ tipo: 'apSom', t: u.intro.t, f: u.intro.f });
      ps.forEach(p => ex.push({ tipo: 'apPalavra', p }));
      embaralhar(ps).slice(0, 6).forEach(p => ex.push({ tipo: 'palFig', p, ops: embaralhar([p, ...outrasFiguras(p, ps.concat(base))]) }));
    } else if (n === 2) {
      embaralhar(ps).forEach(p => ex.push({ tipo: 'figPal', p, ops: embaralhar([p, ...outrasFiguras(p, ps)]) }));
      embaralhar(ps).slice(0, 5).forEach(p => ex.push({ tipo: 'montar', p, extra: sortear(ps.flatMap(x => PAL[x].s), 2, PAL[p].s) }));
    } else {
      embaralhar(ps.filter(p => p.length <= 7)).slice(0, 4).forEach(p => ex.push({ tipo: 'escrever', p }));
      embaralhar(ps).slice(0, 4).forEach(p => ex.push({ tipo: 'palFig', p, ops: embaralhar([p, ...outrasFiguras(p, ps.concat(base))]) }));
    }
  } else if (u.tipo === 'minusculas') {
    const L = u.pares;
    if (n === 1) {
      L.slice(0, 5).forEach(l => ex.push({ tipo: 'minusc', l, ops: embaralhar([l, ...sortear(L.slice(0, 5), 2, [l])]) }));
      sortear(L.slice(5), 6).forEach(l => ex.push({ tipo: 'minusc', l, ops: embaralhar([l, ...sortear(L.slice(5), 2, [l])]) }));
    } else if (n === 2) {
      embaralhar(u.pal).slice(0, 7).forEach(p => ex.push({ tipo: 'palFig', p, min: true, ops: embaralhar([p, ...outrasFiguras(p, u.pal)]) }));
    } else {
      embaralhar(u.pal).slice(0, 7).forEach(p => ex.push({ tipo: 'figPal', p, min: true, ops: embaralhar([p, ...outrasFiguras(p, u.pal)]) }));
    }
  } else if (u.tipo === 'frases') {
    const fr = u.frases;
    const figs = UNIDADES.filter(x => x.tipo === 'frases').flatMap(x => x.frases).map(f => f.e);
    const fazer = f => ({ tipo: 'fraseFig', f, ops: embaralhar([f.e, ...sortear(figs, 2, [f.e])]) });
    if (n === 1) embaralhar(fr.slice(0, 5)).forEach(f => ex.push(fazer(f)));
    else if (n === 2) embaralhar(fr.slice(3)).forEach(f => ex.push(fazer(f)));
    else {
      const sn = UNIDADES.find(x => x.tipo === 'simnao').frases;
      sortear(sn.filter(x => x.r), 3).concat(sortear(sn.filter(x => !x.r), 3)).forEach(f => ex.push({ tipo: 'simNao', f }));
      embaralhar(ex.splice(0)).forEach(x => ex.push(x));
    }
  } else if (u.tipo === 'simnao') {
    const parte = u.frases.slice((n - 1) * 5, (n - 1) * 5 + 6);
    embaralhar(parte.length >= 4 ? parte : u.frases).slice(0, 6).forEach(f => ex.push({ tipo: 'simNao', f }));
  } else if (u.tipo === 'avisos') {
    const av = u.av;
    const opsAv = a => embaralhar([a, ...sortear(av, 2, [a])]);
    if (n === 1) {
      av.slice(0, 6).forEach(a => ex.push({ tipo: 'apAviso', a }));
      embaralhar(av.slice(0, 6)).slice(0, 4).forEach(a => ex.push({ tipo: 'ouvirAviso', a, ops: opsAv(a) }));
    } else if (n === 2) {
      av.slice(6).forEach(a => ex.push({ tipo: 'apAviso', a }));
      const comFig = av.filter(a => a.e);
      embaralhar(comFig).slice(0, 6).forEach(a => ex.push({ tipo: 'avisoFig', a, ops: embaralhar([a, ...sortear(comFig, 2, [a])]) }));
    } else {
      embaralhar(av).slice(0, 7).forEach(a => ex.push({ tipo: 'ouvirAviso', a, ops: opsAv(a) }));
    }
  }
  return ex;
}

// ===== telas
const app = $('#app');
let audioLiberado = false;
function tela(...filhos) { Voz.parar(); app.replaceChildren(...filhos); window.scrollTo(0, 0); }
function botaoFalar(fn, rotulo = 'Ouvir de novo') { return el('button', { class: 'falar', 'aria-label': rotulo, onclick: e => { e.stopPropagation(); Voz.parar(); fn(); } }, '🔊'); }

function marcarDia() { const h = new Date().toISOString().slice(0, 10); if (!est.dias.includes(h)) { est.dias.push(h); est.dias = est.dias.slice(-400); salvar(); } }
const totalEstrelas = () => Object.values(est.feitas).reduce((a, b) => a + b, 0);
function proximaLicao() { for (const u of UNIDADES) for (let n = 1; n <= 3; n++) if (!est.feitas[`${u.id}-${n}`]) return [u, n]; return null; }

function telaComecar() {
  const caixa = el('div', { class: 'comecar' },
    el('div', { class: 'logo' }, 'Aa'),
    el('h1', {}, 'Ler e Escrever'),
    el('button', { class: 'grande verde pulsar', onclick: () => {
      audioLiberado = true; Som.tocar([[1, 0.01]]); Voz.escolher();
      const m = /licao=([a-z0-9]+)-([123])/.exec(location.hash), u = m && UNIDADES.find(x => x.id === m[1]);
      if (u) abrirLicao(u, +m[2]); else telaInicio(true);
    } }, '👆 TOCAR AQUI'));
  tela(caixa);
  // as vozes do celular carregam aos poucos; só avisa se depois de um tempo ainda não houver português
  setTimeout(() => { Voz.escolher(); if (Voz.ok && !Voz.voz && caixa.isConnected) caixa.append(el('p', { class: 'aviso' }, 'Este celular ainda não tem voz em português. Peça ajuda para instalar: Configurações > Idioma > Saída de texto para voz > Português (Brasil).')); }, 2500);
}

function telaInicio(saudar = false) {
  const prox = proximaLicao();
  const ola = est.nome ? `Olá, ${est.nome}!` : 'Olá!';
  const falarInicio = () => Voz.falar(prox ? `${ola} Toque no botão verde para continuar a sua lição.` : `${ola} Você terminou todas as lições! Pode repetir a que quiser.`);
  const trilha = el('div', { class: 'trilha' });
  UNIDADES.forEach((u, ui) => {
    const bloco = el('section', { class: 'unidade' });
    bloco.append(el('div', { class: 'cab', style: `background:${u.cor}` },
      el('div', { class: 'tit' }, u.titulo),
      botaoFalar(() => falarUnidade(u), 'Ouvir o nome')));
    const linha = el('div', { class: 'licoes' });
    LICOES[u.tipo].forEach(([nome, ic], i) => {
      const id = `${u.id}-${i + 1}`, est_ = est.feitas[id] || 0;
      const atual = prox && prox[0] === u && prox[1] === i + 1;
      linha.append(el('button', { class: `bolinha ${est_ ? 'feita' : ''} ${atual ? 'atual' : ''}`, style: `--cor:${u.cor}`, 'aria-label': `${u.nome}, ${nome}`, onclick: () => abrirLicao(u, i + 1) },
        el('span', { class: 'ic' }, est_ ? '⭐' : ic),
        el('span', { class: 'nm' }, nome),
        est_ ? el('span', { class: 'est' }, '★'.repeat(est_)) : null,
        atual ? el('span', { class: 'balao' }, 'AQUI') : null));
    });
    bloco.append(linha);
    trilha.append(bloco);
  });
  tela(el('div', { class: 'inicio' },
    el('header', { class: 'topoInicio' },
      el('div', { class: 'ola' }, ola),
      el('div', { class: 'pontos' }, `⭐ ${totalEstrelas()}`),
      botaoFalar(falarInicio)),
    el('button', { class: 'botaoVoz', onclick: () => telaVozes() }, '🗣️ Escolher a voz'),
    prox ? el('button', { class: 'grande verde continuar', onclick: () => abrirLicao(prox[0], prox[1]) }, el('span', {}, '▶'), ' CONTINUAR') : el('div', { class: 'parabens' }, '🎉'),
    trilha,
    el('button', { class: 'ajustes', oncontextmenu: e => e.preventDefault(), onpointerdown: segurarAjustes, onpointerup: soltarAjustes, onpointerleave: soltarAjustes, onclick: e => e.preventDefault() }, '⚙️ Ajustes (segure)')));
  const alvo = document.querySelector('.bolinha.atual');
  if (alvo) setTimeout(() => alvo.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
  if (saudar) setTimeout(falarInicio, 300);
}
function falarUnidade(u) {
  if (u.tipo === 'familia') return Voz.varias([u.nome.replace('Letra', 'Letra'), u.sil.map(s => s.f).join(', ')]);
  if (u.tipo === 'vogais') return Voz.varias(['As vogais:', 'ah, eh, ih, oh, uh']);
  return Voz.falar(u.nome);
}
let timerAjustes = null;
function segurarAjustes() { timerAjustes = setTimeout(telaAjustes, 1500); }
function soltarAjustes() { clearTimeout(timerAjustes); }

// ===== lição
let L = null;
function abrirLicao(u, n) {
  marcarDia();
  const exs = montarLicao(u, n);
  L = { u, n, fila: exs, i: 0, erros: 0, errados: new Set(), avisouSeta: false };
  mostrar();
}
function mostrar() {
  Voz.parar();
  if (L.i >= L.fila.length) return fimLicao();
  const ex = L.fila[L.i]; ex.tentativas = 0;
  const corpo = el('main', { class: 'corpo' });
  const instr = el('div', { class: 'instr' });
  const rodape = el('footer', { class: 'rodape' });
  const barra = el('i', { style: `width:${Math.round(100 * L.i / L.fila.length)}%` });
  tela(el('div', { class: 'licao' },
    el('header', { class: 'topo' }, el('button', { class: 'sair', 'aria-label': 'Sair', onclick: perguntarSair }, '✕'), el('div', { class: 'barra' }, barra)),
    instr, corpo, rodape));
  RENDER[ex.tipo](ex, { corpo, instr, rodape });
}
function setInstr(instr, texto, falarFn) { instr.replaceChildren(botaoFalar(falarFn), el('p', {}, texto)); }
function botaoProximo(rodape, falarAntes) {
  const b = el('button', { class: 'grande verde', onclick: () => { L.i++; mostrar(); } }, 'PRÓXIMO ▶');
  rodape.replaceChildren(b);
  if (!L.avisouSeta && falarAntes) { L.avisouSeta = true; return async () => { if (await falarAntes()) Voz.falar('Quando quiser, toque no botão verde.'); }; }
  return falarAntes;
}
async function acertou(rodape, extra) {
  Voz.parar(); Som.certo();
  document.querySelectorAll('.op, .tecla, .peca').forEach(b => b.disabled = true);
  const t = elogio();
  rodape.replaceChildren(el('div', { class: 'feedback bom' }, '✔ ' + t));
  await espera(450);
  if (extra) await Voz.falar(extra);
  await Voz.falar(t);
  await espera(350);
  if (L && app.querySelector('.feedback.bom')) { L.i++; mostrar(); }
}
async function errou(ex, rodape, mostrarCerta) {
  Voz.parar(); Som.erro();
  L.erros++; ex.tentativas++;
  if (!ex.repetido && !L.errados.has(ex)) { L.errados.add(ex); L.fila.push(Object.assign({}, ex, { repetido: true })); }
  rodape.replaceChildren(el('div', { class: 'feedback ruim' }, 'Tente de novo'));
  await espera(400);
  if (ex.tentativas >= 2 && mostrarCerta) { await Voz.falar('Veja, a certa é esta.'); mostrarCerta(); }
  else await Voz.falar(TENTE[Math.floor(Math.random() * TENTE.length)]);
}
function perguntarSair() {
  Voz.parar();
  const fundo = el('div', { class: 'modal' }, el('div', { class: 'caixa' },
    el('p', {}, 'Sair da lição?'),
    el('div', { class: 'linha2' },
      el('button', { class: 'grande verde', onclick: () => fundo.remove() }, 'FICAR'),
      el('button', { class: 'grande cinza', onclick: () => { L = null; telaInicio(); } }, 'SAIR'))));
  app.append(fundo);
  Voz.falar('Quer sair da lição? Toque em ficar para continuar.');
}
function fimLicao() {
  const n = L.erros <= 1 ? 3 : L.erros <= 4 ? 2 : 1;
  const id = `${L.u.id}-${L.n}`;
  est.feitas[id] = Math.max(est.feitas[id] || 0, n); salvar();
  const u = L.u; L = null;
  tela(el('div', { class: 'fim' },
    el('div', { class: 'festa' }, '🎉'),
    el('div', { class: 'estrelas' }, '⭐'.repeat(n)),
    el('h2', {}, 'Lição completa!'),
    el('button', { class: 'grande verde', onclick: () => telaInicio() }, 'CONTINUAR ▶')));
  Som.fim();
  setTimeout(() => Voz.falar(`Parabéns${est.nome ? ', ' + est.nome : ''}! Você terminou a lição e ganhou ${n} ${n > 1 ? 'estrelas' : 'estrela'}. Toque no botão verde.`), 700);
}

// --- leitura destacada (sílaba por sílaba / palavra por palavra)
function palavraEmPedacos(p, min = false) {
  return el('div', { class: 'palavra' }, PAL[p].s.map(s => el('span', { class: 'pd' }, min ? minusc(s) : s)));
}
async function lerPedacos(caixa, falas, inteira) {
  const pds = [...caixa.querySelectorAll('.pd')];
  for (let i = 0; i < pds.length; i++) {
    pds.forEach(x => x.classList.remove('luz')); pds[i].classList.add('luz');
    if (!(await Voz.falar(falas[i], 0.85))) { pds.forEach(x => x.classList.remove('luz')); return false; }
    await espera(150);
  }
  pds.forEach(x => x.classList.add('luz'));
  const ok = await Voz.falar(inteira);
  pds.forEach(x => x.classList.remove('luz'));
  return ok;
}
const lerPalavra = (caixa, p) => lerPedacos(caixa, PAL[p].s.map(falaSil), falaPal(p));
function fraseEmPedacos(t) { return el('div', { class: 'frase' }, t.split(' ').map(w => el('span', { class: 'pd' }, w))); }
const lerFrase = (caixa, t) => lerPedacos(caixa, t.split(' ').map(w => w.replace(/[.,!?]/g, '')), t);

// --- opções de escolha (cartões grandes)
function opcoes(corpo, itens, { mostrar, certo, aoEscolher, classe = '' }) {
  const grade = el('div', { class: `ops ${classe} n${itens.length}` });
  const botoes = itens.map(it => el('button', { class: 'op', onclick: () => aoEscolher(it, botoes[itens.indexOf(it)]) }, mostrar(it)));
  grade.append(...botoes); corpo.append(grade);
  return { botoes, destacarCerta: () => botoes[itens.indexOf(certo)].classList.add('dica') };
}
function escolhaPadrao(ex, partes, itens, certo, mostrarFn, { classe, antes } = {}) {
  const o = opcoes(partes.corpo, itens, {
    mostrar: mostrarFn, certo, classe,
    aoEscolher: async (it, b) => {
      if (it === certo) { b.classList.add('certa'); acertou(partes.rodape, antes ? antes(it) : null); }
      else { b.classList.add('errada'); b.disabled = true; if (antes) { Voz.parar(); await Voz.falar(antes(it)); } errou(ex, partes.rodape, () => o.destacarCerta()); }
    }
  });
  return o;
}

const RENDER = {
  apVogal(ex, P) {
    const p = ex.p;
    const fala = () => Voz.varias([`Esta é a letra ${SOM_VOGAL[ex.l]}.`, `${SOM_VOGAL[ex.l]}, de ${falaPal(p)}.`]);
    const f = botaoProximo(P.rodape, fala);
    setInstr(P.instr, 'Escute', fala);
    P.corpo.append(el('button', { class: 'cartao', onclick: () => { Voz.parar(); fala(); } },
      el('div', { class: 'letraGig' }, ex.l), el('div', { class: 'fig' }, PAL[p].e), el('div', { class: 'legenda' }, p)));
    setTimeout(f, 250);
  },
  ouvir(ex, P) {
    const fala = () => Voz.falar(ex.fala);
    setInstr(P.instr, 'Toque no que ouvir', fala);
    P.corpo.append(el('button', { class: 'alto', onclick: () => { Voz.parar(); fala(); } }, '🔊'));
    escolhaPadrao(ex, P, ex.ops, ex.alvo, x => el('span', { class: 'txtGrande' }, x), { classe: 'linha' });
    setTimeout(() => Voz.varias(['Toque na letra:', ex.fala]), 250);
  },
  letraFig(ex, P) {
    const fala = () => Voz.falar(`Qual figura começa com ${SOM_VOGAL[ex.l]}?`);
    setInstr(P.instr, 'Qual figura começa com esta letra?', fala);
    P.corpo.append(el('div', { class: 'letraMed' }, ex.l));
    escolhaPadrao(ex, P, embaralhar(ex.ops), ex.certo, p => el('span', { class: 'emoji' }, PAL[p].e), { classe: 'linha', antes: p => falaPal(p) });
    setTimeout(fala, 250);
  },
  tracar(ex, P) {
    const fala = () => Voz.falar(`Passe o dedo por cima da letra ${ex.fala}.`);
    setInstr(P.instr, 'Passe o dedo por cima da letra', fala);
    const T = tracado(ex.l, async (ok, cob) => {
      if (ok) acertou(P.rodape);
      else if (cob > 0.2 && ++ex.tentativas >= 3) acertou(P.rodape, 'Você passou o dedo na letra. Vamos para a próxima.');
      else { Som.erro(); await Voz.falar('Passe o dedo por toda a letra.'); }
    });
    P.corpo.append(T.caixa);
    P.rodape.replaceChildren(el('div', { class: 'linha2' },
      el('button', { class: 'grande cinza', onclick: () => T.limpar() }, '↺ APAGAR'),
      el('button', { class: 'grande verde', onclick: () => T.conferir() }, '✔ PRONTO')));
    setTimeout(fala, 250);
  },
  apSilaba(ex, P) {
    const s = ex.s;
    const fala = () => Voz.varias([`${NOME_LETRA[s.l]} com ${SOM_VOGAL[s.v]}:`, s.f]);
    const f = botaoProximo(P.rodape, fala);
    setInstr(P.instr, 'Escute', fala);
    P.corpo.append(el('button', { class: 'cartao', onclick: () => { Voz.parar(); fala(); } },
      el('div', { class: 'silGig' }, s.t),
      el('div', { class: 'soma' }, el('b', {}, s.l), ' + ', el('b', {}, s.v))));
    setTimeout(f, 250);
  },
  ouvirSil(ex, P) {
    const fala = () => Voz.falar(ex.s.f);
    setInstr(P.instr, 'Toque no que ouvir', fala);
    P.corpo.append(el('button', { class: 'alto', onclick: () => { Voz.parar(); fala(); } }, '🔊'));
    escolhaPadrao(ex, P, ex.ops, ex.s, s => el('span', { class: 'txtGrande' }, s.t), { classe: 'linha' });
    setTimeout(() => Voz.varias(['Toque em:', ex.s.f]), 250);
  },
  apSom(ex, P) {
    const fala = () => Voz.varias(['Este é o som', ex.f]);
    const f = botaoProximo(P.rodape, fala);
    setInstr(P.instr, 'Escute', fala);
    P.corpo.append(el('button', { class: 'cartao', onclick: () => { Voz.parar(); fala(); } }, el('div', { class: 'silGig' }, ex.t)));
    setTimeout(f, 250);
  },
  apPalavra(ex, P) {
    const pal = palavraEmPedacos(ex.p);
    const fala = () => lerPalavra(pal, ex.p);
    const f = botaoProximo(P.rodape, fala);
    setInstr(P.instr, 'Escute e veja', fala);
    P.corpo.append(el('button', { class: 'cartao', onclick: () => { Voz.parar(); fala(); } }, el('div', { class: 'fig' }, PAL[ex.p].e), pal));
    setTimeout(f, 250);
  },
  palFig(ex, P) {
    const pal = palavraEmPedacos(ex.p, ex.min);
    const fala = () => Voz.falar('Leia a palavra e toque na figura certa.');
    setInstr(P.instr, 'Leia e toque na figura', fala);
    P.corpo.append(el('div', { class: 'leitura' }, pal, el('button', { class: 'ajuda', onclick: () => { Voz.parar(); lerPalavra(pal, ex.p); } }, '🔊 Ajuda')));
    escolhaPadrao(ex, P, ex.ops, ex.p, p => el('span', { class: 'emoji' }, PAL[p].e), { classe: 'linha', antes: p => falaPal(p) });
    setTimeout(fala, 250);
  },
  figPal(ex, P) {
    const fala = () => Voz.varias(['Toque na palavra:', falaPal(ex.p)]);
    setInstr(P.instr, 'Toque na palavra certa', fala);
    P.corpo.append(el('button', { class: 'figGrande', onclick: () => { Voz.parar(); Voz.falar(falaPal(ex.p)); } }, PAL[ex.p].e));
    escolhaPadrao(ex, P, ex.ops, ex.p, p => el('span', { class: 'txtPal' }, ex.min ? minusc(p) : p), { classe: 'coluna' });
    setTimeout(fala, 250);
  },
  montar(ex, P) {
    const alvo = PAL[ex.p].s;
    const fala = () => Voz.varias([`Monte a palavra ${falaPal(ex.p)}.`, 'Toque nos pedaços na ordem certa.']);
    setInstr(P.instr, 'Monte a palavra', fala);
    const casas = alvo.map(() => el('button', { class: 'casa' }));
    const conteudo = Array(alvo.length).fill(null);
    const pecas = embaralhar([...alvo, ...ex.extra]).map(t => {
      const b = el('button', { class: 'peca', onclick: () => {
        const i = conteudo.indexOf(null); if (i < 0) return;
        conteudo[i] = b; casas[i].textContent = t; casas[i].classList.add('cheia'); b.classList.add('usada'); b.disabled = true;
        Voz.parar(); Voz.falar(falaSil(t), 0.85);
        if (!conteudo.includes(null)) conferir();
      } }, t);
      return b;
    });
    casas.forEach((c, i) => c.addEventListener('click', () => {
      const b = conteudo[i]; if (!b) return;
      conteudo[i] = null; c.textContent = ''; c.classList.remove('cheia', 'errada'); b.classList.remove('usada'); b.disabled = false;
    }));
    const conferir = async () => {
      const palavra = conteudo.map(b => b.textContent);
      if (palavra.join('') === alvo.join('')) { acertou(P.rodape, falaPal(ex.p)); return; }
      casas.forEach((c, i) => { if (palavra[i] !== alvo[i]) c.classList.add('errada'); });
      await errou(ex, P.rodape, () => {
        conteudo.forEach((b, i) => { if (b) { b.classList.remove('usada'); b.disabled = false; } conteudo[i] = null; casas[i].textContent = ''; casas[i].classList.remove('cheia', 'errada'); });
        casas.forEach((c, i) => { c.dataset.dica = alvo[i]; c.classList.add('comDica'); });
      });
      // tira só os pedaços errados
      conteudo.forEach((b, i) => { if (b && b.textContent !== alvo[i]) { b.classList.remove('usada'); b.disabled = false; conteudo[i] = null; casas[i].textContent = ''; casas[i].classList.remove('cheia', 'errada'); } });
    };
    P.corpo.append(el('button', { class: 'figMed', onclick: () => { Voz.parar(); Voz.falar(falaPal(ex.p)); } }, PAL[ex.p].e),
      el('div', { class: 'casas' }, casas), el('div', { class: 'pecas' }, pecas));
    setTimeout(fala, 250);
  },
  escrever(ex, P) {
    const letras = [...ex.p];
    const fala = () => Voz.varias([`Escreva: ${falaPal(ex.p)}.`, 'Toque nas letras.']);
    setInstr(P.instr, 'Escreva a palavra', fala);
    const casas = letras.map(() => el('span', { class: 'casaL' }));
    let pos = 0;
    const unicas = [...new Set(letras)];
    const semAcento = c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const bases = unicas.map(semAcento);
    const extras = sortear('ABDEFILMOPRSTUV'.split('').filter(c => !bases.includes(c)), Math.max(2, 8 - unicas.length));
    const teclado = el('div', { class: 'teclado' });
    const marcar = () => casas.forEach((c, i) => c.classList.toggle('vez', i === pos));
    const escrever = async t => {
      if (pos >= letras.length) return;
      Voz.parar();
      if (t !== letras[pos]) {
        Som.erro(); L.erros += ex.erroContado ? 0 : 1; ex.erroContado = true;
        if (!L.errados.has(ex)) { L.errados.add(ex); }
        ex.tentativas++;
        await Voz.falar(ex.tentativas >= 3 ? `A próxima letra é ${NOME_LETRA[letras[pos]] || LETRA_ACENTO[letras[pos]] || minusc(letras[pos])}.` : 'Essa não. Escute a palavra de novo.');
        if (ex.tentativas >= 3) teclado.querySelectorAll('.tecla').forEach(b => b.classList.toggle('dica', b.textContent === letras[pos]));
        else Voz.falar(falaPal(ex.p));
        return;
      }
      casas[pos].textContent = t; casas[pos].classList.add('cheia'); pos++; marcar();
      teclado.querySelectorAll('.tecla').forEach(b => b.classList.remove('dica'));
      if (pos === letras.length) acertou(P.rodape, falaPal(ex.p));
      else Voz.falar(NOME_LETRA[t] || LETRA_ACENTO[t] || minusc(t), 0.9);
    };
    embaralhar([...unicas, ...extras]).forEach(t => teclado.append(el('button', { class: 'tecla', onclick: () => escrever(t) }, t)));
    marcar();
    P.corpo.append(el('button', { class: 'figMed', onclick: () => { Voz.parar(); Voz.falar(falaPal(ex.p)); } }, PAL[ex.p].e), el('div', { class: 'casas' }, casas), teclado);
    setTimeout(fala, 250);
  },
  minusc(ex, P) {
    const f = SOM_VOGAL[ex.l] || NOME_LETRA[ex.l];
    const fala = () => Voz.varias([`Esta é a letra ${f} grande.`, `Toque na letra ${f} pequena.`]);
    setInstr(P.instr, 'Toque na letra pequena', fala);
    P.corpo.append(el('div', { class: 'letraMed' }, ex.l));
    escolhaPadrao(ex, P, ex.ops, ex.l, l => el('span', { class: 'txtGrande' }, minusc(l)), { classe: 'linha' });
    setTimeout(fala, 250);
  },
  fraseFig(ex, P) {
    const fr = fraseEmPedacos(ex.f.t);
    const fala = () => Voz.falar('Leia a frase e toque na figura certa.');
    setInstr(P.instr, 'Leia e toque na figura', fala);
    P.corpo.append(el('div', { class: 'leitura' }, fr, el('button', { class: 'ajuda', onclick: () => { Voz.parar(); lerFrase(fr, ex.f.t); } }, '🔊 Ajuda')));
    escolhaPadrao(ex, P, ex.ops, ex.f.e, e => el('span', { class: 'emoji duplo' }, e), { classe: 'coluna' });
    setTimeout(fala, 250);
  },
  simNao(ex, P) {
    const fr = fraseEmPedacos(ex.f.t);
    const fala = () => Voz.falar('Leia a frase. É verdade? Toque em sim ou em não.');
    setInstr(P.instr, 'É verdade?', fala);
    P.corpo.append(el('div', { class: 'leitura' }, fr, el('button', { class: 'ajuda', onclick: () => { Voz.parar(); lerFrase(fr, ex.f.t); } }, '🔊 Ajuda')));
    escolhaPadrao(ex, P, [true, false], ex.f.r, r => el('span', { class: 'sn' }, r ? '👍 SIM' : '👎 NÃO'), { classe: 'linha dois', antes: r => r ? 'sim' : 'não' });
    setTimeout(fala, 250);
  },
  apAviso(ex, P) {
    const a = ex.a, caixa = el('div', { class: 'placa' }, el('span', { class: 'pd' }, a.t));
    const fala = () => Voz.varias([`Esta palavra é: ${a.f}.`, a.ex]);
    const f = botaoProximo(P.rodape, fala);
    setInstr(P.instr, 'Escute', fala);
    P.corpo.append(el('button', { class: 'cartao', onclick: () => { Voz.parar(); fala(); } }, a.e ? el('div', { class: 'fig' }, a.e) : null, caixa));
    setTimeout(f, 250);
  },
  ouvirAviso(ex, P) {
    const fala = () => Voz.falar(ex.a.f);
    setInstr(P.instr, 'Toque no que ouvir', fala);
    P.corpo.append(el('button', { class: 'alto', onclick: () => { Voz.parar(); fala(); } }, '🔊'));
    escolhaPadrao(ex, P, ex.ops, ex.a, a => el('span', { class: 'placaPeq' }, a.t), { classe: 'coluna' });
    setTimeout(() => Voz.varias(['Toque na placa:', ex.a.f]), 250);
  },
  avisoFig(ex, P) {
    const caixa = el('div', { class: 'placa' }, el('span', { class: 'pd' }, ex.a.t));
    const fala = () => Voz.falar('Leia a placa e toque na figura certa.');
    setInstr(P.instr, 'Leia e toque na figura', fala);
    P.corpo.append(el('div', { class: 'leitura' }, caixa, el('button', { class: 'ajuda', onclick: () => { Voz.parar(); Voz.falar(ex.a.f); } }, '🔊 Ajuda')));
    escolhaPadrao(ex, P, ex.ops, ex.a, a => el('span', { class: 'emoji' }, a.e), { classe: 'linha' });
    setTimeout(fala, 250);
  }
};

// --- traçar letra com o dedo
function tracado(letra, aoConferir) {
  const tam = Math.min(window.innerWidth - 40, 340);
  const dpr = window.devicePixelRatio || 1;
  const cv = el('canvas', { class: 'tela', 'aria-label': `Letra ${letra} para traçar`, role: 'img', width: tam * dpr, height: tam * dpr, style: `width:${tam}px;height:${tam}px` });
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  const fonte = `bold ${Math.round(tam * 0.85)}px Roboto, "Noto Sans", Arial, sans-serif`;
  // máscara da letra (para medir quanto foi coberto)
  const N = 85, passo = tam / N;
  const mk = document.createElement('canvas'); mk.width = mk.height = tam;
  const m = mk.getContext('2d'); m.font = fonte; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(letra, tam / 2, tam * 0.54);
  const dm = m.getImageData(0, 0, tam, tam).data;
  const pontos = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const px = Math.floor(x * passo + passo / 2), py = Math.floor(y * passo + passo / 2); if (dm[(py * tam + px) * 4 + 3] > 128) pontos.push([px, py]); }
  let tracos = [], atual = null;
  const raio = tam * 0.075;
  function desenhar() {
    ctx.clearRect(0, 0, tam, tam);
    ctx.font = fonte; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e3dccf'; ctx.fillText(letra, tam / 2, tam * 0.54);
    ctx.setLineDash([6, 8]); ctx.lineWidth = 3; ctx.strokeStyle = '#8a7f70'; ctx.strokeText(letra, tam / 2, tam * 0.54); ctx.setLineDash([]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = raio * 1.3; ctx.strokeStyle = '#1e5aa8';
    for (const t of tracos) { ctx.beginPath(); t.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (t.length === 1) ctx.lineTo(t[0][0] + 0.1, t[0][1]); ctx.stroke(); }
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); atual = [pos(e)]; tracos.push(atual); desenhar(); });
  cv.addEventListener('pointermove', e => { if (!atual) return; atual.push(pos(e)); desenhar(); });
  const fim = () => { if (!atual) return; atual = null; if (cobertura() >= 0.7) conferir(); };
  cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
  function cobertura() {
    if (!pontos.length) return 0;
    const todos = tracos.flat(); const r2 = (raio * 1.4) ** 2;
    let c = 0; for (const [px, py] of pontos) if (todos.some(([x, y]) => (x - px) ** 2 + (y - py) ** 2 <= r2)) c++;
    return c / pontos.length;
  }
  let feito = false;
  function conferir() { if (feito) return; const cob = cobertura(), ok = cob >= 0.6; if (ok) feito = true; aoConferir(ok, cob); }
  desenhar();
  return { caixa: el('div', { class: 'traco' }, cv), limpar: () => { tracos = []; desenhar(); }, conferir };
}

// ===== escolher a voz
function telaVozes(voltar = telaInicio) {
  Voz.escolher();
  const vs = Voz.lista();
  const exemplo = 'Olá! Eu vou te ensinar a ler e a escrever.';
  const cartoes = vs.map((v, i) => {
    const sel = Voz.voz && v.voiceURI === Voz.voz.voiceURI;
    const tipo = [/pt[-_]BR/i.test(v.lang) ? 'Brasil' : 'Portugal', v.localService === false ? 'precisa de internet' : null].filter(Boolean).join(' · ');
    return el('button', { class: `cartaoVoz ${sel ? 'sel' : ''}`, onclick: () => {
      est.voz = v.voiceURI; salvar(); Voz.escolher();
      document.querySelectorAll('.cartaoVoz').forEach(b => b.classList.remove('sel')); cartoes[i].classList.add('sel');
      Voz.parar(); Voz.falar(exemplo);
    } }, el('span', { class: 'numVoz' }, sel ? '✔' : '🔊'), el('span', { class: 'nomeVoz' }, `VOZ ${i + 1}`), el('span', { class: 'tipoVoz' }, tipo));
  });
  const falar = () => Voz.falar(vs.length > 1 ? 'Toque em cada voz para ouvir. A última que você tocar fica escolhida. Depois toque no botão verde.' : 'Este celular tem só esta voz em português. Peça ajuda para instalar outras vozes.');
  tela(el('div', { class: 'pagina vozes' },
    el('div', { class: 'instr' }, botaoFalar(falar), el('p', {}, 'Escolha a voz')),
    vs.length ? el('div', { class: 'listaVoz' }, cartoes) : el('p', { class: 'aviso' }, 'Este celular não tem voz em português. Instale em Configurações > Idioma > Saída de texto para voz.'),
    el('button', { class: 'grande verde', onclick: () => voltar() }, 'PRONTO ✔'),
    el('p', { class: 'nota' }, 'Para quem ajuda: as vozes vêm do próprio celular. Para ter vozes mais naturais, abra Configurações > Idioma (ou Acessibilidade) > Saída de texto para voz > Mecanismo do Google > engrenagem > Instalar dados de voz > Português (Brasil). Lá dá para baixar e escolher outras vozes. Depois feche e abra o app de novo.'),
    el('details', { class: 'nota' }, el('summary', {}, 'Nomes técnicos das vozes'), el('ul', {}, vs.map((v, i) => el('li', {}, `Voz ${i + 1}: ${v.name} (${v.lang})`))))));
  setTimeout(falar, 300);
}

// ===== ajustes e informações
function telaAjustes() {
  const nome = el('input', { type: 'text', value: est.nome, placeholder: 'Ex.: Maria', maxlength: 20, autocomplete: 'off' });
  const vel = v => el('button', { class: `opcao ${Math.abs(est.vel - v) < 0.01 ? 'sel' : ''}`, onclick: () => { est.vel = v; salvar(); telaAjustes(); Voz.falar('Esta é a velocidade da voz.'); } },
    v < 0.8 ? 'Devagar' : v < 0.9 ? 'Normal' : 'Rápida');
  const vozInfo = !Voz.ok ? 'Este navegador não tem voz. Use o Chrome.' : Voz.voz ? `Voz: ${Voz.voz.name}` : 'Sem voz em português. Instale em Configurações > Idioma > Saída de texto para voz > Português (Brasil).';
  tela(el('div', { class: 'pagina' },
    el('button', { class: 'voltar', onclick: () => { est.nome = nome.value.trim(); salvar(); telaInicio(); } }, '← Voltar'),
    el('h2', {}, 'Ajustes'),
    el('p', { class: 'nota' }, 'Esta tela é para quem ajuda. Por isso ela abre segurando o botão.'),
    el('label', {}, 'Nome dela (a voz chama pelo nome)'), nome,
    el('button', { class: 'medio', onclick: () => { est.nome = nome.value.trim(); salvar(); Voz.falar(est.nome ? `Olá, ${est.nome}!` : 'Olá!'); } }, 'Salvar nome'),
    el('label', {}, 'Velocidade da voz'), el('div', { class: 'linha3' }, vel(0.7), vel(0.85), vel(1)),
    el('p', { class: 'nota' }, vozInfo),
    el('button', { class: 'medio', onclick: () => { est.nome = nome.value.trim(); salvar(); telaVozes(telaAjustes); } }, '🗣️ Escolher e testar a voz'),
    el('h3', {}, 'Instalar na tela inicial'),
    el('p', { class: 'nota' }, 'No Chrome do Android: toque nos 3 pontinhos (⋮) no canto de cima e escolha "Adicionar à tela inicial" ou "Instalar app". Depois o app abre pelo ícone Aa, como os outros.'),
    el('h3', {}, 'Progresso'),
    el('p', { class: 'nota' }, `${Object.keys(est.feitas).length} de ${UNIDADES.length * 3} lições feitas, ${totalEstrelas()} estrelas, ${est.dias.length} dias de estudo. Fica salvo só neste celular.`),
    el('button', { class: 'medio perigo', onclick: () => { if (confirm('Apagar todo o progresso deste celular?')) { est.feitas = {}; est.dias = []; salvar(); telaAjustes(); } } }, 'Apagar progresso'),
    el('h3', {}, 'Como o app ensina'),
    el('p', { class: 'nota' }, 'Começa pelos sons das vogais, junta cada consoante com as vogais (PA, PE, PI...), forma palavras do dia a dia sempre com figura e voz, passa às letras pequenas e termina com frases e placas, perguntando o que querem dizer. Cada lição tem 3 partes: ouvir, ler e escrever. Errar não tira pontos: a pergunta volta no fim da lição.'),
    el('h3', {}, 'Fontes'),
    el('ul', { class: 'fontes' }, FONTES.map(f => el('li', {}, f.t, ' ', el('a', { href: f.u, target: '_blank', rel: 'noopener' }, 'Abrir')))),
    el('p', { class: 'nota' }, 'Versão 2026.12.23b')));
}

// ===== início
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
document.addEventListener('visibilitychange', () => { if (document.hidden) Voz.parar(); });
telaComecar();
