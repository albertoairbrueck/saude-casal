'use strict';
// Conteúdo do app. Cada palavra: sílabas (s), figura em emoji (e) e, se precisar, como falar (f).
const PAL = {
  // vogais
  ABELHA:{s:['A','BE','LHA'],e:'🐝'}, AVIÃO:{s:['A','VI','ÃO'],e:'✈️'},
  ELEFANTE:{s:['E','LE','FAN','TE'],e:'🐘'}, ESTRELA:{s:['ES','TRE','LA'],e:'⭐'},
  IGREJA:{s:['I','GRE','JA'],e:'⛪'}, ILHA:{s:['I','LHA'],e:'🏝️'},
  OVO:{s:['O','VO'],e:'🥚'}, OLHO:{s:['O','LHO'],e:'👁️'},
  UVA:{s:['U','VA'],e:'🍇'}, URSO:{s:['UR','SO'],e:'🐻'},
  // famílias
  PATO:{s:['PA','TO'],e:'🦆'}, PIPA:{s:['PI','PA'],e:'🪁'}, 'PÉ':{s:['PÉ'],e:'🦶'}, PIPOCA:{s:['PI','PO','CA'],e:'🍿'}, PERU:{s:['PE','RU'],e:'🦃'},
  BOLA:{s:['BO','LA'],e:'⚽'}, BOI:{s:['BOI'],e:'🐂'}, 'BEBÊ':{s:['BE','BÊ'],e:'👶'}, BOLO:{s:['BO','LO'],e:'🎂'}, BOCA:{s:['BO','CA'],e:'👄'}, 'BONÉ':{s:['BO','NÉ'],e:'🧢'},
  TOMATE:{s:['TO','MA','TE'],e:'🍅'}, BOTA:{s:['BO','TA'],e:'👢'}, BATATA:{s:['BA','TA','TA'],e:'🥔'},
  DADO:{s:['DA','DO'],e:'🎲'}, DEDO:{s:['DE','DO'],e:'☝️'}, BODE:{s:['BO','DE'],e:'🐐'},
  MALA:{s:['MA','LA'],e:'🧳'}, MOTO:{s:['MO','TO'],e:'🏍️'}, MACACO:{s:['MA','CA','CO'],e:'🐒'}, 'MÃO':{s:['MÃO'],e:'✋'},
  NAVIO:{s:['NA','VI','O'],e:'🚢'}, NUVEM:{s:['NU','VEM'],e:'☁️'}, BANANA:{s:['BA','NA','NA'],e:'🍌'}, NOVE:{s:['NO','VE'],e:'9️⃣'},
  LUA:{s:['LU','A'],e:'🌙'}, LOBO:{s:['LO','BO'],e:'🐺'}, 'LEÃO':{s:['LE','ÃO'],e:'🦁'}, 'LIMÃO':{s:['LI','MÃO'],e:'🍋'},
  FACA:{s:['FA','CA'],e:'🔪'}, FOGO:{s:['FO','GO'],e:'🔥'}, FADA:{s:['FA','DA'],e:'🧚'}, 'CAFÉ':{s:['CA','FÉ'],e:'☕'},
  VACA:{s:['VA','CA'],e:'🐄'}, VELA:{s:['VE','LA'],e:'🕯️'}, 'VIOLÃO':{s:['VI','O','LÃO'],e:'🎸'},
  SAPO:{s:['SA','PO'],e:'🐸'}, 'SOFÁ':{s:['SO','FÁ'],e:'🛋️'}, SINO:{s:['SI','NO'],e:'🔔'}, SUCO:{s:['SU','CO'],e:'🧃'}, SOL:{s:['SOL'],e:'☀️'},
  RATO:{s:['RA','TO'],e:'🐀'}, RAPOSA:{s:['RA','PO','SA'],e:'🦊'}, REI:{s:['REI'],e:'👑'}, 'REMÉDIO':{s:['RE','MÉ','DI','O'],e:'💊'},
  CASA:{s:['CA','SA'],e:'🏠'}, COPO:{s:['CO','PO'],e:'🥤'}, CAMA:{s:['CA','MA'],e:'🛏️'}, CAVALO:{s:['CA','VA','LO'],e:'🐎'},
  GATO:{s:['GA','TO'],e:'🐈'}, GALO:{s:['GA','LO'],e:'🐓'}, GOTA:{s:['GO','TA'],e:'💧'}, GORILA:{s:['GO','RI','LA'],e:'🦍'},
  'JACARÉ':{s:['JA','CA','RÉ'],e:'🐊'}, JOIA:{s:['JOI','A'],e:'💍'}, JABUTI:{s:['JA','BU','TI'],e:'🐢'}, 'JUDÔ':{s:['JU','DÔ'],e:'🥋'},
  ZEBRA:{s:['ZE','BRA'],e:'🦓'}, ZERO:{s:['ZE','RO'],e:'0️⃣'}, AZUL:{s:['A','ZUL'],e:'🔵'},
  CHAVE:{s:['CHA','VE'],e:'🔑'}, CHUVA:{s:['CHU','VA'],e:'🌧️'}, 'CHÁ':{s:['CHÁ'],e:'🍵'}, 'CHAPÉU':{s:['CHA','PÉU'],e:'🎩'},
  GALINHA:{s:['GA','LI','NHA'],e:'🐔'}, VINHO:{s:['VI','NHO'],e:'🍷'}, BANHO:{s:['BA','NHO'],e:'🛁'}, DINHEIRO:{s:['DI','NHEI','RO'],e:'💵'},
  FOLHA:{s:['FO','LHA'],e:'🍃'}, MILHO:{s:['MI','LHO'],e:'🌽'}, COELHO:{s:['CO','E','LHO'],e:'🐇'},
  'PÃO':{s:['PÃO'],e:'🍞'}, 'CÃO':{s:['CÃO'],e:'🐕'}, 'BALÃO':{s:['BA','LÃO'],e:'🎈'},
  // dia a dia
  CADEIRA:{s:['CA','DEI','RA'],e:'🪑'}, PORTA:{s:['POR','TA'],e:'🚪'}, PRATO:{s:['PRA','TO'],e:'🍽️'}, CELULAR:{s:['CE','LU','LAR'],e:'📱'},
  'RELÓGIO':{s:['RE','LÓ','GI','O'],e:'⏰'}, 'ÓCULOS':{s:['Ó','CU','LOS'],e:'👓'},
  ARROZ:{s:['AR','ROZ'],e:'🍚'}, LEITE:{s:['LEI','TE'],e:'🥛'}, CARNE:{s:['CAR','NE'],e:'🥩'}, PEIXE:{s:['PEI','XE'],e:'🐟'},
  QUEIJO:{s:['QUEI','JO'],e:'🧀'}, SALADA:{s:['SA','LA','DA'],e:'🥗'}, 'ÁGUA':{s:['Á','GUA'],e:'🚰'}, SOPA:{s:['SO','PA'],e:'🍲'},
  ESCOLA:{s:['ES','CO','LA'],e:'🏫'}, HOSPITAL:{s:['HOS','PI','TAL'],e:'🏥'}, MERCADO:{s:['MER','CA','DO'],e:'🛒'}, BANCO:{s:['BAN','CO'],e:'🏦'}, 'ÔNIBUS':{s:['Ô','NI','BUS'],e:'🚌'}
};

// nome falado de cada letra e o som das vogais
const NOME_LETRA = {A:'á',E:'é',I:'í',O:'ó',U:'ú',B:'bê',C:'cê',D:'dê',F:'éfe',G:'gê',J:'jóta',L:'éle',M:'ême',N:'êne',P:'pê',R:'érre',S:'ésse',T:'tê',V:'vê',Z:'zê',CH:'cê agá',NH:'êne agá',LH:'éle agá'};
const SOM_VOGAL = {A:'á',E:'é',I:'í',O:'ó',U:'ú'};

function familia(letra, vogais, falas){ return vogais.map((v,i)=>({t:letra+v, f:falas[i], l:letra, v})); }
const FAM = (l, f) => familia(l, ['A','E','I','O','U'], f);

// Trilha. tipo: vogais | familia | palavras | minusculas | frases | simnao | avisos
const UNIDADES = [
  {id:'vog', tipo:'vogais', titulo:'A E I O U', nome:'As vogais', cor:'#d9480f'},
  {id:'p', tipo:'familia', titulo:'PA PE PI PO PU', nome:'Letra P', cor:'#1c7ed6', sil:FAM('P',['pá','pé','pí','pó','pú']), pal:['PATO','PIPA','PÉ','PIPOCA']},
  {id:'b', tipo:'familia', titulo:'BA BE BI BO BU', nome:'Letra B', cor:'#2b8a3e', sil:FAM('B',['bá','bé','bí','bó','bú']), pal:['BOLA','BOI','BEBÊ','BOLO','BONÉ']},
  {id:'t', tipo:'familia', titulo:'TA TE TI TO TU', nome:'Letra T', cor:'#ae3ec9', sil:FAM('T',['tá','té','tí','tó','tú']), pal:['TOMATE','BOTA','BATATA','PATO']},
  {id:'d', tipo:'familia', titulo:'DA DE DI DO DU', nome:'Letra D', cor:'#e8590c', sil:FAM('D',['dá','dé','dí','dó','dú']), pal:['DADO','DEDO','BODE']},
  {id:'m', tipo:'familia', titulo:'MA ME MI MO MU', nome:'Letra M', cor:'#0c8599', sil:FAM('M',['má','mé','mí','mó','mú']), pal:['MALA','MOTO','MACACO','MÃO']},
  {id:'n', tipo:'familia', titulo:'NA NE NI NO NU', nome:'Letra N', cor:'#5f3dc4', sil:FAM('N',['ná','né','ní','nó','nú']), pal:['NAVIO','NUVEM','BANANA','NOVE']},
  {id:'l', tipo:'familia', titulo:'LA LE LI LO LU', nome:'Letra L', cor:'#c2255c', sil:FAM('L',['lá','lé','lí','ló','lú']), pal:['LUA','LOBO','LEÃO','LIMÃO']},
  {id:'f', tipo:'familia', titulo:'FA FE FI FO FU', nome:'Letra F', cor:'#d9480f', sil:FAM('F',['fá','fé','fí','fó','fú']), pal:['FACA','FOGO','FADA','CAFÉ']},
  {id:'v', tipo:'familia', titulo:'VA VE VI VO VU', nome:'Letra V', cor:'#1c7ed6', sil:FAM('V',['vá','vé','ví','vó','vú']), pal:['VACA','VELA','UVA','OVO']},
  {id:'s', tipo:'familia', titulo:'SA SE SI SO SU', nome:'Letra S', cor:'#2b8a3e', sil:FAM('S',['sá','sé','sí','só','sú']), pal:['SAPO','SOFÁ','SINO','SUCO']},
  {id:'r', tipo:'familia', titulo:'RA RE RI RO RU', nome:'Letra R', cor:'#ae3ec9', sil:FAM('R',['rá','ré','rí','ró','rú']), pal:['RATO','RAPOSA','REI','REMÉDIO']},
  {id:'c', tipo:'familia', titulo:'CA CO', nome:'Letra C', cor:'#e8590c', sil:familia('C',['A','O'],['cá','có']), pal:['CASA','COPO','CAMA','CAVALO']},
  {id:'g', tipo:'familia', titulo:'GA GO GU', nome:'Letra G', cor:'#0c8599', sil:familia('G',['A','O','U'],['gá','gó','gú']), pal:['GATO','GALO','GOTA','GORILA']},
  {id:'j', tipo:'familia', titulo:'JA JE JI JO JU', nome:'Letra J', cor:'#5f3dc4', sil:FAM('J',['já','jé','jí','jó','jú']), pal:['JACARÉ','JOIA','JABUTI','JUDÔ']},
  {id:'z', tipo:'familia', titulo:'ZA ZE ZI ZO ZU', nome:'Letra Z', cor:'#c2255c', sil:FAM('Z',['zá','zé','zí','zó','zú']), pal:['ZEBRA','ZERO','AZUL']},
  {id:'ch', tipo:'familia', titulo:'CHA CHE CHI', nome:'C com H', cor:'#d9480f', sil:FAM('CH',['xá','xé','xí','xó','xú']), pal:['CHAVE','CHUVA','CHÁ','CHAPÉU']},
  {id:'nh', tipo:'familia', titulo:'NHA NHE NHO', nome:'N com H', cor:'#1c7ed6', sil:FAM('NH',['nhá','nhé','nhí','nhó','nhú']), pal:['GALINHA','VINHO','BANHO','DINHEIRO']},
  {id:'lh', tipo:'familia', titulo:'LHA LHE LHO', nome:'L com H', cor:'#2b8a3e', sil:FAM('LH',['lhá','lhé','lhí','lhó','lhú']), pal:['FOLHA','MILHO','ABELHA','COELHO']},
  {id:'ao', tipo:'palavras', titulo:'ÃO', nome:'O som ÃO', cor:'#ae3ec9', intro:{t:'ÃO', f:'ão. Como em mão, pão e cão.'}, pal:['MÃO','PÃO','CÃO','LIMÃO','AVIÃO','BALÃO']},
  {id:'casa', tipo:'palavras', titulo:'Em casa', nome:'Coisas de casa', cor:'#e8590c', pal:['CAMA','CADEIRA','PORTA','PRATO','CELULAR','RELÓGIO','ÓCULOS','CHAVE']},
  {id:'comida', tipo:'palavras', titulo:'Comida', nome:'Comida', cor:'#0c8599', pal:['ARROZ','LEITE','CARNE','PEIXE','QUEIJO','SALADA','ÁGUA','SOPA']},
  {id:'rua', tipo:'palavras', titulo:'Na rua', nome:'Lugares da cidade', cor:'#5f3dc4', pal:['IGREJA','ESCOLA','HOSPITAL','MERCADO','BANCO','ÔNIBUS']},
  {id:'min', tipo:'minusculas', titulo:'A a  B b', nome:'Letras pequenas', cor:'#c2255c',
    pares:['A','E','I','O','U','B','D','F','L','M','N','P','R','T','G'], pal:['PATO','BOLA','CASA','GATO','LUA','SAPO','DADO','VACA','PÃO','LEITE']},
  {id:'fr1', tipo:'frases', titulo:'Frases', nome:'Frases dos bichos', cor:'#d9480f', frases:[
    {t:'O gato bebe leite.', e:'🐈🥛'}, {t:'A vaca come capim.', e:'🐄🌿'}, {t:'O galo come milho.', e:'🐓🌽'},
    {t:'A abelha faz mel.', e:'🐝🍯'}, {t:'O peixe nada no rio.', e:'🐟🏞️'}, {t:'O cachorro rói o osso.', e:'🐕🦴'},
    {t:'O sapo pula na lagoa.', e:'🐸💦'}, {t:'O macaco come banana.', e:'🐒🍌'}]},
  {id:'fr2', tipo:'frases', titulo:'Mais frases', nome:'Frases do dia a dia', cor:'#1c7ed6', frases:[
    {t:'O menino joga bola.', e:'👦⚽'}, {t:'A menina solta pipa.', e:'👧🪁'}, {t:'A vovó toma café.', e:'👵☕'},
    {t:'A chuva molha a casa.', e:'🌧️🏠'}, {t:'A vovó vai à igreja.', e:'👵⛪'}, {t:'O ônibus para no ponto.', e:'🚌🚏'},
    {t:'O médico dá o remédio.', e:'🩺💊'}, {t:'O vovô lê o jornal.', e:'👴📰'}]},
  {id:'sn', tipo:'simnao', titulo:'Sim ou não', nome:'É verdade?', cor:'#2b8a3e', frases:[
    {t:'O sol é amarelo.', r:true}, {t:'A vaca voa.', r:false}, {t:'O peixe nada.', r:true}, {t:'O gato late.', r:false},
    {t:'O leite é branco.', r:true}, {t:'O fogo é gelado.', r:false}, {t:'A galinha bota ovo.', r:true}, {t:'O cachorro fala.', r:false},
    {t:'A banana é uma fruta.', r:true}, {t:'A pedra é mole.', r:false}, {t:'A água molha.', r:true}, {t:'A noite tem sol.', r:false},
    {t:'O carro tem rodas.', r:true}, {t:'O bebê dirige o carro.', r:false}, {t:'A abelha faz mel.', r:true}, {t:'O peixe anda de ônibus.', r:false}]},
  {id:'av', tipo:'avisos', titulo:'Avisos', nome:'Placas e avisos', cor:'#ae3ec9', av:[
    {t:'SAÍDA', f:'saída', ex:'É por onde a gente sai.'}, {t:'ENTRADA', f:'entrada', ex:'É por onde a gente entra.'},
    {t:'PERIGO', f:'perigo', ex:'Cuidado! Pode machucar.', e:'⚠️'}, {t:'BANHEIRO', f:'banheiro', ex:'É o lugar do banheiro.', e:'🚻'},
    {t:'FARMÁCIA', f:'farmácia', ex:'É onde se compra remédio.', e:'💊'}, {t:'PARE', f:'pare', ex:'Quer dizer: pare e espere.', e:'🛑'},
    {t:'ABERTO', f:'aberto', ex:'A loja está aberta. Pode entrar.', e:'🔓'}, {t:'FECHADO', f:'fechado', ex:'A loja está fechada. Não pode entrar.', e:'🔒'},
    {t:'ÔNIBUS', f:'ônibus', ex:'É onde passa o ônibus.', e:'🚌'}, {t:'PROIBIDO FUMAR', f:'proibido fumar', ex:'Aqui não pode fumar.', e:'🚭'}]}
];

const VOGAIS = [
  {l:'A', p:['ABELHA','AVIÃO']}, {l:'E', p:['ELEFANTE','ESTRELA']}, {l:'I', p:['IGREJA','ILHA']}, {l:'O', p:['OVO','OLHO']}, {l:'U', p:['UVA','URSO']}
];

const FONTES = [
  {t:'National Reading Panel (NICHD, 2000): ensino com consciência dos sons, sons das letras, leitura em voz alta, vocabulário e compreensão.', u:'https://www.nichd.nih.gov/research/supported/nrp'},
  {t:'Sousa e Barroso (2025), Alfabetizar para transformar: vivências na EJAI. Método de Paulo Freire: palavras do dia a dia do adulto, sílabas simples primeiro, aprender entendendo.', u:'https://educapes.capes.gov.br/bitstream/capes/1131316/2/Alfabetizar%20para%20Transformar.pdf'}
];
