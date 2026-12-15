const $ = s => document.querySelector(s);

function telaChave(msg = '') {
  $('#app').innerHTML = `<h1>Better Every Day</h1>
    <div class="card"><p>Digite sua chave pessoal:</p>
    <input id="k" type="password" autocomplete="off"><button id="ok">Entrar</button><p>${msg}</p></div>`;
  $('#ok').onclick = async () => {
    localStorage.setItem('chave', $('#k').value.trim());
    try {
      const r = await API.call('quem');
      if (!r.perfil) throw 0;
      localStorage.setItem('perfil', r.perfil);
      render();
    } catch { localStorage.clear(); telaChave('Chave inválida ou sem conexão.'); }
  };
}

function telaInicio(p) {
  $('#app').innerHTML = `<h1>Olá, ${p}!</h1>
    <div class="card">Dieta · Exercícios · Medidas — em breve.</div>
    <button class="sec" id="sair">Sair</button>`;
  $('#sair').onclick = () => { localStorage.clear(); render(); };
}

function render() {
  const p = localStorage.getItem('perfil');
  p ? telaInicio(p) : telaChave();
}

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
