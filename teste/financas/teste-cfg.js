// Versão de teste do Finanças do Casal: servidor de exemplo só na memória.
// Nada vai para a planilha; ao recarregar, tudo volta a este exemplo.
(function () {
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var d = function (off) { var t = new Date(); t.setDate(t.getDate() + off); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
  var diaMes = function (mOff, dia) { var t = new Date(); t.setDate(1); t.setMonth(t.getMonth() + mOff); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(dia); };
  var id = 0, nid = function (p) { return p + (++id); };
  var L = function (tipo, desc, valor, cat, met, dl, dp) { return { ID: nid('l'), Tipo: tipo, Descricao: desc, Valor: valor, Categoria: cat, Metodo: met, DataLancamento: dl, DataPagamento: dp || dl, ParcelaAtual: '', ParcelaTotal: '', CriadoPor: 'Alberto', Liquidado: '', PrevisaoID: '', Fixo: '' }; };
  var DB = {
    Cartoes: [
      { ID: 'c-1', Nome: 'CARTÃO AZUL', Final: '1234', Fechamento: 3, Vencimento: 10, Limite: 3000 },
      { ID: 'c-2', Nome: 'CARTÃO ROXO', Final: '5678', Fechamento: 25, Vencimento: 5, Limite: 2000 }
    ],
    Caixinhas: [
      { ID: 'saldo', Nome: 'Saldo', Instituicao: '', PercentCDI: 100, Saldo: 2400, Rendimento: 0, Teto: '', DataLimite: '' },
      { ID: 'x-1', Nome: 'Viagem', Instituicao: 'Banco de exemplo', PercentCDI: 100, Saldo: 1500, Rendimento: 12.4, Teto: '', DataLimite: '' }
    ],
    Aportes: [{ ID: 'a-1', Data: d(-20), CaixinhaID: 'x-1', Tipo: 'Aporte', Valor: 1500, CriadoPor: 'Alberto', Destino: '', Vinculo: '' }],
    Lancamentos: [
      L('Receita', 'Salário', 3500, 'SALÁRIO MT', '', diaMes(0, 5)),
      L('Despesa', 'Aluguel', 1200, 'CONTAS', 'PIX', diaMes(0, 8)),
      L('Despesa', 'Mercado do mês', 480.5, 'MERCADO', 'CARTÃO AZUL', d(-6), diaMes(1, 10)),
      L('Despesa', 'Pizza', 72.9, 'DELIVERY', 'CARTÃO ROXO', d(-2), diaMes(1, 5)),
      L('Despesa', 'Cinema', 64, 'ENCONTRO', 'CARTÃO AZUL', d(-1), diaMes(1, 10)),
      L('Despesa', 'Conta de luz', 180.3, 'CONTAS', 'DÉBITO', d(4))
    ],
    Previsoes: [
      { ID: 'p-1', Tipo: 'Receita', Descricao: 'Salário', Valor: 3500, Categoria: 'SALÁRIO MT', Metodo: '', DataPrevista: diaMes(1, 5), Status: 'Pendente', LancamentoID: '' },
      { ID: 'p-2', Tipo: 'Despesa', Descricao: 'Internet', Valor: 110, Categoria: 'CONTAS', Metodo: 'DÉBITO', DataPrevista: d(10), Status: 'Pendente', LancamentoID: '' }
    ],
    config: { emails: '' }
  };
  var hoje = d(0);
  function saldo() { return DB.Caixinhas.filter(function (c) { return c.ID === 'saldo'; })[0]; }
  // Como o servidor: quando a data de pagamento chega, o valor entra ou sai do Saldo.
  function liquidar() {
    var s = saldo(); if (!s) return;
    DB.Lancamentos.forEach(function (l) {
      var cartao = l.Tipo === 'Despesa' && l.Metodo && l.Metodo !== 'DÉBITO' && l.Metodo !== 'PIX';
      var vence = l.DataPagamento || l.DataLancamento;
      var chegou = cartao ? vence < hoje : vence <= hoje;
      var pago = l.Liquidado !== '' && l.Liquidado != null;
      if (chegou && !pago) { l.Liquidado = vence; s.Saldo = Math.round((Number(s.Saldo) + (l.Tipo === 'Receita' ? 1 : -1) * Number(l.Valor)) * 100) / 100; }
    });
  }
  function desfazer(l) {
    var s = saldo(); if (!s || l.Liquidado === '' || l.Liquidado == null) return;
    s.Saldo = Math.round((Number(s.Saldo) - (l.Tipo === 'Receita' ? 1 : -1) * Number(l.Valor)) * 100) / 100;
  }
  function aplicar(op) {
    var aba = DB[op.sheet]; if (!Array.isArray(aba)) return;
    if (op.op === 'upsert') {
      var r = aba.filter(function (x) { return x.ID === op.row.ID; })[0];
      if (r) { if (op.sheet === 'Lancamentos' && ('Valor' in op.row || 'DataPagamento' in op.row || 'Tipo' in op.row)) { desfazer(r); r.Liquidado = ''; } Object.assign(r, op.row); }
      else aba.push(Object.assign(op.sheet === 'Lancamentos' ? { Liquidado: '' } : {}, op.row));
    } else if (op.op === 'delete') {
      var i = aba.findIndex(function (x) { return x.ID === op.id; });
      if (i >= 0) { if (op.sheet === 'Lancamentos') desfazer(aba[i]); aba.splice(i, 1); }
    } else if (op.op === 'increment') {
      var c = aba.filter(function (x) { return x.ID === op.id; })[0];
      if (c) c[op.field] = Math.round((Number(c[op.field] || 0) + Number(op.delta || 0)) * 100) / 100;
    }
  }
  function copia() { liquidar(); return JSON.parse(JSON.stringify(DB)); }
  window.TESTE_CFG = {
    app: 'financas', nome: 'Finanças do Casal',
    semente: { 'fin.key': 'teste', 'fin.quem': 'Alberto' },
    backend: function (url, metodo, corpo) {
      if (!/script\.google/.test(url.hostname)) return null;
      var b = {}; try { b = JSON.parse(corpo || '{}'); } catch (e) {}
      if (b.action === 'batch') (b.ops || []).forEach(aplicar);
      else if (b.action === 'setEmails') DB.config.emails = b.emails || '';
      else if (b.action !== 'sync') return { ok: false, error: 'Ação não existe na versão de teste' };
      return { ok: true, data: copia() };
    },
    recursosPagos: ['Cores exclusivas'],
    temas: {
      original: { nome: 'Vinho', amostra: ['#7a0c04', '#b3261a', '#f6f2f1'] },
      esmeralda: { nome: 'Esmeralda', pago: true, barra: '#0f5b43', amostra: ['#0f5b43', '#1f8a66', '#eef6f2'],
        css: 'html:root{--vinho:#0f5b43;--vinho-esc:#083a2b;--vinho-claro:#1f8a66;--acc:#0f5b43;--bg:#f1f6f3;--card2:#e9f2ed;--lin:#d9e8e0}html.dark:root{--acc:#7fd6b2;--bg:#101614;--card2:#1c2823;--lin:#2a3a33}' },
      marinho: { nome: 'Marinho', pago: true, barra: '#173a6b', amostra: ['#173a6b', '#2f62a8', '#f1f4f9'],
        css: 'html:root{--vinho:#173a6b;--vinho-esc:#0c2142;--vinho-claro:#2f62a8;--acc:#173a6b;--bg:#f2f5fa;--card2:#e9eef6;--lin:#dae2ee}html.dark:root{--acc:#9cc0f2;--bg:#0f131a;--card2:#1b2230;--lin:#293346}' },
      ameixa: { nome: 'Ameixa', pago: true, barra: '#4d2a6b', amostra: ['#4d2a6b', '#7b4fa3', '#f5f1f8'],
        css: 'html:root{--vinho:#4d2a6b;--vinho-esc:#2e1542;--vinho-claro:#7b4fa3;--acc:#4d2a6b;--bg:#f6f2f8;--card2:#efe8f4;--lin:#e3d9ea}html.dark:root{--acc:#d2b2ee;--bg:#141017;--card2:#231c29;--lin:#342a3c}' },
      grafite: { nome: 'Grafite', pago: true, barra: '#2e3338', amostra: ['#2e3338', '#56606a', '#f3f4f5'],
        css: 'html:root{--vinho:#2e3338;--vinho-esc:#17191c;--vinho-claro:#56606a;--acc:#2e3338;--bg:#f3f4f5;--card2:#eceef0;--lin:#dfe2e5}html.dark:root{--acc:#c9d1d9;--bg:#111314;--card2:#1e2123;--lin:#2d3134}' }
    }
  };
})();
