# Saúde: como o app calcula

Tudo aqui é **estimativa** para orientar. Não substitui orientação de médico ou nutricionista.
Nenhum dado pessoal fica neste repositório: peso, metas e refeições ficam só na planilha, cada pessoa na própria linha, e o servidor só devolve as linhas da chave de quem pediu.

## Telas
- **Hoje** (tela inicial): quanto comeu, quanto gastou treinando e quanto resta da meta do dia; treino de hoje com o botão para começar a próxima aula; água (+200/+300/+500 ml e desfazer); atalhos; aviso quando há dor registrada.
- **Comida**: busca em 266 alimentos (base Tabela TACO e rótulos comuns) em 19 grupos, com medidas caseiras de cada um (colher de sopa, concha, fatia, pedaço, pote, unidade) ou gramas/ml. Escolhe a refeição (café, lanche da manhã, almoço, lanche da tarde, jantar, ceia; vem sugerida pela hora), mostra kcal e proteína na hora, lembra os itens usados há pouco, repete as refeições do dia anterior e guarda "Meus alimentos".
- **Comida pela foto** (botão "Estimar pela foto" na Comida; código em `bed/foto.js` e `estimarFoto` no Code.gs): foto do prato ou da tabela nutricional. O app diminui a foto e pergunta à IA do Google (Gemini, cota grátis), que devolve os itens com gramas, kcal e proteína. A chave do Gemini é colada no próprio app (fica só no aparelho, em `localStorage`, nunca na planilha nem no código) e o app chama o Gemini direto; sem chave no aparelho, ele tenta pelo Apps Script. O que a IA reconhece na lista do app usa as calorias da lista; o resto aparece como "estimativa da IA". Do rótulo, dá para guardar o produto em Meus alimentos. Há botões "Tirar foto" (abre a câmera) e "Escolher da galeria", e um campo opcional de peso na balança, que vale mais que a estimativa (a IA desconta casca, coroa, osso etc.). Nada é lançado antes de a pessoa conferir, corrigir e tocar em Lançar. Sem a chave, o app mostra um aviso em vez de erro.
- **Atividades fora das aulas**: caminhada, bicicleta ergométrica, corrida, natação, dança, musculação e outras (21), com intensidade e minutos; resumo dos 7 dias contra a referência de 150 min por semana.
- **Peso e balança**: peso com confirmação e, opcional, os números da balança de bioimpedância (gordura, músculo, gordura visceral, água, massa óssea, basal, idade metabólica).
- **Medidas do corpo**: cintura, quadril, pescoço, abdômen, braço e coxa; mostra IMC, risco pela cintura, relação cintura/altura, cintura/quadril e % de gordura pela fita (Marinha dos EUA).
- **Saúde**: pressão arterial, glicemia, frequência cardíaca em repouso, sono, dor ou lesão (com "melhorou"), sintomas, remédios e suplementos, exames de sangue e anotações. Dor ativa nos últimos 14 dias aparece no Hoje e no Plano.
- **Meu plano** (Progresso e Início): junta numa tela as calorias, a proteína e a água do dia, o ritmo pedido pela data contra o limite seguro (0,5 a 1 kg por semana, até ~1% do peso), o peso previsto na data e o mês provável da meta, o acompanhamento desde a primeira pesagem da meta (previsto x real), aviso para procurar médico ou nutricionista quando a gordura visceral da balança passa de 12 ou o IMC de 35, refeições na rotina de quem acorda cedo (café, lanche da manhã, almoço às 12h ou 14h, lanche da tarde, jantar, ceia) com mais proteína e sem café, as fases dos treinos com datas e a tabela de pesagens com massa magra e massa de gordura (peso × % de gordura).
- **Links que preenchem**: `#/peso?data=AAAA-MM-DD&peso=98,4&gordura=30&musculo=60&visceral=12&agua=50&ossea=2,8&tmb=1900&idade_metabolica=35` abre o Peso com o formulário preenchido; `#/perfil?meta=80&ate=AAAA-MM-DD&ritmo=rapido&treino=leve&ativ=sedentario` preenche o perfil. Nada salva sem a pessoa conferir. O Peso também aceita colar o mesmo texto (`peso=98,4; gordura=30`). Os números ficam só no link, nunca no código.
- **Tipos de dieta** (`#/dietas`, na aba Comida e em Mais; dados em `dietas.js`): Guia Alimentar (padrão), Mediterrânea, DASH, Jejum intermitente 16:8, Low carb, Cetogênica, Rica em proteína e Vegetariana/flexitariana. Cada uma tem o que é, o que dizem os estudos, regras, o que comer e evitar, exemplo de dia na meta de calorias da pessoa, cuidados, para quem não é indicada e fontes. "Seguir esta dieta" grava uma linha na aba Saude (tipo `Dieta escolhida`, texto = id), então não precisa mexer no Code.gs. Jejum, low carb e cetogênica pedem confirmação mostrando as contraindicações.
- **Ligação com o resto**: com uma dieta escolhida, Meu plano e Indicação de dieta mostram o exemplo de dia dela (no jejum, só almoço, lanche e jantar dentro da janela de 8 horas) e as dicas dela; a Comida mostra a dieta e marca cada alimento como "combina" ou "evitar"; o relatório para o médico e o pedido para a IA dizem qual dieta foi escolhida. **A dieta não muda as calorias**: a meta continua a do perfil e nunca fica abaixo do piso (por isso o 5:2, com dias de 500 a 600 kcal, só aparece como explicação).
- **Metas, Indicação de dieta e Plano da semana**: como antes, com cardápio novo que se ajusta à meta de calorias e botão "Comi isso hoje".
- **Relatório para o médico**: 30 dias, 90 dias ou tudo; copiar, compartilhar, baixar planilha (CSV) ou imprimir.
- **Assistente de IA**: monta o pedido (dieta, treino, dor, consulta, meta) com o relatório, abre ChatGPT, Claude ou Gemini, guarda a resposta e, se a IA sugerir "AJUSTE kcal=", oferece usar como meta. Nada muda sem o toque da pessoa.

## Fórmulas
- Gasto basal: Mifflin-St Jeor; se houver % de gordura, Katch-McArdle (370 + 21,6 × massa magra).
- Gasto do dia sem treino: basal × 1,2 (sentado), 1,375 (anda um pouco) ou 1,55 (bastante ativo).
- Calorias sugeridas: gasto do dia − 300, 500 ou 750 kcal (ritmo), ou a meta escolhida no perfil, nunca abaixo de 1.500 kcal (homem), 1.200 kcal (mulher) ou 85% do basal.
- Aulas: kcal = MET × peso × horas. MET (Compêndio de Atividades Físicas 2024, aproximado):
  Pilates 3,0 / 3,5 / 4,0 · Yoga 2,5 / 3,0 / 4,0 · Calistenia 3,8 / 5,0 / 8,0 · Boxe 5,5 / 7,0 / 7,8 · Muay Thai 5,3 / 7,0 / 8,0 (iniciante / intermediário / avançado) · Aquecimento 3,5 · Alongamento 2,3 · Caminhada moderada 3,5.
- Atividades: o mesmo cálculo de MET, com valores por intensidade (ex.: bicicleta ergométrica 3,5 / 6,8 / 8,8).
- Proteína por kg de um peso de referência, pelo nível de treino do perfil (coluna nivel da aba Perfis): não treina 0,8 a 1,0 g (RDA); treino leve 1,2 a 1,6 g (ACSM/AND/DC 2016; ISSN 2018); treino pesado 1,6 a 2,0 g (ISSN 2017). Perfis antigos sem nível contam como treino leve. Água: ~30 ml por kg (até 3,5 L).
- Índices: IMC (OMS), cintura (risco a partir de 94/80 cm e alto a partir de 102/88 cm), cintura/altura acima de 0,5, pressão pelas faixas da Sociedade Brasileira de Cardiologia, glicemia em jejum 100 e 126 mg/dL.
- Projeção do peso: dia a dia, (gasto do dia + treinos do plano − calorias sugeridas) ÷ 7.700 kcal por kg.

## Plano de atividades
- Semanas 1 e 2: 3 aulas de iniciante (calistenia, pilates, boxe) e 2 caminhadas de 20 min.
- Semanas 3 a 8: 5 aulas de iniciante (calistenia, pilates, boxe, yoga, muay thai) e 1 caminhada de 30 min.
- Semana 9 em diante: as mesmas 5, no intermediário (só se o iniciante estiver confortável).
- A aula de cada tema muda a cada semana (Dia 1 a 5) e cada dia tem aquecimento e alongamento.

## Depois de atualizar o código
Cole o `apps-script/Code.gs` novo no Apps Script, rode `configurar` de novo (ele cria as abas novas Corpo e Saude e só acrescenta as colunas que faltam) e publique uma nova versão do Web App (Implantar > Gerenciar implantações > editar > Nova versão). O passo a passo completo está em `COMO-USAR.md`.

## Comida pela foto: ligar a IA (uma vez por aparelho)
1. No celular, abra https://aistudio.google.com/apikey, entre com a conta Google e toque em **Create API key** (Criar chave de API). Copie a chave. É grátis e não pede cartão.
2. No app, vá em **Comida** > **Estimar pela foto**, cole em **Chave do Gemini** e toque em **Salvar chave**. O app confere com o Google e guarda só neste aparelho; depois mostra a chave mascarada, com Trocar e Apagar.
3. Cada pessoa cola a própria chave no próprio celular (a mesma chave também funciona nos dois).

Alternativa sem chave no aparelho: crie a propriedade `GEMINI_API_KEY` no Apps Script, cole o `apps-script/Code.gs` novo, rode `testarGemini` pelo editor e publique uma nova versão do Web App.

O modelo usado é o primeiro que responder de `gemini-3.5-flash-lite` (o mais rápido), `gemini-3.8-flash`, `gemini-3.6-flash` e `gemini-3.1-flash-lite`; cada chamada espera no máximo 35 s e o app desiste depois de 1 minuto (se um estiver cheio, o app espera 2 segundos, tenta de novo e passa para o próximo) (no Apps Script, dá para fixar outro com a propriedade `MODELO_GEMINI`). Na cota grátis, o Google pode usar as fotos enviadas para melhorar os produtos dele.
