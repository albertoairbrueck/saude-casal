// Versão de teste do Better Every Day: entra direto na demonstração, com uma pessoa de exemplo.
// Tudo fica só na memória da página; nada vai para a planilha nem para o Gemini.
(function () {
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var d = function (off) { var t = new Date(); t.setDate(t.getDate() + off); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
  var cor = function (nome, p, p2, fundo, linha, borda, barra) {
    return { nome: nome, pago: true, barra: barra || p, amostra: [p, p2, fundo],
      css: 'html:root{--primaria:' + p + ';--primaria2:' + p2 + ';--fundo:' + fundo + ';--linha:' + linha + ';--borda:' + borda + '}' };
  };
  window.TESTE_CFG = {
    app: 'bed', nome: 'Better Every Day',
    semente: {
      perfil: 'Demonstração',
      demo_Perfis: [{ id: 'p1', data: d(-30), sexo: 'M', idade: 30, altura_m: 1.75, peso_kg: 92, meta_kg: 82, data_meta: d(120), atividade: 'leve', nivel: 'leve', ritmo: 'moderado', kcal_meta: '' }],
      demo_Medidas: [
        { id: 'm1', data: d(-30), peso_kg: 92, gordura_pct: 28 },
        { id: 'm2', data: d(-20), peso_kg: 91.2, gordura_pct: 27.6 },
        { id: 'm3', data: d(-10), peso_kg: 90.4, gordura_pct: 27.1 },
        { id: 'm4', data: d(-2), peso_kg: 89.8, gordura_pct: 26.8 }
      ]
    },
    recursosPagos: ['Cores exclusivas'],
    temas: {
      original: { nome: 'Marrom', amostra: ['#7b5b43', '#ebdfd1', '#f5eee6'] },
      oliva: cor('Oliva', '#56663a', '#e2e6d3', '#f3f4ea', '#dfe3cf', '#c9cfb5'),
      oceano: cor('Oceano', '#1f5f7a', '#d5e7ee', '#eef5f7', '#d6e5ea', '#bcd3dc'),
      vinho: cor('Vinho', '#7a2438', '#f0d9de', '#f8eef0', '#ecd7dc', '#dcbcc4'),
      grafite: cor('Grafite', '#3b4248', '#dfe2e5', '#f2f3f4', '#e0e3e6', '#c8cdd2')
    }
  };
})();
