// Área do cliente: telas. Os dados vêm de Dados.* (assets/js/dados.js).
const $ = s => document.querySelector(s), app = $('#app');
const ACEITOS = '.pdf,.dwg,.dxf,.rvt,.ifc,.ifczip,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.jpg,.jpeg,.png';
const LIMITE_MB = 100; // o Worker do Cloudflare grátis aceita até 100 MB por envio
let eu = null;
const ROTULO = { ...STATUS_PEDIDO, pendente: 'Aguardando', aprovado: 'Aprovado', recusado: 'Recusado' };
const selo = s => `<span class="st st-${esc(s)}">${esc(ROTULO[s] || s)}</span>`;
const dt = iso => iso ? new Date(iso).toLocaleDateString('pt-BR') : '—';
const dh = iso => iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '';
function falha(e, onde = '#msg') { const m = $(onde); if (m) { m.className = 'erro'; m.textContent = 'Não deu certo: ' + e.message; } else alert(e.message); }

async function iniciar() {
  try { eu = await Dados.sessao(); } catch { eu = null; }
  window.onhashchange = rota; rota();
}
function rota() {
  if (!eu) return telaEntrada();
  if (eu.status !== 'aprovado' && eu.papel !== 'admin') return telaEspera();
  const [, r, id] = location.hash.split('/');
  if (r === 'pedido' && id) return telaPedido(id);
  if (r === 'novo' && eu.papel === 'cliente') return telaNovo();
  if (r === 'cadastros' && eu.papel === 'admin') return telaCadastros();
  return telaPainel();
}
const cabecalho = titulo => `<div class="solta" style="justify-content:space-between;margin-bottom:14px"><h1 style="margin:0">${titulo}</h1>
  <div class="solta"><span class="mudo">${esc(eu.nome)}${eu.papel === 'admin' ? ' · escritório' : ''}</span><button class="botao linha pequeno" id="sair">Sair</button></div></div>`;
function ligarSair() { $('#sair').onclick = async () => { await Dados.sair(); eu = null; location.hash = ''; rota(); }; }

function telaEntrada(aba = 'entrar') {
  const demo = Dados.modo === 'demo';
  app.innerHTML = `<div style="max-width:520px;margin:0 auto">
    <h1>Área do cliente</h1><p class="mudo">Envie os arquivos da obra, acompanhe as datas e baixe as entregas. Nada do que você envia é apagado.</p>
    <div class="abas" role="tablist"><button role="tab" aria-selected="${aba === 'entrar'}" id="a-entrar">Entrar</button><button role="tab" aria-selected="${aba === 'criar'}" id="a-criar">Criar cadastro</button></div>
    <div class="cartao">${aba === 'entrar' ? `<form class="campos" id="f">
      <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
      <label>Senha<input name="senha" type="password" autocomplete="current-password" required></label>
      <button class="botao">Entrar</button><p id="msg" role="status"></p></form>` : `<form class="campos" id="f">
      <label>Nome<input name="nome" autocomplete="name" required></label>
      <label>Empresa ou escritório (opcional)<input name="empresa" autocomplete="organization"></label>
      <label>Telefone (opcional)<input name="telefone" type="tel" autocomplete="tel"></label>
      <label>E-mail<input name="email" type="email" autocomplete="email" required></label>
      <label>Senha (8 caracteres ou mais)<input name="senha" type="password" autocomplete="new-password" minlength="8" required></label>
      <button class="botao">Pedir acesso</button><p class="mudo">O escritório confere e aprova o seu cadastro antes do primeiro pedido.</p><p id="msg" role="status"></p></form>`}</div>
    ${demo ? `<div class="cartao" style="margin-top:16px"><strong>Demonstração</strong><p class="mudo">Entre com um dos usuários de exemplo (senha teste123). Os dados ficam só neste navegador.</p>
      <div class="solta"><button class="botao pequeno" data-demo="cliente@exemplo.com">Entrar como cliente</button><button class="botao pequeno" data-demo="escritorio@exemplo.com">Entrar como escritório</button><button class="botao linha pequeno" id="zerar">Recomeçar a demonstração</button></div></div>` : ''}</div>`;
  $('#a-entrar').onclick = () => telaEntrada('entrar'); $('#a-criar').onclick = () => telaEntrada('criar');
  $('#f').onsubmit = async ev => {
    ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target)); const b = ev.target.querySelector('button'); b.disabled = true;
    try { eu = aba === 'entrar' ? await Dados.entrar(d.email, d.senha) : await Dados.cadastrar(d); location.hash = ''; rota(); } catch (e) { falha(e); b.disabled = false; }
  };
  app.querySelectorAll('[data-demo]').forEach(b => b.onclick = async () => { eu = await Dados.entrar(b.dataset.demo, 'teste123'); location.hash = ''; rota(); });
  const z = $('#zerar'); if (z) z.onclick = async () => { await Dados.zerarDemo(); telaEntrada(); };
}

function telaEspera() {
  app.innerHTML = cabecalho('Cadastro recebido') + `<div class="cartao">${eu.status === 'recusado'
    ? '<p>O escritório não aprovou este cadastro. Se foi engano, fale pelo e-mail do rodapé.</p>'
    : '<p>Obrigado! O escritório vai conferir o seu cadastro. Assim que for aprovado, você já pode fazer o primeiro pedido por aqui.</p>'}</div>`;
  ligarSair();
}

async function telaPainel() {
  const adm = eu.papel === 'admin';
  app.innerHTML = cabecalho(adm ? 'Painel do escritório' : 'Meus pedidos') + '<p class="mudo" id="carregando">Carregando…</p>';
  ligarSair();
  try {
    const lista = await Dados.pedidos();
    let extra = '';
    if (adm) {
      const cads = await Dados.cadastros(), pend = cads.filter(c => c.status === 'pendente').length;
      extra = `<div class="grade" style="margin-bottom:18px">
        <div class="cartao"><div class="mudo">Pedidos abertos</div><strong style="font-size:28px">${lista.filter(p => !['entregue', 'cancelado'].includes(p.status)).length}</strong></div>
        <div class="cartao"><div class="mudo">Cadastros para aprovar</div><strong style="font-size:28px">${pend}</strong><br><a href="#/cadastros">Ver cadastros</a></div></div>`;
    }
    $('#carregando')?.remove();
    app.insertAdjacentHTML('beforeend', extra + (adm ? '' : '<p><a class="botao agua" href="#/novo">Novo pedido</a></p>') + (lista.length ? `<table class="lista"><thead><tr><th>Pedido</th>${adm ? '<th>Cliente</th>' : ''}<th>Status</th><th>Previsão</th><th>Criado</th></tr></thead><tbody>
      ${lista.map(p => `<tr><td><a href="#/pedido/${encodeURIComponent(p.id)}">${esc(p.titulo)}</a><div class="mudo">${esc(p.tipo)} ${p.local_obra ? '· ' + esc(p.local_obra) : ''}</div></td>${adm ? `<td>${esc(p.cliente?.nome)}<div class="mudo">${esc(p.cliente?.empresa)}</div></td>` : ''}<td>${selo(p.status)}</td><td>${dt(p.previsao_entrega)}</td><td>${dt(p.criado_em)}</td></tr>`).join('')}</tbody></table>`
      : `<p class="vazio">${adm ? 'Nenhum pedido ainda.' : 'Você ainda não fez nenhum pedido.'}</p>`));
  } catch (e) { $('#carregando')?.remove(); app.insertAdjacentHTML('beforeend', `<p class="erro">${esc(e.message)}</p>`); }
}

function telaNovo() {
  app.innerHTML = cabecalho('Novo pedido') + `<div class="cartao" style="max-width:640px"><form class="campos" id="f">
    <label>Nome da obra ou do pedido<input name="titulo" required placeholder="Ex.: Casa da família Silva"></label>
    <label>Tipo<select name="tipo"><option>Residencial</option><option>Residencial multifamiliar</option><option>Comercial</option><option>Reforma</option><option>Outro</option></select></label>
    <label>Cidade da obra<input name="local_obra" placeholder="Ex.: Curitiba, PR"></label>
    <label>O que precisa<textarea name="descricao" placeholder="Ex.: água fria, água quente (aquecedor a gás), esgoto e pluvial"></textarea></label>
    <label>Data em que gostaria de receber<input name="prazo_desejado" type="date"></label>
    <div class="solta"><button class="botao">Criar pedido</button><a href="#/">Cancelar</a></div><p id="msg" role="status"></p>
    <p class="mudo">Depois de criar, você envia a arquitetura (PDF, DWG, RVT ou IFC) na página do pedido.</p></form></div>`;
  ligarSair();
  $('#f').onsubmit = async ev => { ev.preventDefault(); try { const p = await Dados.criarPedido(Object.fromEntries(new FormData(ev.target))); location.hash = '#/pedido/' + p.id; } catch (e) { falha(e); } };
}

function tabelaArquivos(arqs, vazio) {
  if (!arqs.length) return `<p class="vazio">${vazio}</p>`;
  const grupos = {}; arqs.forEach(a => (grupos[a.nome] ||= []).push(a));
  return `<table class="lista"><thead><tr><th>Arquivo</th><th>Versão</th><th>Tamanho</th><th>Enviado</th><th></th></tr></thead><tbody>${Object.values(grupos).map(vs => vs.sort((a, b) => b.versao - a.versao).map((a, i) =>
    `<tr${i ? ' class="mudo"' : ''}><td>${i ? '↳ versão anterior' : '<strong>' + esc(a.nome) + '</strong>'}</td><td>${rev(a.versao)}</td>
    <td>${Compactar.tamanho(a.tamanho_original)}${a.compactado ? `<div class="mudo">guardado: ${Compactar.tamanho(a.tamanho_guardado)}</div>` : ''}</td>
    <td>${dh(a.criado_em)}<div class="mudo">${esc(a.enviado_por || '')}</div></td><td><button class="botao linha pequeno" data-baixar="${esc(a.id)}">Baixar</button></td></tr>`).join('')).join('')}</tbody></table>`;
}

async function telaPedido(id) {
  const adm = eu.papel === 'admin';
  app.innerHTML = cabecalho('Pedido') + '<p class="mudo">Carregando…</p>'; ligarSair();
  let p; try { p = await Dados.pedido(id); } catch (e) { app.innerHTML = cabecalho('Pedido') + `<p class="erro">${esc(e.message)}</p><p><a href="#/">Voltar</a></p>`; return ligarSair(); }
  const doCliente = p.arquivos.filter(a => a.origem === 'cliente'), entregas = p.arquivos.filter(a => a.origem === 'escritorio');
  const economia = p.arquivos.reduce((s, a) => s + (a.tamanho_original - a.tamanho_guardado), 0);
  app.innerHTML = cabecalho(esc(p.titulo)) + `<p><a href="#/">← Todos os pedidos</a></p>
  <div class="grade"><div class="cartao"><div class="mudo">Status</div>${selo(p.status)}</div>
    <div class="cartao"><div class="mudo">Previsão de entrega</div><strong>${dt(p.previsao_entrega)}</strong></div>
    <div class="cartao"><div class="mudo">Data desejada</div><strong>${dt(p.prazo_desejado)}</strong></div>
    ${adm ? `<div class="cartao"><div class="mudo">Cliente</div><strong>${esc(p.cliente?.nome)}</strong><div class="mudo">${esc(p.cliente?.email || '')} ${esc(p.cliente?.telefone || '')}</div></div>` : ''}</div>
  ${p.descricao ? `<p style="margin-top:14px">${esc(p.descricao)}</p>` : ''}
  ${adm ? `<div class="cartao" style="margin-top:16px"><h3>Atualizar</h3><form class="solta" id="fa">
    <label>Status<select name="status">${Object.entries(STATUS_PEDIDO).map(([k, t]) => `<option value="${k}"${k === p.status ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <label>Previsão<input type="date" name="previsao_entrega" value="${esc(String(p.previsao_entrega || '').slice(0, 10))}"></label>
    <button class="botao pequeno" style="align-self:end">Salvar</button><span id="msga" role="status"></span></form></div>` : ''}
  <section style="margin-top:22px"><h2>${adm ? 'Entregas do escritório' : 'Entregas'}</h2>${tabelaArquivos(entregas, 'Nenhuma entrega ainda.')}</section>
  <section style="margin-top:22px"><h2>${adm ? 'Arquivos do cliente' : 'Seus arquivos'}</h2>${tabelaArquivos(doCliente, 'Nenhum arquivo enviado ainda.')}</section>
  ${p.status !== 'cancelado' ? `<div class="cartao" style="margin-top:16px"><h3>${adm ? 'Enviar entrega' : 'Enviar arquivos'}</h3>
    <p class="mudo">PDF, DWG, DXF, RVT, IFC, DOC, XLS e outros, até ${LIMITE_MB} MB cada. Se enviar um arquivo com o mesmo nome, ele vira uma nova versão (R01, R02…) e o anterior continua guardado.</p>
    <div class="solta"><input type="file" id="arq" multiple accept="${ACEITOS}" style="max-width:360px"><button class="botao pequeno" id="enviar">Enviar</button></div><p id="msg" role="status"></p></div>` : ''}
  <section style="margin-top:22px"><h2>Histórico</h2>${p.eventos.length ? `<ul class="linha-tempo">${p.eventos.map(e => `<li><strong>${esc(e.texto)}</strong><br><span class="mudo">${dh(e.quando)} · ${esc(e.quem)}</span></li>`).join('')}</ul>` : '<p class="vazio">Sem registros.</p>'}
  ${economia > 0 ? `<p class="mudo">A compactação economizou ${Compactar.tamanho(economia)} neste pedido.</p>` : ''}</section>`;
  ligarSair();
  app.querySelectorAll('[data-baixar]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { const { nome, bytes } = await Dados.baixarArquivo(b.dataset.baixar); const url = URL.createObjectURL(new Blob([bytes])); const a = document.createElement('a'); a.href = url; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); }
    catch (e) { alert('Não deu para baixar: ' + e.message); }
    b.disabled = false;
  });
  const env = $('#enviar');
  if (env) env.onclick = async () => {
    const files = [...$('#arq').files];
    if (!files.length) return falha(new Error('escolha pelo menos um arquivo'));
    const grande = files.find(f => f.size > LIMITE_MB * 1048576);
    if (grande) return falha(new Error(`${grande.name} passa de ${LIMITE_MB} MB; envie compactado em .zip ou dividido`));
    env.disabled = true; $('#msg').className = 'mudo';
    try { for (const [i, f] of files.entries()) { $('#msg').textContent = `Enviando ${i + 1} de ${files.length}: ${f.name}…`; await Dados.enviarArquivo(p.id, f.name, f); } telaPedido(p.id); }
    catch (e) { falha(e); env.disabled = false; }
  };
  const fa = $('#fa');
  if (fa) fa.onsubmit = async ev => { ev.preventDefault(); try { await Dados.atualizarPedido(p.id, Object.fromEntries(new FormData(fa))); telaPedido(p.id); } catch (e) { falha(e, '#msga'); } };
}

async function telaCadastros() {
  app.innerHTML = cabecalho('Cadastros') + '<p><a href="#/">← Painel</a></p><div id="lista"><p class="mudo">Carregando…</p></div>'; ligarSair();
  const cads = await Dados.cadastros();
  $('#lista').innerHTML = cads.length ? `<table class="lista"><thead><tr><th>Pessoa</th><th>Contato</th><th>Status</th><th></th></tr></thead><tbody>${cads.map(c => `<tr>
    <td><strong>${esc(c.nome)}</strong><div class="mudo">${esc(c.empresa)}</div></td><td>${esc(c.email)}<div class="mudo">${esc(c.telefone)}</div></td><td>${selo(c.status)}</td>
    <td class="solta">${c.status !== 'aprovado' ? `<button class="botao pequeno" data-sim="${esc(c.id)}">Aprovar</button>` : ''}${c.status !== 'recusado' ? `<button class="botao linha pequeno" data-nao="${esc(c.id)}">Recusar</button>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="vazio">Nenhum cadastro.</p>';
  app.querySelectorAll('[data-sim],[data-nao]').forEach(b => b.onclick = async () => { await Dados.decidirCadastro(b.dataset.sim || b.dataset.nao, !!b.dataset.sim); telaCadastros(); });
}
iniciar();
