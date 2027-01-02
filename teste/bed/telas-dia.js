// Telas do dia a dia: comida, atividades fora das aulas e diário de saúde.

// ---------- Comida ----------
const REFEICOES = ['Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia'];
// Sugere a refeição pela hora: café até 9h, lanche até 11h, almoço até 15h30 (cobre o das 14h em casa), lanche até 18h30, jantar até 22h, depois ceia.
const refeicaoAgora = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < 4 ? 5 : h < 9 ? 0 : h < 11 ? 1 : h < 15.5 ? 2 : h < 18.5 ? 3 : h < 22 ? 4 : 5; };
const refDe = x => REFEICOES.includes(x.refeicao) ? x.refeicao : 'Lanche da tarde'; // registros antigos "Lanche"
const medidaTxt = (u, q) => u.gramas ? `${qtdTxt(q)} ${u.nome.startsWith('mili') ? 'ml' : 'g'}` : `${qtdTxt(q)} × ${u.nome}`;
const itemRefeicao = (a, u, q, data, refeicao) => ({ data, refeicao, alimento: a.nome, unidade: u.nome, qtd: q,
  kcal: Math.round(kcalDe(a, u, q)), prot: Math.round(protDe(a, u, q) * 10) / 10, descricao: `${a.nome} · ${medidaTxt(u, q)}` });

async function telaDieta(dia) {
  dia = /^\d{4}-\d{2}-\d{2}$/.test(dia || '') ? dia : hoje();
  carregando();
  let m, refs, meus, dt; try { [m, refs, meus, dt] = await Promise.all([meusDados(), DADOS.ler('Refeicoes'), DADOS.ler('Alimentos'), minhaDieta()]); } catch (e) { return falhou(e); }
  const dd = dt.d; // dieta escolhida: marca os alimentos que combinam ou que ela pede para evitar
  const doDia = refs.filter(r => r.data === dia), total = doDia.reduce((t, r) => t + (r.kcal || 0), 0), prot = doDia.reduce((t, r) => t + (r.prot || 0), 0);
  const meta = m.perfil && m.peso ? metaKcal(m.perfil, m.peso, m.gordura) : 0, pMeta = m.perfil && m.peso ? metaProteina(m.perfil, m.peso) : null;
  const lista = [...meus.map(alimentoMeu), ...ALIMENTOS_BASE];
  const ontem = refs.filter(r => r.data === moverDia(dia, -1));
  // Recentes: os últimos alimentos anotados, sem repetir, com a última medida usada.
  const recentes = []; [...refs].sort((a, b) => a.data < b.data ? 1 : -1).forEach(r => {
    const a = lista.find(x => x.nome === r.alimento); if (!a || recentes.some(x => x.a === a)) return;
    const ui = Math.max(0, a.unidades.findIndex(u => u.nome === r.unidade)); recentes.push({ a, u: ui, q: r.qtd || 1 });
  });
  $('#app').innerHTML = `<h1>Comida</h1>
    <div class="topo dia"><a href="#/dieta/${moverDia(dia, -1)}" aria-label="Dia anterior">‹</a><b>${dia === hoje() ? 'Hoje' : dia === diasAtras(1) ? 'Ontem' : dataBR(dia)}</b>${dia < hoje() ? `<a href="#/dieta/${moverDia(dia, 1)}" aria-label="Próximo dia">›</a>` : '<span></span>'}</div>
    <div class="card destaque"><b>${n0(total)} kcal</b>
      ${meta ? `<small>de ~${n0(meta)} kcal da sua meta · ${total <= meta ? `restam ${n0(meta - total)}` : `${n0(total - meta)} acima`}</small>
      <div class="barra"><i style="width:${Math.min(total / meta * 100, 100)}%;${total > meta ? 'background:var(--alerta)' : ''}"></i></div>
      <small>Proteína: ${n0(prot)} g (meta ${pMeta[0]} a ${pMeta[1]} g)</small>` : '<small><a href="#/perfil">Complete o perfil</a> para ver sua meta do dia.</small>'}</div>
    ${cardDieta(dt)}
    <div class="card form" id="addcard"><b>Adicionar alimento</b>
      <button class="sec" id="foto">Estimar pela foto (prato ou rótulo)</button>
      <input id="busca" type="search" placeholder="Buscar: arroz, frango, iogurte…" autocomplete="off" enterkeyhint="search">
      <select id="grupo" aria-label="Ver por grupo"><option value="">ou escolha por grupo…</option>${[...(meus.length ? ['Meus alimentos'] : []), ...Object.values(G)].map(g => `<option>${esc(g)}</option>`).join('')}</select>
      <div id="res">${recentes.length ? `<p class="rotulo-p">Usados há pouco</p>${recentes.slice(0, 8).map((r, i) => `<button class="item" data-rec="${i}"><span>${esc(r.a.nome)}${marcaHtml(dd, r.a)}</span><small>${esc(medidaTxt(r.a.unidades[r.u], r.q))}</small></button>`).join('')}` : ''}</div>
      <button class="sec" id="outro">Não achei: cadastrar um alimento</button></div>
    ${REFEICOES.map(r => { const l = doDia.filter(x => refDe(x) === r); return l.length ? `<h2>${r} · ${n0(l.reduce((t, x) => t + (x.kcal || 0), 0))} kcal</h2>${l.map(x => `
      <div class="card linha-ex"><span>${esc(x.alimento || x.descricao)}<small class="bl">${x.alimento ? esc(String(x.descricao).split(' · ').slice(1).join(' · ')) + ' · ' : ''}${n0(x.kcal)} kcal${x.prot ? ` · ${n1(x.prot)} g prot.` : ''}</small></span>${btnApagar(x.id)}</div>`).join('')}` : ''; }).join('')}
    ${doDia.length ? '' : '<p class="nota">Nada anotado neste dia.</p>'}
    ${REFEICOES.filter(r => ontem.some(x => refDe(x) === r) && !doDia.some(x => refDe(x) === r)).map(r => `<button class="sec" data-repetir="${r}">Repetir ${r.toLowerCase()} do dia anterior</button>`).join('')}
    <a class="botao sec2" href="#/indicacao">Ver indicação de dieta e exemplo de dia</a>
    <a class="botao sec2" href="#/dietas">Tipos de dieta (mediterrânea, low carb, jejum…)</a>
    <p class="nota">Calorias aproximadas (Tabela TACO e rótulos comuns). Marca, preparo e tamanho da porção mudam o valor.</p>`;

  const escolher = (a, ini = {}) => {
    let u = ini.u ?? 0, q = ini.q ?? (a.unidades[u].gramas ? 100 : 1);
    const chips = () => a.unidades[u].gramas ? [50, 100, 150, 200, 300] : [0.5, 1, 1.5, 2, 3, 4];
    const mk = marcaDieta(dd, a);
    $('#res').innerHTML = `<div class="escolha"><b>${esc(a.nome)}</b>
      ${mk ? `<small class="${mk === 'bom' ? 'ok' : 'erro'}">${esc(dd.nome)}: ${mk === 'bom' ? 'combina com a sua dieta' : 'a sua dieta pede para evitar ou reduzir'}.</small>` : ''}
      <small>${a.meu ? `${esc(a.unidades[0].nome)} = ${n0(a.k100)} kcal` : `${n0(a.k100)} kcal e ${n1(a.p100)} g de proteína em 100 ${a.base}`}</small>
      <label>Medida<select id="uni">${a.unidades.map((x, i) => `<option value="${i}" ${i === u ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label>
      <label>Quantidade<input id="qtd" inputmode="decimal" value="${qtdTxt(q)}"></label><div class="chips" id="chips"></div>
      <label>Refeição<select id="ref">${REFEICOES.map((r, i) => `<option ${i === (dia === hoje() ? refeicaoAgora() : 2) ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
      <p class="total" id="tot"></p><div class="botoes"><button class="sec" id="cancelar">Cancelar</button><button id="add">Adicionar</button></div><p id="msg" class="nota"></p></div>`;
    const atualiza = () => {
      const qq = num($('#qtd').value), un = a.unidades[u];
      $('#tot').innerHTML = qq > 0 ? `= <b>${n0(kcalDe(a, un, qq))}</b> kcal${a.p100 ? ` · ${n1(protDe(a, un, qq))} g de proteína` : ''}${un.gramas || a.meu ? '' : ` <small>(${n0(un.g * qq)} ${a.base})</small>`}` : 'Digite a quantidade';
      $('#chips').innerHTML = chips().map(c => `<button class="chip ${c === qq ? 'on' : ''}" data-q="${c}">${qtdTxt(c)}${a.unidades[u].gramas ? (a.base === 'ml' ? ' ml' : ' g') : ''}</button>`).join('');
      document.querySelectorAll('#chips .chip').forEach(b => b.onclick = () => { $('#qtd').value = qtdTxt(Number(b.dataset.q)); atualiza(); });
    };
    $('#uni').onchange = () => { // converte a quantidade para a nova medida
      const g = a.unidades[u].g * (num($('#qtd').value) || 0); u = Number($('#uni').value);
      const nu = a.unidades[u], nq = nu.gramas ? Math.round(g / 5) * 5 : Math.max(0.5, Math.round(g / nu.g * 2) / 2);
      $('#qtd').value = qtdTxt(g ? nq : nu.gramas ? 100 : 1); atualiza();
    };
    $('#qtd').oninput = atualiza;
    $('#cancelar').onclick = () => telaDieta(dia);
    $('#add').onclick = () => {
      const qq = num($('#qtd').value);
      if (!(qq > 0 && qq <= (a.unidades[u].gramas ? 5000 : 50))) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Confira a quantidade.'); }
      salvando($('#add'), $('#msg'), () => DADOS.add('Refeicoes', itemRefeicao(a, a.unidades[u], qq, dia, $('#ref').value)), () => telaDieta(dia));
    };
    atualiza();
    $('#addcard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const mostrar = achados => {
    $('#res').innerHTML = achados.map((a, i) => `<button class="item" data-i="${i}"><span>${esc(a.nome)}${marcaHtml(dd, a)}</span><small>${a.meu ? esc(a.unidades[0].nome) : `${n0(a.k100)} kcal · ${n1(a.p100)} g prot./100 ${a.base}`}</small></button>`).join('');
    document.querySelectorAll('#res .item').forEach(b => b.onclick = () => escolher(achados[b.dataset.i]));
  };
  const recentesHtml = $('#res').innerHTML;
  const ligarRecentes = () => document.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => { const r = recentes[b.dataset.rec]; escolher(r.a, { u: r.u, q: r.q }); });
  ligarRecentes();
  $('#busca').oninput = () => {
    const termos = semAcento($('#busca').value.trim()).split(/\s+/).filter(Boolean);
    $('#grupo').value = '';
    if (termos.join('').length < 2) return ($('#res').innerHTML = termos.length ? '' : recentesHtml, ligarRecentes());
    const nota = a => { const n = semAcento(a.nome); return n.startsWith(termos[0]) ? 0 : n.split(/[\s(,]+/).some(w => w.startsWith(termos[0])) ? 1 : 2; };
    const achados = lista.filter(a => { const t = semAcento(a.nome + ' ' + a.outros); return termos.every(w => t.includes(w)); }).sort((x, y) => nota(x) - nota(y)).slice(0, 25);
    achados.length ? mostrar(achados) : ($('#res').innerHTML = '<p class="nota">Nada encontrado. Tente outro nome ou cadastre o alimento.</p>');
  };
  $('#grupo').onchange = () => { $('#busca').value = ''; const g = $('#grupo').value; g ? mostrar(lista.filter(a => a.grupo === g)) : ($('#res').innerHTML = recentesHtml, ligarRecentes()); };
  $('#foto').onclick = () => { $('#busca').value = ''; $('#grupo').value = ''; fotoComida(dia, lista, () => telaDieta(dia)); };
  $('#outro').onclick = () => {
    $('#res').innerHTML = `<div class="escolha"><b>Cadastrar alimento</b>
      <label>Nome<input id="on" placeholder="ex.: Marmita do restaurante"></label>
      <label>Porção<input id="op" placeholder="ex.: 1 marmita, 1 pote de 170 g"></label>
      <div class="duas"><label>Calorias da porção<input id="ok" inputmode="numeric" placeholder="do rótulo"></label>
      <label>Proteína da porção (g)<input id="opr" inputmode="decimal" placeholder="opcional"></label></div>
      <p class="nota">Fica em "Meus alimentos", só para você.</p>
      <div class="botoes"><button class="sec" id="ocanc">Cancelar</button><button id="oadd">Continuar</button></div><p id="msg" class="nota"></p></div>`;
    $('#ocanc').onclick = () => telaDieta(dia);
    $('#oadd').onclick = () => {
      const a = { nome: $('#on').value.trim(), porcao: $('#op').value.trim() || '1 porção', kcal: Math.round(num($('#ok').value)), prot: vazio($('#opr').value) ? '' : num($('#opr').value) };
      if (!a.nome || !(a.kcal >= 0 && a.kcal <= 5000) || vazio($('#ok').value)) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Preencha o nome e as calorias.'); }
      if (a.prot !== '' && !(a.prot >= 0 && a.prot <= 300)) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Confira a proteína.'); }
      $('#oadd').disabled = true; $('#msg').textContent = 'Salvando…';
      DADOS.add('Alimentos', a).then(salvo => escolher(alimentoMeu(salvo))).catch(e => { $('#msg').className = 'erro'; $('#msg').textContent = 'Não salvou: ' + e.message; $('#oadd').disabled = false; });
    };
  };
  document.querySelectorAll('[data-repetir]').forEach(b => b.onclick = async () => {
    b.disabled = true; b.textContent = 'Salvando…';
    const itens = ontem.filter(x => refDe(x) === b.dataset.repetir).map(({ id, perfil, ...x }) => ({ ...x, data: dia }));
    try { await DADOS.addVarios('Refeicoes', itens); telaDieta(dia); } catch (e) { b.disabled = false; b.textContent = 'Tentar de novo'; alert('Não salvou: ' + e.message); }
  });
  ligarApagar('Refeicoes', () => telaDieta(dia), 'Apagar este alimento do dia?');
  // Link que já abre um alimento escolhido: #/dieta?comer=<nome>&medida=<nome da medida>&qtd=1&refeicao=Lanche da tarde
  const pre = paramsHash();
  if (pre.comer) {
    history.replaceState(null, '', '#/dieta' + (dia === hoje() ? '' : '/' + dia));
    const a = lista.find(x => semAcento(x.nome) === semAcento(pre.comer));
    if (a) {
      const u = Math.max(0, pre.medida ? a.unidades.findIndex(x => semAcento(x.nome).startsWith(semAcento(pre.medida))) : 0), q = num(pre.qtd) > 0 ? num(pre.qtd) : undefined;
      escolher(a, { u, q });
      if (pre.refeicao && REFEICOES.includes(pre.refeicao)) $('#ref').value = pre.refeicao;
      $('#addcard').scrollIntoView({ block: 'start' });
    }
  }
}

// ---------- Atividades (caminhada, bicicleta, corrida…) ----------
async function telaAtividade() {
  carregando();
  let m, feitos; try { [m, feitos] = await Promise.all([meusDados(), DADOS.ler('Feitos')]); } catch (e) { return falhou(e, '/treinos'); }
  const peso = m.peso, sem = feitos.filter(f => f.data >= diasAtras(6));
  const recentes = [...feitos].filter(f => f.data >= diasAtras(30)).sort((a, b) => a.data < b.data ? 1 : -1);
  $('#app').innerHTML = `${cabecalho('Atividades', '/treinos', 'Caminhada, bicicleta, corrida e o que mais fizer fora das aulas.')}
    <div class="card destaque"><b>${n0(sem.reduce((t, f) => t + (f.minutos || 0), 0))} min nos últimos 7 dias</b>
      <small>${sem.length} atividade(s) · ~${n0(sem.reduce((t, f) => t + (f.kcal || 0), 0))} kcal. A OMS recomenda 150 a 300 min por semana de atividade moderada.</small>
      <div class="barra"><i style="width:${Math.min(sem.reduce((t, f) => t + (f.minutos || 0), 0) / 150 * 100, 100)}%"></i></div></div>
    <div class="card form"><b>Registrar atividade</b>
      <label>Atividade<select id="ativ">${ATIVIDADES.map((a, i) => `<option value="${i}">${esc(a.nome)}</option>`).join('')}</select></label>
      <label>Intensidade<select id="niv"></select></label>
      <div class="duas"><label>Minutos<input id="min" inputmode="numeric" value="30"></label><label>Data<input id="data" type="date" value="${hoje()}" max="${hoje()}"></label></div>
      <div class="chips">${[15, 20, 30, 45, 60, 90].map(c => `<button class="chip" data-min="${c}">${c} min</button>`).join('')}</div>
      <p class="total" id="tot"></p><button id="salvar">Salvar atividade</button><p id="msg" class="nota"></p></div>
    <h2>Últimos 30 dias</h2>${recentes.length ? recentes.map(f => `<div class="card linha-ex"><span>${esc(f.treino)}<small class="bl">${dataBR(f.data)} · ${n0(f.minutos || 0)} min${f.kcal ? ` · ~${n0(f.kcal)} kcal` : ''}</small></span>${btnApagar(f.id)}</div>`).join('') : '<p class="nota">Nada registrado ainda. As aulas que você marcar como feitas também aparecem aqui.</p>'}
    <p class="nota">Calorias = MET (Compêndio de Atividades Físicas) × seu peso × duração. Use o relógio ou o app da esteira para comparar; o número aqui é estimativa.</p>`;
  const niveis = () => { $('#niv').innerHTML = ATIVIDADES[$('#ativ').value].niveis.map((n, i) => `<option value="${i}" ${i === Math.min(1, ATIVIDADES[$('#ativ').value].niveis.length - 1) ? 'selected' : ''}>${esc(n.nome)}</option>`).join(''); };
  const atual = () => { const a = ATIVIDADES[$('#ativ').value]; return { a, n: a.niveis[$('#niv').value] }; };
  const tot = () => { const { n } = atual(), min = num($('#min').value); $('#tot').innerHTML = !peso ? '<small>Cadastre seu peso para ver as calorias.</small>' : min > 0 ? `≈ <b>${n0(kcalAtiv(n.met, min, peso))}</b> kcal` : ''; };
  $('#ativ').onchange = () => { niveis(); tot(); }; $('#niv').onchange = tot; $('#min').oninput = tot;
  document.querySelectorAll('[data-min]').forEach(b => b.onclick = () => { $('#min').value = b.dataset.min; tot(); });
  niveis(); tot();
  $('#salvar').onclick = () => {
    const { a, n } = atual(), min = num($('#min').value), data = $('#data').value;
    if (!(min >= 1 && min <= 600)) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Confira os minutos.'); }
    if (!data || data > hoje()) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Confira a data.'); }
    salvando($('#salvar'), $('#msg'), () => registrarFeito({ data, tipo: 'extra', treino: `${a.nome} · ${n.nome}`, intensidade: n.nome, minutos: min, kcal: peso ? kcalAtiv(n.met, min, peso) : '' }), telaAtividade);
  };
  ligarApagar('Feitos', telaAtividade);
}

// ---------- Saúde: pressão, glicemia, sono, dor, remédios, exames ----------
// Cada tipo: campos numéricos [coluna, rótulo, unidade, mín, máx], texto (com opções ou livre) e observação.
const TIPOS_SAUDE = {
  'Pressão arterial': { campos: [['valor1', 'Máxima (sistólica)', 'mmHg', 60, 260], ['valor2', 'Mínima (diastólica)', 'mmHg', 30, 160]], hora: true,
    resumo: s => `${n0(s.valor1)}/${n0(s.valor2)} mmHg · ${pressaoClasse(s.valor1, s.valor2)}`, dica: 'Sentado, depois de 5 min de descanso, braço apoiado na altura do coração. Meça 2 vezes e anote a média.' },
  'Glicemia': { campos: [['valor1', 'Glicose', 'mg/dL', 20, 600]], hora: true, texto: { rotulo: 'Momento', opcoes: ['Em jejum', 'Depois de comer (2 h)', 'Ao acaso'] },
    resumo: s => `${n0(s.valor1)} mg/dL · ${esc(s.texto || '')}${glicemiaClasse(s.valor1, s.texto) ? ' · ' + glicemiaClasse(s.valor1, s.texto) : ''}` },
  'Frequência cardíaca em repouso': { campos: [['valor1', 'Batimentos', 'bpm', 30, 220]], resumo: s => `${n0(s.valor1)} bpm`, dica: 'Ao acordar, ainda deitado, conte por 1 minuto ou use o relógio.' },
  'Sono': { campos: [['valor1', 'Horas dormidas', 'h', 0, 16], ['valor2', 'Qualidade (1 ruim a 5 ótima)', '', 1, 5]], resumo: s => `${n1(s.valor1)} h${s.valor2 ? ` · qualidade ${n0(s.valor2)}/5` : ''}` },
  'Dor ou lesão': { campos: [['valor1', 'Intensidade (0 sem dor a 10 máxima)', '', 0, 10]], texto: { rotulo: 'Onde', opcoes: ['Lombar', 'Joelho direito', 'Joelho esquerdo', 'Ombro direito', 'Ombro esquerdo', 'Pescoço', 'Punho ou mão', 'Tornozelo ou pé', 'Quadril', 'Cotovelo', 'Outro lugar'] },
    obs: 'Como começou, o que piora (ex.: dói ao agachar)', resumo: s => `${esc(s.texto || '')} · ${n0(s.valor1)}/10`, dica: 'Com dor forte, inchaço, formigamento ou que não melhora em uma semana, procure um médico ou fisioterapeuta.' },
  'Sintoma': { texto: { rotulo: 'O que sentiu', placeholder: 'ex.: tontura, falta de ar, dor de cabeça' }, obs: 'Quando, quanto tempo durou', resumo: s => esc(s.texto || '') },
  'Remédio ou suplemento': { texto: { rotulo: 'Nome', placeholder: 'ex.: Whey, Vitamina D, remédio de pressão' }, obs: 'Dose e horário', resumo: s => `${esc(s.texto || '')}${s.obs ? ' · ' + esc(s.obs) : ''}` },
  'Exame de sangue': { campos: [['valor1', 'Resultado', '', 0, 100000]], texto: { rotulo: 'Exame', opcoes: ['Glicose em jejum', 'Hemoglobina glicada (HbA1c)', 'Colesterol total', 'LDL', 'HDL', 'Triglicerídeos', 'TGO', 'TGP', 'Creatinina', 'Ácido úrico', 'TSH', 'Vitamina D', 'Ferritina', 'Vitamina B12', 'Insulina', 'Outro'] },
    obs: 'Unidade e valor de referência do laudo', resumo: s => `${esc(s.texto || '')}: ${n1(s.valor1)}${s.obs ? ' ' + esc(s.obs) : ''}` },
  'Anotação': { obs: 'O que quer lembrar (consulta, dieta, como se sentiu…)', resumo: s => esc(s.obs || '') },
  'Dieta escolhida': { oculto: true, resumo: s => esc(s.obs || s.texto || '') },
  'Orientação da IA': { oculto: true, resumo: s => esc(String(s.obs || '').slice(0, 140)) + (String(s.obs || '').length > 140 ? '…' : '') }
};
async function telaSaude(tipo) {
  tipo = decodeURIComponent(tipo || '');
  if (!TIPOS_SAUDE[tipo] || TIPOS_SAUDE[tipo].oculto) tipo = 'Pressão arterial';
  carregando();
  let saude; try { saude = await DADOS.ler('Saude'); } catch (e) { return falhou(e, '/progresso'); }
  const t = TIPOS_SAUDE[tipo], doTipo = saude.filter(s => s.tipo === tipo).sort((a, b) => (a.data + (a.hora || '')) < (b.data + (b.hora || '')) ? 1 : -1);
  const outros = [...saude].filter(s => s.tipo !== tipo && !(TIPOS_SAUDE[s.tipo] || {}).oculto).sort((a, b) => a.data < b.data ? 1 : -1).slice(0, 8);
  const dores = doresAtivas(saude);
  const agora = new Date().toTimeString().slice(0, 5);
  $('#app').innerHTML = `${cabecalho('Saúde', '/progresso', 'Pressão, glicemia, sono, dores, remédios e exames, para você e para o médico.')}
    ${avisoDor(dores)}
    <label class="so-leitor" for="tipo">Tipo</label><select id="tipo">${Object.keys(TIPOS_SAUDE).filter(k => !TIPOS_SAUDE[k].oculto).map(k => `<option ${k === tipo ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <div class="card form"><b>Anotar ${tipo.toLowerCase()}</b>
      ${t.texto ? t.texto.opcoes ? `<label>${t.texto.rotulo}<select id="texto">${t.texto.opcoes.map(o => `<option>${o}</option>`).join('')}</select></label>${tipo === 'Dor ou lesão' || tipo === 'Exame de sangue' ? '<input id="texto2" placeholder="Qual? (se escolheu Outro)" hidden>' : ''}`
        : `<label>${t.texto.rotulo}<input id="texto" placeholder="${esc(t.texto.placeholder || '')}"></label>` : ''}
      ${(t.campos || []).length ? `<div class="duas">${t.campos.map(([c, r, u]) => `<label>${r}${u ? ` (${u})` : ''}<input id="c_${c}" inputmode="decimal"></label>`).join('')}</div>` : ''}
      ${t.obs ? `<label>${t.obs}<textarea id="obs" rows="2"></textarea></label>` : ''}
      <div class="duas"><label>Data<input id="data" type="date" value="${hoje()}" max="${hoje()}"></label>${t.hora ? `<label>Hora<input id="hora" type="time" value="${agora}"></label>` : ''}</div>
      ${t.dica ? `<p class="nota">${t.dica}</p>` : ''}
      <button id="salvar">Salvar</button><p id="msg" class="nota"></p></div>
    <h2>${tipo}</h2>${doTipo.length ? doTipo.slice(0, 40).map(s => `<div class="card linha-ex"><span>${t.resumo(s)}<small class="bl">${dataBR(s.data)}${s.hora ? ' ' + esc(s.hora) : ''}${s.obs && tipo !== 'Anotação' && tipo !== 'Remédio ou suplemento' && tipo !== 'Exame de sangue' ? ' · ' + esc(s.obs) : ''}</small>
      ${tipo === 'Dor ou lesão' && s.valor1 >= 3 && dores.includes(s) ? `<button class="mini sec" data-melhorou="${esc(s.texto || '')}">Melhorou</button>` : ''}</span>${btnApagar(s.id)}</div>`).join('') : '<p class="nota">Nada anotado ainda.</p>'}
    ${outros.length ? `<h2>Outras anotações recentes</h2>${outros.map(s => `<a class="card linha-ex" href="#/saude/${encodeURIComponent(s.tipo)}"><span>${esc(s.tipo)}<small class="bl">${dataBR(s.data)} · ${(TIPOS_SAUDE[s.tipo] || TIPOS_SAUDE['Anotação']).resumo(s)}</small></span></a>`).join('')}` : ''}
    <p class="nota">As classificações seguem referências comuns (Diretriz Brasileira de Hipertensão 2020, Sociedade Brasileira de Diabetes). Quem interpreta é o médico. Pressão acima de 180/110 ou glicose muito alta com mal-estar: procure atendimento.</p>`;
  $('#tipo').onchange = () => ir('/saude/' + encodeURIComponent($('#tipo').value));
  if ($('#texto2')) $('#texto').onchange = () => { $('#texto2').hidden = !/^Outro/.test($('#texto').value); };
  document.querySelectorAll('[data-melhorou]').forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await DADOS.add('Saude', { data: hoje(), tipo: 'Dor ou lesão', texto: b.dataset.melhorou, valor1: 0, obs: 'Melhorou' }); telaSaude(tipo); } catch (e) { b.disabled = false; alert('Não salvou: ' + e.message); }
  });
  $('#salvar').onclick = () => {
    const item = { tipo, data: $('#data').value, hora: t.hora ? $('#hora').value : '', valor1: '', valor2: '', texto: '', obs: $('#obs') ? $('#obs').value.trim().slice(0, 2000) : '' };
    if (t.texto) { item.texto = $('#texto').value.trim(); if ($('#texto2') && /^Outro/.test(item.texto)) item.texto = $('#texto2').value.trim() || item.texto; }
    for (const [c, r, , lo, hi] of t.campos || []) {
      const v = $('#c_' + c).value;
      if (vazio(v)) { if (c === 'valor1' || tipo === 'Pressão arterial') { $('#msg').className = 'erro'; return ($('#msg').textContent = `Preencha: ${r}.`); } continue; }
      if (!(num(v) >= lo && num(v) <= hi)) { $('#msg').className = 'erro'; return ($('#msg').textContent = `${r}: confira o valor.`); }
      item[c] = num(v);
    }
    if (tipo === 'Pressão arterial' && item.valor1 <= item.valor2) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'A máxima precisa ser maior que a mínima (ex.: 120 por 80).'); }
    if (t.texto && !t.texto.opcoes && !item.texto) { $('#msg').className = 'erro'; return ($('#msg').textContent = `Preencha: ${t.texto.rotulo}.`); }
    if (tipo === 'Anotação' && !item.obs) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Escreva a anotação.'); }
    if (!item.data || item.data > hoje()) { $('#msg').className = 'erro'; return ($('#msg').textContent = 'Confira a data.'); }
    salvando($('#salvar'), $('#msg'), () => DADOS.add('Saude', item), () => telaSaude(tipo));
  };
  ligarApagar('Saude', () => telaSaude(tipo));
}
