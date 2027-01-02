const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEMO = 'Demonstração';
const VERSAO = '2026.12.31';
const ex = id => EXERCICIOS.find(e => e.id === id);
const va = id => VIDEOAULAS.find(v => v.id === id);
const GRUPOS_VA = [['Aquecimento (antes da aula)', ['Aquecimento']], ['Iniciante', ['Iniciante']], ['Intermediário', ['Intermediário']], ['Avançado', ['Avançado']]];
const cat = id => CATEGORIAS.find(c => c.id === id);
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const duracaoAula = a => a.sequencia.reduce((t, i) => t + ex(i).segundos, 0) + a.descanso * (a.sequencia.length - 1);
// Gasto estimado pelo MET do tema e nível × peso da pessoa (ver saude.js).
const kcalAula = a => ESTADO.peso ? kcalAtiv(metDe(a.categoria, a.nivel), duracaoAula(a) / 60, ESTADO.peso) : null;
const kcalTxt = n => n ? `~${n} kcal` : 'cadastre seu peso para ver as kcal';
const online = () => API.url && localStorage.getItem('perfil') !== DEMO;
let timer = null;

// ---------- vídeo ----------
function youtubeId(url) {
  const m = String(url).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m && m[1];
}
function video(e) {
  const yt = e.video && youtubeId(e.video);
  if (yt) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${yt}?rel=0&playsinline=1"
    title="${esc(e.nome)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  // animações próprias do app (pasta videos/): tocam sozinhas, em loop e sem som; um toque dá play se o aparelho bloquear
  // com o avatar ligado, o boneco é desenhado ao vivo com o corpo da pessoa (avatar/avatar3d.js); o vídeo fica de reserva
  if (/^videos\//.test(e.video) && window.AvatarBED && AvatarBED.usar() && AvatarBED.temEx(e.id)) return `<div class="video anim"><canvas class="avatar" data-avatar-ex="${esc(e.id)}" data-mp4="${esc(e.video)}" aria-label="${esc(e.nome)}"></canvas></div>`;
  if (/^videos\//.test(e.video)) return `<div class="video anim"><video src="../../bed/${esc(e.video)}" autoplay playsinline loop muted preload="auto" onclick="this.play()"></video></div>`;
  if (e.video) return `<div class="video"><video src="${esc(e.video)}" controls playsinline loop muted preload="metadata"></video></div>`;
  return `<div class="video vazio" style="--cor:${cat(e.categoria).cor}"><span>▶</span><small>Vídeo em breve</small></div>`;
}

// Vídeos aprovados na planilha (aba Exercicios, colunas id e video) substituem os do catálogo.
async function carregarVideos() {
  if (!online()) return;
  try {
    const r = await API.call('ler', { aba: 'Exercicios' });
    (r.itens || []).forEach(i => { const e = ex(i.id) || va(i.id); if (e && i.video) e.video = String(i.video); });
  } catch {}
}

// ---------- telas ----------
function telaChave(msg = '') {
  $('#app').innerHTML = `<div class="entrada"><img src="icon.svg" alt="" width="72" height="72"><h1>Better Every Day</h1><p class="sub">Treinos, comida e saúde do casal, um dia de cada vez.</p></div>
    <div class="card form"><label>Sua chave pessoal<input id="k" type="password" autocomplete="current-password" enterkeyhint="go"></label>
    <button id="ok">Entrar</button><p class="erro" id="msg">${esc(msg)}</p>
    <details ${API.url ? '' : 'open'}><summary>Endereço do servidor</summary>
      <label>URL do Web App do Apps Script<input id="srv" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(API.url)}"></label>
      <p class="nota">Só precisa na primeira vez em cada aparelho (ou deixe fixo no api.js).</p></details></div>
    <button class="sec" id="demo">Ver demonstração</button><p class="nota centro">Na demonstração os dados ficam só neste aparelho.</p>`;
  const entrar = async () => {
    const srv = $('#srv').value.trim(), chave = $('#k').value.trim();
    if (srv && !/^https:\/\/script\.google(usercontent)?\.com\//.test(srv)) return ($('#msg').textContent = 'O endereço precisa começar com https://script.google.com/');
    if (!srv && !API.url) return ($('#msg').textContent = 'Cole o endereço do servidor ou use a demonstração.');
    if (!chave) return ($('#msg').textContent = 'Digite sua chave.');
    if (srv) { API.url = srv; localStorage.setItem('servidor', srv); }
    localStorage.setItem('chave', chave);
    $('#ok').disabled = true; $('#msg').textContent = '';
    try {
      const r = await API.call('quem');
      if (r.erro === 'muitas tentativas') { localStorage.removeItem('chave'); return telaChave('Muitas tentativas com chave errada. Espere 15 minutos e tente de novo.'); }
      if (!r.perfil) throw 0;
      localStorage.setItem('perfil', r.perfil);
      DADOS.cache = {}; await DADOS.tudo(); await carregarVideos();
      await meusDados().catch(() => {});
      location.hash.replace(/^#\/?/, '') ? render() : ir(''); // se veio por um link (ex.: #/peso?…), abre a tela do link
    } catch { localStorage.removeItem('chave'); localStorage.removeItem('perfil'); telaChave('Chave inválida ou sem conexão.'); }
  };
  $('#ok').onclick = entrar;
  $('#k').onkeydown = e => { if (e.key === 'Enter') entrar(); };
  $('#demo').onclick = () => { localStorage.setItem('perfil', DEMO); DADOS.cache = {}; meusDados().catch(() => {}).then(() => ir('')); };
}
// Sai deste aparelho: apaga a chave e os dados guardados aqui (a planilha não muda). Mantém o endereço do servidor.
function sair() {
  const srv = localStorage.getItem('servidor');
  localStorage.clear(); if (srv) localStorage.setItem('servidor', srv);
  DADOS.cache = {}; ESTADO.peso = null; ir('');
}

function telaTreinos() {
  $('#app').innerHTML = `<h1>Treinos</h1>
    <a class="card menu destaque-borda" href="#/plano"><b>📅 Plano da semana</b><small>Aula do dia com aquecimento e alongamento, e calorias estimadas</small></a>
    <a class="card menu" href="#/atividade"><b>🚶 Caminhada, bicicleta, corrida…</b><small>Registre atividades fora das aulas</small></a>
    <h2>Aulas por tema</h2>` + CATEGORIAS.map(c => `
    <a class="card cat" href="#/cat/${c.id}" style="--cor:${c.cor}"><b>${esc(c.nome)}</b><small>${esc(c.desc)}</small></a>`).join('');
}

function telaCategoria(id) {
  const c = cat(id); if (!c) return ir('/treinos');
  const aulas = AULAS.filter(a => a.categoria === id);
  $('#app').innerHTML = `${voltar('/treinos')}<h1 style="color:${c.cor}">${esc(c.nome)}</h1>
    ${VIDEOAULAS.some(v => v.categoria === id) ? '<h2>Aulas completas (YouTube)</h2>' : ''}${GRUPOS_VA.map(([titulo, niveis]) => {
      const vs = VIDEOAULAS.filter(v => v.categoria === id && niveis.includes(v.nivel));
      return vs.length ? `<h3>${esc(titulo)}</h3>${vs.map((v, i) => `
      <a class="card aula" href="#/video/${v.id}" style="--cor:${c.cor}"><b>▶ ${niveis.length > 1 ? '' : `Dia ${i + 1}: `}${esc(v.nome)}</b>
      <small>${esc(v.nivel)} · ${v.minutos} min · ${kcalTxt(ESTADO.peso && kcalVideo(v, ESTADO.peso))} · ${esc(v.canal)}</small></a>`).join('')}` : '';
    }).join('')}
    ${id !== 'alongamento' && id !== 'pilates' ? `<h3>Alongamento (antes e depois da aula)</h3>
      <a class="card aula" href="#/cat/alongamento" style="--cor:${cat('alongamento').cor}"><b>▶ Alongamentos de início e final</b>
      <small>Dois dias diferentes (A e B), com vídeo de cada alongamento</small></a>` : ''}
    ${aulas.length ? '<h2>Aulas guiadas</h2>' : ''}${aulas.map(a => `
      <a class="card aula" href="#/aula/${a.id}" style="--cor:${c.cor}"><b>${esc(a.nome)}</b>
      <small>${a.nivel} · ${Math.round(duracaoAula(a) / 60)} min · ${kcalTxt(kcalAula(a))} · ${a.itens.length} exercícios × ${a.voltas} voltas</small></a>`).join('')}
    ${EXERCICIOS.some(e => e.categoria === id) ? '<h2>Exercícios</h2>' : ''}${EXERCICIOS.filter(e => e.categoria === id).map(e => `
      <a class="card linha-ex" href="#/ex/${e.id}"><span>${esc(e.nome)}</span><small>${e.segundos}s ${e.video ? '▶' : ''}</small></a>`).join('')}`;
}

function telaExercicio(id) {
  const e = ex(id); if (!e) return ir('/treinos');
  $('#app').innerHTML = `${voltar('/cat/' + e.categoria)}<h1>${esc(e.nome)}</h1>${video(e)}
    <div class="card"><b>Como fazer</b><ol>${e.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    <small>${e.segundos} segundos · ${kcalTxt(ESTADO.peso && kcalAtiv(metDe(e.categoria, 'Iniciante'), e.segundos / 60, ESTADO.peso))}</small></div>`;
}

function telaAula(id) {
  const a = AULAS.find(x => x.id === id); if (!a) return ir('/treinos');
  const c = cat(a.categoria);
  $('#app').innerHTML = `${voltar('/cat/' + a.categoria)}<h1 style="color:${c.cor}">${esc(a.nome)}</h1>
    <div class="card"><small>${a.nivel} · ${Math.round(duracaoAula(a) / 60)} min · ${kcalTxt(kcalAula(a))} · descanso de ${a.descanso}s · ${a.voltas} voltas</small>
    <ol>${a.itens.map(i => `<li>${esc(ex(i).nome)} <small>(${ex(i).segundos}s)</small></li>`).join('')}</ol></div>
    <p class="nota">Antes de começar: aqueça por alguns minutos e respeite seus limites. Sentiu dor, pare.</p>
    <button id="comecar">Começar aula</button>`;
  $('#comecar').onclick = () => { mostrarAbas(false); aulaPlayer(a); };
}

// Aula completa do YouTube: assistir junto e marcar como feita.
function telaVideoAula(id) {
  const v = va(id); if (!v) return ir(AULAS.some(a => a.id === id) ? '/aula/' + id : '/treinos'); // o alongamento do plano é aula guiada
  const c = cat(v.categoria);
  const kcal = ESTADO.peso ? kcalVideo(v, ESTADO.peso) : null;
  $('#app').innerHTML = `${voltar('/cat/' + v.categoria)}<h1 style="color:${c.cor}">${esc(v.nome)}</h1>${video(v)}
    <div class="card"><small>${esc(v.nivel)} · ${v.minutos} min · ${kcalTxt(kcal)} · canal ${esc(v.canal)}</small>
    <p class="nota"><a href="${esc(v.video)}" target="_blank" rel="noopener">Abrir no YouTube</a> se o vídeo não tocar aqui.</p></div>
    <p class="nota">Antes de começar: respeite seus limites. Sentiu dor, pare.</p>
    <button id="feita">Marcar aula como feita</button>`;
  $('#feita').onclick = async () => {
    $('#feita').disabled = true; $('#feita').textContent = 'Salvando…';
    try { await registrarFeito({ treino: v.nome, minutos: v.minutos, kcal: kcal || '' }); }
    catch (e) { $('#feita').disabled = false; $('#feita').textContent = 'Tentar de novo'; return alert('Não salvou: ' + e.message); }
    $('#app').innerHTML = `<h1>Aula concluída! 🎉</h1><div class="card"><b>${esc(v.nome)}</b>
      <p>${v.minutos} min · ${kcalTxt(kcal)}</p></div><a class="botao" href="#/plano">Ver o plano da semana</a><a class="botao sec2" href="#/">Ir para o início</a>`;
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  };
}

// Player: exercício → descanso → próximo exercício, com contagem regressiva.
function aulaPlayer(a) {
  const passos = a.sequencia.flatMap((i, n) => n ? [{ descanso: true, prox: i }, { id: i }] : [{ id: i }]);
  let k = 0, resta = 0, pausado = false, inicio = Date.now();
  const mostrar = () => {
    const p = passos[k];
    const e = ex(p.id || p.prox);
    resta = p.descanso ? a.descanso : e.segundos;
    $('#app').innerHTML = `<div class="topo"><button class="sec mini" id="sairAula">✕</button>
      <span>${passos.slice(0, k + 1).filter(x => !x.descanso).length + (p.descanso ? 1 : 0)} de ${a.sequencia.length}</span></div>
      <div class="barra"><i style="width:${k / passos.length * 100}%"></i></div>
      <p class="rotulo">${p.descanso ? 'Descanse · a seguir' : 'Agora'}</p><h1>${esc(e.nome)}</h1>
      ${video(e)}<div class="relogio" id="rel">${fmt(resta)}</div>
      ${p.descanso ? '' : `<div class="card"><ol>${e.passos.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>`}
      <div class="botoes"><button class="sec" id="pausa">${pausado ? 'Continuar' : 'Pausar'}</button><button id="pular">Pular</button></div>`;
    $('#pausa').onclick = () => { pausado = !pausado; $('#pausa').textContent = pausado ? 'Continuar' : 'Pausar'; };
    $('#pular').onclick = avancar;
    $('#sairAula').onclick = () => { if (confirm('Sair da aula?')) { clearInterval(timer); ir('/aula/' + a.id); } };
  };
  const avancar = () => { k++; k < passos.length ? mostrar() : concluir(); };
  const concluir = async () => {
    clearInterval(timer);
    const minutos = Math.max(1, Math.round((Date.now() - inicio) / 60000));
    const kcal = ESTADO.peso ? kcalAtiv(metDe(a.categoria, a.nivel), minutos, ESTADO.peso) : '';
    let erro = '';
    try { await registrarFeito({ treino: a.nome, minutos, kcal }); } catch (e) { erro = e.message; }
    $('#app').innerHTML = `<h1>Aula concluída! 🎉</h1><div class="card"><b>${esc(a.nome)}</b>
      <p>${minutos} min · ${kcalTxt(kcal)}</p>${erro ? `<p class="erro">Não salvou no histórico: ${esc(erro)}. Registre em Atividades.</p>` : ''}</div>${a.categoria === 'alongamento' ? '<a class="botao" href="#/plano">Ver o plano da semana</a><a class="botao sec2" href="#/">Ir para o início</a>' : `<a class="botao" href="#/cat/${a.categoria}">Voltar aos treinos</a>`}`;
    mostrarAbas('treinos');
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  };
  clearInterval(timer);
  timer = setInterval(() => {
    if (pausado || !$('#rel')) return;
    resta--; $('#rel').textContent = fmt(Math.max(resta, 0));
    if (resta <= 3 && resta > 0 && navigator.vibrate) navigator.vibrate(80);
    if (resta <= 0) avancar();
  }, 1000);
  mostrar();
}

// ---------- navegação (#/rota) ----------
const voltar = rota => `<a class="voltar" href="#${rota}">‹ Voltar</a>`;
function ir(rota) { location.hash.replace(/^#/, '') === rota ? render() : (location.hash = rota); }

const TELAS = {
  '': telaHoje, treinos: telaTreinos, cat: telaCategoria, ex: telaExercicio, aula: telaAula, video: telaVideoAula,
  plano: telaPlano, atividade: telaAtividade, dieta: telaDieta, indicacao: telaIndicacao, dietas: telaDietas,
  progresso: telaProgresso, meuplano: telaMeuPlano, peso: telaPeso, corpo: telaCorpo, metas: telaMetas, saude: telaSaude, relatorio: telaRelatorio,
  mais: telaMais, perfil: telaPerfil, ia: telaIA, instalar: telaInstalar, sobre: telaSobre, avatar: telaAvatar
};
// Barra de baixo: cada tela pertence a uma aba.
const ABAS = [['', 'Início', 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', ['']],
  ['treinos', 'Treinos', 'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12', ['treinos', 'cat', 'ex', 'aula', 'video', 'plano', 'atividade']],
  ['dieta', 'Comida', 'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10', ['dieta', 'indicacao', 'dietas']],
  ['progresso', 'Progresso', 'M4 19h16M6 15l4-4 3 3 5-6', ['progresso', 'meuplano', 'peso', 'corpo', 'metas', 'saude', 'relatorio']],
  ['mais', 'Mais', 'M5 12h.01M12 12h.01M19 12h.01', ['mais', 'perfil', 'ia', 'instalar', 'sobre', 'avatar']]];
function mostrarAbas(rota) {
  const nav = document.getElementById('abas');
  if (rota === false) { nav.hidden = true; document.body.classList.remove('com-abas'); return; }
  nav.hidden = false; document.body.classList.add('com-abas');
  nav.innerHTML = ABAS.map(([h, nome, d, rotas]) => `<a href="#/${h}" class="${rotas.includes(rota) ? 'on' : ''}" ${rotas.includes(rota) ? 'aria-current="page"' : ''}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${nome}</span></a>`).join('');
}
function render() {
  clearInterval(timer);
  const p = localStorage.getItem('perfil');
  if (!p) { mostrarAbas(false); return telaChave(); }
  let [, rota = '', id] = location.hash.replace(/^#/, '').split('?')[0].split('/'); // o que vem depois de ? são números de um link
  if (!TELAS[rota]) rota = '';
  mostrarAbas(rota);
  TELAS[rota](id);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
(online() ? DADOS.tudo() : Promise.resolve()).then(() => meusDados()).catch(() => {}).then(render);
carregarVideos().then(() => { if (/^#\/(cat|ex|video)\//.test(location.hash)) render(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
