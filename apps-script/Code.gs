// Cole no Apps Script da planilha. Em Configurações do projeto > Propriedades do script,
// crie uma chave por pessoa: CHAVE_Alberto e CHAVE_Marjory (senhas diferentes).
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
  const k = Object.keys(props).find(n => n.startsWith('CHAVE_') && d.chave && props[n] === d.chave);
  if (!k) return json({ erro: 'acesso negado' });
  const perfil = k.slice(6);
  if (d.acao === 'quem') return json({ perfil });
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

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
