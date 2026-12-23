// Tipos de dieta: as mais usadas, com o que a ciência diz de cada uma, regras, alimentos, exemplo de dia e cuidados.
// A dieta escolhida muda O QUE comer e os horários. As calorias continuam as da meta do perfil (metaKcal),
// que nunca ficam abaixo do piso seguro. Nada aqui substitui médico ou nutricionista.
// A escolha fica na aba Saude da planilha (tipo "Dieta escolhida", texto = id), sem mudar o servidor.

// Ultraprocessados comuns, que quase todas as dietas pedem para evitar (Guia Alimentar e demais).
const ULTRA = /refrigerante comum|biscoito recheado|salsicha|mortadela|salame|macarr[aã]o instant|batata chips|energ[eé]tico|achocolatado|suco de fruta de caixinha|cereal matinal|bebida l[aá]ctea|empanado|creme de avel|nugget/i;
const DOCE_BEBIDA = /a[cç][uú]car|mel$|^mel |doce de leite|geleia|leite condensado|refrigerante comum|suco|caipirinha|cerveja|vinho|destilado|caf[eé] com a[cç][uú]car|caf[eé] com leite e a[cç]/i;

const DIETAS = [
  {
    id: 'padrao', nome: 'Guia Alimentar (padrão do app)', resumo: 'Comida de verdade, prato equilibrado e poucos ultraprocessados.',
    oque: 'É a recomendação oficial do Ministério da Saúde. Não proíbe grupos de alimentos: a base são alimentos in natura ou pouco processados (arroz, feijão, carnes, ovos, leite, frutas, verduras), preparados em casa, com poucos ultraprocessados.',
    ciencia: 'Não é uma dieta para emagrecer, e sim um jeito de comer. Junto com a meta de calorias do app, é a opção mais fácil de manter e combina com a rotina brasileira. Para perder peso, o que mais pesa é comer menos calorias do que gasta, e o app já cuida disso.',
    regras: ['Prefira alimentos in natura ou pouco processados (a "regra de ouro" do Guia).', 'Use óleo, sal e açúcar com moderação no preparo.', 'Limite alimentos processados e evite ultraprocessados (refrigerante, salgadinho, biscoito recheado, embutidos, macarrão instantâneo).', 'Coma em horários regulares, com calma e, se der, acompanhado.'],
    comer: ['Arroz e feijão', 'Carnes, frango, peixe e ovos', 'Leite, iogurte e queijo', 'Frutas, verduras e legumes', 'Batata, mandioca e milho', 'Castanhas'],
    evitar: ['Refrigerante e suco de caixinha', 'Salgadinho, biscoito recheado e doces industrializados', 'Embutidos (salsicha, mortadela, salame)', 'Macarrão instantâneo e congelados prontos'],
    cuidados: ['Funciona para quase todo mundo, inclusive para quem tem diabetes ou pressão alta, com ajustes do médico ou nutricionista.'],
    naoIndicada: ['Não tem contraindicação. Quem tem doença crônica ou restrição alimentar ajusta com o médico ou nutricionista.'],
    dicaComida: 'Prato com metade de verduras e legumes, 1/4 de arroz ou feijão e 1/4 de proteína.',
    marcas: { evitarNome: ULTRA },
    fontes: [['Guia Alimentar para a População Brasileira: 10 anos (Epidemiologia e Serviços de Saúde, 2024)', 'https://www.scielo.br/j/ress/a/jhKxXWFLFL5sRRLqYv4dKrb/']]
  },
  {
    id: 'mediterranea', nome: 'Mediterrânea', resumo: 'Azeite, peixe, grãos, legumes e castanhas. A mais estudada para o coração.',
    oque: 'Inspirada no jeito de comer de países como Grécia, Itália e Espanha: muitos vegetais, grãos integrais, feijões e castanhas, azeite como gordura principal, peixe e frango com frequência, carne vermelha poucas vezes.',
    ciencia: 'É a dieta mais bem avaliada por especialistas há vários anos seguidos. No estudo PREDIMED, com milhares de pessoas com risco de doença do coração, a versão com azeite ou castanhas reduziu infartos e derrames, e também o risco de diabetes tipo 2. Sozinha não emagrece se as porções forem grandes, por isso o app mantém sua meta de calorias.',
    regras: ['Azeite como gordura principal, no lugar de manteiga e margarina.', 'Verduras, legumes e frutas em todas as refeições.', 'Peixe ou frutos do mar pelo menos 2 vezes por semana.', 'Feijão, lentilha ou grão-de-bico quase todo dia.', 'Carne vermelha poucas vezes por mês; frango, ovos e laticínios com moderação.', 'Água como bebida principal.'],
    comer: ['Azeite de oliva', 'Peixes (sardinha, tilápia, salmão, atum)', 'Grão-de-bico, lentilha e feijão', 'Grãos integrais (arroz integral, aveia, pão integral)', 'Castanhas, nozes e amêndoas', 'Frutas, verduras e legumes', 'Iogurte e queijos brancos'],
    evitar: ['Carne vermelha frequente e embutidos', 'Manteiga e margarina em excesso', 'Doces, refrigerante e ultraprocessados', 'Farinha branca em excesso'],
    cuidados: ['Azeite e castanhas são muito calóricos: use as medidas do exemplo (colher, punhado) e anote na Comida.', 'O vinho que aparece em algumas versões é opcional e não precisa entrar.'],
    naoIndicada: ['Quem tem alergia a peixe ou castanhas troca por outras proteínas e gorduras boas.', 'Quem usa anticoagulante (varfarina) fala com o médico antes de aumentar muito as folhas verdes.'],
    dicaComida: 'Prefira peixe, frango, feijões, azeite e castanhas; carne vermelha poucas vezes.',
    marcas: { bom: [G.peixe, G.feijao, G.verdura, G.fruta, G.castanha], evitar: [G.lanche, G.doce], bomNome: /integral|aveia|azeite|iogurte natural|ricota|minas frescal|quinoa|abacate/i, evitarNome: new RegExp(ULTRA.source + '|picanha|costela|cupim|bacon|lingui[cç]a|margarina|manteiga|frito|frita|milanesa', 'i') },
    base: [['Café da manhã', 'Pão de forma integral', 0, 2], ['Café da manhã', 'Queijo minas frescal', 0, 1], ['Café da manhã', 'Tomate', 1, 3], ['Café da manhã', 'Mamão papaia', 0, 1],
      ['Lanche da manhã', 'Banana prata', 0, 1],
      ['Almoço', 'Arroz integral cozido', 0, 4], ['Almoço', 'Grão-de-bico cozido', 0, 3], ['Almoço', 'Peito de frango grelhado', 1, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Tomate', 0, 1], ['Almoço', 'Azeite ou óleo', 2, 1],
      ['Lanche da tarde', 'Laranja', 0, 1], ['Lanche da tarde', 'Nozes', 0, 4],
      ['Jantar', 'Sardinha assada', 0, 3], ['Jantar', 'Batata cozida', 0, 1], ['Jantar', 'Legumes cozidos (abobrinha, chuchu, vagem)', 1, 1], ['Jantar', 'Azeite ou óleo', 0, 2],
      ['Ceia', 'Iogurte natural desnatado', 0, 1]],
    extras: [['Jantar', 'Lentilha cozida', 0, 1], ['Lanche da tarde', 'Iogurte natural desnatado', 0, 1], ['Café da manhã', 'Ovo cozido', 0, 1], ['Almoço', 'Arroz integral cozido', 0, 2],
      ['Ceia', 'Aveia em flocos', 0, 2], ['Lanche da manhã', 'Amêndoa torrada', 0, 10], ['Jantar', 'Batata cozida', 1, 1], ['Café da manhã', 'Pão de forma integral', 0, 1]],
    fontes: [['Diet Review: Mediterranean Diet (Harvard T.H. Chan, The Nutrition Source)', 'https://nutritionsource.hsph.harvard.edu/healthy-weight/diet-reviews/mediterranean-diet/'],
      ['Mediterrânea, DASH e flexitariana no topo do ranking U.S. News 2025 (Morehouse School of Medicine)', 'https://www.msm.edu/RSSFeedArticles/2025/January/2025-Best-Diet.php']]
  },
  {
    id: 'dash', nome: 'DASH (contra a pressão alta)', resumo: 'Muitas frutas, verduras e laticínios magros, com pouco sal.',
    oque: 'Criada por institutos de saúde dos EUA para baixar a pressão arterial. Prato com muitas frutas, verduras, grãos integrais e laticínios com pouca gordura, peixe, frango, feijões e castanhas, e pouco sal, gordura saturada e açúcar.',
    ciencia: 'Reduz a pressão arterial em poucas semanas, e reduzir o sal baixa ainda mais. É uma das três mais bem avaliadas por especialistas, junto com a mediterrânea e a flexitariana. É um bom caminho para quem tem pressão alta ou histórico na família.',
    regras: ['Sal: até 2.300 mg de sódio por dia (cerca de 1 colher de chá de sal), e de preferência 1.500 mg.', 'Frutas: 4 a 5 porções por dia; verduras e legumes: 4 a 5 porções.', 'Laticínios com pouca gordura: 2 a 3 porções por dia.', 'Castanhas, sementes e feijões: 4 a 5 porções por semana.', 'Doces: no máximo 5 por semana.', 'Grãos integrais na maior parte das refeições.'],
    comer: ['Frutas e verduras (banana, laranja, folhas, brócolis)', 'Leite, iogurte e queijo com pouca gordura', 'Arroz integral, aveia e pão integral', 'Peixe, frango e ovos', 'Feijões, castanhas e sementes', 'Temperos naturais (alho, cebola, ervas, limão) no lugar do sal'],
    evitar: ['Sal em excesso, caldo pronto e temperos prontos', 'Embutidos, salgadinhos, enlatados e congelados prontos', 'Carnes gordas e laticínios integrais em excesso', 'Refrigerante e doces'],
    cuidados: ['Leia o sódio nos rótulos: pão, queijo, molho pronto e embutidos somam muito sal.', 'Quem já toma remédio para pressão acompanha a pressão com o médico, porque ela pode baixar.'],
    naoIndicada: ['Quem tem doença renal avançada ou precisa limitar potássio: fale com o médico antes (a dieta tem muito potássio).'],
    dicaComida: 'Fruta em toda refeição, laticínio magro e pouco sal; evite embutidos e temperos prontos.',
    marcas: { bom: [G.fruta, G.verdura, G.feijao, G.castanha, G.peixe], evitar: [G.lanche, G.doce], bomNome: /desnatado|integral|aveia|minas frescal|ricota|iogurte natural|grego zero|frango grelhado|^ovo cozido|tilápia|merluza/i, evitarNome: new RegExp(ULTRA.source + '|presunto|peito de peru|bacon|lingui[cç]a|carne seca|feijoada|parmes|queijo prato|frito|frita|milanesa|ketchup|maionese', 'i') },
    base: [['Café da manhã', 'Leite desnatado', 0, 1], ['Café da manhã', 'Pão de forma integral', 0, 2], ['Café da manhã', 'Queijo minas frescal', 0, 1], ['Café da manhã', 'Banana prata', 0, 1],
      ['Lanche da manhã', 'Maçã', 0, 1],
      ['Almoço', 'Arroz integral cozido', 0, 4], ['Almoço', 'Feijão carioca cozido', 0, 1], ['Almoço', 'Peito de frango grelhado', 1, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 1, 1], ['Almoço', 'Azeite ou óleo', 1, 2],
      ['Lanche da tarde', 'Laranja', 0, 1], ['Lanche da tarde', 'Amendoim torrado', 1, 1],
      ['Jantar', 'Arroz integral cozido', 0, 3], ['Jantar', 'Tilápia grelhada', 0, 1], ['Jantar', 'Brócolis cozido', 1, 1], ['Jantar', 'Tomate', 0, 1],
      ['Ceia', 'Iogurte natural desnatado', 0, 1]],
    extras: [['Lanche da tarde', 'Iogurte natural desnatado', 0, 1], ['Jantar', 'Feijão preto cozido', 1, 1], ['Ceia', 'Aveia em flocos', 0, 2], ['Café da manhã', 'Ovo cozido', 0, 1],
      ['Lanche da manhã', 'Mamão papaia', 0, 1], ['Almoço', 'Arroz integral cozido', 0, 2], ['Jantar', 'Batata-doce cozida', 0, 1], ['Lanche da tarde', 'Morango', 0, 1]],
    fontes: [['Description of the DASH Eating Plan (NHLBI, Institutos Nacionais de Saúde dos EUA)', 'https://www.nhlbi.nih.gov/education/dash-eating-plan'],
      ['Mediterrânea, DASH e flexitariana no topo do ranking U.S. News 2025 (Morehouse School of Medicine)', 'https://www.msm.edu/RSSFeedArticles/2025/January/2025-Best-Diet.php']]
  },
  {
    id: 'jejum', nome: 'Jejum intermitente 16:8', resumo: 'Come dentro de uma janela de 8 horas e fica 16 horas sem comer.', alerta: true,
    oque: 'Não muda tanto o que você come, e sim quando. No formato mais usado, o 16:8, você faz as refeições numa janela de 8 horas (por exemplo, das 12h às 20h) e fica as outras 16 horas só com água, chá ou café sem açúcar. Existe também o 5:2 (dois dias da semana com cerca de 500 a 600 kcal), mas esse o app não usa, porque fica abaixo do mínimo seguro de calorias.',
    ciencia: 'Ajuda quem acha mais fácil comer menos vezes por dia. Num estudo de 12 meses no New England Journal of Medicine (2022), quem fez jejum 16:8 com a mesma meta de calorias perdeu cerca de 8 kg, contra 6,3 kg de quem só contou calorias, e a diferença não foi significativa. Ou seja: emagrece porque ajuda a comer menos, não por mágica. Se ficar com muita fome e exagerar na janela, não funciona.',
    regras: ['Escolha uma janela de 8 horas e mantenha todo dia. Com almoço às 12h: das 12h às 20h. Nos dias de almoço às 14h em casa: das 14h às 22h.', 'Fora da janela: água à vontade, chá ou café sem açúcar. Nada de suco, leite ou balinha.', 'Dentro da janela: as mesmas calorias da sua meta, em 2 ou 3 refeições bem montadas.', 'Coloque proteína em todas as refeições, para chegar na meta mesmo comendo menos vezes.', 'Comece aos poucos: 12 horas de jejum na primeira semana, 14 na segunda e 16 depois.', 'Treino pesado em jejum pode dar tontura: no começo, treine dentro da janela ou logo depois de comer.'],
    comer: ['As mesmas comidas do Guia Alimentar, só que em menos refeições', 'Proteína em todas as refeições (frango, carne magra, ovos, peixe, iogurte)', 'Feijão, verduras e legumes, que dão saciedade', 'Muita água ao longo do dia'],
    evitar: ['Compensar com exageros quando a janela abre', 'Doces e frituras para "aproveitar" a janela', 'Bebidas com calorias fora da janela'],
    cuidados: ['Efeitos comuns no começo: fome, irritação, pouca energia, dificuldade de concentração e sensação de frio.', 'Se sentir tontura, tremor, suor frio ou mal-estar, coma algo e pare o jejum.', 'Com remédio para diabetes ou pressão, o médico precisa ajustar as doses antes.'],
    naoIndicada: ['Grávidas ou mulheres amamentando.', 'Quem tem diabetes e usa insulina ou remédio que baixa a glicose (risco de hipoglicemia), sem acompanhamento médico.', 'Quem tem ou já teve transtorno alimentar (anorexia, bulimia, compulsão).', 'Menores de 18 anos.', 'Quem está abaixo do peso ou tem doença crônica sem liberação do médico.'],
    dicaComida: 'Coma só dentro da sua janela de 8 horas (ex.: 12h às 20h) e ponha proteína em toda refeição.',
    rotina: [['Almoço', 'abre a janela: 12h (ou 14h em casa)'], ['Lanche da tarde', 'no meio da janela: 16h a 17h'], ['Jantar', 'fecha a janela: até 20h (ou 22h se almoçou às 14h)']],
    dicas: ['Fora da janela, beba água à vontade: ajuda a segurar a fome.', 'Se o iogurte antes de dormir faz falta, coma no jantar, como sobremesa.', 'Não pule a janela para compensar um exagero; volte ao normal no dia seguinte.', 'Nos dias de treino puxado, deixe o treino para dentro da janela.'],
    marcas: { evitarNome: ULTRA },
    base: [['Almoço', 'Arroz branco cozido', 0, 5], ['Almoço', 'Feijão carioca cozido', 0, 1], ['Almoço', 'Peito de frango grelhado', 2, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 1, 1], ['Almoço', 'Azeite ou óleo', 1, 2],
      ['Lanche da tarde', 'Iogurte natural desnatado', 0, 1], ['Lanche da tarde', 'Aveia em flocos', 0, 2], ['Lanche da tarde', 'Banana prata', 0, 1], ['Lanche da tarde', 'Ovo cozido', 0, 2],
      ['Jantar', 'Arroz branco cozido', 0, 3], ['Jantar', 'Feijão preto cozido', 1, 1], ['Jantar', 'Patinho grelhado', 1, 1], ['Jantar', 'Brócolis cozido', 1, 1], ['Jantar', 'Maçã', 0, 1]],
    extras: [['Lanche da tarde', 'Queijo minas frescal', 0, 1], ['Jantar', 'Iogurte natural desnatado', 0, 1], ['Lanche da tarde', 'Pão de forma integral', 0, 2], ['Jantar', 'Batata-doce cozida', 0, 1],
      ['Almoço', 'Arroz branco cozido', 0, 2], ['Lanche da tarde', 'Castanha-do-pará', 0, 3], ['Jantar', 'Arroz branco cozido', 0, 2]],
    fontes: [['Calorie Restriction with or without Time-Restricted Eating in Weight Loss (Liu e outros, New England Journal of Medicine, 2022)', 'https://pubmed.ncbi.nlm.nih.gov/35443107/'],
      ['Is intermittent fasting safe? Quem deve evitar (Sharp HealthCare, nutricionista Jamie Degagne)', 'https://www.sharp.com/health-news/is-intermittent-fasting-safe']]
  },
  {
    id: 'lowcarb', nome: 'Low carb (pouco carboidrato)', resumo: 'Menos arroz, pão, massa e doce; mais proteína, verduras e gorduras boas.', alerta: true,
    oque: 'Reduz os carboidratos (arroz, pão, massas, batata, açúcar) e aumenta proteínas, verduras e gorduras boas (azeite, abacate, castanhas). Na versão moderada, ainda entram feijão, frutas e porções pequenas de arroz ou batata.',
    ciencia: 'Emagrece mais nas primeiras semanas (parte é água), mas no longo prazo o resultado é parecido com o de outras dietas. No estudo DIETFITS (JAMA, 2018), com 609 adultos por 12 meses, a versão saudável com pouco carboidrato perdeu cerca de 6 kg e a com pouca gordura, 5,3 kg, sem diferença significativa. No fim do ano, o grupo low carb comia cerca de 30% das calorias em carboidrato. Funciona bem para quem tem mais facilidade de cortar pão, massa e doces.',
    regras: ['Porção pequena de carboidrato por refeição: 2 colheres de arroz, 1 fruta ou 1 fatia de pão integral, em vez de prato cheio.', 'Metade do prato com verduras e legumes, sempre.', 'Proteína em todas as refeições (carne, frango, peixe, ovos, iogurte, queijo).', 'Gorduras boas no lugar do carboidrato: azeite, abacate, castanhas.', 'Corte açúcar, doces, refrigerante, suco e farinha branca.', 'Prefira low carb "saudável": comida de verdade, não bacon e embutidos todo dia.'],
    comer: ['Carnes magras, frango, peixe e ovos', 'Verduras e legumes (folhas, brócolis, abobrinha, couve-flor)', 'Iogurte natural, queijos e ricota', 'Abacate, azeite, castanhas e sementes', 'Feijão e frutas em porções pequenas'],
    evitar: ['Açúcar, doces e refrigerante', 'Pão branco, massas e biscoitos', 'Arroz, batata e mandioca em porção grande', 'Suco, mesmo natural'],
    cuidados: ['Na primeira semana pode dar dor de cabeça, cansaço e intestino preso: beba bastante água e coma verduras.', 'Não exagere em carne gorda, bacon e embutidos; isso piora o colesterol.', 'Com remédio para diabetes, a glicose pode cair: o médico precisa acompanhar.'],
    naoIndicada: ['Quem tem diabetes e usa insulina ou remédio que baixa a glicose, sem acompanhamento médico.', 'Quem tem doença renal: fale com o médico antes de aumentar a proteína.', 'Grávidas ou mulheres amamentando, sem acompanhamento.', 'Quem tem ou já teve transtorno alimentar.'],
    dicaComida: 'Carboidrato em porção pequena; proteína, verduras e gorduras boas no resto do prato.',
    marcas: { bom: [G.carne, G.frango, G.peixe, G.ovo, G.verdura, G.queijo, G.castanha], evitar: [G.pao, G.doce, G.lanche], bomNome: /azeite|abacate|iogurte natural|grego|morango|feij[aã]o carioca|feij[aã]o preto|lentilha/i, evitarNome: new RegExp(ULTRA.source + '|' + DOCE_BEBIDA.source + '|bacon|lingui[cç]a|presunto|frito|frita|milanesa|macarr|lasanha|farofa|farinha|cuscuz|granola|pur[eê]|polenta|tapioca|pizza', 'i') },
    base: [['Café da manhã', 'Ovo mexido', 0, 2], ['Café da manhã', 'Queijo minas frescal', 0, 1], ['Café da manhã', 'Morango', 0, 1],
      ['Lanche da manhã', 'Castanha-do-pará', 0, 3],
      ['Almoço', 'Arroz integral cozido', 0, 2], ['Almoço', 'Feijão carioca cozido', 2, 3], ['Almoço', 'Peito de frango grelhado', 2, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 1, 1], ['Almoço', 'Azeite ou óleo', 2, 1],
      ['Lanche da tarde', 'Iogurte grego zero açúcar', 0, 1], ['Lanche da tarde', 'Chia ou linhaça', 0, 1],
      ['Jantar', 'Patinho grelhado', 1, 1], ['Jantar', 'Abobrinha cozida', 1, 1], ['Jantar', 'Brócolis cozido', 1, 1], ['Jantar', 'Salada de folhas (alface, rúcula, agrião)', 0, 1], ['Jantar', 'Azeite ou óleo', 0, 2],
      ['Ceia', 'Iogurte natural integral', 0, 1]],
    extras: [['Lanche da tarde', 'Abacate', 0, 2], ['Café da manhã', 'Ovo mexido', 0, 1], ['Lanche da manhã', 'Amendoim torrado', 1, 1], ['Jantar', 'Ricota', 0, 1],
      ['Almoço', 'Batata-doce cozida', 0, 1], ['Lanche da tarde', 'Queijo minas frescal', 0, 1], ['Café da manhã', 'Pão de forma integral', 0, 1], ['Jantar', 'Feijão preto cozido', 1, 1]],
    fontes: [['DIETFITS: low fat x low carb por 12 meses (Gardner e outros, JAMA, 2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5839290']]
  },
  {
    id: 'cetogenica', nome: 'Cetogênica (keto)', resumo: 'Quase sem carboidrato (20 a 50 g por dia), com muita gordura. Pede acompanhamento.', alerta: true,
    oque: 'É a low carb mais radical: o carboidrato fica abaixo de 10% das calorias, cerca de 20 a 50 g por dia, para o corpo passar a usar gordura e produzir cetonas. Saem arroz, pão, massas, batata, feijão, açúcar e a maioria das frutas. A base vira carnes, ovos, queijos, abacate, azeite, castanhas e verduras.',
    ciencia: 'Costuma emagrecer rápido no começo (muito disso é água) e corta a fome de algumas pessoas. Em geral, no longo prazo o peso perdido fica parecido com o de dietas menos restritivas, e muita gente não consegue manter. Ela tem contraindicações e interage com remédios de diabetes e pressão, por isso é a que mais pede acompanhamento de médico ou nutricionista.',
    regras: ['Carboidrato abaixo de 20 a 50 g por dia: sem arroz, pão, massas, batata, feijão, açúcar, suco e a maioria das frutas.', 'Proteína moderada em todas as refeições.', 'Gordura como principal fonte de energia: azeite, abacate, castanhas, ovos, queijos.', 'Verduras de folha e legumes com pouco amido à vontade (abobrinha, brócolis, couve-flor).', 'Beba bastante água e não corte o sal de uma vez nas primeiras semanas (o corpo perde mais água e sais).'],
    comer: ['Carnes, frango, peixes e ovos', 'Queijos, iogurte grego sem açúcar', 'Abacate, azeite, coco e castanhas', 'Folhas, brócolis, couve-flor, abobrinha e pepino', 'Morango em pouca quantidade'],
    evitar: ['Arroz, pão, massas, farinhas e biscoitos', 'Batata, mandioca, milho e feijão', 'Açúcar, doces, refrigerante, suco e mel', 'A maioria das frutas (banana, manga, uva)', 'Embutidos (bacon, linguiça, presunto) todo dia'],
    cuidados: ['Nas primeiras semanas é comum a "gripe keto": cansaço, dor de cabeça, náusea e intestino preso.', 'Pode subir o colesterol de algumas pessoas: faça exames antes e depois de alguns meses.', 'Remédios para diabetes (insulina, sulfonilureias e os da família das gliflozinas) e para pressão precisam de ajuste médico antes de começar.', 'Treino pesado fica mais difícil nas primeiras semanas.'],
    naoIndicada: ['Quem tem doença renal, doença do fígado, pancreatite ou problema de vesícula.', 'Quem tem colesterol familiar muito alto (hipercolesterolemia familiar).', 'Quem usa remédio para diabetes ou pressão, sem acompanhamento médico.', 'Grávidas ou mulheres amamentando.', 'Quem tem ou já teve transtorno alimentar, ou está abaixo do peso.', 'Pessoas com doenças raras do metabolismo de gordura.'],
    dicaComida: 'Quase nada de carboidrato: carnes, ovos, queijos, abacate, azeite e verduras.',
    marcas: { bom: [G.carne, G.frango, G.peixe, G.ovo, G.queijo, G.castanha], evitar: [G.arroz, G.pao, G.raiz, G.feijao, G.doce, G.lanche, G.prato, G.cafe, G.fruta], bomNome: /azeite|abacate|grego|salada de folhas|br[oó]colis|couve|abobrinha|pepino|alface|espinafre|morango|coco fresco|manteiga/i, evitarNome: new RegExp(ULTRA.source + '|' + DOCE_BEBIDA.source + '|leite integral|leite desnatado|iogurte de frutas|milanesa|empan|cenoura|beterraba|ab[oó]bora|mandioquinha|ervilha|milho|bacon|lingui[cç]a|presunto|peito de peru|salsicha|mortadela|salame', 'i') },
    base: [['Café da manhã', 'Ovo mexido', 0, 3], ['Café da manhã', 'Queijo muçarela', 0, 2], ['Café da manhã', 'Abacate', 0, 2],
      ['Lanche da manhã', 'Castanha-do-pará', 0, 3],
      ['Almoço', 'Peito de frango grelhado', 2, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Couve-flor cozida', 1, 1], ['Almoço', 'Azeite ou óleo', 2, 1],
      ['Lanche da tarde', 'Iogurte grego tradicional', 0, 1], ['Lanche da tarde', 'Nozes', 0, 3],
      ['Jantar', 'Salmão grelhado', 0, 1], ['Jantar', 'Brócolis cozido', 1, 1], ['Jantar', 'Abobrinha cozida', 1, 1], ['Jantar', 'Azeite ou óleo', 0, 2]],
    extras: [['Ceia', 'Queijo minas frescal', 0, 1], ['Almoço', 'Abacate', 0, 2], ['Lanche da manhã', 'Ovo cozido', 0, 2], ['Jantar', 'Azeite ou óleo', 2, 1], ['Lanche da tarde', 'Amendoim torrado', 1, 1]],
    fontes: [['The ketogenic diet is not for everyone: contraindications, side effects, and drug interactions (Annals of Medicine, 2026)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12777878/'],
      ['DIETFITS: low fat x low carb por 12 meses (Gardner e outros, JAMA, 2018)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5839290']]
  },
  {
    id: 'proteica', nome: 'Rica em proteína (hiperproteica)', resumo: 'Proteína no topo da sua meta em todas as refeições, para segurar a fome e o músculo.',
    oque: 'Mantém a comida do dia a dia, mas com proteína magra em todas as refeições (frango, carne magra, peixe, ovos, iogurte, queijo branco, feijão) e a meta de proteína perto do topo da sua faixa. As calorias continuam as mesmas.',
    ciencia: 'Numa análise de 24 estudos (American Journal of Clinical Nutrition, 2012), quem fez dieta com menos calorias e mais proteína perdeu um pouco mais de peso e de gordura (cerca de 0,8 kg a mais), perdeu menos músculo e, na maioria dos estudos, sentiu menos fome. O benefício é modesto, mas combina muito com quem está treinando.',
    regras: ['Proteína em todas as refeições, inclusive nos lanches.', 'Mire no topo da sua faixa de proteína (aparece no Meu plano).', 'Prefira proteínas magras: peito de frango, patinho, peixe, ovos, iogurte natural, queijo branco, feijão.', 'Mantenha verduras, legumes e frutas; tire calorias de doces e frituras, não da proteína.', 'Espalhe a proteína no dia (20 a 40 g por refeição) em vez de concentrar no jantar.'],
    comer: ['Peito de frango, patinho, tilápia, atum e sardinha', 'Ovos', 'Iogurte natural, iogurte grego e iogurte proteico', 'Queijo minas, ricota e cottage', 'Feijão, lentilha e grão-de-bico', 'Whey protein, se quiser praticidade'],
    evitar: ['Carnes muito gordas e embutidos', 'Frituras e empanados', 'Doces, refrigerante e ultraprocessados'],
    cuidados: ['Beba mais água: mais proteína pede mais líquido.', 'Não tire as verduras e as frutas para caber mais proteína: elas dão fibra e vitaminas.', 'Whey é complemento, não substitui as refeições.'],
    naoIndicada: ['Quem tem doença renal ou perda de função dos rins: só com orientação do médico.', 'Quem tem gota ou ácido úrico alto: fale com o médico sobre as carnes e frutos do mar.'],
    dicaComida: 'Proteína magra em todas as refeições, perto do topo da sua meta de proteína.',
    proteinaAlta: true,
    marcas: { bom: [G.frango, G.peixe, G.ovo, G.feijao, G.verdura], evitar: [G.doce, G.lanche], bomNome: /patinho|alcatra|lagarto|fraldinha|iogurte natural|grego|proteico|whey|minas frescal|ricota|atum|sardinha/i, evitarNome: new RegExp(ULTRA.source + '|bacon|lingui[cç]a|presunto|frito|frita|milanesa|empan|refrigerante comum', 'i') },
    base: [['Café da manhã', 'Pão francês', 0, 1], ['Café da manhã', 'Ovo mexido', 0, 2], ['Café da manhã', 'Queijo minas frescal', 0, 1],
      ['Lanche da manhã', 'Iogurte proteico', 0, 1],
      ['Almoço', 'Arroz branco cozido', 0, 3], ['Almoço', 'Feijão carioca cozido', 0, 1], ['Almoço', 'Peito de frango grelhado', 1, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 1, 1], ['Almoço', 'Azeite ou óleo', 1, 2],
      ['Lanche da tarde', 'Pão de forma integral', 0, 1], ['Lanche da tarde', 'Frango desfiado', 0, 2], ['Lanche da tarde', 'Maçã', 0, 1],
      ['Jantar', 'Arroz branco cozido', 0, 2], ['Jantar', 'Patinho grelhado', 1, 1], ['Jantar', 'Brócolis cozido', 1, 1], ['Jantar', 'Salada de folhas (alface, rúcula, agrião)', 0, 1],
      ['Ceia', 'Iogurte grego zero açúcar', 0, 1]],
    extras: [['Jantar', 'Feijão preto cozido', 1, 1], ['Café da manhã', 'Banana prata', 0, 1], ['Lanche da tarde', 'Frango desfiado', 0, 1], ['Ceia', 'Aveia em flocos', 0, 2], ['Almoço', 'Arroz branco cozido', 0, 2],
      ['Jantar', 'Batata-doce cozida', 0, 1], ['Lanche da tarde', 'Pão de forma integral', 0, 1], ['Lanche da manhã', 'Banana prata', 0, 1], ['Jantar', 'Arroz branco cozido', 0, 2]],
    fontes: [['Effects of energy-restricted high-protein, low-fat compared with standard-protein, low-fat diets (American Journal of Clinical Nutrition, 2012)', 'https://pubmed.ncbi.nlm.nih.gov/23097268/']]
  },
  {
    id: 'vegetariana', nome: 'Vegetariana ou flexitariana', resumo: 'Base de feijões, grãos, ovos e laticínios; carne pouco ou nada.',
    oque: 'Na vegetariana (ovolactovegetariana) saem carnes, frango e peixe, e ficam ovos, leite, iogurte e queijos. A flexitariana é a versão mais flexível: quase tudo de origem vegetal, com carne ou peixe de vez em quando (1 a 2 vezes por semana). As proteínas vêm de feijões, lentilha, grão-de-bico, ovos, laticínios e castanhas.',
    ciencia: 'Vegetarianos costumam ter colesterol, pressão e IMC menores, e uma análise encontrou cerca de 25% menos mortes por doença do coração. A flexitariana está entre as três mais bem avaliadas por especialistas, junto com a mediterrânea e a DASH. Para emagrecer, continua valendo a meta de calorias: pizza, doce e refrigerante também são "vegetarianos".',
    regras: ['Feijão, lentilha ou grão-de-bico em pelo menos 2 refeições por dia.', 'Ovos e laticínios para completar a proteína (vegetariana); na flexitariana, carne ou peixe 1 a 2 vezes por semana.', 'Verduras, legumes e frutas em todas as refeições.', 'Grãos integrais e castanhas todos os dias.', 'Fruta com vitamina C junto das refeições ajuda a absorver o ferro dos vegetais (laranja, acerola, goiaba).'],
    comer: ['Feijões, lentilha, grão-de-bico e ervilha', 'Ovos, leite, iogurte e queijos', 'Arroz integral, aveia, quinoa e pão integral', 'Castanhas, amendoim, chia e linhaça', 'Frutas, verduras e legumes'],
    evitar: ['Ultraprocessados "vegetarianos" (salgadinho, biscoito, congelados prontos)', 'Excesso de queijo, pizza e massas no lugar das proteínas', 'Doces e refrigerante'],
    cuidados: ['Vitamina B12: quem come ovos e laticínios todo dia costuma ter o suficiente; vegano precisa de suplemento. Peça exame de B12 e de ferro ao médico.', 'A meta de proteína é mais difícil de bater: use ovos, iogurte, feijão e, se precisar, whey ou iogurte proteico.', 'Ômega-3: inclua chia, linhaça ou nozes.'],
    naoIndicada: ['Quem tem anemia ou ferritina baixa: só com acompanhamento.', 'Grávidas, mulheres amamentando e crianças: só com nutricionista.'],
    dicaComida: 'Feijões, ovos e laticínios como proteína; carne pouco ou nada.',
    marcas: { bom: [G.feijao, G.verdura, G.fruta, G.castanha, G.leite], evitar: [G.carne, G.frango, G.peixe, G.lanche, G.doce], bomNome: /^ovo|omelete|minas frescal|ricota|integral|aveia|quinoa|tofu|chia/i, evitarNome: new RegExp(ULTRA.source + '|presunto|peito de peru|bacon|feijoada|strogonoff|bolonhesa|escondidinho|carne|frango|sushi|temaki|caldo verde|canja', 'i') },
    base: [['Café da manhã', 'Pão de forma integral', 0, 2], ['Café da manhã', 'Queijo minas frescal', 0, 1], ['Café da manhã', 'Ovo mexido', 0, 1], ['Café da manhã', 'Mamão papaia', 0, 1],
      ['Lanche da manhã', 'Iogurte proteico', 0, 1],
      ['Almoço', 'Arroz integral cozido', 0, 3], ['Almoço', 'Feijão carioca cozido', 0, 1], ['Almoço', 'Grão-de-bico cozido', 0, 3], ['Almoço', 'Ovo cozido', 0, 1], ['Almoço', 'Salada de folhas (alface, rúcula, agrião)', 1, 1], ['Almoço', 'Legumes cozidos (abobrinha, chuchu, vagem)', 1, 1], ['Almoço', 'Azeite ou óleo', 1, 2],
      ['Lanche da tarde', 'Laranja', 0, 1], ['Lanche da tarde', 'Whey protein', 0, 1],
      ['Jantar', 'Arroz integral cozido', 0, 2], ['Jantar', 'Lentilha cozida', 0, 1], ['Jantar', 'Omelete simples', 0, 1], ['Jantar', 'Brócolis cozido', 1, 1], ['Jantar', 'Abóbora cabotiá cozida', 1, 1],
      ['Ceia', 'Iogurte natural desnatado', 0, 1]],
    extras: [['Jantar', 'Ricota', 0, 2], ['Ceia', 'Chia ou linhaça', 0, 1], ['Lanche da tarde', 'Pasta de amendoim', 0, 1], ['Café da manhã', 'Queijo minas frescal', 0, 1],
      ['Almoço', 'Arroz integral cozido', 0, 2], ['Ceia', 'Aveia em flocos', 0, 2], ['Lanche da manhã', 'Banana prata', 0, 1]],
    fontes: [['Becoming a vegetarian (Harvard Health Publishing)', 'https://www.health.harvard.edu/staying-healthy/becoming-a-vegetarian'],
      ['Mediterrânea, DASH e flexitariana no topo do ranking U.S. News 2025 (Morehouse School of Medicine)', 'https://www.msm.edu/RSSFeedArticles/2025/January/2025-Best-Diet.php']]
  }
];
const dieta = id => DIETAS.find(d => d.id === id);

// Dieta atual = o último registro "Dieta escolhida" da aba Saude (cada pessoa vê só o dela). Sem registro: Guia Alimentar.
function dietaDe(saude) {
  const l = (saude || []).map((s, n) => ({ ...s, n })).filter(s => s.tipo === 'Dieta escolhida' && dieta(String(s.texto)))
    .sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : a.n - b.n);
  const u = l[l.length - 1];
  return u ? { d: dieta(String(u.texto)), desde: u.data, escolhida: true } : { d: dieta('padrao'), desde: '', escolhida: false };
}
const minhaDieta = async () => dietaDe(await DADOS.ler('Saude'));
const escolherDieta = d => DADOS.add('Saude', { data: hoje(), hora: '', tipo: 'Dieta escolhida', texto: d.id, obs: d.nome, valor1: '', valor2: '' });

// Marca de cada alimento na tela Comida: combina com a dieta, pede para evitar, ou nada.
function marcaDieta(d, a) {
  if (!d || !d.marcas || a.meu) return '';
  const m = d.marcas;
  if (m.evitarNome && m.evitarNome.test(a.nome)) return 'evitar';
  if (m.bomNome && m.bomNome.test(a.nome)) return 'bom';
  if ((m.evitar || []).includes(a.grupo)) return 'evitar';
  if ((m.bom || []).includes(a.grupo)) return 'bom';
  return '';
}
const marcaHtml = (d, a) => ({ bom: '<em class="tag ok">combina</em>', evitar: '<em class="tag ev">evitar</em>' }[marcaDieta(d, a)] || '');

// Exemplo de dia da dieta na meta de calorias da pessoa (o Guia Alimentar usa o cardápio do Meu plano).
function cardapioDieta(d, alvo) {
  if (!d || !d.base) return cardapioPlano(alvo);
  const rotina = d.rotina || ROTINA;
  return cardapioPlano(alvo, d.base, d.extras || [], rotina);
}
