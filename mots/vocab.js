// Vocabulário por ambiente. Cada linha: português | francês | inglês.
// "p" = palavras, "f" = frases. Um ambiente por dia, em ordem, começando pela cozinha.
const TEMAS = [
{id:'cozinha', pt:'A cozinha', fr:'La cuisine', en:'The kitchen', p:`
a geladeira|le réfrigérateur|the fridge
o fogão|la cuisinière|the stove
o forno|le four|the oven
a pia|l'évier (m.)|the sink
a panela|la casserole|the saucepan
a frigideira|la poêle|the frying pan
a faca|le couteau|the knife
o garfo|la fourchette|the fork
a colher|la cuillère|the spoon
o prato|l'assiette (f.)|the plate
a tigela|le bol|the bowl
o copo|le verre|the glass
a tábua de cortar|la planche à découper|the chopping board
o armário|le placard|the cupboard
a torneira|le robinet|the tap
o avental|le tablier|the apron
o micro-ondas|le micro-ondes|the microwave
a chaleira|la bouilloire|the kettle`, f:`
Você pode me passar o sal?|Tu peux me passer le sel ?|Can you pass me the salt?
A água está fervendo.|L'eau est en train de bouillir.|The water is boiling.
Vou pôr a mesa.|Je vais mettre la table.|I'm going to set the table.
Corte as cebolas em pedaços pequenos.|Coupe les oignons en petits morceaux.|Cut the onions into small pieces.
O jantar está pronto!|Le dîner est prêt !|Dinner is ready!
Quem vai lavar a louça hoje?|Qui va faire la vaisselle aujourd'hui ?|Who's going to do the dishes today?`},
{id:'jardim', pt:'O jardim', fr:'Le jardin', en:'The garden', p:`
a flor|la fleur|the flower
a árvore|l'arbre (m.)|the tree
a grama|l'herbe (f.)|the grass
a folha|la feuille|the leaf
a raiz|la racine|the root
o galho|la branche|the branch
a semente|la graine|the seed
o regador|l'arrosoir (m.)|the watering can
a pá|la pelle|the shovel
o cortador de grama|la tondeuse|the lawnmower
o canteiro|le parterre|the flower bed
a cerca|la clôture|the fence
o vaso|le pot de fleurs|the flowerpot
a horta|le potager|the vegetable garden
a abelha|l'abeille (f.)|the bee
a borboleta|le papillon|the butterfly
a minhoca|le ver de terre|the earthworm
o banco|le banc|the bench`, f:`
As rosas floresceram esta semana.|Les roses ont fleuri cette semaine.|The roses bloomed this week.
Preciso regar as plantas.|Je dois arroser les plantes.|I need to water the plants.
Vamos plantar tomates na primavera.|On va planter des tomates au printemps.|We're going to plant tomatoes in the spring.
A grama está alta demais.|L'herbe est trop haute.|The grass is too long.
Sente-se no banco, à sombra.|Assieds-toi sur le banc, à l'ombre.|Sit on the bench, in the shade.
Este jardim cheira a lavanda.|Ce jardin sent la lavande.|This garden smells of lavender.`},
{id:'sala', pt:'A sala de estar', fr:'Le salon', en:'The living room', p:`
o sofá|le canapé|the sofa
a poltrona|le fauteuil|the armchair
a almofada|le coussin|the cushion
o tapete|le tapis|the rug
a estante|l'étagère (f.)|the bookshelf
a mesa de centro|la table basse|the coffee table
a lareira|la cheminée|the fireplace
a cortina|le rideau|the curtain
a janela|la fenêtre|the window
o abajur|la lampe|the lamp
o quadro|le tableau|the painting
o relógio|l'horloge (f.)|the clock
a televisão|la télévision|the television
o controle remoto|la télécommande|the remote control
a planta|la plante|the plant
a manta|le plaid|the throw blanket
o chão|le sol|the floor
o teto|le plafond|the ceiling`, f:`
Fique à vontade.|Fais comme chez toi.|Make yourself at home.
Pode fechar as cortinas?|Tu peux fermer les rideaux ?|Can you close the curtains?
Vamos ver um filme hoje à noite?|On regarde un film ce soir ?|Shall we watch a movie tonight?
Adoro ler perto da lareira.|J'adore lire près de la cheminée.|I love reading by the fireplace.
Onde está o controle remoto?|Où est la télécommande ?|Where's the remote control?
A sala é clara e aconchegante.|Le salon est lumineux et chaleureux.|The living room is bright and cosy.`},
{id:'quarto', pt:'O quarto', fr:'La chambre', en:'The bedroom', p:`
a cama|le lit|the bed
o travesseiro|l'oreiller (m.)|the pillow
o lençol|le drap|the sheet
o cobertor|la couverture|the blanket
o edredom|la couette|the duvet
o colchão|le matelas|the mattress
o guarda-roupa|l'armoire (f.)|the wardrobe
a gaveta|le tiroir|the drawer
o cabide|le cintre|the hanger
a mesa de cabeceira|la table de chevet|the bedside table
o despertador|le réveil|the alarm clock
o espelho|le miroir|the mirror
o pijama|le pyjama|the pyjamas
o chinelo|les chaussons (m.)|the slippers
a persiana|le volet|the shutter
o sonho|le rêve|the dream`, f:`
Estou morrendo de sono.|Je tombe de sommeil.|I'm falling asleep on my feet.
Você arrumou a cama?|Tu as fait ton lit ?|Did you make your bed?
O despertador tocou às sete.|Le réveil a sonné à sept heures.|The alarm went off at seven.
Durma bem!|Dors bien !|Sleep well!
Tive um sonho estranho esta noite.|J'ai fait un rêve bizarre cette nuit.|I had a strange dream last night.
Vou trocar os lençóis.|Je vais changer les draps.|I'm going to change the sheets.`},
{id:'banheiro', pt:'O banheiro', fr:'La salle de bains', en:'The bathroom', p:`
o chuveiro|la douche|the shower
a banheira|la baignoire|the bathtub
o vaso sanitário|les toilettes (f.)|the toilet
a pia|le lavabo|the washbasin
a toalha|la serviette|the towel
o sabonete|le savon|the soap
o xampu|le shampooing|the shampoo
a escova de dentes|la brosse à dents|the toothbrush
a pasta de dentes|le dentifrice|the toothpaste
o pente|le peigne|the comb
o secador de cabelo|le sèche-cheveux|the hairdryer
o papel higiênico|le papier toilette|the toilet paper
o espelho|le miroir|the mirror
o creme hidratante|la crème hydratante|the moisturiser
o perfume|le parfum|the perfume
o tapete de banheiro|le tapis de bain|the bath mat`, f:`
Vou tomar um banho rápido.|Je vais prendre une douche rapide.|I'm going to take a quick shower.
A água está fria demais.|L'eau est trop froide.|The water is too cold.
Acabou o papel higiênico.|Il n'y a plus de papier toilette.|We're out of toilet paper.
Não esqueça de escovar os dentes.|N'oublie pas de te brosser les dents.|Don't forget to brush your teeth.
Pode me trazer uma toalha limpa?|Tu peux m'apporter une serviette propre ?|Can you bring me a clean towel?
O banheiro está ocupado.|La salle de bains est occupée.|The bathroom is busy.`},
{id:'escritorio', pt:'O escritório em casa', fr:'Le bureau', en:'The home office', p:`
a escrivaninha|le bureau|the desk
a cadeira|la chaise|the chair
o computador|l'ordinateur (m.)|the computer
o teclado|le clavier|the keyboard
o mouse|la souris|the mouse
a tela|l'écran (m.)|the screen
a impressora|l'imprimante (f.)|the printer
o caderno|le cahier|the notebook
a caneta|le stylo|the pen
o lápis|le crayon|the pencil
o grampeador|l'agrafeuse (f.)|the stapler
a pasta|le dossier|the folder
o carregador|le chargeur|the charger
a tomada|la prise|the socket
a luminária|la lampe de bureau|the desk lamp
a agenda|l'agenda (m.)|the planner`, f:`
A internet caiu.|Internet ne marche plus.|The internet is down.
Tenho uma reunião às dez.|J'ai une réunion à dix heures.|I have a meeting at ten.
Você pode imprimir isto para mim?|Tu peux m'imprimer ça ?|Can you print this for me?
Esqueci a senha.|J'ai oublié mon mot de passe.|I forgot my password.
Vou fazer uma pausa para o café.|Je fais une pause café.|I'm taking a coffee break.
Preciso carregar o celular.|Je dois recharger mon portable.|I need to charge my phone.`},
{id:'mercado', pt:'O mercado', fr:'Le supermarché', en:'The supermarket', p:`
o carrinho|le chariot|the trolley
a cesta|le panier|the basket
o caixa|la caisse|the checkout
a sacola|le sac|the bag
o preço|le prix|the price
a promoção|la promotion|the special offer
o recibo|le ticket de caisse|the receipt
as frutas|les fruits (m.)|the fruit
os legumes|les légumes (m.)|the vegetables
a carne|la viande|the meat
o peixe|le poisson|the fish
o leite|le lait|the milk
os ovos|les œufs (m.)|the eggs
o queijo|le fromage|the cheese
o arroz|le riz|the rice
a farinha|la farine|the flour
o corredor|le rayon|the aisle
a lista de compras|la liste de courses|the shopping list`, f:`
Quanto custa isto?|Combien ça coûte ?|How much is this?
Onde fica o leite, por favor?|Où se trouve le lait, s'il vous plaît ?|Where can I find the milk, please?
Posso pagar com cartão?|Je peux payer par carte ?|Can I pay by card?
Você precisa de uma sacola?|Vous avez besoin d'un sac ?|Do you need a bag?
Esqueci a lista de compras em casa.|J'ai oublié la liste de courses à la maison.|I left the shopping list at home.
Estes tomates estão bem maduros.|Ces tomates sont bien mûres.|These tomatoes are nice and ripe.`},
{id:'padaria', pt:'A padaria', fr:'La boulangerie', en:'The bakery', p:`
o pão|le pain|the bread
a baguete|la baguette|the baguette
o croissant|le croissant|the croissant
o pão de chocolate|le pain au chocolat|the chocolate croissant
o bolo|le gâteau|the cake
a torta|la tarte|the tart
o biscoito|le biscuit|the biscuit
a massa|la pâte|the dough
o fermento|la levure|the yeast
a manteiga|le beurre|the butter
o açúcar|le sucre|the sugar
o padeiro|le boulanger|the baker
a vitrine|la vitrine|the shop window
a fatia|la tranche|the slice
a migalha|la miette|the crumb
quentinho|tout chaud|warm, fresh from the oven`, f:`
Uma baguete, por favor.|Une baguette, s'il vous plaît.|A baguette, please.
Ainda tem croissants?|Il vous reste des croissants ?|Do you have any croissants left?
Este pão acabou de sair do forno.|Ce pain sort du four.|This bread is fresh out of the oven.
Pode cortar em fatias?|Vous pouvez le trancher ?|Could you slice it?
Vou levar duas fatias de torta.|Je vais prendre deux parts de tarte.|I'll take two slices of tart.
É para viagem.|C'est à emporter.|It's to take away.`},
{id:'cafe', pt:'O café', fr:'Le café', en:'The coffee shop', p:`
o cardápio|la carte|the menu
o garçom|le serveur|the waiter
a xícara|la tasse|the cup
o pires|la soucoupe|the saucer
o café expresso|l'expresso (m.)|the espresso
o café com leite|le café au lait|the white coffee
o chá|le thé|the tea
o chocolate quente|le chocolat chaud|the hot chocolate
o suco|le jus|the juice
a mesa|la table|the table
a varanda|la terrasse|the terrace
a conta|l'addition (f.)|the bill
a gorjeta|le pourboire|the tip
o guardanapo|la serviette|the napkin
o açúcar|le sucre|the sugar
o canudo|la paille|the straw`, f:`
Um café, por favor.|Un café, s'il vous plaît.|A coffee, please.
Esta mesa está livre?|Cette table est libre ?|Is this table free?
A conta, por favor.|L'addition, s'il vous plaît.|The bill, please.
Vamos sentar na varanda?|On s'installe en terrasse ?|Shall we sit on the terrace?
Vocês têm leite vegetal?|Vous avez du lait végétal ?|Do you have plant milk?
Fica comigo, eu convido.|C'est pour moi, je t'invite.|This one's on me.`},
{id:'restaurante', pt:'O restaurante', fr:'Le restaurant', en:'The restaurant', p:`
a reserva|la réservation|the booking
a entrada|l'entrée (f.)|the starter
o prato principal|le plat principal|the main course
a sobremesa|le dessert|the dessert
o vinho|le vin|the wine
a garrafa|la bouteille|the bottle
a taça|le verre à vin|the wine glass
a toalha de mesa|la nappe|the tablecloth
o cozinheiro|le cuisinier|the cook
o chef|le chef|the chef
mal passado|saignant|rare
ao ponto|à point|medium
bem passado|bien cuit|well done
o prato do dia|le plat du jour|the dish of the day
vegetariano|végétarien|vegetarian
delicioso|délicieux|delicious`, f:`
Reservei uma mesa para dois.|J'ai réservé une table pour deux.|I've booked a table for two.
O que você recomenda?|Qu'est-ce que vous recommandez ?|What do you recommend?
Sou alérgica a nozes.|Je suis allergique aux noix.|I'm allergic to nuts.
Estava delicioso, obrigada.|C'était délicieux, merci.|It was delicious, thank you.
Podemos ver o cardápio de sobremesas?|On peut voir la carte des desserts ?|Can we see the dessert menu?
Bom apetite!|Bon appétit !|Enjoy your meal!`},
{id:'cidade', pt:'A rua e a cidade', fr:'La rue et la ville', en:'The street and the city', p:`
a calçada|le trottoir|the pavement
a faixa de pedestres|le passage piéton|the pedestrian crossing
o semáforo|le feu|the traffic light
a esquina|le coin de la rue|the corner
o cruzamento|le carrefour|the crossroads
a praça|la place|the square
o parque|le parc|the park
a ponte|le pont|the bridge
o prédio|l'immeuble (m.)|the building
o bairro|le quartier|the neighbourhood
a prefeitura|la mairie|the town hall
a igreja|l'église (f.)|the church
a farmácia|la pharmacie|the chemist's
o ponto de ônibus|l'arrêt de bus (m.)|the bus stop
a placa|le panneau|the sign
o mapa|le plan|the map`, f:`
Com licença, onde fica a estação?|Excusez-moi, où est la gare ?|Excuse me, where's the station?
Siga em frente e vire à esquerda.|Allez tout droit et tournez à gauche.|Go straight ahead and turn left.
É longe daqui?|C'est loin d'ici ?|Is it far from here?
Fica a dez minutos a pé.|C'est à dix minutes à pied.|It's a ten-minute walk.
Estou perdida.|Je suis perdue.|I'm lost.
Atravesse a ponte e você chega.|Traversez le pont et vous y êtes.|Cross the bridge and you're there.`},
{id:'viagem', pt:'A estação e o aeroporto', fr:'La gare et l\'aéroport', en:'The station and the airport', p:`
o trem|le train|the train
a plataforma|le quai|the platform
a passagem|le billet|the ticket
ida e volta|aller-retour|return
o horário|l'horaire (m.)|the timetable
o atraso|le retard|the delay
o avião|l'avion (m.)|the plane
o voo|le vol|the flight
o portão de embarque|la porte d'embarquement|the boarding gate
o cartão de embarque|la carte d'embarquement|the boarding pass
a mala|la valise|the suitcase
a bagagem de mão|le bagage à main|the hand luggage
o passaporte|le passeport|the passport
a alfândega|la douane|customs
a chegada|l'arrivée (f.)|arrivals
a partida|le départ|departures`, f:`
Uma passagem de ida e volta para Lyon, por favor.|Un aller-retour pour Lyon, s'il vous plaît.|A return ticket to Lyon, please.
O trem está atrasado.|Le train a du retard.|The train is delayed.
De qual plataforma sai o trem?|Le train part de quel quai ?|Which platform does the train leave from?
Onde faço o check-in?|Où est l'enregistrement ?|Where do I check in?
Perdi minha mala.|J'ai perdu ma valise.|I've lost my suitcase.
Boa viagem!|Bon voyage !|Have a good trip!`},
{id:'hotel', pt:'O hotel', fr:'L\'hôtel', en:'The hotel', p:`
a recepção|la réception|the reception
o quarto de casal|la chambre double|the double room
a chave|la clé|the key
o elevador|l'ascenseur (m.)|the lift
o andar|l'étage (m.)|the floor
a escada|l'escalier (m.)|the stairs
o café da manhã|le petit-déjeuner|breakfast
a vista|la vue|the view
a varanda|le balcon|the balcony
o ar-condicionado|la climatisation|the air conditioning
a toalha|la serviette|the towel
o hóspede|le client|the guest
a diária|la nuit|the night (stay)
a saída|le départ|check-out
o recepcionista|le réceptionniste|the receptionist`, f:`
Tenho uma reserva em nome de Martin.|J'ai une réservation au nom de Martin.|I have a reservation under the name Martin.
A que horas é o café da manhã?|Le petit-déjeuner est à quelle heure ?|What time is breakfast?
O quarto tem vista para o mar?|La chambre a vue sur la mer ?|Does the room have a sea view?
O chuveiro não está funcionando.|La douche ne marche pas.|The shower isn't working.
Podemos deixar as malas aqui?|On peut laisser nos valises ici ?|Can we leave our bags here?
A que horas temos que sair?|À quelle heure faut-il libérer la chambre ?|What time is check-out?`},
{id:'saude', pt:'O médico e a farmácia', fr:'Le médecin et la pharmacie', en:'The doctor and the chemist', p:`
a consulta|le rendez-vous|the appointment
o médico|le médecin|the doctor
a receita|l'ordonnance (f.)|the prescription
o remédio|le médicament|the medicine
o comprimido|le comprimé|the tablet
a febre|la fièvre|the fever
a dor de cabeça|le mal de tête|the headache
a tosse|la toux|the cough
o resfriado|le rhume|the cold
a alergia|l'allergie (f.)|the allergy
o curativo|le pansement|the plaster
o termômetro|le thermomètre|the thermometer
o xarope|le sirop|the syrup
a dor de garganta|le mal de gorge|the sore throat
o plano de saúde|la mutuelle|health insurance
o pronto-socorro|les urgences (f.)|A&E, the emergency room`, f:`
Não estou me sentindo bem.|Je ne me sens pas bien.|I don't feel well.
Estou com dor de cabeça.|J'ai mal à la tête.|I have a headache.
Gostaria de marcar uma consulta.|Je voudrais prendre rendez-vous.|I'd like to make an appointment.
Tome um comprimido três vezes ao dia.|Prenez un comprimé trois fois par jour.|Take one tablet three times a day.
Você tem algo para tosse?|Vous avez quelque chose contre la toux ?|Do you have something for a cough?
Melhoras!|Bon rétablissement !|Get well soon!`},
{id:'praia', pt:'A praia', fr:'La plage', en:'The beach', p:`
a areia|le sable|the sand
o mar|la mer|the sea
a onda|la vague|the wave
a concha|le coquillage|the shell
o guarda-sol|le parasol|the beach umbrella
a toalha de praia|la serviette de plage|the beach towel
o protetor solar|la crème solaire|the sun cream
os óculos de sol|les lunettes de soleil (f.)|the sunglasses
o maiô|le maillot de bain|the swimsuit
a maré|la marée|the tide
o salva-vidas|le maître-nageur|the lifeguard
o castelo de areia|le château de sable|the sandcastle
a gaivota|la mouette|the seagull
o pôr do sol|le coucher de soleil|the sunset
a ilha|l'île (f.)|the island
o barco|le bateau|the boat`, f:`
A água está ótima!|L'eau est super bonne !|The water's lovely!
Passe protetor solar.|Mets de la crème solaire.|Put on some sun cream.
A maré está subindo.|La marée monte.|The tide is coming in.
Vamos ver o pôr do sol?|On va voir le coucher de soleil ?|Shall we watch the sunset?
Cuidado com as ondas.|Attention aux vagues.|Watch out for the waves.
Esqueci os óculos de sol.|J'ai oublié mes lunettes de soleil.|I forgot my sunglasses.`},
{id:'campo', pt:'O campo e a montanha', fr:'La campagne et la montagne', en:'The countryside and the mountains', p:`
a montanha|la montagne|the mountain
o vale|la vallée|the valley
o rio|la rivière|the river
o lago|le lac|the lake
a floresta|la forêt|the forest
o campo|le champ|the field
a fazenda|la ferme|the farm
a vaca|la vache|the cow
a ovelha|le mouton|the sheep
o cavalo|le cheval|the horse
a trilha|le sentier|the trail
o pico|le sommet|the summit
a cachoeira|la cascade|the waterfall
a neve|la neige|the snow
a cabana|le chalet|the cabin
a mochila|le sac à dos|the backpack`, f:`
Que vista linda!|Quelle vue magnifique !|What a beautiful view!
Vamos fazer uma trilha amanhã.|On fait une randonnée demain.|Let's go hiking tomorrow.
O ar aqui é tão puro.|L'air est si pur ici.|The air is so clean here.
Ainda falta muito para o topo?|C'est encore loin, le sommet ?|Is it much further to the top?
Vamos fazer um piquenique perto do lago.|On pique-nique près du lac.|Let's have a picnic by the lake.
Está nevando nas montanhas.|Il neige en montagne.|It's snowing in the mountains.`},
{id:'escola', pt:'A escola e a universidade', fr:'L\'école et l\'université', en:'School and university', p:`
a sala de aula|la salle de classe|the classroom
o quadro|le tableau|the board
o professor|le professeur|the teacher
o aluno|l'élève (m./f.)|the pupil
o estudante|l'étudiant (m.)|the student
a aula|le cours|the lesson
a prova|l'examen (m.)|the exam
a nota|la note|the grade
o dever de casa|les devoirs (m.)|the homework
o diploma|le diplôme|the degree
a mochila|le cartable|the school bag
a borracha|la gomme|the rubber, eraser
a régua|la règle|the ruler
o intervalo|la récréation|the break
a matéria|la matière|the subject
a biblioteca|la bibliothèque|the library`, f:`
Passei na prova!|J'ai réussi mon examen !|I passed my exam!
Pode repetir, por favor?|Vous pouvez répéter, s'il vous plaît ?|Could you repeat that, please?
Como se diz isso em francês?|Comment on dit ça en français ?|How do you say that in French?
Não entendi a pergunta.|Je n'ai pas compris la question.|I didn't understand the question.
A aula começa às oito.|Le cours commence à huit heures.|The lesson starts at eight.
Ele se forma no ano que vem.|Il obtient son diplôme l'année prochaine.|He graduates next year.`},
{id:'roupas', pt:'A loja de roupas', fr:'Le magasin de vêtements', en:'The clothes shop', p:`
a camisa|la chemise|the shirt
a camiseta|le tee-shirt|the T-shirt
a blusa|le chemisier|the blouse
o suéter|le pull|the jumper
o casaco|le manteau|the coat
a jaqueta|la veste|the jacket
a calça|le pantalon|the trousers
a saia|la jupe|the skirt
o vestido|la robe|the dress
os sapatos|les chaussures (f.)|the shoes
o cachecol|l'écharpe (f.)|the scarf
o tamanho|la taille|the size
o provador|la cabine d'essayage|the fitting room
o cinto|la ceinture|the belt
a bolsa|le sac à main|the handbag
a liquidação|les soldes (m.)|the sales`, f:`
Posso provar este vestido?|Je peux essayer cette robe ?|Can I try on this dress?
Vocês têm um tamanho maior?|Vous l'avez dans une taille au-dessus ?|Do you have it in a bigger size?
Ficou perfeito em você.|Ça te va parfaitement.|It suits you perfectly.
Estou só olhando, obrigada.|Je regarde seulement, merci.|I'm just looking, thank you.
Onde fica o provador?|Où sont les cabines d'essayage ?|Where are the fitting rooms?
Está em liquidação?|C'est en solde ?|Is it on sale?`},
{id:'livraria', pt:'A livraria e a biblioteca', fr:'La librairie et la bibliothèque', en:'The bookshop and the library', p:`
o livro|le livre|the book
a livraria|la librairie|the bookshop
a biblioteca|la bibliothèque|the library
o romance|le roman|the novel
a poesia|la poésie|poetry
o conto|le conte|the tale
o autor|l'auteur (m.)|the author
a página|la page|the page
o capítulo|le chapitre|the chapter
a capa|la couverture|the cover
o marcador|le marque-page|the bookmark
a prateleira|le rayon|the shelf
o empréstimo|le prêt|the loan
o leitor|le lecteur|the reader
a edição|l'édition (f.)|the edition
o personagem|le personnage|the character`, f:`
Estou procurando um livro de Victor Hugo.|Je cherche un livre de Victor Hugo.|I'm looking for a book by Victor Hugo.
Posso pegar este livro emprestado?|Je peux emprunter ce livre ?|Can I borrow this book?
Tenho que devolver o livro até sexta.|Je dois rendre le livre avant vendredi.|I have to return the book by Friday.
Não consigo largar este romance.|Je n'arrive pas à lâcher ce roman.|I can't put this novel down.
Qual é o seu livro preferido?|Quel est ton livre préféré ?|What's your favourite book?
O final me surpreendeu.|La fin m'a surprise.|The ending surprised me.`},
{id:'museu', pt:'O museu', fr:'Le musée', en:'The museum', p:`
a exposição|l'exposition (f.)|the exhibition
a obra de arte|l'œuvre d'art (f.)|the work of art
o quadro|le tableau|the painting
a escultura|la sculpture|the sculpture
o pintor|le peintre|the painter
a moldura|le cadre|the frame
a sala|la salle|the room
o guia|le guide|the guide
o ingresso|le billet d'entrée|the admission ticket
a bilheteria|la billetterie|the ticket office
a entrada gratuita|l'entrée gratuite (f.)|free admission
o retrato|le portrait|the portrait
a paisagem|le paysage|the landscape
o século|le siècle|the century
a obra-prima|le chef-d'œuvre|the masterpiece
a loja do museu|la boutique du musée|the museum shop`, f:`
A que horas o museu abre?|Le musée ouvre à quelle heure ?|What time does the museum open?
Dois ingressos, por favor.|Deux billets, s'il vous plaît.|Two tickets, please.
É proibido tirar fotos com flash.|Les photos au flash sont interdites.|Flash photography is not allowed.
Este quadro é do século dezenove.|Ce tableau date du dix-neuvième siècle.|This painting is from the nineteenth century.
Tem visita guiada em inglês?|Il y a une visite guidée en anglais ?|Is there a guided tour in English?
Que obra-prima!|Quel chef-d'œuvre !|What a masterpiece!`},
{id:'correio', pt:'O banco e o correio', fr:'La banque et la poste', en:'The bank and the post office', p:`
a conta bancária|le compte bancaire|the bank account
o caixa eletrônico|le distributeur|the cash machine
o dinheiro|l'argent (m.)|money
a moeda|la pièce|the coin
a nota|le billet|the banknote
o cartão|la carte bancaire|the bank card
a senha|le code|the PIN
o troco|la monnaie|the change
a carta|la lettre|the letter
o envelope|l'enveloppe (f.)|the envelope
o selo|le timbre|the stamp
o pacote|le colis|the parcel
o endereço|l'adresse (f.)|the address
o carteiro|le facteur|the postman
a caixa de correio|la boîte aux lettres|the letterbox
a fila|la file d'attente|the queue`, f:`
Onde tem um caixa eletrônico?|Où est le distributeur le plus proche ?|Where's the nearest cash machine?
Quero enviar este pacote para o Brasil.|Je voudrais envoyer ce colis au Brésil.|I'd like to send this parcel to Brazil.
Quanto custa um selo para o exterior?|C'est combien, un timbre pour l'étranger ?|How much is a stamp for abroad?
Você tem troco para vinte euros?|Vous avez la monnaie sur vingt euros ?|Do you have change for twenty euros?
A fila está enorme.|La file d'attente est énorme.|The queue is huge.
Escreva o endereço aqui.|Écrivez l'adresse ici.|Write the address here.`},
{id:'limpeza', pt:'A limpeza e a lavanderia', fr:'Le ménage et la lessive', en:'Cleaning and laundry', p:`
a vassoura|le balai|the broom
o aspirador|l'aspirateur (m.)|the vacuum cleaner
o esfregão|la serpillière|the mop
o balde|le seau|the bucket
a esponja|l'éponge (f.)|the sponge
o pano|le chiffon|the cloth
o detergente|le liquide vaisselle|the washing-up liquid
a máquina de lavar|la machine à laver|the washing machine
o sabão em pó|la lessive|the washing powder
o varal|l'étendoir (m.)|the clothes horse
o prendedor|la pince à linge|the clothes peg
o ferro de passar|le fer à repasser|the iron
a roupa suja|le linge sale|the dirty laundry
o lixo|la poubelle|the bin
a poeira|la poussière|the dust
a mancha|la tache|the stain`, f:`
Vou passar o aspirador.|Je vais passer l'aspirateur.|I'm going to vacuum.
Você pode tirar o lixo?|Tu peux sortir la poubelle ?|Can you take the bin out?
A roupa já está seca.|Le linge est déjà sec.|The laundry is already dry.
Essa mancha não sai.|Cette tache ne part pas.|This stain won't come out.
Vamos dividir as tarefas.|On partage les tâches.|Let's share the chores.
Preciso passar esta camisa.|Je dois repasser cette chemise.|I need to iron this shirt.`},
{id:'carro', pt:'O carro e a garagem', fr:'La voiture et le garage', en:'The car and the garage', p:`
o carro|la voiture|the car
o volante|le volant|the steering wheel
o pneu|le pneu|the tyre
o freio|le frein|the brake
o motor|le moteur|the engine
o porta-malas|le coffre|the boot
o cinto de segurança|la ceinture de sécurité|the seat belt
a carteira de motorista|le permis de conduire|the driving licence
o posto de gasolina|la station-service|the petrol station
a gasolina|l'essence (f.)|petrol
o estacionamento|le parking|the car park
o engarrafamento|l'embouteillage (m.)|the traffic jam
a estrada|la route|the road
a rodovia|l'autoroute (f.)|the motorway
o pedágio|le péage|the toll
a oficina|le garage|the garage (repairs)`, f:`
Coloque o cinto de segurança.|Attache ta ceinture.|Fasten your seat belt.
Estamos presos no trânsito.|On est coincés dans les bouchons.|We're stuck in traffic.
Preciso abastecer.|Je dois faire le plein.|I need to fill up.
Onde posso estacionar?|Où est-ce que je peux me garer ?|Where can I park?
O pneu furou.|J'ai crevé.|I've got a flat tyre.
Dirija devagar, está chovendo.|Roule doucement, il pleut.|Drive slowly, it's raining.`},
{id:'festa', pt:'A festa e as celebrações', fr:'La fête et les célébrations', en:'Parties and celebrations', p:`
o aniversário|l'anniversaire (m.)|the birthday
o presente|le cadeau|the present
o convite|l'invitation (f.)|the invitation
o convidado|l'invité (m.)|the guest
as velas|les bougies (f.)|the candles
o bolo de aniversário|le gâteau d'anniversaire|the birthday cake
o casamento|le mariage|the wedding
o brinde|le toast|the toast
o champanhe|le champagne|champagne
a música|la musique|the music
a dança|la danse|the dance
o Natal|Noël (m.)|Christmas
o Ano-Novo|le Nouvel An|New Year
a ceia|le réveillon|the festive dinner
os fogos de artifício|le feu d'artifice|the fireworks
a fantasia|le déguisement|the costume`, f:`
Feliz aniversário!|Joyeux anniversaire !|Happy birthday!
Feliz Natal e feliz Ano-Novo!|Joyeux Noël et bonne année !|Merry Christmas and Happy New Year!
Saúde!|Santé ! / À la vôtre !|Cheers!
Obrigada pelo convite.|Merci pour l'invitation.|Thank you for the invitation.
Vamos fazer um brinde aos noivos.|Portons un toast aux mariés.|Let's raise a toast to the bride and groom.
A festa estava ótima!|C'était une super fête !|It was a great party!`},
{id:'esporte', pt:'A academia e o esporte', fr:'La salle de sport et le sport', en:'The gym and sport', p:`
a academia|la salle de sport|the gym
o treino|l'entraînement (m.)|the workout
o alongamento|l'étirement (m.)|the stretch
a corrida|la course à pied|running
a caminhada|la marche|walking
a natação|la natation|swimming
a bicicleta|le vélo|the bike
o tapete de ioga|le tapis de yoga|the yoga mat
o peso|l'haltère (m.)|the dumbbell
o músculo|le muscle|the muscle
o suor|la transpiration|sweat
a garrafa de água|la gourde|the water bottle
o tênis|les baskets (f.)|the trainers
o time|l'équipe (f.)|the team
o jogo|le match|the match
cansado|fatigué|tired`, f:`
Estou sem fôlego.|Je suis à bout de souffle.|I'm out of breath.
Vou à academia três vezes por semana.|Je vais à la salle trois fois par semaine.|I go to the gym three times a week.
Não esqueça de alongar.|N'oublie pas de t'étirer.|Don't forget to stretch.
Minhas pernas estão doendo.|J'ai mal aux jambes.|My legs are aching.
Vamos caminhar no parque?|On va marcher au parc ?|Shall we go for a walk in the park?
Quem ganhou o jogo?|Qui a gagné le match ?|Who won the match?`},
{id:'clima', pt:'O tempo e as estações', fr:'Le temps et les saisons', en:'Weather and seasons', p:`
o sol|le soleil|the sun
a chuva|la pluie|the rain
a nuvem|le nuage|the cloud
o vento|le vent|the wind
a tempestade|l'orage (m.)|the storm
o trovão|le tonnerre|thunder
o relâmpago|l'éclair (m.)|lightning
a neblina|le brouillard|fog
o arco-íris|l'arc-en-ciel (m.)|the rainbow
o guarda-chuva|le parapluie|the umbrella
a primavera|le printemps|spring
o verão|l'été (m.)|summer
o outono|l'automne (m.)|autumn
o inverno|l'hiver (m.)|winter
a temperatura|la température|the temperature
úmido|humide|humid`, f:`
Que tempo está fazendo?|Quel temps fait-il ?|What's the weather like?
Está chovendo muito.|Il pleut beaucoup.|It's pouring.
Faz muito calor hoje.|Il fait très chaud aujourd'hui.|It's very hot today.
Leve o guarda-chuva.|Prends ton parapluie.|Take your umbrella.
Olha, um arco-íris!|Regarde, un arc-en-ciel !|Look, a rainbow!
O outono é a minha estação preferida.|L'automne est ma saison préférée.|Autumn is my favourite season.`},
{id:'corpo', pt:'O corpo', fr:'Le corps', en:'The body', p:`
a cabeça|la tête|the head
o rosto|le visage|the face
o cabelo|les cheveux (m.)|the hair
os olhos|les yeux (m.)|the eyes
o nariz|le nez|the nose
a boca|la bouche|the mouth
o dente|la dent|the tooth
a orelha|l'oreille (f.)|the ear
o pescoço|le cou|the neck
o ombro|l'épaule (f.)|the shoulder
o braço|le bras|the arm
a mão|la main|the hand
o dedo|le doigt|the finger
as costas|le dos|the back
a perna|la jambe|the leg
o joelho|le genou|the knee
o pé|le pied|the foot
o coração|le cœur|the heart`, f:`
Estou com dor nas costas.|J'ai mal au dos.|My back hurts.
Ela tem olhos castanhos.|Elle a les yeux marron.|She has brown eyes.
Lave as mãos antes de comer.|Lave-toi les mains avant de manger.|Wash your hands before eating.
Torci o tornozelo.|Je me suis tordu la cheville.|I twisted my ankle.
De coração.|De tout cœur.|With all my heart.
Fique com os pés no chão.|Garde les pieds sur terre.|Keep your feet on the ground.`},
{id:'sentimentos', pt:'Os sentimentos', fr:'Les sentiments', en:'Feelings', p:`
feliz|heureux, heureuse|happy
triste|triste|sad
cansada|fatiguée|tired
animada|enthousiaste|excited
nervosa|nerveuse|nervous
preocupada|inquiète|worried
calma|calme|calm
orgulhosa|fière|proud
surpresa|surprise|surprised
com saudade|nostalgique|homesick, missing someone
irritada|agacée|annoyed
com medo|effrayée|scared
grata|reconnaissante|grateful
entediada|ennuyée|bored
apaixonada|amoureuse|in love
a alegria|la joie|joy`, f:`
Estou tão feliz por você!|Je suis tellement contente pour toi !|I'm so happy for you!
Sinto sua falta.|Tu me manques.|I miss you.
Não se preocupe.|Ne t'inquiète pas.|Don't worry.
Estou orgulhosa de você.|Je suis fière de toi.|I'm proud of you.
Hoje estou meio para baixo.|Aujourd'hui, j'ai un coup de blues.|I'm feeling a bit down today.
Que alívio!|Quel soulagement !|What a relief!`},
{id:'trabalho', pt:'O trabalho e as reuniões', fr:'Le travail et les réunions', en:'Work and meetings', p:`
a empresa|l'entreprise (f.)|the company
o colega|le collègue|the colleague
o chefe|le patron|the boss
a reunião|la réunion|the meeting
o prazo|la date limite|the deadline
o projeto|le projet|the project
o relatório|le rapport|the report
o salário|le salaire|the salary
a entrevista|l'entretien (m.)|the interview
o currículo|le CV|the CV
a vaga|le poste|the position
as férias|les vacances (f.)|the holidays
o horário de trabalho|les horaires (m.)|working hours
o e-mail|le courriel|the e-mail
a apresentação|la présentation|the presentation
a pauta|l'ordre du jour (m.)|the agenda`, f:`
Vamos marcar uma reunião.|On fixe une réunion.|Let's set up a meeting.
O prazo é sexta-feira.|La date limite, c'est vendredi.|The deadline is Friday.
Vou te mandar um e-mail.|Je t'envoie un mail.|I'll send you an e-mail.
Tenho uma entrevista amanhã.|J'ai un entretien demain.|I have an interview tomorrow.
Estou de férias a partir de segunda.|Je suis en vacances à partir de lundi.|I'm on holiday from Monday.
Bom trabalho, equipe!|Bon travail, l'équipe !|Good job, team!`},
{id:'cinema', pt:'O cinema e o teatro', fr:'Le cinéma et le théâtre', en:'Cinema and theatre', p:`
o filme|le film|the film
a tela|l'écran (m.)|the screen
a sessão|la séance|the showing
a legenda|les sous-titres (m.)|the subtitles
dublado|doublé|dubbed
o ator|l'acteur (m.)|the actor
a atriz|l'actrice (f.)|the actress
o diretor|le réalisateur|the director
a peça|la pièce de théâtre|the play
o palco|la scène|the stage
a poltrona|le fauteuil|the seat
o intervalo|l'entracte (m.)|the interval
os aplausos|les applaudissements (m.)|the applause
a pipoca|le pop-corn|popcorn
a estreia|la première|the premiere
o enredo|l'intrigue (f.)|the plot`, f:`
A que horas começa a sessão?|La séance commence à quelle heure ?|What time does the showing start?
Prefiro com legendas.|Je préfère en version originale sous-titrée.|I prefer it with subtitles.
O filme foi emocionante.|Le film était émouvant.|The film was moving.
Sem spoilers, por favor!|Pas de spoilers, s'il te plaît !|No spoilers, please!
Os atores foram muito aplaudidos.|Les acteurs ont été très applaudis.|The actors got a lot of applause.
Vamos ao teatro no sábado?|On va au théâtre samedi ?|Shall we go to the theatre on Saturday?`},
{id:'feira', pt:'A feira', fr:'Le marché', en:'The open-air market', p:`
a barraca|l'étal (m.)|the stall
o feirante|le marchand|the stallholder
a maçã|la pomme|the apple
a pera|la poire|the pear
o morango|la fraise|the strawberry
a uva|le raisin|the grape
o limão|le citron|the lemon
a cenoura|la carotte|the carrot
a batata|la pomme de terre|the potato
a alface|la salade|the lettuce
o alho|l'ail (m.)|garlic
a cebola|l'oignon (m.)|the onion
as ervas|les herbes (f.)|the herbs
o quilo|le kilo|the kilo
maduro|mûr|ripe
fresco|frais|fresh`, f:`
Me vê um quilo de maçãs, por favor.|Un kilo de pommes, s'il vous plaît.|A kilo of apples, please.
Estão frescos?|Ils sont frais ?|Are they fresh?
Quanto custa o quilo?|C'est combien le kilo ?|How much is it per kilo?
Mais alguma coisa?|Et avec ceci ?|Anything else?
Pode me dar um saquinho?|Vous pouvez me donner un petit sac ?|Could I have a small bag?
Fica com o troco.|Gardez la monnaie.|Keep the change.`},
{id:'casa', pt:'A casa por fora', fr:'La maison de l\'extérieur', en:'The outside of the house', p:`
a porta|la porte|the door
a campainha|la sonnette|the doorbell
a fechadura|la serrure|the lock
o telhado|le toit|the roof
a parede|le mur|the wall
a chaminé|la cheminée|the chimney
o portão|le portail|the gate
a garagem|le garage|the garage
o quintal|la cour|the yard
a varanda|la véranda|the porch
o sótão|le grenier|the attic
o porão|la cave|the cellar
o vizinho|le voisin|the neighbour
o andar térreo|le rez-de-chaussée|the ground floor
a mudança|le déménagement|the move
o aluguel|le loyer|the rent`, f:`
Alguém tocou a campainha.|Quelqu'un a sonné.|Someone rang the doorbell.
Você trancou a porta?|Tu as fermé la porte à clé ?|Did you lock the door?
Nossos vizinhos são muito simpáticos.|Nos voisins sont très sympas.|Our neighbours are very nice.
Moramos no terceiro andar.|On habite au troisième étage.|We live on the third floor.
Vamos nos mudar no mês que vem.|On déménage le mois prochain.|We're moving next month.
Bem-vindos à nossa casa!|Bienvenue chez nous !|Welcome to our home!`},
];
