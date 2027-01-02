// Testes sem navegador: rode "node testes/testar.mjs" na pasta do site.
import fs from 'fs'; import vm from 'vm'; import assert from 'assert/strict';
const raiz = new URL('..', import.meta.url).pathname;
const carregar = f => vm.runInThisContext(fs.readFileSync(raiz + f, 'utf8'), { filename: f });
globalThis.SITE = { nome: 'Teste' };
carregar('assets/js/compactar.js'); carregar('assets/js/dados.js');
let n = 0; const ok = (msg) => console.log('ok', ++n, msg);

// 1. Compactação: IFC (texto) compacta e volta igual; PDF não é recompactado.
const ifc = new TextEncoder().encode('ISO-10303-21;\n' + '#1=IFCPIPESEGMENT(\'x\',$,$,$,$,$,$,$);\n'.repeat(2000));
const p = await Compactar.preparar('modelo.ifc', ifc.buffer);
assert.ok(p.compactado && p.tamanhoGuardado < ifc.length * 0.2); ok(`IFC compactado: ${ifc.length} -> ${p.tamanhoGuardado} bytes`);
assert.deepEqual(await Compactar.abrir(p.dados, true, p.sha256), ifc); ok('IFC volta idêntico e o SHA-256 confere');
const pdf = await Compactar.preparar('planta.pdf', ifc.buffer); assert.equal(pdf.compactado, false); ok('PDF guardado sem recompactar');
const rnd = crypto.getRandomValues(new Uint8Array(4000)); const dwg = await Compactar.preparar('x.dwg', rnd.buffer);
assert.equal(dwg.compactado, false); ok('arquivo que não encolhe 10% fica como está');
await assert.rejects(Compactar.abrir(p.dados, true, 'f'.repeat(64)), /não confere/); ok('arquivo corrompido é recusado');

// 2. Fluxo completo no modo demonstração.
const mem = new Map(); const armazem = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
const D = criarDados({}, armazem); assert.equal(D.modo, 'demo');
await D.cadastrar({ nome: 'Carla', email: 'carla@x.com', senha: '12345678' });
await assert.rejects(D.criarPedido({ titulo: 'Casa' }), /não foi aprovado/); ok('cadastro novo não faz pedido antes da aprovação');
await D.sair(); await D.entrar('escritorio@exemplo.com', 'teste123');
const c = (await D.cadastros()).find(x => x.email === 'carla@x.com'); assert.equal(c.status, 'pendente');
await D.decidirCadastro(c.id, true); ok('escritório aprova o cadastro');
await D.sair(); await D.entrar('carla@x.com', '12345678');
const ped = await D.criarPedido({ titulo: 'Casa da Carla', tipo: 'Residencial' });
assert.equal((await D.pedidos()).length, 1); ok('cliente vê só o próprio pedido');
await D.enviarArquivo(ped.id, 'arq.ifc', ifc.buffer); const a2 = await D.enviarArquivo(ped.id, 'arq.ifc', ifc.buffer);
assert.equal(a2.versao, 1); ok('mesmo nome vira R01 e a R00 continua');
const b = await D.baixarArquivo(a2.id); assert.deepEqual(b.bytes, ifc); ok('download devolve o arquivo original');
await assert.rejects(D.atualizarPedido(ped.id, { status: 'entregue' }), /só o escritório/); ok('cliente não muda o status');
await assert.rejects(D.apagar(), /nada é apagado/); ok('não existe apagar');
await D.sair(); await D.entrar('cliente@exemplo.com', 'teste123');
await assert.rejects(D.pedido(ped.id), /não encontrado/); ok('outro cliente não abre o pedido da Carla');
await D.sair(); await D.entrar('escritorio@exemplo.com', 'teste123');
await D.atualizarPedido(ped.id, { status: 'entregue', previsao_entrega: '2027-02-01' });
const ent = await D.enviarArquivo(ped.id, 'prancha.pdf', ifc.buffer); assert.equal(ent.origem, 'escritorio');
const full = await D.pedido(ped.id); assert.equal(full.eventos.length, 6); ok('histórico registra pedido, envios, status, previsão e entrega');

// 3. Worker com Supabase e R2 simulados.
const { default: worker } = await import(raiz + 'worker/index.js');
const r2 = new Map(); const env = { SUPABASE_URL: 'https://s', SUPABASE_ANON: 'anon', SITE_ORIGEM: 'https://site',
  ARQUIVOS: { put: async (k, body) => r2.set(k, new Uint8Array(await new Response(body).arrayBuffer())), get: async k => r2.has(k) ? { body: r2.get(k) } : null, delete: async k => r2.delete(k) } };
const PID = '11111111-1111-1111-1111-111111111111', AID = '22222222-2222-2222-2222-222222222222';
const linhas = [];
globalThis.fetch = async (url, init = {}) => {
  const tok = init.headers.Authorization;
  if (url.includes('/pedidos?')) return new Response(JSON.stringify(tok === 'Bearer bom' ? [{ id: PID, status: 'recebido' }] : []));
  if (url.endsWith('/arquivos') && init.method === 'POST') { const r = { id: AID, ...JSON.parse(init.body) }; linhas.push(r); return new Response(JSON.stringify([r])); }
  if (url.includes('/arquivos?')) return new Response(JSON.stringify(tok === 'Bearer bom' ? linhas : []));
};
const put = tok => worker.fetch(new Request('https://w/arquivo?pedido=' + PID, { method: 'PUT', body: p.dados, headers: { Authorization: 'Bearer ' + tok, 'Content-Length': String(p.dados.length), 'X-Nome': 'modelo.ifc', 'X-Compactado': '1', 'X-Sha256': p.sha256, 'X-Tamanho-Original': String(ifc.length) } }), env);
assert.equal((await put('ruim')).status, 404); assert.equal(r2.size, 0); ok('Worker recusa quem não vê o pedido e não guarda nada');
const rp = await put('bom'); assert.equal(rp.status, 200); assert.equal(r2.size, 1); ok('Worker guarda no R2 e registra no banco');
const rg = await worker.fetch(new Request('https://w/arquivo/' + AID, { headers: { Authorization: 'Bearer bom' } }), env);
assert.deepEqual(await Compactar.abrir(await rg.arrayBuffer(), rg.headers.get('X-Compactado') === '1', rg.headers.get('X-Sha256')), ifc); ok('Worker devolve o arquivo e o navegador reabre igual');
assert.equal((await worker.fetch(new Request('https://w/arquivo/' + AID, { headers: { Authorization: 'Bearer ruim' } }), env)).status, 404); ok('Worker não entrega a quem não tem acesso');
console.log('\nTodos os', n, 'testes passaram.');
