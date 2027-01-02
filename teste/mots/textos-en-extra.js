// Textos extras em inglês: descobertas, mistérios reais e histórias de terror.
// fonte: 'proprio' (escrito para o app), 'adaptado' (recontado a partir de obra em domínio público).
// No corpo: parágrafos separados por linha em branco.
// gloss: palavras destacadas no texto, com a tradução. q: perguntas (m = marcar, e = escrever).
const TEXTOS_EN2 = [

// ───────────── DESCOBERTAS ─────────────
{id:'en-x-fleming', lang:'en', cat:'descoberta', nivel:'B1', fonte:'proprio',
 titulo:'The Mould That Changed Medicine', autor:'Written for the app', obra:'History of science',
 resumo:'Em 1928, um laboratório bagunçado e um mofo inesperado levaram Alexander Fleming à penicilina.',
 corpo:`In the summer of 1928, Alexander Fleming, a Scottish scientist at St Mary's Hospital in London, went away on holiday. He was not famous for keeping a tidy laboratory. Before leaving, he stacked a pile of glass dishes on his bench. Each dish held a colony of staphylococcus, the kind of bacteria that causes boils, sore throats and dangerous infections.

When he came back in early September, he began sorting through the dishes, ready to clean them. One of them made him stop. A blue-green mould had grown on it, probably carried in by the air. That alone was not unusual. What caught his eye was the clear ring around the mould. Close to it, the bacteria had simply disappeared, as if something were dissolving them.

Fleming was curious rather than annoyed. He grew the mould on its own and tested the liquid it produced, which he called "mould juice". It stopped many harmful bacteria from growing, yet it did not seem to hurt animal cells. The mould belonged to the genus Penicillium, so he named the substance penicillin. He published his results in 1929.

Then, for about ten years, very little happened. Penicillin was hard to purify and unstable, and Fleming was not a chemist. Most doctors paid little attention. The breakthrough came at the University of Oxford, where Howard Florey, Ernst Chain and their team found ways to extract and concentrate the drug around 1940. Their first tests on mice were dramatic: infected animals that received penicillin survived, while the others died.

During the Second World War, factories in Britain and the United States learned to produce penicillin on a large scale, and it saved the lives of countless wounded soldiers. In 1945, Fleming, Florey and Chain shared the Nobel Prize in Physiology or Medicine.

The story is often told as a lucky accident, and luck certainly played a part. But many people might have thrown that dish away. Fleming looked closely, asked why, and kept the mould alive. Discovery, it seems, also depends on paying attention.`,
 gloss:{'tidy':'arrumado','stacked':'empilhou','bench':'bancada','boils':'furúnculos','sore throats':'dores de garganta','mould':'mofo, bolor','caught his eye':'chamou sua atenção','dissolving':'dissolvendo','rather than':'em vez de','annoyed':'irritado','harmful':'nocivo','unstable':'instável','breakthrough':'grande avanço','extract':'extrair','wounded':'feridos','countless':'incontáveis','thrown':'jogado (fora)'},
 q:[
  {t:'m', p:'What did Fleming notice on one of the dishes?', o:['The bacteria had grown much faster','A clear area with no bacteria around a mould','The glass dish was broken','A new kind of insect'], c:1},
  {t:'m', p:'Why was penicillin not used widely for about ten years?', o:['It was illegal','It was hard to purify and unstable','Fleming kept it secret','It killed animal cells'], c:1},
  {t:'m', p:'Who developed a way to concentrate penicillin around 1940?', o:['Fleming alone','A team at Oxford led by Florey and Chain','American soldiers','Doctors at St Mary\'s Hospital'], c:1, e:'Florey, Chain e a equipe de Oxford.'},
  {t:'e', p:'What did Fleming first call the liquid produced by the mould? "______ juice"', r:['mould','mold'], d:'A palavra para bolor.'},
  {t:'e', p:'In which year did Fleming, Florey and Chain share the Nobel Prize?', r:['1945'], d:'Fim da Segunda Guerra Mundial.'}
 ]},

{id:'en-x-tutankhamun', lang:'en', cat:'descoberta', nivel:'B2', fonte:'proprio',
 titulo:'A Candle in the Dark: Finding Tutankhamun', autor:'Written for the app', obra:'History of archaeology',
 resumo:'Em 1922, depois de anos sem sucesso, Howard Carter encontra a tumba quase intacta de Tutancâmon.',
 corpo:`By 1922, Howard Carter was running out of time. For several seasons the British archaeologist had been digging in Egypt's Valley of the Kings, convinced that the tomb of a little-known pharaoh called Tutankhamun was still hidden there. His patron, Lord Carnarvon, had paid for the work and was losing patience. Most experts believed the valley had nothing left to give. Carnarvon agreed to fund just one final season.

On 4 November 1922, a few days after work resumed, a member of the team uncovered a stone step cut into the rock. The workers cleared away the rubble and found a staircase leading down to a sealed doorway. Carter covered the site again and sent a telegram to Carnarvon in England, then waited weeks for him to arrive.

On 26 November, with Carnarvon and his daughter beside him, Carter made a small hole in a second sealed door and held up a candle. At first hot air rushing out made the flame flicker, and he could see nothing. Then, as his eyes adjusted, shapes appeared out of the darkness: strange animals, statues, and the glint of gold everywhere. Asked whether he could see anything, Carter later wrote, he could only reply that he saw wonderful things.

What made the find extraordinary was not only its riches but its condition. Almost every royal tomb in the valley had been looted in ancient times. This one had been entered by robbers too, but it had been resealed and then forgotten, buried under debris from later building work. More than five thousand objects lay inside, from chariots and furniture to food, clothing and jewellery.

Emptying the tomb took about ten years. Every object had to be photographed, recorded and carefully preserved. The burial chamber was officially opened in February 1923, but the king's famous golden mask was not reached until 1925.

Sadly, Lord Carnarvon did not live to see it. He died in Cairo in April 1923 after an infected mosquito bite. Newspapers quickly spread the legend of a "pharaoh's curse", although most of the people who entered the tomb lived long and ordinary lives. The real magic was simpler: a young king, almost unknown, had become the most famous pharaoh in the world.`,
 gloss:{'running out of time':'ficando sem tempo','digging':'escavando','patron':'patrocinador','losing patience':'perdendo a paciência','fund':'financiar','resumed':'foi retomado','rubble':'entulho','sealed':'lacrado','flicker':'tremular','adjusted':'se acostumaram','glint':'brilho','looted':'saqueado','robbers':'ladrões','debris':'escombros','chariots':'carros de guerra (bigas)','burial chamber':'câmara funerária','bite':'picada','curse':'maldição'},
 q:[
  {t:'m', p:'Why was 1922 so important for Carter\'s project?', o:['It was his first year in Egypt','Lord Carnarvon would pay for only one more season','The Egyptian government closed the valley','He had already found the tomb'], c:1},
  {t:'m', p:'What did Carter use to look through the hole in the door?', o:['A torch','A mirror','A candle','A camera'], c:2},
  {t:'m', p:'What made the tomb so unusual compared with other royal tombs?', o:['It was much larger','It was almost intact','It had no gold','It was built in the sea'], c:1, e:'Quase todas as outras tinham sido saqueadas na Antiguidade.'},
  {t:'m', p:'How did Lord Carnarvon die?', o:['In an accident inside the tomb','After an infected mosquito bite','In the war','Of old age in England'], c:1},
  {t:'e', p:'What legend did newspapers spread after Carnarvon\'s death? The pharaoh\'s ______', r:['curse'], d:'Maldição.'}
 ]},

{id:'en-x-ramanujan', lang:'en', cat:'descoberta', nivel:'B2', fonte:'proprio',
 titulo:'The Letter from Madras', autor:'Written for the app', obra:'History of mathematics',
 resumo:'Em 1913, um escriturário indiano sem diploma manda fórmulas surpreendentes ao matemático G. H. Hardy, em Cambridge.',
 corpo:`In January 1913, G. H. Hardy, one of the leading mathematicians in England, opened a thick envelope at Trinity College, Cambridge. It came from Madras, in southern India, and was written by a young man he had never heard of: Srinivasa Ramanujan, a clerk at the Madras Port Trust. The letter was polite and modest. The pages that came with it were anything but.

They were filled with formulas: strange infinite series, identities involving fractions and fractions inside fractions, results about prime numbers. There were no proofs, just statements. Hardy's first reaction was suspicion. Strangers often sent him claims that turned out to be nonsense. Some of the formulas he recognised as known results. Others he could prove only with difficulty. And some of them he could not prove at all, though they looked as if they had to be true.

That evening Hardy showed the pages to his colleague J. E. Littlewood. The two men went through them for hours. By the end they were convinced they were looking at the work of a genius. Nobody, Hardy reasoned later, would have the imagination to invent formulas like those unless they were true.

Ramanujan's background made the story even more remarkable. He had grown up in a poor family and had largely taught himself mathematics from an old textbook of results. He had failed his college exams because he neglected every subject except maths. Yet alone, with almost no contact with other mathematicians, he had rediscovered a century of European work and gone far beyond it.

Hardy invited him to Cambridge. Ramanujan arrived in 1914, and the two began one of the most famous partnerships in the history of science. Hardy brought rigour and proofs; Ramanujan brought an intuition that seemed almost magical. Together they published important papers, and in 1918 Ramanujan was elected a Fellow of the Royal Society.

But England was hard on him. The cold climate, wartime food shortages and his strict vegetarian diet affected his health. He returned to India in 1919 and died in 1920, at only thirty-two. He left behind notebooks full of results that mathematicians are still studying today, more than a century after that unexpected envelope arrived.`,
 gloss:{'leading':'mais importantes','clerk':'escriturário','modest':'modesto','anything but':'tudo menos isso','infinite series':'séries infinitas','proofs':'demonstrações','suspicion':'desconfiança','nonsense':'bobagem','recognised':'reconheceu','reasoned':'raciocinou','background':'origem, história de vida','taught himself':'aprendeu sozinho','neglected':'negligenciou','rigour':'rigor','elected':'eleito','shortages':'escassez','notebooks':'cadernos'},
 q:[
  {t:'m', p:'What was Ramanujan\'s job when he wrote to Hardy?', o:['University professor','Clerk at a port office','Schoolteacher','Engineer'], c:1},
  {t:'m', p:'What was missing from Ramanujan\'s formulas?', o:['Numbers','Proofs','Titles','Fractions'], c:1, e:'Ele apresentava os resultados sem demonstrar.'},
  {t:'m', p:'Why had Ramanujan failed his college exams?', o:['He was ill','He only studied mathematics','He arrived late','He did not speak English'], c:1},
  {t:'e', p:'Which colleague did Hardy show the letter to? (surname)', r:['littlewood'], d:'J. E. ______.'},
  {t:'e', p:'How old was Ramanujan when he died? (number or word)', r:['32','thirty-two','thirty two'], d:'Morreu em 1920, muito jovem.'}
 ]},

{id:'en-x-eclipse', lang:'en', cat:'descoberta', nivel:'C1', fonte:'proprio',
 titulo:'The Eclipse That Bent Starlight', autor:'Written for the app', obra:'History of physics',
 resumo:'Em 1919, expedições à ilha do Príncipe e a Sobral, no Ceará, fotografam um eclipse para testar a teoria de Einstein.',
 corpo:`In 1915 Albert Einstein completed his general theory of relativity, a radical new picture of gravity. According to Newton, gravity was a force pulling objects towards one another. According to Einstein, mass curves space and time, and everything, including light, follows that curvature. The theory made a bold prediction: light from a distant star passing close to the Sun should be bent by a specific amount, about twice as much as a Newtonian calculation suggested.

Testing this was difficult. Stars near the Sun are invisible in daylight. The only chance was a total solar eclipse, when the Moon blocks the Sun's glare and the stars around it briefly appear. Astronomers could then photograph them and compare their positions with photographs of the same stars taken at night, months earlier. If Einstein was right, the stars would seem slightly displaced, pushed outward from the Sun.

A perfect opportunity arrived on 29 May 1919. The eclipse would last unusually long, and the Sun would sit in front of a bright cluster of stars called the Hyades. British astronomers, led by Frank Dyson and Arthur Eddington, organised two expeditions, even though the First World War had only just ended. Eddington sailed to the island of Príncipe, off the west coast of Africa. A second team, Andrew Crommelin and Charles Davidson, travelled to Sobral, in the state of Ceará in north-eastern Brazil.

Nature did not cooperate easily. On Príncipe, heavy clouds covered the sky on the morning of the eclipse and cleared only partly during totality; most of Eddington's plates were spoiled. In Sobral the weather was better, but the heat distorted the mirror of one telescope, blurring its images. The best results came from a smaller instrument the Sobral team had brought almost as a backup.

Months of careful measurement followed. On 6 November 1919, at a joint meeting of the Royal Society and the Royal Astronomical Society in London, the results were announced: the deflection of starlight agreed with Einstein, not with Newton. The next day newspapers spoke of a revolution in science, and Einstein became a worldwide celebrity almost overnight.

Historians still debate how precise those early measurements really were. Later experiments, however, have confirmed Einstein's prediction with far greater accuracy. And a small city in the Brazilian interior has a permanent place in the history of physics.`,
 gloss:{'curves':'curva, encurva','curvature':'curvatura','bold':'ousada','bent':'desviada, curvada','glare':'brilho ofuscante','displaced':'deslocadas','cluster':'aglomerado','sailed':'navegou','totality':'fase total do eclipse','plates':'chapas fotográficas','spoiled':'estragadas','blurring':'desfocando','backup':'reserva','measurement':'medição','joint meeting':'reunião conjunta','deflection':'desvio','overnight':'da noite para o dia','accuracy':'precisão'},
 q:[
  {t:'m', p:'Why was a total solar eclipse needed for the test?', o:['The Sun becomes hotter','Stars near the Sun become visible','The Moon reflects starlight','Telescopes work only in the dark'], c:1},
  {t:'m', p:'According to Einstein, how much would starlight be bent compared with a Newtonian calculation?', o:['Half as much','The same amount','About twice as much','Ten times as much'], c:2},
  {t:'m', p:'What problem did Eddington face on Príncipe?', o:['His telescope was stolen','Clouds covered the sky','He arrived too late','The eclipse did not happen'], c:1},
  {t:'e', p:'In which Brazilian city did the second team observe the eclipse?', r:['sobral'], d:'Cidade no Ceará.'},
  {t:'m', p:'What happened to Einstein after the announcement in November 1919?', o:['He was criticised and forgotten','He became famous around the world','He moved to Brazil','He abandoned the theory'], c:1}
 ]},

// ───────────── MISTÉRIOS REAIS ─────────────
{id:'en-x-gardner', lang:'en', cat:'misterio', nivel:'B2', fonte:'proprio',
 titulo:'Empty Frames in Boston', autor:'Written for the app', obra:'True crime',
 resumo:'Em 1990, dois falsos policiais roubam 13 obras de arte do Museu Isabella Stewart Gardner. Nada foi recuperado.',
 corpo:`In the early hours of 18 March 1990, while Boston was still celebrating St Patrick's Day, two men dressed as police officers rang the buzzer at a side door of the Isabella Stewart Gardner Museum. They told the young guard on duty that they were responding to a disturbance. Against the museum's rules, he let them in.

Within minutes, the "officers" had tricked him away from the desk, where the only alarm button was, and handcuffed him. When the second guard arrived on his rounds, he was handcuffed too. The two men led both guards to the basement, wrapped their heads in duct tape and left them there. Then the thieves went to work.

They spent about eighty-one minutes inside the building. In that time they took thirteen works of art. Among them were Vermeer's The Concert, one of fewer than forty paintings by the Dutch master known to exist, and Rembrandt's The Storm on the Sea of Galilee, his only known seascape. They also took a painting by Manet, several small drawings by Degas, an ancient Chinese bronze vessel, and, strangely, the bronze eagle from the top of a flagpole. Some canvases were cut roughly from their frames with a blade. Meanwhile, far more valuable pieces in the same rooms were left untouched.

The thieves made two trips to their car and drove away before dawn. The guards were found only when the morning shift arrived.

The collection is estimated to be worth around 500 million dollars, making it the largest art theft from a museum in history. The FBI has investigated for decades and has followed leads involving organised crime in Boston and Philadelphia, but no one has ever been charged with the robbery, and not one of the works has been recovered. The museum offers a reward of ten million dollars for information leading to their return in good condition.

There is one more unusual detail. Isabella Stewart Gardner, who founded the museum, left instructions in her will that her collection must stay exactly as she arranged it. So nothing could take the stolen paintings' place. Today, visitors can still see the empty frames hanging on the walls, waiting, like the whole city, for the pictures to come home.`,
 gloss:{'early hours':'madrugada','on duty':'de plantão','disturbance':'perturbação, confusão','tricked':'enganaram','handcuffed':'algemaram','rounds':'ronda','basement':'porão','duct tape':'fita adesiva (silver tape)','thieves':'ladrões','seascape':'paisagem marinha','vessel':'vaso, recipiente','flagpole':'mastro de bandeira','blade':'lâmina','untouched':'intocados','shift':'turno','leads':'pistas','charged':'acusado formalmente','will':'testamento'},
 q:[
  {t:'m', p:'How did the thieves get into the museum?', o:['They broke a window','They pretended to be police officers','They hid inside during the day','They used a stolen key'], c:1},
  {t:'m', p:'What is special about the stolen Rembrandt painting?', o:['It is his only known seascape','It is his last work','It was unfinished','It is a self-portrait'], c:0},
  {t:'m', p:'What is strange about the choice of objects?', o:['They only took small objects','They left more valuable works behind','They took only modern art','They returned some the next day'], c:1, e:'Obras mais valiosas nas mesmas salas ficaram para trás.'},
  {t:'e', p:'How many works of art were stolen? (number)', r:['13','thirteen'], d:'Pouco mais de uma dúzia.'},
  {t:'e', p:'What can visitors still see on the walls today? Empty ______', r:['frames'], d:'As molduras.'}
 ]},

{id:'en-x-cooper', lang:'en', cat:'misterio', nivel:'B1', fonte:'proprio',
 titulo:'The Man Who Jumped into the Night', autor:'Written for the app', obra:'True crime',
 resumo:'Em 1971, um passageiro sequestra um avião, recebe um resgate e salta de paraquedas. Nunca foi identificado.',
 corpo:`On 24 November 1971, the day before Thanksgiving, a calm man in a dark suit and tie bought a one-way ticket in Portland, Oregon, for a short flight to Seattle. He gave his name as Dan Cooper. He sat at the back of the plane, ordered a drink and lit a cigarette, which was allowed on planes at that time.

Soon after take-off, he handed a note to a flight attendant. At first she thought he was flirting and put it in her pocket. He leaned towards her and told her to read it. The note said he had a bomb. He opened his briefcase just enough for her to see wires and red sticks inside.

His demands were simple: 200,000 dollars in cash and four parachutes, to be delivered when the plane landed in Seattle. The airline agreed in order to protect the passengers. In Seattle, the money and parachutes were brought on board, and Cooper let all thirty-six passengers and one of the flight attendants leave. The crew stayed.

The plane took off again, heading south towards Mexico, flying low and slow, as Cooper had ordered. At around eight in the evening, somewhere over the forests of south-western Washington, he opened the rear stairs of the plane and jumped into the cold, rainy darkness. He was wearing his suit and light shoes.

That was the last anyone saw of him. A huge search found no body, no parachute and no money. A mistake in an early news report changed his name to "D. B. Cooper", and the name stuck.

In 1980, an eight-year-old boy named Brian Ingram was playing on a sandy riverbank of the Columbia River when he dug up three bundles of rotting twenty-dollar bills. The serial numbers matched the ransom money: about 5,800 dollars. It was the only real clue ever found, and it raised even more questions about how the money got there.

The FBI investigated hundreds of suspects over forty-five years. In 2016, it announced that it would stop actively working on the case. Did Cooper die in the forest that night, or did he land safely and disappear into a new life? It remains the only unsolved hijacking in the history of American aviation.`,
 gloss:{'one-way ticket':'passagem só de ida','take-off':'decolagem','flight attendant':'comissária de bordo','flirting':'paquerando','leaned':'inclinou-se','briefcase':'maleta','wires':'fios','demands':'exigências','on board':'a bordo','crew':'tripulação','rear':'traseira','stuck':'pegou (ficou)','riverbank':'margem do rio','bundles':'maços','rotting':'apodrecendo','ransom':'resgate','clue':'pista','hijacking':'sequestro de avião'},
 q:[
  {t:'m', p:'What did the flight attendant do first with Cooper\'s note?', o:['She read it aloud','She put it in her pocket','She gave it to the pilot','She threw it away'], c:1, e:'Ela achou que ele estava paquerando.'},
  {t:'m', p:'What did Cooper ask for?', o:['A new passport','Money and parachutes','A flight to Canada','The release of a prisoner'], c:1},
  {t:'m', p:'Where did Cooper jump from the plane?', o:['Over the sea','Over the forests of Washington','Over Mexico','Over Seattle airport'], c:1},
  {t:'e', p:'How much money did Cooper demand? (in dollars, number)', r:['200,000','200000','200 000'], d:'Duzentos mil.'},
  {t:'e', p:'What did the boy find on the riverbank in 1980?', r:['money','bills','ransom money','twenty-dollar bills'], d:'Parte do dinheiro do resgate.'}
 ]},

{id:'en-x-celeste', lang:'en', cat:'misterio', nivel:'B2', fonte:'proprio',
 titulo:'The Ghost Ship Mary Celeste', autor:'Written for the app', obra:'Maritime mysteries',
 resumo:'Em 1872, um navio é encontrado navegando sozinho no Atlântico, em bom estado e sem ninguém a bordo.',
 corpo:`In early December 1872, the crew of the British ship Dei Gratia spotted another vessel drifting in the Atlantic Ocean, between the Azores and the coast of Portugal. Her sails were set strangely and she was moving erratically. Captain David Morehouse recognised her as the Mary Celeste, an American ship that had left New York about a month before him. When no one answered his signals, he sent a small boat across.

The men who climbed aboard found no one at all. The ship was wet, with a good deal of water between the decks, but she was seaworthy. There was plenty of food and fresh water, enough for six months. The crew's clothes and personal belongings were still there. The cargo, more than 1,700 barrels of industrial alcohol bound for Genoa, in Italy, was almost intact.

Some things, however, were missing. The ship's small lifeboat was gone, and so were the captain's navigational instruments and most of the ship's papers. The last entry on the log slate was dated 25 November, placing the ship near the Azores. Whoever had left had done so in a hurry, but there were no signs of a fight.

Ten people had been on board: Captain Benjamin Briggs, an experienced and respected sailor, seven crew members, and the captain's wife, Sarah, with their two-year-old daughter, Sophia. None of them was ever seen again.

The Dei Gratia's crew sailed the Mary Celeste to Gibraltar to claim a salvage reward, and there the investigation began. Some officials suspected foul play, perhaps a plot between the two captains, who were said to know each other. No evidence was found, and the salvors received a reward, though a smaller one than they hoped for.

Over the years the story grew into a legend. In 1884, a young writer named Arthur Conan Doyle published a fictional version, calling the ship the "Marie Celeste", and many readers took his invented details as fact. Theories have included pirates, sea monsters and mutiny. Most historians prefer a simpler explanation. Nine of the barrels were found empty. If alcohol fumes had leaked, or the captain feared the ship was sinking or about to run aground, he might have ordered everyone into the lifeboat, perhaps planning to stay close. A wind or a broken rope could then have carried the ship away, leaving ten people alone on the open sea.`,
 gloss:{'spotted':'avistou','drifting':'à deriva','erratically':'de forma irregular','decks':'conveses','seaworthy':'em condições de navegar','belongings':'pertences','barrels':'barris','bound for':'com destino a','lifeboat':'bote salva-vidas','log':'diário de bordo','in a hurry':'com pressa','salvage':'salvamento','foul play':'crime, jogo sujo','plot':'trama, conspiração','mutiny':'motim','fumes':'vapores','leaked':'vazado','run aground':'encalhar'},
 q:[
  {t:'m', p:'In what condition was the Mary Celeste when she was found?', o:['Badly damaged and sinking','Able to sail, with food and water on board','Burned','Empty of cargo'], c:1},
  {t:'m', p:'What was missing from the ship?', o:['The cargo of alcohol','The crew\'s clothes','The lifeboat and the navigational instruments','The food'], c:2},
  {t:'m', p:'Which famous writer published a fictional version of the story?', o:['Edgar Allan Poe','Charles Dickens','Arthur Conan Doyle','Jules Verne'], c:2},
  {t:'e', p:'What was the name of the captain\'s little daughter?', r:['sophia'], d:'Tinha dois anos.'},
  {t:'m', p:'What simple explanation do most historians prefer?', o:['A sea monster attacked the ship','The crew left in the lifeboat out of fear and lost the ship','Pirates kidnapped everyone','The captains planned a fraud'], c:1, e:'Talvez por medo dos vapores do álcool ou de naufrágio.'}
 ]},

{id:'en-x-roanoke', lang:'en', cat:'misterio', nivel:'B1', fonte:'proprio',
 titulo:'The Lost Colony of Roanoke', autor:'Written for the app', obra:'Historical mysteries',
 resumo:'Em 1590, John White volta à colônia inglesa de Roanoke e não encontra ninguém, só uma palavra entalhada.',
 corpo:`In the summer of 1587, about 115 English men, women and children arrived on Roanoke Island, off the coast of what is now North Carolina. Their governor was John White, an artist who had visited the area before and painted its people, plants and animals. His daughter Eleanor was among the colonists, and in August she gave birth to a girl, Virginia Dare. She was the first English child born in the Americas.

The colony started badly. Supplies were short, and relations with some of the local peoples were tense. The colonists asked White to sail back to England for help. He did not want to go, but at last he agreed, leaving his daughter and his baby granddaughter behind. He promised to return quickly.

He could not keep that promise. When he reached England, the country was preparing for war with Spain, and every good ship was needed to fight the Spanish Armada. Year after year his return was delayed. It was not until August 1590, three years later, that White finally landed on Roanoke Island again.

He found the settlement silent. The houses had been taken down, and a strong wooden fence had been built around the site. There were no bodies and no graves. On a tree someone had carved three letters, "CRO", and on a post at the entrance was a full word: "CROATOAN".

White felt some hope. Croatoan was the name of an island to the south and of a friendly people who lived there. Before he left, he had agreed with the colonists that if they moved, they would carve the name of their destination. If they were in danger, they would add a cross. There was no cross.

White wanted to sail to Croatoan at once, but a violent storm damaged the ships, and the captain insisted on returning to England. White never saw his family again.

What happened to the colonists? Some historians believe they joined the Croatoan people or other communities further inland. Others suggest disease, hunger or conflict. Archaeologists are still digging for clues, and the people of Roanoke remain known simply as the Lost Colony.`,
 gloss:{'governor':'governador','gave birth to':'deu à luz','supplies':'suprimentos','tense':'tensas','granddaughter':'neta','delayed':'adiado','settlement':'povoado','taken down':'desmontadas','fence':'cerca','graves':'túmulos','carved':'entalhado','post':'poste, estaca','destination':'destino','cross':'cruz','storm':'tempestade','inland':'para o interior','digging':'escavando'},
 q:[
  {t:'m', p:'Why did John White go back to England in 1587?', o:['He was ill','The colonists asked him to get help','He wanted to sell his paintings','He was arrested'], c:1},
  {t:'m', p:'Why was his return delayed for three years?', o:['He forgot the colony','England was at war with Spain','He was lost at sea','He had no money'], c:1},
  {t:'m', p:'What did the missing cross mean to White?', o:['The colonists were in danger','The colonists had probably not been in danger','The colonists had died','The colonists were angry with him'], c:1, e:'A cruz seria o sinal combinado de perigo.'},
  {t:'e', p:'What was the name of White\'s granddaughter? (first name)', r:['virginia','virginia dare'], d:'Primeira criança inglesa nascida nas Américas.'},
  {t:'e', p:'What word was carved on the post?', r:['croatoan'], d:'Nome de uma ilha e de um povo amigo.'}
 ]},

// ───────────── TERROR ─────────────
{id:'en-x-telltale', lang:'en', cat:'terror', nivel:'B2', fonte:'adaptado',
 titulo:'The Tell-Tale Heart', autor:'Edgar Allan Poe', obra:'The Tell-Tale Heart (1843)',
 resumo:'Um narrador que jura não ser louco conta como planejou eliminar um velho por causa de seu olho, até ouvir um coração batendo.',
 corpo:`It is true that I am nervous. But why do you say that I am mad? My senses are sharper than ever, especially my hearing. Listen how calmly I can tell you the story.

I loved the old man I lived with. He had never wronged me. I did not want his gold. It was his eye. One of his eyes was pale blue, with a thin film over it, like the eye of a vulture. Whenever it fell on me, my blood ran cold. And so, little by little, I made up my mind to rid myself of that eye forever.

You think a madman could plan as carefully as I did? Every night for a week, at midnight, I turned the handle of his door, so slowly that it took me an hour to put my head inside. Then I opened my lantern just a crack, so that a single thin ray fell on the vulture eye. But every night the eye was closed, and I could not do it, for it was not the old man who troubled me, only his evil eye.

On the eighth night, my thumb slipped on the lantern. The old man sat up in bed and cried, "Who's there?" I kept still. For a whole hour I did not move, and he did not lie down. I knew he was sitting awake, listening in the dark.

At last I opened the lantern. The ray fell straight upon the open eye, wide and staring. And then I heard it: a low, dull, quick sound, like a watch wrapped in cotton. It was the beating of the old man's heart. It grew louder and louder, and I feared the neighbours would hear. With a cry I rushed into the room. It was over in a moment. Afterwards, I hid everything beneath the floorboards, so cleverly that no human eye could have found a trace.

At four in the morning, three police officers knocked. A neighbour had heard a scream. I smiled and invited them in. The old man, I said, was away in the country. I even sat with them in his room, right above the place where he lay.

But soon my head ached, and there was a ringing in my ears. It grew clearer. It was a low, dull, quick sound. I talked faster, louder. I paced the floor. I scraped my chair across the boards. Still the officers chatted and smiled. Did they not hear it? They knew! They were mocking me! I could bear it no longer.

"Enough!" I screamed. "I admit it! Tear up the planks! Here, here! It is the beating of his hideous heart!"`,
 gloss:{'sharper':'mais aguçados','wronged':'prejudicou','film':'película','vulture':'abutre','my blood ran cold':'meu sangue gelou','rid myself of':'livrar-me de','handle':'maçaneta','just a crack':'só uma frestinha','slipped':'escorregou','kept still':'fiquei imóvel','staring':'fixo, arregalado','dull':'abafado, surdo','floorboards':'tábuas do assoalho','trace':'vestígio','paced':'andei de um lado para o outro','mocking':'zombando','planks':'tábuas','hideous':'horrendo'},
 q:[
  {t:'m', p:'What does the narrator insist on at the beginning?', o:['That he is innocent','That he is not mad','That he hated the old man','That he is very ill'], c:1},
  {t:'m', p:'Why does the narrator want to get rid of the old man?', o:['For his gold','Because of his eye','Because he insulted him','Because he was noisy'], c:1},
  {t:'m', p:'Why does the narrator wait seven nights?', o:['The door was locked','The old man\'s eye was always closed','He was afraid of the police','The lantern did not work'], c:1},
  {t:'e', p:'What animal does the old man\'s eye remind the narrator of?', r:['vulture','a vulture'], d:'Uma ave que come carniça.'},
  {t:'e', p:'What sound makes the narrator confess at the end? The beating of the ______', r:['heart'], d:'O título do conto dá a pista.'}
 ]},

{id:'en-x-monkeypaw', lang:'en', cat:'terror', nivel:'B2', fonte:'adaptado',
 titulo:'The Monkey\'s Paw', autor:'W. W. Jacobs', obra:'The Monkey\'s Paw (1902)',
 resumo:'Uma família recebe uma pata de macaco mágica que concede três desejos, cada um com um preço terrível.',
 corpo:`It was a cold, wet night, and the little house of the White family stood alone at the end of a muddy road. Mr White and his son Herbert were playing chess by the fire while Mrs White knitted. Their guest was Sergeant-Major Morris, an old friend who had spent twenty-one years as a soldier in India.

Late in the evening, Morris took something from his pocket: a small, dried-up paw, like a mummy's hand. An old holy man, he explained, had put a spell on it to show that fate rules people's lives, and that those who interfere with it do so to their sorrow. Three men could each have three wishes from it. "I've had mine," Morris said quietly, and his face went white. Suddenly he threw the paw into the fire.

Mr White pulled it out. Morris begged him to let it burn, but at last, seeing his friend would keep it, he warned him: if you must wish, wish for something sensible.

After the guest had gone, the family laughed about it. Herbert suggested his father wish for two hundred pounds to pay off the house. Feeling foolish, Mr White held up the paw and said the words. He cried out at once. The paw had twisted in his hand like a snake. But no money appeared, and they went to bed laughing.

The next afternoon a stranger came to the door. He came from Maw and Meggins, the company where Herbert worked. There had been an accident: Herbert had been caught in the machinery. He was dead. The company did not admit any responsibility, but as a gesture it offered the family compensation. The sum was two hundred pounds.

Ten days after the funeral, Mrs White woke in the night with a wild idea. "The paw!" she cried. "We've only had one wish. Wish our boy alive again!" Her husband trembled. He remembered how Herbert had looked after the accident. But she would not listen, and finally he made the second wish.

Nothing happened. They lay in the dark for a long time. Then there came a knock at the front door. Then another, louder. Mrs White leapt up, shouting her son's name, and ran downstairs, struggling with the bolt. The knocking became a storm of blows that shook the whole house.

Mr White fell to his knees, searching the floor in the darkness. His fingers found the paw, and he breathed his third and final wish.

The knocking stopped at once. He heard the door open and a long, miserable cry from his wife. He ran down. Beyond the gate, the street lamp shone on a quiet, empty road.`,
 gloss:{'muddy':'lamacenta','knitted':'tricotava','paw':'pata','spell':'feitiço','fate':'destino','to their sorrow':'para seu próprio sofrimento','begged':'implorou','sensible':'sensato','pay off':'quitar','foolish':'tolo, bobo','twisted':'se contorceu','machinery':'maquinário','compensation':'indenização','trembled':'tremeu','leapt up':'pulou da cama','bolt':'ferrolho','blows':'pancadas','miserable':'desolado'},
 q:[
  {t:'m', p:'According to Morris, what was the paw supposed to show?', o:['That magic is a joke','That fate rules people\'s lives','That money brings happiness','That India is dangerous'], c:1},
  {t:'m', p:'How did the family get the two hundred pounds?', o:['They found it under a pillow','As compensation for Herbert\'s death','Morris gave it to them','They won it at chess'], c:1, e:'O desejo foi atendido da pior forma.'},
  {t:'m', p:'What was the second wish?', o:['More money','A new house','That Herbert would be alive again','That Morris would come back'], c:2},
  {t:'e', p:'How many wishes could each man make? (number or word)', r:['3','three'], d:'O mesmo número de homens.'},
  {t:'e', p:'What did Mr White see on the road at the end?', r:['nothing','nobody','no one','empty road'], d:'A estrada estava vazia.'}
 ]},

{id:'en-x-signalman', lang:'en', cat:'terror', nivel:'C1', fonte:'adaptado',
 titulo:'The Signal-Man', autor:'Charles Dickens', obra:'The Signal-Man (1866)',
 resumo:'Um sinaleiro solitário, à beira de um túnel ferroviário, conta a um visitante sobre um fantasma que aparece antes de cada tragédia.',
 corpo:`"Halloa! Below there!"

I called down from the top of a steep railway cutting. Far below me, beside the line, stood a man with a rolled flag in his hand. Strangely, instead of looking up towards my voice, he turned and looked down the line, towards the black mouth of a tunnel. Only then did he raise his eyes to me.

I found a rough path cut into the rock and went down. It was a gloomy place: walls of wet stone, a strip of sky above, and that dark tunnel, from which came an earthy, deadly smell and a cold wind. The signal-man watched me with a fixed, uneasy look. At one point he asked me, in a low voice, whether I had seen him before. He seemed almost afraid of me.

He was a quiet, educated man who had wasted his chances. Now he spent his days in a small box with a fire, a telegraph instrument and a bell, watching the red light at the tunnel entrance. He seemed content enough, but twice, while we were talking, he broke off, turned pale and looked at the bell, which had not rung.

When I came back the next night, he told me his secret. More than once, he said, someone had stood under the red light by the tunnel and called out those very words, "Halloa! Below there!", and then: "Look out! Look out!" The figure held its left arm across its face and waved the right arm violently. Each time he ran towards it, it vanished. The first time, within hours, two trains collided inside the tunnel. Months later the figure appeared again, silent, its hands over its face as if in grief. That same day a young woman died on a passing train.

Now, he said, it had come back. For a week it had been standing there, waving, and the bell rang with a ghostly vibration that only he could hear. What did it want? What danger? Where? His face was full of anguish.

I left resolving to take him to a doctor. The following evening I walked to the cutting again. At its foot I saw a group of men, and my heart sank.

The signal-man had been struck by an engine coming out of the tunnel at dawn. The driver, shaken, told me what had happened. He had seen the man standing on the line and had shouted, "Below there! Look out! Look out!" And he had raised one arm across his eyes, unable to watch, while waving the other.

They were the very words, and the very gesture, of the warning the signal-man had feared.`,
 gloss:{'steep':'íngreme','cutting':'trincheira (corte na rocha para a ferrovia)','line':'linha férrea','gloomy':'sombrio','earthy':'de terra','uneasy':'inquieto','wasted his chances':'desperdiçou suas oportunidades','content':'satisfeito','broke off':'interrompeu-se','turned pale':'empalideceu','vanished':'desapareceu','collided':'colidiram','grief':'luto, dor','anguish':'angústia','resolving':'decidido a','my heart sank':'meu coração apertou','struck':'atingido','shaken':'abalado'},
 q:[
  {t:'m', p:'What did the signal-man do first when the narrator called to him?', o:['He waved back','He looked towards the tunnel','He ran away','He rang the bell'], c:1},
  {t:'m', p:'How did the ghostly figure hold its arms the first time?', o:['Both arms in the air','One arm across its face, waving the other','Arms crossed on its chest','Pointing at the signal-man'], c:1},
  {t:'m', p:'What happened soon after the figure\'s first appearance?', o:['A fire in the signal box','Two trains collided in the tunnel','The signal-man fell ill','The red light broke'], c:1},
  {t:'e', p:'What did the narrator plan to take the signal-man to? A ______', r:['doctor'], d:'Um médico.'},
  {t:'m', p:'Why is the ending so terrifying?', o:['The narrator was the ghost','The driver used the same words and gesture as the ghost','The signal-man survived','The tunnel collapsed'], c:1}
 ]},

{id:'en-x-sleepyhollow', lang:'en', cat:'terror', nivel:'B2', fonte:'adaptado',
 titulo:'The Legend of Sleepy Hollow', autor:'Washington Irving', obra:'The Legend of Sleepy Hollow (1820)',
 resumo:'O professor Ichabod Crane, medroso e supersticioso, encontra o Cavaleiro Sem Cabeça numa estrada escura.',
 corpo:`In a quiet valley near the Hudson River lies a little village called Sleepy Hollow. The air there seems dreamy, and the people are full of strange beliefs. They see visions and tell stories of haunted places. The most famous ghost of all is the Headless Horseman. He is said to be the spirit of a soldier whose head was carried away by a cannonball during the Revolutionary War, and who rides out every night to look for it.

About thirty years before this story was written, the village schoolmaster was a man named Ichabod Crane, from Connecticut. He was tall and extremely thin, with long arms, huge feet and enormous ears. When he walked in the wind, he looked like a scarecrow escaped from a cornfield. Ichabod loved good food, and he loved ghost stories even more, though they terrified him on his walks home in the dark.

Ichabod had fallen in love with Katrina Van Tassel, the pretty daughter of a rich farmer. He dreamed of her, and also, it must be said, of her father's full barns and fat pigs. But he had a rival, Brom Van Brunt, known as Brom Bones, a big, strong and cheerful young man who loved jokes and pranks.

One autumn evening, the Van Tassels held a party. Ichabod borrowed an old horse called Gunpowder and rode there in his best clothes. He ate, he danced, and he listened eagerly to the old farmers' ghost stories. Late at night, after a short private talk with Katrina that left him looking miserable, Ichabod set off home alone.

The road was dark and silent. As he passed a great old tree, he noticed something huge and black beside the road. It was a rider on a powerful black horse. Ichabod hurried; the rider hurried. He slowed down; the rider slowed down. Then, against the sky, Ichabod saw the horrible truth: the rider had no head on his shoulders. He was carrying it in front of him on the saddle.

Ichabod kicked Gunpowder into a gallop. If he could reach the bridge by the church, he would be safe, for the ghost could not cross it. He thundered over the planks and looked back. The horseman rose in his stirrups and hurled his head straight at him. It struck Ichabod and he tumbled into the dust.

The next morning Gunpowder was found eating grass at his master's gate. Near the bridge lay Ichabod's hat, and beside it a smashed pumpkin. The schoolmaster was never seen in Sleepy Hollow again. Brom Bones married Katrina, and whenever the story was told, he looked strangely amused at the mention of the pumpkin.`,
 gloss:{'dreamy':'sonhador, sonolento','haunted':'assombrados','headless':'sem cabeça','horseman':'cavaleiro','cannonball':'bala de canhão','scarecrow':'espantalho','cornfield':'milharal','barns':'celeiros','pranks':'peças, travessuras','borrowed':'pegou emprestado','eagerly':'avidamente','saddle':'sela','gallop':'galope','stirrups':'estribos','hurled':'arremessou','tumbled':'despencou','smashed':'esmagada','amused':'divertido'},
 q:[
  {t:'m', p:'What happened to the Headless Horseman, according to the legend?', o:['He was hanged','A cannonball took his head','He fell from his horse','He lost his head in a duel'], c:1},
  {t:'m', p:'Why did Ichabod want to marry Katrina?', o:['Only for her beauty','For her beauty and her father\'s wealth','Because Brom told him to','Because she was a teacher'], c:1, e:'O texto fala dos celeiros cheios e porcos gordos do pai.'},
  {t:'m', p:'Where did Ichabod believe he would be safe?', o:['At the school','On the bridge by the church','At the Van Tassels\' house','Under the old tree'], c:1},
  {t:'e', p:'What was found next to Ichabod\'s hat? A smashed ______', r:['pumpkin'], d:'Abóbora.'},
  {t:'e', p:'Who married Katrina in the end? (nickname)', r:['brom bones','brom','brom van brunt'], d:'O rival de Ichabod.'}
 ]},

];
