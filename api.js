// Único ponto de contato com o backend (hoje: Apps Script). Trocar aqui para migrar.
const API = {
  url: '', // preenchido na etapa 2 com a URL do Web App
  async call(acao, dados = {}) {
    const chave = localStorage.getItem('chave');
    const r = await fetch(API.url, { method: 'POST', body: JSON.stringify({ chave, acao, ...dados }) }); // corpo text/plain evita preflight CORS
    return r.json();
  }
};
