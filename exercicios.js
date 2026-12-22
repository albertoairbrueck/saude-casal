// Catálogo de treinos. "video" fica vazio até o link ser aprovado (YouTube ou arquivo .mp4).
// A coluna "video" da aba Exercicios da planilha, quando preenchida, substitui o valor daqui.
const CATEGORIAS = [
  { id: 'pilates', nome: 'Pilates', cor: '#c46b8c', desc: 'Aulas de corpo todo (full body) da Madeleine Abeid' },
  { id: 'yoga', nome: 'Yoga', cor: '#7a6bc4', desc: 'Posições básicas para flexibilidade e respiração' },
  { id: 'calistenia', nome: 'Calistenia em casa', cor: '#3b5bdb', desc: 'Peso do corpo, sem equipamento' },
  { id: 'boxe', nome: 'Boxe em casa', cor: '#c4552f', desc: 'Golpes e esquivas no ar (shadow boxing)' },
  { id: 'muaythai', nome: 'Muay Thai em casa', cor: '#b08a1e', desc: 'Chutes, joelhadas e cotoveladas no ar' },
  { id: 'alongamento', nome: 'Alongamento', cor: '#7b5b43', desc: 'Alongamento guiado para o fim do treino, com vídeo de cada movimento' }
];

// id, categoria, nome, segundos, kcal por minuto (estimativa), passos, video
const EXERCICIOS = [
  // Yoga
  ['yog-montanha', 'yoga', 'Montanha (Tadasana)', 30, 2, ['Em pé, pés juntos ou na largura do quadril.', 'Braços ao lado do corpo, ombros relaxados.', 'Cresça pelo topo da cabeça e respire fundo.']],
  ['yog-gatovaca', 'yoga', 'Gato-vaca', 45, 3, ['Em quatro apoios.', 'Inspire afundando a coluna e olhando para frente (vaca).', 'Solte o ar arredondando as costas (gato).']],
  ['yog-cao', 'yoga', 'Cachorro olhando para baixo', 40, 3, ['De quatro apoios, suba o quadril.', 'Forme um V invertido, calcanhares em direção ao chão.', 'Pode dobrar um pouco os joelhos.']],
  ['yog-guerreiro1', 'yoga', 'Guerreiro I', 40, 3, ['Um pé à frente com joelho dobrado, outro atrás.', 'Quadril virado para frente.', 'Braços para cima. Troque de lado na metade.']],
  ['yog-guerreiro2', 'yoga', 'Guerreiro II', 40, 3, ['Pernas afastadas, pé da frente apontando para frente.', 'Dobre o joelho da frente sobre o tornozelo.', 'Braços abertos na altura dos ombros. Troque de lado na metade.']],
  ['yog-arvore', 'yoga', 'Árvore', 40, 2, ['Em pé, apoie a sola de um pé na panturrilha ou na coxa (nunca no joelho).', 'Mãos juntas no peito ou para cima.', 'Olhe um ponto fixo. Troque de lado na metade.']],
  ['yog-cobra', 'yoga', 'Cobra', 30, 2, ['De barriga para baixo, mãos ao lado do peito.', 'Suba o peito devagar, cotovelos perto do corpo.', 'Ombros longe das orelhas.']],
  ['yog-crianca', 'yoga', 'Postura da criança', 45, 1, ['Sente sobre os calcanhares.', 'Leve o tronco à frente e a testa ao chão.', 'Braços à frente ou ao lado do corpo. Relaxe.']],
  // Calistenia
  ['cal-polichinelo', 'calistenia', 'Polichinelo', 40, 8, ['Salte abrindo pernas e braços.', 'Salte fechando.', 'Sem impacto: abra uma perna de cada vez.']],
  ['cal-agachamento', 'calistenia', 'Agachamento', 40, 6, ['Pés na largura dos ombros.', 'Desça o quadril para trás como se fosse sentar.', 'Joelhos na direção dos pés, costas retas.']],
  ['cal-flexao', 'calistenia', 'Flexão (joelhos ou completa)', 40, 7, ['Mãos um pouco além da largura dos ombros.', 'Desça o peito em linha reta.', 'Iniciante: apoie os joelhos.']],
  ['cal-afundo', 'calistenia', 'Afundo alternado', 40, 6, ['Dê um passo à frente.', 'Desça até os dois joelhos ficarem a 90°.', 'Volte e troque de perna.']],
  ['cal-mergulho', 'calistenia', 'Mergulho na cadeira (tríceps)', 30, 5, ['Mãos na beira de uma cadeira firme, atrás do corpo.', 'Dobre os cotovelos para trás, descendo o quadril.', 'Suba esticando os braços.']],
  ['cal-escalador', 'calistenia', 'Escalador (mountain climber)', 30, 9, ['Posição de prancha com braços esticados.', 'Traga um joelho em direção ao peito.', 'Alterne as pernas num ritmo constante.']],
  ['cal-superman', 'calistenia', 'Superman', 30, 4, ['De barriga para baixo, braços à frente.', 'Tire braços, peito e pernas do chão.', 'Segure 2 segundos e desça.']],
  ['cal-prancha', 'calistenia', 'Prancha', 40, 5, ['Antebraços no chão, corpo reto.', 'Contraia abdômen e glúteos.', 'Não deixe o quadril cair.']],
  // Boxe
  ['box-guarda', 'boxe', 'Base e guarda', 30, 4, ['Pés afastados, pé esquerdo à frente (destros).', 'Joelhos levemente dobrados, peso no meio.', 'Mãos fechadas protegendo o rosto, cotovelos perto do corpo.']],
  ['box-jab', 'boxe', 'Jab', 40, 7, ['Da guarda, estique o braço da frente direto.', 'Gire o punho no final.', 'Volte rápido para a guarda.']],
  ['box-direto', 'boxe', 'Direto', 40, 8, ['Soque com a mão de trás, reta.', 'Gire o quadril e o pé de trás.', 'Volte para a guarda.']],
  ['box-gancho', 'boxe', 'Gancho', 40, 8, ['Braço dobrado a 90°, na altura do ombro.', 'Gire o tronco e o pé, levando o punho em arco.', 'Volte para a guarda.']],
  ['box-uppercut', 'boxe', 'Uppercut', 40, 8, ['Dobre um pouco os joelhos.', 'Soque de baixo para cima, punho virado para você.', 'Use as pernas e o quadril.']],
  ['box-esquiva', 'boxe', 'Esquiva e pêndulo', 40, 6, ['Na guarda, flexione os joelhos.', 'Desça o tronco em U, de um lado para o outro.', 'Mantenha as mãos no rosto.']],
  ['box-combo', 'boxe', 'Combinação jab-direto-gancho', 60, 9, ['Jab, direto, gancho.', 'Volte à guarda e repita.', 'Mexa os pés entre as séries.']],
  ['box-shadow', 'boxe', 'Shadow boxing livre', 60, 9, ['Mova-se na base, trocando de direção.', 'Misture golpes e esquivas.', 'Respire soltando o ar a cada golpe.']],
  // Muay Thai
  ['mt-guarda', 'muaythai', 'Base e guarda do Muay Thai', 30, 4, ['Pés na largura do quadril, mais de frente que no boxe.', 'Peso um pouco na perna de trás.', 'Mãos altas, na altura da testa.']],
  ['mt-teep', 'muaythai', 'Teep (chute frontal)', 40, 8, ['Suba o joelho da frente.', 'Empurre com a sola do pé para frente.', 'Volte o pé para a base.']],
  ['mt-circular', 'muaythai', 'Chute circular', 40, 9, ['Gire na ponta do pé de apoio.', 'Chute com a canela, girando o quadril.', 'Braço do mesmo lado desce para dar impulso. Troque de lado na metade.']],
  ['mt-joelhada', 'muaythai', 'Joelhada', 40, 9, ['Mãos à frente, como se segurasse a nuca do adversário.', 'Leve o joelho para frente e para cima, empurrando o quadril.', 'Alterne as pernas.']],
  ['mt-cotovelada', 'muaythai', 'Cotovelada', 40, 7, ['Braço dobrado, mão perto do ombro.', 'Gire o tronco levando o cotovelo na horizontal.', 'Alterne os lados.']],
  ['mt-combo', 'muaythai', 'Combinação jab-direto-chute', 60, 10, ['Jab, direto e chute circular com a perna de trás.', 'Volte à guarda.', 'Repita trocando o lado do chute na metade.']],
  ['mt-shadow', 'muaythai', 'Shadow livre de Muay Thai', 60, 10, ['Mova-se na base.', 'Misture socos, chutes, joelhadas e cotoveladas.', 'Ritmo constante, sem prender a respiração.']],
  // Alongamento (vídeos próprios em videos/, animação em loop de cada movimento)
  ['alo-pescoco', 'alongamento', 'Pescoço para os lados', 40, 2, ['Em pé, ombros relaxados.', 'Incline a cabeça levando a orelha em direção ao ombro.', 'Segure, volte ao centro e faça para o outro lado.'], 'videos/alo-pescoco.mp4?v=2'],
  ['alo-ombro', 'alongamento', 'Ombro com braço cruzado', 40, 2, ['Leve um braço esticado na frente do peito.', 'Com a outra mão, puxe o braço perto do cotovelo.', 'Ombros baixos. Troque de lado na metade.'], 'videos/alo-ombro.mp4?v=2'],
  ['alo-triceps', 'alongamento', 'Tríceps atrás da cabeça', 40, 2, ['Levante um braço e dobre o cotovelo, com a mão atrás da cabeça.', 'Com a outra mão, puxe o cotovelo de leve.', 'Troque de lado na metade.'], 'videos/alo-triceps.mp4?v=2'],
  ['alo-lateral', 'alongamento', 'Inclinação lateral do tronco', 40, 2, ['Pés na largura do quadril.', 'Leve um braço por cima da cabeça e incline o tronco para o lado.', 'Volte ao centro e faça para o outro lado.'], 'videos/alo-lateral.mp4?v=2'],
  ['alo-quadriceps', 'alongamento', 'Quadríceps em pé', 40, 2, ['Em pé, dobre um joelho levando o calcanhar ao glúteo.', 'Segure o tornozelo, com os joelhos juntos.', 'Use o outro braço ou uma parede para se equilibrar. Troque de perna na metade.'], 'videos/alo-quadriceps.mp4?v=2'],
  ['alo-posterior', 'alongamento', 'Posterior da coxa sentado', 40, 2, ['Sente com as pernas esticadas à frente.', 'Incline o tronco à frente a partir do quadril, com as costas retas.', 'Leve as mãos em direção aos pés, sem forçar.'], 'videos/alo-posterior.mp4?v=2'],
  ['alo-panturrilha', 'alongamento', 'Panturrilha em afundo', 40, 2, ['Dê um passo à frente e dobre o joelho da frente.', 'Perna de trás esticada, com o calcanhar no chão.', 'Mãos no joelho da frente. Troque de perna na metade.'], 'videos/alo-panturrilha.mp4?v=2'],
  ['alo-joelho', 'alongamento', 'Joelho ao peito deitado', 40, 2, ['Deite de costas com as pernas esticadas.', 'Abrace um joelho e puxe em direção ao peito.', 'Respire fundo. Troque de perna na metade.'], 'videos/alo-joelho.mp4?v=2']
].map(([id, categoria, nome, segundos, kcal_min, passos, video]) => ({ id, categoria, nome, segundos, kcal_min, passos, video: video || '' }));

// Aulas em sequência (aula guiada): exercícios com descanso entre eles, repetidos em "voltas".
const AULAS = [
  { id: 'yog-manha', categoria: 'yoga', nome: 'Yoga para acordar', nivel: 'Iniciante', descanso: 5, voltas: 2,
    itens: ['yog-montanha', 'yog-gatovaca', 'yog-cao', 'yog-guerreiro1', 'yog-guerreiro2', 'yog-arvore', 'yog-crianca'] },
  { id: 'yog-relax', categoria: 'yoga', nome: 'Yoga para relaxar', nivel: 'Iniciante', descanso: 5, voltas: 2,
    itens: ['yog-gatovaca', 'yog-cobra', 'yog-cao', 'yog-crianca'] },
  { id: 'cal-ini', categoria: 'calistenia', nome: 'Corpo todo sem equipamento', nivel: 'Iniciante', descanso: 20, voltas: 2,
    itens: ['cal-polichinelo', 'cal-agachamento', 'cal-flexao', 'cal-afundo', 'cal-superman', 'cal-prancha'] },
  { id: 'cal-hiit', categoria: 'calistenia', nome: 'Circuito queima', nivel: 'Intermediário', descanso: 15, voltas: 2,
    itens: ['cal-polichinelo', 'cal-escalador', 'cal-agachamento', 'cal-mergulho', 'cal-flexao', 'cal-escalador', 'cal-prancha'] },
  { id: 'box-ini', categoria: 'boxe', nome: 'Primeiros golpes de boxe', nivel: 'Iniciante', descanso: 20, voltas: 2,
    itens: ['box-guarda', 'box-jab', 'box-direto', 'box-gancho', 'box-uppercut', 'box-esquiva'] },
  { id: 'box-cardio', categoria: 'boxe', nome: 'Boxe cardio', nivel: 'Intermediário', descanso: 15, voltas: 2,
    itens: ['box-guarda', 'box-combo', 'box-esquiva', 'box-shadow', 'box-combo', 'box-shadow'] },
  { id: 'mt-ini', categoria: 'muaythai', nome: 'Primeiros golpes de Muay Thai', nivel: 'Iniciante', descanso: 20, voltas: 2,
    itens: ['mt-guarda', 'mt-teep', 'mt-circular', 'mt-joelhada', 'mt-cotovelada'] },
  { id: 'mt-cardio', categoria: 'muaythai', nome: 'Muay Thai cardio', nivel: 'Intermediário', descanso: 15, voltas: 2,
    itens: ['mt-guarda', 'mt-combo', 'mt-joelhada', 'mt-shadow', 'mt-combo', 'mt-shadow'] },
  { id: 'alo-pos', categoria: 'alongamento', nome: 'Alongamento pós-treino', nivel: 'Alongamento', descanso: 5, voltas: 1,
    itens: ['alo-pescoco', 'alo-ombro', 'alo-triceps', 'alo-lateral', 'alo-quadriceps', 'alo-posterior', 'alo-panturrilha', 'alo-joelho'] }
];
AULAS.forEach(a => { a.sequencia = Array(a.voltas || 1).fill(a.itens).flat(); });

// O alongamento do fim de cada aula do plano é a aula guiada acima (vídeos próprios), no lugar dos vídeos do YouTube.
const ALONGAMENTO_POS = (() => {
  const a = AULAS.find(x => x.id === 'alo-pos');
  const seg = a.sequencia.reduce((t, i) => t + EXERCICIOS.find(e => e.id === i).segundos, 0) + a.descanso * (a.sequencia.length - 1);
  return { id: a.id, categoria: a.categoria, nome: a.nome, canal: 'Better Every Day', minutos: Math.round(seg / 60), nivel: 'Alongamento', kcal_min: 2, video: '', aulaGuiada: true };
})();

// Aulas completas do YouTube para fazer junto (em casa, sem equipamento), até ~30 min, aprovadas em 16/12/2026.
// Cada tema tem 5 aulas por nível (uma por dia, 5 dias por semana), mais uma de aquecimento. O alongamento final é a aula guiada 'alo-pos'.
// A coluna "video" da aba Exercicios, na linha com o mesmo id, pode trocar o vídeo de uma aula.
// id, categoria, nome, canal, minutos, nível, kcal por minuto (estimativa), video
const VIDEOAULAS = [
  ['va-pma-ini1', 'pilates', 'Pilates corpo todo diário (10 min)', 'Madeleine Abeid (em inglês)', 11, 'Iniciante', 4, 'https://www.youtube.com/watch?v=MM39i6PCVzo'],
  ['va-pma-ini2', 'pilates', 'Pilates corpo todo sem equipamento (15 min)', 'Madeleine Abeid (em inglês)', 14, 'Iniciante', 4, 'https://www.youtube.com/watch?v=4gDGTPc5hvk'],
  ['va-pma-ini3', 'pilates', 'Pilates corpo todo: alongar e tonificar', 'Madeleine Abeid (em inglês)', 16, 'Iniciante', 4, 'https://www.youtube.com/watch?v=_ptemp00a3w'],
  ['va-pma-ini4', 'pilates', 'Pilates corpo todo do dia a dia', 'Madeleine Abeid (em inglês)', 16, 'Iniciante', 4, 'https://www.youtube.com/watch?v=8qCusgXXO0w'],
  ['va-pma-ini5', 'pilates', 'Pilates corpo todo: tonificar e fortalecer', 'Madeleine Abeid (em inglês)', 17, 'Iniciante', 4, 'https://www.youtube.com/watch?v=-CSltO87FgY'],
  ['va-pma-int1', 'pilates', 'Pilates corpo todo: esculpir e alongar', 'Madeleine Abeid (em inglês)', 15, 'Intermediário', 5, 'https://www.youtube.com/watch?v=vapwYOBndTY'],
  ['va-pma-int2', 'pilates', 'Pilates corpo todo em casa (15 min)', 'Madeleine Abeid (em inglês)', 15, 'Intermediário', 5, 'https://www.youtube.com/watch?v=DjqrPapge0s'],
  ['va-pma-int3', 'pilates', 'Pilates corpo todo: tonificar, alongar e fortalecer', 'Madeleine Abeid (em inglês)', 17, 'Intermediário', 5, 'https://www.youtube.com/watch?v=yj6w9AXnQuU'],
  ['va-pma-int4', 'pilates', 'Pilates corpo todo sem repetições (20 min)', 'Madeleine Abeid (em inglês)', 18, 'Intermediário', 5, 'https://www.youtube.com/watch?v=dRKWsuj_44o'],
  ['va-pma-int5', 'pilates', 'Pilates corpo todo: plano de 1 mês, dia 1', 'Madeleine Abeid (em inglês)', 16, 'Intermediário', 5, 'https://www.youtube.com/watch?v=pFPP_f8TqHw'],
  ['va-pma-ava1', 'pilates', 'Pilates corpo todo: definir e tonificar (20 min)', 'Madeleine Abeid (em inglês)', 20, 'Avançado', 6, 'https://www.youtube.com/watch?v=Y9ouar2wzIc'],
  ['va-pma-ava2', 'pilates', 'Pilates corpo todo sem repetições (22 min)', 'Madeleine Abeid (em inglês)', 22, 'Avançado', 6, 'https://www.youtube.com/watch?v=PyMwNMxTyFU'],
  ['va-pma-ava3', 'pilates', 'Pilates corpo todo: desafio de 2 semanas, dia 8', 'Madeleine Abeid (em inglês)', 24, 'Avançado', 6, 'https://www.youtube.com/watch?v=4KdaTvrzdz4'],
  ['va-pma-ava4', 'pilates', 'Pilates HIIT corpo todo (30 min)', 'Madeleine Abeid (em inglês)', 25, 'Avançado', 6, 'https://www.youtube.com/watch?v=DBWcmTttgvM'],
  ['va-pma-ava5', 'pilates', 'Pilates corpo todo: esculpir (30 min)', 'Madeleine Abeid (em inglês)', 28, 'Avançado', 6, 'https://www.youtube.com/watch?v=l42RFgW8axU'],
  ['va-yog-aqu1', 'yoga', 'Rotina matinal: alongamento e mobilidade', 'Renato Batista', 11, 'Aquecimento', 3, 'https://www.youtube.com/watch?v=CS0UOeyLKNA'],
  ['va-yog-ini1', 'yoga', 'Yoga para quem nunca praticou', 'Pri Leite Yoga', 13, 'Iniciante', 3, 'https://www.youtube.com/watch?v=OuCvUDVoX3M'],
  ['va-yog-ini2', 'yoga', 'Yoga para quem nunca praticou 2: posturas em pé', 'Pri Leite Yoga', 15, 'Iniciante', 3, 'https://www.youtube.com/watch?v=cClJ0waA8e0'],
  ['va-yog-ini3', 'yoga', 'Yoga simples e fácil para todos', 'Pri Leite Yoga', 15, 'Iniciante', 3, 'https://www.youtube.com/watch?v=zm1fivI4QFE'],
  ['va-yog-ini4', 'yoga', 'Yoga para iniciantes: sinta-se muito bem', 'Pri Leite Yoga', 17, 'Iniciante', 3, 'https://www.youtube.com/watch?v=TPj5V0qXV8Y'],
  ['va-yog-ini5', 'yoga', 'Yoga para iniciantes, fácil e acessível', 'Pri Leite Yoga', 21, 'Iniciante', 3, 'https://www.youtube.com/watch?v=t7P-dJkRUG8'],
  ['va-yog-int1', 'yoga', 'Yoga intermediário: melhor que café', 'Pri Leite Yoga', 22, 'Intermediário', 4, 'https://www.youtube.com/watch?v=5uDNV4RZFe4'],
  ['va-yog-int2', 'yoga', 'Power Yoga redondinha (20 min)', 'Pri Leite Yoga', 22, 'Intermediário', 4, 'https://www.youtube.com/watch?v=aqvILooTckg'],
  ['va-yog-int3', 'yoga', 'Energize e alongue com Yoga Flow', 'Pri Leite Yoga', 31, 'Intermediário', 4, 'https://www.youtube.com/watch?v=s1MvoRr94GM'],
  ['va-yog-int4', 'yoga', 'Power Yoga redondinha (30 min)', 'Pri Leite Yoga', 32, 'Intermediário', 4, 'https://www.youtube.com/watch?v=EVUD20OTfeU'],
  ['va-yog-int5', 'yoga', 'Power Yoga intermediário', 'Pri Leite Yoga', 33, 'Intermediário', 4, 'https://www.youtube.com/watch?v=SYJtLGrod7Y'],
  ['va-yog-ava1', 'yoga', 'Yoga para fortalecer braços e abdômen', 'Pri Leite Yoga', 26, 'Avançado', 5, 'https://www.youtube.com/watch?v=sdfbkun0u1g'],
  ['va-yog-ava2', 'yoga', 'Voe para fora da zona de conforto', 'Pri Leite Yoga', 25, 'Avançado', 5, 'https://www.youtube.com/watch?v=JI3c0Gj8G38'],
  ['va-yog-ava3', 'yoga', 'Yoga para sair da zona de conforto', 'Pri Leite Yoga', 25, 'Avançado', 5, 'https://www.youtube.com/watch?v=W2Pc2jFWgWE'],
  ['va-yog-ava4', 'yoga', 'Power Yoga detox', 'Pri Leite Yoga', 31, 'Avançado', 5, 'https://www.youtube.com/watch?v=q8eY0S0Hvbs'],
  ['va-yog-ava5', 'yoga', 'Yoga de força e equilíbrio', 'Pri Leite Yoga', 32, 'Avançado', 5, 'https://www.youtube.com/watch?v=d3yRp4wJMz4'],
  ['va-cal-aqu1', 'calistenia', 'Aquecimento das articulações antes do treino', 'Dr. Rodrigo Lopes', 9, 'Aquecimento', 4, 'https://www.youtube.com/watch?v=3JEdmtr30nw'],
  ['va-cal-ini1', 'calistenia', 'Calistenia para iniciantes, faça junto', 'LH Calistenia & Fitness', 14, 'Iniciante', 6, 'https://www.youtube.com/watch?v=KSIvwKlOL00'],
  ['va-cal-ini2', 'calistenia', 'Corpo todo para iniciantes', 'LH Calistenia & Fitness', 16, 'Iniciante', 6, 'https://www.youtube.com/watch?v=MWhzpaFI_Rw'],
  ['va-cal-ini3', 'calistenia', 'Iniciantes sem equipamento (19 min)', 'LH Calistenia & Fitness', 19, 'Iniciante', 6, 'https://www.youtube.com/watch?v=6_R1HrzHtNg'],
  ['va-cal-ini4', 'calistenia', 'Peito, ombros e tríceps para iniciantes', 'LH Calistenia & Fitness', 20, 'Iniciante', 6, 'https://www.youtube.com/watch?v=ylgTJluMlTE'],
  ['va-cal-ini5', 'calistenia', 'Iniciantes sem equipamento (23 min)', 'LH Calistenia & Fitness', 23, 'Iniciante', 6, 'https://www.youtube.com/watch?v=v9kK9qzBa_0'],
  ['va-cal-int1', 'calistenia', 'Calistenia para intermediários', 'LH Calistenia & Fitness', 14, 'Intermediário', 7, 'https://www.youtube.com/watch?v=dUOR3mbeGAw'],
  ['va-cal-int2', 'calistenia', 'Corpo todo intermediário sem equipamento', 'LH Calistenia & Fitness', 14, 'Intermediário', 7, 'https://www.youtube.com/watch?v=xbiofmSdOwU'],
  ['va-cal-int3', 'calistenia', 'Peito, ombro e tríceps intermediário (22 min)', 'LH Calistenia & Fitness', 22, 'Intermediário', 7, 'https://www.youtube.com/watch?v=46jfhtxhMIs'],
  ['va-cal-int4', 'calistenia', 'Peito, ombros e tríceps intermediário (23 min)', 'LH Calistenia & Fitness', 23, 'Intermediário', 7, 'https://www.youtube.com/watch?v=donAJPkobiI'],
  ['va-cal-int5', 'calistenia', 'Treino intermediário (28 min)', 'LH Calistenia & Fitness', 28, 'Intermediário', 7, 'https://www.youtube.com/watch?v=2x7b0Ra1bSk'],
  ['va-cal-ava1', 'calistenia', 'Treino avançado de calistenia', 'LH Calistenia & Fitness', 19, 'Avançado', 8, 'https://www.youtube.com/watch?v=exBZmpwCSrM'],
  ['va-cal-ava2', 'calistenia', 'Calistenia para avançados', 'LH Calistenia & Fitness', 26, 'Avançado', 8, 'https://www.youtube.com/watch?v=bgmqAWR0GtA'],
  ['va-cal-ava3', 'calistenia', 'Avançado: peito, tríceps e ombros', 'LH Calistenia & Fitness', 28, 'Avançado', 8, 'https://www.youtube.com/watch?v=gSq2vmaL5Us'],
  ['va-cal-ava4', 'calistenia', 'Avançado: tríceps, ombros e peito', 'LH Calistenia & Fitness', 30, 'Avançado', 8, 'https://www.youtube.com/watch?v=VMJDpPNSqOc'],
  ['va-cal-ava5', 'calistenia', 'Treino avançado para pernas', 'LH Calistenia & Fitness', 30, 'Avançado', 8, 'https://www.youtube.com/watch?v=MHCmz1AIies'],
  ['va-box-aqu1', 'boxe', 'Aquecimento para fazer antes de todo treino', 'Carol Borba', 9, 'Aquecimento', 4, 'https://www.youtube.com/watch?v=UQdxRb1nflY'],
  ['va-box-ini1', 'boxe', 'Boxe para iniciantes em casa', 'Esquiva Falando', 22, 'Iniciante', 8, 'https://www.youtube.com/watch?v=Gwv8PkU5spc'],
  ['va-box-ini2', 'boxe', 'Treino de boxe em casa para iniciantes', 'Esquiva Falando', 24, 'Iniciante', 8, 'https://www.youtube.com/watch?v=KihTzQXkoWw'],
  ['va-box-ini3', 'boxe', 'Aula de sombra direcionada', 'Esquiva Falando', 12, 'Iniciante', 8, 'https://www.youtube.com/watch?v=uLJ6uVdZzlo'],
  ['va-box-ini4', 'boxe', 'Aula de movimentação (footwork)', 'Esquiva Falando', 17, 'Iniciante', 8, 'https://www.youtube.com/watch?v=UXGRMk07-r0'],
  ['va-box-ini5', 'boxe', 'Circuito funcional para boxe', 'Esquiva Falando', 29, 'Iniciante', 8, 'https://www.youtube.com/watch?v=EtYTWVKiZ9Y'],
  ['va-box-int1', 'boxe', 'Shadow boxing HIIT', 'NateBowerFitness (em inglês)', 19, 'Intermediário', 9, 'https://www.youtube.com/watch?v=adWg9R21-S4'],
  ['va-box-int2', 'boxe', 'Boxe em ritmo crescente', 'NateBowerFitness (em inglês)', 22, 'Intermediário', 9, 'https://www.youtube.com/watch?v=A4iPtIARM9Q'],
  ['va-box-int3', 'boxe', 'Shadow boxing para acompanhar', 'NateBowerFitness (em inglês)', 22, 'Intermediário', 9, 'https://www.youtube.com/watch?v=dW0SRTg0sxk'],
  ['va-box-int4', 'boxe', 'Shadow boxing para ganhar fôlego', 'NateBowerFitness (em inglês)', 25, 'Intermediário', 9, 'https://www.youtube.com/watch?v=meKaKjjIAZY'],
  ['va-box-int5', 'boxe', 'Shadow boxing para entrar em forma', 'NateBowerFitness (em inglês)', 29, 'Intermediário', 9, 'https://www.youtube.com/watch?v=12rCpL7yENg'],
  ['va-box-ava1', 'boxe', 'Shadow boxing para queimar gordura', 'NateBowerFitness (em inglês)', 22, 'Avançado', 10, 'https://www.youtube.com/watch?v=zeSjdkzDoeo'],
  ['va-box-ava2', 'boxe', 'Shadow boxing HIIT intenso', 'NateBowerFitness (em inglês)', 24, 'Avançado', 10, 'https://www.youtube.com/watch?v=ov5bY2bUt5I'],
  ['va-box-ava3', 'boxe', 'Sessão intensa de shadow boxing', 'NateBowerFitness (em inglês)', 25, 'Avançado', 10, 'https://www.youtube.com/watch?v=9Yzke26tOXU'],
  ['va-box-ava4', 'boxe', 'Shadow boxing e condicionamento', 'NateBowerFitness (em inglês)', 29, 'Avançado', 10, 'https://www.youtube.com/watch?v=PGahzFwL5c0'],
  ['va-box-ava5', 'boxe', 'Shadow boxing corpo todo com pernas', 'NateBowerFitness (em inglês)', 29, 'Avançado', 10, 'https://www.youtube.com/watch?v=rZ-axTJLgfQ'],
  ['va-mt-aqu1', 'muaythai', 'Aquecimento de Muay Thai com sombra', 'Sean Fagan (em inglês)', 6, 'Aquecimento', 4, 'https://www.youtube.com/watch?v=DsziF16R5Rw'],
  ['va-mt-ini1', 'muaythai', 'Muay Thai, treino completo: aula 1', 'Cerrado MMA TV', 27, 'Iniciante', 8, 'https://www.youtube.com/watch?v=ir7RI5L8LLc'],
  ['va-mt-ini2', 'muaythai', 'Muay Thai, treino completo: aula 2', 'Cerrado MMA TV', 26, 'Iniciante', 8, 'https://www.youtube.com/watch?v=O29vg6PGycY'],
  ['va-mt-ini3', 'muaythai', 'Muay Thai em casa sem equipamento', 'Klauzen Esportes e Pedro Nicolau', 20, 'Iniciante', 8, 'https://www.youtube.com/watch?v=KePYxWykBRU'],
  ['va-mt-ini4', 'muaythai', 'Sombra de Muay Thai para iniciantes', 'Sean Fagan (em inglês)', 11, 'Iniciante', 8, 'https://www.youtube.com/watch?v=zMksE9OKvTM'],
  ['va-mt-ini5', 'muaythai', '10 exercícios de sombra para iniciantes', 'Sean Fagan (em inglês)', 13, 'Iniciante', 8, 'https://www.youtube.com/watch?v=uFJSSYECov4'],
  ['va-mt-int1', 'muaythai', 'Sombra de Muay Thai: defesa e movimentação', 'Sean Fagan (em inglês)', 22, 'Intermediário', 9, 'https://www.youtube.com/watch?v=BelN3fx4H9o'],
  ['va-mt-int2', 'muaythai', 'Treino em casa para lutadores', 'Sean Fagan (em inglês)', 18, 'Intermediário', 9, 'https://www.youtube.com/watch?v=4P8zp4QoE1g'],
  ['va-mt-int3', 'muaythai', 'Treino de chutes no ar', 'Sean Fagan (em inglês)', 17, 'Intermediário', 9, 'https://www.youtube.com/watch?v=5ZQcvzeKLJg'],
  ['va-mt-int4', 'muaythai', 'Joelhadas e chutes', 'Ji Martial Arts (em inglês)', 21, 'Intermediário', 9, 'https://www.youtube.com/watch?v=KBgrhQdRx5w'],
  ['va-mt-int5', 'muaythai', 'Muay Thai em casa para queimar gordura', 'Pedro Nicolau', 10, 'Intermediário', 9, 'https://www.youtube.com/watch?v=qx5l4UonugU'],
  ['va-mt-ava1', 'muaythai', 'Aula de Muay Thai HIIT: socos e chutes', 'MC Muay Thai (em inglês)', 28, 'Avançado', 10, 'https://www.youtube.com/watch?v=HvIGe1Bclc8'],
  ['va-mt-ava2', 'muaythai', 'Muay Thai pesado em casa, parte 1', 'Montrait Muay Thai (em inglês)', 26, 'Avançado', 10, 'https://www.youtube.com/watch?v=np2wWwTS5Ec'],
  ['va-mt-ava3', 'muaythai', 'Muay Thai sem equipamento (30 min)', '1MR One More Round (em inglês)', 30, 'Avançado', 10, 'https://www.youtube.com/watch?v=7z1aVv8sMHk'],
  ['va-mt-ava4', 'muaythai', 'Muay Thai cardio HIIT', 'OutworksOnline (em inglês)', 21, 'Avançado', 10, 'https://www.youtube.com/watch?v=XHmghfz4H0g'],
  ['va-mt-ava5', 'muaythai', 'Muay Thai em casa com alto gasto calórico', 'Felipe Barbosa', 11, 'Avançado', 10, 'https://www.youtube.com/watch?v=LvqVMerdBNY']
].map(([id, categoria, nome, canal, minutos, nivel, kcal_min, video]) => ({ id, categoria, nome, canal, minutos, nivel, kcal_min, video }));
