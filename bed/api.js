// Único ponto de contato com o backend (hoje: Apps Script). Trocar aqui para migrar.
const API = {
  url: '' || localStorage.getItem('servidor') || '', // cole entre as aspas a URL do Web App (ou digite na tela de entrada)
  async call(acao, dados = {}) {
    const chave = localStorage.getItem('chave');
    const r = await fetch(API.url, { method: 'POST', body: JSON.stringify({ chave, acao, ...dados }) }); // corpo text/plain evita preflight CORS
    return r.json();
  }
};
