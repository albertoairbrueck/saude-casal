// Saúde: dados de cada pessoa, calorias, metas e plano de atividades.
// Tudo aqui é ESTIMATIVA para orientar, e não substitui médico ou nutricionista.
// Nenhum dado pessoal fica no código: peso, metas e refeições ficam só na planilha (aba de cada perfil).

// ---------- dados (planilha ou, na demonstração, este aparelho) ----------
const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const dataBR = iso => iso ? iso.split('-').reverse().join('/') : '';
const NUM = ['idade', 'altura_m', 'peso_kg', 'meta_kg', 'gordura_pct', 'kcal', 'minutos', 'ml', 'qtd', 'prot', 'musculo_kg', 'visceral', 'agua_pct', 'ossea_kg',
  'tmb_kcal', 'idade_metabolica', 'cintura_cm', 'quadril_cm', 'pescoco_cm', 'abdomen_cm', 'braco_cm', 'coxa_cm', 'valor1', 'valor2', 'kcal_meta'];
function normaliza(i) {
  const o = { ...i };
  if (o.data) {
    const s = String(o.data), br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    o.data = br ? `${br[3]}-${br[2]}-${br[1]}` : s.slice(0, 10);
  }
  if (o.data_meta) o.data_meta = String(o.data_meta).slice(0, 10);
  NUM.forEach(c => { if (o[c] !== undefined && o[c] !== '') o[c] = Number(String(o[c]).replace(',', '.')); });
  return o;
}
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const DADOS = {
  cache: {},
  local: aba => JSON.parse(localStorage.getItem('demo_' + aba) || '[]'),
  async ler(aba, forcar) {
    if (this.cache[aba] && !forcar) return this.cache[aba];
    let itens;
    if (online()) {
      const r = await API.call('ler', { aba });
      if (r.erro) throw new Error(r.erro);
      itens = r.itens || [];
    } else itens = this.local(aba);
    return (this.cache[aba] = itens.map(normaliza));
  },
  // Salva e lê de volta para conferir que ficou gravado.
  async add(aba, item) {
    item = { id: novoId(), ...item };
    if (online()) {
      const r = await API.call('add', { aba, item });
      if (!r.ok) throw new Error(r.erro || 'o servidor não confirmou');
    } else localStorage.setItem('demo_' + aba, JSON.stringify([...this.local(aba), item]));
    const lido = (await this.ler(aba, true)).find(i => String(i.id) === item.id);
    if (!lido) throw new Error('não apareceu na planilha depois de salvar. Confira se o Code.gs é o mais novo e se rodou configurar');
    return lido;
  },
  // Vários de uma vez (ex.: repetir a refeição de ontem): um envio e uma leitura de volta.
  async addVarios(aba, itens) {
    itens = itens.map(i => ({ id: novoId(), ...i }));
    if (online()) {
      const r = await API.call('addVarios', { aba, itens });
      if (r.erro === 'ação inválida') { for (const i of itens) await this.add(aba, i); return; }
      if (!r.ok) throw new Error(r.erro || 'o servidor não confirmou');
    } else localStorage.setItem('demo_' + aba, JSON.stringify([...this.local(aba), ...itens]));
    const lidos = await this.ler(aba, true);
    if (!itens.every(i => lidos.some(l => String(l.id) === i.id))) throw new Error('nem tudo apareceu na planilha depois de salvar');
  },
  // Lê todas as abas da pessoa num envio só (Code.gs novo). Com servidor antigo, cada tela lê a sua aba.
  async tudo() {
    if (!online()) return;
    try {
      const r = await API.call('tudo');
      if (r.abas) Object.entries(r.abas).forEach(([a, l]) => { this.cache[a] = l.map(normaliza); });
    } catch {}
  },
  async apagar(aba, id) {
    if (online()) {
      const r = await API.call('apagar', { aba, id });
      if (!r.ok) throw new Error(r.erro || 'o servidor não confirmou');
    } else localStorage.setItem('demo_' + aba, JSON.stringify(this.local(aba).filter(i => String(i.id) !== String(id))));
    await this.ler(aba, true);
  }
};

// Perfil atual = última linha salva. Peso atual = medida mais recente (ou o peso do perfil).
async function meusDados() {
  const [perfis, medidas] = await Promise.all([DADOS.ler('Perfis'), DADOS.ler('Medidas')]);
  const perfil = perfis.length ? { ...perfis[perfis.length - 1], inicio: perfis[0].data } : null;
  const ord = medidas.filter(m => m.peso_kg > 0).map((m, n) => ({ ...m, n })).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.n - b.n);
  const ultima = ord[ord.length - 1];
  const peso = ultima ? ultima.peso_kg : perfil && perfil.peso_kg;
  const gordura = [...ord].reverse().find(m => m.gordura_pct > 0)?.gordura_pct || 0;
  ESTADO.peso = peso || null;
  // Corpo para o avatar dos exercícios (só na memória do aparelho, vem da planilha).
  ESTADO.corpo = perfil ? { sexo: perfil.sexo, altura: perfil.altura_m, peso, gordura, meta: perfil.meta_kg } : { peso };
  return { perfil, perfis, medidas: ord, peso, gordura, dataPeso: ultima ? ultima.data : perfil && perfil.data };
}
const ESTADO = { peso: null, corpo: null };

// ---------- gasto das aulas (MET) ----------
// kcal = MET × peso (kg) × horas. MET aproximados do Compêndio de Atividades Físicas (2024).
const MET = {
  pilates: { Iniciante: 3.0, Intermediário: 3.5, Avançado: 4.0 },
  yoga: { Iniciante: 2.5, Intermediário: 3.0, Avançado: 4.0 },
  calistenia: { Iniciante: 3.8, Intermediário: 5.0, Avançado: 8.0 },
  boxe: { Iniciante: 5.5, Intermediário: 7.0, Avançado: 7.8 },
  muaythai: { Iniciante: 5.3, Intermediário: 7.0, Avançado: 8.0 },
  todos: { Aquecimento: 3.5, Alongamento: 2.3, Caminhada: 3.5 }
};
const metDe = (categoria, nivel) => MET.todos[nivel] || (MET[categoria] || {})[nivel] || 3.5;
const kcalAtiv = (met, minutos, peso) => Math.round(met * peso * minutos / 60);
const kcalVideo = (v, peso) => kcalAtiv(metDe(v.categoria, v.nivel), v.minutos, peso);

// ---------- calorias do dia e metas ----------
const FATOR = { sedentario: 1.2, leve: 1.375, moderado: 1.55 };
const RITMO = { leve: 300, moderado: 500, rapido: 750 };
const arred50 = n => Math.round(n / 50) * 50;
function tmb(p, peso, gordura) { // taxa metabólica basal
  if (gordura > 3 && gordura < 70) return 370 + 21.6 * peso * (1 - gordura / 100); // Katch-McArdle
  return 10 * peso + 6.25 * p.altura_m * 100 - 5 * p.idade + (p.sexo === 'F' ? -161 : 5); // Mifflin-St Jeor
}
const gastoDia = (p, peso, gordura) => tmb(p, peso, gordura) * (FATOR[p.atividade] || 1.2); // sem os treinos
const piso = (p, peso, gordura) => Math.max(p.sexo === 'F' ? 1200 : 1500, tmb(p, peso, gordura) * 0.85);
// Se a pessoa definiu uma meta de calorias (dela, do nutricionista ou da IA), vale a dela.
const metaKcal = (p, peso, gordura) => p.kcal_meta >= 1000 ? p.kcal_meta : Math.max(arred50(gastoDia(p, peso, gordura) - (RITMO[p.ritmo] || 500)), Math.ceil(piso(p, peso, gordura) / 50) * 50);

// ---------- plano de atividades ----------
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const PREF = { pilates: 'pma', yoga: 'yog', calistenia: 'cal', boxe: 'box', muaythai: 'mt' };
const fase = s => s <= 2 ? 1 : s <= 8 ? 2 : 3;
const FASES = {
  1: 'Semanas 1 e 2: começo leve, 3 aulas de iniciante e 2 caminhadas',
  2: 'Semanas 3 a 8: 5 aulas de iniciante e 1 caminhada',
  3: 'Semana 9 em diante: 5 aulas de intermediário e 1 caminhada (se o iniciante ainda estiver puxado, continue nele)'
};
// Uma sessão = alongamento de início + aquecimento + aula do tema + alongamento final. Troca a aula a cada semana (Dia 1 a 5).
// rot = 'A' ou 'B': os dias de aula alternam entre as duas rotinas de alongamento, para não repetir.
function sessao(categoria, nivel, semana, rot = 'A') {
  const n = ((semana - 1) % 5) + 1, p = PREF[categoria];
  const itens = [`va-${p}-aqu1`, `va-${p}-${nivel === 'Iniciante' ? 'ini' : 'int'}${n}`].map(va).filter(Boolean);
  if (categoria === 'pilates') return itens; // as aulas de Pilates já começam e terminam alongando
  const r = ALONGAMENTOS[rot] || ALONGAMENTOS.A;
  return [r.inicio, ...itens, r.final];
}
function planoSemana(semana) {
  const f = fase(semana), nivel = f === 3 ? 'Intermediário' : 'Iniciante';
  const caminhada = min => ({ caminhada: true, nome: `Caminhada em ritmo moderado (${min} min)`, minutos: min, categoria: 'todos', nivel: 'Caminhada' });
  let k = semana; // alterna A e B a cada dia de aula (e de uma semana para a outra)
  const aula = c => ({ categoria: c, itens: sessao(c, nivel, semana, c === 'pilates' ? 'A' : (k++ % 2 ? 'A' : 'B')) });
  if (f === 1) return { 1: aula('calistenia'), 2: caminhada(20), 3: aula('pilates'), 4: caminhada(20), 5: aula('boxe') };
  return { 1: aula('calistenia'), 2: aula('pilates'), 3: aula('boxe'), 4: aula('yoga'), 5: aula('muaythai'), 6: caminhada(30) };
}
const minutosDia = d => d.caminhada ? d.minutos : d.itens.reduce((t, v) => t + v.minutos, 0);
const kcalDiaPlano = (d, peso) => d.caminhada ? kcalAtiv(MET.todos.Caminhada, d.minutos, peso) : d.itens.reduce((t, v) => t + kcalVideo(v, peso), 0);
const kcalSemanaPlano = (semana, peso) => Object.values(planoSemana(semana)).reduce((t, d) => t + kcalDiaPlano(d, peso), 0);
const semanaDoPlano = (inicio, data = hoje()) => Math.max(1, Math.floor((new Date(data) - new Date(inicio || data)) / 6048e5) + 1);

// ---------- projeção do peso ----------
// Simula dia a dia: gasto do dia + treinos do plano − calorias da meta; 7.700 kcal ≈ 1 kg.
function projetar(p, peso0, gordura, data0, kcal, semana0 = 1, dias = 730) {
  const magra = gordura > 3 ? peso0 * (1 - gordura / 100) : 0;
  let w = peso0; const pts = [{ data: data0, peso: w }];
  const d0 = new Date(data0);
  for (let d = 1; d <= dias; d++) {
    const g = magra ? (370 + 21.6 * magra) * (FATOR[p.atividade] || 1.2) : gastoDia(p, w, 0);
    const treino = kcalSemanaPlano(semana0 + Math.floor((d - 1) / 7), w) / 7;
    w -= Math.max(g + treino - kcal, 0) / 7700;
    if (d % 7 === 0) pts.push({ data: new Date(d0.getTime() + d * 864e5).toISOString().slice(0, 10), peso: w });
  }
  return pts;
}
const semanasAte = (de, ate) => (new Date(ate) - new Date(de)) / 6048e5;
// Resumo das metas: ritmo pedido x ritmo seguro (até ~1% do peso por semana) x projeção do plano.
function analisarMeta(p, peso, gordura, data0) {
  const kcal = metaKcal(p, peso, gordura);
  const sem = Math.max(semanasAte(data0, p.data_meta), 0.1);
  const precisa = (peso - p.meta_kg) / sem; // kg por semana
  const seguro = peso * 0.01;
  const proj = projetar(p, peso, gordura, data0, kcal, semanaDoPlano(p.inicio, data0));
  const naData = proj.reduce((a, b) => Math.abs(new Date(b.data) - new Date(p.data_meta)) < Math.abs(new Date(a.data) - new Date(p.data_meta)) ? b : a).peso;
  const chega = proj.find(x => x.peso <= p.meta_kg);
  // Melhor caso ainda seguro: perder 1% do peso por semana até a data.
  const limiteNaData = peso * Math.pow(0.99, sem);
  const primeiraSemana = proj[1] ? peso - proj[1].peso : 0;
  return { kcal, sem, precisa, seguro, rapido: precisa > seguro, proj, naData, chega: chega && chega.data, limiteNaData, primeiraSemana };
}

// ---------- atividades fora das aulas ----------
// MET aproximados do Compêndio de Atividades Físicas (adultos). kcal = MET × peso × horas.
const ATIVIDADES = [
  ['Caminhada', [['Leve, passeio (4 km/h)', 3.0], ['Moderada (5 km/h)', 3.5], ['Rápida (6 km/h)', 4.3], ['Na subida ou esteira inclinada', 6.0]]],
  ['Corrida', [['Trote alternando com caminhada', 6.0], ['Leve (8 km/h)', 8.3], ['Moderada (10 km/h)', 9.8], ['Rápida (12 km/h)', 11.8]]],
  ['Bicicleta ergométrica', [['Leve', 3.5], ['Moderada', 6.8], ['Forte', 8.8]]],
  ['Bicicleta na rua', [['Passeio (até 16 km/h)', 4.0], ['Moderada (16 a 19 km/h)', 6.8], ['Rápida (20 km/h ou mais)', 8.0]]],
  ['Spinning', [['Aula de spinning', 8.5]]],
  ['Elíptico (transport)', [['Moderado', 5.0], ['Forte', 7.0]]],
  ['Natação', [['Leve', 5.8], ['Moderada', 8.3]]],
  ['Hidroginástica', [['Aula', 5.5]]],
  ['Musculação', [['Leve', 3.5], ['Forte', 6.0]]],
  ['Treino funcional ou HIIT', [['Moderado', 5.0], ['Forte', 8.0]]],
  ['Pular corda', [['Devagar', 8.8], ['Moderado', 11.8]]],
  ['Dança', [['Dança social', 4.5], ['Zumba ou aeróbica', 6.5]]],
  ['Subir escadas', [['Devagar', 4.0], ['Rápido', 8.8]]],
  ['Trilha', [['Trilha com subidas', 6.0]]],
  ['Futebol', [['Recreativo', 7.0]]],
  ['Vôlei', [['Recreativo', 4.0]]],
  ['Basquete', [['Recreativo', 6.5]]],
  ['Tênis ou beach tennis', [['Recreativo', 6.0]]],
  ['Lutas (jiu-jitsu, judô, karatê)', [['Treino leve', 5.3], ['Treino forte', 10.3]]],
  ['Yoga, pilates ou alongamento por conta', [['Alongamento', 2.3], ['Yoga', 2.5], ['Pilates', 3.0]]],
  ['Tarefas pesadas da casa (faxina, jardim)', [['Faxina ou jardinagem', 3.5]]]
].map(([nome, niveis]) => ({ nome, niveis: niveis.map(([n, met]) => ({ nome: n, met })) }));

// ---------- índices para acompanhar (referências comuns; quem interpreta é o médico) ----------
const imcClasse = i => i < 18.5 ? 'abaixo do peso' : i < 25 ? 'peso adequado' : i < 30 ? 'sobrepeso' : i < 35 ? 'obesidade grau 1' : i < 40 ? 'obesidade grau 2' : 'obesidade grau 3';
function cinturaRisco(sexo, c) {
  const [a, b] = sexo === 'F' ? [80, 88] : [94, 102];
  return !c ? '' : c >= b ? 'risco muito aumentado' : c >= a ? 'risco aumentado' : 'dentro da referência';
}
const rceRisco = rce => !rce ? '' : rce >= 0.6 ? 'risco alto' : rce >= 0.5 ? 'risco aumentado' : 'dentro da referência';
const rcqRisco = (sexo, r) => !r ? '' : r > (sexo === 'F' ? 0.85 : 0.9) ? 'acima da referência' : 'dentro da referência';
// % de gordura pela fita métrica (método da Marinha dos EUA), em cm.
function gorduraFita(p, c) {
  const h = p && p.altura_m * 100, log = Math.log10;
  if (!h || !c || !c.cintura_cm || !c.pescoco_cm) return 0;
  if (p.sexo === 'F') {
    if (!c.quadril_cm || c.cintura_cm + c.quadril_cm - c.pescoco_cm <= 0) return 0;
    return 495 / (1.29579 - 0.35004 * log(c.cintura_cm + c.quadril_cm - c.pescoco_cm) + 0.221 * log(h)) - 450;
  }
  if (c.cintura_cm - c.pescoco_cm <= 0) return 0;
  return 495 / (1.0324 - 0.19077 * log(c.cintura_cm - c.pescoco_cm) + 0.15456 * log(h)) - 450;
}
// Pressão: Diretriz Brasileira de Hipertensão (2020). Vale a pior das duas medidas.
function pressaoClasse(s, d) {
  const n = s >= 180 || d >= 110 ? 6 : s >= 160 || d >= 100 ? 5 : s >= 140 || d >= 90 ? 4 : s >= 130 || d >= 85 ? 3 : s >= 120 || d >= 80 ? 2 : 1;
  return [, 'ótima', 'normal', 'pré-hipertensão', 'hipertensão estágio 1', 'hipertensão estágio 2', 'hipertensão estágio 3'][n];
}
function glicemiaClasse(v, momento) {
  if (momento === 'Depois de comer (2 h)') return v >= 200 ? 'alta' : v >= 140 ? 'acima do normal' : 'normal';
  if (momento === 'Em jejum') return v >= 126 ? 'alta' : v >= 100 ? 'acima do normal' : v < 70 ? 'baixa' : 'normal';
  return v >= 200 ? 'alta' : v < 70 ? 'baixa' : '';
}
const aguaMetaMl = peso => Math.round(Math.min((peso || 70) * 30, 3500) / 50) * 50;

// ---------- indicação de dieta (Guia Alimentar para a População Brasileira) ----------
// Pensada para um dia que começa cedo: café rápido, almoço fora ou em casa, lanche, jantar e iogurte antes de dormir.
// [refeição, alimento, medida (posição na lista do alimento), quantidade]
const CARDAPIO = [
  ['Café da manhã', 'Café com leite sem açúcar', 0, 1], ['Café da manhã', 'Pão francês', 0, 1], ['Café da manhã', 'Queijo minas frescal', 0, 1],
  ['Café da manhã', 'Banana prata', 0, 1],
  ['Almoço', 'Arroz branco cozido', 0, 4], ['Almoço', 'Feijão carioca cozido', 0, 1], ['Almoço', 'Peito de frango grelhado', 1, 1],
  ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 0, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 0, 3], ['Almoço', 'Azeite ou óleo', 1, 1],
  ['Lanche da tarde', 'Maçã', 0, 1], ['Lanche da tarde', 'Castanha-do-pará', 0, 2],
  ['Jantar', 'Arroz branco cozido', 0, 3], ['Jantar', 'Feijão preto cozido', 1, 1], ['Jantar', 'Omelete simples', 0, 1], ['Jantar', 'Salada de folhas (alface, rúcula, agrião)', 0, 1],
  ['Jantar', 'Brócolis cozido', 0, 3],
  ['Ceia', 'Iogurte natural desnatado', 0, 1], ['Ceia', 'Aveia em flocos', 0, 1]
];
const EXTRAS = [['Almoço', 'Arroz branco cozido', 0, 2], ['Lanche da tarde', 'Iogurte natural integral', 0, 1], ['Café da manhã', 'Ovo cozido', 0, 1],
  ['Jantar', 'Batata-doce cozida', 0, 1], ['Almoço', 'Peito de frango grelhado', 0, 1], ['Lanche da tarde', 'Pão de forma integral', 0, 2],
  ['Café da manhã', 'Pão francês', 0, 1], ['Jantar', 'Arroz branco cozido', 0, 2], ['Lanche da tarde', 'Banana prata', 0, 1], ['Almoço', 'Feijão carioca cozido', 1, 1],
  ['Ceia', 'Granola', 0, 2], ['Lanche da tarde', 'Queijo minas frescal', 0, 1]];
const alimento = nome => ALIMENTOS_BASE.find(a => a.nome === nome);
const REFS_CARDAPIO = ['Café da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia'];
function cardapio(alvo) {
  const itens = CARDAPIO.map(([r, n, u, q]) => ({ r, a: alimento(n), u, q }));
  const kc = i => kcalDe(i.a, i.a.unidades[i.u], i.q), total = () => itens.reduce((t, i) => t + kc(i), 0);
  for (const [r, n, u, q] of EXTRAS) {
    const novo = { r, a: alimento(n), u, q };
    if (total() + kc(novo) > alvo) continue;
    const ja = itens.find(i => i.r === r && i.a.nome === n && i.u === u);
    ja ? (ja.q += q) : itens.push(novo);
  }
  const refeicoes = REFS_CARDAPIO.map(r => [r, itens.filter(i => i.r === r).map(i => ({ nome: i.a.nome, medida: i.a.unidades[i.u].nome, qtd: i.q,
    kcal: kc(i), prot: protDe(i.a, i.a.unidades[i.u], i.q) }))]);
  return { refeicoes, total: Math.round(total()), prot: Math.round(itens.reduce((t, i) => t + protDe(i.a, i.a.unidades[i.u], i.q), 0)) };
}

// ---------- ajudas do dia a dia ----------
const moverDia = (dia, n) => { const d = new Date(dia + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const diasAtras = n => moverDia(hoje(), -n);
const somaDia = (lista, dia, campo) => lista.filter(x => x.data === dia).reduce((t, x) => t + (Number(x[campo]) || 0), 0);
const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Aula, caminhada ou outra atividade feita: vai para a aba Feitos.
const registrarFeito = dados => DADOS.add('Feitos', { data: hoje(), tipo: 'aula', ...dados });
// Dor ou lesão ainda ativa: a última anotação de cada local nos últimos 14 dias com intensidade 3 ou mais.
function doresAtivas(saude) {
  const ult = {};
  saude.filter(s => s.tipo === 'Dor ou lesão').sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0)
    .forEach(s => { ult[semAcento(s.texto || 'sem local')] = s; });
  return Object.values(ult).filter(s => s.valor1 >= 3 && s.data >= diasAtras(14));
}
// Proteína por dia em g por kg, pelo nível de treino marcado no perfil (coluna "nivel" da aba Perfis).
// Não treina: 0,8 g/kg é a recomendação diária para adultos saudáveis (RDA), até 1,0.
// Treino leve: 1,2 a 1,6 g/kg, faixa de baixo para quem se exercita (ACSM, Academy of Nutrition and Dietetics e Dietitians of Canada, 2016; ISSN, 2018).
// Treino pesado: 1,6 a 2,0 g/kg (ISSN, posição sobre proteína e exercício, 2017).
// Peso de referência: o peso atual, mas sem passar do peso de IMC 25 (ou da meta, se for maior), para não inflar a meta de quem está acima do peso.
const TREINO = {
  nenhum: { txt: 'Não treino (ou quase nunca)', curto: 'não treina', g: [0.8, 1.0] },
  leve: { txt: 'Treino leve (até 3 vezes por semana)', curto: 'treino leve ou moderado', g: [1.2, 1.6] },
  pesado: { txt: 'Treino pesado (4 vezes ou mais, puxado)', curto: 'treino pesado', g: [1.6, 2.0] }
};
const nivelTreino = p => TREINO[p && p.nivel] ? p.nivel : 'leve';
const pesoRefProteina = (p, peso) => Math.min(peso, Math.max(p.meta_kg || peso, 25 * p.altura_m ** 2));
const metaProteina = (p, peso) => { const ref = pesoRefProteina(p, peso), [a, b] = TREINO[nivelTreino(p)].g; return [Math.round(ref * a), Math.round(ref * b)]; };

// ---------- números vindos de um link ou colados (ex.: #/peso?peso=98,4&gordura=30) ----------
// Os dados ficam só no link ou no texto, nunca no código. A pessoa confere e salva.
function lerPares(txt) {
  const o = {};
  let t = String(txt || '');
  if (/^[^=\n]*\?/.test(t)) t = t.slice(t.indexOf('?') + 1); // link inteiro: fica só a parte depois do ?
  t.split(/[&;\n]+/).forEach(par => {
    const m = par.match(/^\s*([a-z_]+)\s*[=:]\s*(.+?)\s*$/i);
    if (!m) return;
    let v = m[2].replace(/\+/g, ' ');
    try { v = decodeURIComponent(v); } catch {}
    o[semAcento(m[1])] = v;
  });
  return o;
}
const paramsHash = () => { const h = location.hash, i = h.indexOf('?'); return i < 0 ? {} : lerPares(h.slice(i + 1)); };

// ---------- Meu plano: rotina de quem acorda cedo e sai para trabalhar ----------
// [refeição, horário, parte das calorias do dia]
const ROTINA = [['Café da manhã', 'ao acordar, antes de sair', 0.2], ['Lanche da manhã', 'entre 9h e 10h', 0.1],
  ['Almoço', '12h no trabalho ou 14h em casa', 0.3], ['Lanche da tarde', 'entre 16h e 17h (ou ao chegar em casa)', 0.1],
  ['Jantar', 'entre 19h e 20h', 0.22], ['Ceia', 'antes de dormir, se der fome', 0.08]];
// Cardápio com mais proteína e sem café (troque à vontade). [refeição, alimento, medida, quantidade]
const CARDAPIO_PLANO = [
  ['Café da manhã', 'Pão francês', 0, 1], ['Café da manhã', 'Ovo mexido', 0, 2], ['Café da manhã', 'Banana prata', 0, 1],
  ['Lanche da manhã', 'Iogurte natural desnatado', 0, 1],
  ['Almoço', 'Arroz branco cozido', 0, 4], ['Almoço', 'Feijão carioca cozido', 0, 1], ['Almoço', 'Peito de frango grelhado', 1, 1],
  ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 0, 3], ['Almoço', 'Azeite ou óleo', 1, 1],
  ['Lanche da tarde', 'Maçã', 0, 1], ['Lanche da tarde', 'Queijo minas frescal', 0, 1],
  ['Jantar', 'Arroz branco cozido', 0, 3], ['Jantar', 'Feijão preto cozido', 1, 1], ['Jantar', 'Patinho grelhado', 1, 1], ['Jantar', 'Salada de folhas (alface, rúcula, agrião)', 1, 1],
  ['Jantar', 'Brócolis cozido', 1, 1],
  ['Ceia', 'Iogurte natural desnatado', 0, 1]
];
// Primeiro o que sobe a proteína, depois o resto, até chegar perto da meta de calorias.
const EXTRAS_PLANO = [['Lanche da tarde', 'Frango desfiado', 0, 3], ['Café da manhã', 'Queijo minas frescal', 0, 1], ['Ceia', 'Aveia em flocos', 0, 2],
  ['Almoço', 'Arroz branco cozido', 0, 2], ['Lanche da tarde', 'Pão de forma integral', 0, 2], ['Jantar', 'Batata-doce cozida', 0, 1],
  ['Lanche da manhã', 'Banana prata', 0, 1], ['Café da manhã', 'Pão francês', 0, 1], ['Jantar', 'Arroz branco cozido', 0, 2], ['Lanche da manhã', 'Castanha-do-pará', 0, 2]];
function cardapioPlano(alvo, base = CARDAPIO_PLANO, extras = EXTRAS_PLANO, rotina = ROTINA) {
  const itens = base.map(([r, n, u, q]) => ({ r, a: alimento(n), u, q })).filter(i => i.a);
  const kc = i => kcalDe(i.a, i.a.unidades[i.u], i.q), total = () => itens.reduce((t, i) => t + kc(i), 0);
  for (const [r, n, u, q] of extras) {
    const novo = { r, a: alimento(n), u, q };
    if (!novo.a || total() + kc(novo) > alvo + 30) continue;
    const ja = itens.find(i => i.r === r && i.a.nome === n && i.u === u);
    ja ? (ja.q += q) : itens.push(novo);
  }
  const refeicoes = rotina.map(([r, hora]) => [r, hora, itens.filter(i => i.r === r).map(i => ({ nome: i.a.nome, medida: i.a.unidades[i.u].nome, qtd: i.q,
    kcal: kc(i), prot: protDe(i.a, i.a.unidades[i.u], i.q) }))]);
  return { refeicoes, total: Math.round(total()), prot: Math.round(itens.reduce((t, i) => t + protDe(i.a, i.a.unidades[i.u], i.q), 0)) };
}
// Início da meta atual: a primeira vez que o perfil foi salvo com esta meta e esta data.
function inicioDaMeta(perfis, p) {
  const igual = perfis.filter(x => Number(x.meta_kg) === Number(p.meta_kg) && x.data_meta === p.data_meta);
  return (igual[0] || p).data || hoje();
}
// Referências comuns das balanças de bioimpedância (nível 1 a 12 é o normal, 13 ou mais é alto).
const visceralAlta = v => v >= 13;
