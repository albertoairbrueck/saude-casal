const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEMO = 'Demonstração';
const ex = id => EXERCICIOS.find(e => e.id === id);
const va = id => VIDEOAULAS.find(v => v.id === id);
const GRUPOS_VA = [['Aquecimento e alongamento (antes e depois da aula)', ['Aquecimento', 'Alongamento']], ['Iniciante', ['Iniciante']], ['Intermediário', ['Intermediário']], ['Avançado', ['Avançado']]];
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
  $('#app').innerHTML = `<h1>Better Every Day</h1>
    <div class="card"><p>Digite sua chave pessoal:</p>
    <input id="k" type="password" autocomplete="off"><button id="ok">Entrar</button><p class="erro">${esc(msg)}</p>
    ${API.url ? '' : '<button class="sec" id="demo">Ver demonstração</button><p class="nota">O servidor ainda não foi configurado: a demonstração guarda tudo só neste aparelho.</p>'}</div>`;
  $('#ok').onclick = async () => {
    localStorage.setItem('chave', $('#k').value.trim());
    try {
      const r = await API.call('quem');
      if (!r.perfil) throw 0;
      localStorage.setItem('perfil', r.perfil);
      await carregarVideos();
      DADOS.cache = {}; await meusDados().catch(() => {});
      ir('');
    } catch { localStorage.clear(); telaChave('Chave inválida ou sem conexão.'); }
  };
  if ($('#demo')) $('#demo').onclick = () => { localStorage.setItem('perfil', DEMO); DADOS.cache = {}; meusDados().catch(() => {}).then(() => ir('')); };
}

function telaInicio(p) {
  const feitos = JSON.parse(localStorage.getItem('feitos') || '[]');
  $('#app').innerHTML = `<h1>Olá, ${esc(p)}!</h1>
    <a class="card menu" href="#/treinos"><b>Treinos</b><small>Pilates · Yoga · Calistenia · Boxe · Muay Thai</small></a>
    <a class="card menu" href="#/plano"><b>Plano da semana</b><small>Aulas do dia e calorias estimadas</small></a>
    <a class="card menu" href="#/dieta"><b>Alimentação</b><small>Anote o que comeu e veja as calorias</small></a>
    <a class="card menu" href="#/peso"><b>Peso e gordura</b><small>Registre a balança e veja a evolução</small></a>
    <a class="card menu" href="#/metas"><b>Metas</b><small>Data, ritmo seguro e indicação de dieta</small></a>
    <a class="card menu" href="#/perfil"><b>Meu perfil</b><small>Idade, altura, meta e ritmo</small></a>
    ${feitos.length ? `<div class="card"><b>Últimos treinos</b>${feitos.slice(-3).reverse().map(f =>
      `<p class="linha">${esc(/-/.test(f.data) ? dataBR(f.data) : f.data)} · ${esc(f.treino)} · ${f.minutos} min</p>`).join('')}</div>` : ''}
    <p class="nota">Calorias, dieta e metas do app são estimativas e não substituem orientação de médico ou nutricionista.</p>
    <button class="sec" id="sair">Sair</button>`;
  $('#sair').onclick = () => { localStorage.clear(); DADOS.cache = {}; ESTADO.peso = null; ir(''); };
}

function telaTreinos() {
  $('#app').innerHTML = `${voltar('')}<h1>Treinos</h1>` + CATEGORIAS.map(c => `
    <a class="card cat" href="#/cat/${c.id}" style="--cor:${c.cor}"><b>${esc(c.nome)}</b><small>${esc(c.desc)}</small></a>`).join('');
}

function telaCategoria(id) {
  const c = cat(id); if (!c) return ir('/treinos');
  const aulas = AULAS.filter(a => a.categoria === id);
  $('#app').innerHTML = `${voltar('/treinos')}<h1 style="color:${c.cor}">${esc(c.nome)}</h1>
    <h2>Aulas completas (YouTube)</h2>${GRUPOS_VA.map(([titulo, niveis]) => {
      const vs = VIDEOAULAS.filter(v => v.categoria === id && niveis.includes(v.nivel));
      return vs.length ? `<h3>${esc(titulo)}</h3>${vs.map((v, i) => `
      <a class="card aula" href="#/video/${v.id}" style="--cor:${c.cor}"><b>▶ ${niveis.length > 1 ? '' : `Dia ${i + 1}: `}${esc(v.nome)}</b>
      <small>${esc(v.nivel)} · ${v.minutos} min · ${kcalTxt(ESTADO.peso && kcalVideo(v, ESTADO.peso))} · ${esc(v.canal)}</small></a>`).join('')}` : '';
    }).join('')}
    <h2>Aulas guiadas</h2>${aulas.map(a => `
      <a class="card aula" href="#/aula/${a.id}" style="--cor:${c.cor}"><b>${esc(a.nome)}</b>
      <small>${a.nivel} · ${Math.round(duracaoAula(a) / 60)} min · ${kcalTxt(kcalAula(a))} · ${a.itens.length} exercícios × ${a.voltas} voltas</small></a>`).join('')}
    <h2>Exercícios</h2>${EXERCICIOS.filter(e => e.categoria === id).map(e => `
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
  $('#comecar').onclick = () => aulaPlayer(a);
}

// Aula completa do YouTube: assistir junto e marcar como feita.
function telaVideoAula(id) {
  const v = va(id); if (!v) return ir('/treinos');
  const c = cat(v.categoria);
  const kcal = ESTADO.peso ? kcalVideo(v, ESTADO.peso) : null;
  $('#app').innerHTML = `${voltar('/cat/' + v.categoria)}<h1 style="color:${c.cor}">${esc(v.nome)}</h1>${video(v)}
    <div class="card"><small>${esc(v.nivel)} · ${v.minutos} min · ${kcalTxt(kcal)} · canal ${esc(v.canal)}</small>
    <p class="nota"><a href="${esc(v.video)}" target="_blank" rel="noopener">Abrir no YouTube</a> se o vídeo não tocar aqui.</p></div>
    <p class="nota">Antes de começar: respeite seus limites. Sentiu dor, pare.</p>
    <button id="feita">Marcar aula como feita</button>`;
  $('#feita').onclick = async () => {
    await registrarFeito({ treino: v.nome, minutos: v.minutos, kcal: kcal || '' });
    $('#app').innerHTML = `<h1>Aula concluída! 🎉</h1><div class="card"><b>${esc(v.nome)}</b>
      <p>${v.minutos} min · ${kcalTxt(kcal)}</p></div><a class="botao sec2" href="#/plano">Ver o plano da semana</a><a class="botao" href="#/cat/${v.categoria}">Voltar aos treinos</a>`;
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
    await registrarFeito({ treino: a.nome, minutos, kcal });
    $('#app').innerHTML = `<h1>Aula concluída! 🎉</h1><div class="card"><b>${esc(a.nome)}</b>
      <p>${minutos} min · ${kcalTxt(kcal)}</p></div><a class="botao" href="#/cat/${a.categoria}">Voltar aos treinos</a>`;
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

function render() {
  clearInterval(timer);
  const p = localStorage.getItem('perfil');
  if (!p) return telaChave();
  const [, rota, id] = location.hash.replace(/^#/, '').split('/');
  if (rota === 'treinos') telaTreinos();
  else if (rota === 'cat') telaCategoria(id);
  else if (rota === 'ex') telaExercicio(id);
  else if (rota === 'aula') telaAula(id);
  else if (rota === 'video') telaVideoAula(id);
  else if (TELAS_SAUDE[rota]) TELAS_SAUDE[rota](id);
  else telaInicio(p);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
meusDados().catch(() => {}).then(render);
carregarVideos().then(() => { if (/^#\/(cat|ex|video)\//.test(location.hash)) render(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
