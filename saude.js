// Saúde: dados de cada pessoa, calorias, metas e plano de atividades.
// Tudo aqui é ESTIMATIVA para orientar, e não substitui médico ou nutricionista.
// Nenhum dado pessoal fica no código: peso, metas e refeições ficam só na planilha (aba de cada perfil).

// ---------- dados (planilha ou, na demonstração, este aparelho) ----------
const hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const dataBR = iso => iso ? iso.split('-').reverse().join('/') : '';
const NUM = ['idade', 'altura_m', 'peso_kg', 'meta_kg', 'gordura_pct', 'kcal', 'minutos', 'ml', 'qtd'];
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
    if (!lido) throw new Error('não apareceu na planilha depois de salvar');
    return lido;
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
  const ord = medidas.map((m, n) => ({ ...m, n })).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.n - b.n);
  const ultima = ord[ord.length - 1];
  const peso = ultima ? ultima.peso_kg : perfil && perfil.peso_kg;
  const gordura = [...ord].reverse().find(m => m.gordura_pct > 0)?.gordura_pct || 0;
  ESTADO.peso = peso || null;
  return { perfil, medidas: ord, peso, gordura, dataPeso: ultima ? ultima.data : perfil && perfil.data };
}
const ESTADO = { peso: null };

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
const metaKcal = (p, peso, gordura) => arred50(Math.max(gastoDia(p, peso, gordura) - (RITMO[p.ritmo] || 500), piso(p, peso, gordura)));

// ---------- plano de atividades ----------
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const PREF = { pilates: 'pil', yoga: 'yog', calistenia: 'cal', boxe: 'box', muaythai: 'mt' };
const fase = s => s <= 2 ? 1 : s <= 8 ? 2 : 3;
const FASES = {
  1: 'Semanas 1 e 2: começo leve, 3 aulas de iniciante e 2 caminhadas',
  2: 'Semanas 3 a 8: 5 aulas de iniciante e 1 caminhada',
  3: 'Semana 9 em diante: 5 aulas de intermediário e 1 caminhada (se o iniciante ainda estiver puxado, continue nele)'
};
// Uma sessão = aquecimento + aula do tema + alongamento. Troca a aula a cada semana (Dia 1 a 5).
function sessao(categoria, nivel, semana) {
  const n = ((semana - 1) % 5) + 1, p = PREF[categoria];
  return [`va-${p}-aqu1`, `va-${p}-${nivel === 'Iniciante' ? 'ini' : 'int'}${n}`, `va-${p}-alo1`].map(va).filter(Boolean);
}
function planoSemana(semana) {
  const f = fase(semana), nivel = f === 3 ? 'Intermediário' : 'Iniciante';
  const caminhada = min => ({ caminhada: true, nome: `Caminhada em ritmo moderado (${min} min)`, minutos: min, categoria: 'todos', nivel: 'Caminhada' });
  const aula = c => ({ categoria: c, itens: sessao(c, nivel, semana) });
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

// Prato do dia sugerido (Guia Alimentar para a População Brasileira): comida de verdade, sem cortar grupos.
const CARDAPIO = [
  ['Café da manhã', [['Pão integral', 1], ['Ovo cozido', 1], ['Café com leite sem açúcar', 1], ['Mamão papaia', 1]]],
  ['Almoço', [['Arroz branco cozido', 1], ['Feijão carioca cozido', 1], ['Peito de frango grelhado', 1], ['Salada de folhas (alface, rúcula)', 1], ['Legumes cozidos (abobrinha, chuchu, vagem)', 1], ['Azeite ou óleo', 1]]],
  ['Lanche', [['Iogurte natural', 1], ['Banana', 1], ['Aveia em flocos', 0.5]]],
  ['Jantar', [['Arroz branco cozido', 1], ['Feijão preto cozido', 1], ['Tilápia grelhada', 1], ['Salada de folhas (alface, rúcula)', 1], ['Brócolis cozido', 1], ['Azeite ou óleo', 1]]]
];
const EXTRAS = [['Almoço', 'Arroz branco cozido', 0.5], ['Lanche', 'Pão francês', 1], ['Jantar', 'Batata-doce cozida', 1], ['Café da manhã', 'Pão integral', 0.5], ['Lanche', 'Castanha-do-pará', 1], ['Almoço', 'Feijão carioca cozido', 0.5], ['Café da manhã', 'Queijo minas frescal', 1], ['Lanche', 'Maçã', 1], ['Jantar', 'Arroz branco cozido', 0.5], ['Almoço', 'Peito de frango grelhado', 0.5]];
const alimento = nome => ALIMENTOS_BASE.find(a => a.nome === nome);
function cardapio(alvo) {
  const ref = CARDAPIO.map(([r, l]) => [r, l.map(([n, q]) => ({ ...alimento(n), qtd: q }))]);
  const total = () => ref.reduce((t, [, l]) => t + l.reduce((s, i) => s + i.kcal * i.qtd, 0), 0);
  for (const [r, n, q] of EXTRAS) {
    const a = alimento(n);
    if (total() + a.kcal * q > alvo + 50) continue;
    const l = ref.find(x => x[0] === r)[1], ja = l.find(i => i.nome === n);
    ja ? (ja.qtd += q) : l.push({ ...a, qtd: q });
  }
  return { refeicoes: ref, total: Math.round(total()) };
}
