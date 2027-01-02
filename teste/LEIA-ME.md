# Versões de teste (pasta teste/)

Cópias dos apps que vão para a loja (tiradas do ramo play-store em 02/01/2027), para o Alberto experimentar mudanças e a divisão grátis/paga.
Os apps em uso (bed/, financas/, ler/, mots/ e o Mon Quotidien em albertoaibrueck-debug/preve-ciclo) não são tocados.

Endereço: https://albertoairbrueck.github.io/saude-casal/teste/

## Como funciona
- `teste.js` é carregado antes de tudo em cada app. localStorage, sessionStorage, IndexedDB e Cache ficam só na memória da aba; nenhum service worker; qualquer envio para fora (Apps Script, Gemini etc.) é respondido pelo servidor de exemplo ou bloqueado. Se o navegador não deixar trocar o localStorage, a página não abre.
- `<app>/teste-cfg.js`: nome, dados de exemplo (semente), cores e o que é pago. O Finanças tem um servidor de exemplo em memória (sync, batch, setEmails).
- Plano e cor ficam só no endereço: `?plano=pago&cor=nome`.
- Aba lateral "TESTE" abre o painel: Grátis/Pago, cores (com cadeado na grátis), recomeçar.
- Mon Quotidien: usa as paletas do próprio app; na grátis só Rosa (trava em planner.js, marcada com "versão de teste").
- Better Every Day: usa os vídeos de ../../bed/videos/ (não copiados).

## Para marcar um recurso como pago
- `TESTE.pago()`, `TESTE.exigePago('Nome', depoisDeAssinar)`, ou `data-pago="Nome"` num botão.
- Listar em `recursosPagos` no teste-cfg.js do app.
