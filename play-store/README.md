# Play Store: base dos apps

Este ramo (`play-store`) guarda tudo o que dá para preparar sem computador e sem conta no Google Play.
O ramo `main` (os apps no ar) não foi alterado. Juntar este ramo ao main só muda: ícones maskable do
Better Every Day e do Mon Quotidien, campos extras nos manifest.json e as páginas `privacidade.html` de cada app.

## Caminho escolhido: Trusted Web Activity (Bubblewrap)
- O app Android abre o próprio site do GitHub Pages em tela cheia, pelo Chrome do celular.
- Cada atualização no GitHub chega ao app sozinha, sem mandar versão nova para a loja.
- Bubblewrap 1.28.1 já gera o projeto com targetSdk 36 (Android 16), que a Play exige para apps novos desde 31/08/2026.
- Capacitor fica para depois, se algum app precisar de recurso nativo (Health Connect, widget, notificação agendada sem internet).

## O que tem aqui
| Pasta | Conteúdo |
|---|---|
| `ler/`, `mots/`, `bed/`, `financas/`, `ciclo/` | `twa-manifest.json` pronto para o Bubblewrap, `loja.md` (textos e respostas do Play Console), ícone 512 e gráfico de destaque 1024 x 500 |
| `raiz-github-io/` | arquivos do repositório `albertoairbrueck.github.io` (assetlinks.json), que liga os apps ao site |

## Ordem de lançamento sugerida
1. **Ler e Escrever**: sem login, sem dados, funciona sem internet e já tem uma usuária real (sua avó).
2. **Mots & Words**: mesmo perfil, sem login e sem dados. Faça o teste fechado junto com o Ler, com os mesmos 12 testadores.
3. **Better Every Day**: antes, trocar a planilha por um servidor com contas (ver `PUBLICAR.md` na raiz) e rever as aulas de outros canais do YouTube.
4. **Finanças do Casal**: o endereço do servidor está fixo no código. Para o público, cada pessoa precisa do próprio servidor. Até lá, use só o teste interno, para vocês dois.
5. **Mon Quotidien**: dado de saúde sensível (ciclo). Fica no teste interno do casal até ter servidor com contas e política revisada.

Fora da Play Store: **IFC Flow** é programa de computador em Python (caminho: instalador no GitHub Releases ou Microsoft Store). O **app de perfumes** ainda não existe em código.

## Antes de juntar ao main
- Preencha `[NOME DO DESENVOLVEDOR]` e `[E-MAIL DE CONTATO]` nas cinco páginas `privacidade.html`.
- Os nomes de pacote (`io.github.albertoairbrueck.ler` etc.) não mudam depois do primeiro envio. Troque agora se quiser outro.

O passo a passo completo está no documento "Play Store: lançamento dos apps" (Claude Docs).

## Lista dos 40 itens antes de lançar (1º/01/2027)
A conferência app por app está no documento "Play Store: lançamento dos apps". Arquivos novos deste passo:
- `<app>/termos.html`: termos de uso (gratuito, licença, avisos de IA e de saúde onde cabem).
- `<app>/excluir-dados.html`: página de exclusão de dados (a Play pede o link para apps com conta).
- `<app>/privacidade.html`: ganhou base legal da LGPD, prazo de guarda e cookies.
- `comum/backup-semanal.gs`: cópia semanal automática da planilha no Drive, guardando as 8 mais novas.
- `comum/plano-de-emergencia.md`: o que fazer em vazamento, invasão ou app fora do ar.

## Mon Quotidien: atenção
O Mon Quotidien em uso é o do repositório albertoaibrueck-debug/preve-ciclo, com planner e pastas.
A pasta `ciclo/` deste repositório é uma cópia antiga. Antes de gerar o app Android, traga a versão nova para cá
(o que também junta os apps na conta albertoairbrueck, como você quer) ou troque o `host` e o `startUrl`
em `play-store/ciclo/twa-manifest.json` para o endereço de lá.
