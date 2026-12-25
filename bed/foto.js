// Comida pela foto: a pessoa tira (ou escolhe) uma foto do prato ou do rótulo, o Apps Script pergunta à IA do Google (Gemini)
// e o app mostra os itens com a quantidade e as calorias estimadas. Nada é salvo antes de a pessoa conferir e tocar em Lançar.
// A chave da IA fica só nas Propriedades do script (GEMINI_API_KEY), nunca aqui.

// Diminui a foto para no máximo 1024 px no lado maior (fica com ~150 KB e chega rápido ao servidor).
function reduzirFoto(arquivo, lado = 1024) {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo), img = new Image();
    img.onload = () => {
      const e = Math.min(1, lado / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('não deu para abrir essa foto')); };
    img.src = url;
  });
}

// Mensagens claras para cada problema do servidor (em vez de um erro técnico).
function erroFoto(erro) {
  const passo = 'O passo a passo está no SAUDE.md do app, na parte "Comida pela foto".';
  if (erro === 'sem_chave') return `A foto ainda não está ligada: falta colocar a chave grátis do Gemini nas Propriedades do script (GEMINI_API_KEY). ${passo} Enquanto isso, anote pela busca.`;
  if (erro === 'aba inválida' || erro === 'ação inválida') return `O Apps Script ainda é o antigo. Cole o Code.gs novo e publique uma nova versão do Web App. ${passo}`;
  if (erro === 'chave_invalida') return 'A chave do Gemini não foi aceita. Confira GEMINI_API_KEY nas Propriedades do script (sem espaços antes ou depois).';
  if (erro === 'cota') return 'A cota grátis do Gemini acabou por agora. Tente de novo daqui a pouco ou anote pela busca.';
  return 'Não deu para analisar: ' + erro;
}

// Abre a parte da foto dentro do cartão "Adicionar alimento". lista = alimentos do app; dd = dieta escolhida; depois = recarrega a tela.
function fotoComida(dia, lista, depois) {
  if (!online()) {
    $('#res').innerHTML = `<div class="escolha"><b>Estimar pela foto</b><p class="nota">Na demonstração a foto não funciona: ela precisa do servidor (a planilha com o Apps Script) e da chave do Gemini.</p><button class="sec" id="fvolta">Voltar</button></div>`;
    $('#fvolta').onclick = () => telaDieta(dia);
    return;
  }
  let foto = '';
  $('#res').innerHTML = `<div class="escolha" id="fotobox"><b>Estimar pela foto</b>
    <small>Foto do prato de cima, com o prato inteiro, ou foto da tabela nutricional da embalagem.</small>
    <label>Quer ajudar a IA? (opcional)<input id="fdica" placeholder="ex.: arroz integral, frango grelhado, prato raso" maxlength="300"></label>
    <button id="fbtn" style="margin-top:10px">Tirar ou escolher foto</button>
    <input id="farq" type="file" accept="image/*" hidden>
    <div id="fprev"></div><div id="fres"></div>
    <button class="sec" id="fcanc">Cancelar</button>
    <p class="nota">A foto vai para a IA do Google (Gemini, cota grátis), que pode usar o que recebe para melhorar os produtos dela. Não fotografe documentos nem pessoas.</p></div>`;
  $('#fcanc').onclick = () => telaDieta(dia);
  $('#fbtn').onclick = () => $('#farq').click();
  $('#farq').onchange = async () => {
    const arq = $('#farq').files[0]; if (!arq) return;
    try { foto = await reduzirFoto(arq); } catch (e) { return ($('#fres').innerHTML = `<p class="erro">${esc(e.message)}</p>`); }
    $('#fprev').innerHTML = `<img src="${foto}" alt="Foto da comida" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px;margin-top:10px;background:var(--fundo)">`;
    analisar();
  };
  const analisar = async () => {
    $('#fres').innerHTML = '<div class="carregando"><i></i><p class="nota">Analisando a foto… pode levar uns 20 segundos.</p></div>';
    let r;
    try {
      r = await API.call('foto', { imagem: foto.split(',')[1], mime: 'image/jpeg', nomes: lista.map(a => a.nome), dica: $('#fdica').value.trim() });
    } catch (e) { r = { erro: 'sem conexão com o servidor (' + (e.message || e) + ')' }; }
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
      ${r.obs ? `<p class="nota">${esc(r.obs)}</p>` : ''}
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
