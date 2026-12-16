// Telas de saúde: perfil, peso, alimentação, metas, indicação de dieta e plano da semana.
const AVISO = '<p class="nota aviso">Estimativa para orientar. Não substitui orientação de médico ou nutricionista; procure um antes de mudar muito a dieta ou os treinos.</p>';
const n1 = x => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const n0 = x => Math.round(x).toLocaleString('pt-BR');
const mesAno = iso => new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
const num = v => Number(String(v).replace(',', '.'));
const carregando = () => { $('#app').innerHTML = '<p class="nota">Carregando…</p>'; };
const falhou = (e, volta = '') => { $('#app').innerHTML = `${voltar(volta)}<div class="card"><b>Não deu para carregar</b><p class="erro">${esc(e.message || e)}</p></div>`; };
const precisaPerfil = () => `<div class="card"><b>Complete seu perfil primeiro</b><p class="nota">Com idade, altura, sexo e meta o app calcula calorias e metas.</p><a class="botao" href="#/perfil">Preencher perfil</a></div>`;

// Registro de aula feita: lista local + planilha (ou este aparelho, na demonstração).
async function registrarFeito(dados) {
  const item = { data: hoje(), ...dados };
  const feitos = JSON.parse(localStorage.getItem('feitos') || '[]');
  localStorage.setItem('feitos', JSON.stringify([...feitos, item].slice(-30)));
  if (online()) { try { await API.call('add', { aba: 'Feitos', item }); } catch {} }
  else localStorage.setItem('demo_Feitos', JSON.stringify([...DADOS.local('Feitos'), item]));
  delete DADOS.cache.Feitos;
}

// Gráfico simples: pontos registrados, projeção tracejada e linha da meta.
function grafico(pontos, proj = [], meta) {
  const todos = [...pontos, ...proj];
  if (todos.length < 2) return '';
  const W = 320, H = 150, P = 28;
  const ts = todos.map(p => new Date(p.data).getTime()), ps = todos.map(p => p.peso).concat(meta ? [meta] : []);
  const t0 = Math.min(...ts), t1 = Math.max(...ts) || t0 + 1, lo = Math.floor(Math.min(...ps) - 1), hi = Math.ceil(Math.max(...ps) + 1);
  const x = d => P + (new Date(d).getTime() - t0) / Math.max(t1 - t0, 1) * (W - P - 8), y = v => 8 + (hi - v) / (hi - lo) * (H - 30);
  const linha = l => l.map((p, i) => `${i ? 'L' : 'M'}${x(p.data).toFixed(1)},${y(p.peso).toFixed(1)}`).join('');
  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do peso">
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
  let m; try { m = await meusDados(); } catch (e) { return falhou(e); }
  const p = m.perfil || { data_meta: '2027-03-31', atividade: 'sedentario', ritmo: 'moderado' };
  const op = (v, t, atual) => `<option value="${v}" ${String(atual) === v ? 'selected' : ''}>${t}</option>`;
  $('#app').innerHTML = `${voltar('')}<h1>Meu perfil</h1>
    <div class="card form">
      <label>Sexo (para a fórmula de gasto)<select id="sexo">${op('', 'Escolha', p.sexo)}${op('M', 'Masculino', p.sexo)}${op('F', 'Feminino', p.sexo)}</select></label>
      <label>Idade (anos)<input id="idade" inputmode="numeric" value="${esc(p.idade ?? '')}"></label>
      <label>Altura (m)<input id="altura" inputmode="decimal" placeholder="1,70" value="${p.altura_m ? n1(p.altura_m).replace('.', ',') : ''}"></label>
      ${m.peso ? `<p class="nota">Peso atual: ${n1(m.peso)} kg (de ${dataBR(m.dataPeso)}). Para mudar, use <a href="#/peso">Peso e gordura</a>.</p>` :
      `<label>Peso atual (kg)<input id="peso" inputmode="decimal"></label>`}
      <label>Peso que quer atingir (kg)<input id="meta" inputmode="decimal" value="${p.meta_kg ? n1(p.meta_kg) : ''}"></label>
      <label>Data para atingir<input id="dmeta" type="date" value="${esc(p.data_meta || '2027-03-31')}"></label>
      <label>Seu dia a dia, sem contar os treinos<select id="ativ">${op('sedentario', 'Sentado a maior parte do dia', p.atividade)}${op('leve', 'Anda um pouco (trabalho em pé, a pé)', p.atividade)}${op('moderado', 'Bastante ativo (trabalho braçal)', p.atividade)}</select></label>
      <label>Ritmo para perder peso<select id="ritmo">${op('leve', 'Leve (cerca de 300 kcal a menos por dia)', p.ritmo)}${op('moderado', 'Moderado (cerca de 500 kcal a menos)', p.ritmo)}${op('rapido', 'Mais rápido (cerca de 750 kcal a menos, com piso seguro)', p.ritmo)}</select></label>
      <button id="salvar">Salvar perfil</button><p id="msg" class="nota"></p></div>`;
  $('#salvar').onclick = async () => {
    const item = { sexo: $('#sexo').value, idade: num($('#idade').value), altura_m: num($('#altura').value), meta_kg: num($('#meta').value),
      data_meta: $('#dmeta').value, atividade: $('#ativ').value, ritmo: $('#ritmo').value, peso_kg: m.peso || num($('#peso').value), data: hoje() };
    if (item.altura_m > 3) item.altura_m /= 100; // digitou em cm
    const erro = !item.sexo ? 'Escolha o sexo.' : !(item.idade >= 14 && item.idade <= 100) ? 'Confira a idade.' :
      !(item.altura_m >= 1.2 && item.altura_m <= 2.3) ? 'Confira a altura (em metros, ex.: 1,72).' : !(item.peso_kg >= 30 && item.peso_kg <= 300) ? 'Confira o peso.' :
      !(item.meta_kg >= 30 && item.meta_kg <= 300) ? 'Confira o peso da meta.' : !(item.data_meta > hoje()) ? 'A data da meta precisa ser depois de hoje.' : '';
    if (erro) return ($('#msg').textContent = erro);
    $('#salvar').disabled = true; $('#msg').textContent = 'Salvando…';
    try {
      await DADOS.add('Perfis', item);
      if (!m.peso) await DADOS.add('Medidas', { data: hoje(), peso_kg: item.peso_kg, gordura_pct: '' });
      await meusDados();
      $('#msg').textContent = 'Salvo e conferido ✓'; setTimeout(() => ir('/metas'), 700);
    } catch (e) { $('#msg').textContent = 'Não salvou: ' + e.message; $('#salvar').disabled = false; }
  };
}

// ---------- Peso e gordura ----------
async function telaPeso() {
  carregando();
  let m; try { m = await meusDados(); } catch (e) { return falhou(e); }
  const imc = m.perfil && m.peso ? m.peso / m.perfil.altura_m ** 2 : 0;
  const prim = m.medidas[0];
  $('#app').innerHTML = `${voltar('')}<h1>Peso e gordura</h1>
    ${m.peso ? `<div class="card destaque"><b>${n1(m.peso)} kg</b><small>em ${dataBR(m.dataPeso)}${m.gordura ? ` · ${n1(m.gordura)}% de gordura` : ''}${imc ? ` · IMC ${n1(imc)}` : ''}
      ${prim && m.medidas.length > 1 ? ` · ${m.peso - prim.peso_kg <= 0 ? '' : '+'}${n1(m.peso - prim.peso_kg)} kg desde ${dataBR(prim.data)}` : ''}</small></div>` : ''}
    ${grafico(m.medidas.map(x => ({ data: x.data, peso: x.peso_kg })), [], m.perfil && m.perfil.meta_kg)}
    <div class="card form" id="form"><b>Novo registro</b>
      <label>Peso (kg)<input id="peso" inputmode="decimal" placeholder="ex.: 98,4"></label>
      <label>% de gordura (se a balança mostrar)<input id="gord" inputmode="decimal" placeholder="opcional"></label>
      <label>Data<input id="data" type="date" value="${hoje()}" max="${hoje()}"></label>
      <button id="conferir">Conferir e salvar</button><p id="msg" class="nota"></p></div>
    <h2>Histórico</h2>${m.medidas.length ? [...m.medidas].reverse().map(x => `
      <div class="card linha-ex"><span>${dataBR(x.data)} · <b class="in">${n1(x.peso_kg)} kg</b>${x.gordura_pct ? ` · ${n1(x.gordura_pct)}%` : ''}</span>
      ${x.id ? `<button class="mini sec" data-apagar="${esc(x.id)}" aria-label="Apagar">✕</button>` : ''}</div>`).join('') : '<p class="nota">Nenhum registro ainda.</p>'}
    <p class="nota">Pese sempre no mesmo horário (de manhã, em jejum, depois do banheiro). O % de gordura de balança de bioimpedância varia com a hidratação; olhe a tendência, não um dia.</p>`;
  $('#conferir').onclick = () => {
    const peso = num($('#peso').value), g = $('#gord').value.trim() ? num($('#gord').value) : '', data = $('#data').value;
    if (!(peso >= 30 && peso <= 300)) return ($('#msg').textContent = 'Digite um peso entre 30 e 300 kg.');
    if (g !== '' && !(g >= 3 && g <= 70)) return ($('#msg').textContent = 'O % de gordura costuma ficar entre 3 e 70.');
    if (!data || data > hoje()) return ($('#msg').textContent = 'Confira a data.');
    const dif = m.peso ? peso - m.peso : 0;
    $('#form').innerHTML = `<b>Está certo?</b><p>${n1(peso)} kg${g !== '' ? ` e ${n1(g)}% de gordura` : ''} em ${dataBR(data)}.</p>
      ${Math.abs(dif) >= 3 ? `<p class="erro">É ${n1(Math.abs(dif))} kg ${dif > 0 ? 'a mais' : 'a menos'} que o último registro. Confira o valor.</p>` : ''}
      <div class="botoes"><button class="sec" id="corrigir">Corrigir</button><button id="sim">Sim, salvar</button></div><p id="msg" class="nota"></p>`;
    $('#corrigir').onclick = telaPeso;
    $('#sim').onclick = async () => {
      $('#sim').disabled = true; $('#msg').textContent = 'Salvando…';
      try {
        await DADOS.add('Medidas', { data, peso_kg: peso, gordura_pct: g });
        $('#msg').textContent = 'Salvo e conferido ✓';
        setTimeout(telaPeso, 700);
      } catch (e) { $('#msg').textContent = 'Não salvou: ' + e.message; $('#sim').disabled = false; }
    };
  };
  document.querySelectorAll('[data-apagar]').forEach(b => b.onclick = async () => {
    if (!confirm('Apagar este registro?')) return;
    try { await DADOS.apagar('Medidas', b.dataset.apagar); telaPeso(); } catch (e) { alert('Não apagou: ' + e.message); }
  });
}

// ---------- Alimentação ----------
const REFEICOES = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar', 'Ceia'];
const refeicaoAgora = () => { const h = new Date().getHours(); return h < 10 ? 0 : h < 15 ? 1 : h < 18 ? 2 : h < 22 ? 3 : 4; };
async function telaDieta(dia) {
  dia = /^\d{4}-\d{2}-\d{2}$/.test(dia || '') ? dia : hoje();
  carregando();
  let m, refs, meus; try { [m, refs, meus] = await Promise.all([meusDados(), DADOS.ler('Refeicoes'), DADOS.ler('Alimentos')]); } catch (e) { return falhou(e); }
  const doDia = refs.filter(r => r.data === dia), total = doDia.reduce((t, r) => t + (r.kcal || 0), 0);
  const meta = m.perfil && m.peso ? metaKcal(m.perfil, m.peso, m.gordura) : 0;
  const mover = n => { const d = new Date(dia + 'T12:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const lista = [...meus.map(a => ({ grupo: 'Meus alimentos', nome: a.nome, porcao: a.porcao, kcal: a.kcal, meu: a.id })), ...ALIMENTOS_BASE];
  $('#app').innerHTML = `${voltar('')}<h1>Alimentação</h1>
    <div class="topo dia"><a href="#/dieta/${mover(-1)}">‹</a><b>${dia === hoje() ? 'Hoje' : dataBR(dia)}</b>${dia < hoje() ? `<a href="#/dieta/${mover(1)}">›</a>` : '<span></span>'}</div>
    <div class="card destaque"><b>${n0(total)} kcal</b>
      ${meta ? `<small>de cerca de ${n0(meta)} kcal da sua meta · ${total <= meta ? `restam ${n0(meta - total)}` : `${n0(total - meta)} acima`}</small>
      <div class="barra"><i style="width:${Math.min(total / meta * 100, 100)}%;${total > meta ? 'background:#c4552f' : ''}"></i></div>` : '<small><a href="#/perfil">Complete o perfil</a> para ver sua meta do dia.</small>'}</div>
    <div class="card form"><b>Adicionar alimento</b>
      <input id="busca" placeholder="Buscar: arroz, frango, banana…" autocomplete="off"><div id="res"></div>
      <button class="sec" id="outro">Não achei: digitar outro alimento</button></div>
    ${REFEICOES.map(r => { const l = doDia.filter(x => (x.refeicao || 'Lanche') === r); return l.length ? `<h2>${r} · ${n0(l.reduce((t, x) => t + x.kcal, 0))} kcal</h2>${l.map(x => `
      <div class="card linha-ex"><span>${esc(x.descricao)}<small class="bl">${n0(x.kcal)} kcal</small></span><button class="mini sec" data-apagar="${esc(x.id)}" aria-label="Apagar">✕</button></div>`).join('')}` : ''; }).join('')}
    ${doDia.length ? '' : '<p class="nota">Nada anotado neste dia.</p>'}
    <a class="botao sec2" href="#/indicacao">Ver indicação de dieta</a>
    <p class="nota">As calorias são aproximadas (Tabela TACO e rótulos comuns) e mudam com a marca, o preparo e o tamanho da porção.</p>`;
  const escolher = a => {
    const sel = refeicaoAgora();
    $('#res').innerHTML = `<div class="escolha"><b>${esc(a.nome)}</b><small>${esc(a.porcao)} = ${n0(a.kcal)} kcal</small>
      <label>Quantidade de porções<select id="qtd">${[0.5, 1, 1.5, 2, 2.5, 3, 4].map(q => `<option value="${q}" ${q === 1 ? 'selected' : ''}>${String(q).replace('.', ',')}</option>`).join('')}</select></label>
      <label>Refeição<select id="ref">${REFEICOES.map((r, i) => `<option ${i === sel ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
      <p class="total">= <b id="tot">${n0(a.kcal)}</b> kcal</p><button id="add">Adicionar</button><p id="msg" class="nota"></p></div>`;
    $('#qtd').onchange = () => { $('#tot').textContent = n0(a.kcal * num($('#qtd').value)); };
    $('#add').onclick = async () => {
      const q = num($('#qtd').value);
      $('#add').disabled = true; $('#msg').textContent = 'Salvando…';
      try {
        await DADOS.add('Refeicoes', { data: dia, refeicao: $('#ref').value, qtd: q, kcal: Math.round(a.kcal * q), descricao: `${a.nome} · ${String(q).replace('.', ',')} × ${a.porcao}` });
        telaDieta(dia);
      } catch (e) { $('#msg').textContent = 'Não salvou: ' + e.message; $('#add').disabled = false; }
    };
  };
  const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  $('#busca').oninput = () => {
    const q = semAcento($('#busca').value.trim());
    const achados = q.length < 2 ? [] : lista.filter(a => semAcento(a.nome).includes(q)).slice(0, 12);
    $('#res').innerHTML = achados.map((a, i) => `<button class="item" data-i="${i}"><span>${esc(a.nome)}</span><small>${esc(a.porcao)} · ${n0(a.kcal)} kcal</small></button>`).join('')
      || (q.length >= 2 ? '<p class="nota">Nada encontrado. Use "digitar outro alimento".</p>' : '');
    document.querySelectorAll('#res .item').forEach(b => b.onclick = () => escolher(achados[b.dataset.i]));
  };
  $('#outro').onclick = () => {
    $('#res').innerHTML = `<div class="escolha"><label>Alimento<input id="on" placeholder="ex.: Marmita do restaurante"></label>
      <label>Porção<input id="op" placeholder="ex.: 1 marmita"></label><label>Calorias da porção (do rótulo ou estimativa)<input id="ok" inputmode="numeric"></label>
      <label class="check"><input type="checkbox" id="og" checked> Guardar na minha lista</label><button id="oadd">Continuar</button><p id="msg" class="nota"></p></div>`;
    $('#oadd').onclick = async () => {
      const a = { nome: $('#on').value.trim(), porcao: $('#op').value.trim() || '1 porção', kcal: Math.round(num($('#ok').value)) };
      if (!a.nome || !(a.kcal >= 0 && a.kcal <= 5000)) return ($('#msg').textContent = 'Preencha o nome e as calorias.');
      if ($('#og').checked) try { await DADOS.add('Alimentos', a); } catch (e) { return ($('#msg').textContent = 'Não salvou: ' + e.message); }
      escolher(a);
    };
  };
  document.querySelectorAll('[data-apagar]').forEach(b => b.onclick = async () => {
    if (!confirm('Apagar este alimento do dia?')) return;
    try { await DADOS.apagar('Refeicoes', b.dataset.apagar); telaDieta(dia); } catch (e) { alert('Não apagou: ' + e.message); }
  });
}

// ---------- Indicação de dieta ----------
async function telaIndicacao() {
  carregando();
  let m; try { m = await meusDados(); } catch (e) { return falhou(e, '/dieta'); }
  if (!m.perfil || !m.peso) return ($('#app').innerHTML = voltar('/dieta') + '<h1>Indicação de dieta</h1>' + precisaPerfil());
  const p = m.perfil, kcal = metaKcal(p, m.peso, m.gordura), gasto = gastoDia(p, m.peso, m.gordura);
  const c = cardapio(kcal), ref = Math.min(m.peso, Math.max(p.meta_kg, 25 * p.altura_m ** 2));
  const DIV = { 'Café da manhã': 0.25, 'Almoço': 0.35, 'Lanche': 0.15, 'Jantar': 0.25 };
  $('#app').innerHTML = `${voltar('/dieta')}<h1>Indicação de dieta</h1>
    <div class="card destaque"><b>Cerca de ${n0(kcal)} kcal por dia</b>
      <small>Seu gasto estimado sem treino é ${n0(gasto)} kcal. Os treinos do plano gastam a mais, e essa diferença é o que faz o peso baixar. O app nunca sugere menos de ${n0(piso(p, m.peso, m.gordura))} kcal.</small></div>
    <div class="card"><b>Como montar o dia</b><ul>
      <li>Metade do prato com verduras e legumes, 1/4 com arroz, feijão, batata ou mandioca e 1/4 com carne, frango, peixe ou ovo.</li>
      <li>Proteína: cerca de ${n0(ref * 1.2)} a ${n0(ref * 1.6)} g por dia, espalhada nas refeições (ajuda a manter o músculo enquanto perde gordura).</li>
      <li>Água: cerca de ${n1(Math.min(m.peso * 0.03, 3.5))} litros por dia, mais nos dias de treino e de calor.</li>
      <li>Prefira comida de verdade. Deixe refrigerante, doce, fritura e bebida alcoólica para momentos pontuais.</li>
      <li>Não pule refeições para compensar: isso costuma dar mais fome à noite.</li></ul>
      <p class="nota">Divisão sugerida: ${Object.entries(DIV).map(([r, f]) => `${r} ~${n0(arred50(kcal * f))}`).join(' · ')} kcal.</p></div>
    <h2>Exemplo de dia (~${n0(c.total)} kcal)</h2>
    ${c.refeicoes.map(([r, l]) => `<div class="card"><b>${r}</b>${l.map(i => `<p class="linha">${String(i.qtd).replace('.', ',')} × ${esc(i.nome)} <small>(${esc(i.porcao)}, ${n0(i.kcal * i.qtd)} kcal)</small></p>`).join('')}</div>`).join('')}
    <p class="nota">Troque à vontade por alimentos parecidos (frango por carne magra ou ovo, arroz por batata ou macarrão) e use a tela Alimentação para conferir o total.</p>
    ${AVISO}`;
}

// ---------- Metas ----------
async function telaMetas() {
  carregando();
  let m; try { m = await meusDados(); } catch (e) { return falhou(e); }
  if (!m.perfil || !m.peso) return ($('#app').innerHTML = voltar('') + '<h1>Metas</h1>' + precisaPerfil());
  const p = m.perfil, data0 = m.dataPeso || hoje();
  if (m.peso <= p.meta_kg) return ($('#app').innerHTML = `${voltar('')}<h1>Metas</h1><div class="card destaque"><b>Meta atingida! 🎉</b><small>Você está com ${n1(m.peso)} kg e a meta era ${n1(p.meta_kg)} kg. Ajuste a meta no <a href="#/perfil">perfil</a>.</small></div>`);
  const a = analisarMeta(p, m.peso, m.gordura, data0);
  const perder = m.peso - p.meta_kg, lim = a.chega && a.chega > p.data_meta ? a.chega : p.data_meta, ate = proj => proj.filter(x => x.data <= lim);
  $('#app').innerHTML = `${voltar('')}<h1>Metas</h1>
    <div class="card destaque"><b>${n1(m.peso)} kg → ${n1(p.meta_kg)} kg</b><small>Faltam ${n1(perder)} kg até ${dataBR(p.data_meta)} (${n0(a.sem)} semanas).</small></div>
    <div class="card"><b>Ritmo</b>
      <p>Para chegar na data, seria preciso perder <b class="in">${n1(a.precisa)} kg por semana</b>. Um ritmo seguro costuma ser de até cerca de 1% do peso por semana, ou seja, até ${n1(a.seguro)} kg agora.</p>
      ${a.rapido ? `<p class="erro">Essa data pede um ritmo mais rápido que o seguro.</p>` : '<p class="ok">Essa data está dentro de um ritmo seguro.</p>'}</div>
    <div class="card"><b>Meta mais realista</b>
      <p>Seguindo o plano de treinos e cerca de ${n0(a.kcal)} kcal por dia (ritmo ${({ leve: 'leve', moderado: 'moderado', rapido: 'mais rápido' })[p.ritmo] || 'moderado'}):</p>
      <ul><li>Em ${dataBR(p.data_meta)}: cerca de <b class="in">${n0(a.naData)} kg</b> (${n1(m.peso - a.naData)} kg a menos).</li>
      <li>${n1(p.meta_kg)} kg: por volta de <b class="in">${a.chega ? mesAno(a.chega) : 'mais de 2 anos'}</b>.</li>
      <li>No limite seguro de 1% por semana, daria para chegar a cerca de ${n0(Math.max(a.limiteNaData, p.meta_kg))} kg em ${dataBR(p.data_meta)}.</li></ul>
      <p class="nota">No começo o peso costuma cair mais rápido (água e intestino) e depois desacelera. A conta usa 7.700 kcal ≈ 1 kg de gordura.</p></div>
    ${grafico(m.medidas.map(x => ({ data: x.data, peso: x.peso_kg })), ate(a.proj), p.meta_kg)}
    <p class="nota legenda"><span class="l1"></span> registrado <span class="l2"></span> projeção do plano</p>
    <a class="botao" href="#/plano">Ver plano de atividades</a><a class="botao sec2" href="#/indicacao">Ver indicação de dieta</a>
    <a class="botao sec2" href="#/perfil">Mudar meta, data ou ritmo</a>
    ${AVISO}`;
}

// ---------- Plano da semana ----------
async function telaPlano(sem) {
  carregando();
  let m, feitos; try { [m, feitos] = await Promise.all([meusDados(), DADOS.ler('Feitos')]); } catch (e) { return falhou(e); }
  const atual = semanaDoPlano(m.perfil && m.perfil.inicio), s = Math.max(1, Number(sem) || atual);
  const ini = new Date((m.perfil && m.perfil.inicio || hoje()) + 'T12:00'); ini.setDate(ini.getDate() + (s - 1) * 7);
  const datas = [...Array(7)].map((_, i) => { const d = new Date(ini); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10); });
  const plano = planoSemana(s), peso = m.peso;
  const feito = (nome, d) => feitos.some(f => f.treino === nome && datas.includes(f.data) && (!d || f.data === d));
  const total = peso ? kcalSemanaPlano(s, peso) : 0;
  $('#app').innerHTML = `${voltar('')}<h1>Plano da semana</h1>
    <div class="topo dia">${s > 1 ? `<a href="#/plano/${s - 1}">‹</a>` : '<span></span>'}<b>Semana ${s}${s === atual ? ' (atual)' : ''}</b><a href="#/plano/${s + 1}">›</a></div>
    <p class="nota">${FASES[fase(s)]}. ${dataBR(datas[0])} a ${dataBR(datas[6])}.</p>
    ${peso ? `<div class="card destaque"><b>~${n0(total)} kcal na semana</b><small>gasto estimado dos treinos para ${n1(peso)} kg</small></div>` : precisaPerfil()}
    ${datas.map(d => {
      const dia = plano[new Date(d + 'T12:00').getDay()], nome = SEMANA[new Date(d + 'T12:00').getDay()] + ' ' + dataBR(d).slice(0, 5);
      if (!dia) return `<div class="card off-dia"><b>${nome}</b><small>Descanso</small></div>`;
      if (dia.caminhada) return `<div class="card aula" style="--cor:#5b6d69"><b>${nome}: ${esc(dia.nome)} ${feito(dia.nome, d) ? '✓' : ''}</b>
        <small>${peso ? `~${n0(kcalDiaPlano(dia, peso))} kcal` : ''}</small>
        ${feito(dia.nome, d) || d > hoje() ? '' : `<button class="mini sec" data-cam="${d}">Marcar caminhada feita</button>`}</div>`;
      const c = cat(dia.categoria);
      return `<div class="card aula" style="--cor:${c.cor}"><b>${nome}: ${esc(c.nome)} · ${minutosDia(dia)} min${peso ? ` · ~${n0(kcalDiaPlano(dia, peso))} kcal` : ''}</b>
        ${dia.itens.map(v => `<a class="linha" href="#/video/${v.id}">${feito(v.nome) ? '✓' : '▶'} ${esc(v.nome)} <small>(${v.minutos} min${peso ? ` · ~${n0(kcalVideo(v, peso))} kcal` : ''})</small></a>`).join('')}</div>`;
    }).join('')}
    <p class="nota">Cada dia de aula é aquecimento + aula + alongamento. Ao terminar cada vídeo, toque em "Marcar aula como feita". Se faltar um dia, siga a semana normalmente.</p>
    <p class="nota">Calorias por aula = MET da modalidade × seu peso × duração. A duração inclui pausas e explicações do vídeo, então o gasto real pode ser menor.</p>
    ${AVISO}`;
  document.querySelectorAll('[data-cam]').forEach(b => b.onclick = async () => {
    const dia = plano[new Date(b.dataset.cam + 'T12:00').getDay()];
    await registrarFeito({ data: b.dataset.cam, treino: dia.nome, minutos: dia.minutos, kcal: peso ? kcalDiaPlano(dia, peso) : '' });
    telaPlano(s);
  });
}

const TELAS_SAUDE = { perfil: telaPerfil, peso: telaPeso, dieta: telaDieta, indicacao: telaIndicacao, metas: telaMetas, plano: telaPlano };
