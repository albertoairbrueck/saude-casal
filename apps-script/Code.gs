// Cole no Apps Script da planilha. Em Configurações do projeto > Propriedades do script,
// crie uma chave por pessoa: CHAVE_Alberto e CHAVE_Marjory (senhas diferentes).
const ABAS = {
  Perfis: ['perfil', 'idade', 'altura_m', 'peso_kg', 'meta_kg', 'nivel'],
  Agua: ['data', 'perfil', 'ml'],
  Refeicoes: ['data', 'perfil', 'descricao', 'kcal'],
  Alimentos: ['nome', 'porcao', 'kcal'],
  Exercicios: ['id', 'nome', 'categoria', 'segundos', 'kcal_min', 'video'],
  Semana: ['perfil', 'dia', 'exercicios'],
  Feitos: ['data', 'perfil', 'treino', 'minutos', 'kcal'],
  Medidas: ['data', 'perfil', 'peso_kg', 'gordura_pct']
};

// Rode uma vez pelo editor: cria as abas com cabeçalhos.
function configurar() {
  const ss = SpreadsheetApp.getActive();
  Object.entries(ABAS).forEach(([nome, cab]) => {
    const sh = ss.getSheetByName(nome) || ss.insertSheet(nome);
    if (sh.getLastRow() === 0) sh.appendRow(cab);
  });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const props = PropertiesService.getScriptProperties().getProperties();
  const k = Object.keys(props).find(n => n.startsWith('CHAVE_') && d.chave && props[n] === d.chave);
  if (!k) return json({ erro: 'acesso negado' });
  const perfil = k.slice(6); // o perfil vem da chave, nunca do app
  if (d.acao === 'quem') return json({ perfil });
  if (!ABAS[d.aba]) return json({ erro: 'aba inválida' });
  const sh = SpreadsheetApp.getActive().getSheetByName(d.aba);
  if (d.acao === 'ler') {
    const [cab, ...linhas] = sh.getDataRange().getValues();
    const itens = linhas.map(l => Object.fromEntries(cab.map((c, i) => [c, l[i]])));
    return json({ itens: itens.filter(i => !('perfil' in i) || i.perfil === perfil) });
  }
  if (d.acao === 'add') {
    sh.appendRow(ABAS[d.aba].map(c => c === 'perfil' ? perfil : (d.item[c] ?? '')));
    return json({ ok: true });
  }
  return json({ erro: 'ação inválida' });
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
