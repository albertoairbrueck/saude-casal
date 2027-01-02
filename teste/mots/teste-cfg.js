// Versão de teste do Mots & Words: o progresso e as revisões ficam só na memória da página.
(function () {
  var cor = function (nome, papel, velin, linho, linho2, noz, nozEsc, cacau, barra) {
    return { nome: nome, pago: true, barra: barra || papel, amostra: [noz, cacau, papel],
      css: 'html:root{--papel:' + papel + ';--velin:' + velin + ';--linho:' + linho + ';--linho2:' + linho2 + ';--noz:' + noz + ';--noz-esc:' + nozEsc + ';--cacau:' + cacau + ';--fr:' + noz + '}' +
        '#topo{background:color-mix(in srgb,' + papel + ' 94%,transparent)!important}' };
  };
  window.TESTE_CFG = {
    app: 'mots', nome: 'Mots & Words',
    recursosPagos: ['Cores exclusivas'],
    temas: {
      original: { nome: 'Papel', amostra: ['#9A6B47', '#5A3E2B', '#F3EBDD'] },
      lavande: cor('Lavande', '#EEEAF3', '#F8F6FB', '#DCD3E6', '#CBBEDB', '#7A62A0', '#5E4884', '#463366'),
      paris: cor('Bleu de Paris', '#E9EEF4', '#F6F8FB', '#D2DCE8', '#BCCADB', '#3F6590', '#2E4E73', '#243B57'),
      olive: cor('Olive', '#EEF0E4', '#F8F9F2', '#DADFC8', '#C7CEAE', '#6B7A3F', '#53602F', '#3F4924'),
      rose: cor('Rose poudré', '#F6ECEC', '#FCF7F7', '#EBD6D6', '#DFC0C0', '#A35D6A', '#864553', '#64313C')
    }
  };
})();
