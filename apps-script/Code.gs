// Cole no Apps Script da planilha. Em Configurações do projeto > Propriedades do script,
// crie uma chave por pessoa: CHAVE_Alberto e CHAVE_Marjory (senhas diferentes).
// Depois rode protegerChaves() uma vez pelo editor: ela troca cada CHAVE_ por HASH_ (a senha deixa de
// ficar escrita nas Propriedades). Quem ainda tiver CHAVE_ também é convertido sozinho no primeiro login.
// Erros de chave: depois de 20 tentativas erradas em 15 minutos, o servidor recusa todos por 15 minutos.
// Para estimar comida por foto, crie também GEMINI_API_KEY com a chave grátis do Google AI Studio
// e rode testarGemini uma vez pelo editor (autoriza o acesso à internet e confere a chave).
// Cada pessoa só lê, grava e apaga as linhas do próprio perfil: o perfil vem da chave, nunca do app.
const ABAS = {
  Perfis: ['perfil', 'idade', 'altura_m', 'peso_kg', 'meta_kg', 'nivel', 'sexo', 'data_meta', 'atividade', 'ritmo', 'data', 'id', 'kcal_meta'],
  Agua: ['data', 'perfil', 'ml', 'id'],
  Refeicoes: ['data', 'perfil', 'descricao', 'kcal', 'refeicao', 'qtd', 'id', 'alimento', 'unidade', 'prot'],
  Alimentos: ['nome', 'porcao', 'kcal', 'perfil', 'id', 'prot'],
  Exercicios: ['id', 'nome', 'categoria', 'segundos', 'kcal_min', 'video'],
  Semana: ['perfil', 'dia', 'exercicios'],
  Feitos: ['data', 'perfil', 'treino', 'minutos', 'kcal', 'tipo', 'intensidade', 'id'],
  Medidas: ['data', 'perfil', 'peso_kg', 'gordura_pct', 'id', 'musculo_kg', 'visceral', 'agua_pct', 'ossea_kg', 'tmb_kcal', 'idade_metabolica'],
  Corpo: ['data', 'perfil', 'cintura_cm', 'quadril_cm', 'pescoco_cm', 'abdomen_cm', 'braco_cm', 'coxa_cm', 'id'],
  Saude: ['data', 'hora', 'perfil', 'tipo', 'valor1', 'valor2', 'texto', 'obs', 'id']
};
const PESSOAIS = ['Perfis', 'Agua', 'Refeicoes', 'Alimentos', 'Semana', 'Feitos', 'Medidas', 'Corpo', 'Saude']; // têm coluna perfil

// Rode pelo editor depois de colar este código (pode rodar de novo): cria as abas e acrescenta colunas que faltarem.
function configurar() {
  const ss = SpreadsheetApp.getActive();
  Object.entries(ABAS).forEach(([nome, cab]) => {
    const sh = ss.getSheetByName(nome) || ss.insertSheet(nome);
    if (sh.getLastRow() === 0) return sh.appendRow(cab);
    const atual = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    cab.filter(c => !atual.includes(c)).forEach(c => sh.getRange(1, sh.getLastColumn() + 1).setValue(c));
  });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const props = PropertiesService.getScriptProperties().getProperties();
  const perfil = autenticar(d.chave, props);
  if (perfil && perfil.erro) return json(perfil);
  if (!perfil) return json({ erro: 'acesso negado' });
  if (d.acao === 'quem') return json({ perfil });
  if (d.acao === 'foto') return json(estimarFoto(d, props.GEMINI_API_KEY, props.MODELO_GEMINI));
  const tz = Session.getScriptTimeZone();
  const linhas = (valores, aba) => {
    const cab = valores[0].map(String), col = cab.indexOf('perfil');
    return valores.slice(1).filter(l => !PESSOAIS.includes(aba) || l[col] === perfil).map(l => Object.fromEntries(cab.map((c, i) =>
      [c, l[i] instanceof Date ? Utilities.formatDate(l[i], tz, 'yyyy-MM-dd') : l[i]])));
  };
  // Todas as abas da pessoa num envio só (o app chama ao abrir).
  if (d.acao === 'tudo') {
    const abas = {};
    PESSOAIS.forEach(a => { const sh = SpreadsheetApp.getActive().getSheetByName(a); if (sh && sh.getLastRow() > 0) abas[a] = linhas(sh.getDataRange().getValues(), a); });
    return json({ abas });
  }
  if (!ABAS[d.aba]) return json({ erro: 'aba inválida' });
  // Gravar e apagar um de cada vez, para duas pessoas salvando juntas não se atrapalharem.
  if (['add', 'addVarios', 'apagar'].includes(d.acao)) LockService.getScriptLock().waitLock(20000);
  const sh = SpreadsheetApp.getActive().getSheetByName(d.aba);
  if (!sh) return json({ erro: 'aba ' + d.aba + ' não existe: rode configurar() no Apps Script' });
  const valores = sh.getDataRange().getValues();
  const cab = valores[0].map(String);
  const meu = l => !PESSOAIS.includes(d.aba) || l[cab.indexOf('perfil')] === perfil;
  if (d.acao === 'ler') return json({ itens: linhas(valores, d.aba) });
  // Texto que começa com = + - @ vira texto puro (a planilha não executa como fórmula).
  const celula = v => typeof v === 'string' && /^[=+\-@]/.test(v) && isNaN(Number(v)) ? "'" + v : v;
  const linha = item => cab.map(c => c === 'perfil' ? perfil : c === 'hora' && item.hora ? "'" + item.hora : celula(item[c] ?? ''));
  if (d.acao === 'add') {
    if (d.aba === 'Exercicios') return json({ erro: 'aba só de leitura' });
    sh.appendRow(linha(d.item));
    return json({ ok: true });
  }
  if (d.acao === 'addVarios') {
    if (d.aba === 'Exercicios' || !Array.isArray(d.itens) || !d.itens.length || d.itens.length > 50) return json({ erro: 'envio inválido' });
    const novas = d.itens.map(linha);
    sh.getRange(sh.getLastRow() + 1, 1, novas.length, cab.length).setValues(novas);
    return json({ ok: true });
  }
  if (d.acao === 'apagar') {
    const col = cab.indexOf('id');
    if (col < 0 || !PESSOAIS.includes(d.aba)) return json({ erro: 'não dá para apagar nesta aba' });
    const n = valores.findIndex((l, i) => i > 0 && String(l[col]) === String(d.id) && meu(l));
    if (n < 1) return json({ erro: 'linha não encontrada' });
    sh.deleteRow(n + 1);
    return json({ ok: true });
  }
  return json({ erro: 'ação inválida' });
}

// ---------- Chaves: guardadas como hash, com limite de tentativas ----------
const LIMITE_ERROS = 20, JANELA_SEG = 15 * 60, VOLTAS_HASH = 500;

function hashChave(chave, sal) {
  let h = sal + '|' + chave;
  for (let i = 0; i < VOLTAS_HASH; i++)
    h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h, Utilities.Charset.UTF_8)
      .map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
  return h;
}
// Compara sem parar no primeiro caractere diferente (não dá pista pelo tempo de resposta).
function iguais(a, b) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
function salDoServidor() {
  const p = PropertiesService.getScriptProperties();
  let sal = p.getProperty('SAL');
  if (!sal) { sal = Utilities.getUuid(); p.setProperty('SAL', sal); }
  return sal;
}
// Devolve o perfil, null (chave errada) ou {erro} quando o servidor está bloqueado por tentativas.
function autenticar(chave, props) {
  const cache = CacheService.getScriptCache();
  const erros = Number(cache.get('erros_chave') || 0);
  if (erros >= LIMITE_ERROS) return { erro: 'muitas tentativas' };
  if (typeof chave !== 'string' || !chave || chave.length > 200) return falhou(cache, erros);
  const sal = props.SAL || salDoServidor();
  const h = hashChave(chave, sal);
  let perfil = null;
  Object.keys(props).forEach(n => { if (n.startsWith('HASH_') && iguais(props[n], h)) perfil = n.slice(5); });
  if (!perfil) { // chave antiga em texto: aceita uma vez e converte
    const antiga = Object.keys(props).find(n => n.startsWith('CHAVE_') && iguais(props[n], chave));
    if (antiga) {
      perfil = antiga.slice(6);
      const p = PropertiesService.getScriptProperties();
      p.setProperty('HASH_' + perfil, h);
      p.deleteProperty(antiga);
    }
  }
  return perfil || falhou(cache, erros);
}
function falhou(cache, erros) {
  cache.put('erros_chave', String(erros + 1), JANELA_SEG);
  Utilities.sleep(1500);
  return null;
}
// Rode pelo editor uma vez: converte todas as CHAVE_ em HASH_ e apaga as CHAVE_.
// Para trocar uma senha depois: crie de novo CHAVE_Nome com a nova senha e rode esta função.
function protegerChaves() {
  const p = PropertiesService.getScriptProperties(), props = p.getProperties(), sal = salDoServidor();
  const nomes = Object.keys(props).filter(n => n.startsWith('CHAVE_'));
  nomes.forEach(n => { p.setProperty('HASH_' + n.slice(6), hashChave(props[n], sal)); p.deleteProperty(n); });
  Logger.log(nomes.length ? 'Protegidas: ' + nomes.map(n => n.slice(6)).join(', ') : 'Nenhuma CHAVE_ para proteger.');
}
// Se o bloqueio por tentativas pegar vocês, rode pelo editor para liberar na hora.
function liberarTentativas() { CacheService.getScriptCache().remove('erros_chave'); Logger.log('Liberado.'); }

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- Comida pela foto (IA do Google, Gemini) ----------
// A chave fica só nas Propriedades do script (GEMINI_API_KEY), nunca no app. A foto vai para o Google,
// que devolve os itens com a quantidade e as calorias estimadas. O app mostra e só salva o que a pessoa confirmar.
// Para trocar o modelo, crie a propriedade MODELO_GEMINI (ex.: gemini-3.6-flash). Sem ela, tenta os da lista na ordem.
const MODELOS_GEMINI = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.1-flash-lite']; // o mais rápido primeiro

function estimarFoto(d, chave, modelo) {
  if (!chave) return { erro: 'sem_chave' };
  const img = String(d.imagem || '');
  if (!img || img.length > 4e6 || !/^[A-Za-z0-9+/=]+$/.test(img)) return { erro: 'foto inválida' };
  const mime = /^image\/(jpeg|png|webp)$/.test(d.mime) ? d.mime : 'image/jpeg';
  const nomes = (Array.isArray(d.nomes) ? d.nomes : []).slice(0, 1500).map(n => String(n).slice(0, 90));
  const dica = String(d.dica || '').slice(0, 300);
  const prompt = [
    'Você ajuda a anotar refeições num app brasileiro de contagem de calorias. Analise a foto.',
    'Se for um prato, lanche ou bebida: liste cada alimento separado, com o peso (ou volume em ml) estimado pelo tamanho na foto, e as calorias e a proteína dessa quantidade. Use valores da Tabela TACO quando houver.',
    'Se for o rótulo ou a tabela nutricional de uma embalagem: leia a tabela e devolva um item com o nome do produto (se aparecer), a porção do rótulo em gramas ou ml, e as calorias e proteína dessa porção, exatamente como no rótulo.',
    'Para cada item, se ele for o mesmo alimento (mesmo preparo) de um nome da lista abaixo, copie esse nome exatamente no campo "base". Se não houver um igual, deixe "base" vazio.',
    'Responda só com JSON neste formato: {"tipo":"prato" ou "rotulo","itens":[{"nome":"nome em português","base":"","gramas":0,"ml":false,"kcal":0,"prot":0,"confianca":"alta" ou "media" ou "baixa"}],"obs":"uma frase curta, se precisar"}.',
    'Use "ml": true quando a quantidade for volume (bebidas). Se não houver comida na foto, devolva "itens": [] e explique em "obs".',
    dica ? 'O que a pessoa disse sobre a foto: ' + dica : '',
    'Lista de alimentos do app: ' + nomes.join(' | ')
  ].filter(Boolean).join('\n');
  const corpo = {
    contents: [{ parts: [{ inlineData: { mimeType: mime, data: img } }, { text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
  };
  const lista = modelo ? [modelo] : MODELOS_GEMINI;
  let ultimo = 'ocupado';
  for (const m of lista) for (let tentativa = 0; tentativa < 2; tentativa++) {
    const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
      method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': chave }, payload: JSON.stringify(corpo), muteHttpExceptions: true
    });
    const cod = r.getResponseCode(), txt = r.getContentText();
    if (cod === 404) break;
    if ((cod === 400 && /API_KEY_INVALID|API key not valid/i.test(txt)) || cod === 401 || cod === 403) return { erro: 'chave_invalida' };
    if (cod === 429 || cod >= 500) { ultimo = cod === 429 ? 'cota' : 'ocupado'; if (tentativa === 0) Utilities.sleep(2000); continue; }
    if (cod !== 200) return { erro: 'falha' };
    const resp = JSON.parse(txt);
    const texto = ((((resp.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join('');
    try {
      const o = JSON.parse(texto.replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
      const itens = (Array.isArray(o.itens) ? o.itens : []).slice(0, 20).map(i => ({
        nome: String(i.nome || '').slice(0, 90), base: nomes.includes(i.base) ? i.base : '',
        gramas: Math.max(0, Math.min(5000, Number(i.gramas) || 0)), ml: i.ml === true,
        kcal: Math.max(0, Math.min(5000, Number(i.kcal) || 0)), prot: Math.max(0, Math.min(300, Number(i.prot) || 0)),
        confianca: ['alta', 'media', 'baixa'].includes(i.confianca) ? i.confianca : 'media'
      })).filter(i => i.nome);
      return { ok: true, tipo: o.tipo === 'rotulo' ? 'rotulo' : 'prato', itens, obs: String(o.obs || '').slice(0, 300), modelo: m };
    } catch (e) {
      return { erro: 'a IA não devolveu uma lista que o app entenda. Tente outra foto.' };
    }
  }
  return { erro: ultimo };
}

// Rode pelo editor depois de criar GEMINI_API_KEY: pede a autorização de acesso à internet e confere a chave.
function testarGemini() {
  const p = PropertiesService.getScriptProperties();
  const chave = p.getProperty('GEMINI_API_KEY');
  if (!chave) throw new Error('Crie a propriedade GEMINI_API_KEY em Configurações do projeto > Propriedades do script.');
  const lista = p.getProperty('MODELO_GEMINI') ? [p.getProperty('MODELO_GEMINI')] : MODELOS_GEMINI;
  for (const m of lista) {
    const r = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
      method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': chave }, muteHttpExceptions: true,
      payload: JSON.stringify({ contents: [{ parts: [{ text: 'Responda só: ok' }] }] })
    });
    const cod = r.getResponseCode();
    if (cod === 404) { Logger.log(m + ': não encontrado, tentando o próximo'); continue; }
    if (cod === 200) { Logger.log('Tudo certo: a chave funciona com ' + m + '. Agora publique uma nova versão do Web App.'); return; }
    throw new Error(m + ' respondeu ' + cod + ': ' + r.getContentText().slice(0, 300));
  }
  throw new Error('Nenhum modelo da lista foi encontrado. Crie MODELO_GEMINI com o nome de um modelo grátis do AI Studio.');
}
