// Textos em francês. fonte: 'original' (texto do autor, domínio público), 'trecho' (parte do original),
// 'adaptado' (recontado e encurtado a partir de obra em domínio público), 'proprio' (escrito para o app).
// No corpo: parágrafos separados por linha em branco; em poemas, cada linha é um verso.
// gloss: palavras destacadas no texto, com a tradução. q: perguntas (m = marcar, e = escrever).
const TEXTOS_FR = [
{id:'fr-corbeau', lang:'fr', cat:'infantil', nivel:'B1', poema:true, fonte:'original',
 titulo:'Le Corbeau et le Renard', autor:'Jean de La Fontaine', obra:'Fables, livre I (1668)',
 resumo:'Uma raposa elogia um corvo para roubar o queijo dele.',
 corpo:`Maître Corbeau, sur un arbre perché,
Tenait en son bec un fromage.
Maître Renard, par l'odeur alléché,
Lui tint à peu près ce langage :
« Hé ! bonjour, Monsieur du Corbeau.
Que vous êtes joli ! que vous me semblez beau !
Sans mentir, si votre ramage
Se rapporte à votre plumage,
Vous êtes le Phénix des hôtes de ces bois. »
À ces mots le Corbeau ne se sent pas de joie ;
Et pour montrer sa belle voix,
Il ouvre un large bec, laisse tomber sa proie.
Le Renard s'en saisit, et dit : « Mon bon Monsieur,
Apprenez que tout flatteur
Vit aux dépens de celui qui l'écoute :
Cette leçon vaut bien un fromage, sans doute. »
Le Corbeau, honteux et confus,
Jura, mais un peu tard, qu'on ne l'y prendrait plus.`,
 gloss:{'perché':'empoleirado','bec':'bico','alléché':'atraído','ramage':'canto (dos pássaros)','plumage':'plumagem, penas','hôtes de ces bois':'habitantes destes bosques','proie':'presa','s\'en saisit':'apanha-o','flatteur':'bajulador','aux dépens de':'às custas de','honteux':'envergonhado','confus':'confuso, sem graça','jura':'jurou'},
 q:[
  {t:'m', p:'Qu\'est-ce que le Corbeau tient dans son bec ?', o:['Un morceau de pain','Un fromage','Une graine','Un ver'], c:1},
  {t:'m', p:'Pourquoi le Renard fait-il des compliments au Corbeau ?', o:['Parce qu\'il l\'aime beaucoup','Pour apprendre à chanter','Pour lui faire lâcher le fromage','Parce qu\'il veut devenir son ami'], c:2},
  {t:'m', p:'Que se passe-t-il quand le Corbeau ouvre le bec ?', o:['Il chante très bien','Le fromage tombe','Il s\'envole','Le Renard s\'en va'], c:1},
  {t:'e', p:'Complétez la morale : « Tout ______ vit aux dépens de celui qui l\'écoute. »', r:['flatteur'], d:'Quem elogia para ganhar algo.'},
  {t:'e', p:'Comment se sent le Corbeau à la fin ? (un mot du texte)', r:['honteux','confus','honteux et confus'], d:'Ele fica envergonhado.'}
 ]},
{id:'fr-cigale', lang:'fr', cat:'infantil', nivel:'B1', poema:true, fonte:'original',
 titulo:'La Cigale et la Fourmi', autor:'Jean de La Fontaine', obra:'Fables, livre I (1668)',
 resumo:'A cigarra cantou o verão inteiro e pede comida à formiga no inverno.',
 corpo:`La Cigale, ayant chanté
Tout l'été,
Se trouva fort dépourvue
Quand la bise fut venue :
Pas un seul petit morceau
De mouche ou de vermisseau.
Elle alla crier famine
Chez la Fourmi sa voisine,
La priant de lui prêter
Quelque grain pour subsister
Jusqu'à la saison nouvelle.
« Je vous paierai, lui dit-elle,
Avant l'Oût, foi d'animal,
Intérêt et principal. »
La Fourmi n'est pas prêteuse :
C'est là son moindre défaut.
« Que faisiez-vous au temps chaud ?
Dit-elle à cette emprunteuse.
— Nuit et jour à tout venant
Je chantais, ne vous déplaise.
— Vous chantiez ? j'en suis fort aise.
Eh bien ! dansez maintenant. »`,
 gloss:{'dépourvue':'desprovida, sem nada','la bise':'o vento frio do norte (o inverno)','vermisseau':'minhoquinha','crier famine':'reclamar de fome','prêter':'emprestar','subsister':'sobreviver','l\'Oût':'agosto (a colheita)','foi d\'animal':'palavra de bicho (juro)','prêteuse':'que empresta','moindre défaut':'menor defeito','emprunteuse':'quem pede emprestado','à tout venant':'para quem passasse','fort aise':'muito contente'},
 q:[
  {t:'m', p:'Qu\'a fait la Cigale pendant l\'été ?', o:['Elle a travaillé','Elle a chanté','Elle a dormi','Elle a voyagé'], c:1},
  {t:'m', p:'Que demande la Cigale à la Fourmi ?', o:['De l\'argent','De chanter avec elle','Un peu de nourriture','Une maison'], c:2},
  {t:'m', p:'Quel est « le moindre défaut » de la Fourmi, selon le poète ?', o:['Elle n\'aime pas prêter','Elle chante faux','Elle est paresseuse','Elle ment'], c:0, e:'É uma ironia: emprestar é a última coisa que ela faria.'},
  {t:'e', p:'Que répond la Fourmi à la fin ? « Eh bien ! ______ maintenant. »', r:['dansez'], d:'O verbo de dançar, no imperativo.'},
  {t:'e', p:'Quelle saison arrive avec « la bise » ?', r:['hiver','l\'hiver'], d:'A estação fria.'}
 ]},
{id:'fr-chaperon', lang:'fr', cat:'infantil', nivel:'B1', fonte:'adaptado',
 titulo:'Le Petit Chaperon rouge', autor:'Charles Perrault', obra:'Histoires ou contes du temps passé (1697)',
 resumo:'A menina de capuz vermelho encontra o lobo a caminho da casa da avó.',
 corpo:`Il était une fois une petite fille de village, la plus jolie qu'on eût su voir. Sa mère en était folle, et sa mère-grand plus folle encore. Cette bonne femme lui fit faire un petit chaperon rouge qui lui allait si bien que partout on l'appelait le Petit Chaperon rouge.

Un jour, sa mère, ayant fait des galettes, lui dit : « Va voir comment se porte ta mère-grand, car on m'a dit qu'elle était malade. Porte-lui une galette et ce petit pot de beurre. »

Le Petit Chaperon rouge partit aussitôt. En passant dans un bois, elle rencontra le Loup, qui eut bien envie de la manger, mais il n'osa pas, à cause de quelques bûcherons qui étaient dans la forêt. Il lui demanda où elle allait. La pauvre enfant, qui ne savait pas qu'il est dangereux de s'arrêter à écouter un loup, lui répondit tout.

Le Loup prit le chemin le plus court et arriva le premier chez la mère-grand. Il frappa : toc, toc. « Tire la chevillette, la bobinette cherra », dit la bonne vieille, qui était dans son lit. Le Loup ouvrit la porte et dévora la grand-mère en un moment. Puis il se coucha dans son lit, en attendant le Petit Chaperon rouge.

Quand la petite fille arriva, elle fut bien étonnée de voir comment sa mère-grand était faite. « Ma mère-grand, que vous avez de grands bras ! — C'est pour mieux t'embrasser, ma fille. — Ma mère-grand, que vous avez de grandes oreilles ! — C'est pour mieux écouter, mon enfant. — Ma mère-grand, que vous avez de grandes dents ! — C'est pour te manger. »

Chez Perrault, l'histoire s'arrête là, et la morale prévient les jeunes filles : il ne faut pas faire confiance aux inconnus trop aimables. La fin heureuse, avec le chasseur, viendra plus tard, chez les frères Grimm.`,
 gloss:{'mère-grand':'avó (forma antiga)','chaperon':'capuz','galettes':'bolinhos achatados','comment se porte':'como está de saúde','aussitôt':'logo em seguida','n\'osa pas':'não ousou','bûcherons':'lenhadores','le plus court':'o mais curto','la chevillette':'a cavilha (trava da porta)','cherra':'cairá (forma antiga)','dévora':'devorou','étonnée':'espantada','embrasser':'abraçar','inconnus':'desconhecidos','prévient':'adverte'},
 q:[
  {t:'m', p:'Pourquoi le Loup ne mange-t-il pas la fillette dans le bois ?', o:['Il n\'a pas faim','Il y a des bûcherons tout près','Elle court trop vite','Sa mère est avec elle'], c:1},
  {t:'m', p:'Que porte le Petit Chaperon rouge à sa grand-mère ?', o:['Des fleurs et du lait','Une galette et un pot de beurre','Du pain et du fromage','Une soupe chaude'], c:1},
  {t:'m', p:'Comment se termine l\'histoire chez Perrault ?', o:['Le chasseur sauve tout le monde','La fillette s\'enfuit','Le Loup mange la fillette','La grand-mère chasse le Loup'], c:2},
  {t:'e', p:'Complétez : « Ma mère-grand, que vous avez de grandes ______ ! — C\'est pour te manger. »', r:['dents'], d:'Os dentes.'},
  {t:'e', p:'Quels auteurs ont ajouté la fin heureuse ? « Les frères ______ »', r:['grimm'], d:'Irmãos alemães.'}
 ]},
{id:'fr-belle', lang:'fr', cat:'infantil', nivel:'B1', fonte:'adaptado',
 titulo:'La Belle et la Bête', autor:'Jeanne-Marie Leprince de Beaumont', obra:'Le Magasin des enfants (1756)',
 resumo:'Bela vai viver no castelo de uma Fera para salvar o pai.',
 corpo:`Il y avait une fois un marchand qui était extrêmement riche. Il avait six enfants, trois garçons et trois filles. La plus jeune était si belle qu'on l'appelait la Belle Enfant, et ce nom lui resta. Ses sœurs étaient orgueilleuses, mais la Belle passait son temps à lire de bons livres.

Un jour, le marchand perdit toute sa fortune. En rentrant d'un voyage, il se perdit dans une forêt pendant une tempête de neige et trouva un château magnifique, tout illuminé. Il y mangea, il y dormit, et le matin, en partant, il cueillit une rose pour la Belle, qui ne lui avait demandé que cela.

Aussitôt, il entendit un grand bruit et vit venir une Bête si horrible qu'il faillit s'évanouir. « Vous êtes bien ingrat, lui dit la Bête. Je vous ai sauvé la vie, et vous me volez mes roses, que j'aime plus que toute chose au monde. » Pour sauver son père, la Belle accepta d'aller vivre au château.

Chaque soir, à neuf heures, la Bête venait dîner avec elle. Peu à peu, la Belle s'habitua à sa laideur et découvrit sa bonté. Chaque soir aussi, la Bête lui demandait : « La Belle, voulez-vous être ma femme ? » Et chaque soir, elle répondait doucement que non.

Un jour, la Belle vit dans un miroir magique que son père était malade. La Bête la laissa partir, mais elle promit de revenir dans huit jours. Elle resta plus longtemps, et une nuit elle rêva que la Bête mourait de chagrin. Elle revint en courant et la trouva couchée dans le jardin. « Vivez, ma chère Bête, je veux être votre épouse ! » À ces mots, le château brilla de lumière : la Bête avait disparu, et à sa place se trouvait un prince. Une méchante fée l'avait condamné à garder cette forme jusqu'à ce qu'une jeune fille accepte de l'épouser.`,
 gloss:{'marchand':'comerciante','orgueilleuses':'orgulhosas, arrogantes','fortune':'fortuna','cueillit':'colheu','faillit s\'évanouir':'quase desmaiou','ingrat':'ingrato','volez':'roubam','s\'habitua':'acostumou-se','laideur':'feiura','bonté':'bondade','doucement':'suavemente','chagrin':'tristeza, desgosto','épouse':'esposa','méchante fée':'fada malvada','condamné':'condenado'},
 q:[
  {t:'m', p:'Que demande la Belle à son père ?', o:['Une robe','Une rose','Un livre','Un miroir'], c:1},
  {t:'m', p:'Pourquoi la Bête est-elle en colère contre le marchand ?', o:['Il a mangé son dîner','Il a cueilli une de ses roses','Il a dormi dans son lit','Il a cassé un miroir'], c:1},
  {t:'m', p:'Que découvre la Belle en vivant au château ?', o:['Que la Bête est méchante','Que la Bête est bonne','Que ses sœurs sont là','Qu\'il y a un trésor'], c:1},
  {t:'m', p:'Comment la Belle sait-elle que son père est malade ?', o:['Par une lettre','Grâce à un miroir magique','Par un rêve','Par la Bête'], c:1},
  {t:'e', p:'En quoi la Bête se transforme-t-elle à la fin ?', r:['prince','un prince','en prince'], d:'Um príncipe.'}
 ]},
{id:'fr-chevre', lang:'fr', cat:'classico', nivel:'B2', fonte:'adaptado',
 titulo:'La Chèvre de monsieur Seguin', autor:'Alphonse Daudet', obra:'Lettres de mon moulin (1869)',
 resumo:'Uma cabrinha troca a segurança do cercado pela liberdade da montanha.',
 corpo:`Monsieur Seguin n'avait jamais eu de bonheur avec ses chèvres. Il les perdait toutes de la même façon : un beau matin, elles cassaient leur corde, s'en allaient dans la montagne, et là-haut le loup les mangeait. Ni les caresses de leur maître ni la peur du loup ne les retenaient. C'étaient des chèvres indépendantes, qui voulaient à tout prix le grand air et la liberté.

Il en acheta une septième, toute jeune, pour qu'elle s'habitue mieux à demeurer chez lui. Elle s'appelait Blanquette, et elle était jolie avec ses yeux doux, sa barbiche de sous-officier et ses longs poils blancs. Monsieur Seguin la mit dans un enclos entouré d'aubépines, avec une longue corde, et elle semblait heureuse.

Mais un jour, en regardant la montagne, Blanquette se dit : « Comme on doit être bien là-haut ! Quel plaisir de gambader dans la bruyère, sans cette maudite corde qui vous écorche le cou ! » Elle devint triste et maigre. Monsieur Seguin eut beau lui parler du loup, elle répondait seulement : « Je veux aller dans la montagne. »

Il l'enferma dans l'étable. Hélas, il oublia la fenêtre, et Blanquette s'en alla. Quand elle arriva dans la montagne, ce fut un ravissement général. Les vieux sapins n'avaient jamais rien vu d'aussi joli. Toute la journée, elle courut, sauta, mangea des fleurs et oublia le petit enclos.

Le soir, le vent fraîchit et la montagne devint violette. Alors elle entendit un hurlement, et elle vit dans l'ombre deux oreilles courtes et deux yeux qui reluisaient. C'était le loup. Blanquette savait qu'elle ne pouvait pas gagner, mais elle baissa ses cornes et se battit toute la nuit, comme une brave chèvre. Quand les étoiles s'éteignirent et que l'aube apparut, elle se coucha par terre, et le loup la mangea.

Daudet raconte cette histoire à un ami poète qui préfère sa liberté à un emploi sûr à Paris. La fable pose une question qui n'a pas de réponse simple : vaut-il mieux une vie tranquille ou une vie libre ?`,
 gloss:{'bonheur':'sorte, felicidade','corde':'corda','retenaient':'seguravam','à tout prix':'a qualquer preço','demeurer':'ficar, morar','barbiche':'barbicha','enclos':'cercado','aubépines':'espinheiros','gambader':'saltitar','bruyère':'urze (planta da montanha)','maudite':'maldita','écorche':'esfola','eut beau':'por mais que','l\'étable':'o estábulo','ravissement':'encanto','sapins':'pinheiros','fraîchit':'esfriou','hurlement':'uivo','reluisaient':'brilhavam','cornes':'chifres','l\'aube':'a aurora','emploi sûr':'emprego garantido'},
 q:[
  {t:'m', p:'Que se passait-il avec toutes les chèvres de monsieur Seguin ?', o:['Elles tombaient malades','Elles partaient dans la montagne et le loup les mangeait','Elles étaient vendues au marché','Elles devenaient sauvages'], c:1},
  {t:'m', p:'Pourquoi Blanquette devient-elle triste ?', o:['Elle a faim','Elle veut la liberté de la montagne','Elle a peur du loup','Elle est seule'], c:1},
  {t:'m', p:'Comment Blanquette s\'échappe-t-elle de l\'étable ?', o:['Par la porte','Par la fenêtre','En cassant le mur','Avec l\'aide du loup'], c:1},
  {t:'m', p:'Que fait Blanquette face au loup ?', o:['Elle s\'enfuit','Elle se cache','Elle se bat toute la nuit','Elle appelle monsieur Seguin'], c:2},
  {t:'e', p:'Comment s\'appelle la septième chèvre ?', r:['blanquette'], d:'Nome que vem de "blanc".'}
 ]},
{id:'fr-demain', lang:'fr', cat:'poesia', nivel:'B2', poema:true, fonte:'original',
 titulo:'Demain, dès l\'aube', autor:'Victor Hugo', obra:'Les Contemplations (1856)',
 resumo:'Hugo caminha até o túmulo da filha Léopoldine, quatro anos depois da morte dela.',
 corpo:`Demain, dès l'aube, à l'heure où blanchit la campagne,
Je partirai. Vois-tu, je sais que tu m'attends.
J'irai par la forêt, j'irai par la montagne.
Je ne puis demeurer loin de toi plus longtemps.

Je marcherai les yeux fixés sur mes pensées,
Sans rien voir au dehors, sans entendre aucun bruit,
Seul, inconnu, le dos courbé, les mains croisées,
Triste, et le jour pour moi sera comme la nuit.

Je ne regarderai ni l'or du soir qui tombe,
Ni les voiles au loin descendant vers Harfleur,
Et quand j'arriverai, je mettrai sur ta tombe
Un bouquet de houx vert et de bruyère en fleur.`,
 gloss:{'dès l\'aube':'desde a aurora','blanchit':'clareia','je ne puis':'não posso','demeurer':'ficar','au dehors':'lá fora','courbé':'curvado','croisées':'cruzadas','l\'or du soir':'o dourado do entardecer','les voiles':'as velas (dos barcos)','tombe':'túmulo','houx':'azevinho','bruyère en fleur':'urze em flor'},
 q:[
  {t:'m', p:'Quand le poète va-t-il partir ?', o:['Ce soir','Demain matin, très tôt','Dans une semaine','Au printemps'], c:1},
  {t:'m', p:'Comment le poète marchera-t-il ?', o:['En regardant le paysage','En chantant','Perdu dans ses pensées, sans rien voir','Avec des amis'], c:2},
  {t:'m', p:'À la fin, on comprend que le poète va…', o:['retrouver une amoureuse','visiter une tombe','prendre un bateau','rentrer chez lui'], c:1, e:'O poema é para a filha dele, que morreu afogada em 1843.'},
  {t:'e', p:'Qu\'est-ce que le poète mettra sur la tombe ? « Un ______ de houx vert et de bruyère en fleur »', r:['bouquet'], d:'Um ramo de flores.'},
  {t:'e', p:'Écrivez le nom de la ville près de la mer citée dans le poème.', r:['harfleur'], d:'Começa com H.'}
 ]},
{id:'fr-miserables', lang:'fr', cat:'classico', nivel:'B2', fonte:'adaptado',
 titulo:'Les Misérables : les chandeliers de l\'évêque', autor:'Victor Hugo', obra:'Les Misérables (1862)',
 resumo:'Jean Valjean rouba a prataria do bispo, que o salva da prisão com um gesto inesperado.',
 corpo:`En octobre 1815, un homme entra dans la petite ville de Digne. Il avait marché toute la journée, il avait faim, il était fatigué. Il s'appelait Jean Valjean et sortait du bagne, où il avait passé dix-neuf ans pour avoir volé un pain. Partout on lui refusa une chambre : son passeport jaune disait qu'il était un ancien forçat.

Une vieille femme lui montra une petite maison. C'était celle de l'évêque, monseigneur Myriel, un homme simple qui avait donné presque tout ce qu'il possédait aux pauvres. L'évêque l'accueillit comme un ami. Il le fit asseoir à sa table, et pour honorer son invité, il fit allumer deux chandeliers d'argent.

Pendant la nuit, Jean Valjean ne dormit pas. Il pensait aux couverts d'argent qu'il avait vus pendant le dîner. Avant l'aube, il les prit, sauta par-dessus le mur du jardin et s'enfuit.

Le matin, trois gendarmes ramenèrent Jean Valjean chez l'évêque. Ils l'avaient arrêté avec l'argenterie dans son sac. Mais l'évêque s'avança vers lui et dit : « Ah ! vous voilà ! Je suis content de vous voir. Je vous avais donné les chandeliers aussi, qui sont en argent comme le reste. Pourquoi ne les avez-vous pas emportés ? » Les gendarmes, surpris, relâchèrent l'homme.

Quand ils furent partis, l'évêque lui donna les deux chandeliers et lui dit à voix basse : « N'oubliez jamais que vous m'avez promis d'employer cet argent à devenir un honnête homme. » Jean Valjean, qui ne se souvenait pas d'avoir rien promis, resta muet. Ce geste de bonté allait changer toute sa vie.`,
 gloss:{'bagne':'prisão de trabalhos forçados','avoir volé':'ter roubado','forçat':'condenado a trabalhos forçados','l\'évêque':'o bispo','accueillit':'acolheu','chandeliers':'castiçais','argent':'prata (e também dinheiro)','couverts':'talheres','s\'enfuit':'fugiu','gendarmes':'policiais','ramenèrent':'trouxeram de volta','l\'argenterie':'a prataria','relâchèrent':'soltaram','à voix basse':'em voz baixa','honnête':'honesto','muet':'mudo, calado','bonté':'bondade'},
 q:[
  {t:'m', p:'Pourquoi Jean Valjean a-t-il passé dix-neuf ans au bagne ?', o:['Pour avoir tué un homme','Pour avoir volé un pain','Pour une dette','Pour avoir fui l\'armée'], c:1},
  {t:'m', p:'Pourquoi tout le monde refuse-t-il de l\'accueillir ?', o:['Il n\'a pas d\'argent','Son passeport montre qu\'il est un ancien forçat','Il est malade','Il est étranger'], c:1},
  {t:'m', p:'Que vole Jean Valjean pendant la nuit ?', o:['Les chandeliers','Les couverts d\'argent','Un pain','Le cheval de l\'évêque'], c:1},
  {t:'m', p:'Que fait l\'évêque devant les gendarmes ?', o:['Il accuse Jean Valjean','Il dit qu\'il lui a donné l\'argenterie','Il demande une récompense','Il ne dit rien'], c:1},
  {t:'e', p:'Dans quelle ville se passe la scène ?', r:['digne'], d:'Uma cidadezinha no sul da França.'}
 ]},
{id:'fr-albatros', lang:'fr', cat:'poesia', nivel:'C1', poema:true, fonte:'original',
 titulo:'L\'Albatros', autor:'Charles Baudelaire', obra:'Les Fleurs du mal (1861)',
 resumo:'O poeta é como o albatroz: rei no céu, desajeitado no chão.',
 corpo:`Souvent, pour s'amuser, les hommes d'équipage
Prennent des albatros, vastes oiseaux des mers,
Qui suivent, indolents compagnons de voyage,
Le navire glissant sur les gouffres amers.

À peine les ont-ils déposés sur les planches,
Que ces rois de l'azur, maladroits et honteux,
Laissent piteusement leurs grandes ailes blanches
Comme des avirons traîner à côté d'eux.

Ce voyageur ailé, comme il est gauche et veule !
Lui, naguère si beau, qu'il est comique et laid !
L'un agace son bec avec un brûle-gueule,
L'autre mime, en boitant, l'infirme qui volait !

Le Poète est semblable au prince des nuées
Qui hante la tempête et se rit de l'archer ;
Exilé sur le sol au milieu des huées,
Ses ailes de géant l'empêchent de marcher.`,
 gloss:{'hommes d\'équipage':'tripulantes','indolents':'preguiçosos, tranquilos','le navire':'o navio','gouffres amers':'abismos amargos (o mar)','à peine':'mal, assim que','planches':'tábuas (o convés)','l\'azur':'o céu azul','maladroits':'desajeitados','honteux':'envergonhados','piteusement':'de modo lamentável','avirons':'remos','traîner':'arrastar','ailé':'alado','gauche':'desajeitado','veule':'fraco, mole','naguère':'há pouco','agace':'provoca','brûle-gueule':'cachimbo curto','boitant':'mancando','nuées':'nuvens','hante':'frequenta, assombra','l\'archer':'o arqueiro','huées':'vaias','l\'empêchent':'o impedem'},
 q:[
  {t:'m', p:'Pourquoi les marins capturent-ils les albatros ?', o:['Pour les manger','Pour s\'amuser','Pour les vendre','Pour les protéger'], c:1},
  {t:'m', p:'Comment est l\'albatros sur le pont du bateau ?', o:['Majestueux','Maladroit et ridicule','Agressif','Endormi'], c:1},
  {t:'m', p:'À qui le poète compare-t-il l\'albatros ?', o:['Au marin','Au Poète','Au roi','À l\'archer'], c:1, e:'O poeta também é grande no mundo das ideias e desajeitado na vida comum.'},
  {t:'e', p:'Complétez le dernier vers : « Ses ailes de géant l\'empêchent de ______. »', r:['marcher'], d:'Andar.'},
  {t:'e', p:'De quelle couleur sont les ailes de l\'albatros dans le poème ?', r:['blanches','blanc','blanche'], d:'A cor da neve.'}
 ]},
{id:'fr-enivrez', lang:'fr', cat:'poesia', nivel:'B2', fonte:'original',
 titulo:'Enivrez-vous', autor:'Charles Baudelaire', obra:'Le Spleen de Paris (1869)',
 resumo:'Poema em prosa: para não sentir o peso do tempo, é preciso se embriagar de vinho, poesia ou virtude.',
 corpo:`Il faut être toujours ivre. Tout est là : c'est l'unique question. Pour ne pas sentir l'horrible fardeau du Temps qui brise vos épaules et vous penche vers la terre, il faut vous enivrer sans trêve.

Mais de quoi ? De vin, de poésie ou de vertu, à votre guise. Mais enivrez-vous.

Et si quelquefois, sur les marches d'un palais, sur l'herbe verte d'un fossé, dans la solitude morne de votre chambre, vous vous réveillez, l'ivresse déjà diminuée ou disparue, demandez au vent, à la vague, à l'étoile, à l'oiseau, à l'horloge, à tout ce qui fuit, à tout ce qui gémit, à tout ce qui roule, à tout ce qui chante, à tout ce qui parle, demandez quelle heure il est ; et le vent, la vague, l'étoile, l'oiseau, l'horloge, vous répondront : « Il est l'heure de s'enivrer ! Pour n'être pas les esclaves martyrisés du Temps, enivrez-vous ; enivrez-vous sans cesse ! De vin, de poésie ou de vertu, à votre guise. »`,
 gloss:{'ivre':'embriagado','fardeau':'fardo, peso','brise':'quebra','vous penche':'os curva','s\'enivrer':'embriagar-se','enivrer':'embriagar','sans trêve':'sem trégua','à votre guise':'como preferirem','fossé':'vala','morne':'sombria, triste','l\'ivresse':'a embriaguez','fuit':'foge','gémit':'geme','esclaves':'escravos','sans cesse':'sem parar'},
 q:[
  {t:'m', p:'Selon le poète, de quoi peut-on s\'enivrer ?', o:['Seulement de vin','De vin, de poésie ou de vertu','D\'argent et de pouvoir','De sommeil'], c:1},
  {t:'m', p:'Qu\'est-ce qui pèse sur nos épaules, selon le texte ?', o:['Le travail','Le Temps','L\'amour','La ville'], c:1},
  {t:'m', p:'Qui répond « Il est l\'heure de s\'enivrer » ?', o:['Un ami','Le vent, la vague, l\'étoile, l\'oiseau, l\'horloge','Le poète lui-même','Un ivrogne'], c:1},
  {t:'e', p:'Écrivez le mot du texte qui veut dire « sem parar » : « enivrez-vous sans ______ »', r:['cesse'], d:'Sans ce___'},
  {t:'e', p:'Selon Baudelaire, nous ne devons pas être les esclaves de quoi ?', r:['temps','du temps','le temps'], d:'Aquilo que o relógio mede.'}
 ]},
{id:'fr-etranger', lang:'fr', cat:'poesia', nivel:'B2', fonte:'original',
 titulo:'L\'Étranger', autor:'Charles Baudelaire', obra:'Le Spleen de Paris (1869)',
 resumo:'Um homem misterioso diz que não ama família, pátria nem ouro, só as nuvens que passam.',
 corpo:`« Qui aimes-tu le mieux, homme énigmatique, dis ? ton père, ta mère, ta sœur ou ton frère ?

— Je n'ai ni père, ni mère, ni sœur, ni frère.

— Tes amis ?

— Vous vous servez là d'une parole dont le sens m'est resté jusqu'à ce jour inconnu.

— Ta patrie ?

— J'ignore sous quelle latitude elle est située.

— La beauté ?

— Je l'aimerais volontiers, déesse et immortelle.

— L'or ?

— Je le hais comme vous haïssez Dieu.

— Eh ! qu'aimes-tu donc, extraordinaire étranger ?

— J'aime les nuages… les nuages qui passent… là-bas… là-bas… les merveilleux nuages ! »`,
 gloss:{'énigmatique':'enigmático','vous vous servez':'vocês usam','parole':'palavra','le sens':'o sentido','inconnu':'desconhecido','patrie':'pátria','j\'ignore':'não sei','volontiers':'de bom grado','déesse':'deusa','l\'or':'o ouro','je le hais':'eu o odeio','nuages':'nuvens','là-bas':'lá longe'},
 q:[
  {t:'m', p:'Que dit l\'étranger de sa famille ?', o:['Il l\'aime beaucoup','Il n\'en a pas','Elle habite loin','Il ne la voit plus'], c:1},
  {t:'m', p:'Que pense-t-il de l\'or ?', o:['Il l\'adore','Il le déteste','Il en a beaucoup','Il ne le connaît pas'], c:1},
  {t:'m', p:'Quel sentiment exprime ce poème ?', o:['L\'appartenance à un groupe','Le besoin d\'argent','La solitude et le rêve','La colère'], c:2},
  {t:'e', p:'Qu\'aime l\'étranger ? « J\'aime les ______ »', r:['nuages'], d:'Elas passam no céu.'}
 ]},
{id:'fr-verne', lang:'fr', cat:'classico', nivel:'B2', fonte:'adaptado',
 titulo:'Le Tour du monde en quatre-vingts jours', autor:'Jules Verne', obra:'Le Tour du monde en quatre-vingts jours (1872)',
 resumo:'Phileas Fogg aposta que consegue dar a volta ao mundo em 80 dias.',
 corpo:`En l'année 1872, la maison portant le numéro 7 de Saville-row, à Londres, était habitée par Phileas Fogg, un gentleman anglais aussi riche que mystérieux. On ne savait rien de lui, sinon qu'il était membre du Reform-Club et qu'il vivait avec une exactitude parfaite. Chaque jour, il sortait de chez lui à onze heures et demie, faisait le même nombre de pas, déjeunait au club et rentrait à minuit précis.

Le jour où commence l'histoire, Fogg venait d'engager un nouveau domestique, un Français aimable et agile nommé Passepartout. Celui-ci avait eu une vie agitée et cherchait enfin un maître calme. Il croyait l'avoir trouvé.

Le soir même, au club, la conversation tourna autour d'un vol à la Banque d'Angleterre. Un des joueurs de whist affirma que le voleur pouvait se cacher n'importe où, car la terre était bien grande. « Elle l'était autrefois », répondit Fogg à mi-voix. Avec les nouveaux chemins de fer et les bateaux à vapeur, expliqua-t-il, on pouvait faire le tour du monde en quatre-vingts jours.

Ses amis éclatèrent de rire. Alors Fogg paria vingt mille livres, la moitié de sa fortune, qu'il serait de retour dans ce même salon le samedi 21 décembre, à huit heures quarante-cinq du soir. Une heure plus tard, au grand désespoir de Passepartout, le maître et le domestique partaient pour la gare avec un simple sac de voyage.

Commença alors une course folle à travers l'Europe, l'Inde, la Chine, le Japon et l'Amérique, en train, en bateau et même à dos d'éléphant, poursuivis par un détective, l'inspecteur Fix, qui croyait que Fogg était le voleur de la Banque.`,
 gloss:{'aussi riche que':'tão rico quanto','sinon':'a não ser','exactitude':'pontualidade, precisão','pas':'passos','engager':'contratar','domestique':'criado','agitée':'agitada','maître':'patrão','un vol':'um roubo','le voleur':'o ladrão','autrefois':'antigamente','à mi-voix':'a meia-voz','chemins de fer':'ferrovias','bateaux à vapeur':'barcos a vapor','éclatèrent de rire':'caíram na risada','paria':'apostou','livres':'libras','désespoir':'desespero','poursuivis':'perseguidos'},
 q:[
  {t:'m', p:'Comment vit Phileas Fogg ?', o:['De façon désordonnée','Avec une exactitude parfaite','Toujours en voyage','Entouré d\'amis'], c:1},
  {t:'m', p:'De quelle nationalité est Passepartout ?', o:['Anglais','Français','Indien','Américain'], c:1},
  {t:'m', p:'Combien Fogg parie-t-il ?', o:['Vingt mille livres','Deux mille livres','Toute sa fortune','Quatre-vingts livres'], c:0},
  {t:'m', p:'Pourquoi l\'inspecteur Fix poursuit-il Fogg ?', o:['Il veut gagner le pari','Il croit que Fogg a volé la Banque','Il est son ami','Il veut voyager'], c:1},
  {t:'e', p:'En combien de jours Fogg veut-il faire le tour du monde ? (en chiffres)', r:['80','quatre-vingts','quatre vingts'], d:'Está no título.'}
 ]},
{id:'fr-petitprince', lang:'fr', cat:'infantil', nivel:'B1', fonte:'proprio',
 titulo:'À propos du Petit Prince', autor:'Texte écrit pour l\'application', obra:'Résumé du livre d\'Antoine de Saint-Exupéry (1943)',
 resumo:'Um resumo com nossas palavras, não o texto do livro, que ainda tem direitos autorais em vários países.',
 corpo:`Le Petit Prince est l'un des livres les plus lus au monde. Son auteur, Antoine de Saint-Exupéry, était aviateur, et l'histoire commence justement dans le désert du Sahara, où un pilote a dû faire un atterrissage forcé. Il est seul, loin de tout, avec à peine assez d'eau pour huit jours.

Au lever du jour, une petite voix le réveille et lui demande de dessiner un mouton. C'est un enfant aux cheveux dorés, venu d'une planète minuscule, pas plus grande qu'une maison. Là-bas, il ramonait ses volcans, arrachait les jeunes baobabs et prenait soin d'une rose orgueilleuse qu'il aimait sans bien la comprendre.

Pour mieux connaître l'univers, le petit prince a voyagé de planète en planète. Il y a rencontré des grandes personnes étranges : un roi qui croit commander les étoiles, un vaniteux qui ne veut entendre que des compliments, un homme d'affaires qui compte les étoiles pour les posséder, un allumeur de réverbères fidèle à une consigne absurde. Chaque visite montre, avec humour, les drôles de priorités des adultes.

Sur la Terre, il rencontre un renard qui lui apprend ce que signifie « apprivoiser » : créer des liens, prendre le temps, devenir unique l'un pour l'autre. Le petit prince comprend alors que sa rose est différente de toutes les autres, parce qu'il l'a aimée et protégée.

Le livre se lit en une soirée, mais on y revient toute la vie. Les enfants y voient un conte ; les adultes y trouvent une réflexion sur l'amitié, la responsabilité et ce qui est vraiment important.`,
 gloss:{'aviateur':'aviador','atterrissage forcé':'pouso forçado','à peine':'mal, apenas','au lever du jour':'ao nascer do dia','un mouton':'uma ovelha, um carneiro','dorés':'dourados','minuscule':'minúscula','ramonait':'limpava (a chaminé)','arrachait':'arrancava','prenait soin':'cuidava','orgueilleuse':'orgulhosa','grandes personnes':'gente grande, adultos','vaniteux':'vaidoso','homme d\'affaires':'homem de negócios','allumeur de réverbères':'acendedor de lampiões','consigne':'ordem, instrução','apprivoiser':'cativar, domesticar','liens':'laços'},
 q:[
  {t:'m', p:'Où le pilote rencontre-t-il le petit prince ?', o:['À Paris','Dans le désert du Sahara','Sur une île','Dans une forêt'], c:1},
  {t:'m', p:'Que demande le petit prince au pilote ?', o:['De l\'eau','De dessiner un mouton','De réparer l\'avion','De l\'emmener chez lui'], c:1},
  {t:'m', p:'Que représentent les personnages des autres planètes ?', o:['Les rêves des enfants','Les drôles de priorités des adultes','Les animaux','Les étoiles'], c:1},
  {t:'e', p:'Quel animal apprend au petit prince à « apprivoiser » ?', r:['renard','le renard','un renard'], d:'O mesmo animal da fábula de La Fontaine.'},
  {t:'e', p:'Quelle fleur le petit prince aime-t-il ?', r:['rose','une rose','la rose'], d:'Uma flor com espinhos.'}
 ]},
{id:'fr-baguette', lang:'fr', cat:'mundo', nivel:'B1', fonte:'proprio',
 titulo:'La baguette, patrimoine de l\'humanité', autor:'Texte écrit pour l\'application', obra:'Société',
 resumo:'Desde 2022 o saber fazer da baguete é patrimônio imaterial da UNESCO.',
 corpo:`En France, on achète environ six milliards de baguettes par an. Pour beaucoup de Français, passer à la boulangerie le matin ou en rentrant du travail est un petit rituel quotidien, presque aussi naturel que boire un café.

En 2022, l'UNESCO a inscrit le savoir-faire artisanal et la culture de la baguette de pain sur sa liste du patrimoine culturel immatériel de l'humanité. Ce n'est pas un objet qui est protégé, mais une tradition vivante : le travail du boulanger, ses gestes, et la place de ce pain dans la vie de tous les jours.

La recette semble très simple : de la farine, de l'eau, du sel et de la levure. Pourtant, une bonne baguette demande du temps et de l'expérience. La pâte doit reposer, puis le boulanger la façonne à la main et fait sur le dessus de petites entailles avant la cuisson. Le résultat : une croûte dorée et croustillante, et une mie légère, pleine de trous.

Cette reconnaissance arrive à un moment important. Depuis les années 1970, beaucoup de boulangeries ont fermé dans les petits villages, et le pain industriel des supermarchés a gagné du terrain. Les artisans espèrent que l'attention de l'UNESCO encouragera les jeunes à apprendre le métier.

Et vous, comment l'aimez-vous ? Bien cuite ou pas trop ? Les Français ont leurs préférences, et chaque année, un concours élit la meilleure baguette de Paris.`,
 gloss:{'environ':'cerca de','milliards':'bilhões','quotidien':'diário','a inscrit':'inscreveu','savoir-faire':'saber fazer, técnica','immatériel':'imaterial','vivante':'viva','la levure':'o fermento','pourtant':'no entanto','reposer':'descansar','façonne':'modela','entailles':'cortes','la cuisson':'o cozimento','croûte':'casca','croustillante':'crocante','mie':'miolo','reconnaissance':'reconhecimento','a gagné du terrain':'ganhou espaço','le métier':'o ofício','un concours':'um concurso','élit':'elege'},
 q:[
  {t:'m', p:'Qu\'est-ce que l\'UNESCO a reconnu en 2022 ?', o:['Une boulangerie de Paris','Le savoir-faire et la culture de la baguette','Le pain industriel','Une recette secrète'], c:1},
  {t:'m', p:'Quels sont les ingrédients de base de la baguette ?', o:['Farine, lait, œufs, sucre','Farine, eau, sel, levure','Farine, beurre, sel','Farine, eau, huile, sucre'], c:1},
  {t:'m', p:'Quel problème connaissent les petits villages depuis les années 1970 ?', o:['Il n\'y a plus de farine','Beaucoup de boulangeries ont fermé','Le pain est trop cher','Les touristes achètent tout'], c:1},
  {t:'e', p:'Comment s\'appelle l\'intérieur blanc et léger du pain ?', r:['mie','la mie'], d:'Palavra curta, começa com M.'},
  {t:'e', p:'En quelle année la baguette est-elle entrée sur la liste de l\'UNESCO ?', r:['2022'], d:'Ano recente.'}
 ]},
{id:'fr-musique', lang:'fr', cat:'mundo', nivel:'B1', fonte:'proprio',
 titulo:'La Fête de la musique', autor:'Texte écrit pour l\'application', obra:'Culture',
 resumo:'Todo 21 de junho, a França inteira toca música na rua.',
 corpo:`Chaque année, le 21 juin, jour le plus long de l'année dans l'hémisphère Nord, la France entière se transforme en grande salle de concert. Dans les rues, sur les places, devant les cafés, des musiciens amateurs et professionnels jouent gratuitement jusque tard dans la nuit.

L'idée est née en 1982, quand le ministère de la Culture a voulu donner la parole à tous ceux qui jouent d'un instrument, souvent seuls dans leur chambre. Le principe est simple : tout le monde peut jouer, partout, et tous les concerts sont gratuits. Le nom est d'ailleurs un jeu de mots : « Fête de la musique » se prononce comme « Faites de la musique ».

Ce soir-là, on peut entendre une chorale d'enfants à côté d'un groupe de rock, un pianiste classique dans une cour d'immeuble ou un accordéoniste qui joue de vieilles chansons françaises. Les gens se promènent d'un concert à l'autre, s'arrêtent, dansent, discutent avec des inconnus.

Aujourd'hui, la fête est célébrée dans plus de cent pays, du Brésil au Japon. Mais c'est peut-être à Paris, sous la lumière douce d'une soirée d'été, qu'elle garde son charme le plus particulier.`,
 gloss:{'le plus long':'o mais longo','gratuitement':'de graça','jusque tard':'até tarde','donner la parole':'dar voz','d\'ailleurs':'aliás','un jeu de mots':'um trocadilho','une chorale':'um coral','une cour d\'immeuble':'um pátio de prédio','se promènent':'passeiam','inconnus':'desconhecidos','garde':'conserva','charme':'charme'},
 q:[
  {t:'m', p:'Quand a lieu la Fête de la musique ?', o:['Le 14 juillet','Le 21 juin','Le 1er mai','Le 31 décembre'], c:1},
  {t:'m', p:'Combien coûtent les concerts ?', o:['Dix euros','Ils sont gratuits','Cela dépend de la ville','Seulement les grands concerts sont payants'], c:1},
  {t:'m', p:'Quel est le jeu de mots du nom ?', o:['Fête / Faites','Musique / Magique','Juin / Jouer','Rue / Rêve'], c:0},
  {t:'e', p:'En quelle année la fête est-elle née ?', r:['1982'], d:'Anos 80.'},
  {t:'e', p:'Écrivez le nom d\'un instrument cité dans le texte.', r:['piano','accordéon','accordeon'], d:'Piano ou acordeão.'}
 ]},
{id:'fr-ecran', lang:'fr', cat:'mundo', nivel:'B2', fonte:'proprio',
 titulo:'Lire sur papier ou sur écran ?', autor:'Texte écrit pour l\'application', obra:'Société',
 resumo:'O que se sabe sobre ler no papel e na tela.',
 corpo:`Nous lisons aujourd'hui plus que jamais, mais nous lisons autrement. Messages, articles, livres numériques : une grande partie de nos lectures passe désormais par un écran. Faut-il s'en inquiéter ?

Plusieurs études menées ces dernières années suggèrent que, pour les textes longs et complexes, la compréhension est souvent un peu meilleure sur papier. Les chercheurs avancent plusieurs explications. Sur écran, nous avons tendance à lire en diagonale, à sauter des lignes et à nous laisser distraire par les notifications. Le papier, lui, offre des repères physiques : on sait où se trouve un passage, on sent l'épaisseur des pages déjà lues.

Cela ne veut pas dire que l'écran est l'ennemi. Une liseuse sans lumière bleue ni notifications ressemble beaucoup à un livre. Les écrans permettent aussi d'agrandir les caractères, de chercher un mot dans le dictionnaire en un geste, ou d'emporter mille livres en voyage. Pour apprendre une langue, c'est un outil précieux.

La question n'est donc peut-être pas « papier ou écran ? », mais « comment lisons-nous ? ». Prendre le temps, couper les distractions, relire un passage difficile : ces habitudes comptent plus que le support. Et rien n'empêche de garder les deux : un roman en papier le soir, et quelques pages sur le téléphone dans le bus.`,
 gloss:{'autrement':'de outra forma','numériques':'digitais','désormais':'de agora em diante','s\'en inquiéter':'preocupar-se com isso','menées':'realizadas','les chercheurs':'os pesquisadores','lire en diagonale':'ler por cima','sauter':'pular','repères':'referências','l\'épaisseur':'a espessura','une liseuse':'um leitor digital (e-reader)','agrandir':'aumentar','caractères':'letras','emporter':'levar','un outil':'uma ferramenta','précieux':'precioso','le support':'o suporte, o meio','rien n\'empêche':'nada impede'},
 q:[
  {t:'m', p:'Selon plusieurs études, la compréhension des textes longs est souvent meilleure…', o:['sur écran','sur papier','avec un audio','en groupe'], c:1},
  {t:'m', p:'Quel avantage de l\'écran le texte mentionne-t-il ?', o:['Il fatigue moins les yeux','On peut agrandir les caractères','Il est plus joli','Il coûte moins cher'], c:1},
  {t:'m', p:'Quelle est la conclusion du texte ?', o:['Il faut abandonner les écrans','Le papier va disparaître','La manière de lire compte plus que le support','Les livres coûtent trop cher'], c:2},
  {t:'e', p:'Comment appelle-t-on un appareil fait seulement pour lire des livres numériques ?', r:['liseuse','une liseuse'], d:'Vem de "lire".'},
  {t:'e', p:'Écrivez une habitude de bonne lecture citée à la fin du texte (un ou deux mots).', r:['relire','prendre le temps','couper les distractions','relire un passage'], d:'Por exemplo: reler.'}
 ]},
{id:'fr-foret', lang:'fr', cat:'mundo', nivel:'B2', fonte:'proprio',
 titulo:'Des forêts dans la ville', autor:'Texte écrit pour l\'application', obra:'Environnement',
 resumo:'Cidades plantam minifloresta em terrenos do tamanho de uma quadra de tênis.',
 corpo:`Dans plusieurs villes d'Europe, des habitants plantent des forêts minuscules, parfois pas plus grandes qu'un court de tennis. On les appelle des micro-forêts, et elles s'inspirent d'une méthode imaginée au Japon par le botaniste Akira Miyawaki dans les années 1970.

Le principe est de planter très serré, sur un sol bien préparé, une grande variété d'arbres et d'arbustes qui poussent naturellement dans la région. Les jeunes plants se font concurrence pour la lumière et grandissent vite. Après deux ou trois ans d'arrosage et de désherbage, la petite forêt peut se débrouiller seule.

Les partisans de la méthode y voient beaucoup d'avantages. Ces îlots verts rafraîchissent les rues pendant les vagues de chaleur, absorbent une partie de l'eau de pluie et attirent les oiseaux, les abeilles et les papillons. Ils créent aussi du lien : souvent, ce sont des écoles ou des associations de quartier qui organisent les plantations.

Certains scientifiques restent prudents. Ils rappellent qu'une micro-forêt ne remplace pas une vraie forêt et que les promesses de croissance rapide doivent encore être vérifiées sur le long terme. Mais tous s'accordent sur un point : une ville avec plus d'arbres est une ville plus agréable à vivre.`,
 gloss:{'minuscules':'minúsculas','un court de tennis':'uma quadra de tênis','s\'inspirent':'inspiram-se','serré':'apertado, próximo','arbustes':'arbustos','poussent':'crescem','se font concurrence':'competem','arrosage':'rega','désherbage':'capina','se débrouiller':'virar-se sozinha','les partisans':'os defensores','îlots':'ilhotas','rafraîchissent':'refrescam','vagues de chaleur':'ondas de calor','du lien':'vínculos','prudents':'cautelosos','croissance':'crescimento','long terme':'longo prazo','s\'accordent':'concordam'},
 q:[
  {t:'m', p:'D\'où vient la méthode des micro-forêts ?', o:['De France','Du Japon','Du Brésil','Du Canada'], c:1},
  {t:'m', p:'Comment plante-t-on les arbres dans cette méthode ?', o:['Très espacés','Très serrés, avec beaucoup d\'espèces','Une seule espèce','Dans des pots'], c:1},
  {t:'m', p:'Que disent les scientifiques prudents ?', o:['Que la méthode est dangereuse','Qu\'une micro-forêt ne remplace pas une vraie forêt','Qu\'il faut planter des arbres étrangers','Que les villes n\'ont pas de place'], c:1},
  {t:'e', p:'Quel est le nom du botaniste japonais ?', r:['miyawaki','akira miyawaki'], d:'Sobrenome que começa com M.'},
  {t:'e', p:'Citez un animal attiré par les micro-forêts.', r:['oiseaux','oiseau','abeilles','abeille','papillons','papillon'], d:'Pássaros, abelhas ou borboletas.'}
 ]},
];
