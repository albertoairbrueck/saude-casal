# Como lançar o Better Every Day na Play Store e na App Store

Guia para transformar o app do casal num app à venda, com plano **Grátis** e plano **Premium** com IA.
Valores e regras das lojas mudam: confira cada item na página oficial antes de lançar.

---

## 1. O que muda do app do casal para o app à venda

| Hoje (casal) | App à venda |
|---|---|
| Planilha do Google + Apps Script, 2 chaves fixas | Banco de dados com contas de usuário (Supabase ou Firebase) |
| Site no GitHub Pages | O mesmo site, empacotado como app Android e iOS |
| Vídeos do YouTube de outros canais | Conteúdo próprio ou licenciado (ver seção 9) |
| IA por copiar e colar | Premium: IA da conta do usuário ligada ao app |

O código já foi preparado para isso: todo acesso a dados passa por `api.js` (`API.call`) e `saude.js` (`DADOS.ler`, `DADOS.add`, `DADOS.apagar`). Trocar o backend é trocar essas funções, sem mexer nas telas.

### Backend recomendado: Supabase
1. Crie um projeto em supabase.com (região São Paulo, por causa da LGPD).
2. Crie uma tabela por aba de hoje (`perfis`, `medidas`, `corpo`, `saude`, `refeicoes`, `alimentos`, `feitos`, `agua`), com `user_id uuid` no lugar de `perfil`.
3. Ligue **Row Level Security** em todas, com a regra `user_id = auth.uid()`: cada pessoa só lê e grava as próprias linhas (o mesmo que a chave faz hoje).
4. Login: e-mail com código, Google e **Entrar com a Apple** (a Apple exige se houver login com Google).
5. Em `api.js`, troque o `fetch` do Apps Script pelo cliente do Supabase.
6. Crie a função "excluir minha conta e meus dados": as duas lojas exigem isso dentro do app.

Firebase (Firestore + Authentication) também serve; a regra equivalente é `request.auth.uid == resource.data.user_id`.

---

## 2. Planos

| | Grátis | Premium |
|---|---|---|
| Aulas e plano da semana | ✓ (nível iniciante) | ✓ todos os níveis e planos personalizados |
| Comida com 210+ alimentos e medidas caseiras | ✓ | ✓ + leitura de código de barras e foto do prato |
| Peso, medidas, saúde, água | ✓ | ✓ |
| Atividades (caminhada, bike, corrida…) | ✓ manual | ✓ + importar do Health Connect / Apple Saúde |
| Relatório para médico | 30 dias | todo o histórico, PDF e planilha |
| Assistente de IA | copiar e colar (como hoje) | **IA ligada ao app** (seção 3) |
| Anúncios | sem anúncios (recomendado, por ser app de saúde) | sem anúncios |

Preço de referência no Brasil: R$ 14,90 a R$ 24,90 por mês ou R$ 99 a R$ 149 por ano, com 7 dias grátis.

**Cobrança dentro do app é obrigatória pelas lojas** para recursos digitais:
- Android: Google Play Billing (assinaturas no Play Console).
- iOS: In-App Purchase da Apple (regra 3.1.1).
- Para não programar as duas cobranças, use o **RevenueCat** (grátis até um faturamento mensal): ele conversa com as duas lojas e avisa o Supabase quem é Premium.
- Comissão das lojas: 15% no primeiro US$ 1 milhão por ano (programas para pequenos desenvolvedores; inscreva-se nos dois).

---

## 3. Premium: ligar a IA do próprio usuário ao app

O usuário escolhe **qual IA** e **qual conta** conectar. Há três jeitos; recomendo oferecer o 1 e o 2.

### Jeito 1: o app vira um "conector" da IA do usuário (MCP)
O ChatGPT e o Claude aceitam conectores remotos no padrão **MCP** (Model Context Protocol). Você publica um servidor MCP do Better Every Day e o usuário adiciona esse conector na própria conta da IA. A partir daí, a IA dele consegue ler os dados e propor mudanças no app, numa conversa normal.

- **Servidor**: uma Edge Function do Supabase (ou Cloudflare Workers) com o SDK oficial de MCP.
- **Login**: OAuth 2.1. Quando o usuário adiciona o conector, ele entra com a conta do Better Every Day e autoriza. Só contas Premium recebem o acesso.
- **Ferramentas (tools) que o servidor oferece**:
  - `ler_resumo(periodo)`: o mesmo texto da tela Relatório.
  - `ler_registros(tipo, de, ate)`: peso, comida, treinos, pressão, dores…
  - `sugerir_meta_calorias(kcal, motivo)`
  - `sugerir_plano_semana(dias[])`: aulas do app e atividades como caminhada, bicicleta ergométrica e corrida, com minutos.
  - `sugerir_troca_exercicio(dor_ou_lesao, evitar[], alternativas[])`
  - `registrar(tipo, dados)`: para o usuário anotar falando com a IA ("comi 2 conchas de feijão").
- **Regra de segurança**: toda sugestão da IA entra no app como **"Sugestão pendente"**. Ela só vale quando o usuário toca em Aceitar dentro do app. A IA nunca muda meta, dieta ou plano sozinha.

### Jeito 2: chave de API do usuário (BYOK)
Na tela Assistente de IA, o usuário escolhe o provedor (OpenAI, Anthropic/Claude, Google Gemini) e cola a **chave de API** da conta dele. O app chama a IA direto, com os dados e as mesmas ferramentas do Jeito 1.
- A chave fica no aparelho, no cofre do sistema (Android Keystore / iOS Keychain, pelo plugin de armazenamento seguro do Capacitor). Nunca no banco de dados em texto puro.
- O custo da IA vai para a conta do usuário. Explique isso na tela.
- Atenção: assinaturas como ChatGPT Plus ou Claude Pro **não** incluem a API. A chave de API é criada no painel de desenvolvedor de cada empresa, com cobrança separada.
- Hoje as grandes IAs não oferecem um "entrar com sua conta" para apps de terceiros usarem a assinatura do usuário. Se isso mudar, é a melhor experiência; acompanhe.

### Jeito 3 (opcional): IA do próprio app
Você paga a IA e cobra no Premium. Mais simples para o usuário, mas o custo cresce com o uso. Use limites por mês.

### O que a IA recebe e como responde
- Sempre o resumo do período (o mesmo texto do Relatório), o perfil e as dores ativas.
- Instruções fixas (prompt do sistema): não diagnosticar, não prescrever remédio, respeitar o piso de calorias (1.500 kcal homens, 1.200 kcal mulheres ou 85% do basal), ritmo de até ~1% do peso por semana, e mandar procurar médico ou fisioterapeuta diante de dor forte, piora, sintomas cardíacos, pressão muito alta ou glicemia muito alta.
- Resposta em formato estruturado (JSON) para virar "Sugestão pendente" no app.
- Guarde o histórico das sugestões aceitas e recusadas (já existe o tipo "Orientação da IA" na aba Saude).

---

## 4. Empacotar o site como app

O app já é um PWA (manifesto, ícones, service worker, funciona offline).

### Opção rápida: PWABuilder
1. Com o site publicado em HTTPS, abra pwabuilder.com e cole o endereço.
2. **Android**: gera um pacote TWA (`.aab`) pronto para a Play Store e o arquivo `assetlinks.json`, que vai em `/.well-known/assetlinks.json` no site (prova que o app e o site são seus). Use domínio próprio (ex.: `betterevery.day`), não o do GitHub, para poder hospedar esse arquivo na raiz.
3. **iOS**: gera um projeto Xcode, mas a Apple costuma recusar apps que são só um site embrulhado (regra 4.2). Para iOS, prefira a opção completa.

### Opção completa (recomendada): Capacitor
1. `npm init @capacitor/app`, copie os arquivos do site para a pasta `www`.
2. `npx cap add android` e `npx cap add ios`.
3. Plugins que dão "cara de app" e ajudam na aprovação:
   - **Health Connect** (Android) e **HealthKit / Apple Saúde** (iOS): importar passos, peso, treinos e frequência cardíaca (Premium).
   - **Notificações locais**: lembrete de água, de pesar e do treino do dia.
   - **Armazenamento seguro**: chave de API do Jeito 2.
   - **Compartilhar** e **câmera** (foto do prato, código de barras).
4. Android abre no Android Studio. iOS precisa de um Mac com Xcode, ou um serviço de build na nuvem (Codemagic, Ionic Appflow, Expo EAS).

---

## 5. Play Store, passo a passo
1. Crie a conta no **Google Play Console** (taxa única de US$ 25) e faça a verificação de identidade.
2. Conta pessoal nova: o Google exige um **teste fechado com pelo menos 12 testadores por 14 dias** antes de liberar a produção. Chame amigos e família cedo.
3. Criar app > nome, idioma pt-BR, app, grátis (com assinaturas dentro).
4. Preencha **Conteúdo do app**:
   - Política de privacidade (URL pública).
   - **Segurança dos dados**: declare dados de saúde e condicionamento físico, informações pessoais e que o usuário pode pedir a exclusão.
   - **Declaração de apps de saúde**: marque que é app de bem-estar e condicionamento, sem função médica.
   - Classificação de conteúdo, público-alvo (18+ é o mais simples), anúncios (não).
   - Exclusão de conta: link na loja e opção dentro do app.
5. Se usar Health Connect, preencha o formulário de permissões do Health Connect, justificando cada tipo de dado.
6. **Monetizar > Assinaturas**: crie "premium_mensal" e "premium_anual" (os mesmos IDs no RevenueCat).
7. Página da loja: ícone 512×512, imagem de destaque 1024×500, pelo menos 2 capturas de tela de celular, descrição curta (80 caracteres) e completa.
8. Envie o `.aab` para o teste fechado, depois produção. A revisão costuma levar de horas a alguns dias.

## 6. App Store, passo a passo
1. **Apple Developer Program**: US$ 99 por ano (pessoa física ou empresa; empresa precisa de número D-U-N-S).
2. No **App Store Connect**: novo app, Bundle ID (ex.: `day.betterevery.app`), SKU, idioma principal pt-BR.
3. **Assinaturas** (In-App Purchase): crie um grupo "Premium" com mensal e anual.
4. **Privacidade do app** (os "rótulos"): declare dados de saúde, condicionamento, contato e identificadores, todos ligados ao usuário e sem rastreamento.
5. Regras que mais reprovam apps de saúde:
   - 1.4.1: não prometa diagnóstico nem resultado médico; deixe claro que calorias e metas são estimativas.
   - 5.1.1 e 5.1.3: peça só os dados necessários; dados do Apple Saúde não podem ir para anúncios nem para terceiros sem consentimento.
   - 4.2: precisa ter recursos de app (notificações, Apple Saúde, widgets), não só um site.
   - 5.1.1(v): exclusão de conta dentro do app.
   - 3.1.1: Premium só pelo In-App Purchase da Apple.
   - 4.8: se tiver login com Google, ofereça "Entrar com a Apple".
6. Capturas de tela: 6,9" (iPhone grande) obrigatória; 6,5" recomendada.
7. **Notas para a revisão**: um login de teste com dados de exemplo e uma frase explicando o Premium e a IA.
8. Envie pelo Xcode (Archive > Distribute) ou pelo serviço de build, teste no **TestFlight** e mande para revisão (normalmente 1 a 3 dias).

---

## 7. LGPD e textos legais (obrigatório antes de vender)
- Dados de saúde são **dados pessoais sensíveis** (LGPD, art. 11): peça **consentimento específico e destacado** no cadastro ("Autorizo o tratamento dos meus dados de saúde para…"), separado dos termos.
- Política de privacidade: quais dados, para quê, onde ficam (Supabase região São Paulo), quem recebe (provedor de IA só quando o usuário usa a IA), por quanto tempo, como excluir e o contato do encarregado (DPO).
- Termos de uso com aviso: o app não é dispositivo médico e não substitui médico ou nutricionista.
- **IA**: avise na primeira vez que os dados vão para o provedor escolhido e peça confirmação.
- Exportação dos dados (já existe: planilha CSV) e exclusão de conta.
- Não diga que o app "trata", "diagnostica" ou "cura": isso pode enquadrar o app como software de dispositivo médico (Anvisa).

## 8. Antes de publicar
- Ícone e nome: confirme que "Better Every Day" não é marca registrada de outra pessoa (busca no INPI e nas lojas).
- Domínio próprio com HTTPS.
- Monitoramento de erros (Sentry) e métricas sem dados de saúde.
- Testar em Android antigo (Android 9+) e iPhone com iOS 16+.

## 9. Vídeos do YouTube
Para o app do casal, os vídeos incorporados (player oficial do YouTube) são o uso normal. Num app **pago**, depender de vídeos de outros canais tem riscos: o vídeo pode sair do ar, o canal pode pedir a retirada, e as Políticas da API do YouTube proíbem cobrar pelo acesso ao conteúdo de terceiros. Para vender:
- grave aulas próprias (ou contrate um professor) e hospede no Bunny Stream, Vimeo ou Mux, ou
- faça parceria por escrito com os canais e deixe os vídeos deles no plano Grátis, com o Premium cobrando só pelos recursos do app (plano, IA, relatórios).

## 10. Custos e prazos de referência
| Item | Custo |
|---|---|
| Google Play Console | US$ 25 (uma vez) |
| Apple Developer | US$ 99 por ano |
| Domínio | ~R$ 40 a R$ 80 por ano |
| Supabase | grátis no começo; ~US$ 25 por mês no plano Pro |
| RevenueCat | grátis até um faturamento mensal |
| Build iOS na nuvem (se não tiver Mac) | grátis a ~US$ 30 por mês |
| Advogado para termos e LGPD | sob orçamento |

Cronograma sugerido: semana 1 backend e login; semana 2 empacotar e cobrança; semana 3 conector de IA (MCP) e Health Connect/Apple Saúde; semana 4 textos legais, teste fechado (Android) e TestFlight; depois, envio às lojas.
