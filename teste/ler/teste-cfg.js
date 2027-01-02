// Versão de teste do Ler e Escrever: o progresso fica só na memória da página.
(function () {
  var cor = function (nome, fundo, azul, verde, verde2, linha, barra) {
    return { nome: nome, pago: true, barra: barra || azul, amostra: [azul, verde, fundo],
      css: 'html:root{--fundo:' + fundo + ';--azul:' + azul + ';--verde:' + verde + ';--verde2:' + verde2 + ';--linha:' + linha + '}' };
  };
  window.TESTE_CFG = {
    app: 'ler', nome: 'Ler e Escrever',
    recursosPagos: ['Cores exclusivas'],
    temas: {
      original: { nome: 'Creme', amostra: ['#1e5aa8', '#2b8a3e', '#fff8ec'] },
      ceu: cor('Céu', '#eef6ff', '#1d4f91', '#1f7a6d', '#18645a', '#c9d9ec'),
      menta: cor('Menta', '#effaf4', '#20606b', '#2f8f4e', '#25733e', '#c8e3d3'),
      lavanda: cor('Lavanda', '#f6f1ff', '#5a3fa0', '#2b8a3e', '#237032', '#ddd1ef'),
      pessego: cor('Pêssego', '#fff2ea', '#a8461e', '#3b7d2f', '#2f6626', '#efd2c2')
    }
  };
})();
