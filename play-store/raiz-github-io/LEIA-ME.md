# Arquivos da raiz albertoairbrueck.github.io

O app Android (Trusted Web Activity) só abre em tela cheia, sem a barra de endereço do Chrome, se o arquivo
`https://albertoairbrueck.github.io/.well-known/assetlinks.json` existir. Esse endereço fica na **raiz** do domínio,
fora do repositório saude-casal, então o GitHub só serve esse arquivo a partir de um repositório com o nome exato
`albertoairbrueck.github.io` (o "site de usuário").

Quando for publicar o primeiro app:
1. Crie no GitHub o repositório público `albertoairbrueck.github.io` (ou peça ao Claude para criar).
2. Copie para ele os arquivos desta pasta: `.nojekyll` (sem ele o GitHub esconde a pasta `.well-known`), `.well-known/assetlinks.json` e `index.html`.
3. Troque os textos `COLE_AQUI_...` pelas impressões SHA-256:
   - a da **chave de assinatura do app** (Play Console > o app > Teste e lançamento > Integridade do app > Assinatura do app);
   - a da sua **chave de upload** (aparece no mesmo lugar, ou com `bubblewrap fingerprint list`).
   Um arquivo serve para os cinco apps: deixe só os blocos dos apps que já estão no Play Console.
4. Ative o GitHub Pages nesse repositório (Settings > Pages > branch main).
5. Teste: abra o endereço acima no navegador e veja o JSON. Depois instale o app de teste: se abrir sem a barra
   de endereço, a ligação funcionou.

Os apps em /saude-casal/... continuam funcionando como hoje: o site de usuário só ocupa a raiz.
Se um dia o escritório tiver domínio próprio, dá para mover os apps para lá e trocar o `host` nos `twa-manifest.json`.
