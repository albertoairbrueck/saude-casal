# Saúde: como o app calcula

Tudo aqui é **estimativa** para orientar. Não substitui orientação de médico ou nutricionista.
Nenhum dado pessoal fica neste repositório: peso, metas e refeições ficam só na planilha, cada pessoa na própria linha, e o servidor só devolve as linhas da chave de quem pediu.

## Telas novas
- **Meu perfil**: sexo, idade, altura, meta, data da meta (padrão 31/03/2027), dia a dia e ritmo.
- **Peso e gordura**: registro com confirmação ("Está certo?"), leitura de volta da planilha ("Salvo e conferido"), histórico com opção de apagar e gráfico.
- **Alimentação**: busca em ~95 alimentos comuns (`alimentos.js`, base Tabela TACO), escolhe porções e refeição, soma do dia contra a meta. Alimentos digitados à mão podem ir para "Meus alimentos" (aba Alimentos, só da própria pessoa).
- **Metas**: ritmo necessário até a data, limite seguro (~1% do peso por semana), peso projetado na data e data realista para a meta.
- **Indicação de dieta**: calorias do dia, proteína, água, montagem do prato e um exemplo de dia.
- **Plano da semana**: aulas do YouTube do app com aquecimento e alongamento, e caminhadas, com kcal para o peso de cada um.

## Fórmulas
- Gasto basal: Mifflin-St Jeor; se houver % de gordura, Katch-McArdle (370 + 21,6 × massa magra).
- Gasto do dia sem treino: basal × 1,2 (sentado), 1,375 (anda um pouco) ou 1,55 (bastante ativo).
- Calorias sugeridas: gasto do dia − 300, 500 ou 750 kcal (ritmo), nunca abaixo de 1.500 kcal (homem), 1.200 kcal (mulher) ou 85% do basal.
- Aulas: kcal = MET × peso × horas. MET (Compêndio de Atividades Físicas 2024, aproximado):
  Pilates 3,0 / 3,5 / 4,0 · Yoga 2,5 / 3,0 / 4,0 · Calistenia 3,8 / 5,0 / 8,0 · Boxe 5,5 / 7,0 / 7,8 · Muay Thai 5,3 / 7,0 / 8,0 (iniciante / intermediário / avançado) · Aquecimento 3,5 · Alongamento 2,3 · Caminhada moderada 3,5.
- Projeção do peso: dia a dia, (gasto do dia + treinos do plano − calorias sugeridas) ÷ 7.700 kcal por kg.

## Plano de atividades
- Semanas 1 e 2: 3 aulas de iniciante (calistenia, pilates, boxe) e 2 caminhadas de 20 min.
- Semanas 3 a 8: 5 aulas de iniciante (calistenia, pilates, boxe, yoga, muay thai) e 1 caminhada de 30 min.
- Semana 9 em diante: as mesmas 5, no intermediário (só se o iniciante estiver confortável).
- A aula de cada tema muda a cada semana (Dia 1 a 5) e cada dia tem aquecimento e alongamento.

## Depois de atualizar o código
Cole o `apps-script/Code.gs` novo no Apps Script, rode `configurar` de novo (ele só acrescenta as colunas que faltam) e publique uma nova versão do Web App.
