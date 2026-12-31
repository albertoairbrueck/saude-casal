// Tela "Meu avatar": o boneco com o corpo da pessoa, as escolhas de aparência e a comparação de hoje com a meta.
// As escolhas ficam só neste aparelho (localStorage). Altura, peso e gordura vêm do perfil e da última pesagem.
let avatarVivo = [];
function pararAvatares() { avatarVivo.forEach(a => { try { a.parar(); } catch {} }); avatarVivo = []; }

async function telaAvatar() {
  pararAvatares();
  carregando();
  try { await meusDados(); } catch {}
  const A = window.AvatarBED;
  const p = A ? A.prefs() : {}, hoje = A ? A.corpo('hoje') : null, meta = A ? A.corpo('meta') : null;
  const c = (typeof ESTADO !== 'undefined' && ESTADO.corpo) || {};
  const ok = A && A.suportado();
  const sw = (campo, cores) => `<div class="chips cores" role="radiogroup">${cores.map(cor => `<button class="cor ${p[campo] === cor ? 'on' : ''}" data-campo="${campo}" data-valor="${cor}" style="--c:${cor}" role="radio" aria-checked="${p[campo] === cor}" aria-label="${cor}"></button>`).join('')}</div>`;
  const ch = (campo, ops) => `<div class="chips">${ops.map(([v, t]) => `<button class="chip ${String(p[campo]) === String(v) ? 'on' : ''}" data-campo="${campo}" data-valor="${v}">${t}</button>`).join('')}</div>`;
  const dados = hoje && hoje.temDados
    ? `Feito com ${Number(c.altura).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m, ${n1(c.peso)} kg${c.gordura ? ` e ${n1(c.gordura)}% de gordura` : ''}. A cada pesagem nova ele muda sozinho.`
    : 'Preencha altura e peso no <a href="#/perfil">perfil</a> para o avatar ficar com o seu corpo.';
  const temMeta = c.meta > 0 && c.peso > 0 && Math.abs(c.peso - c.meta) >= 0.5;
  $('#app').innerHTML = `${cabecalho('Meu avatar', '/mais', 'O boneco dos exercícios com o seu corpo.')}
    ${ok ? `<div class="video anim avatar-tela"><canvas id="cvA" aria-label="Seu avatar"></canvas></div><p class="nota centro">Arraste para girar.</p>` : '<div class="card"><b>Este aparelho não desenha o avatar</b><p class="nota">Os exercícios continuam com os vídeos prontos.</p></div>'}
    <div class="card"><small>${dados}</small></div>
    ${temMeta && ok ? `<h2>Hoje e na meta</h2><div class="video anim avatar-tela"><canvas id="cvM" aria-label="Avatar hoje e na meta"></canvas></div>
      <div class="dois-rot"><span>Hoje · ${n1(c.peso)} kg</span><span>Meta · ${n1(c.meta)} kg</span></div>
      <p class="nota">A figura da meta é uma estimativa: mesma massa magra de hoje, com menos gordura.</p>` : ''}
    <h2>Corpo</h2>${ch('sexo', [['M', 'Masculino'], ['F', 'Feminino']])}
    <h2>Pele</h2>${sw('pele', A ? A.OPC.pele : [])}
    <h2>Cabelo</h2>${ch('cabelo', A ? A.OPC.cabelo : [])}${sw('corCabelo', A ? A.OPC.corCabelo : [])}
    <h2>Barba</h2>${ch('barba', [[false, 'Sem barba'], [true, 'Com barba']])}
    <h2>Camiseta</h2>${sw('camiseta', A ? A.OPC.camiseta : [])}
    <h2>Calça</h2>${sw('calca', A ? A.OPC.calca : [])}
    <h2>Nos exercícios</h2>${ch('modo', [['avatar', 'Meu avatar'], ['video', 'Vídeos prontos']])}
    <p class="nota">Os vídeos prontos gastam menos bateria, mas mostram o boneco padrão.</p>`;
  if (!A) return;
  document.querySelectorAll('[data-campo]').forEach(b => b.onclick = () => {
    let v = b.dataset.valor; if (v === 'true' || v === 'false') v = v === 'true';
    const mud = { [b.dataset.campo]: v };
    if (b.dataset.campo === 'sexo') mud.cabelo = v === 'M' ? 'curto' : 'rabo';
    A.salvar(mud);
    const y = window.scrollY; telaAvatar().then(() => window.scrollTo(0, y));
  });
  if (!ok) return;
  try {
    avatarVivo.push(A.montar($('#cvA'), { figuras: [{ corpo: hoje }], girar: true }));
    if ($('#cvM')) avatarVivo.push(A.montar($('#cvM'), { figuras: [{ corpo: hoje }, { corpo: meta }], yaw: 22 }));
  } catch (e) { console.warn('avatar', e); }
}
