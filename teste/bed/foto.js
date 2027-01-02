// Comida pela foto: a pessoa tira (ou escolhe) uma foto do prato ou do rótulo, o Apps Script pergunta à IA do Google (Gemini)
// e o app mostra os itens com a quantidade e as calorias estimadas. Nada é salvo antes de a pessoa conferir e tocar em Lançar.
// Dois jeitos de ligar a IA: (1) a pessoa cola a chave grátis do Gemini no próprio app e ela fica só neste aparelho
// (localStorage 'gemini_chave'; nunca vai para a planilha nem para o código); o app chama o Gemini direto.
// (2) Sem chave no aparelho, o app pede ao Apps Script, se lá houver GEMINI_API_KEY nas Propriedades do script.

// Diminui a foto para no máximo 896 px no lado maior (fica com ~80 KB e chega rápido).
function reduzirFoto(arquivo, lado = 896) {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo), img = new Image();
    img.onload = () => {
      const e = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('não deu para abrir essa foto')); };
    img.src = url;
  });
}

// O mais rápido primeiro (flash-lite responde em poucos segundos); os outros só se ele estiver cheio ou fora do ar.
const MODELOS_IA = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.1-flash-lite'];
const chaveIA = () => localStorage.getItem('gemini_chave') || '';
const chaveMascarada = c => c.length > 8 ? c.slice(0, 4) + '••••' + c.slice(-4) : '••••';
const urlIA = m => 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent';

function promptFoto(nomes, dica, peso) {
  return [
    'Você ajuda a anotar refeições num app brasileiro de contagem de calorias. Analise a foto.',
    'Se for um prato, lanche ou bebida: liste cada alimento separado, com o peso (ou volume em ml) estimado pelo tamanho na foto, e as calorias e a proteína dessa quantidade. Use valores da Tabela TACO quando houver.',
    'Se for o rótulo ou a tabela nutricional de uma embalagem: leia a tabela e devolva um item com o nome do produto (se aparecer), a porção do rótulo em gramas ou ml, e as calorias e proteína dessa porção, exatamente como no rótulo.',
    'Para cada item, se ele for o mesmo alimento (mesmo preparo) de um nome da lista abaixo, copie esse nome exatamente no campo "base". Se não houver um igual, deixe "base" vazio.',
    'Responda só com JSON neste formato: {"tipo":"prato" ou "rotulo","itens":[{"nome":"nome em português","base":"","gramas":0,"ml":false,"kcal":0,"prot":0,"confianca":"alta" ou "media" ou "baixa"}],"obs":"uma frase curta, se precisar"}.',
    'Use "ml": true quando a quantidade for volume (bebidas). Se não houver comida na foto, devolva "itens": [] e explique em "obs".',
    peso > 0 ? `A pessoa pesou na balança: ${peso} g. Esse peso é medido e vale mais que a estimativa pela foto: use-o como o peso total do que aparece (se houver vários itens, divida esse total entre eles). Se ele incluir partes que não se come (casca, coroa, caroço, osso, embalagem), desconte essas partes, use só a parte comestível e diga em "obs" quanto descontou.` : '',
    dica ? 'O que a pessoa disse sobre a foto: ' + dica : '',
    'Lista de alimentos do app: ' + nomes.join(' | ')
  ].filter(Boolean).join('\n');
}
// Mesma limpeza que o Code.gs faz: números dentro de limites e "base" só se existir na lista.
function lerRespostaIA(texto, nomes) {
  const o = JSON.parse(String(texto).replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
  const itens = (Array.isArray(o.itens) ? o.itens : []).slice(0, 20).map(i => ({
    nome: String(i.nome || '').slice(0, 90), base: nomes.includes(i.base) ? i.base : '',
    gramas: Math.max(0, Math.min(5000, Number(i.gramas) || 0)), ml: i.ml === true,
    kcal: Math.max(0, Math.min(5000, Number(i.kcal) || 0)), prot: Math.max(0, Math.min(300, Number(i.prot) || 0)),
    confianca: ['alta', 'media', 'baixa'].includes(i.confianca) ? i.confianca : 'media'
  })).filter(i => i.nome);
  return { ok: true, tipo: o.tipo === 'rotulo' ? 'rotulo' : 'prato', itens, obs: String(o.obs || '').slice(0, 300) };
}
// Chama o Gemini direto do navegador com a chave guardada neste aparelho. partes = [{ inlineData }, { text }] ou só texto.
// Se um modelo estiver cheio (503) ou sem cota (429), espera um pouco, tenta de novo uma vez e passa para o próximo modelo.
const esperar = ms => new Promise(r => setTimeout(r, ms));
async function chamarIA(chave, partes, json = true) {
  let ultimo = 'ocupado';
  const inicio = Date.now(), LIMITE = 60000; // não fica tentando por mais de 1 minuto
  for (const m of MODELOS_IA) {
    for (let tentativa = 0; tentativa < 2; tentativa++) {
      if (Date.now() - inicio > LIMITE) return { erro: ultimo === 'cota' ? 'cota' : 'demorou' };
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 35000);
      let r, txt;
      try {
        r = await fetch(urlIA(m), { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
          body: JSON.stringify({ contents: [{ parts: partes }], generationConfig: json ? { responseMimeType: 'application/json', temperature: 0.2 } : {} }) });
        txt = await r.text();
      } catch (e) {
        clearTimeout(t);
        if (e.name === 'AbortError') { ultimo = 'demorou'; break; } // esse modelo travou: tenta o próximo
        throw e;
      }
      clearTimeout(t);
      if (r.status === 404) break; // modelo não existe mais: próximo
      if ((r.status === 400 && /API_KEY_INVALID|API key not valid/i.test(txt)) || r.status === 401 || r.status === 403) return { erro: 'chave_invalida' };
      if (r.status === 429 || r.status >= 500) { ultimo = r.status === 429 ? 'cota' : 'ocupado'; if (tentativa === 0) await esperar(1500); continue; }
      if (!r.ok) return { erro: 'falha', codigo: r.status };
      const resp = JSON.parse(txt);
      return { ok: true, texto: ((((resp.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join(''), modelo: m };
    }
  }
  return { erro: ultimo };
}
async function estimarNoAparelho(chave, imagem, nomes, dica, peso) {
  const r = await chamarIA(chave, [{ inlineData: { mimeType: 'image/jpeg', data: imagem } }, { text: promptFoto(nomes, dica, peso) }]);
  if (!r.ok) return r;
  try { return lerRespostaIA(r.texto, nomes); } catch { return { erro: 'a IA não devolveu uma lista que o app entenda. Tente outra foto.' }; }
}

// Mensagens claras para cada problema do servidor (em vez de um erro técnico).
function erroFoto(erro) {
  if (erro === 'sem_chave' || erro === 'aba inválida' || erro === 'ação inválida') return 'A foto ainda não está ligada: cole a chave grátis do Gemini aqui em cima, em "Chave do Gemini". Enquanto isso, anote pela busca.';
  if (erro === 'chave_invalida') return chaveIA() ? 'A chave do Gemini não foi aceita. Toque em Trocar e cole de novo, sem espaços.' : 'A chave do Gemini no Apps Script não foi aceita.';
  if (erro === 'cota') return 'A cota grátis do Gemini acabou por agora. Tente de novo mais tarde ou anote pela busca.';
  if (erro === 'ocupado') return 'Os servidores do Google estão cheios agora. Espere um minuto e toque em Tentar de novo.';
  if (erro === 'demorou') return 'A IA do Google está demorando demais agora. Tente de novo daqui a pouco ou anote pela busca.';
  if (erro === 'falha') return 'A IA não respondeu direito agora. Tente de novo daqui a pouco.';
  if (/^sem conexão/.test(erro)) return 'Sem internet agora. Confira a conexão e tente de novo.';
  return 'Não deu para analisar: ' + erro;
}

// Abre a parte da foto dentro do cartão "Adicionar alimento". lista = alimentos do app; dd = dieta escolhida; depois = recarrega a tela.
function fotoComida(dia, lista, depois) {
  let foto = '';
  $('#res').innerHTML = `<div class="escolha" id="fotobox"><b>Estimar pela foto</b>
    <div id="fchave"></div>
    <small>Foto do prato de cima, com o prato inteiro, ou foto da tabela nutricional da embalagem.</small>
    <div class="duas"><label>Peso na balança (g)<small>opcional, vale mais que a foto</small><input id="fpeso" inputmode="decimal" placeholder="ex.: 350"></label>
    <label>O que é? (opcional)<small>ajuda a IA a acertar</small><input id="fdica" placeholder="ex.: arroz integral" maxlength="300"></label></div>
    <div class="botoes" style="margin-top:10px"><button id="fcam">Tirar foto</button><button class="sec" id="fgal">Escolher da galeria</button></div>
    <input id="farqcam" type="file" accept="image/*" capture="environment" hidden><input id="farq" type="file" accept="image/*" hidden>
    <div id="fprev"></div><div id="fres"></div>
    <button class="sec" id="fcanc">Cancelar</button>
    <p class="nota">A foto vai para a IA do Google (Gemini, cota grátis), que pode usar o que recebe para melhorar os produtos dela. Não fotografe documentos nem pessoas.</p></div>`;
  // Chave do Gemini: fica só neste aparelho. Depois de salva, aparece mascarada, com Trocar e Apagar.
  const mostrarChave = (editar = false) => {
    const c = chaveIA();
    if (c && !editar) {
      $('#fchave').innerHTML = `<div class="card" style="margin:8px 0;padding:10px 12px"><small class="bl">Chave do Gemini neste aparelho: <b>${esc(chaveMascarada(c))}</b></small>
        <div class="botoes" style="margin-top:6px"><button class="sec mini" id="ftroca">Trocar</button><button class="sec mini" id="fapaga">Apagar</button></div></div>`;
      $('#ftroca').onclick = () => mostrarChave(true);
      $('#fapaga').onclick = () => { if (confirm('Apagar a chave do Gemini deste aparelho?')) { localStorage.removeItem('gemini_chave'); mostrarChave(); } };
      return;
    }
    $('#fchave').innerHTML = `<div class="card" style="margin:8px 0;padding:10px 12px"><b style="font-size:16px">Chave do Gemini</b>
      <small class="bl">Crie grátis em aistudio.google.com/apikey (Create API key), copie e cole aqui. Ela fica guardada só neste aparelho, fora da planilha e do código do app.</small>
      <input id="fkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="cole a chave aqui">
      <div class="botoes">${c ? '<button class="sec" id="fkcanc">Cancelar</button>' : ''}<button id="fksalva">Salvar chave</button></div><p id="fkmsg" class="nota"></p></div>`;
    if (c) $('#fkcanc').onclick = () => mostrarChave();
    $('#fksalva').onclick = async () => {
      const k = $('#fkey').value.replace(/\s+/g, '');
      if (k.length < 20) { $('#fkmsg').className = 'erro'; return ($('#fkmsg').textContent = 'Cole a chave inteira.'); }
      $('#fksalva').disabled = true; $('#fkmsg').className = 'nota'; $('#fkmsg').textContent = 'Conferindo a chave com o Google…';
      let r; try { r = await chamarIA(k, [{ text: 'Responda só: ok' }], false); } catch (e) { r = { erro: 'sem conexão' }; }
      // Só uma chave recusada pelo Google impede salvar. Servidor cheio, cota ou falha passageira não dizem nada da chave.
      if (r.erro !== 'chave_invalida' && r.erro !== 'sem conexão') {
        localStorage.setItem('gemini_chave', k); mostrarChave();
        if (!r.ok) $('#fchave').insertAdjacentHTML('beforeend', '<p class="nota">Chave salva. O Google está cheio agora e não deu para testar; se a foto der erro, espere um minuto e tente de novo.</p>');
        return;
      }
      $('#fksalva').disabled = false; $('#fkmsg').className = 'erro';
      $('#fkmsg').textContent = r.erro === 'chave_invalida' ? 'O Google não aceitou essa chave. Confira se copiou inteira, sem espaços.' : 'Sem internet agora. Confira a conexão e tente de novo.';
    };
  };
  mostrarChave();
  $('#fcanc').onclick = () => telaDieta(dia);
  $('#fcam').onclick = () => $('#farqcam').click();
  $('#fgal').onclick = () => $('#farq').click();
  $('#farqcam').onchange = $('#farq').onchange = async e => {
    const arq = e.target.files[0]; e.target.value = ''; if (!arq) return;
    try { foto = await reduzirFoto(arq); } catch (e) { return ($('#fres').innerHTML = `<p class="erro">${esc(e.message)}</p>`); }
    $('#fprev').innerHTML = `<img src="${foto}" alt="Foto da comida" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px;margin-top:10px;background:var(--fundo)">`;
    analisar();
  };
  const analisar = async () => {
    const t0 = Date.now();
    $('#fres').innerHTML = '<div class="carregando"><i></i><p class="nota" id="ftempo">Analisando a foto… 0 s</p></div>';
    const relogio = setInterval(() => { const el = document.getElementById('ftempo'); if (!el) return clearInterval(relogio); const seg = Math.round((Date.now() - t0) / 1000);
      el.textContent = `Analisando a foto… ${seg} s` + (seg >= 15 ? ' (o Google está mais lento agora, aguarde)' : ''); }, 1000);
    let r;
    const imagem = foto.split(',')[1], nomes = lista.map(a => a.nome), dica = $('#fdica').value.trim();
    const peso = num($('#fpeso').value) > 0 && num($('#fpeso').value) <= 10000 ? Math.round(num($('#fpeso').value)) : 0;
    try {
      if (chaveIA()) r = await estimarNoAparelho(chaveIA(), imagem, nomes, dica, peso);
      else if (online()) r = await API.call('foto', { imagem, mime: 'image/jpeg', nomes, dica: (peso ? `Peso na balança: ${peso} g (vale mais que a estimativa pela foto; desconte partes que não se come). ` : '') + dica });
      else r = { erro: 'sem_chave' };
    } catch (e) { r = { erro: 'sem conexão' }; }
    clearInterval(relogio);
    if (r && r.ok && !r.erro) r.segundos = Math.round((Date.now() - t0) / 1000);
    if (!r || r.erro || !r.ok) return mostrarErro(erroFoto((r && r.erro) || 'resposta vazia'));
    resultado(r);
  };
  const mostrarErro = txt => {
    $('#fres').innerHTML = `<p class="erro">${esc(txt)}</p>${foto ? '<button class="sec" id="fnovo">Tentar de novo</button>' : ''}`;
    if (foto) $('#fnovo').onclick = analisar;
  };

  // Monta cada item: se a IA achou o alimento na lista do app, usa as calorias do app; se não, usa a estimativa dela.
  const montar = (it, rotulo) => {
    const a = lista.find(x => x.nome === it.base) || lista.find(x => semAcento(x.nome) === semAcento(it.nome));
    if (a && a.meu) return { it, a, u: 0, q: 1, doApp: true };
    if (a) { const u = a.unidades.findIndex(x => x.gramas); return { it, a, u, q: it.gramas > 0 ? Math.round(it.gramas) : 100, doApp: true }; }
    const base = it.ml ? 'ml' : 'g';
    const est = it.gramas > 0
      ? { grupo: 'Foto', nome: it.nome, k100: it.kcal / it.gramas * 100, p100: it.prot / it.gramas * 100, base, outros: '', unidades: [{ nome: base === 'ml' ? 'mililitros (ml)' : 'gramas (g)', g: 1, gramas: true }] }
      : { grupo: 'Foto', nome: it.nome, k100: it.kcal, p100: it.prot, base: 'porção', outros: '', unidades: [{ nome: '1 porção', g: 100 }] };
    return { it, a: est, u: 0, q: it.gramas > 0 ? Math.round(it.gramas) : 1, doApp: false, guardar: rotulo };
  };

  const resultado = r => {
    const rotulo = r.tipo === 'rotulo';
    const itens = r.itens.map(it => montar(it, rotulo));
    if (!itens.length) return mostrarErro(r.obs || 'A IA não encontrou comida nessa foto. Tente outra, de cima e com boa luz.');
    const unTxt = x => x.a.unidades[x.u].gramas ? (x.a.base === 'ml' ? 'ml' : 'g') : x.a.unidades[x.u].nome;
    $('#fres').innerHTML = `<p class="rotulo-p">${rotulo ? 'Rótulo lido' : 'O que a IA viu'}</p>
      ${itens.map((x, i) => `<div class="card" style="margin:6px 0;padding:10px 12px">
        <label class="check"><input type="checkbox" data-fi="${i}" checked><span><b style="font-size:16px">${esc(x.a.nome)}</b>
          <small class="bl">${x.doApp ? 'calorias da lista do app' : 'estimativa da IA (não está na lista do app)'}${x.it.confianca === 'baixa' ? ' · a IA ficou em dúvida, confira' : ''}</small></span></label>
        <div class="duas"><label>Quantidade (${esc(unTxt(x))})<input data-fq="${i}" inputmode="decimal" value="${qtdTxt(x.q)}"></label><p class="total" data-ft="${i}" style="align-self:end"></p></div>
        ${x.guardar ? `<label class="check"><input type="checkbox" data-fg="${i}" checked> Guardar também em Meus alimentos</label>` : ''}</div>`).join('')}
      ${r.obs ? `<p class="nota">${esc(r.obs)}</p>` : ''}${r.segundos ? `<p class="nota">Analisado em ${r.segundos} s.</p>` : ''}
      <label>Refeição<select id="fref">${REFEICOES.map((x, i) => `<option ${i === (dia === hoje() ? refeicaoAgora() : 2) ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <p class="total" id="ftot"></p>
      <p class="nota">Quantidades estimadas pela foto. Corrija o que estiver diferente antes de lançar; o que não estiver marcado não entra.</p>
      <div class="botoes"><button class="sec" id="fde-novo">Analisar de novo</button><button id="flanca">Lançar</button></div><p id="fmsg" class="nota"></p>`;
    const qtd = i => num(document.querySelector(`[data-fq="${i}"]`).value);
    const marcado = i => document.querySelector(`[data-fi="${i}"]`).checked;
    const atualiza = () => {
      let k = 0, p = 0, n = 0;
      itens.forEach((x, i) => {
        const q = qtd(i), un = x.a.unidades[x.u], ki = q > 0 ? kcalDe(x.a, un, q) : 0, pi = q > 0 ? protDe(x.a, un, q) : 0;
        document.querySelector(`[data-ft="${i}"]`).innerHTML = q > 0 ? `${n0(ki)} kcal${pi ? ` · ${n1(pi)} g prot.` : ''}` : '<small>confira</small>';
        if (marcado(i) && q > 0) { k += ki; p += pi; n++; }
      });
      $('#ftot').innerHTML = n ? `Total: <b>${n0(k)}</b> kcal · ${n1(p)} g de proteína` : 'Marque pelo menos um item';
      $('#flanca').textContent = n ? `Lançar ${n} ${n === 1 ? 'item' : 'itens'}` : 'Lançar';
    };
    document.querySelectorAll('[data-fq],[data-fi]').forEach(e => { e.oninput = atualiza; e.onchange = atualiza; });
    $('#fde-novo').onclick = analisar;
    $('#flanca').onclick = () => {
      const esc0 = itens.map((x, i) => ({ x, i })).filter(({ i }) => marcado(i));
      if (!esc0.length) { $('#fmsg').className = 'erro'; return ($('#fmsg').textContent = 'Marque pelo menos um item.'); }
      const ruim = esc0.find(({ x, i }) => !(qtd(i) > 0 && qtd(i) <= (x.a.unidades[x.u].gramas ? 5000 : 50)));
      if (ruim) { $('#fmsg').className = 'erro'; return ($('#fmsg').textContent = `Confira a quantidade de ${ruim.x.a.nome}.`); }
      const ref = $('#fref').value;
      salvando($('#flanca'), $('#fmsg'), async () => {
        const novos = [];
        for (const { x, i } of esc0) {
          const q = qtd(i), guarda = x.guardar && document.querySelector(`[data-fg="${i}"]`)?.checked;
          if (guarda && x.it.gramas > 0) {
            // Rótulo: guarda o produto com a porção do rótulo e lança a quantidade em porções.
            const salvo = await DADOS.add('Alimentos', { nome: x.it.nome, porcao: `1 porção (${n0(x.it.gramas)} ${x.it.ml ? 'ml' : 'g'})`, kcal: Math.round(x.it.kcal), prot: Math.round(x.it.prot * 10) / 10 });
            const a = alimentoMeu(salvo);
            novos.push(itemRefeicao(a, a.unidades[0], Math.round(q / x.it.gramas * 100) / 100, dia, ref));
          } else {
            const item = itemRefeicao(x.a, x.a.unidades[x.u], q, dia, ref);
            if (!x.doApp) item.descricao += ' · estimativa pela foto';
            novos.push(item);
          }
        }
        await DADOS.addVarios('Refeicoes', novos);
      }, depois);
    };
    atualiza();
  };
}
