# Vídeos dos exercícios: lista para aprovar

O app mostra um vídeo para cada exercício. Enquanto não houver vídeo aprovado, aparece "Vídeo em breve".

## Como aprovar um vídeo
1. Abra o link de busca do exercício e escolha um vídeo curto e simples, de preferência em português e com boa técnica.
2. Copie o endereço do vídeo, por exemplo `https://www.youtube.com/watch?v=XXXXXXXXXXX`. Vídeos do tipo Shorts também servem.
3. Na planilha, aba **Exercicios**, cole o endereço na coluna **video**, na linha com o mesmo **id**.
   Para criar as linhas de uma vez, importe o arquivo `exercicios.csv` (com a aba Exercicios aberta: Arquivo > Importar > Upload > Substituir a página atual).
4. Pronto: o app usa o vídeo da planilha na próxima vez que for aberto. Não é preciso mexer no código.

Também serve o link direto de um arquivo de vídeo (.mp4), por exemplo um vídeo gerado por IA. O link precisa abrir o vídeo sozinho; links de página do Google Drive não funcionam.

Dica: na busca, prefira vídeos com o filtro "Menos de 4 minutos".

## Vídeos próprios: alongamentos e exercícios (refeitos do zero em 24/12/2026)

Todos os exercícios do app têm uma animação curta em loop, sem som, na pasta `videos/` (o nome do arquivo é o **id** do exercício). Se a coluna **video** da planilha estiver preenchida, ela continua valendo no lugar da animação.

Em 24/12/2026 os 67 vídeos foram refeitos com uma pessoa em 3D (corpo, ossos e juntas de verdade), no lugar do boneco recortado: os pés e as mãos ficam apoiados, o quadril e a coluna acompanham o movimento, e a respiração aparece. Formato 16:9 (1280 x 720), 30 quadros por segundo, com o fundo na cor do app. Ao trocar um vídeo, aumente o número `?v=` em `exercicios.js` para o celular baixar a versão nova.

O alongamento não usa mais o YouTube. São duas rotinas diferentes, A e B, que se alternam a cada dia de aula do plano (Yoga, Calistenia, Boxe e Muay Thai), cada uma com início e final:
- **Alongamento de início A** (`alo-ini-a`): círculos com os braços, círculos com o quadril, marcha com joelho alto, balanço de perna, inclinação lateral alternada e giro do tronco.
- **Alongamento final A** (`alo-pos`): pescoço, ombro, tríceps, inclinação lateral, quadríceps, posterior da coxa, panturrilha e joelho ao peito.
- **Alongamento de início B** (`alo-ini-b`): abrir e fechar os braços, calcanhar ao glúteo, afundo com braços para cima, bom dia, alcance alternado e ponta dos pés.
- **Alongamento final B** (`alo-pos-b`): peitoral, antebraço, borboleta, glúteo, lombar, adutor, flexor do quadril e corpo todo deitado.

Os dias de Pilates do plano seguem só com a aula da Madeleine Abeid, que já começa e termina alongando. Na categoria Pilates também há 8 exercícios de tapete com animação própria e a aula guiada **Pilates no tapete** (`pil-tapete`).

## Aulas completas do YouTube (aprovadas em 16/12/2026)

Aulas inteiras para fazer junto, em casa e sem equipamento, de até cerca de 30 minutos. Em cada tema há 5 aulas por nível (uma por dia, 5 dias por semana) e uma aula de aquecimento para fazer antes.
Aparecem no app em cada categoria, na seção "Aulas completas (YouTube)". Já estão no `exercicios.csv` com a coluna **video** preenchida. Para trocar uma aula, cole outro link na coluna **video** da mesma linha na planilha.

### Pilates

Só aulas de corpo todo (full body) do canal Madeleine Abeid, escolhidas em 21/12/2026. Os dias de Pilates do plano não têm aquecimento nem alongamento separados.

| id | Aula | Canal | Duração | Nível |
|---|---|---|---|---|
| `va-pma-ini1` | [Pilates corpo todo diário (10 min)](https://www.youtube.com/watch?v=MM39i6PCVzo) | Madeleine Abeid (em inglês) | 11 min | Iniciante |
| `va-pma-ini2` | [Pilates corpo todo sem equipamento (15 min)](https://www.youtube.com/watch?v=4gDGTPc5hvk) | Madeleine Abeid (em inglês) | 14 min | Iniciante |
| `va-pma-ini3` | [Pilates corpo todo: alongar e tonificar](https://www.youtube.com/watch?v=_ptemp00a3w) | Madeleine Abeid (em inglês) | 16 min | Iniciante |
| `va-pma-ini4` | [Pilates corpo todo do dia a dia](https://www.youtube.com/watch?v=8qCusgXXO0w) | Madeleine Abeid (em inglês) | 16 min | Iniciante |
| `va-pma-ini5` | [Pilates corpo todo: tonificar e fortalecer](https://www.youtube.com/watch?v=-CSltO87FgY) | Madeleine Abeid (em inglês) | 17 min | Iniciante |
| `va-pma-int1` | [Pilates corpo todo: esculpir e alongar](https://www.youtube.com/watch?v=vapwYOBndTY) | Madeleine Abeid (em inglês) | 15 min | Intermediário |
| `va-pma-int2` | [Pilates corpo todo em casa (15 min)](https://www.youtube.com/watch?v=DjqrPapge0s) | Madeleine Abeid (em inglês) | 15 min | Intermediário |
| `va-pma-int3` | [Pilates corpo todo: tonificar, alongar e fortalecer](https://www.youtube.com/watch?v=yj6w9AXnQuU) | Madeleine Abeid (em inglês) | 17 min | Intermediário |
| `va-pma-int4` | [Pilates corpo todo sem repetições (20 min)](https://www.youtube.com/watch?v=dRKWsuj_44o) | Madeleine Abeid (em inglês) | 18 min | Intermediário |
| `va-pma-int5` | [Pilates corpo todo: plano de 1 mês, dia 1](https://www.youtube.com/watch?v=pFPP_f8TqHw) | Madeleine Abeid (em inglês) | 16 min | Intermediário |
| `va-pma-ava1` | [Pilates corpo todo: definir e tonificar (20 min)](https://www.youtube.com/watch?v=Y9ouar2wzIc) | Madeleine Abeid (em inglês) | 20 min | Avançado |
| `va-pma-ava2` | [Pilates corpo todo sem repetições (22 min)](https://www.youtube.com/watch?v=PyMwNMxTyFU) | Madeleine Abeid (em inglês) | 22 min | Avançado |
| `va-pma-ava3` | [Pilates corpo todo: desafio de 2 semanas, dia 8](https://www.youtube.com/watch?v=4KdaTvrzdz4) | Madeleine Abeid (em inglês) | 24 min | Avançado |
| `va-pma-ava4` | [Pilates HIIT corpo todo (30 min)](https://www.youtube.com/watch?v=DBWcmTttgvM) | Madeleine Abeid (em inglês) | 25 min | Avançado |
| `va-pma-ava5` | [Pilates corpo todo: esculpir (30 min)](https://www.youtube.com/watch?v=l42RFgW8axU) | Madeleine Abeid (em inglês) | 28 min | Avançado |

### Yoga

| id | Aula | Canal | Duração | Nível |
|---|---|---|---|---|
| `va-yog-aqu1` | [Rotina matinal: alongamento e mobilidade](https://www.youtube.com/watch?v=CS0UOeyLKNA) | Renato Batista | 11 min | Aquecimento |
| `va-yog-ini1` | [Yoga para quem nunca praticou](https://www.youtube.com/watch?v=OuCvUDVoX3M) | Pri Leite Yoga | 13 min | Iniciante |
| `va-yog-ini2` | [Yoga para quem nunca praticou 2: posturas em pé](https://www.youtube.com/watch?v=cClJ0waA8e0) | Pri Leite Yoga | 15 min | Iniciante |
| `va-yog-ini3` | [Yoga simples e fácil para todos](https://www.youtube.com/watch?v=zm1fivI4QFE) | Pri Leite Yoga | 15 min | Iniciante |
| `va-yog-ini4` | [Yoga para iniciantes: sinta-se muito bem](https://www.youtube.com/watch?v=TPj5V0qXV8Y) | Pri Leite Yoga | 17 min | Iniciante |
| `va-yog-ini5` | [Yoga para iniciantes, fácil e acessível](https://www.youtube.com/watch?v=t7P-dJkRUG8) | Pri Leite Yoga | 21 min | Iniciante |
| `va-yog-int1` | [Yoga intermediário: melhor que café](https://www.youtube.com/watch?v=5uDNV4RZFe4) | Pri Leite Yoga | 22 min | Intermediário |
| `va-yog-int2` | [Power Yoga redondinha (20 min)](https://www.youtube.com/watch?v=aqvILooTckg) | Pri Leite Yoga | 22 min | Intermediário |
| `va-yog-int3` | [Energize e alongue com Yoga Flow](https://www.youtube.com/watch?v=s1MvoRr94GM) | Pri Leite Yoga | 31 min | Intermediário |
| `va-yog-int4` | [Power Yoga redondinha (30 min)](https://www.youtube.com/watch?v=EVUD20OTfeU) | Pri Leite Yoga | 32 min | Intermediário |
| `va-yog-int5` | [Power Yoga intermediário](https://www.youtube.com/watch?v=SYJtLGrod7Y) | Pri Leite Yoga | 33 min | Intermediário |
| `va-yog-ava1` | [Yoga para fortalecer braços e abdômen](https://www.youtube.com/watch?v=sdfbkun0u1g) | Pri Leite Yoga | 26 min | Avançado |
| `va-yog-ava2` | [Voe para fora da zona de conforto](https://www.youtube.com/watch?v=JI3c0Gj8G38) | Pri Leite Yoga | 25 min | Avançado |
| `va-yog-ava3` | [Yoga para sair da zona de conforto](https://www.youtube.com/watch?v=W2Pc2jFWgWE) | Pri Leite Yoga | 25 min | Avançado |
| `va-yog-ava4` | [Power Yoga detox](https://www.youtube.com/watch?v=q8eY0S0Hvbs) | Pri Leite Yoga | 31 min | Avançado |
| `va-yog-ava5` | [Yoga de força e equilíbrio](https://www.youtube.com/watch?v=d3yRp4wJMz4) | Pri Leite Yoga | 32 min | Avançado |

### Calistenia em casa

| id | Aula | Canal | Duração | Nível |
|---|---|---|---|---|
| `va-cal-aqu1` | [Aquecimento das articulações antes do treino](https://www.youtube.com/watch?v=3JEdmtr30nw) | Dr. Rodrigo Lopes | 9 min | Aquecimento |
| `va-cal-ini1` | [Calistenia para iniciantes, faça junto](https://www.youtube.com/watch?v=KSIvwKlOL00) | LH Calistenia & Fitness | 14 min | Iniciante |
| `va-cal-ini2` | [Corpo todo para iniciantes](https://www.youtube.com/watch?v=MWhzpaFI_Rw) | LH Calistenia & Fitness | 16 min | Iniciante |
| `va-cal-ini3` | [Iniciantes sem equipamento (19 min)](https://www.youtube.com/watch?v=6_R1HrzHtNg) | LH Calistenia & Fitness | 19 min | Iniciante |
| `va-cal-ini4` | [Peito, ombros e tríceps para iniciantes](https://www.youtube.com/watch?v=ylgTJluMlTE) | LH Calistenia & Fitness | 20 min | Iniciante |
| `va-cal-ini5` | [Iniciantes sem equipamento (23 min)](https://www.youtube.com/watch?v=v9kK9qzBa_0) | LH Calistenia & Fitness | 23 min | Iniciante |
| `va-cal-int1` | [Calistenia para intermediários](https://www.youtube.com/watch?v=dUOR3mbeGAw) | LH Calistenia & Fitness | 14 min | Intermediário |
| `va-cal-int2` | [Corpo todo intermediário sem equipamento](https://www.youtube.com/watch?v=xbiofmSdOwU) | LH Calistenia & Fitness | 14 min | Intermediário |
| `va-cal-int3` | [Peito, ombro e tríceps intermediário (22 min)](https://www.youtube.com/watch?v=46jfhtxhMIs) | LH Calistenia & Fitness | 22 min | Intermediário |
| `va-cal-int4` | [Peito, ombros e tríceps intermediário (23 min)](https://www.youtube.com/watch?v=donAJPkobiI) | LH Calistenia & Fitness | 23 min | Intermediário |
| `va-cal-int5` | [Treino intermediário (28 min)](https://www.youtube.com/watch?v=2x7b0Ra1bSk) | LH Calistenia & Fitness | 28 min | Intermediário |
| `va-cal-ava1` | [Treino avançado de calistenia](https://www.youtube.com/watch?v=exBZmpwCSrM) | LH Calistenia & Fitness | 19 min | Avançado |
| `va-cal-ava2` | [Calistenia para avançados](https://www.youtube.com/watch?v=bgmqAWR0GtA) | LH Calistenia & Fitness | 26 min | Avançado |
| `va-cal-ava3` | [Avançado: peito, tríceps e ombros](https://www.youtube.com/watch?v=gSq2vmaL5Us) | LH Calistenia & Fitness | 28 min | Avançado |
| `va-cal-ava4` | [Avançado: tríceps, ombros e peito](https://www.youtube.com/watch?v=VMJDpPNSqOc) | LH Calistenia & Fitness | 30 min | Avançado |
| `va-cal-ava5` | [Treino avançado para pernas](https://www.youtube.com/watch?v=MHCmz1AIies) | LH Calistenia & Fitness | 30 min | Avançado |

### Boxe em casa

| id | Aula | Canal | Duração | Nível |
|---|---|---|---|---|
| `va-box-aqu1` | [Aquecimento para fazer antes de todo treino](https://www.youtube.com/watch?v=UQdxRb1nflY) | Carol Borba | 9 min | Aquecimento |
| `va-box-ini1` | [Boxe para iniciantes em casa](https://www.youtube.com/watch?v=Gwv8PkU5spc) | Esquiva Falando | 22 min | Iniciante |
| `va-box-ini2` | [Treino de boxe em casa para iniciantes](https://www.youtube.com/watch?v=KihTzQXkoWw) | Esquiva Falando | 24 min | Iniciante |
| `va-box-ini3` | [Aula de sombra direcionada](https://www.youtube.com/watch?v=uLJ6uVdZzlo) | Esquiva Falando | 12 min | Iniciante |
| `va-box-ini4` | [Aula de movimentação (footwork)](https://www.youtube.com/watch?v=UXGRMk07-r0) | Esquiva Falando | 17 min | Iniciante |
| `va-box-ini5` | [Circuito funcional para boxe](https://www.youtube.com/watch?v=EtYTWVKiZ9Y) | Esquiva Falando | 29 min | Iniciante |
| `va-box-int1` | [Shadow boxing HIIT](https://www.youtube.com/watch?v=adWg9R21-S4) | NateBowerFitness (em inglês) | 19 min | Intermediário |
| `va-box-int2` | [Boxe em ritmo crescente](https://www.youtube.com/watch?v=A4iPtIARM9Q) | NateBowerFitness (em inglês) | 22 min | Intermediário |
| `va-box-int3` | [Shadow boxing para acompanhar](https://www.youtube.com/watch?v=dW0SRTg0sxk) | NateBowerFitness (em inglês) | 22 min | Intermediário |
| `va-box-int4` | [Shadow boxing para ganhar fôlego](https://www.youtube.com/watch?v=meKaKjjIAZY) | NateBowerFitness (em inglês) | 25 min | Intermediário |
| `va-box-int5` | [Shadow boxing para entrar em forma](https://www.youtube.com/watch?v=12rCpL7yENg) | NateBowerFitness (em inglês) | 29 min | Intermediário |
| `va-box-ava1` | [Shadow boxing para queimar gordura](https://www.youtube.com/watch?v=zeSjdkzDoeo) | NateBowerFitness (em inglês) | 22 min | Avançado |
| `va-box-ava2` | [Shadow boxing HIIT intenso](https://www.youtube.com/watch?v=ov5bY2bUt5I) | NateBowerFitness (em inglês) | 24 min | Avançado |
| `va-box-ava3` | [Sessão intensa de shadow boxing](https://www.youtube.com/watch?v=9Yzke26tOXU) | NateBowerFitness (em inglês) | 25 min | Avançado |
| `va-box-ava4` | [Shadow boxing e condicionamento](https://www.youtube.com/watch?v=PGahzFwL5c0) | NateBowerFitness (em inglês) | 29 min | Avançado |
| `va-box-ava5` | [Shadow boxing corpo todo com pernas](https://www.youtube.com/watch?v=rZ-axTJLgfQ) | NateBowerFitness (em inglês) | 29 min | Avançado |

### Muay Thai em casa

| id | Aula | Canal | Duração | Nível |
|---|---|---|---|---|
| `va-mt-aqu1` | [Aquecimento de Muay Thai com sombra](https://www.youtube.com/watch?v=DsziF16R5Rw) | Sean Fagan (em inglês) | 6 min | Aquecimento |
| `va-mt-ini1` | [Muay Thai, treino completo: aula 1](https://www.youtube.com/watch?v=ir7RI5L8LLc) | Cerrado MMA TV | 27 min | Iniciante |
| `va-mt-ini2` | [Muay Thai, treino completo: aula 2](https://www.youtube.com/watch?v=O29vg6PGycY) | Cerrado MMA TV | 26 min | Iniciante |
| `va-mt-ini3` | [Muay Thai em casa sem equipamento](https://www.youtube.com/watch?v=KePYxWykBRU) | Klauzen Esportes e Pedro Nicolau | 20 min | Iniciante |
| `va-mt-ini4` | [Sombra de Muay Thai para iniciantes](https://www.youtube.com/watch?v=zMksE9OKvTM) | Sean Fagan (em inglês) | 11 min | Iniciante |
| `va-mt-ini5` | [10 exercícios de sombra para iniciantes](https://www.youtube.com/watch?v=uFJSSYECov4) | Sean Fagan (em inglês) | 13 min | Iniciante |
| `va-mt-int1` | [Sombra de Muay Thai: defesa e movimentação](https://www.youtube.com/watch?v=BelN3fx4H9o) | Sean Fagan (em inglês) | 22 min | Intermediário |
| `va-mt-int2` | [Treino em casa para lutadores](https://www.youtube.com/watch?v=4P8zp4QoE1g) | Sean Fagan (em inglês) | 18 min | Intermediário |
| `va-mt-int3` | [Treino de chutes no ar](https://www.youtube.com/watch?v=5ZQcvzeKLJg) | Sean Fagan (em inglês) | 17 min | Intermediário |
| `va-mt-int4` | [Joelhadas e chutes](https://www.youtube.com/watch?v=KBgrhQdRx5w) | Ji Martial Arts (em inglês) | 21 min | Intermediário |
| `va-mt-int5` | [Muay Thai em casa para queimar gordura](https://www.youtube.com/watch?v=qx5l4UonugU) | Pedro Nicolau | 10 min | Intermediário |
| `va-mt-ava1` | [Aula de Muay Thai HIIT: socos e chutes](https://www.youtube.com/watch?v=HvIGe1Bclc8) | MC Muay Thai (em inglês) | 28 min | Avançado |
| `va-mt-ava2` | [Muay Thai pesado em casa, parte 1](https://www.youtube.com/watch?v=np2wWwTS5Ec) | Montrait Muay Thai (em inglês) | 26 min | Avançado |
| `va-mt-ava3` | [Muay Thai sem equipamento (30 min)](https://www.youtube.com/watch?v=7z1aVv8sMHk) | 1MR One More Round (em inglês) | 30 min | Avançado |
| `va-mt-ava4` | [Muay Thai cardio HIIT](https://www.youtube.com/watch?v=XHmghfz4H0g) | OutworksOnline (em inglês) | 21 min | Avançado |
| `va-mt-ava5` | [Muay Thai em casa com alto gasto calórico](https://www.youtube.com/watch?v=LvqVMerdBNY) | Felipe Barbosa | 11 min | Avançado |

## Pilates

| id | Exercício | Buscar vídeo |
|---|---|---|
| `pil-respiracao` | Respiração e ativação do centro | [buscar](https://www.youtube.com/results?search_query=Respira%C3%A7%C3%A3o%20e%20ativa%C3%A7%C3%A3o%20do%20centro%20pilates%20solo%20tutorial%20iniciante) |
| `pil-hundred` | Hundred (cem batidas) | [buscar](https://www.youtube.com/results?search_query=Hundred%20%28cem%20batidas%29%20pilates%20solo%20tutorial%20iniciante) |
| `pil-rollup` | Roll up (enrolar a coluna) | [buscar](https://www.youtube.com/results?search_query=Roll%20up%20%28enrolar%20a%20coluna%29%20pilates%20solo%20tutorial%20iniciante) |
| `pil-ponte` | Ponte de ombros | [buscar](https://www.youtube.com/results?search_query=Ponte%20de%20ombros%20pilates%20solo%20tutorial%20iniciante) |
| `pil-circulo` | Círculo com uma perna | [buscar](https://www.youtube.com/results?search_query=C%C3%ADrculo%20com%20uma%20perna%20pilates%20solo%20tutorial%20iniciante) |
| `pil-lateral` | Elevação lateral de perna | [buscar](https://www.youtube.com/results?search_query=Eleva%C3%A7%C3%A3o%20lateral%20de%20perna%20pilates%20solo%20tutorial%20iniciante) |
| `pil-natacao` | Natação (swimming) | [buscar](https://www.youtube.com/results?search_query=Nata%C3%A7%C3%A3o%20%28swimming%29%20pilates%20solo%20tutorial%20iniciante) |
| `pil-prancha` | Prancha | [buscar](https://www.youtube.com/results?search_query=Prancha%20pilates%20solo%20tutorial%20iniciante) |

## Yoga

| id | Exercício | Buscar vídeo |
|---|---|---|
| `yog-montanha` | Montanha (Tadasana) | [buscar](https://www.youtube.com/results?search_query=Montanha%20%28Tadasana%29%20yoga%20postura%20tutorial%20iniciante) |
| `yog-gatovaca` | Gato-vaca | [buscar](https://www.youtube.com/results?search_query=Gato-vaca%20yoga%20postura%20tutorial%20iniciante) |
| `yog-cao` | Cachorro olhando para baixo | [buscar](https://www.youtube.com/results?search_query=Cachorro%20olhando%20para%20baixo%20yoga%20postura%20tutorial%20iniciante) |
| `yog-guerreiro1` | Guerreiro I | [buscar](https://www.youtube.com/results?search_query=Guerreiro%20I%20yoga%20postura%20tutorial%20iniciante) |
| `yog-guerreiro2` | Guerreiro II | [buscar](https://www.youtube.com/results?search_query=Guerreiro%20II%20yoga%20postura%20tutorial%20iniciante) |
| `yog-arvore` | Árvore | [buscar](https://www.youtube.com/results?search_query=%C3%81rvore%20yoga%20postura%20tutorial%20iniciante) |
| `yog-cobra` | Cobra | [buscar](https://www.youtube.com/results?search_query=Cobra%20yoga%20postura%20tutorial%20iniciante) |
| `yog-crianca` | Postura da criança | [buscar](https://www.youtube.com/results?search_query=Postura%20da%20crian%C3%A7a%20yoga%20postura%20tutorial%20iniciante) |

## Calistenia em casa

| id | Exercício | Buscar vídeo |
|---|---|---|
| `cal-polichinelo` | Polichinelo | [buscar](https://www.youtube.com/results?search_query=Polichinelo%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-agachamento` | Agachamento | [buscar](https://www.youtube.com/results?search_query=Agachamento%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-flexao` | Flexão (joelhos ou completa) | [buscar](https://www.youtube.com/results?search_query=Flex%C3%A3o%20%28joelhos%20ou%20completa%29%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-afundo` | Afundo alternado | [buscar](https://www.youtube.com/results?search_query=Afundo%20alternado%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-mergulho` | Mergulho na cadeira (tríceps) | [buscar](https://www.youtube.com/results?search_query=Mergulho%20na%20cadeira%20%28tr%C3%ADceps%29%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-escalador` | Escalador (mountain climber) | [buscar](https://www.youtube.com/results?search_query=Escalador%20%28mountain%20climber%29%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-superman` | Superman | [buscar](https://www.youtube.com/results?search_query=Superman%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |
| `cal-prancha` | Prancha | [buscar](https://www.youtube.com/results?search_query=Prancha%20exerc%C3%ADcio%20em%20casa%20tutorial%20iniciante) |

## Boxe em casa

| id | Exercício | Buscar vídeo |
|---|---|---|
| `box-guarda` | Base e guarda | [buscar](https://www.youtube.com/results?search_query=Base%20e%20guarda%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-jab` | Jab | [buscar](https://www.youtube.com/results?search_query=Jab%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-direto` | Direto | [buscar](https://www.youtube.com/results?search_query=Direto%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-gancho` | Gancho | [buscar](https://www.youtube.com/results?search_query=Gancho%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-uppercut` | Uppercut | [buscar](https://www.youtube.com/results?search_query=Uppercut%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-esquiva` | Esquiva e pêndulo | [buscar](https://www.youtube.com/results?search_query=Esquiva%20e%20p%C3%AAndulo%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-combo` | Combinação jab-direto-gancho | [buscar](https://www.youtube.com/results?search_query=Combina%C3%A7%C3%A3o%20jab-direto-gancho%20boxe%20em%20casa%20tutorial%20iniciante) |
| `box-shadow` | Shadow boxing livre | [buscar](https://www.youtube.com/results?search_query=Shadow%20boxing%20livre%20boxe%20em%20casa%20tutorial%20iniciante) |

## Muay Thai em casa

| id | Exercício | Buscar vídeo |
|---|---|---|
| `mt-guarda` | Base e guarda do Muay Thai | [buscar](https://www.youtube.com/results?search_query=Base%20e%20guarda%20do%20Muay%20Thai%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
| `mt-teep` | Teep (chute frontal) | [buscar](https://www.youtube.com/results?search_query=Teep%20%28chute%20frontal%29%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
| `mt-circular` | Chute circular | [buscar](https://www.youtube.com/results?search_query=Chute%20circular%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
| `mt-joelhada` | Joelhada | [buscar](https://www.youtube.com/results?search_query=Joelhada%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
| `mt-cotovelada` | Cotovelada | [buscar](https://www.youtube.com/results?search_query=Cotovelada%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
| `mt-combo` | Combinação jab-direto-chute | [buscar](https://www.youtube.com/results?search_query=Combina%C3%A7%C3%A3o%20jab-direto-chute%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
| `mt-shadow` | Shadow livre de Muay Thai | [buscar](https://www.youtube.com/results?search_query=Shadow%20livre%20de%20Muay%20Thai%20muay%20thai%20em%20casa%20tutorial%20iniciante) |
