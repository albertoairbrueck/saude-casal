// Camada de dados da área do cliente. As telas só chamam Dados.*; trocar de servidor muda só este arquivo.
// Sem SITE.SUPABASE_URL: modo demonstração (localStorage + IndexedDB, só neste navegador).
// Com SITE.SUPABASE_URL: Supabase (login, banco com regras por pessoa) + Worker do Cloudflare (arquivos no R2).
(function (g) {
  const STATUS_PEDIDO = { recebido: 'Recebido', em_andamento: 'Em andamento', entregue: 'Entregue', cancelado: 'Cancelado' };
  const rev = n => 'R' + String(n).padStart(2, '0');
  const agora = () => new Date().toISOString();
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  // ---------------- modo demonstração ----------------
  function Demo(armazem) {
    const CHAVE = 'escritorio-demo-v1';
    const mem = new Map(), memoria = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
    let ls = armazem; if (!ls) { try { g.localStorage.setItem('t', '1'); g.localStorage.removeItem('t'); ls = g.localStorage; } catch { ls = memoria; } }
    const blobs = new Map(); // arquivos da sessão; no navegador também vão para o IndexedDB
    const semente = () => {
      const t = '2027-01-02T12:00:00.000Z';
      const adm = { id: 'u-adm', email: 'escritorio@exemplo.com', senha: 'teste123', nome: 'Escritório (você)', empresa: SITE_NOME(), telefone: '', papel: 'admin', status: 'aprovado', criado_em: t };
      const cli = { id: 'u-cli', email: 'cliente@exemplo.com', senha: 'teste123', nome: 'Ana Exemplo', empresa: 'Arquitetura Exemplo', telefone: '(41) 90000-0000', papel: 'cliente', status: 'aprovado', criado_em: t };
      const nov = { id: 'u-nov', email: 'nova@exemplo.com', senha: 'teste123', nome: 'Bruno Exemplo', empresa: 'Construtora Exemplo', telefone: '', papel: 'cliente', status: 'pendente', criado_em: t };
      const ped = { id: 'p-1', cliente_id: 'u-cli', titulo: 'Casa térrea de 120 m² (exemplo)', tipo: 'Residencial', local_obra: 'Curitiba, PR', descricao: 'Água fria, quente, esgoto e pluvial. Aquecedor a gás.', prazo_desejado: '2027-02-15', previsao_entrega: '2027-02-10', status: 'em_andamento', criado_em: t };
      return { usuarios: [adm, cli, nov], pedidos: [ped], arquivos: [], eventos: [
        { id: uid(), pedido_id: 'p-1', quando: t, quem: 'Ana Exemplo', texto: 'Pedido criado' },
        { id: uid(), pedido_id: 'p-1', quando: t, quem: 'Escritório (você)', texto: 'Status: Em andamento' }], sessao: null };
    };
    const ler = () => { try { return JSON.parse(ls.getItem(CHAVE)) || semente(); } catch { return semente(); } };
    let db = ler();
    const salvar = () => { try { ls.setItem(CHAVE, JSON.stringify(db)); } catch { /* sem espaço: segue só na memória */ } };
    const eu = () => db.usuarios.find(u => u.id === db.sessao) || null;
    const publico = u => u && (({ senha, ...r }) => r)(u);
    const exigir = () => { const u = eu(); if (!u) throw new Error('entre de novo'); return u; };
    const admin = () => { const u = exigir(); if (u.papel !== 'admin') throw new Error('só o escritório pode fazer isso'); return u; };
    const podeVer = (u, p) => p && (u.papel === 'admin' || (p.cliente_id === u.id && u.status === 'aprovado'));
    const evento = (pedido_id, quem, texto) => db.eventos.push({ id: uid(), pedido_id, quando: agora(), quem, texto });
    // IndexedDB guarda os arquivos entre visitas; sem ele (testes), ficam só na memória.
    const idb = () => new Promise(ok => { try { if (!g.indexedDB) return ok(null); const r = g.indexedDB.open('escritorio-demo-arquivos', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
    async function guardarBlob(chave, bytes) { blobs.set(chave, bytes); const d = await idb(); if (d) await new Promise((ok, e) => { const t = d.transaction('a', 'readwrite'); t.objectStore('a').put(bytes, chave); t.oncomplete = ok; t.onerror = () => e(t.error); }); }
    async function lerBlob(chave) { if (blobs.has(chave)) return blobs.get(chave); const d = await idb(); if (!d) return null; return new Promise((ok, e) => { const r = d.transaction('a').objectStore('a').get(chave); r.onsuccess = () => ok(r.result || null); r.onerror = () => e(r.error); }); }
    return {
      modo: 'demo',
      async sessao() { const u = eu(); return u ? publico(u) : null; },
      async entrar(email, senha) {
        const u = db.usuarios.find(x => x.email === String(email).trim().toLowerCase() && x.senha === senha);
        if (!u) throw new Error('e-mail ou senha errados');
        db.sessao = u.id; salvar(); return publico(u);
      },
      async cadastrar({ nome, empresa, telefone, email, senha }) {
        email = String(email || '').trim().toLowerCase();
        if (!nome || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('preencha nome e um e-mail válido');
        if (String(senha || '').length < 8) throw new Error('a senha precisa de 8 caracteres ou mais');
        if (db.usuarios.some(u => u.email === email)) throw new Error('já existe cadastro com este e-mail');
        const u = { id: uid(), email, senha, nome, empresa: empresa || '', telefone: telefone || '', papel: 'cliente', status: 'pendente', criado_em: agora() };
        db.usuarios.push(u); db.sessao = u.id; salvar(); return publico(u);
      },
      async sair() { db.sessao = null; salvar(); },
      async cadastros() { admin(); return db.usuarios.filter(u => u.papel === 'cliente').map(publico); },
      async decidirCadastro(id, aprovar) {
        const a = admin(), u = db.usuarios.find(x => x.id === id && x.papel === 'cliente');
        if (!u) throw new Error('cadastro não encontrado');
        u.status = aprovar ? 'aprovado' : 'recusado'; salvar(); return publico(u);
      },
      async pedidos() {
        const u = exigir();
        return db.pedidos.filter(p => podeVer(u, p)).map(p => ({ ...p, cliente: publico(db.usuarios.find(x => x.id === p.cliente_id)) })).sort((a, b) => b.criado_em.localeCompare(a.criado_em));
      },
      async criarPedido(d) {
        const u = exigir();
        if (u.papel !== 'cliente' || u.status !== 'aprovado') throw new Error('seu cadastro ainda não foi aprovado');
        if (!String(d.titulo || '').trim()) throw new Error('dê um nome ao pedido');
        const p = { id: uid(), cliente_id: u.id, titulo: d.titulo.trim(), tipo: d.tipo || '', local_obra: d.local_obra || '', descricao: d.descricao || '', prazo_desejado: d.prazo_desejado || '', previsao_entrega: '', status: 'recebido', criado_em: agora() };
        db.pedidos.push(p); evento(p.id, u.nome, 'Pedido criado'); salvar(); return p;
      },
      async pedido(id) {
        const u = exigir(), p = db.pedidos.find(x => x.id === id);
        if (!podeVer(u, p)) throw new Error('pedido não encontrado');
        return { ...p, cliente: publico(db.usuarios.find(x => x.id === p.cliente_id)),
          arquivos: db.arquivos.filter(a => a.pedido_id === id).sort((a, b) => b.criado_em.localeCompare(a.criado_em)),
          eventos: db.eventos.filter(e => e.pedido_id === id).sort((a, b) => b.quando.localeCompare(a.quando)) };
      },
      async atualizarPedido(id, { status, previsao_entrega }) {
        const a = admin(), p = db.pedidos.find(x => x.id === id);
        if (!p) throw new Error('pedido não encontrado');
        if (status && status !== p.status) { if (!STATUS_PEDIDO[status]) throw new Error('status inválido'); p.status = status; evento(id, a.nome, 'Status: ' + STATUS_PEDIDO[status]); }
        if (previsao_entrega !== undefined && previsao_entrega !== p.previsao_entrega) { p.previsao_entrega = previsao_entrega; evento(id, a.nome, 'Previsão de entrega: ' + (previsao_entrega || 'sem data')); }
        salvar(); return p;
      },
      async enviarArquivo(pedidoId, nome, conteudo) {
        const u = exigir(), p = db.pedidos.find(x => x.id === pedidoId);
        if (!podeVer(u, p)) throw new Error('pedido não encontrado');
        const origem = u.papel === 'admin' ? 'escritorio' : 'cliente';
        const pr = await g.Compactar.preparar(nome, conteudo);
        const versao = db.arquivos.filter(a => a.pedido_id === pedidoId && a.nome === nome && a.origem === origem).length;
        const a = { id: uid(), pedido_id: pedidoId, origem, nome, versao, tamanho_original: pr.tamanhoOriginal, tamanho_guardado: pr.tamanhoGuardado, compactado: pr.compactado, sha256: pr.sha256, chave: 'pedidos/' + pedidoId + '/' + uid(), enviado_por: u.nome, criado_em: agora() };
        await guardarBlob(a.chave, pr.dados);
        db.arquivos.push(a); evento(pedidoId, u.nome, `${origem === 'escritorio' ? 'Entrega' : 'Arquivo'}: ${nome} ${rev(versao)}`); salvar(); return a;
      },
      async baixarArquivo(id) {
        const u = exigir(), a = db.arquivos.find(x => x.id === id);
        if (!a || !podeVer(u, db.pedidos.find(p => p.id === a.pedido_id))) throw new Error('arquivo não encontrado');
        const bytes = await lerBlob(a.chave);
        if (!bytes) throw new Error('na demonstração, o arquivo só fica no navegador onde foi enviado');
        return { nome: a.nome, bytes: await g.Compactar.abrir(bytes, a.compactado, a.sha256) };
      },
      async apagar() { throw new Error('nada é apagado: cada envio fica guardado como uma versão'); },
      async zerarDemo() { db = semente(); salvar(); blobs.clear(); }
    };
  }

  // ---------------- Supabase + Worker (R2) ----------------
  function Supa(S) {
    let cli;
    const sb = async () => cli || (cli = (await import('https://esm.sh/@supabase/supabase-js@2')).createClient(S.SUPABASE_URL, S.SUPABASE_ANON));
    const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    const token = async () => { const { data } = await (await sb()).auth.getSession(); if (!data.session) throw new Error('entre de novo'); return data.session.access_token; };
    async function meuPerfil() {
      const c = await sb(), { data } = await c.auth.getUser();
      if (!data.user) return null;
      return ok(await c.from('perfis').select('*').eq('id', data.user.id).single());
    }
    return {
      modo: 'supabase',
      sessao: meuPerfil,
      async entrar(email, senha) { ok(await (await sb()).auth.signInWithPassword({ email, password: senha })); return meuPerfil(); },
      async cadastrar({ nome, empresa, telefone, email, senha }) {
        ok(await (await sb()).auth.signUp({ email, password: senha, options: { data: { nome, empresa, telefone } } }));
        return meuPerfil();
      },
      async sair() { await (await sb()).auth.signOut(); },
      async cadastros() { return ok(await (await sb()).from('perfis').select('*').eq('papel', 'cliente').order('criado_em', { ascending: false })); },
      async decidirCadastro(id, aprovar) { return ok(await (await sb()).from('perfis').update({ status: aprovar ? 'aprovado' : 'recusado' }).eq('id', id).select().single()); },
      async pedidos() { return ok(await (await sb()).from('pedidos').select('*, cliente:perfis(nome,empresa,email)').order('criado_em', { ascending: false })); },
      async criarPedido(d) { const p = await meuPerfil(); return ok(await (await sb()).from('pedidos').insert({ ...d, cliente_id: p.id }).select().single()); },
      async pedido(id) {
        const c = await sb();
        const p = ok(await c.from('pedidos').select('*, cliente:perfis(nome,empresa,email,telefone)').eq('id', id).single());
        p.arquivos = ok(await c.from('arquivos').select('*').eq('pedido_id', id).order('criado_em', { ascending: false }));
        p.eventos = ok(await c.from('eventos').select('*').eq('pedido_id', id).order('quando', { ascending: false }));
        return p;
      },
      async atualizarPedido(id, campos) { return ok(await (await sb()).from('pedidos').update(campos).eq('id', id).select().single()); },
      async enviarArquivo(pedidoId, nome, conteudo) {
        const pr = await g.Compactar.preparar(nome, conteudo);
        const r = await fetch(S.ARQUIVOS_URL + '/arquivo?pedido=' + encodeURIComponent(pedidoId), {
          method: 'PUT', body: pr.dados, headers: { Authorization: 'Bearer ' + await token(),
            'X-Nome': encodeURIComponent(nome), 'X-Compactado': pr.compactado ? '1' : '0', 'X-Sha256': pr.sha256, 'X-Tamanho-Original': String(pr.tamanhoOriginal) } });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.erro || 'não consegui enviar o arquivo');
        return j.arquivo;
      },
      async baixarArquivo(id) {
        const r = await fetch(S.ARQUIVOS_URL + '/arquivo/' + encodeURIComponent(id), { headers: { Authorization: 'Bearer ' + await token() } });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || 'não consegui baixar');
        return { nome: decodeURIComponent(r.headers.get('X-Nome') || 'arquivo'), bytes: await g.Compactar.abrir(await r.arrayBuffer(), r.headers.get('X-Compactado') === '1', r.headers.get('X-Sha256')) };
      },
      async apagar() { throw new Error('nada é apagado: cada envio fica guardado como uma versão'); }
    };
  }
  function SITE_NOME() { return (g.SITE && g.SITE.nome) || 'Escritório'; }
  g.criarDados = (S, armazem) => (S && S.SUPABASE_URL ? Supa(S) : Demo(armazem));
  g.STATUS_PEDIDO = STATUS_PEDIDO; g.rev = rev;
  if (g.SITE) g.Dados = g.criarDados(g.SITE);
})(typeof window !== 'undefined' ? window : globalThis);
