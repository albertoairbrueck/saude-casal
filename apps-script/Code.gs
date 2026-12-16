// Cole no Apps Script da planilha. Em Configurações do projeto > Propriedades do script,
// crie uma chave por pessoa: CHAVE_Alberto e CHAVE_Marjory (senhas diferentes).
// Cada pessoa só lê, grava e apaga as linhas do próprio perfil: o perfil vem da chave, nunca do app.
const ABAS = {
  Perfis: ['perfil', 'idade', 'altura_m', 'peso_kg', 'meta_kg', 'nivel', 'sexo', 'data_meta', 'atividade', 'ritmo', 'data', 'id'],
  Agua: ['data', 'perfil', 'ml'],
  Refeicoes: ['data', 'perfil', 'descricao', 'kcal', 'refeicao', 'qtd', 'id'],
  Alimentos: ['nome', 'porcao', 'kcal', 'perfil', 'id'],
  Exercicios: ['id', 'nome', 'categoria', 'segundos', 'kcal_min', 'video'],
  Semana: ['perfil', 'dia', 'exercicios'],
  Feitos: ['data', 'perfil', 'treino', 'minutos', 'kcal'],
  Medidas: ['data', 'perfil', 'peso_kg', 'gordura_pct', 'id']
};
const PESSOAIS = ['Perfis', 'Agua', 'Refeicoes', 'Alimentos', 'Semana', 'Feitos', 'Medidas']; // têm coluna perfil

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
  if (!ABAS[d.aba]) return json({ erro: 'aba inválida' });
  const sh = SpreadsheetApp.getActive().getSheetByName(d.aba);
  const valores = sh.getDataRange().getValues();
  const cab = valores[0].map(String);
  const meu = l => !PESSOAIS.includes(d.aba) || l[cab.indexOf('perfil')] === perfil;
  if (d.acao === 'ler') {
    const tz = Session.getScriptTimeZone();
    const itens = valores.slice(1).filter(meu).map(l => Object.fromEntries(cab.map((c, i) =>
      [c, l[i] instanceof Date ? Utilities.formatDate(l[i], tz, 'yyyy-MM-dd') : l[i]])));
    return json({ itens });
  }
  if (d.acao === 'add') {
    if (d.aba === 'Exercicios') return json({ erro: 'aba só de leitura' });
    sh.appendRow(cab.map(c => c === 'perfil' ? perfil : (d.item[c] ?? '')));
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
