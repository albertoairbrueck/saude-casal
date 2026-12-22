# Saúde: como o app calcula

Tudo aqui é **estimativa** para orientar. Não substitui orientação de médico ou nutricionista.
Nenhum dado pessoal fica neste repositório: peso, metas e refeições ficam só na planilha, cada pessoa na própria linha, e o servidor só devolve as linhas da chave de quem pediu.

## Telas
- **Hoje** (tela inicial): quanto comeu, quanto gastou treinando e quanto resta da meta do dia; treino de hoje com o botão para começar a próxima aula; água (+200/+300/+500 ml e desfazer); atalhos; aviso quando há dor registrada.
- **Comida**: busca em 266 alimentos (base Tabela TACO e rótulos comuns) em 19 grupos, com medidas caseiras de cada um (colher de sopa, concha, fatia, pedaço, pote, unidade) ou gramas/ml. Escolhe a refeição (café, lanche da manhã, almoço, lanche da tarde, jantar, ceia; vem sugerida pela hora), mostra kcal e proteína na hora, lembra os itens usados há pouco, repete as refeições do dia anterior e guarda "Meus alimentos".
- **Atividades fora das aulas**: caminhada, bicicleta ergométrica, corrida, natação, dança, musculação e outras (21), com intensidade e minutos; resumo dos 7 dias contra a referência de 150 min por semana.
- **Peso e balança**: peso com confirmação e, opcional, os números da balança de bioimpedância (gordura, músculo, gordura visceral, água, massa óssea, basal, idade metabólica).
- **Medidas do corpo**: cintura, quadril, pescoço, abdômen, braço e coxa; mostra IMC, risco pela cintura, relação cintura/altura, cintura/quadril e % de gordura pela fita (Marinha dos EUA).
- **Saúde**: pressão arterial, glicemia, frequência cardíaca em repouso, sono, dor ou lesão (com "melhorou"), sintomas, remédios e suplementos, exames de sangue e anotações. Dor ativa nos últimos 14 dias aparece no Hoje e no Plano.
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
