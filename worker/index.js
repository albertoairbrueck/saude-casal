// Worker do Cloudflare que guarda e entrega os arquivos da área do cliente no R2.
// O navegador manda o token do Supabase; o Worker pergunta ao Supabase, COM esse token, se a pessoa
// pode ver o pedido (as regras RLS do banco decidem). Nada é apagado pelo site.
const LIMITE = 100 * 1024 * 1024; // plano grátis do Workers aceita corpo de até 100 MB

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.SITE_ORIGEM || '*',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Nome, X-Compactado, X-Sha256, X-Tamanho-Original',
      'Access-Control-Expose-Headers': 'X-Nome, X-Compactado, X-Sha256',
      'Vary': 'Origin'
    };
    const resp = (corpo, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) return resp({ erro: 'entre de novo' }, 401);
    const supa = (caminho, init = {}) => fetch(env.SUPABASE_URL + '/rest/v1/' + caminho, {
      ...init, headers: { apikey: env.SUPABASE_ANON, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...(init.headers || {}) } });
    const url = new URL(req.url);

    if (req.method === 'PUT' && url.pathname === '/arquivo') {
      const pedido = url.searchParams.get('pedido') || '';
      if (!/^[0-9a-f-]{36}$/.test(pedido)) return resp({ erro: 'pedido inválido' }, 400);
      const tamanho = Number(req.headers.get('Content-Length') || 0);
      if (!tamanho) return resp({ erro: 'arquivo vazio' }, 400);
      if (tamanho > LIMITE) return resp({ erro: 'arquivo maior que 100 MB' }, 413);
      const nome = decodeURIComponent(req.headers.get('X-Nome') || '').replace(/[\\/\u0000-\u001f]/g, '_').slice(0, 255);
      const sha = (req.headers.get('X-Sha256') || '').toLowerCase();
      const original = Number(req.headers.get('X-Tamanho-Original') || 0);
      if (!nome || !/^[0-9a-f]{64}$/.test(sha) || !(original > 0)) return resp({ erro: 'dados do arquivo incompletos' }, 400);
      const ver = await supa('pedidos?select=id,status&id=eq.' + pedido);
      const lista = ver.ok ? await ver.json() : [];
      if (!lista.length) return resp({ erro: 'pedido não encontrado' }, 404);
      if (lista[0].status === 'cancelado') return resp({ erro: 'pedido cancelado' }, 409);
      const chave = `pedidos/${pedido}/${crypto.randomUUID()}`;
      await env.ARQUIVOS.put(chave, req.body, { customMetadata: { nome: encodeURIComponent(nome), sha256: sha } });
      const ins = await supa('arquivos', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({
        pedido_id: pedido, origem: 'cliente', nome, tamanho_original: original, tamanho_guardado: tamanho,
        compactado: req.headers.get('X-Compactado') === '1', sha256: sha, chave }) });
      if (!ins.ok) { await env.ARQUIVOS.delete(chave).catch(() => {}); return resp({ erro: 'o banco recusou o arquivo' }, 403); } // sem registro, o objeto não fica órfão
      return resp({ arquivo: (await ins.json())[0] });
    }

    const m = url.pathname.match(/^\/arquivo\/([0-9a-f-]{36})$/);
    if (req.method === 'GET' && m) {
      const r = await supa('arquivos?select=nome,chave,compactado,sha256&id=eq.' + m[1]);
      const lista = r.ok ? await r.json() : [];
      if (!lista.length) return resp({ erro: 'arquivo não encontrado' }, 404);
      const obj = await env.ARQUIVOS.get(lista[0].chave);
      if (!obj) return resp({ erro: 'arquivo não está no armazenamento' }, 410);
      return new Response(obj.body, { headers: { ...cors, 'Content-Type': 'application/octet-stream', 'Cache-Control': 'private, no-store',
        'X-Nome': encodeURIComponent(lista[0].nome), 'X-Compactado': lista[0].compactado ? '1' : '0', 'X-Sha256': lista[0].sha256 } });
    }
    return resp({ erro: 'caminho inválido' }, 404);
  }
};
