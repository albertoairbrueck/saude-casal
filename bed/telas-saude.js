// Telas de saúde: perfil, peso e balança, medidas do corpo, metas, indicação de dieta e plano da semana.
const AVISO = '<p class="nota aviso">Estimativa para orientar. Não substitui orientação de médico ou nutricionista; procure um antes de mudar muito a dieta ou os treinos.</p>';
const n1 = x => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const n0 = x => Math.round(x).toLocaleString('pt-BR');
const mesAno = iso => new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const num = v => Number(String(v ?? '').trim().replace(',', '.'));
const vazio = v => String(v ?? '').trim() === '';
const carregando = () => { $('#app').innerHTML = '<div class="carregando"><i></i><p class="nota">Carregando…</p></div>'; };
const falhou = (e, volta = '') => { $('#app').innerHTML = `${voltar(volta)}<div class="card"><b>Não deu para carregar</b><p class="erro">${esc(e.message || e)}</p>
  <button id="tentar">Tentar de novo</button></div>`; $('#tentar').onclick = () => { DADOS.cache = {}; render(); }; };
const precisaPerfil = () => `<div class="card"><b>Complete seu perfil primeiro</b><p class="nota">Com sexo, idade, altura, peso e meta o app calcula calorias, metas e o gasto de cada aula.</p><a class="botao" href="#/perfil">Preencher perfil</a></div>`;
const cabecalho = (titulo, volta, sub = '') => `${volta !== null ? voltar(volta) : ''}<h1>${titulo}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}`;
const btnApagar = id => id ? `<button class="mini sec x" data-apagar="${esc(id)}" aria-label="Apagar">✕</button>` : '';
function ligarApagar(aba, depois, pergunta = 'Apagar este registro?') {
  document.querySelectorAll('[data-apagar]').forEach(b => b.onclick = async () => {
    if (!confirm(pergunta)) return;
    b.disabled = true;
    try { await DADOS.apagar(aba, b.dataset.apagar); depois(); } catch (e) { b.disabled = false; alert('Não apagou: ' + e.message); }
  });
}
// Mostra "Salvando…", salva, confere e chama depois(); em erro, deixa tentar de novo.
async function salvando(botao, msg, acao, depois) {
  botao.disabled = true; msg.className = 'nota'; msg.textContent = 'Salvando…';
  try { await acao(); msg.className = 'nota ok'; msg.textContent = 'Salvo e conferido ✓'; setTimeout(depois, 600); }
  catch (e) { msg.className = 'erro'; msg.textContent = 'Não salvou: ' + e.message; botao.disabled = false; }
}

// Gráfico simples: pontos registrados, projeção tracejada e linha da meta.
function grafico(pontos, proj = [], meta, rotulo = 'Evolução do peso') {
  const todos = [...pontos, ...proj];
  if (todos.length < 2) return '';
  const W = 320, H = 150, P = 28;
  const ts = todos.map(p => new Date(p.data).getTime()), ps = todos.map(p => p.peso).concat(meta ? [meta] : []);
  const t0 = Math.min(...ts), t1 = Math.max(...ts) || t0 + 1, lo = Math.floor(Math.min(...ps) - 1), hi = Math.ceil(Math.max(...ps) + 1);
  const x = d => P + (new Date(d).getTime() - t0) / Math.max(t1 - t0, 1) * (W - P - 8), y = v => 8 + (hi - v) / (hi - lo) * (H - 30);
  const linha = l => l.map((p, i) => `${i ? 'L' : 'M'}${x(p.data).toFixed(1)},${y(p.peso).toFixed(1)}`).join('');
  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="${rotulo}">
    <text x="2" y="${y(hi) + 4}">${hi}</text><text x="2" y="${y(lo)}">${lo}</text>
    <text x="${P}" y="${H - 4}">${dataBR(todos[0].data)}</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">${dataBR(todos[todos.length - 1].data)}</text>
    ${meta ? `<line x1="${P}" x2="${W - 8}" y1="${y(meta)}" y2="${y(meta)}" class="g-meta"/><text x="${W - 8}" y="${y(meta) - 4}" text-anchor="end" class="g-meta-t">meta ${n1(meta)}</text>` : ''}
    ${proj.length ? `<path d="${linha(proj)}" class="g-proj"/>` : ''}
    ${pontos.length > 1 ? `<path d="${linha(pontos)}" class="g-linha"/>` : ''}
    ${pontos.map(p => `<circle cx="${x(p.data)}" cy="${y(p.peso)}" r="3" class="g-ponto"/>`).join('')}</svg>`;
}

// ---------- Meu perfil ----------
async function telaPerfil() {
  carregando();
  let m; try { m = await meusDados(); } catch (e) { return falhou(e, '/mais'); }
  const pre = paramsHash(), dePre = {};
  if (location.hash.includes('?')) history.replaceState(null, '', '#/perfil');
  if (num(pre.meta) >= 30) dePre.meta_kg = num(pre.meta);
  if (/^\d{4}-\d{2}-\d{2}$/.test(pre.ate || '')) dePre.data_meta = pre.ate;
  if (RITMO[pre.ritmo]) dePre.ritmo = pre.ritmo;
  if (TREINO[pre.treino]) dePre.nivel = pre.treino;
  if (FATOR[pre.ativ]) dePre.atividade = pre.ativ;
  const p = { ...(m.perfil || { data_meta: '2027-03-31', atividade: 'sedentario', ritmo: 'moderado' }), ...dePre };
  const op = (v, t, atual) => `<option value="${v}" ${String(atual) === v ? 'selected' : ''}>${t}</option>`;
  const dt = await minhaDieta().catch(() => null);
  $('#app').innerHTML = `${cabecalho('Meu perfil', m.perfil ? '/mais' : '', 'Usado para calcular calorias, metas e o gasto de cada aula.')}
    ${Object.keys(dePre).length ? '<div class="card destaque-borda"><b>Valores do link já preenchidos</b><small>Confira e toque em "Salvar perfil".</small></div>' : ''}
    <div class="card form">
      <label>Sexo (para a fórmula de gasto)<select id="sexo">${op('', 'Escolha', p.sexo)}${op('M', 'Masculino', p.sexo)}${op('F', 'Feminino', p.sexo)}</select></label>
      <div class="duas"><label>Idade (anos)<input id="idade" inputmode="numeric" value="${esc(p.idade ?? '')}"></label>
      <label>Altura (m)<input id="altura" inputmode="decimal" placeholder="1,70" value="${p.altura_m ? String(p.altura_m).replace('.', ',') : ''}"></label></div>
      ${m.peso ? `<p class="nota">Peso atual: ${n1(m.peso)} kg (de ${dataBR(m.dataPeso)}). Para mudar, use <a href="#/peso">Peso e balança</a>.</p>` :
      `<label>Peso atual (kg)<input id="peso" inputmode="decimal" placeholder="ex.: 80,5"></label>`}
      <div class="duas"><label>Peso da meta (kg)<input id="meta" inputmode="decimal" value="${p.meta_kg ? String(p.meta_kg).replace('.', ',') : ''}"></label>
      <label>Até quando<input id="dmeta" type="date" value="${esc(p.data_meta || '2027-03-31')}"></label></div>
      <label>Seu dia a dia, sem contar os treinos<select id="ativ">${op('sedentario', 'Sentado a maior parte do dia', p.atividade)}${op('leve', 'Anda um pouco (trabalho em pé, a pé)', p.atividade)}${op('moderado', 'Bastante ativo (trabalho braçal)', p.atividade)}</select></label>
      <label>Seus treinos<select id="treino">${Object.entries(TREINO).map(([v, t]) => op(v, t.txt, nivelTreino(p))).join('')}</select></label>
      <p class="nota" id="protNota"></p>
      <label>Ritmo para perder peso<select id="ritmo">${op('leve', 'Leve (cerca de 300 kcal a menos por dia)', p.ritmo)}${op('moderado', 'Moderado (cerca de 500 kcal a menos)', p.ritmo)}${op('rapido', 'Mais rápido (cerca de 750 kcal a menos, com piso seguro)', p.ritmo)}</select></label>
      <details ${p.kcal_meta ? 'open' : ''}><summary>Meta de calorias própria (opcional)</summary>
        <label>Calorias por dia que o nutricionista, o médico ou a IA indicou<input id="kmeta" inputmode="numeric" placeholder="deixe vazio para o app calcular" value="${p.kcal_meta || ''}"></label>
        <p class="nota">Se preencher, o app usa esse número no lugar do cálculo dele.</p></details>
      <button id="salvar">Salvar perfil</button><p id="msg" class="nota"></p></div>
    ${dt ? cardDieta(dt) : ''}`;
  // Mostra na hora a meta de proteína do nível escolhido.
  const notaProt = () => { const [a, b] = TREINO[$('#treino').value].g, alt = num($('#altura').value), alt_m = alt > 3 ? alt / 100 : alt, w = m.peso || num($('#peso') && $('#peso').value);
    const g = `${a.toFixed(1).replace('.', ',')} a ${b.toFixed(1).replace('.', ',')} g de proteína por kg`;
    $('#protNota').textContent = w >= 30 && alt_m >= 1.2 ? (([x, y]) => `Meta de proteína: cerca de ${x} a ${y} g por dia (${g}).`)(metaProteina({ nivel: $('#treino').value, altura_m: alt_m, meta_kg: num($('#meta').value) }, w)) : `Meta de proteína: ${g}.`; };
  ['#treino', '#altura', '#meta', '#peso'].forEach(s => $(s) && ($(s).oninput = $(s).onchange = notaProt)); notaProt();
  $('#salvar').onclick = () => {
    const item = { sexo: $('#sexo').value, idade: num($('#idade').value), altura_m: num($('#altura').value), meta_kg: num($('#meta').value),
      data_meta: $('#dmeta').value, atividade: $('#ativ').value, nivel: $('#treino').value, ritmo: $('#ritmo').value, peso_kg: m.peso || num($('#peso') && $('#peso').value),
      kcal_meta: vazio($('#kmeta').value) ? '' : num($('#kmeta').value), data: hoje() };
    if (item.altura_m > 3) item.altura_m /= 100; // digitou em cm
    const erro = !item.sexo ? 'Escolha o sexo.' : !(item.idade >= 14 && item.idade <= 100) ? 'Confira a idade.' :
      !(item.altura_m >= 1.2 && item.altura_m <= 2.3) ? 'Confira a altura (em metros, ex.: 1,70).' : !(item.peso_kg >= 30 && item.peso_kg <= 300) ? 'Confira o peso.' :
      !(item.meta_kg >= 30 && item.meta_kg <= 300) ? 'Confira o peso da meta.' : !(item.data_meta > hoje()) ? 'A data da meta precisa ser depois de hoje.' :
      item.kcal_meta !== '' && !(item.kcal_meta >= 1000 && item.kcal_meta <= 5000) ? 'A meta de calorias precisa ficar entre 1.000 e 5.000.' : '';
    if (erro) { $('#msg').className = 'erro'; return ($('#msg').textContent = erro); }
    salvando($('#salvar'), $('#msg'), async () => {
      await DADOS.add('Perfis', item);
      if (!m.peso) await DADOS.add('Medidas', { data: hoje(), peso_kg: item.peso_kg, gordura_pct: '' });
      await meusDados();
    }, () => ir('/meuplano'));
  };
}

// ---------- Peso e balança ----------
const BALANCA = [['gordura_pct', '% de gordura', '%', 3, 70], ['musculo_kg', 'Massa muscular', 'kg', 10, 120], ['visceral', 'Gordura visceral (nível)', '', 1, 60],
  ['agua_pct', '% de água', '%', 20, 80], ['ossea_kg', 'Massa óssea', 'kg', 0.5, 8], ['tmb_kcal', 'Metabolismo basal (TMB)', 'kcal', 800, 4500], ['idade_metabolica', 'Idade metabólica', 'anos', 10, 100]];
// Massa magra e massa de gordura saem do peso e do % de gordura (massa magra = peso × (1 − gordura)).
const massas = x => x.peso_kg > 0 && x.gordura_pct > 0 ? { magra: x.peso_kg * (1 - x.gordura_pct / 100), gorda: x.peso_kg * x.gordura_pct / 100 } : null;
const balancaTxt = x => [...BALANCA.filter(([c]) => x[c] > 0).map(([c, nome, u]) => `${nome.replace('(nível)', '').trim()} ${n1(x[c])}${u === '%' ? '%' : u ? ' ' + u : ''}`),
  ...(massas(x) ? [`massa magra ${n1(massas(x).magra)} kg`, `massa de gordura ${n1(massas(x).gorda)} kg`] : [])].join(' · ');
// Nomes aceitos no link ou no texto colado para cada campo.
const CAMPO_LINK = { peso: ['peso', 'peso_kg'], data: ['data'], gordura_pct: ['gordura', 'gordura_pct'], musculo_kg: ['musculo', 'musculo_kg'],
  visceral: ['visceral'], agua_pct: ['agua', 'agua_pct'], ossea_kg: ['ossea', 'ossos', 'ossea_kg'], tmb_kcal: ['tmb', 'basal', 'metabolismo', 'tmb_kcal'],
  idade_metabolica: ['idade_metabolica', 'idademet'] };
async function telaPeso() {
  // Números vindos de um link (#/peso?peso=…): guarda e limpa o endereço, para não preencher de novo depois de salvar.
  const pre = paramsHash();
  if (location.hash.includes('?')) history.replaceState(null, '', '#/peso');
  carregando();
  let m; try { m = await meusDados(); } catch (e) { return falhou(e, '/progresso'); }
  const imc = m.perfil && m.peso ? m.peso / m.perfil.altura_m ** 2 : 0;
  const prim = m.medidas[0], ult = m.medidas[m.medidas.length - 1];
  $('#app').innerHTML = `${cabecalho('Peso e balança', '/progresso')}
    ${m.peso ? `<div class="card destaque"><b>${n1(m.peso)} kg</b><small>em ${dataBR(m.dataPeso)}${imc ? ` · IMC ${n1(imc)} (${imcClasse(imc)})` : ''}
      ${prim && m.medidas.length > 1 ? `<br>${m.peso - prim.peso_kg <= 0 ? '' : '+'}${n1(m.peso - prim.peso_kg)} kg desde ${dataBR(prim.data)}` : ''}</small>
      ${ult && balancaTxt(ult) ? `<p class="nota">${esc(balancaTxt(ult))}</p>` : ''}</div>` : ''}
    ${grafico(m.medidas.map(x => ({ data: x.data, peso: x.peso_kg })), [], m.perfil && m.perfil.meta_kg)}
    ${Object.keys(pre).length ? '<div class="card destaque-borda"><b>Números do link já preenchidos</b><small>Confira abaixo e toque em "Conferir e salvar".</small></div>' : ''}
    <div class="card form" id="form"><b>Novo registro</b>
      <div class="duas"><label>Peso (kg)<input id="peso" inputmode="decimal" placeholder="ex.: 98,4"></label>
      <label>Data<input id="data" type="date" value="${hoje()}" max="${hoje()}"></label></div>
      <details><summary>Mais dados da balança (opcional)</summary><div class="duas">
        ${BALANCA.map(([c, nome, u]) => `<label>${nome}${u ? ` (${u})` : ''}<input id="b_${c}" inputmode="decimal"></label>`).join('')}</div>
        <p class="nota">Balanças de bioimpedância mostram esses números. Preencha só os que a sua mostrar.</p></details>
      <details><summary>Colar números de uma mensagem</summary>
        <textarea id="colar" rows="3" placeholder="peso=98,4; gordura=30,1; visceral=12"></textarea>
        <button class="sec" id="usar">Preencher com o texto colado</button></details>
      <button id="conferir">Conferir e salvar</button><p id="msg" class="nota"></p></div>
    <h2>Histórico</h2>${m.medidas.length ? [...m.medidas].reverse().map(x => `
      <div class="card linha-ex"><span>${dataBR(x.data)} · <b class="in">${n1(x.peso_kg)} kg</b>${balancaTxt(x) ? `<small class="bl">${esc(balancaTxt(x))}</small>` : ''}</span>${btnApagar(x.id)}</div>`).join('') : '<p class="nota">Nenhum registro ainda.</p>'}
    <p class="nota">Pese sempre no mesmo horário (de manhã, em jejum, depois do banheiro). O % de gordura da balança varia com a hidratação; olhe a tendência, não um dia.</p>`;
  // Preenche o formulário (nada é salvo sem a pessoa conferir).
  const preencher = o => {
    const v = k => (CAMPO_LINK[k] || []).map(n => o[n]).find(x => !vazio(x));
    if (!vazio(v('peso'))) $('#peso').value = v('peso');
    if (/^\d{4}-\d{2}-\d{2}$/.test(v('data') || '') && v('data') <= hoje()) $('#data').value = v('data');
    let algum = false;
    BALANCA.forEach(([c]) => { const x = v(c); if (!vazio(x)) { $('#b_' + c).value = x; algum = true; } });
    if (algum) $('#form details').open = true;
  };
  if (Object.keys(pre).length) preencher(pre);
  $('#usar').onclick = () => preencher(lerPares($('#colar').value));
  $('#conferir').onclick = () => {
    const peso = num($('#peso').value), data = $('#data').value, extra = {};
    if (!(peso >= 30 && peso <= 300)) return ($('#msg').className = 'erro', $('#msg').textContent = 'Digite um peso entre 30 e 300 kg.');
    for (const [c, nome, , lo, hi] of BALANCA) {
      const v = $('#b_' + c).value;
      if (vazio(v)) { extra[c] = ''; continue; }
      if (!(num(v) >= lo && num(v) <= hi)) return ($('#msg').className = 'erro', $('#msg').textContent = `${nome}: confira o valor (entre ${n1(lo)} e ${n1(hi)}).`);
      extra[c] = num(v);
    }
    if (!data || data > hoje()) return ($('#msg').className = 'erro', $('#msg').textContent = 'Confira a data.');
    const dif = m.peso ? peso - m.peso : 0, item = { data, peso_kg: peso, ...extra };
    $('#form').innerHTML = `<b>Está certo?</b><p>${n1(peso)} kg em ${dataBR(data)}.</p>${balancaTxt(item) ? `<p class="nota">${esc(balancaTxt(item))}</p>` : ''}
      ${Math.abs(dif) >= 3 ? `<p class="erro">É ${n1(Math.abs(dif))} kg ${dif > 0 ? 'a mais' : 'a menos'} que o último registro. Confira o valor.</p>` : ''}
      <div class="botoes"><button class="sec" id="corrigir">Corrigir</button><button id="sim">Sim, salvar</button></div><p id="msg" class="nota"></p>`;
    $('#corrigir').onclick = telaPeso;
    $('#sim').onclick = () => salvando($('#sim'), $('#msg'), () => DADOS.add('Medidas', item), telaPeso);
  };
  ligarApagar('Medidas', telaPeso);
}

// ---------- Medidas do corpo (fita métrica) ----------
const FITA = [['cintura_cm', 'Cintura', 'na altura do umbigo, sem apertar, depois de soltar o ar'], ['quadril_cm', 'Quadril', 'na parte mais larga do bumbum'],
  ['pescoco_cm', 'Pescoço', 'logo abaixo do pomo de adão'], ['abdomen_cm', 'Abdômen', 'na parte mais larga da barriga'],
  ['braco_cm', 'Braço', 'no meio do braço relaxado'], ['coxa_cm', 'Coxa', 'no meio da coxa, em pé']];
function indicesCorpo(p, peso, c) {
  if (!c) return [];
  const h = p && p.altura_m * 100, out = [];
  if (p && peso) { const imc = peso / p.altura_m ** 2; out.push(['IMC', n1(imc), imcClasse(imc)]); }
  if (c.cintura_cm) {
    if (p) out.push(['Cintura', n0(c.cintura_cm) + ' cm', cinturaRisco(p.sexo, c.cintura_cm)]);
    if (h) out.push(['Cintura ÷ altura (RCE)', String(Math.round(c.cintura_cm / h * 100) / 100).replace('.', ','), rceRisco(c.cintura_cm / h)]);
    if (c.quadril_cm && p) out.push(['Cintura ÷ quadril (RCQ)', String(Math.round(c.cintura_cm / c.quadril_cm * 100) / 100).replace('.', ','), rcqRisco(p.sexo, c.cintura_cm / c.quadril_cm)]);
  }
  const g = gorduraFita(p, c);
  if (g > 3 && g < 70) out.push(['% de gordura pela fita', n1(g) + '%', 'método da Marinha dos EUA']);
  return out;
}
async function telaCorpo() {
  carregando();
  let m, corpo; try { [m, corpo] = await Promise.all([meusDados(), DADOS.ler('Corpo')]); } catch (e) { return falhou(e, '/progresso'); }
  corpo = [...corpo].sort((a, b) => a.data < b.data ? -1 : 1);
  const ult = corpo[corpo.length - 1], prim = corpo[0];
  const ind = indicesCorpo(m.perfil, m.peso, ult);
  $('#app').innerHTML = `${cabecalho('Medidas do corpo', '/progresso', 'Fita métrica: a cintura mostra a perda de gordura mesmo quando a balança para.')}
    ${ult ? `<div class="card"><b>Última medida · ${dataBR(ult.data)}</b>
      ${ind.map(([n, v, c]) => `<p class="linha">${n}: <b class="in">${v}</b> <small>${esc(c)}</small></p>`).join('')}
      ${prim && prim !== ult && prim.cintura_cm && ult.cintura_cm ? `<p class="nota">Cintura: ${n1(ult.cintura_cm - prim.cintura_cm)} cm desde ${dataBR(prim.data)}.</p>` : ''}</div>` : ''}
    ${grafico(corpo.filter(c => c.cintura_cm > 0).map(c => ({ data: c.data, peso: c.cintura_cm })), [], 0, 'Evolução da cintura')}
    <div class="card form" id="form"><b>Nova medida (em cm)</b><div class="duas">
      ${FITA.map(([c, nome, dica]) => `<label>${nome}<input id="f_${c}" inputmode="decimal"><small>${dica}</small></label>`).join('')}</div>
      <label>Data<input id="data" type="date" value="${hoje()}" max="${hoje()}"></label>
      <button id="salvar">Salvar medidas</button><p id="msg" class="nota"></p></div>
    <h2>Histórico</h2>${corpo.length ? [...corpo].reverse().map(c => `<div class="card linha-ex"><span>${dataBR(c.data)}<small class="bl">${FITA.filter(([k]) => c[k] > 0).map(([k, nome]) => `${nome} ${n1(c[k])}`).join(' · ')}</small></span>${btnApagar(c.id)}</div>`).join('') : '<p class="nota">Nenhuma medida ainda.</p>'}
    <p class="nota">Meça a cada 2 a 4 semanas, de manhã, sempre no mesmo lugar do corpo. As referências de risco (cintura, RCE e RCQ) são da OMS e da ABESO; quem interpreta é o médico.</p>`;
  $('#salvar').onclick = () => {
    const item = { data: $('#data').value }; let algum = false;
    for (const [c, nome] of FITA) {
      const v = $('#f_' + c).value;
      if (vazio(v)) { item[c] = ''; continue; }
      if (!(num(v) >= 15 && num(v) <= 250)) return ($('#msg').className = 'erro', $('#msg').textContent = `${nome}: confira o valor em centímetros.`);
      item[c] = num(v); algum = true;
    }
    if (!algum) return ($('#msg').className = 'erro', $('#msg').textContent = 'Preencha pelo menos uma medida.');
    if (!item.data || item.data > hoje()) return ($('#msg').className = 'erro', $('#msg').textContent = 'Confira a data.');
    salvando($('#salvar'), $('#msg'), () => DADOS.add('Corpo', item), telaCorpo);
  };
  ligarApagar('Corpo', telaCorpo);
}

// ---------- Indicação de dieta ----------
async function telaIndicacao() {
  carregando();
  let m, dt; try { [m, dt] = await Promise.all([meusDados(), minhaDieta()]); } catch (e) { return falhou(e, '/dieta'); }
  if (!m.perfil || !m.peso) return ($('#app').innerHTML = cabecalho('Indicação de dieta', '/dieta') + precisaPerfil());
  const p = m.perfil, kcal = metaKcal(p, m.peso, m.gordura), gasto = gastoDia(p, m.peso, m.gordura);
  const c = dt.escolhida && dt.d.base ? cardapioDieta(dt.d, kcal) : cardapio(kcal), [pMin, pMax] = metaProteina(p, m.peso);
  const refs = c.refeicoes.map(x => x.length === 3 ? x : [x[0], '', x[1]]); // o cardápio das dietas traz o horário de cada refeição
  const outra = dt.escolhida && dt.d.id !== 'padrao'; // outra dieta: as regras dela valem no lugar das dicas gerais
  $('#app').innerHTML = `${cabecalho('Indicação de dieta', '/dieta')}
    <div class="card destaque"><b>Cerca de ${n0(kcal)} kcal por dia</b>
      <small>${p.kcal_meta >= 1000 ? 'Meta que você definiu no perfil.' : `Seu gasto estimado sem treino é ${n0(gasto)} kcal. Os treinos gastam a mais, e essa diferença é o que faz o peso baixar. O app nunca sugere menos de ${n0(piso(p, m.peso, m.gordura))} kcal.`}</small></div>
    ${cardDieta(dt)}
    ${dt.escolhida && dt.d.id !== 'padrao' ? `<div class="card"><b>Regras da sua dieta</b>${listaHtml(dt.d.regras)}<a class="mini-link" href="#/dietas/${dt.d.id}">Ver tudo sobre a dieta</a></div>` : ''}
    <div class="card"><b>Como montar o dia</b><ul>
      ${outra ? '' : '<li>Metade do prato com verduras e legumes, 1/4 com arroz, feijão, batata ou mandioca e 1/4 com carne, frango, peixe ou ovo.</li>'}
      <li>Proteína: cerca de ${pMin} a ${pMax} g por dia (${TREINO[nivelTreino(p)].curto}), espalhada nas refeições. Ajuda a manter o músculo enquanto perde gordura. Para mudar o nível de treino, use o <a href="#/perfil">perfil</a>.</li>
      <li>Água: cerca de ${n1(aguaMetaMl(m.peso) / 1000)} litros por dia, mais nos dias de treino e de calor.</li>
      ${outra ? '' : `<li>Sai cedo? Deixe o café pronto na véspera (pão com queijo, fruta, iogurte) ou leve na bolsa.</li>
      <li>Almoço às 14h: um lanche pequeno às 10h (fruta ou castanhas) evita chegar com muita fome.</li>`}
      <li>Deixe refrigerante, doce, fritura e bebida alcoólica para momentos pontuais, e não pule refeições para compensar.</li></ul></div>
    <h2>Exemplo de dia (~${n0(c.total)} kcal · ${c.prot} g de proteína)</h2>
    ${refs.map(([r, hora, l], k) => l.length ? `<div class="card"><b>${r} <small class="in">${hora ? '· ' + esc(hora) + ' ' : ''}· ${n0(l.reduce((t, i) => t + i.kcal, 0))} kcal</small></b>
      ${l.map(i => `<p class="linha">${qtdTxt(i.qtd)} × ${esc(i.medida)} de ${esc(i.nome)} <small>(${n0(i.kcal)} kcal)</small></p>`).join('')}
      <button class="mini sec" data-comi="${k}">Comi isso hoje</button><p class="nota" id="ok${k}"></p></div>` : '').join('')}
    <p class="nota">Troque à vontade por alimentos parecidos (frango por carne magra ou ovo, arroz por batata ou macarrão) e confira o total na tela Comida.</p>
    ${AVISO}`;
  document.querySelectorAll('[data-comi]').forEach(b => b.onclick = async () => {
    const [r, , l] = refs[b.dataset.comi], msg = $('#ok' + b.dataset.comi);
    b.disabled = true; msg.textContent = 'Salvando…';
    try {
      await DADOS.addVarios('Refeicoes', l.map(i => itemRefeicao(alimento(i.nome), alimento(i.nome).unidades.find(u => u.nome === i.medida), i.qtd, hoje(), r)));
      msg.className = 'nota ok'; msg.textContent = 'Anotado em Comida ✓';
    } catch (e) { msg.className = 'erro'; msg.textContent = 'Não salvou: ' + e.message; b.disabled = false; }
  });
}

// ---------- Metas ----------
async function telaMetas() {
  carregando();
  let m; try { m = await meusDados(); } catch (e) { return falhou(e, '/progresso'); }
  if (!m.perfil || !m.peso) return ($('#app').innerHTML = cabecalho('Metas', '/progresso') + precisaPerfil());
  const p = m.perfil, data0 = m.dataPeso || hoje();
  if (m.peso <= p.meta_kg) return ($('#app').innerHTML = `${cabecalho('Metas', '/progresso')}<div class="card destaque"><b>Meta atingida! 🎉</b><small>Você está com ${n1(m.peso)} kg e a meta era ${n1(p.meta_kg)} kg. Ajuste a meta no <a href="#/perfil">perfil</a>.</small></div>`);
  const a = analisarMeta(p, m.peso, m.gordura, data0);
  const perder = m.peso - p.meta_kg, lim = a.chega && a.chega > p.data_meta ? a.chega : p.data_meta, ate = proj => proj.filter(x => x.data <= lim);
  $('#app').innerHTML = `${cabecalho('Metas', '/progresso')}
    <div class="card destaque"><b>${n1(m.peso)} kg → ${n1(p.meta_kg)} kg</b><small>Faltam ${n1(perder)} kg até ${dataBR(p.data_meta)} (${n0(a.sem)} semanas).</small></div>
    <div class="card"><b>Ritmo</b>
      <p>Para chegar na data, seria preciso perder <b class="in">${n1(a.precisa)} kg por semana</b>. Um ritmo seguro costuma ser de até cerca de 1% do peso por semana, ou seja, até ${n1(a.seguro)} kg agora.</p>
      ${a.rapido ? `<p class="erro">Essa data pede um ritmo mais rápido que o seguro.</p>` : '<p class="ok">Essa data está dentro de um ritmo seguro.</p>'}</div>
    <div class="card"><b>Meta mais realista</b>
      <p>Seguindo o plano de treinos e cerca de ${n0(a.kcal)} kcal por dia:</p>
      <ul><li>Em ${dataBR(p.data_meta)}: cerca de <b class="in">${n0(a.naData)} kg</b> (${n1(m.peso - a.naData)} kg a menos).</li>
      <li>${n1(p.meta_kg)} kg: por volta de <b class="in">${a.chega ? mesAno(a.chega) : 'mais de 2 anos'}</b>.</li>
      <li>No limite seguro de 1% por semana, daria para chegar a cerca de ${n0(Math.max(a.limiteNaData, p.meta_kg))} kg em ${dataBR(p.data_meta)}.</li></ul>
      <p class="nota">No começo o peso costuma cair mais rápido (água e intestino) e depois desacelera. A conta usa 7.700 kcal ≈ 1 kg de gordura.</p></div>
    ${grafico(m.medidas.map(x => ({ data: x.data, peso: x.peso_kg })), ate(a.proj), p.meta_kg)}
    <p class="nota legenda"><span class="l1"></span> registrado <span class="l2"></span> projeção do plano</p>
    <a class="botao" href="#/meuplano">Ver meu plano completo</a><a class="botao sec2" href="#/plano">Ver plano de atividades</a><a class="botao sec2" href="#/indicacao">Ver indicação de dieta</a>
    <a class="botao sec2" href="#/perfil">Mudar meta, data ou ritmo</a>
    ${AVISO}`;
}

// ---------- Plano da semana ----------
const avisoDor = dores => dores.length ? `<div class="card alerta"><b>Atenção: dor anotada</b><p>${dores.map(d => `${esc(d.texto || 'Dor')} (${n0(d.valor1)} de 10, em ${dataBR(d.data)})`).join('; ')}.</p>
  <p class="nota">Evite exercícios que forcem essa região, troque por uma aula mais leve ou descanse. Se a dor for forte, piorar ou durar mais de uma semana, procure um médico ou fisioterapeuta. Quando melhorar, anote em <a href="#/saude">Saúde</a>.</p></div>` : '';
async function telaPlano(sem) {
  carregando();
  let m, feitos, saude; try { [m, feitos, saude] = await Promise.all([meusDados(), DADOS.ler('Feitos'), DADOS.ler('Saude')]); } catch (e) { return falhou(e, '/treinos'); }
  const atual = semanaDoPlano(m.perfil && m.perfil.inicio), s = Math.max(1, Number(sem) || atual);
  const ini = new Date((m.perfil && m.perfil.inicio || hoje()) + 'T12:00'); ini.setDate(ini.getDate() + (s - 1) * 7);
  const datas = [...Array(7)].map((_, i) => { const d = new Date(ini); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10); });
  const plano = planoSemana(s), peso = m.peso;
  const feito = (nome, d) => feitos.some(f => f.treino === nome && (d ? f.data === d : datas.includes(f.data)));
  const extras = feitos.filter(f => f.tipo === 'extra' && datas.includes(f.data));
  const total = peso ? kcalSemanaPlano(s, peso) : 0, feitoKcal = feitos.filter(f => datas.includes(f.data)).reduce((t, f) => t + (f.kcal || 0), 0);
  $('#app').innerHTML = `${cabecalho('Plano da semana', '/treinos')}
    ${avisoDor(doresAtivas(saude))}
    <div class="topo dia">${s > 1 ? `<a href="#/plano/${s - 1}" aria-label="Semana anterior">‹</a>` : '<span></span>'}<b>Semana ${s}${s === atual ? ' (atual)' : ''}</b><a href="#/plano/${s + 1}" aria-label="Próxima semana">›</a></div>
    <p class="nota">${FASES[fase(s)]}. ${dataBR(datas[0])} a ${dataBR(datas[6])}.</p>
    ${peso ? `<div class="card destaque"><b>~${n0(total)} kcal no plano</b><small>gasto estimado dos treinos para ${n1(peso)} kg${feitoKcal ? ` · feito até agora: ~${n0(feitoKcal)} kcal` : ''}</small></div>` : precisaPerfil()}
    ${datas.map(d => {
      const dow = new Date(d + 'T12:00').getDay(), dia = plano[dow], nome = SEMANA[dow] + ' ' + dataBR(d).slice(0, 5) + (d === hoje() ? ' · hoje' : '');
      const ext = extras.filter(f => f.data === d).map(f => `<p class="linha">✓ ${esc(f.treino)} <small>(${f.minutos} min${f.kcal ? ` · ~${n0(f.kcal)} kcal` : ''})</small></p>`).join('');
      if (!dia) return `<div class="card off-dia ${d === hoje() ? 'hoje' : ''}"><b>${nome}</b><small>Descanso</small>${ext}</div>`;
      if (dia.caminhada) return `<div class="card aula ${d === hoje() ? 'hoje' : ''}" style="--cor:var(--cinza)"><b>${nome}: ${esc(dia.nome)} ${feito(dia.nome, d) ? '✓' : ''}</b>
        <small>${peso ? `~${n0(kcalDiaPlano(dia, peso))} kcal · ` : ''}pode trocar por bicicleta, corrida ou outra atividade</small>${ext}
        ${feito(dia.nome, d) || d > hoje() ? '' : `<button class="mini sec" data-cam="${d}">Marcar caminhada feita</button> <a class="mini-link" href="#/atividade">Fiz outra atividade</a>`}</div>`;
      const c = cat(dia.categoria);
      return `<div class="card aula ${d === hoje() ? 'hoje' : ''}" style="--cor:${c.cor}"><b>${nome}: ${esc(c.nome)} · ${minutosDia(dia)} min${peso ? ` · ~${n0(kcalDiaPlano(dia, peso))} kcal` : ''}</b>
        ${dia.itens.map(v => `<a class="linha" href="#/video/${v.id}">${feito(v.nome) ? '✓' : '▶'} ${esc(v.nome)} <small>(${v.minutos} min${peso ? ` · ~${n0(kcalVideo(v, peso))} kcal` : ''})</small></a>`).join('')}${ext}</div>`;
    }).join('')}
    <a class="botao sec2" href="#/atividade">Registrar caminhada, bicicleta, corrida…</a>
    <p class="nota">Cada dia de aula é alongamento de início + aquecimento + aula + alongamento final, e os alongamentos alternam entre as rotinas A e B. Ao terminar cada vídeo, toque em "Marcar aula como feita". Se faltar um dia, siga a semana normalmente.</p>
    <p class="nota">Calorias = MET da atividade × seu peso × duração. A duração dos vídeos inclui pausas e explicações, então o gasto real pode ser menor.</p>
    ${AVISO}`;
  document.querySelectorAll('[data-cam]').forEach(b => b.onclick = async () => {
    const dia = plano[new Date(b.dataset.cam + 'T12:00').getDay()];
    b.disabled = true; b.textContent = 'Salvando…';
    try { await registrarFeito({ data: b.dataset.cam, tipo: 'extra', treino: dia.nome, minutos: dia.minutos, kcal: peso ? kcalDiaPlano(dia, peso) : '' }); telaPlano(s); }
    catch (e) { b.disabled = false; b.textContent = 'Tentar de novo'; alert('Não salvou: ' + e.message); }
  });
}

// ---------- Meu plano: metas do dia, ritmo, dieta na rotina, treinos até a meta e pesagens ----------
const RITMO_TXT = { leve: 'leve', moderado: 'moderado', rapido: 'mais rápido' };
const pesoEm = (proj, data) => { // peso da projeção numa data (interpolado entre as semanas)
  const t = new Date(data).getTime(), i = proj.findIndex(x => new Date(x.data).getTime() >= t);
  if (i <= 0) return proj[Math.max(i, 0)].peso;
  const a = proj[i - 1], b = proj[i], ta = new Date(a.data).getTime(), tb = new Date(b.data).getTime();
  return a.peso + (b.peso - a.peso) * (t - ta) / (tb - ta);
};
async function telaMeuPlano() {
  carregando();
  let m, dt; try { [m, dt] = await Promise.all([meusDados(), minhaDieta()]); } catch (e) { return falhou(e, '/progresso'); }
  if (!m.perfil || !m.peso) return ($('#app').innerHTML = cabecalho('Meu plano', '/progresso') + precisaPerfil());
  const p = m.perfil, data0 = m.dataPeso || hoje();
  if (m.peso <= p.meta_kg) return ($('#app').innerHTML = `${cabecalho('Meu plano', '/progresso')}<div class="card destaque"><b>Meta atingida! 🎉</b><small>Você está com ${n1(m.peso)} kg e a meta era ${n1(p.meta_kg)} kg. Defina a próxima no <a href="#/perfil">perfil</a>.</small></div>`);
  const kcal = metaKcal(p, m.peso, m.gordura), [pMin, pMax] = metaProteina(p, m.peso), agua = aguaMetaMl(m.peso);
  const a = analisarMeta(p, m.peso, m.gordura, data0), imc = m.peso / p.altura_m ** 2;
  // Acompanhamento: projeção feita a partir da primeira pesagem desta meta, comparada com a pesagem mais recente.
  const ini = inicioDaMeta(m.perfis || [], p), desde = m.medidas.filter(x => x.data >= ini), base = desde[0];
  let acomp = '';
  if (base && desde.length > 1 && data0 > base.data) {
    const g = base.gordura_pct || m.gordura, pb = projetar(p, base.peso_kg, g, base.data, metaKcal(p, base.peso_kg, g), semanaDoPlano(p.inicio, base.data), 400);
    const esp = pesoEm(pb, data0), dif = m.peso - esp;
    acomp = `<p>Desde ${dataBR(base.data)}: <b class="in">${n1(m.peso - base.peso_kg)} kg</b>. O plano previa cerca de ${n1(esp - base.peso_kg)} kg até ${dataBR(data0)}.</p>
      <p class="${dif <= 0.3 ? 'ok' : 'nota'}">${dif <= -0.3 ? `Você está ${n1(-dif)} kg à frente do previsto.` : dif <= 0.3 ? 'Você está no ritmo previsto.' : `Está ${n1(dif)} kg acima do previsto. Normal oscilar; confira as calorias anotadas e os treinos da semana.`}</p>`;
  }
  const ultBal = [...m.medidas].reverse().find(x => x.visceral > 0);
  const medico = (ultBal && visceralAlta(ultBal.visceral)) || imc >= 35;
  const c = cardapioDieta(dt.d, kcal), lim = a.chega && a.chega > p.data_meta ? a.chega : p.data_meta;
  // Fases do plano de treinos com as datas de cada uma.
  const inicioPlano = p.inicio || hoje(), dataSem = s => { const d = new Date(inicioPlano + 'T12:00'); d.setDate(d.getDate() + (s - 1) * 7); return d.toISOString().slice(0, 10); };
  const sAtual = semanaDoPlano(p.inicio), fAtual = fase(sAtual);
  const fases = [[1, 1, 2, 'Começo leve', '3 aulas de iniciante (calistenia, pilates e boxe) e 2 caminhadas de 20 min. O objetivo é criar o hábito sem dor no dia seguinte.'],
    [2, 3, 8, 'Ritmo de verdade', '5 aulas de iniciante (calistenia, pilates, boxe, yoga e muay thai) e 1 caminhada de 30 min. Nos dias livres, se o corpo estiver bem, mais 20 a 30 min de caminhada ou bicicleta.'],
    [3, 9, 0, 'Subindo o nível', 'As mesmas 5 aulas no intermediário, só quando o iniciante estiver confortável (dá para conversar durante a aula). Continue com a caminhada.']];
  const linhaPeso = x => { const ms = massas(x); return `<tr><td>${dataBR(x.data)}</td><td>${n1(x.peso_kg)}</td><td>${x.gordura_pct ? n1(x.gordura_pct) + '%' : '–'}</td><td>${ms ? n1(ms.magra) : '–'}</td><td>${ms ? n1(ms.gorda) : '–'}</td></tr>`; };
  $('#app').innerHTML = `${cabecalho('Meu plano', '/progresso', `Rumo a ${n1(p.meta_kg)} kg. Ritmo escolhido: ${RITMO_TXT[p.ritmo] || 'moderado'}.`)}
    <div class="card destaque"><b>${n1(m.peso)} kg → ${n1(p.meta_kg)} kg</b><small>Faltam ${n1(m.peso - p.meta_kg)} kg. Última pesagem em ${dataBR(data0)} · IMC ${n1(imc)} (${imcClasse(imc)}).</small></div>
    <a class="card menu" href="#/avatar"><b>🧍 Ver meu avatar hoje e na meta</b><small>O boneco dos exercícios com o seu corpo, que afina a cada pesagem</small></a>
    <h2>Todo dia</h2>
    <div class="card"><div class="tres peq"><div><b>${n0(kcal)}</b><small>kcal por dia</small></div><div><b>${pMin}–${pMax} g</b><small>de proteína</small></div><div><b>${n1(agua / 1000)} L</b><small>de água</small></div></div>
      <p class="nota">Proteína pelo nível de treino do perfil (${TREINO[nivelTreino(p)].curto})${dt.d.proteinaAlta ? `; na sua dieta, mire perto de ${pMax} g` : ''}. As calorias nunca ficam abaixo de ${n0(piso(p, m.peso, m.gordura))} kcal, e os treinos gastam a mais.</p></div>
    ${cardDieta(dt)}
    <h2>Ritmo e data</h2>
    <div class="card">
      <p>Para chegar em ${dataBR(p.data_meta)} seria preciso perder <b class="in">${n1(a.precisa)} kg por semana</b>. O limite seguro fica em 0,5 a 1 kg por semana, até cerca de 1% do peso (${n1(a.seguro)} kg agora).</p>
      <ul><li>Neste plano: cerca de <b class="in">${n1(a.primeiraSemana)} kg por semana</b> agora, diminuindo aos poucos conforme o peso cai.</li>
      <li>Em ${dataBR(p.data_meta)}: cerca de <b class="in">${n0(a.naData)} kg</b>${a.rapido ? `, e no máximo uns ${n0(Math.max(a.limiteNaData, p.meta_kg))} kg no limite seguro` : ''}.</li>
      <li>${n1(p.meta_kg)} kg: por volta de <b class="in">${a.chega ? mesAno(a.chega) : 'mais de 2 anos'}</b>. A meta continua a mesma; o que se ajusta é a data.</li></ul>
      ${acomp}
      <p class="nota">Nas primeiras semanas o peso costuma cair mais rápido (água e intestino). Depois desacelera, e está tudo bem.</p></div>
    ${grafico(desde.map(x => ({ data: x.data, peso: x.peso_kg })), a.proj.filter(x => x.data <= lim), p.meta_kg)}
    <p class="nota legenda"><span class="l1"></span> pesagens <span class="l2"></span> projeção do plano</p>
    ${medico ? `<div class="card alerta"><b>Vale ter um médico ou nutricionista junto</b><p>${ultBal && visceralAlta(ultBal.visceral) ? `A gordura visceral da balança (${n0(ultBal.visceral)}) está acima da faixa de referência` : `O IMC está acima de 35`}. Uma consulta ajuda a acompanhar o plano com segurança e a pedir exames de sangue (glicemia, colesterol, fígado).</p></div>` : ''}
    <h2>Alimentação no seu dia</h2>
    <p class="nota">Exemplo ${dt.escolhida ? `da dieta ${esc(dt.d.nome)} ` : ''}com ~${n0(c.total)} kcal e ${c.prot} g de proteína. Troque por alimentos parecidos e confira o total na tela Comida.</p>
    ${c.refeicoes.map(([r, hora, l], k) => l.length ? `<div class="card"><b>${r} <small class="in">· ${hora} · ${n0(l.reduce((t, i) => t + i.kcal, 0))} kcal · ${n0(l.reduce((t, i) => t + i.prot, 0))} g prot.</small></b>
      ${l.map(i => `<p class="linha">${qtdTxt(i.qtd)} × ${esc(i.medida)} de ${esc(i.nome)} <small>(${n0(i.kcal)} kcal)</small></p>`).join('')}
      <button class="mini sec" data-comi="${k}">Comi isso hoje</button><p class="nota" id="ok${k}"></p></div>` : '').join('')}
    <div class="card"><b>Para o plano dar certo</b>${listaHtml(dt.d.dicas || ['Não pule refeições para compensar um exagero; volte ao plano na refeição seguinte.',
      'Saindo cedo, deixe o café da manhã e o lanche prontos na véspera.', 'Almoço às 14h: não pule o lanche da manhã, para não chegar com muita fome.',
      'Se der fome à noite, o iogurte da ceia segura até o café.', 'Refrigerante, doce, fritura e lanches de rua ficam para momentos pontuais.'])}</div>
    <h2>Treinos até a meta</h2>
    <p class="nota">Você está na semana ${sAtual} do plano.</p>
    ${fases.map(([f, s0, s1, nome, txt]) => `<div class="card ${f === fAtual ? 'destaque-borda' : ''}"><b>${nome} ${f === fAtual ? '· agora' : ''}</b>
      <small>Semana ${s0}${s1 ? ` a ${s1}` : ' em diante'} · a partir de ${dataBR(dataSem(s0))}</small><p class="nota">${txt}</p></div>`).join('')}
    <div class="card"><b>Para começar bem com o peso de agora</b><ul>
      <li>Prefira as versões sem impacto: marcha no lugar de pular, e sem saltos no boxe e no muay thai.</li>
      <li>Se algo incomodar joelho, ombro ou costas, faça a versão mais leve ou pule o exercício e anote em Saúde.</li>
      <li>A intensidade certa é cansar sem perder o fôlego para falar.</li></ul>
      <a class="botao" href="#/plano">Ver o plano desta semana</a></div>
    <h2>Pesagens</h2>
    ${desde.length ? `<div class="card"><table class="tabela"><tr><th>Data</th><th>Peso</th><th>Gordura</th><th>Magra</th><th>Gorda</th></tr>${[...desde].reverse().slice(0, 10).map(linhaPeso).join('')}</table>
      <p class="nota">Em kg. Massa magra = peso × (1 − % de gordura). O ideal é a massa de gordura cair e a magra ficar parecida.</p></div>` : '<p class="nota">Nenhuma pesagem desde que esta meta foi definida.</p>'}
    <a class="botao" href="#/peso">Registrar pesagem</a>
    <p class="nota">Pese 1 vez por semana, no mesmo dia, de manhã, em jejum e depois do banheiro.</p>
    <a class="botao sec2" href="#/perfil">Mudar meta, data ou ritmo</a>
    ${AVISO}`;
  document.querySelectorAll('[data-comi]').forEach(b => b.onclick = async () => {
    const [r, , l] = c.refeicoes[b.dataset.comi], msg = $('#ok' + b.dataset.comi);
    b.disabled = true; msg.textContent = 'Salvando…';
    try {
      await DADOS.addVarios('Refeicoes', l.map(i => itemRefeicao(alimento(i.nome), alimento(i.nome).unidades.find(u => u.nome === i.medida), i.qtd, hoje(), r)));
      msg.className = 'nota ok'; msg.textContent = 'Anotado em Comida ✓';
    } catch (e) { msg.className = 'erro'; msg.textContent = 'Não salvou: ' + e.message; b.disabled = false; }
  });
}

// ---------- Tipos de dieta: lista, detalhes e escolha (dados em dietas.js) ----------
const listaHtml = l => `<ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
// Cartão da dieta atual, usado no Meu plano, na Indicação, na Comida e no Perfil.
const cardDieta = dt => `<a class="card menu ${dt.escolhida ? 'destaque-borda' : ''}" href="#/dietas${dt.escolhida ? '/' + dt.d.id : ''}"><b>🥗 Dieta: ${esc(dt.d.nome)}</b>
  <small>${esc(dt.d.dicaComida)} ${dt.escolhida ? 'Toque para ver ou trocar.' : 'Toque para conhecer outras dietas, como mediterrânea, low carb e jejum intermitente.'}</small></a>`;
async function telaDietas(id) {
  if (id && dieta(id)) return telaDietaInfo(id);
  carregando();
  let dt; try { dt = await minhaDieta(); } catch (e) { return falhou(e, '/dieta'); }
  $('#app').innerHTML = `${cabecalho('Tipos de dieta', '/dieta', 'As mais usadas e o que os estudos dizem de cada uma. Escolha uma para o app montar o seu dia com ela.')}
    <div class="card destaque"><b>Qual emagrece mais?</b><small>Nos estudos, as dietas emagrecem parecido quando as calorias são as mesmas. A melhor é a que você consegue manter por meses. Por isso, aqui a dieta muda o que e quando comer, e a sua meta de calorias continua a mesma, nunca abaixo do mínimo seguro.</small></div>
    ${DIETAS.map(d => `<a class="card menu ${d.id === dt.d.id ? 'destaque-borda' : ''}" href="#/dietas/${d.id}"><b>${esc(d.nome)}${d.id === dt.d.id ? ' · a sua' : ''}</b><small>${esc(d.resumo)}</small></a>`).join('')}
    ${AVISO}`;
}
async function telaDietaInfo(id) {
  const d = dieta(id);
  carregando();
  let m, dt; try { [m, dt] = await Promise.all([meusDados(), minhaDieta()]); } catch (e) { return falhou(e, '/dietas'); }
  const p = m.perfil, temMeta = p && m.peso, kcal = temMeta ? metaKcal(p, m.peso, m.gordura) : 1800, prot = temMeta ? metaProteina(p, m.peso) : null;
  const c = cardapioDieta(d, kcal), sua = dt.d.id === id, refs = c.refeicoes; // o Guia Alimentar usa o cardápio do Meu plano
  $('#app').innerHTML = `${cabecalho(esc(d.nome), '/dietas', esc(d.resumo))}
    ${sua ? `<div class="card destaque"><b>Esta é a sua dieta${dt.desde ? ` desde ${dataBR(dt.desde)}` : ''}</b><small>O Meu plano, a Indicação de dieta e a Comida já seguem ela.</small></div>` : ''}
    <div class="card"><b>O que é</b><p class="nota">${esc(d.oque)}</p></div>
    <div class="card"><b>O que dizem os estudos</b><p class="nota">${esc(d.ciencia)}</p></div>
    <div class="card"><b>Regras principais</b>${listaHtml(d.regras)}</div>
    <div class="card"><b>Coma à vontade ou com frequência</b>${listaHtml(d.comer)}<b>Evite ou reduza</b>${listaHtml(d.evitar)}</div>
    <h2>Exemplo de dia (~${n0(c.total)} kcal · ${c.prot} g de proteína)</h2>
    <p class="nota">${temMeta ? `Montado na sua meta de ~${n0(kcal)} kcal${prot ? (d.proteinaAlta ? `, com proteína perto do topo da sua faixa (~${prot[1]} g)` : ` e ${prot[0]} a ${prot[1]} g de proteína`) : ''}.` : 'Exemplo para 1.800 kcal. Complete o perfil para ver na sua meta.'} Troque por alimentos parecidos à vontade.</p>
    ${refs.map(([r, hora, l]) => l.length ? `<div class="card"><b>${r} <small class="in">${hora ? '· ' + esc(hora) + ' ' : ''}· ${n0(l.reduce((t, i) => t + i.kcal, 0))} kcal · ${n0(l.reduce((t, i) => t + i.prot, 0))} g prot.</small></b>
      ${l.map(i => `<p class="linha">${qtdTxt(i.qtd)} × ${esc(i.medida)} de ${esc(i.nome)} <small>(${n0(i.kcal)} kcal)</small></p>`).join('')}</div>` : '').join('')}
    <div class="card"><b>Cuidados</b>${listaHtml(d.cuidados)}</div>
    <div class="card alerta"><b>Não é indicada para</b>${listaHtml(d.naoIndicada)}<p class="nota">Se algo disso vale para você, converse com o seu médico ou nutricionista antes de começar.</p></div>
    ${sua ? (id === 'padrao' ? '' : '<button class="sec" id="padrao">Voltar para o Guia Alimentar</button>') : `<button id="seguir">Seguir esta dieta</button>`}<p id="msg" class="nota"></p>
    ${sua ? '<a class="botao sec2" href="#/meuplano">Ver meu plano com esta dieta</a>' : ''}
    <div class="card fontes"><b>Fontes</b><ul>${d.fontes.map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></div>
    ${AVISO}`;
  const trocar = (nova, botao) => {
    if (nova.alerta && !confirm(`Antes de seguir: ${nova.nome}\n\nNão é indicada para:\n- ${nova.naoIndicada.join('\n- ')}\n\nSe algo disso vale para você, converse com o seu médico ou nutricionista antes. Seguir esta dieta?`)) return;
    salvando(botao, $('#msg'), () => escolherDieta(nova), () => telaDietaInfo(nova.id));
  };
  if ($('#seguir')) $('#seguir').onclick = () => trocar(d, $('#seguir'));
  if ($('#padrao')) $('#padrao').onclick = () => trocar(dieta('padrao'), $('#padrao'));
}
