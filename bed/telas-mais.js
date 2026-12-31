// Telas: hoje (início), progresso, relatório para médico e IA, assistente de IA, instalar, sobre e mais.

const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const dataLonga = iso => { const d = new Date(iso + 'T12:00'); return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${d.toLocaleDateString('pt-BR', { month: 'long' })}`; };
async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch {}
  const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.appendChild(t); t.focus(); t.select(); t.setSelectionRange(0, txt.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
}
// Compartilhar abre a lista de apps do celular (WhatsApp, e-mail, ChatGPT, Gemini…). Devolve false se o aparelho não tiver.
async function compartilhar(titulo, texto) {
  if (!navigator.share) return false;
  try { await navigator.share({ title: titulo, text: texto }); } catch {}
  return true;
}
const avisar = (el, txt, ok = true) => { el.className = ok ? 'nota ok' : 'erro'; el.textContent = txt; };

// ---------- Hoje ----------
async function telaHoje() {
  carregando();
  let m, refs, feitos, agua, saude;
  try { [m, refs, feitos, agua, saude] = await Promise.all([meusDados(), DADOS.ler('Refeicoes'), DADOS.ler('Feitos'), DADOS.ler('Agua'), DADOS.ler('Saude')]); } catch (e) { return falhou(e); }
  const dia = hoje(), nome = localStorage.getItem('perfil');
  const comido = somaDia(refs, dia, 'kcal'), gasto = somaDia(feitos, dia, 'kcal'), minutos = somaDia(feitos, dia, 'minutos');
  const protDia = somaDia(refs, dia, 'prot'), pMeta = m.perfil && m.peso ? metaProteina(m.perfil, m.peso) : null;
  const ml = somaDia(agua, dia, 'ml'), metaAgua = aguaMetaMl(m.peso), meta = m.perfil && m.peso ? metaKcal(m.perfil, m.peso, m.gordura) : 0;
  const s = semanaDoPlano(m.perfil && m.perfil.inicio), dPlano = planoSemana(s)[new Date(dia + 'T12:00').getDay()];
  const feitosHoje = feitos.filter(f => f.data === dia);
  const peso7 = m.medidas.filter(x => x.data <= diasAtras(7)).pop();
  let treino;
  if (!dPlano) treino = `<b>Descanso no plano</b><small>Se quiser se mexer, uma caminhada leve ajuda na recuperação.</small>`;
  else if (dPlano.caminhada) treino = `<b>${esc(dPlano.nome)} ${feitosHoje.some(f => f.treino === dPlano.nome) ? '✓' : ''}</b><small>${m.peso ? `~${n0(kcalDiaPlano(dPlano, m.peso))} kcal · ` : ''}ou bicicleta, corrida, o que preferir</small>
    <div class="botoes"><a class="botao sec2" href="#/plano">Ver semana</a><a class="botao" href="#/atividade">Registrar</a></div>`;
  else {
    const c = cat(dPlano.categoria), prox = dPlano.itens.find(v => !feitosHoje.some(f => f.treino === v.nome));
    treino = `<b>${esc(c.nome)} · ${minutosDia(dPlano)} min${m.peso ? ` · ~${n0(kcalDiaPlano(dPlano, m.peso))} kcal` : ''}</b>
      <small>${dPlano.itens.map(v => `${feitosHoje.some(f => f.treino === v.nome) ? '✓' : '○'} ${esc(v.nome)}`).join('<br>')}</small>
      ${prox ? `<a class="botao" href="#/video/${prox.id}">▶ ${prox === dPlano.itens[0] ? 'Começar' : 'Continuar'}: ${esc(prox.nome)}</a>` : '<p class="ok">Treino do dia feito! 🎉</p>'}`;
  }
  $('#app').innerHTML = `<div class="ola"><h1>Olá, ${esc(nome)}!</h1><p class="sub">${dataLonga(dia)}${online() ? '' : ' · demonstração'}</p></div>
    ${avisoDor(doresAtivas(saude))}
    ${!m.perfil ? `<div class="card destaque"><b>Comece por aqui</b><small>1. Preencha o perfil (2 minutos). 2. Anote o que comer. 3. Faça a aula do dia.</small><a class="botao" href="#/perfil">Preencher meu perfil</a></div>` : ''}
    <div class="card resumo">
      <div class="tres"><div><b>${n0(comido)}</b><small>comeu</small></div><div><b>${n0(gasto)}</b><small>gastou treinando</small></div>
      <div><b class="${meta && comido > meta ? 'erro' : ''}">${meta ? n0(Math.abs(meta - comido)) : '–'}</b><small>${meta ? comido > meta ? 'acima da meta' : 'restam' : 'meta: complete o perfil'}</small></div></div>
      ${meta ? `<div class="barra"><i style="width:${Math.min(comido / meta * 100, 100)}%;${comido > meta ? 'background:var(--alerta)' : ''}"></i></div><small>Meta do dia: ~${n0(meta)} kcal</small>` : ''}
      ${pMeta ? `<p class="prot-linha"><b>Proteína: ${n0(protDia)} g</b> <small>de ${pMeta[0]} a ${pMeta[1]} g${protDia >= pMeta[0] ? ' · meta batida ✓' : ` · faltam ${n0(pMeta[0] - protDia)} g`}</small></p>
      <div class="barra"><i style="width:${Math.min(protDia / pMeta[0] * 100, 100)}%;background:var(--proteina)"></i></div>` : ''}
      <a class="botao" href="#/dieta">+ Anotar comida</a></div>
    ${m.perfil && m.peso ? `<a class="card menu destaque-borda" href="#/meuplano"><b>🎯 Meu plano até ${n1(m.perfil.meta_kg)} kg</b><small>Calorias, proteína, refeições do dia, treinos e pesagens</small></a>` : ''}
    <h2>Treino de hoje · semana ${s}</h2><div class="card">${treino}</div>
    ${feitosHoje.length ? `<p class="nota">Hoje: ${feitosHoje.length} ${feitosHoje.length > 1 ? 'atividades' : 'atividade'}, ${n0(minutos)} min.</p>` : ''}
    <h2>Água</h2><div class="card agua"><b>${n1(ml / 1000)} de ${n1(metaAgua / 1000)} litros</b>
      <div class="barra"><i style="width:${Math.min(ml / metaAgua * 100, 100)}%;background:var(--agua)"></i></div>
      <div class="chips">${[200, 300, 500].map(v => `<button class="chip" data-ml="${v}">+${v} ml</button>`).join('')}${agua.some(a => a.data === dia && a.id) ? '<button class="chip sec" id="desfaz">Desfazer</button>' : ''}</div><p id="msgAgua" class="nota"></p></div>
    <h2>Anotar</h2><div class="grade">
      <a class="card atalho" href="#/atividade"><span>🚶</span>Atividade</a><a class="card atalho" href="#/peso"><span>⚖️</span>Peso</a>
      <a class="card atalho" href="#/saude/Press%C3%A3o%20arterial"><span>❤️</span>Pressão e saúde</a><a class="card atalho" href="#/corpo"><span>📏</span>Medidas</a></div>
    ${m.peso ? `<a class="card linha-ex" href="#/metas"><span>Peso atual: <b class="in">${n1(m.peso)} kg</b><small class="bl">${peso7 ? `${m.peso - peso7.peso_kg <= 0 ? '' : '+'}${n1(m.peso - peso7.peso_kg)} kg em 7 dias · ` : ''}${m.perfil ? `meta ${n1(m.perfil.meta_kg)} kg` : ''}</small></span><span class="seta">›</span></a>` : ''}
    <p class="nota">Calorias, dieta e metas do app são estimativas e não substituem orientação de médico ou nutricionista.</p>`;
  document.querySelectorAll('[data-ml]').forEach(b => b.onclick = async () => {
    document.querySelectorAll('.agua button').forEach(x => { x.disabled = true; });
    $('#msgAgua').textContent = 'Salvando…';
    try { await DADOS.add('Agua', { data: dia, ml: Number(b.dataset.ml) }); telaHoje(); } catch (e) { avisar($('#msgAgua'), 'Não salvou: ' + e.message, false); document.querySelectorAll('.agua button').forEach(x => { x.disabled = false; }); }
  });
  if ($('#desfaz')) $('#desfaz').onclick = async () => {
    const ult = agua.filter(a => a.data === dia && a.id).pop();
    $('#desfaz').disabled = true;
    try { await DADOS.apagar('Agua', ult.id); telaHoje(); } catch (e) { avisar($('#msgAgua'), 'Não desfez: ' + e.message, false); $('#desfaz').disabled = false; }
  };
}

// ---------- Progresso ----------
async function telaProgresso() {
  carregando();
  let m, refs, feitos, corpo, saude;
  try { [m, refs, feitos, corpo, saude] = await Promise.all([meusDados(), DADOS.ler('Refeicoes'), DADOS.ler('Feitos'), DADOS.ler('Corpo'), DADOS.ler('Saude')]); } catch (e) { return falhou(e); }
  const sem = feitos.filter(f => f.data >= diasAtras(6)), diasComida = [...new Set(refs.filter(r => r.data >= diasAtras(6)).map(r => r.data))];
  const mediaKcal = diasComida.length ? refs.filter(r => diasComida.includes(r.data)).reduce((t, r) => t + (r.kcal || 0), 0) / diasComida.length : 0;
  const prim = m.medidas[0], ultCorpo = [...corpo].sort((a, b) => a.data < b.data ? -1 : 1).pop();
  const ultPressao = saude.filter(x => x.tipo === 'Pressão arterial').sort((a, b) => (a.data + a.hora) < (b.data + b.hora) ? -1 : 1).pop();
  $('#app').innerHTML = `<h1>Progresso</h1>
    <div class="card"><b>Últimos 7 dias</b><div class="tres">
      <div><b>${n0(sem.reduce((t, f) => t + (f.minutos || 0), 0))}</b><small>min de treino</small></div>
      <div><b>${n0(sem.reduce((t, f) => t + (f.kcal || 0), 0))}</b><small>kcal gastas</small></div>
      <div><b>${mediaKcal ? n0(mediaKcal) : '–'}</b><small>kcal comidas por dia${diasComida.length ? ` (${diasComida.length} dia${diasComida.length > 1 ? 's' : ''})` : ''}</small></div></div></div>
    ${grafico(m.medidas.map(x => ({ data: x.data, peso: x.peso_kg })), [], m.perfil && m.perfil.meta_kg)}
    <a class="card menu destaque-borda" href="#/meuplano"><b>🎯 Meu plano</b><small>${m.perfil ? `Rumo a ${n1(m.perfil.meta_kg)} kg: metas do dia, ritmo, refeições, treinos e pesagens` : 'Complete o perfil para montar o plano'}</small></a>
    <a class="card menu" href="#/peso"><b>⚖️ Peso e balança</b><small>${m.peso ? `${n1(m.peso)} kg em ${dataBR(m.dataPeso)}${prim && m.medidas.length > 1 ? ` · ${m.peso - prim.peso_kg <= 0 ? '' : '+'}${n1(m.peso - prim.peso_kg)} kg desde o início` : ''}` : 'Registre o peso, % de gordura, músculo…'}</small></a>
    <a class="card menu" href="#/metas"><b>🎯 Metas</b><small>${m.perfil ? `${n1(m.perfil.meta_kg)} kg até ${dataBR(m.perfil.data_meta)} · ritmo seguro e data realista` : 'Defina a meta no perfil'}</small></a>
    <a class="card menu" href="#/corpo"><b>📏 Medidas do corpo</b><small>${ultCorpo ? `Última em ${dataBR(ultCorpo.data)}${ultCorpo.cintura_cm ? ` · cintura ${n1(ultCorpo.cintura_cm)} cm` : ''}` : 'Cintura, quadril, braço… com IMC, RCE e RCQ'}</small></a>
    <a class="card menu" href="#/saude"><b>❤️ Saúde</b><small>${ultPressao ? `Pressão ${n0(ultPressao.valor1)}/${n0(ultPressao.valor2)} em ${dataBR(ultPressao.data)} · ` : ''}pressão, glicemia, sono, dores, remédios e exames</small></a>
    <a class="card menu" href="#/atividade"><b>🚶 Atividades feitas</b><small>Aulas, caminhada, bicicleta, corrida…</small></a>
    <a class="card menu" href="#/relatorio"><b>📄 Relatório para médico e IA</b><small>Resumo para copiar, compartilhar ou baixar em planilha</small></a>`;
}

// ---------- Relatório ----------
const ATIV_TXT = { sedentario: 'sentado a maior parte do dia', leve: 'anda um pouco no dia a dia', moderado: 'bastante ativo no dia a dia' };
const ABAS_PESSOAIS = ['Perfis', 'Medidas', 'Corpo', 'Saude', 'Refeicoes', 'Feitos', 'Agua', 'Alimentos'];
async function lerTudo() {
  const l = await Promise.all(ABAS_PESSOAIS.map(a => DADOS.ler(a)));
  return Object.fromEntries(ABAS_PESSOAIS.map((a, i) => [a, l[i]]));
}
const media = l => l.length ? l.reduce((t, x) => t + x, 0) / l.length : 0;
function textoRelatorio(d, m, dias) {
  const desde = dias ? diasAtras(dias - 1) : '0000-00-00', no = l => l.filter(x => x.data >= desde), p = m.perfil, L = [];
  const ord = l => [...l].sort((a, b) => (a.data + (a.hora || '')) < (b.data + (b.hora || '')) ? -1 : 1);
  L.push(`RESUMO DE SAÚDE · ${localStorage.getItem('perfil')} · ${dias ? `últimos ${dias} dias (${dataBR(desde)} a ${dataBR(hoje())})` : `todo o histórico até ${dataBR(hoje())}`}`);
  L.push('Dados anotados pela própria pessoa no app Better Every Day. Calorias de comida e de exercício são estimativas.');
  if (p) {
    L.push('', 'PERFIL', `Sexo: ${p.sexo === 'F' ? 'feminino' : 'masculino'} · Idade: ${p.idade} anos · Altura: ${String(p.altura_m).replace('.', ',')} m · Rotina: ${ATIV_TXT[p.atividade] || '-'} · Treinos: ${TREINO[nivelTreino(p)].curto}`);
    L.push(`Meta: ${n1(p.meta_kg)} kg até ${dataBR(p.data_meta)}${m.peso ? ` · Calorias por dia: ~${n0(metaKcal(p, m.peso, m.gordura))} kcal (${p.kcal_meta >= 1000 ? 'definida pela pessoa' : 'calculada pelo app'}) · Proteína por dia: ${metaProteina(p, m.peso).join(' a ')} g` : ''}`);
  }
  const dtR = dietaDe(d.Saude || []);
  if (dtR.escolhida) L.push(`Dieta escolhida no app: ${dtR.d.nome} (desde ${dataBR(dtR.desde)}). As calorias seguem a meta acima.`);
  const med = no(m.medidas);
  if (m.peso) {
    const imc = p ? m.peso / p.altura_m ** 2 : 0;
    L.push('', 'PESO E BALANÇA', `Atual: ${n1(m.peso)} kg (${dataBR(m.dataPeso)})${imc ? ` · IMC ${n1(imc)} (${imcClasse(imc)})` : ''}`);
    if (med.length > 1) {
      const a = med[0], b = med[med.length - 1], sem = Math.max((new Date(b.data) - new Date(a.data)) / 6048e5, 1 / 7);
      L.push(`No período: ${n1(a.peso_kg)} kg (${dataBR(a.data)}) → ${n1(b.peso_kg)} kg (${dataBR(b.data)}): ${b.peso_kg - a.peso_kg > 0 ? '+' : ''}${n1(b.peso_kg - a.peso_kg)} kg${sem >= 1 ? ` em ${n1(sem)} semanas (${n1((b.peso_kg - a.peso_kg) / sem)} kg por semana)` : ''}`);
    }
    const bal = [...med].reverse().find(x => balancaTxt(x));
    if (bal) L.push(`Balança em ${dataBR(bal.data)}: ${balancaTxt(bal)}`);
    if (med.length) L.push('Registros: ' + med.slice(-15).map(x => `${dataBR(x.data).slice(0, 5)} ${n1(x.peso_kg)}`).join(' · '));
  }
  const corpo = ord(no(d.Corpo));
  if (corpo.length) {
    const u = corpo[corpo.length - 1], a = corpo[0];
    L.push('', 'MEDIDAS DO CORPO (cm)', `${dataBR(u.data)}: ${FITA.filter(([k]) => u[k] > 0).map(([k, n]) => `${n} ${n1(u[k])}`).join(' · ')}`);
    indicesCorpo(p, m.peso, u).forEach(([n, v, c]) => L.push(`${n}: ${v} (${c})`));
    if (a !== u && a.cintura_cm && u.cintura_cm) L.push(`Cintura: ${n1(a.cintura_cm)} → ${n1(u.cintura_cm)} cm desde ${dataBR(a.data)}`);
  }
  const sa = ord(no(d.Saude)), de = t => sa.filter(x => x.tipo === t), quando = x => `${dataBR(x.data)}${x.hora ? ' ' + x.hora : ''}`;
  const pr = de('Pressão arterial');
  if (pr.length) {
    L.push('', `PRESSÃO ARTERIAL (${pr.length} ${pr.length > 1 ? 'medições' : 'medição'})`, `Média: ${n0(media(pr.map(x => x.valor1)))}/${n0(media(pr.map(x => x.valor2)))} mmHg · maior ${n0(Math.max(...pr.map(x => x.valor1)))}/${n0(Math.max(...pr.map(x => x.valor2)))}`);
    pr.slice(-10).forEach(x => L.push(`- ${quando(x)}: ${n0(x.valor1)}/${n0(x.valor2)} (${pressaoClasse(x.valor1, x.valor2)})`));
  }
  const gl = de('Glicemia');
  if (gl.length) { L.push('', 'GLICEMIA (mg/dL)'); gl.slice(-10).forEach(x => L.push(`- ${quando(x)}: ${n0(x.valor1)} ${x.texto ? '· ' + x.texto : ''}${glicemiaClasse(x.valor1, x.texto) ? ` (${glicemiaClasse(x.valor1, x.texto)})` : ''}`)); }
  const fc = de('Frequência cardíaca em repouso');
  if (fc.length) L.push('', 'FREQUÊNCIA CARDÍACA EM REPOUSO', `Média ${n0(media(fc.map(x => x.valor1)))} bpm (${fc.length} ${fc.length > 1 ? 'medições' : 'medição'}) · última ${n0(fc[fc.length - 1].valor1)} bpm em ${dataBR(fc[fc.length - 1].data)}`);
  const so = de('Sono');
  if (so.length) L.push('', 'SONO', `Média ${n1(media(so.map(x => x.valor1)))} h por noite (${so.length} ${so.length > 1 ? 'noites' : 'noite'})${so.some(x => x.valor2) ? ` · qualidade média ${n1(media(so.filter(x => x.valor2).map(x => x.valor2)))}/5` : ''}`);
  const lista = (t, titulo, f) => { const l = de(t); if (l.length) { L.push('', titulo); l.slice(-15).forEach(x => L.push('- ' + f(x))); } };
  lista('Dor ou lesão', 'DORES E LESÕES (0 a 10)', x => `${dataBR(x.data)}: ${x.texto || '-'} ${n0(x.valor1)}/10${x.obs ? ' · ' + x.obs : ''}`);
  lista('Sintoma', 'SINTOMAS', x => `${dataBR(x.data)}: ${x.texto}${x.obs ? ' · ' + x.obs : ''}`);
  const rem = {}; de('Remédio ou suplemento').forEach(x => { rem[semAcento(x.texto)] = x; });
  if (Object.keys(rem).length) { L.push('', 'REMÉDIOS E SUPLEMENTOS ANOTADOS'); Object.values(rem).forEach(x => L.push(`- ${x.texto}${x.obs ? ' · ' + x.obs : ''} (anotado em ${dataBR(x.data)})`)); }
  lista('Exame de sangue', 'EXAMES', x => `${dataBR(x.data)}: ${x.texto} ${n1(x.valor1)}${x.obs ? ' ' + x.obs : ''}`);
  lista('Anotação', 'ANOTAÇÕES', x => `${dataBR(x.data)}: ${x.obs}`);
  const refs = no(d.Refeicoes), diasC = [...new Set(refs.map(r => r.data))];
  if (diasC.length) {
    const freq = {}; refs.forEach(r => { const n = r.alimento || r.descricao; freq[n] = (freq[n] || 0) + 1; });
    L.push('', 'ALIMENTAÇÃO', `Dias anotados: ${diasC.length} · média ${n0(refs.reduce((t, r) => t + (r.kcal || 0), 0) / diasC.length)} kcal por dia${refs.some(r => r.prot) ? ` · proteína ~${n0(refs.reduce((t, r) => t + (r.prot || 0), 0) / diasC.length)} g por dia` : ''}`);
    L.push('Por refeição (média por dia anotado): ' + REFEICOES.map(r => [r, refs.filter(x => refDe(x) === r).reduce((t, x) => t + (x.kcal || 0), 0) / diasC.length]).filter(([, k]) => k > 0).map(([r, k]) => `${r} ${n0(k)}`).join(' · '));
    L.push('Mais frequentes: ' + Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n, q]) => `${n} (${q}×)`).join(', '));
    const ult = diasC.sort().slice(-3);
    ult.forEach(dd => L.push(`${dataBR(dd)}: ` + REFEICOES.map(r => { const l = refs.filter(x => x.data === dd && refDe(x) === r); return l.length ? `${r}: ${l.map(x => x.descricao).join(', ')}` : ''; }).filter(Boolean).join(' | ') + ` (total ${n0(refs.filter(x => x.data === dd).reduce((t, x) => t + (x.kcal || 0), 0))} kcal)`));
  }
  const fe = no(d.Feitos);
  if (fe.length) {
    const semanas = Math.max(dias ? dias / 7 : (new Date(hoje()) - new Date(fe.map(f => f.data).sort()[0])) / 6048e5, 1);
    const por = {}; fe.forEach(f => { const k = f.tipo === 'extra' ? String(f.treino).split(' · ')[0] : 'Aulas do app'; por[k] = (por[k] || 0) + (f.minutos || 0); });
    L.push('', 'ATIVIDADE FÍSICA', `${fe.length} sessões · ${n0(fe.reduce((t, f) => t + (f.minutos || 0), 0))} min · ~${n0(fe.reduce((t, f) => t + (f.kcal || 0), 0))} kcal · média de ${n0(fe.reduce((t, f) => t + (f.minutos || 0), 0) / semanas)} min por semana`);
    L.push('Minutos por tipo: ' + Object.entries(por).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${n0(v)}`).join(' · '));
    L.push('Últimas: ' + [...fe].sort((a, b) => a.data < b.data ? -1 : 1).slice(-8).map(f => `${dataBR(f.data).slice(0, 5)} ${f.treino} (${n0(f.minutos || 0)} min)`).join('; '));
  }
  const ag = no(d.Agua), diasA = [...new Set(ag.map(a => a.data))];
  if (diasA.length) L.push('', 'ÁGUA', `Média ${n1(ag.reduce((t, a) => t + (a.ml || 0), 0) / diasA.length / 1000)} litros por dia (${diasA.length} ${diasA.length > 1 ? 'dias anotados' : 'dia anotado'}) · meta ${n1(aguaMetaMl(m.peso) / 1000)} litros`);
  if (L.length < 4) L.push('', 'Ainda há poucos dados no período.');
  return L.join('\n');
}
function csvTudo(d) {
  const cel = v => { const s = typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return '﻿' + ABAS_PESSOAIS.filter(a => d[a].length).map(a => {
    const cols = [...new Set(d[a].flatMap(o => Object.keys(o)))].filter(c => c !== 'perfil' && c !== 'id');
    return [a.toUpperCase(), cols.join(';'), ...d[a].map(o => cols.map(c => cel(c === 'data' ? dataBR(o[c]) : o[c])).join(';'))].join('\n');
  }).join('\n\n');
}
async function baixar(nome, conteudo, tipo) {
  const blob = new Blob([conteudo], { type: tipo }), arq = new File([blob], nome, { type: tipo });
  if (navigator.canShare && navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq], title: nome }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
async function telaRelatorio(dias) {
  dias = ['30', '90', '0'].includes(dias) ? Number(dias) : 30;
  carregando();
  let d, m; try { [d, m] = await Promise.all([lerTudo(), meusDados()]); } catch (e) { return falhou(e, '/progresso'); }
  const txt = textoRelatorio(d, m, dias);
  $('#app').innerHTML = `${cabecalho('Relatório', '/progresso', 'Para levar ao médico ou nutricionista, ou para colar numa IA.')}
    <div class="segmento">${[[30, '30 dias'], [90, '90 dias'], [0, 'Tudo']].map(([v, t]) => `<a href="#/relatorio/${v}" class="${v === dias ? 'on' : ''}">${t}</a>`).join('')}</div>
    <pre class="relatorio" id="rel">${esc(txt)}</pre>
    <div class="botoes"><button id="copiar">Copiar</button><button class="sec" id="share">Compartilhar</button></div>
    <button class="sec" id="csv">Baixar todos os dados (planilha)</button><button class="sec" id="imprimir">Imprimir ou salvar em PDF</button>
    <a class="botao sec2" href="#/ia">Pedir análise para uma IA</a><p id="msg" class="nota"></p>
    <p class="nota">O relatório tem só o que você anotou. Confira antes de enviar e mande apenas para quem você quiser.</p>`;
  $('#copiar').onclick = async () => avisar($('#msg'), await copiar(txt) ? 'Copiado ✓ Cole no WhatsApp, e-mail ou na IA.' : 'Não deu para copiar. Toque e segure no texto para selecionar.', true);
  $('#share').onclick = async () => { if (!await compartilhar('Resumo de saúde', txt)) avisar($('#msg'), 'Este aparelho não tem compartilhar. Use Copiar.', false); };
  $('#csv').onclick = () => baixar(`dados-saude-${hoje()}.csv`, csvTudo(d), 'text/csv;charset=utf-8');
  $('#imprimir').onclick = () => window.print();
}

// ---------- Assistente de IA ----------
const PEDIDOS_IA = [
  ['dieta', 'Revisar minha alimentação', 'Analise minha alimentação e sugira ajustes práticos para a minha rotina: acordo cedo e saio para o trabalho, às vezes como algo rápido de manhã, almoço às 12h no trabalho ou às 14h em casa, faço lanche ou janta mais tarde e às vezes como iogurte antes de dormir. Diga se a meta de calorias e de proteína faz sentido e dê exemplos de refeições com alimentos comuns no Brasil, com quantidades em medidas caseiras.'],
  ['treino', 'Ajustar meus treinos', 'Analise meus treinos e atividades e monte um plano semanal realista para a minha meta. O app tem aulas em vídeo de pilates, yoga, calistenia, boxe e muay thai (iniciante, intermediário e avançado, de até 30 min, com aquecimento e alongamento), e posso fazer caminhada, bicicleta ergométrica, corrida e outras atividades. Considere dores ou lesões anotadas e diga como progredir semana a semana.'],
  ['dor', 'Tenho dor ou lesão', 'Tenho dor ou lesão anotada nos dados abaixo. Sugira como adaptar meus treinos para não piorar, quais movimentos evitar por enquanto, o que pode ajudar e quais sinais indicam que preciso de médico ou fisioterapeuta.'],
  ['medico', 'Preparar a consulta médica', 'Organize estes dados para eu levar a uma consulta: um resumo curto, o que mudou no período, valores fora das referências comuns e perguntas que eu deveria fazer ao médico.'],
  ['meta', 'Rever minha meta de peso', 'Avalie se minha meta de peso e a data são realistas e seguras, e sugira metas intermediárias por mês.']
];
const FIM_IA = '\n\nResponda em português, de forma prática. Você não substitui meu médico ou nutricionista: se algo precisar de avaliação presencial, diga claramente. Se sugerir uma meta de calorias por dia diferente da atual, escreva no fim uma linha exatamente assim: AJUSTE kcal=1900 (com o número que você sugerir).';
const IAS = [['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/new'], ['Gemini', 'https://gemini.google.com/app']];
async function telaIA(pedido) {
  const pd = PEDIDOS_IA.find(x => x[0] === pedido) || PEDIDOS_IA[0];
  carregando();
  let d, m; try { [d, m] = await Promise.all([lerTudo(), meusDados()]); } catch (e) { return falhou(e, '/mais'); }
  const texto = `${pd[2]}${FIM_IA}\n\nMEUS DADOS:\n${textoRelatorio(d, m, 30)}`;
  const orient = d.Saude.filter(s => s.tipo === 'Orientação da IA').sort((a, b) => a.data < b.data ? 1 : -1);
  $('#app').innerHTML = `${cabecalho('Assistente de IA', '/mais', 'Use a IA que você já tem (ChatGPT, Claude, Gemini…) para revisar dieta, treinos e saúde com os seus dados.')}
    <div class="card form"><b>1. O que você quer?</b>
      <select id="pedido">${PEDIDOS_IA.map(([k, t]) => `<option value="${k}" ${k === pd[0] ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <details><summary>Ver o texto que vai para a IA</summary><pre class="relatorio">${esc(texto)}</pre></details>
      <b>2. Envie para a sua IA</b>
      <button id="share">Compartilhar com o app da IA</button>
      <p class="nota">No Android e no iPhone, escolha ChatGPT, Gemini, Claude ou outro app na lista. Se não aparecer, copie e abra a IA:</p>
      <button class="sec" id="copiar">Copiar pergunta e dados</button>
      <div class="chips">${IAS.map(([n, u]) => `<a class="chip" href="${u}" target="_blank" rel="noopener">Abrir ${n}</a>`).join('')}</div><p id="msg" class="nota"></p></div>
    <div class="card form"><b>3. Guarde a resposta (opcional)</b>
      <textarea id="resp" rows="5" placeholder="Cole aqui a resposta da IA"></textarea>
      <button class="sec" id="guardar">Guardar resposta</button><div id="ajuste"></div><p id="msg2" class="nota"></p></div>
    ${orient.length ? `<h2>Respostas guardadas</h2>${orient.slice(0, 10).map(o => `<details class="card"><summary>${dataBR(o.data)} · ${esc(o.texto || 'Resposta da IA')}</summary><p class="resposta">${esc(o.obs)}</p>${btnApagar(o.id)}</details>`).join('')}` : ''}
    <div class="card"><b>Seus dados e a IA</b><p class="nota">O app só manda dados quando você toca em Compartilhar ou Copiar, e vai para a IA da sua conta. As sugestões da IA são orientação geral: confirme mudanças grandes com médico ou nutricionista.</p></div>`;
  $('#pedido').onchange = () => ir('/ia/' + $('#pedido').value);
  $('#share').onclick = async () => { if (!await compartilhar(pd[1], texto)) avisar($('#msg'), 'Este aparelho não tem compartilhar. Use Copiar e depois abra a IA.', false); };
  $('#copiar').onclick = async () => avisar($('#msg'), await copiar(texto) ? 'Copiado ✓ Abra a IA e cole na conversa.' : 'Não deu para copiar. Abra "Ver o texto" e copie à mão.', true);
  const mostraAjuste = r => {
    const k = (r.match(/AJUSTE\s*kcal\s*=\s*(\d{3,4})/i) || [])[1];
    if (!k || !m.perfil || !(k >= 1000 && k <= 5000)) return ($('#ajuste').innerHTML = '');
    const pisoP = m.peso ? piso(m.perfil, m.peso, m.gordura) : 0;
    $('#ajuste').innerHTML = `<p>A IA sugeriu <b class="in">${n0(k)} kcal por dia</b> (hoje o app usa ~${n0(metaKcal(m.perfil, m.peso, m.gordura))}).</p>
      ${k < pisoP ? `<p class="erro">Fica abaixo do mínimo que o app considera seguro para você (${n0(pisoP)} kcal). Confirme com um profissional antes.</p>` : ''}
      <button id="aplicar">Usar ${n0(k)} kcal como minha meta</button>`;
    $('#aplicar').onclick = () => salvando($('#aplicar'), $('#msg2'), () => { const { id, inicio, perfil, ...resto } = m.perfil; return DADOS.add('Perfis', { ...resto, kcal_meta: Number(k), data: hoje(), peso_kg: m.peso }); }, () => ir('/dieta'));
  };
  $('#resp').oninput = () => mostraAjuste($('#resp').value);
  $('#guardar').onclick = () => {
    const r = $('#resp').value.trim();
    if (!r) return avisar($('#msg2'), 'Cole a resposta primeiro.', false);
    salvando($('#guardar'), $('#msg2'), () => DADOS.add('Saude', { data: hoje(), tipo: 'Orientação da IA', texto: pd[1], obs: r.slice(0, 40000) }), () => telaIA(pd[0]));
  };
  ligarApagar('Saude', () => telaIA(pd[0]), 'Apagar esta resposta guardada?');
}

// ---------- Instalar no celular ----------
let pedidoInstalar = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; });
function telaInstalar() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  $('#app').innerHTML = `${cabecalho('Instalar no celular', '/mais')}
    ${instalado ? '<div class="card destaque"><b>Já está instalado ✓</b><small>Você está usando o app pela tela inicial.</small></div>' : ''}
    ${pedidoInstalar ? '<button id="instalar">Instalar agora</button>' : ''}
    <div class="card ${ios ? '' : 'destaque-borda'}"><b>Android (Chrome)</b><ol><li>Abra o link do app no Chrome.</li><li>Toque nos 3 pontinhos ⋮ no canto de cima.</li><li>Toque em <b class="in">Instalar app</b> ou <b class="in">Adicionar à tela inicial</b>.</li><li>Abra pelo ícone B.E.D. na tela inicial.</li></ol></div>
    <div class="card ${ios ? 'destaque-borda' : ''}"><b>iPhone (Safari)</b><ol><li>Abra o link do app no <b class="in">Safari</b> (no Chrome do iPhone não aparece a opção).</li><li>Toque no botão Compartilhar (quadrado com seta para cima).</li><li>Role e toque em <b class="in">Adicionar à Tela de Início</b> e depois em Adicionar.</li><li>Abra pelo ícone B.E.D. na tela inicial.</li></ol></div>
    <p class="nota">Instalado, o app abre em tela cheia e funciona mais rápido. Os dados continuam na planilha, então dá para usar em mais de um aparelho com a mesma chave.</p>`;
  if ($('#instalar')) $('#instalar').onclick = async () => { pedidoInstalar.prompt(); await pedidoInstalar.userChoice; pedidoInstalar = null; telaInstalar(); };
}

// ---------- Sobre os cálculos ----------
function telaSobre() {
  $('#app').innerHTML = `${cabecalho('Como o app calcula', '/mais')}
    <div class="card"><b>Calorias do dia</b><p class="nota">Gasto basal pela fórmula de Mifflin-St Jeor (ou Katch-McArdle, se houver % de gordura), vezes o fator do seu dia a dia, menos 300, 500 ou 750 kcal conforme o ritmo. Nunca abaixo de 1.500 kcal (homens), 1.200 kcal (mulheres) ou 85% do basal. Se você definir uma meta própria no perfil, vale a sua.</p></div>
    <div class="card"><b>Exercícios</b><p class="nota">kcal = MET × peso × horas, com MET do Compêndio de Atividades Físicas. Vídeos incluem pausas, então o gasto real pode ser menor.</p></div>
    <div class="card"><b>Metas</b><p class="nota">Ritmo seguro de até cerca de 1% do peso por semana. A projeção simula dia a dia o gasto, os treinos do plano e as calorias da meta, com 7.700 kcal ≈ 1 kg.</p></div>
    <div class="card"><b>Comida</b><p class="nota">${ALIMENTOS_BASE.length} alimentos com calorias e proteína da Tabela TACO (Unicamp) e rótulos comuns, com medidas caseiras convertidas em gramas.</p></div>
    <div class="card"><b>Tipos de dieta</b><p class="nota">${DIETAS.length} dietas com regras, alimentos, cuidados e fontes (NEJM, JAMA, Harvard, NHLBI e outras). A dieta muda o que e quando comer; as calorias continuam as da meta, nunca abaixo do mínimo seguro.</p></div>
    <div class="card"><b>Proteína</b><p class="nota">Meta por kg de peso, conforme o treino marcado no perfil: não treina 0,8 a 1,0 g (recomendação diária para adultos); treino leve 1,2 a 1,6 g (ACSM e associações de nutrição dos EUA e Canadá, 2016); treino pesado 1,6 a 2,0 g (Sociedade Internacional de Nutrição Esportiva, 2017). Para quem está acima do peso, a conta usa o peso de IMC 25 ou a meta.</p></div>
    <div class="card"><b>Índices</b><p class="nota">IMC (OMS), cintura (OMS/ABESO), cintura ÷ altura, cintura ÷ quadril, % de gordura pela fita (Marinha dos EUA), pressão (Diretriz Brasileira de Hipertensão 2020) e glicemia (Sociedade Brasileira de Diabetes).</p></div>
    <div class="card"><b>Seus dados</b><p class="nota">Ficam na planilha do Google de vocês. Cada chave só lê e grava as linhas da própria pessoa. No modo demonstração, ficam só neste aparelho.</p></div>
    ${AVISO}`;
}

// ---------- Mais ----------
function telaMais() {
  const p = localStorage.getItem('perfil');
  $('#app').innerHTML = `<h1>Mais</h1><p class="sub">${esc(p)}${online() ? '' : ' · demonstração, dados só neste aparelho'}</p>
    <a class="card menu" href="#/perfil"><b>👤 Meu perfil</b><small>Idade, altura, meta, ritmo e calorias</small></a>
    <a class="card menu" href="#/avatar"><b>🧍 Meu avatar</b><small>O boneco dos exercícios com o seu corpo, hoje e na meta</small></a>
    <a class="card menu" href="#/dietas"><b>🥗 Tipos de dieta</b><small>Mediterrânea, DASH, low carb, jejum intermitente e outras</small></a>
    <a class="card menu" href="#/ia"><b>🤖 Assistente de IA</b><small>Peça para sua IA revisar dieta, treinos e saúde</small></a>
    <a class="card menu" href="#/relatorio"><b>📄 Relatório para médico</b><small>Copiar, compartilhar, planilha ou PDF</small></a>
    <a class="card menu" href="#/instalar"><b>📲 Instalar no celular</b><small>Android e iPhone</small></a>
    <a class="card menu" href="#/sobre"><b>ℹ️ Como o app calcula</b><small>Fórmulas e referências</small></a>
    <button class="sec" id="atualizar">Atualizar dados</button><button class="sec perigo" id="sair">Sair</button><p id="msg" class="nota"></p>
    <p class="nota centro">Better Every Day · versão ${VERSAO}</p>`;
  $('#atualizar').onclick = async () => { $('#msg').textContent = 'Atualizando…'; DADOS.cache = {}; await DADOS.tudo(); try { await meusDados(); avisar($('#msg'), 'Dados atualizados ✓'); } catch (e) { avisar($('#msg'), 'Não atualizou: ' + e.message, false); } };
  $('#sair').onclick = () => { if (confirm(online() ? 'Sair deste aparelho? Seus dados continuam na planilha.' : 'Sair da demonstração? Os dados de teste deste aparelho serão apagados.')) sair(); };
}
