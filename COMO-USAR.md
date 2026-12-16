# Como colocar o app no ar (versão do casal)

São 3 partes: o site (GitHub Pages), o servidor (planilha + Apps Script) e os celulares.
Leva uns 20 minutos no computador. Nenhum dado pessoal fica neste repositório: tudo fica na planilha de vocês.

## 1. Ligar o site (GitHub Pages)
1. No GitHub, abra o repositório `saude-casal` > **Settings** > **Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e salve.
3. Depois de 1 ou 2 minutos, o endereço aparece no topo da página Pages (algo como `https://SEU-USUARIO.github.io/saude-casal/`).

## 2. Servidor (planilha do Google + Apps Script)

### Se ainda não existe a planilha
1. Crie uma planilha nova no Google Planilhas (ex.: "Better Every Day").
2. Menu **Extensões > Apps Script**. Apague o que estiver lá e cole todo o conteúdo de `apps-script/Code.gs`. Salve.
3. No seletor de funções, escolha **configurar** e clique em **Executar**. Autorize com a sua conta (é o seu próprio script). Isso cria todas as abas.
4. Engrenagem **Configurações do projeto > Propriedades do script > Adicionar propriedade**:
   - `CHAVE_Alberto` = uma senha só sua
   - `CHAVE_Marjory` = outra senha, só dela
   O nome depois de `CHAVE_` é o nome que aparece no app.
5. **Implantar > Nova implantação** > tipo **App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Implantar e copie a **URL do app da Web** (termina em `/exec`).
   "Qualquer pessoa" só permite chamar o endereço: sem uma das chaves, o servidor responde "acesso negado", e cada chave só vê as próprias linhas.

### Se a planilha já existe (atualização)
1. **Extensões > Apps Script**, apague o código antigo e cole o `apps-script/Code.gs` novo. Salve.
2. Rode **configurar** de novo. Ele só acrescenta as abas e colunas que faltam; não apaga nada.
3. **Implantar > Gerenciar implantações** > lápis (editar) > Versão: **Nova versão** > Implantar. A URL continua a mesma.

## 3. Nos celulares
1. Abra o endereço do site (Android: Chrome. iPhone: Safari).
2. Na primeira tela, abra **Endereço do servidor**, cole a URL `/exec`, digite a sua chave e toque em **Entrar**.
   (Para não precisar colar a URL em cada aparelho, dá para colocá-la entre as aspas de `url: ''` no `api.js`.)
3. Instale na tela inicial:
   - **Android**: menu ⋮ > **Instalar app** (ou Adicionar à tela inicial).
   - **iPhone**: botão Compartilhar > **Adicionar à Tela de Início**.
4. Preencha **Mais > Meu perfil**. Depois disso, o app calcula metas, calorias e o gasto das aulas.

## O que tem no app
- **Início**: comida do dia contra a meta, treino do dia, água, atalhos e peso.
- **Treinos**: plano da semana, aulas por tema (YouTube e guiadas) e registro de caminhada, bicicleta, corrida e outras 18 atividades.
- **Comida**: 210 alimentos com medidas caseiras (colher, concha, fatia, pote, unidade…) ou gramas/ml, alimentos próprios, recentes, repetir a refeição do dia anterior, proteína do dia e indicação de dieta.
- **Progresso**: peso e balança (gordura, músculo, visceral, água, óssea, TMB, idade metabólica), medidas com fita (IMC, cintura, RCE, RCQ, % de gordura pela fita), metas, saúde (pressão, glicemia, frequência cardíaca, sono, dor ou lesão, sintomas, remédios, exames) e relatório.
- **Mais**: perfil, assistente de IA, relatório para médico, instalar e como o app calcula.

## Se algo der errado
- "Chave inválida ou sem conexão": confira a chave (maiúsculas contam) e a URL `/exec`.
- "Não apareceu na planilha depois de salvar": o Code.gs do Apps Script é antigo ou faltou rodar `configurar`. Siga "Se a planilha já existe".
- Mudou o código e o celular mostra a versão antiga: feche e abra o app de novo (ele busca a versão nova quando tem internet).
