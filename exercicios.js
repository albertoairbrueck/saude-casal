// Catálogo de treinos. "video" fica vazio até o link ser aprovado (YouTube ou arquivo .mp4).
// A coluna "video" da aba Exercicios da planilha, quando preenchida, substitui o valor daqui.
const CATEGORIAS = [
  { id: 'pilates', nome: 'Pilates', cor: '#c46b8c', desc: 'Aulas de solo para força do centro e postura' },
  { id: 'yoga', nome: 'Yoga', cor: '#7a6bc4', desc: 'Posições básicas para flexibilidade e respiração' },
  { id: 'calistenia', nome: 'Calistenia em casa', cor: '#2f7d6d', desc: 'Peso do corpo, sem equipamento' },
  { id: 'boxe', nome: 'Boxe em casa', cor: '#c4552f', desc: 'Golpes e esquivas no ar (shadow boxing)' },
  { id: 'muaythai', nome: 'Muay Thai em casa', cor: '#b08a1e', desc: 'Chutes, joelhadas e cotoveladas no ar' }
];

// id, categoria, nome, segundos, kcal por minuto (estimativa), passos, video
const EXERCICIOS = [
  // Pilates
  ['pil-respiracao', 'pilates', 'Respiração e ativação do centro', 45, 2, ['Deite de barriga para cima, joelhos dobrados.', 'Inspire pelo nariz expandindo as costelas.', 'Solte o ar pela boca puxando o umbigo para dentro.']],
  ['pil-hundred', 'pilates', 'Hundred (cem batidas)', 45, 5, ['Deitada, tire a cabeça e os ombros do chão.', 'Pernas dobradas a 90° (ou estendidas, se conseguir).', 'Bata os braços esticados para cima e para baixo, 5 inspirando e 5 soltando o ar.']],
  ['pil-rollup', 'pilates', 'Roll up (enrolar a coluna)', 45, 4, ['Deitada, braços acima da cabeça.', 'Suba enrolando a coluna vértebra por vértebra até alcançar os pés.', 'Desça devagar do mesmo jeito.']],
  ['pil-ponte', 'pilates', 'Ponte de ombros', 45, 4, ['Deitada, joelhos dobrados, pés no chão.', 'Suba o quadril até formar uma linha dos ombros aos joelhos.', 'Desça devagar, apoiando a coluna aos poucos.']],
  ['pil-circulo', 'pilates', 'Círculo com uma perna', 40, 3, ['Deitada, uma perna esticada para o teto.', 'Desenhe círculos pequenos, quadril parado.', 'Troque o sentido na metade do tempo e depois troque a perna.']],
  ['pil-lateral', 'pilates', 'Elevação lateral de perna', 40, 3, ['Deite de lado, apoiando a cabeça no braço.', 'Suba e desça a perna de cima, esticada, sem girar o quadril.', 'Troque de lado na metade do tempo.']],
  ['pil-natacao', 'pilates', 'Natação (swimming)', 30, 5, ['Deite de barriga para baixo, braços esticados à frente.', 'Tire braços e pernas do chão.', 'Alterne braço e perna opostos, como se nadasse.']],
  ['pil-prancha', 'pilates', 'Prancha', 30, 5, ['Apoie antebraços e pontas dos pés (ou joelhos).', 'Corpo em linha reta, umbigo para dentro.', 'Respire sem prender o ar.']],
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
  ['mt-shadow', 'muaythai', 'Shadow livre de Muay Thai', 60, 10, ['Mova-se na base.', 'Misture socos, chutes, joelhadas e cotoveladas.', 'Ritmo constante, sem prender a respiração.']]
].map(([id, categoria, nome, segundos, kcal_min, passos]) => ({ id, categoria, nome, segundos, kcal_min, passos, video: '' }));

// Aulas em sequência (aula guiada): exercícios com descanso entre eles, repetidos em "voltas".
const AULAS = [
  { id: 'pil-ini', categoria: 'pilates', nome: 'Pilates iniciante', nivel: 'Iniciante', descanso: 15, voltas: 2,
    itens: ['pil-respiracao', 'pil-hundred', 'pil-ponte', 'pil-circulo', 'pil-lateral', 'pil-prancha'] },
  { id: 'pil-core', categoria: 'pilates', nome: 'Pilates para o abdômen', nivel: 'Intermediário', descanso: 10, voltas: 2,
    itens: ['pil-hundred', 'pil-rollup', 'pil-circulo', 'pil-natacao', 'pil-prancha', 'pil-ponte'] },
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
    itens: ['mt-guarda', 'mt-combo', 'mt-joelhada', 'mt-shadow', 'mt-combo', 'mt-shadow'] }
];
AULAS.forEach(a => { a.sequencia = Array(a.voltas || 1).fill(a.itens).flat(); });

// Aulas completas do YouTube para fazer junto (em casa, sem equipamento), aprovadas em 16/12/2026.
// A coluna "video" da aba Exercicios, na linha com o mesmo id, pode trocar o vídeo de uma aula.
// id, categoria, nome, canal, minutos, nível, kcal por minuto (estimativa), video
const VIDEOAULAS = [
  ['va-pil-1', 'pilates', 'Pilates para iniciantes completo', 'Autoridade Fitness', 19, 'Iniciante', 4, 'https://www.youtube.com/watch?v=RUpsq4SyzDY'],
  ['va-pil-2', 'pilates', 'Mat Pilates intermediário', 'Be Soulfit Studio', 29, 'Intermediário', 5, 'https://www.youtube.com/watch?v=ATK61O7Xnf8'],
  ['va-yog-1', 'yoga', 'Yoga para quem nunca praticou', 'Pri Leite Yoga', 13, 'Iniciante', 3, 'https://www.youtube.com/watch?v=OuCvUDVoX3M'],
  ['va-yog-2', 'yoga', 'Yoga para iniciantes: corpo todo', 'Fernanda Yoga', 36, 'Iniciante, um pouco mais puxada', 3, 'https://www.youtube.com/watch?v=QbxPUFl3cuc'],
  ['va-cal-1', 'calistenia', 'Calistenia para iniciantes, faça junto', 'LH Calistenia & Fitness', 14, 'Iniciante', 7, 'https://www.youtube.com/watch?v=KSIvwKlOL00'],
  ['va-cal-2', 'calistenia', 'Calistenia: corpo todo em 37 minutos', 'LH Calistenia & Fitness', 37, 'Iniciante', 6, 'https://www.youtube.com/watch?v=P0xGTQMHj6w'],
  ['va-cal-3', 'calistenia', 'Calistenia para intermediários', 'LH Calistenia & Fitness', 14, 'Intermediário', 8, 'https://www.youtube.com/watch?v=dUOR3mbeGAw'],
  ['va-box-1', 'boxe', 'Boxe em casa para iniciantes', 'Esquiva Falando', 24, 'Iniciante', 8, 'https://www.youtube.com/watch?v=KihTzQXkoWw'],
  ['va-box-2', 'boxe', 'Circuito funcional para boxe', 'Esquiva Falando', 29, 'Intermediário', 9, 'https://www.youtube.com/watch?v=EtYTWVKiZ9Y'],
  ['va-mt-1', 'muaythai', 'Muay Thai, treino completo: aula 1', 'Cerrado MMA TV', 27, 'Iniciante', 9, 'https://www.youtube.com/watch?v=ir7RI5L8LLc'],
  ['va-mt-2', 'muaythai', 'Beginner Muay Thai, full class (em inglês)', 'Martial Spirit', 32, 'Iniciante', 9, 'https://www.youtube.com/watch?v=7sLw5dHdRG4']
].map(([id, categoria, nome, canal, minutos, nivel, kcal_min, video]) => ({ id, categoria, nome, canal, minutos, nivel, kcal_min, video }));
