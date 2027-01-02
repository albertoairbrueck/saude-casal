// Cabeçalho e rodapé iguais em todas as páginas. A página diz em data-pagina qual item do menu marcar.
(function () {
  const S = window.SITE, raiz = document.documentElement.dataset.raiz || '';
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.esc = esc;
  const simbolo = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3v26" stroke="#2BB3C0" stroke-width="3.2" stroke-linecap="round"/><path d="M16 11l8-5M16 20l-8-5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
  window.SIMBOLO = simbolo;
  const itens = [['index.html', 'Início', 'inicio'], ['projetos.html', 'Projetos', 'projetos'], ['noticias.html', 'Notícias', 'noticias'], ['ideias.html', 'Ideias', 'ideias'], ['sobre.html', 'Sobre e contato', 'sobre']];
  const atual = document.body.dataset.pagina;
  const topo = document.createElement('header'); topo.className = 'topo';
  topo.innerHTML = `<a class="pular" href="#conteudo">Pular para o conteúdo</a><div class="wrap">
    <a class="marca" href="${raiz}index.html">${simbolo}<span>${esc(S.nome)}</span></a>
    <nav class="menu" aria-label="Principal">${itens.map(([h, t, k]) => `<a href="${raiz}${h}"${k === atual ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
    <a class="cliente" href="${raiz}cliente/index.html"${atual === 'cliente' ? ' aria-current="page"' : ''}>Área do cliente</a></nav></div>`;
  document.body.prepend(topo);
  if (!S.SUPABASE_URL) {
    const a = document.createElement('div'); a.className = 'aviso-demo';
    a.textContent = 'Versão de teste: textos e dados de exemplo. Nada aqui foi publicado.';
    topo.after(a);
  }
  const redes = [S.instagram && `<a href="https://www.instagram.com/${encodeURIComponent(S.instagram)}/" rel="noopener">Instagram</a>`, S.linkedin && `<a href="${esc(S.linkedin)}" rel="noopener">LinkedIn</a>`, S.whatsapp && `<a href="https://wa.me/${encodeURIComponent(S.whatsapp)}" rel="noopener">WhatsApp</a>`].filter(Boolean).join(' · ');
  const rod = document.createElement('footer'); rod.className = 'rodape';
  rod.innerHTML = `<div class="wrap solta" style="justify-content:space-between"><div><strong>${esc(S.nome)}</strong> · ${esc(S.slogan)}<br>${esc(S.cidade)} · <a href="mailto:${esc(S.email)}">${esc(S.email)}</a>${S.registro ? '<br>' + esc(S.responsavel) + ' · ' + esc(S.registro) : ''}</div><div>${redes}</div></div>`;
  document.body.append(rod);
})();

// Lê um arquivo de conteudo/ (JSON). As páginas abertas usam isto para listar notícias, projetos e ideias.
async function lerConteudo(nome) {
  const raiz = document.documentElement.dataset.raiz || '';
  const r = await fetch(raiz + 'conteudo/' + nome + '.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('não achei conteudo/' + nome + '.json');
  return (await r.json()).sort((a, b) => String(b.data).localeCompare(String(a.data)));
}
function dataBR(iso) { const [a, m, d] = String(iso).slice(0, 10).split('-'); return d ? `${d}/${m}/${a}` : ''; }
function cartaoItem(i, pagina) {
  return `<article class="cartao">${i.etiqueta ? `<span class="etiqueta">${esc(i.etiqueta)}</span>` : ''}
    <h3 style="margin-top:8px"><a href="${pagina}?id=${encodeURIComponent(i.id)}">${esc(i.titulo)}</a></h3>
    <p class="meta">${dataBR(i.data)}${i.local ? ' · ' + esc(i.local) : ''}</p><p>${esc(i.resumo)}</p></article>`;
}
// Lista ou, com ?id=, mostra um item. Texto do corpo: parágrafos separados por linha em branco.
async function paginaDeConteudo(nome, alvo) {
  const el = document.getElementById(alvo), id = new URLSearchParams(location.search).get('id');
  try {
    const itens = await lerConteudo(nome);
    if (id) {
      const i = itens.find(x => x.id === id);
      if (!i) { el.innerHTML = '<p class="vazio">Não encontrei este item.</p>'; return; }
      document.title = i.titulo + ' · ' + SITE.nome;
      el.innerHTML = `<article class="post"><p><a href="?">← Voltar</a></p>${i.imagem ? `<img class="capa" src="${esc(i.imagem)}" alt="${esc(i.alt || '')}">` : ''}
        ${i.etiqueta ? `<span class="etiqueta">${esc(i.etiqueta)}</span>` : ''}<h1 style="margin-top:10px">${esc(i.titulo)}</h1>
        <p class="mudo">${dataBR(i.data)}${i.local ? ' · ' + esc(i.local) : ''}</p>
        ${String(i.corpo || i.resumo).split(/\n\s*\n/).map(p => `<p>${esc(p)}</p>`).join('')}</article>`;
      return;
    }
    el.innerHTML = itens.length ? `<div class="grade">${itens.map(i => cartaoItem(i, nome + '.html')).join('')}</div>` : '<p class="vazio">Nada publicado ainda.</p>';
  } catch (e) { el.innerHTML = `<p class="vazio">Não consegui carregar: ${esc(e.message)}</p>`; }
}
