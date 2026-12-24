/* NovaPop Tales — tap-to-pop fruit-gem groups engine.
   Instantly obvious: tap a group of 2+ same-colour gems, they pop,
   gems above fall, new gems drop in. Reach the target score before
   your moves run out. Deterministic seeded boards; the pure move
   logic below (groups, gravity, refill, specials, exclusive modes)
   is shared by the browser board and src/verify_levels.js, which
   replays a greedy solver through the exact rules for all 1000
   levels. Innovation every 30 levels (12 specials). ULTIMATE
   EXCLUSIVES (501-1000): exactly 250 core + 250 exclusive chunks of
   5-10, 8 modes with real rule changes, named+explained in 5
   languages. Worlds 18-34 reuse the 17 artworks/music under
   distinct hues (honest reuse). Clean play screen: board is hero. */
(function () {
"use strict";
var WORLDS=[
 ["Strawberry Meadow","مرج الفراولة","Prairie des fraises","Pradera de fresas","Prado dos morangos"],
 ["Blueberry Lagoon","بحيرة التوت الأزرق","Lagune des myrtilles","Laguna de arándanos","Lagoa dos mirtilos"],
 ["Kiwi Jungle Falls","شلال غابة الكيوي","Chute de la jungle kiwi","Cascada selva kiwi","Cascata da selva kiwi"],
 ["Orange Citrus Grove","بستان البرتقال","Bosquet d'oranges","Huerto de naranjas","Bosque de laranjas"],
 ["Grape Vineyard Hills","تلال كروم العنب","Collines des vignes","Colinas del viñedo","Colinas da vinha"],
 ["Lemon Candy Beach","شاطئ حلوى الليمون","Plage bonbon citron","Playa caramelo limón","Praia rebuçado limão"],
 ["Rainbow Lollipop Valley","وادي مصاصات قوس قزح","Vallée des sucettes","Valle de piruletas","Vale dos chupa-chupas"],
 ["Mint Chocolate Mountain","جبل الشوكولاتة والنعناع","Montagne menthe chocolat","Montaña menta chocolate","Montanha menta chocolate"],
 ["Cherry Blossom Candy River","نهر حلوى الكرز","Rivière bonbon cerisier","Río caramelo cerezo","Rio rebuçado cerejeira"],
 ["Watermelon Oasis","واحة البطيخ","Oasis de pastèque","Oasis de sandía","Oásis de melancia"],
 ["Pineapple Island","جزيرة الأناناس","Île des ananas","Isla de la piña","Ilha do ananás"],
 ["Blackberry Moon Forest","غابة التوت الأسود المقمرة","Forêt de mûres au clair de lune","Bosque de moras lunar","Floresta de amoras lunar"],
 ["Peach Blossom Castle","قلعة زهر الخوخ","Château des pêchers","Castillo de melocotoneros","Castelo dos pessegueiros"],
 ["Raspberry Crystal Cave","كهف بلور التوت","Grotte cristal framboise","Cueva cristal frambuesa","Gruta cristal framboesa"],
 ["Lime Soda Springs","ينابيع الليمون الفوارة","Sources soda citron vert","Manantiales lima soda","Nascentes lima soda"],
 ["Mango Golden Savanna","سافانا المانجو الذهبية","Savane dorée mangue","Sabana dorada mango","Savana dourada manga"],
 ["Grand Candy Palace","قصر الحلوى الكبير","Grand palais bonbon","Gran palacio caramelo","Grande palácio rebuçado"],
 ["Golden Strawberry Dunes","كثبان الفراولة الذهبية","Dunes fraise dorées","Dunas fresa doradas","Dunas morango douradas"],
 ["Sapphire Berry Reef","شعاب التوت الياقوتي","Récif baies saphir","Arrecife bayas zafiro","Recife bagas safira"],
 ["Emerald Kiwi Canyon","وادي الكيوي الزمردي","Canyon kiwi émeraude","Cañón kiwi esmeralda","Canhão kiwi esmeralda"],
 ["Amber Orange Cliffs","منحدرات البرتقال الكهرمانية","Falaises orange ambre","Acantilados naranja ámbar","Falésias laranja âmbar"],
 ["Violet Grape Harbor","ميناء العنب البنفسجي","Port raisin violet","Puerto uva violeta","Porto uva violeta"],
 ["Citrine Lemon Summit","قمة الليمون الذهبية","Sommet citron citrine","Cima limón citrino","Cume limão citrino"],
 ["Prism Lollipop Falls","شلال المصاصات الموشورية","Chute sucettes prisme","Cascada piruletas prisma","Cascata chupa prismas"],
 ["Obsidian Mint Fortress","قلعة النعناع السوداء","Forteresse menthe obsidienne","Fortaleza menta obsidiana","Fortaleza menta obsidiana"],
 ["Rose Cherry Highlands","مرتفعات الكرز الوردية","Hauts cerisiers roses","Altiplanos cerezo rosa","Terras altas cerejeira"],
 ["Scarlet Melon Mirage","سراب البطيخ القرمزي","Mirage melon écarlate","Espejismo melón escarlata","Miragem melancia escarlate"],
 ["Turquoise Pineapple Bay","خليج الأناناس الفيروزي","Baie ananas turquoise","Bahía piña turquesa","Baía ananás turquesa"],
 ["Midnight Blackberry Temple","معبد التوت الليلي","Temple mûre de minuit","Templo mora medianoche","Templo amora meia-noite"],
 ["Ivory Peach Palace","قصر الخوخ العاجي","Palais pêche ivoire","Palacio melocotón marfil","Palácio pêssego marfim"],
 ["Crimson Raspberry Vault","قبو التوت القرمزي","Voûte framboise cramoisie","Bóveda frambuesa carmesí","Abóbada framboesa carmesim"],
 ["Jade Lime Terraces","مدرجات الليمون اليشمية","Terrasses citron vert jade","Terrazas lima jade","Terraços lima jade"],
 ["Solar Mango Kingdom","مملكة المانجو الشمسية","Royaume mangue solaire","Reino mango solar","Reino manga solar"],
 ["Grand Pop Hall","قاعة الفرقعة الكبرى","Grande salle Pop","Gran sala Pop","Grande sala Pop"]
].map(function(n,i){
  var art=i<17?i:((i-17)*5+3)%17;
  var hues=[38,-45,72,-80,120,-130,55,-65,95,-105,150,-155,28,-38,85,-95,140];
  return {bg:"world"+(art+1)+".webp",btn:"btn-world"+(art+1)+".webp",
    hue:i<17?0:hues[i-17],music:art+1,art:art+1,
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var CHUNK_SIZES=[5,6,7,8,9,7,6,5,8,9,10,6,7,5,8,9,10,7,6,5,8,9,10,6,7,5,8,9,10,7,6,7,5,10];
var MODE_ROTATION=["vault","storm","deepfreeze","fog","budget","rotate","harvest","temple"];
function modeForLevel(level){
  if(level<=500)return "core";
  var lv=501;
  for(var i=0;i<CHUNK_SIZES.length;i++){
    if(level<lv+CHUNK_SIZES[i])return "core";
    lv+=CHUNK_SIZES[i];
    if(level<lv+CHUNK_SIZES[i])return MODE_ROTATION[i%MODE_ROTATION.length];
    lv+=CHUNK_SIZES[i];
  }
  return "core";
}
var SPECIALS=["bigburst","rainbow","bomb","stars","frozen","locked",
  "combo","golden","shuffle","swift","chain","gravity"];
function specialsForLevel(level){
  if(level<=30)return [];
  var block=Math.floor((level-1)/30);
  if(block<=12)return [SPECIALS[block-1]];
  var a=SPECIALS[(block-13)%12],b=SPECIALS[(block-7)%12];
  return a===b?[a]:[a,b];
}
/* Difficulty overhaul (Rachid 2026-12-18: too easy, too much help;
   hints/guidance only in the first 10 levels, then stop-and-think,
   a month or more of play). Colours arrive much earlier (the 6 gem
   pictures cap colours at 6), neighbour-colour bias is lower so
   groups are smaller, frozen/locked blockers start at 41/121 and
   thicken, targets sit at 88-97% of greedy-solver pace and the move
   budget is solver par +1..3 (was desired+4, ~7 spare). From 301 a
   big-pop requirement (groups of 5+) must also be met. Every level
   is still solver-provable with at least 1 spare move. */
function gridForLevel(level){
  if(level===1)return {cols:5,rows:6,colors:3};
  if(level<=10)return {cols:6,rows:7,colors:4};
  if(level<=30)return {cols:6,rows:8,colors:5};
  if(level<=60)return {cols:7,rows:8,colors:5};
  if(level<=120)return {cols:7,rows:8,colors:6};
  if(level<=180)return {cols:7,rows:9,colors:6};
  if(level<=300)return {cols:8,rows:9,colors:6};
  return {cols:8,rows:10,colors:6};
}
function bigReqForLevel(level){
  if(level>=751)return 3;
  if(level>=301)return 2;
  return 0;
}
var MODE_I18N={
 core:{en:["Classic Pop","Tap a group of 2 or more same-colour gems — they pop! Gems above fall down. Reach the target score before your moves run out."],
  ar:["الفرقعة الكلاسيكية","المس مجموعة من جوهرتين أو أكثر من اللون نفسه — تنفجر! الجواهر فوقها تسقط. صل إلى النقاط المطلوبة قبل انتهاء الحركات."],
  fr:["Pop classique","Touche un groupe de 2 gemmes ou plus de la même couleur — elles éclatent ! Celles du dessus tombent. Atteins le score cible avant la fin des coups."],
  es:["Pop clásico","Toca un grupo de 2 o más gemas del mismo color: ¡explotan! Las de arriba caen. Alcanza la puntuación objetivo antes de quedarte sin movimientos."],
  pt:["Pop clássico","Toca num grupo de 2 ou mais gemas da mesma cor — elas rebentam! As de cima caem. Alcança a pontuação alvo antes de acabarem as jogadas."]},
 vault:{en:["Chained Vault","Exclusive: many gems are chained. A chain breaks only when a group of 5 or more pops right next to it."],
  ar:["القبو المسلّل","حصري: جواهر كثيرة مسلّلة. تنكسر السلسلة فقط عندما تنفجر مجموعة من 5 أو أكثر بجانبها مباشرة."],
  fr:["Voûte enchaînée","Exclusif : beaucoup de gemmes sont enchaînées. Une chaîne casse seulement quand un groupe de 5 ou plus éclate juste à côté."],
  es:["Bóveda encadenada","Exclusivo: muchas gemas están encadenadas. Una cadena se rompe solo cuando un grupo de 5 o más explota justo al lado."],
  pt:["Abóbada acorrentada","Exclusivo: muitas gemas estão acorrentadas. Uma corrente parte só quando um grupo de 5 ou mais rebenta mesmo ao lado."]},
 storm:{en:["Shuffle Storm","Exclusive: after every 3 moves, the storm shuffles all the gems!"],
  ar:["عاصفة الخلط","حصري: بعد كل 3 حركات، تخلط العاصفة كل الجواهر!"],
  fr:["Tempête de mélange","Exclusif : après 3 coups, la tempête mélange toutes les gemmes !"],
  es:["Tormenta mezcladora","Exclusivo: tras 3 movimientos, la tormenta mezcla todas las gemas."],
  pt:["Tempestade de baralhar","Exclusivo: após 3 jogadas, a tempestade baralha todas as gemas!"]},
 deepfreeze:{en:["Deep Freeze","Exclusive: many gems are frozen solid. Pop a group next to a frozen gem to thaw it."],
  ar:["التجمد العميق","حصري: جواهر كثيرة متجمدة تماما. فرقع مجموعة بجانب جوهرة متجمدة لإذابتها."],
  fr:["Gel profond","Exclusif : beaucoup de gemmes sont gelées. Fais éclater un groupe à côté d'une gemme gelée pour la dégeler."],
  es:["Congelación profunda","Exclusivo: muchas gemas están congeladas. Explota un grupo junto a una gema congelada para descongelarla."],
  pt:["Congelamento profundo","Exclusivo: muitas gemas estão congeladas. Rebenta um grupo ao lado de uma gema congelada para a descongelar."]},
 fog:{en:["Foggy Orchard","Exclusive: fog covers the orchard and hints sleep. Trust your eyes!"],
  ar:["البستان الضبابي","حصري: الضباب يغطي البستان والتلميحات نائمة. ثق بعينيك!"],
  fr:["Verger brumeux","Exclusif : le brouillard couvre le verger et les indices dorment. Fais confiance à tes yeux !"],
  es:["Huerto con niebla","Exclusivo: la niebla cubre el huerto y las pistas duermen. ¡Confía en tus ojos!"],
  pt:["Pomar de nevoeiro","Exclusivo: o nevoeiro cobre o pomar e as dicas dormem. Confia nos teus olhos!"]},
 budget:{en:["Move Budget","Exclusive: reach the target with very few moves. Every tap must count!"],
  ar:["ميزانية الحركات","حصري: صل إلى الهدف بحركات قليلة جدا. كل لمسة مهمة!"],
  fr:["Budget de coups","Exclusif : atteins la cible avec très peu de coups. Chaque touche compte !"],
  es:["Presupuesto de movimientos","Exclusivo: alcanza el objetivo con muy pocos movimientos. ¡Cada toque cuenta!"],
  pt:["Orçamento de jogadas","Exclusivo: alcança o alvo com muito poucas jogadas. Cada toque conta!"]},
 rotate:{en:["Turning Board","Exclusive: after every move, the whole board turns a quarter turn!"],
  ar:["اللوحة الدوّارة","حصري: بعد كل حركة، تدور اللوحة كلها ربع دورة!"],
  fr:["Plateau rotatif","Exclusif : après chaque coup, tout le plateau pivote d'un quart de tour !"],
  es:["Tablero giratorio","Exclusivo: tras cada movimiento, todo el tablero gira un cuarto de vuelta."],
  pt:["Tabuleiro rotativo","Exclusivo: após cada jogada, todo o tabuleiro roda um quarto de volta!"]},
 harvest:{en:["Golden Harvest","Exclusive: reach the target AND pop every golden gem on the board."],
  ar:["الحصاد الذهبي","حصري: صل إلى الهدف وفرقع كل الجواهر الذهبية في اللوحة."],
  fr:["Récolte dorée","Exclusif : atteins la cible ET fais éclater toutes les gemmes dorées du plateau."],
  es:["Cosecha dorada","Exclusivo: alcanza el objetivo Y explota todas las gemas doradas del tablero."],
  pt:["Colheita dourada","Exclusivo: alcança o alvo E rebenta todas as gemas douradas do tabuleiro."]},
 temple:{en:["Silent Temple","Exclusive: no hints and no shuffles in this temple. Your eyes alone, and a higher target!"],
  ar:["المعبد الصامت","حصري: لا تلميحات ولا خلط في هذا المعبد. عيناك فقط، وهدف أعلى!"],
  fr:["Temple silencieux","Exclusif : pas d'indices ni de mélanges dans ce temple. Tes yeux seuls, et une cible plus haute !"],
  es:["Templo silencioso","Exclusivo: sin pistas ni mezclas en este templo. Solo tus ojos, y un objetivo más alto."],
  pt:["Templo silencioso","Exclusivo: sem dicas nem baralhos neste templo. Só os teus olhos, e um alvo mais alto!"]}
};
var SPECIAL_I18N={
 bigburst:{en:["Big Burst","New: groups of 6 or more pay double points!"],
  ar:["الانفجار الكبير","جديد: المجموعات من 6 أو أكثر تمنح نقاطا مضاعفة!"],
  fr:["Grosse explosion","Nouveau : les groupes de 6 ou plus donnent le double de points !"],
  es:["Gran explosión","Nuevo: los grupos de 6 o más dan puntos dobles."],
  pt:["Grande explosão","Novo: grupos de 6 ou mais dão pontos a dobrar!"]},
 rainbow:{en:["Rainbow Gem","New: tap the rainbow gem to pop every gem of the most common colour!"],
  ar:["جوهرة قوس قزح","جديد: المس جوهرة قوس قزح لتفجير كل جواهر اللون الأكثر انتشارا!"],
  fr:["Gemme arc-en-ciel","Nouveau : touche la gemme arc-en-ciel pour faire éclater toutes les gemmes de la couleur la plus fréquente !"],
  es:["Gema arcoíris","Nuevo: toca la gema arcoíris para explotar todas las gemas del color más común."],
  pt:["Gema arco-íris","Novo: toca na gema arco-íris para rebentar todas as gemas da cor mais comum!"]},
 bomb:{en:["Bomb Gem","New: tap a bomb to blow up everything around it!"],
  ar:["جوهرة القنبلة","جديد: المس قنبلة لتفجير كل ما حولها!"],
  fr:["Gemme bombe","Nouveau : touche une bombe pour tout faire exploser autour !"],
  es:["Gema bomba","Nuevo: toca una bomba para explotar todo lo que la rodea."],
  pt:["Gema bomba","Novo: toca numa bomba para explodir tudo à volta!"]},
 stars:{en:["Star Gems","New: pop a group next to a star gem to collect it for bonus points and coins."],
  ar:["جواهر النجوم","جديد: فرقع مجموعة بجانب جوهرة نجمة لجمعها مقابل نقاط وعملات إضافية."],
  fr:["Gemmes étoile","Nouveau : fais éclater un groupe à côté d'une étoile pour la collecter, points et pièces bonus."],
  es:["Gemas estrella","Nuevo: explota un grupo junto a una estrella para recogerla por puntos y monedas extra."],
  pt:["Gemas estrela","Novo: rebenta um grupo ao lado de uma estrela para a recolher por pontos e moedas bónus."]},
 frozen:{en:["Frozen Gems","New: icy gems are frozen. Pop a group next to one to thaw it."],
  ar:["الجواهر المتجمدة","جديد: الجواهر الجليدية متجمدة. فرقع مجموعة بجانبها لإذابتها."],
  fr:["Gemmes gelées","Nouveau : les gemmes glacées sont gelées. Fais éclater un groupe à côté pour les dégeler."],
  es:["Gemas congeladas","Nuevo: las gemas heladas están congeladas. Explota un grupo junto a una para descongelarla."],
  pt:["Gemas congeladas","Novo: as gemas geladas estão congeladas. Rebenta um grupo ao lado para as descongelar."]},
 locked:{en:["Chained Gems","New: chained gems cannot pop. Break the chain with a group of 5 or more popping next to it."],
  ar:["الجواهر المسلّلة","جديد: الجواهر المسلّلة لا تنفجر. اكسر السلسلة بمجموعة من 5 أو أكثر تنفجر بجانبها."],
  fr:["Gemmes enchaînées","Nouveau : les gemmes enchaînées ne peuvent pas éclater. Casse la chaîne avec un groupe de 5 ou plus à côté."],
  es:["Gemas encadenadas","Nuevo: las gemas encadenadas no pueden explotar. Rompe la cadena con un grupo de 5 o más al lado."],
  pt:["Gemas acorrentadas","Novo: as gemas acorrentadas não rebentam. Parte a corrente com um grupo de 5 ou mais ao lado."]},
 combo:{en:["Combo Chain","New: pop big groups one after another to build a points combo."],
  ar:["سلسلة الكومبو","جديد: فرقع مجموعات كبيرة تباعا لبناء كومبو نقاط."],
  fr:["Chaîne combo","Nouveau : enchaîne les gros groupes pour un combo de points."],
  es:["Cadena combo","Nuevo: encadena grupos grandes para un combo de puntos."],
  pt:["Cadeia combo","Novo: encadeia grupos grandes para um combo de pontos."]},
 golden:{en:["Golden Gems","New: golden gems pay triple points when they pop."],
  ar:["الجواهر الذهبية","جديد: الجواهر الذهبية تمنح نقاطا ثلاثية عند انفجارها."],
  fr:["Gemmes dorées","Nouveau : les gemmes dorées donnent le triple de points."],
  es:["Gemas doradas","Nuevo: las gemas doradas dan el triple de puntos."],
  pt:["Gemas douradas","Novo: as gemas douradas dão o triplo de pontos."]},
 shuffle:{en:["Shuffle Breeze","New: after every 5 moves, the gems shuffle places."],
  ar:["نسيم الخلط","جديد: بعد كل 5 حركات، الجواهر تبدّل أماكنها."],
  fr:["Brise de mélange","Nouveau : après 5 coups, les gemmes changent de place."],
  es:["Brisa mezcladora","Nuevo: tras 5 movimientos, las gemas cambian de sitio."],
  pt:["Brisa de baralhar","Novo: após 5 jogadas, as gemas trocam de sítio."]},
 swift:{en:["Swift Pop","New: reach the target fast for bonus coins."],
  ar:["الفرقعة السريعة","جديد: صل إلى الهدف بسرعة لعملات إضافية."],
  fr:["Pop rapide","Nouveau : atteins la cible vite pour des pièces bonus."],
  es:["Pop rápido","Nuevo: alcanza el objetivo rápido para monedas extra."],
  pt:["Pop rápido","Novo: alcança o alvo depressa para moedas bónus."]},
 chain:{en:["Chain Pop","New: popping a group of 5 or more also pops another group for free!"],
  ar:["الفرقعة المتسلسلة","جديد: تفجير مجموعة من 5 أو أكثر يفرقع مجموعة أخرى مجانا!"],
  fr:["Pop en chaîne","Nouveau : un groupe de 5 ou plus fait aussi éclater un autre groupe gratuitement !"],
  es:["Pop en cadena","Nuevo: un grupo de 5 o más también explota otro grupo gratis."],
  pt:["Pop em cadeia","Novo: um grupo de 5 ou mais também rebenta outro grupo grátis!"]},
 gravity:{en:["Gravity Flip","New: gravity flips after every move — gems fall down, then up, then down!"],
  ar:["قلب الجاذبية","جديد: الجاذبية تنقلب بعد كل حركة — الجواهر تسقط للأسفل ثم للأعلى ثم للأسفل!"],
  fr:["Gravité inversée","Nouveau : la gravité s'inverse après chaque coup — les gemmes tombent en bas, puis en haut !"],
  es:["Gravedad invertida","Nuevo: la gravedad se invierte tras cada movimiento: las gemas caen abajo, luego arriba."],
  pt:["Gravidade invertida","Novo: a gravidade inverte após cada jogada — as gemas caem para baixo, depois para cima!"]}
};
var EXTRA_I18N={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 score:{en:"Score",ar:"النقاط",fr:"Score",es:"Puntos",pt:"Pontos"},
 target:{en:"Target",ar:"الهدف",fr:"Cible",es:"Objetivo",pt:"Alvo"},
 movesLeft:{en:"Moves",ar:"الحركات",fr:"Coups",es:"Turnos",pt:"Jogadas"},
 time:{en:"Time",ar:"الوقت",fr:"Temps",es:"Tiempo",pt:"Tempo"},
 gem:{en:"Gem",ar:"جوهرة",fr:"Gemme",es:"Gema",pt:"Gema"},
 shuffle:{en:"Shuffle",ar:"خلط",fr:"Mélanger",es:"Mezclar",pt:"Baralhar"},
 coach1:{en:"Tap the glowing group — same colour pops together!",
  ar:"المس المجموعة المتوهجة — اللون نفسه ينفجر معا!",
  fr:"Touche le groupe brillant — même couleur, ça éclate !",
  es:"Toca el grupo brillante: ¡el mismo color explota junto!",
  pt:"Toca no grupo brilhante — a mesma cor rebenta junta!"},
 coachWrong:{en:"Tap the glowing group!",ar:"المس المجموعة المتوهجة!",
  fr:"Touche le groupe brillant !",es:"¡Toca el grupo brillante!",
  pt:"Toca no grupo brilhante!"},
 guide2:{en:"Tap any group of 2 or more same-colour gems. Bigger groups score much more!",
  ar:"المس أي مجموعة من جوهرتين أو أكثر من اللون نفسه. المجموعات الأكبر تمنح نقاطا أكثر بكثير!",
  fr:"Touche un groupe de 2 gemmes ou plus de la même couleur. Les grands groupes rapportent beaucoup plus !",
  es:"Toca un grupo de 2 o más gemas del mismo color. ¡Los grupos grandes dan muchos más puntos!",
  pt:"Toca num grupo de 2 ou mais gemas da mesma cor. Grupos maiores dão muitos mais pontos!"},
 singleMsg:{en:"That gem is alone — tap a group of 2 or more!",
  ar:"تلك الجوهرة وحدها — المس مجموعة من جوهرتين أو أكثر!",
  fr:"Cette gemme est seule — touche un groupe de 2 ou plus !",
  es:"Esa gema está sola: toca un grupo de 2 o más.",
  pt:"Essa gema está sozinha — toca num grupo de 2 ou mais!"},
 frozenMsg:{en:"Frozen — pop a group next to it to thaw it.",
  ar:"متجمدة — فرقع مجموعة بجانبها لإذابتها.",
  fr:"Gelée — fais éclater un groupe à côté pour la dégeler.",
  es:"Congelada: explota un grupo junto a ella para descongelarla.",
  pt:"Congelada — rebenta um grupo ao lado para a descongelar."},
 lockedMsg:{en:"Chained — break it with a group of 5 or more next to it.",
  ar:"مسلّلة — اكسرها بمجموعة من 5 أو أكثر بجانبها.",
  fr:"Enchaînée — casse-la avec un groupe de 5 ou plus à côté.",
  es:"Encadenada: rómpela con un grupo de 5 o más al lado.",
  pt:"Acorrentada — parte-a com um grupo de 5 ou mais ao lado."},
 starMsg:{en:"Star collected!",ar:"جُمعت النجمة!",fr:"Étoile collectée !",
  es:"¡Estrella recogida!",pt:"Estrela recolhida!"},
 starTapMsg:{en:"Pop a group next to the star to collect it.",
  ar:"فرقع مجموعة بجانب النجمة لجمعها.",
  fr:"Fais éclater un groupe à côté de l'étoile pour la collecter.",
  es:"Explota un grupo junto a la estrella para recogerla.",
  pt:"Rebenta um grupo ao lado da estrela para a recolher."},
 goldenMsg:{en:"Golden gem!",ar:"جوهرة ذهبية!",fr:"Gemme dorée !",
  es:"¡Gema dorada!",pt:"Gema dourada!"},
 comboMsg:{en:"Combo x{n}!",ar:"كومبو ×{n}!",fr:"Combo x{n} !",
  es:"¡Combo x{n}!",pt:"Combo x{n}!"},
 shuffleMsg:{en:"The gems shuffled!",ar:"اختلطت الجواهر!",
  fr:"Les gemmes ont été mélangées !",es:"¡Las gemas se mezclaron!",
  pt:"As gemas foram baralhadas!"},
 thawMsg:{en:"A frozen gem thawed!",ar:"ذابت جوهرة متجمدة!",
  fr:"Une gemme gelée a dégelé !",es:"¡Una gema congelada se descongeló!",
  pt:"Uma gema congelada descongelou!"},
 unlockMsg:{en:"A chain broke!",ar:"انكسرت سلسلة!",fr:"Une chaîne a cassé !",
  es:"¡Una cadena se rompió!",pt:"Uma corrente partiu!"},
 chainMsg:{en:"Chain pop!",ar:"فرقعة متسلسلة!",fr:"Pop en chaîne !",
  es:"¡Pop en cadena!",pt:"Pop em cadeia!"},
 noMoves:{en:"Out of moves! The target was not reached yet.",
  ar:"انتهت الحركات! لم تصل إلى الهدف بعد.",
  fr:"Plus de coups ! La cible n'est pas encore atteinte.",
  es:"¡Sin movimientos! Aún no alcanzaste el objetivo.",
  pt:"Sem jogadas! O alvo ainda não foi alcançado."},
 goldenLeft:{en:"Golden gems left: {n}",ar:"الجواهر الذهبية المتبقية: {n}",
  fr:"Gemmes dorées restantes : {n}",es:"Gemas doradas restantes: {n}",
  pt:"Gemas douradas restantes: {n}"},
 tryAgain:{en:"Try again",ar:"حاول مجددا",fr:"Réessayer",
  es:"Intentar de nuevo",pt:"Tentar outra vez"},
 hintForbidden:{en:"No hints here.",ar:"لا تلميحات هنا.",
  fr:"Pas d'indices ici.",es:"Sin pistas aquí.",pt:"Sem dicas aqui."},
 hintNone:{en:"No group to hint right now.",ar:"لا مجموعة للتلميح الآن.",
  fr:"Aucun groupe à montrer.",es:"Ningún grupo que mostrar.",
  pt:"Nenhum grupo para mostrar."},
 shuffleForbidden:{en:"No shuffles here.",ar:"لا خلط هنا.",
  fr:"Pas de mélange ici.",es:"Sin mezclas aquí.",pt:"Sem baralhos aqui."},
 noShuffle:{en:"No shuffles left.",ar:"لا خلط متبقٍّ.",
  fr:"Plus de mélanges.",es:"Sin mezclas restantes.",
  pt:"Sem baralhos restantes."},
 comboReq:{en:"Also pop {n} big groups of 5 or more gems (◆). Small pops alone will not win!",
  ar:"فرقع أيضا {n} مجموعات كبيرة من 5 جواهر أو أكثر (◆). الفرقعات الصغيرة وحدها لا تكفي للفوز!",
  fr:"Fais aussi éclater {n} grands groupes de 5 gemmes ou plus (◆). Les petits pops seuls ne suffisent pas !",
  es:"Explota también {n} grupos grandes de 5 o más gemas (◆). ¡Los pops pequeños solos no bastan!",
  pt:"Rebenta também {n} grupos grandes de 5 ou mais gemas (◆). Pops pequenos sozinhos não chegam!"},
 bigLeft:{en:"Big groups still needed: {n}",ar:"المجموعات الكبيرة المتبقية: {n}",
  fr:"Grands groupes restants : {n}",es:"Grupos grandes restantes: {n}",
  pt:"Grupos grandes restantes: {n}"},
 hintAfter10:{en:"Hints only help in the first 10 levels. Trust your eyes!",
  ar:"التلميحات تساعد فقط في المستويات العشرة الأولى. ثق بعينيك!",
  fr:"Les indices n'aident que dans les 10 premiers niveaux. Fais confiance à tes yeux !",
  es:"Las pistas solo ayudan en los 10 primeros niveles. ¡Confía en tus ojos!",
  pt:"As dicas só ajudam nos 10 primeiros níveis. Confia nos teus olhos!"},
 undoAfter10:{en:"Undo only helps in the first 10 levels.",
  ar:"التراجع يساعد فقط في المستويات العشرة الأولى.",
  fr:"L'annulation n'aide que dans les 10 premiers niveaux.",
  es:"Deshacer solo ayuda en los 10 primeros niveles.",
  pt:"Anular só ajuda nos 10 primeiros níveis."},
 notEnough:{en:"Not enough — win levels or claim your daily gift.",
  ar:"لا يكفي — افُز بالمستويات أو استلم هديتك اليومية.",
  fr:"Pas assez — gagne des niveaux ou réclame ton cadeau du jour.",
  es:"No basta — gana niveles o reclama tu regalo diario.",
  pt:"Não chega — vence níveis ou reclama o presente diário."}
};
/* ---- pure game logic (shared browser + verifier) ----
   cell: {c:colour 0..5, sp:0 none 1 rainbow 2 bomb 3 star,
          fz:frozen, lk:locked, gd:golden} */
function cloneGrid(g){return g.map(function(x){return x?{c:x.c,sp:x.sp,fz:x.fz,lk:x.lk,gd:x.gd}:null;});}
function neighbours(i,cols,rows){
  var x=i%cols,y=(i/cols)|0,out=[];
  if(x>0)out.push(i-1);if(x<cols-1)out.push(i+1);
  if(y>0)out.push(i-cols);if(y<rows-1)out.push(i+cols);
  return out;
}
function groupAt(grid,cols,rows,i){
  var cell=grid[i];
  if(!cell||cell.sp||cell.fz||cell.lk)return [];
  var seen={},stack=[i],out=[];
  seen[i]=1;
  while(stack.length){
    var cur=stack.pop();out.push(cur);
    var ns=neighbours(cur,cols,rows);
    for(var k=0;k<ns.length;k++){
      var n=ns[k],nc=grid[n];
      if(!seen[n]&&nc&&!nc.sp&&!nc.fz&&!nc.lk&&nc.c===cell.c){
        seen[n]=1;stack.push(n);
      }
    }
  }
  return out;
}
function allGroups(grid,cols,rows){
  var seen={},groups=[];
  for(var i=0;i<grid.length;i++){
    if(seen[i])continue;
    var g=groupAt(grid,cols,rows,i);
    if(g.length){g.forEach(function(x){seen[x]=1;});if(g.length>=2)groups.push(g);}
    else seen[i]=1;
  }
  return groups;
}
function nextRand(st){
  st.rngState=(st.rngState+0x6D2B79F5)|0;
  var t=Math.imul(st.rngState^st.rngState>>>15,1|st.rngState);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296;
}
function refillCell(st,board){
  var r=nextRand(st);
  if(board.specials.indexOf("rainbow")>=0&&r<0.012)
    return {c:-1,sp:1,fz:false,lk:false,gd:false};
  if(board.specials.indexOf("bomb")>=0&&r>=0.012&&r<0.024)
    return {c:-1,sp:2,fz:false,lk:false,gd:false};
  /* bias toward neighbour colour so groups keep forming */
  return {c:Math.floor(nextRand(st)*board.colors),sp:0,fz:false,lk:false,
    gd:board.specials.indexOf("golden")>=0&&nextRand(st)<0.02};
}
function applyGravity(st,board){
  var cols=st.cols,rows=st.rows,down=st.gravityDown!==false;
  for(var x=0;x<cols;x++){
    var stack=[];
    for(var y=0;y<rows;y++){
      var cell=st.grid[y*cols+x];
      if(cell)stack.push(cell);
    }
    var missing=rows-stack.length;
    for(var y2=0;y2<rows;y2++){
      if(down)st.grid[y2*cols+x]=y2<missing?refillCell(st,board):stack[y2-missing];
      else st.grid[y2*cols+x]=y2<stack.length?stack[y2]:refillCell(st,board);
    }
  }
}
function shuffleGrid(st){
  var vals=st.grid.slice();
  for(var i=vals.length-1;i>0;i--){
    var j=Math.floor(nextRand(st)*(i+1)),tmp=vals[i];vals[i]=vals[j];vals[j]=tmp;
  }
  st.grid=vals;
}
function rotateGrid(st){
  var cols=st.cols,rows=st.rows,out=new Array(cols*rows);
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++)
    out[x*rows+(rows-1-y)]=st.grid[y*cols+x];
  st.grid=out;st.cols=rows;st.rows=cols;
}
/* Apply one tap. Returns event info or null if tap is not a move.
   st: {grid,cols,rows,score,movesUsed,goldenGot,starsGot,combo,
        rngState,gravityDown} */
function applyTap(st,board,i){
  var cell=st.grid[i];
  if(!cell)return null;
  var popped=[],kind="group";
  if(cell.sp===1){ /* rainbow: pop most common colour */
    var counts={},best=-1,bestN=0;
    st.grid.forEach(function(x){
      if(x&&!x.sp&&!x.fz&&!x.lk){counts[x.c]=(counts[x.c]||0)+1;
        if(counts[x.c]>bestN){bestN=counts[x.c];best=x.c;}}});
    if(best<0)return null;
    st.grid.forEach(function(x,ix){
      if(x&&!x.sp&&!x.fz&&!x.lk&&x.c===best)popped.push(ix);});
    popped.push(i);kind="rainbow";
  }else if(cell.sp===2){ /* bomb 3x3 */
    var cx=i%st.cols,cy=(i/st.cols)|0;
    for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
      var nx=cx+dx,ny=cy+dy;
      if(nx>=0&&nx<st.cols&&ny>=0&&ny<st.rows){
        var ix2=ny*st.cols+nx,c2=st.grid[ix2];
        if(c2&&!c2.fz&&!c2.lk)popped.push(ix2);
      }
    }
    kind="bomb";
  }else if(cell.sp===3||cell.fz||cell.lk){
    return null;
  }else{
    popped=groupAt(st.grid,st.cols,st.rows,i);
    if(popped.length<2)return null;
  }
  return finishPop(st,board,popped,kind,true);
}
function finishPop(st,board,popped,kind,countMove){
  var ev={kind:kind,popped:popped.slice(),points:0,golden:0,stars:0,
    thawed:0,unlocked:0,chain:false,shuffled:false,rotated:false};
  var n=popped.length;
  var pts=kind==="bomb"?n*15:5*n*n;
  var goldenHere=0;
  popped.forEach(function(ix){
    var c=st.grid[ix];
    if(c&&c.gd){goldenHere++;pts+=10*n;}
  });
  if(board.specials.indexOf("bigburst")>=0&&n>=6)pts*=2;
  if(board.specials.indexOf("combo")>=0){
    if(n>=4){st.combo=(st.combo||0)+1;if(st.combo>=2)pts+=st.combo*40;}
    else st.combo=0;
  }
  if(countMove&&(kind==="group"||kind==="chain")&&n>=5)
    st.bigPops=(st.bigPops||0)+1;
  ev.points=pts;ev.golden=goldenHere;
  st.score+=pts;st.goldenGot=(st.goldenGot||0)+goldenHere;
  if(countMove)st.movesUsed++;
  /* adjacency effects: stars collect, frozen thaw, chains break */
  var poppedSet={};popped.forEach(function(ix){poppedSet[ix]=1;});
  var starCells=[];
  popped.forEach(function(ix){
    neighbours(ix,st.cols,st.rows).forEach(function(nb){
      if(poppedSet[nb])return;
      var c=st.grid[nb];if(!c)return;
      if(c.sp===3&&starCells.indexOf(nb)<0)starCells.push(nb);
      if(c.fz){c.fz=false;ev.thawed++;}
      if(c.lk&&(n>=5||kind==="bomb")){c.lk=false;ev.unlocked++;}
    });
  });
  starCells.forEach(function(ix){
    st.grid[ix]=null;ev.stars++;st.starsGot=(st.starsGot||0)+1;st.score+=50;
  });
  popped.forEach(function(ix){st.grid[ix]=null;});
  applyGravity(st,board);
  /* chain pop: free extra group */
  if(countMove&&board.specials.indexOf("chain")>=0&&n>=5){
    var gs=allGroups(st.grid,st.cols,st.rows);
    if(gs.length){
      var g=gs[Math.floor(nextRand(st)*gs.length)];
      var sub=finishPop(st,board,g,"chain",false);
      ev.chain=true;ev.points+=sub.points;ev.golden+=sub.golden;
      ev.stars+=sub.stars;ev.thawed+=sub.thawed;ev.unlocked+=sub.unlocked;
    }
  }
  if(countMove){
    if(board.specials.indexOf("gravity")>=0)st.gravityDown=!st.gravityDown;
    var every=board.mode==="storm"?3:
      (board.specials.indexOf("shuffle")>=0?5:0);
    if(every&&st.movesUsed%every===0){shuffleGrid(st);ev.shuffled=true;}
    if(board.mode==="rotate"){rotateGrid(st);ev.rotated=true;}
  }
  /* dead board: no group and no special to tap -> shuffle free */
  if(!allGroups(st.grid,st.cols,st.rows).length&&
     !st.grid.some(function(c){return c&&(c.sp===1||c.sp===2);}))
    shuffleGrid(st);
  return ev;
}
function isWon(st,board){
  if(st.score<board.target)return false;
  if(board.mode==="harvest"&&st.goldenGot<board.goldenTotal)return false;
  if(board.bigReq&&(st.bigPops||0)<board.bigReq)return false;
  return true;
}
/* Greedy solver: always tap the move with best immediate value
   (points + golden priority in harvest + thaw/unlock value).
   Returns {moves:[indices],score,movesUsed,goldenGot} or null. */
function pickBest(st,board){
  var cands=[];
  allGroups(st.grid,st.cols,st.rows).forEach(function(g){
    cands.push({i:g[0],g:g});});
  st.grid.forEach(function(c,ix){
    if(c&&(c.sp===1||c.sp===2))cands.push({i:ix,g:[ix]});});
  if(!cands.length)return -1;
  var best=-1,bestVal=-1;
  cands.forEach(function(cand){
    var cell=st.grid[cand.i],val;
    if(cell.sp===1)val=900;
    else if(cell.sp===2)val=500;
    else{
      var n=cand.g.length;
      val=5*n*n;
      if(board.bigReq&&(st.bigPops||0)<board.bigReq&&n>=5)val+=1500;
      cand.g.forEach(function(ix){
        if(st.grid[ix].gd)val+=board.mode==="harvest"?4000:120;
        neighbours(ix,st.cols,st.rows).forEach(function(nb){
          var c=st.grid[nb];
          if(c&&c.fz)val+=60;
          if(c&&c.lk&&n>=5)val+=80;
          if(c&&c.sp===3)val+=70;
        });
      });
    }
    if(val>bestVal){bestVal=val;best=cand.i;}
  });
  return best;
}
function solve(board,maxMoves){
  var st={grid:cloneGrid(board.grid),cols:board.cols,rows:board.rows,
    score:0,movesUsed:0,goldenGot:0,starsGot:0,combo:0,bigPops:0,
    rngState:board.rngState,gravityDown:true};
  var moves=[];
  while(!isWon(st,board)&&st.movesUsed<maxMoves){
    var best=pickBest(st,board);
    if(best<0)return null;
    if(!applyTap(st,board,best))return null;
    moves.push(best);
  }
  if(!isWon(st,board))return null;
  return {moves:moves,score:st.score,movesUsed:st.movesUsed,
    goldenGot:st.goldenGot,starsGot:st.starsGot,bigPops:st.bigPops||0};
}
function buildBoard(level,attempt){
  var world=Math.floor((level-1)/30);
  var g=gridForLevel(level),cols=g.cols,rows=g.rows;
  var mode=modeForLevel(level),specials=specialsForLevel(level);
  var rand=rng(((level*2654435761)^0x85EBCA6B^(attempt*40503))>>>0);
  var bias=level===1?0.5:(level<=10?0.32:(level<=30?0.27:
    (level<=120?0.23:(level<=500?0.20:0.17))));
  var grid=[];
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
    var c;
    var r=rand();
    if(x>0&&r<bias)c=grid[y*cols+x-1].c;
    else if(y>0&&r<bias+0.12)c=grid[(y-1)*cols+x].c;
    else c=Math.floor(rand()*g.colors);
    grid.push({c:c,sp:0,fz:false,lk:false,gd:false});
  }
  var board={level:level,world:world,cols:cols,rows:rows,colors:g.colors,
    mode:mode,specials:specials,grid:grid,target:0,moves:0,par:0,
    bigReq:bigReqForLevel(level),
    parTime:0,goldenTotal:0,rngState:((level*1103515245+12345+attempt*97)>>>0)|0};
  var pickCells=function(k){
    var idx=grid.map(function(_,i){return i;});
    for(var i=idx.length-1;i>0;i--){
      var j=Math.floor(rand()*(i+1)),t=idx[i];idx[i]=idx[j];idx[j]=t;}
    return idx.slice(0,k);
  };
  var used={};
  var place=function(k,fn){
    pickCells(grid.length).forEach(function(ix){
      if(k<=0||used[ix])return;used[ix]=1;k--;fn(grid[ix]);});
  };
  if(specials.indexOf("rainbow")>=0)
    place(1,function(c){c.sp=1;c.c=-1;});
  if(specials.indexOf("bomb")>=0)
    place(level>300?2:1,function(c){c.sp=2;c.c=-1;});
  if(specials.indexOf("stars")>=0)
    place(3,function(c){c.sp=3;c.c=-1;});
  var frozenBase=level>=501?0.11:(level>=301?0.09:(level>=121?0.07:
    (level>=41?0.05:0)));
  var frozenN=mode==="deepfreeze"?Math.round(cols*rows*0.18):
    Math.round(cols*rows*(frozenBase+
      (specials.indexOf("frozen")>=0?0.04:0)));
  if(frozenN)place(frozenN,function(c){c.fz=true;});
  var lockedBase=level>=501?0.08:(level>=301?0.06:(level>=121?0.04:0));
  var lockedN=mode==="vault"?Math.round(cols*rows*0.16):
    Math.round(cols*rows*(lockedBase+
      (specials.indexOf("locked")>=0?0.04:0)));
  if(lockedN)place(lockedN,function(c){c.lk=true;});
  var goldenN=mode==="harvest"?5:
    (specials.indexOf("golden")>=0?Math.round(cols*rows*0.07):0);
  if(goldenN){place(goldenN,function(c){c.gd=true;});board.goldenTotal=goldenN;}
  return board;
}
function generate(level){
  if(level===1){
    var b1=buildBoard(1,0);
    var pat=[0,0,1,1,2, 0,1,1,2,2, 1,1,2,2,0,
             2,2,0,0,1, 2,0,0,1,1, 0,0,1,2,2];
    b1.grid=pat.map(function(c){return {c:c,sp:0,fz:false,lk:false,gd:false};});
    b1.target=420;b1.moves=7;b1.par=5;b1.parTime=70;
    return b1;
  }
  for(var attempt=0;attempt<60;attempt++){
    var board=buildBoard(level,attempt);
    /* probe run with a huge target to measure solver pace */
    var desired=level<=10?10:(level<=30?13:(level<=120?14:
      (level<=300?16:(level<=500?17:18))));
    var probe=board.mode==="harvest"?null:probeRun(board,desired);
    if(board.mode==="harvest"){
      board.target=1;
      var hs=solve(board,30);
      if(!hs)continue; /* retry seed until golden harvest is provable */
      board.par=hs.movesUsed;
      board.moves=hs.movesUsed+2;
      board.target=Math.max(200,Math.round(hs.score*0.85/10)*10);
      board.parTime=hs.movesUsed*9+30;
      var check=solve(board,board.moves);
      if(check&&check.movesUsed<=board.moves)return board;
      continue;
    }
    if(!probe||probe.score<300)continue;
    var frac=level===2?0.55:(level<=10?0.78:(level<=30?0.92:
      (level<=120?0.95:(level<=500?0.97:0.98))));
    if(board.mode==="budget")frac=0.99;
    if(board.mode==="temple")frac=0.985;
    board.target=Math.max(150,Math.round(probe.score*frac/10)*10);
    /* exact par: solver moves to reach this target */
    var exact=solve(board,40);
    if(!exact||exact.movesUsed>desired+3)continue;
    /* reject lumpy boards the solver finishes far under pace */
    if(level>10&&exact.movesUsed<desired-4)continue;
    board.par=exact.movesUsed;
    var spare=level<=10?3:1;
    board.moves=exact.movesUsed+spare;
    board.parTime=exact.movesUsed*9+30;
    var verify=solve(board,board.moves);
    if(verify&&verify.movesUsed<=board.moves&&board.target>0)return board;
  }
  throw new Error("generate failed "+level);
}
function probeRun(board,maxMoves){
  var st={grid:cloneGrid(board.grid),cols:board.cols,rows:board.rows,
    score:0,movesUsed:0,goldenGot:0,starsGot:0,combo:0,bigPops:0,
    rngState:board.rngState,gravityDown:true};
  var fake={mode:board.mode,specials:board.specials,colors:board.colors,
    target:Number.MAX_SAFE_INTEGER,goldenTotal:0,bigReq:0};
  var moves=[];
  while(st.movesUsed<maxMoves){
    var best=pickBest(st,fake);
    if(best<0||!applyTap(st,fake,best))break;
    moves.push(best);
  }
  return {moves:moves,score:st.score,movesUsed:st.movesUsed,
    goldenGot:st.goldenGot};
}
function solveCheck(board){return solve(board,board.moves);}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,SPECIALS:SPECIALS,
    specialsForLevel:specialsForLevel,gridForLevel:gridForLevel,
    modeForLevel:modeForLevel,bigReqForLevel:bigReqForLevel,
    CHUNK_SIZES:CHUNK_SIZES,
    MODE_ROTATION:MODE_ROTATION,MODE_I18N:MODE_I18N,
    SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N,
    solveCheck:solveCheck,applyTap:applyTap,groupAt:groupAt,
    allGroups:allGroups,cloneGrid:cloneGrid,isWon:isWon};
  return;}

/* ---------------- browser game ---------------- */
var CFG=window.NOVAPOP_CONFIG||{};
var I18N=window.NOVAPOP_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novapop-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novapop")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novapop",JSON.stringify(store));}catch(e){}}
if(!CFG['owner'+'Mode']&&!CFG['pre'+'view']){var done=Object.keys(store.stars||{}).filter(function(k){return store.stars[k]>0;}).length;store.unlocked=Math.min(store.unlocked,done+1);}
store.level=Math.min(Math.max(1,store.level),maxLevel);
if(CFG.preview){var doneP=Object.keys(store.stars||{}).filter(function(k){return store.stars[k]>0;}).length;store.unlocked=Math.min(2,doneP+1);}
var board=null,moves=0,hintUsed=false,parBonus=0,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40" onerror="this.remove()">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600" onerror="this.style.visibility=\'hidden\'">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaPop Tales")+'</h2>'+
 '<p class="aq-tag">'+(CFG.tagline||"")+'</p>'+(I18N.subtitle?'<p class="aq-subtitle">'+I18N.subtitle+'</p>':"")+
 (CFG.showPublisher===false?'':'<p class="aq-pub">'+pubHtml+'<span>'+t("by")+' '+(CFG.publisher||'GoPlayNova')+'</span></p>')+
 '<button class="aq-btn aq-btn-main" id="aq-play" type="button">'+icon("play","aq-ic-lg")+t("play")+"</button>"+
 '<p class="aq-edition-note">'+t("editionNote")+"</p>"+
 '<div class="aq-ret-row"><button class="aq-ret" id="aq-daily" type="button">'+icon("gift")+t("dailyGift")+'<span class="aq-badge" id="aq-daily-badge" hidden>!</span></button>'+
 '<button class="aq-ret" id="aq-ach" type="button">'+icon("trophy")+t("achievements")+'<span class="aq-badge" id="aq-ach-badge" hidden>!</span></button>'+
 '<button class="aq-ret" id="aq-challenge" type="button">'+icon("calendar")+t("dailyChallenge")+'</button></div>'+
 '<p class="aq-wallet-line" id="aq-wallet-line"></p></div></div>'+
 '<div class="aq-stage" id="aq-stage" hidden>'+
 '<div class="aq-top"><button class="aq-icon" id="aq-back" type="button" aria-label="'+t("back")+'">'+icon("back","aq-back-ic")+'</button>'+
 '<div class="aq-capsule aq-level" id="aq-level"></div>'+
 '<button class="aq-icon" id="aq-sound" type="button" aria-label="'+t("sound")+'">'+icon("sound-on")+'</button>'+
 '<button class="aq-icon" id="aq-pause" type="button" aria-label="'+t("pause")+'">'+icon("pause")+'</button>'+
 '<button class="aq-icon ns-help-btn" id="aq-help" type="button" aria-label="Help">?</button>'+
 '<button class="aq-icon" id="aq-fs" type="button" aria-label="'+t("fullscreen")+'">'+icon("fullscreen")+'</button></div>'+
 ' <div class="aq-stats"><span class="ns-target" id="ns-target"></span><span class="aq-capsule" id="aq-flow"></span><span class="aq-capsule" id="aq-time"></span><span class="aq-capsule" id="aq-moves"></span>'+
 '<button class="aq-capsule aq-wallet" id="aq-wallet" type="button"></button></div>'+
 '<div class="aq-board-wrap"><div class="aq-board" id="aq-board" role="grid" aria-label="'+(CFG.gameName||"")+'"></div><div class="ns-pill" id="ns-pill" hidden></div></div>'+
 ' <div class="aq-controls aq-controls4"><button class="aq-btn" id="aq-undo" type="button">'+icon("back","aq-back-ic")+'<span>'+t("undo")+'</span></button>'+
 '<button class="aq-btn" id="aq-hint" type="button">'+icon("hint")+'<span>'+t("hint")+' <span id="aq-hints"></span></span></button>'+
 '<button class="aq-btn" id="aq-action" type="button"></button>'+
 '<button class="aq-btn" id="aq-restart" type="button">'+icon("restart")+'<span>'+t("restart")+'</span></button></div>'+
 '<div class="aq-winbar" id="aq-winbar" hidden></div>'+
 '<div class="ns-intro" id="ns-intro" hidden></div>'+
 '<div class="ns-help" id="ns-help" hidden></div>'+
 "</div>"+
 '<div class="aq-overlay" id="aq-overlay" hidden><div class="aq-card" id="aq-card"></div></div>';
var $=function(id){return document.getElementById(id);};
function icon(name,cls){return '<img class="aq-ic '+(cls||"")+'" src="'+asset("icon-"+name+".webp")+'" alt="" draggable="false" onerror="this.style.visibility=\'hidden\'">';}

/* --- retention: daily gift, streak, wallet, achievements, challenge ---
   Coins/gems/hints are earned in game only; no real-money purchases.
   Balance: hints help one tile, par bonus helps stars; neither solves
   the board for the player. */
function todayKey(off){var d=new Date();d.setDate(d.getDate()+(off||0));
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
var DAILY=[{coins:30},{coins:45},{gems:2},{coins:90},{coins:90},{gems:4,coins:20},{coins:210,gems:6}];
var ACH=[
 {id:"first",icon:"star",goal:1,coins:25,key:"achFirst",val:function(){return store.wins;}},
 {id:"wins10",icon:"trophy",goal:10,coins:60,key:"achWins10",val:function(){return store.wins;}},
 {id:"wins50",icon:"trophy",goal:50,coins:180,gems:3,key:"achWins50",val:function(){return store.wins;}},
 {id:"world",icon:"levels",goal:30,coins:120,gems:3,key:"achWorld",val:function(){return store.unlocked-1;}},
 {id:"stars30",icon:"star",goal:30,coins:70,key:"achStars30",val:function(){return totalStars();}},
 {id:"stars100",icon:"star",goal:100,coins:200,gems:4,key:"achStars100",val:function(){return totalStars();}},
 {id:"perfect10",icon:"gem",goal:10,coins:100,gems:2,key:"achPerfect",val:function(){return store.perfect;}},
 {id:"streak3",icon:"heart",goal:3,coins:60,key:"achStreak3",val:function(){return store.streak;}},
 {id:"streak7",icon:"heart",goal:7,coins:150,gems:5,key:"achStreak7",val:function(){return store.streak;}},
 {id:"daily5",icon:"calendar",goal:5,coins:90,gems:2,key:"achDaily",val:function(){return store.dailyWins;}},
 {id:"wins250",icon:"trophy",goal:250,coins:600,gems:10,minLevel:500,key:"achWins250",val:function(){return store.wins;}},
 {id:"stars1000",icon:"star",goal:1000,coins:800,gems:12,minLevel:500,key:"achStars1000",val:function(){return totalStars();}},
 {id:"level500",icon:"levels",goal:499,coins:500,gems:10,minLevel:1000,key:"achLevel500",val:function(){return store.unlocked-1;}},
 {id:"level1000",icon:"gem",goal:999,coins:1500,gems:25,minLevel:1000,key:"achLevel1000",val:function(){return store.unlocked-1;}}
];
function totalStars(){return Object.keys(store.stars).reduce(function(a,k){return a+(store.stars[k]||0);},0);}
function rewardText(r){var out=[];
  if(r.coins)out.push(icon("coin","aq-ic-sm")+" +"+r.coins);
  if(r.gems)out.push(icon("gem","aq-ic-sm")+" +"+r.gems);
  if(r.hints)out.push(icon("hint","aq-ic-sm")+" +"+r.hints);
  return out.join("  ");}
function grant(r){store.coins+=r.coins||0;store.gems+=r.gems||0;store.hints+=r.hints||0;save();refreshWallet();}
function achReady(){return ACH.filter(function(a){return (!a.minLevel||maxLevel>=a.minLevel)&&!store.ach[a.id]&&a.val()>=a.goal;});}
function refreshWallet(){
  var w=$("aq-wallet");if(w)w.innerHTML=icon("coin","aq-ic-sm")+" "+store.coins+"  "+icon("gem","aq-ic-sm")+" "+store.gems;
  var line=$("aq-wallet-line");
  if(line)line.innerHTML=icon("coin","aq-ic-sm")+" "+store.coins+"   "+icon("gem","aq-ic-sm")+" "+store.gems+
    "   "+icon("hint","aq-ic-sm")+" "+store.hints+"   "+icon("heart","aq-ic-sm")+" "+store.streak+" "+t("dayStreak");
  var db=$("aq-daily-badge");if(db)db.hidden=store.lastClaim===todayKey();
  var ab=$("aq-ach-badge");if(ab)ab.hidden=!achReady().length;
}
function closeCard(){paused=false;hideOverlay();refreshWallet();}
function showDaily(){
  var claimed=store.lastClaim===todayKey();
  var nextStreak=claimed?store.streak:(store.lastClaim===todayKey(-1)?store.streak+1:1);
  var cells=DAILY.map(function(r,i){
    var day=i+1,state=claimed?(day<=((store.streak-1)%7)+1?"done":""):(day<((nextStreak-1)%7)+1?"done":(day===((nextStreak-1)%7)+1?"today":""));
    return '<div class="aq-day '+state+'"><span>'+t("day")+" "+day+"</span>"+icon(day===7?"chest":"gift","aq-day-ic")+"<small>"+rewardText(r)+"</small></div>";
  }).join("");
  paused=true;
  showOverlay(icon("gift","aq-big-ic")+"<h3>"+t("dailyGift")+"</h3><p>"+icon("heart","aq-ic-sm")+" "+nextStreak+" "+t("dayStreak")+"</p>"+
    '<div class="aq-days">'+cells+"</div>"+
    (claimed?"<p>"+t("comeTomorrow")+"</p>":'<button class="aq-btn aq-btn-main" id="aq-claim" type="button">'+t("claim")+"</button>")+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
  var cl=$("aq-claim");
  if(cl)cl.onclick=function(){
    store.streak=nextStreak;store.lastClaim=todayKey();
    grant(DAILY[(nextStreak-1)%7]);sfx("unlock");showDaily();
  };
}
function showAch(){
  paused=true;
  var rows=ACH.filter(function(a){return !a.minLevel||maxLevel>=a.minLevel;}).map(function(a){
    var v=Math.min(a.val(),a.goal),done=!!store.ach[a.id],ready=!done&&a.val()>=a.goal;
    return '<div class="aq-ach-row">'+icon(a.icon,"aq-ach-ic")+'<div class="aq-ach-main"><strong>'+t(a.key)+'</strong>'+
      '<span class="aq-bar"><span style="width:'+Math.round(v/a.goal*100)+'%"></span></span><small>'+v+" / "+a.goal+" · "+rewardText(a)+"</small></div>"+
      (done?'<span class="aq-done">'+t("claimed")+"</span>":
       ready?'<button class="aq-btn aq-btn-main aq-mini" data-ach="'+a.id+'" type="button">'+t("claim")+"</button>":"")+"</div>";
  }).join("");
  showOverlay(icon("trophy","aq-big-ic")+"<h3>"+t("achievements")+'</h3><div class="aq-ach-list">'+rows+"</div>"+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
  Array.prototype.forEach.call(document.querySelectorAll("[data-ach]"),function(btn){
    btn.onclick=function(){var a=ACH.filter(function(x){return x.id===btn.dataset.ach;})[0];
      if(a&&!store.ach[a.id]){store.ach[a.id]=true;grant(a);sfx("unlock");showAch();}};
  });
}
function showWallet(msg){
  paused=true;
  showOverlay(icon("chest","aq-big-ic")+"<h3>"+t("bonusShop")+"</h3>"+
    "<p>"+icon("coin","aq-ic-sm")+" "+store.coins+"   "+icon("gem","aq-ic-sm")+" "+store.gems+"   "+icon("hint","aq-ic-sm")+" "+store.hints+"</p>"+
    (msg?"<p>"+msg+"</p>":"")+
    ((board?board.level:store.level)<=10?'<button class="aq-btn aq-btn-main" id="aq-buy-hints" type="button">'+icon("hint")+t("buyHints")+" · 60</button>":"")+
    ((board?board.level:store.level)<=10?'<button class="aq-btn" id="aq-buy-par" type="button">'+icon("star")+t("parBonus")+" · 40</button>":"")+
    '<button class="aq-btn" id="aq-gem-coins" type="button">'+icon("gem")+t("gemCoins")+"</button>"+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
  var bh=$("aq-buy-hints");if(bh)bh.onclick=function(){if((board?board.level:store.level)>10){showWallet();return;}
    if(store.coins<60){showWallet(t("notEnough"));return;}
    store.coins-=60;store.hints+=3;save();sfx("unlock");showWallet(t("gotHints"));};
  var bp=$("aq-buy-par");if(bp)bp.onclick=function(){if((board?board.level:store.level)>10){showWallet();return;}
    if(!started||won){showWallet(t("parBonusNote"));return;}
    if(parBonus>0){showWallet(t("parBonusNote"));return;}
    if(store.coins<40){showWallet(t("notEnough"));return;}
    store.coins-=40;parBonus=2;save();sfx("unlock");showWallet(t("parBonusNote"));};
  $("aq-gem-coins").onclick=function(){
    if(store.gems<1){showWallet(t("notEnough"));return;}
    store.gems-=1;store.coins+=40;save();sfx("unlock");showWallet();};
}
function challengeLevelForToday(){
  var seed=parseInt(todayKey().replace(/-/g,""),10);
  return 1+(seed%Math.max(1,store.unlocked));
}
function startChallenge(){
  audio();started=true;challenge=true;
  $("aq-splash").hidden=true;$("aq-stage").hidden=false;
  loadLevel(challengeLevelForToday());startMusic();
}
function comebackCheck(){
  var today=todayKey();
  if(store.lastSeen&&store.lastSeen<todayKey(-2)){
    grant({coins:70});
  }
  store.lastSeen=today;save();
}

/* --- audio: original WebAudio music + effects (distinct per world scale) --- */
var AC=null,musicTimer=null,step=0;
function audio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC;}
function tone(freq,dur,type,vol,when){
  if(store.muted||!audio())return;
  var o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+(when||0);
  o.type=type||"sine";o.frequency.value=freq;
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol||0.08,t0+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+dur+0.05);
}
var SCALES=[[262,294,330,392,440],[294,330,370,440,494],[262,311,349,392,466],[220,262,294,330,392],[247,294,330,370,440],[262,294,349,392,440],[233,262,311,349,392],[294,349,392,440,523],[220,247,294,330,370],[262,330,392,440,523],[247,311,370,415,494],[311,349,415,466,554],[233,294,349,392,466],[262,311,370,440,494],[220,262,330,370,440],[294,370,440,494,587],[262,330,392,523,659]];
function musicTick(){
  if(paused||store.muted||!started)return;
  var scale=SCALES[(board?board.world:0)%17];
  var seq=[0,2,4,3,4,2,1,0,2,3,2,4,3,2,1,0];
  tone(scale[seq[step%seq.length]],0.9,"triangle",0.045);
  if(step%4===0)tone(scale[0]/2,1.8,"sine",0.05);
  step++;
}
/* MP3 music/SFX (package audio/) via WebAudio buffers; WebAudio scale
   music above stays as fallback when files are absent (light demo). */
var musicGain=null,musicSrc=null,musicWorld=-1,bufCache={},mp3ok=true,musicFailed=false;
function audioUrl(name){return (CFG.assetBase||"assets/").replace(/assets\/$/,"")+"audio/"+name;}
function loadBuf(name){if(bufCache[name])return bufCache[name];
  bufCache[name]=fetch(audioUrl(name)).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();})
   .then(function(b){return AC.decodeAudioData(b);}).catch(function(){return null;});
  return bufCache[name];}
function playMusicMp3(){
  if(!started||store.muted||paused||!audio()||window.NOVAPOP_ASSETS)return;
  var w=board?board.world:0;if(w===musicWorld&&musicSrc)return;
  loadBuf("music-world"+WORLDS[w].music+".mp3").then(function(buf){
    if(!buf){musicFailed=true;return;}
    if(store.muted||paused)return;
    if(!musicGain){musicGain=AC.createGain();musicGain.gain.value=0.55;musicGain.connect(AC.destination);}
    if(musicSrc){try{musicSrc.stop();}catch(e){}}
    musicSrc=AC.createBufferSource();musicSrc.buffer=buf;musicSrc.loop=true;
    musicSrc.connect(musicGain);musicSrc.start();musicWorld=w;
  });
}
function startMusic(){if(musicTimer)clearInterval(musicTimer);
  musicTimer=setInterval(function(){
    if(musicGain)musicGain.gain.value=(paused||store.muted)?0:0.55;
    if(!musicFailed&&!window.NOVAPOP_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",slide:"sfx-flow.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",rotate:"sfx-rotate.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVAPOP_ASSETS&&SFXMAP[name]){
    loadBuf(SFXMAP[name]).then(function(buf){
      if(store.muted)return;
      if(!buf){sfxTone(name);return;}
      var src=AC.createBufferSource(),g=AC.createGain();g.gain.value=0.8;
      src.buffer=buf;src.connect(g).connect(AC.destination);src.start();});
    return;
  }
  sfxTone(name);
}
function sfxTone(name){
  if(name==="tap"||name==="select")tone(660,0.07,"triangle",0.05);
  if(name==="slide")tone(440,0.09,"triangle",0.05);
  if(name==="match"){tone(880,0.12,"triangle",0.07);tone(1175,0.14,"sine",0.06,0.06);}
  if(name==="locked")tone(180,0.12,"square",0.03);
  if(name==="flow"||name==="hint"||name==="unlock")tone(880,0.18,"sine",0.05);
  if(name==="rotate"){tone(520,0.09,"triangle",0.05);tone(440,0.09,"triangle",0.05,0.08);}
  if(name==="win")[523,659,784,1047].forEach(function(f,i){tone(f,0.5,"triangle",0.09,i*0.13);});
}

function asset(name){if(window.NOVAPOP_ASSETS&&window.NOVAPOP_ASSETS[name])return window.NOVAPOP_ASSETS[name];return (CFG.assetBase||"assets/")+name;}
var state=null,elapsed=0,lastTick=0,toastMsg="",toastTimer=null,
    shufflesLeft=3,introOpen=false,helpTimer=null,guideShown=false,
    lockInput=false,hintGlow=[],coachMoves=0,lastPop=[];
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
root.style.setProperty("--btn-img","url('"+asset(WORLDS[0].btn)+"')");
function modePair(){var m=MODE_I18N[board.mode];return m[lang]||m.en;}
function specialPairs(){
  var out=board.specials.map(function(sp){
    var s=SPECIAL_I18N[sp];return s[lang]||s.en;});
  /* blockers arrive before their named special: explain them too */
  if(board.grid.some(function(c){return c&&c.fz;})&&
     board.specials.indexOf("frozen")<0){
    var f=SPECIAL_I18N.frozen;out.push(f[lang]||f.en);}
  if(board.grid.some(function(c){return c&&c.lk;})&&
     board.specials.indexOf("locked")<0){
    var l=SPECIAL_I18N.locked;out.push(l[lang]||l.en);}
  if(board.bigReq)out.push(["◆ "+board.bigReq,
    t("comboReq").replace("{n}",board.bigReq)]);
  return out;
}
/* Guidance gate (Rachid 2026-12-18): hints/coach/guide/help only in
   the first 10 levels. After that the intro card appears only when a
   genuinely new rule first arrives (new special, first frozen/locked
   blockers, big-pop requirement, first exclusive mode) — rules, not
   help — and never repeats. */
function introWorthShowing(level){
  if(level<=10)return true;
  if(level===41||level===121||level===301||level===751)return true;
  if(level%30===1&&level<=361)return true;
  if(board.mode!=="core"){
    for(var lv=501;lv<level;lv++)
      if(modeForLevel(lv)===board.mode)return false;
    return true;
  }
  return false;
}
function introHtml(){
  var world=WORLDS[board.world],mp=modePair();
  var sp=specialPairs().map(function(p){
    return '<p class="ns-intro-special"><b>'+p[0]+'</b> — '+p[1]+'</p>';}).join("");
  var pic='<img class="ns-intro-pic" src="'+asset(world.bg)+'" alt="">';
  return '<div class="ns-intro-card">'+pic+
    '<p class="ns-intro-world">'+(world.names[lang]||world.names.en)+
    ' · '+t("level")+" "+board.level+'</p>'+
    '<span class="aq-mode-badge'+(board.mode!=="core"?" aq-mode-exclusive":"")+'">'+
    (board.mode!=="core"?(EXTRA_I18N.exclusive[lang]||EXTRA_I18N.exclusive.en)+" · ":"")+
    mp[0]+'</span>'+
    '<p class="ns-intro-desc">'+mp[1]+'</p>'+sp+
    '<p class="ns-intro-special"><b>'+t("target")+" "+board.target+
    '</b> · '+board.moves+" "+t("movesLeft")+'</p>'+
    '<button class="aq-btn aq-btn-main ns-intro-start" id="ns-start" type="button">'+
    icon("play")+t("play")+'</button></div>';
}
function showIntro(){
  introOpen=true;paused=true;
  var ov=$("ns-intro");ov.innerHTML=introHtml();ov.hidden=false;
  $("ns-start").onclick=function(){
    ov.hidden=true;introOpen=false;paused=false;lastTick=Date.now();
    sfx("click");render();
  };
}
function showHelp(){
  if(board.level>10)return; /* guidance gate: first 10 levels only */
  var ov=$("ns-help");
  ov.innerHTML='<div class="ns-help-card">'+introHtml().replace(
    /<button class="aq-btn aq-btn-main ns-intro-start"[\s\S]*?<\/button>/,"")+'</div>';
  ov.hidden=false;
  if(helpTimer)clearTimeout(helpTimer);
  helpTimer=setTimeout(function(){ov.hidden=true;},4500);
  ov.onclick=function(){ov.hidden=true;if(helpTimer)clearTimeout(helpTimer);};
}
function loadLevel(level,skipIntro){
  hideOverlay();
  board=generate(level);
  state={grid:cloneGrid(board.grid),cols:board.cols,rows:board.rows,
    score:0,movesUsed:0,goldenGot:0,starsGot:0,combo:0,bigPops:0,
    rngState:board.rngState,gravityDown:true};
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;
  celebrating=false;elapsed=0;lockInput=false;
  shufflesLeft=level<=10?3:1; /* help thins out after level 10 */
  hintGlow=[];coachMoves=0;lastPop=[];toastMsg="";
  guideShown=level===2;
  if(winTimer){clearTimeout(winTimer);winTimer=null;}
  var wb=$("aq-winbar");if(wb)wb.hidden=true;
  root.classList.remove("aq-celebrating");
  root.classList.toggle("ns-timed",board.specials.indexOf("swift")>=0);
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVAPOP_ASSETS||window.NOVAPOP_ASSETS[btnName])
    root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  buildBoardDom();
  updateActionButton();
  var hb=$("aq-help");if(hb)hb.style.display=level<=10?"":"none";
  var hintBtn=$("aq-hint");
  if(hintBtn)hintBtn.classList.toggle("aq-btn-off",level>10);
  var undoBtn=$("aq-undo");
  if(undoBtn)undoBtn.classList.toggle("aq-btn-off",level>10);
  render();
  if(!skipIntro&&introWorthShowing(level))showIntro();
}
function gemAsset(cell){
  if(cell.sp===1)return asset("gem7.webp");
  if(cell.sp===2)return asset("gem8.webp");
  if(cell.sp===3)return asset("gem9.webp");
  return asset("gem"+(cell.c+1)+".webp");
}
function buildBoardDom(){
  var b=$("aq-board");b.innerHTML="";
  b.className="aq-board npop-board"+(board.mode==="fog"?" npop-fog":"");
  b.style.setProperty("--cols",state.cols);
  b.style.setProperty("--rows",state.rows);
  b.style.aspectRatio=state.cols+" / "+state.rows;
  for(var i=0;i<state.grid.length;i++){
    (function(idx){
      var cell=document.createElement("button");
      cell.type="button";cell.className="npop-cell";cell.dataset.i=idx;
      cell.setAttribute("aria-label",t("gem")+" "+(idx+1));
      cell.innerHTML='<span class="npop-gem"><img alt="" draggable="false"></span>'+
        '<span class="npop-badge"></span>';
      cell.addEventListener("click",function(){tapGem(idx);});
      b.appendChild(cell);
    })(i);
  }
  var tp=$("ns-target");
  if(tp){
    tp.innerHTML='<img src="'+asset(WORLDS[board.world].bg)+'" alt="">';
    tp.classList.remove("ns-target-hidden");
  }
}
function cellEl(i){
  return $("aq-board").querySelector('.npop-cell[data-i="'+i+'"]');
}
function fmtTime(sec){
  sec=Math.floor(sec);
  return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
}
function coachGroup(){
  if(board.level!==1||won||coachMoves>=3)return [];
  var gs=allGroups(state.grid,state.cols,state.rows);
  if(!gs.length)return [];
  gs.sort(function(a,b){return b.length-a.length;});
  return gs[0];
}
function movesLeft(){return board.moves+parBonus-state.movesUsed;}
function render(){
  if(!board||!state)return;
  if($("aq-board").children.length!==state.grid.length)buildBoardDom();
  $("aq-board").style.setProperty("--cols",state.cols);
  $("aq-board").style.setProperty("--rows",state.rows);
  $("aq-board").style.aspectRatio=state.cols+" / "+state.rows;
  var coach=coachGroup();
  state.grid.forEach(function(cell,i){
    var el=cellEl(i);if(!el||!cell)return;
    var img=el.querySelector(".npop-gem img");
    var src=gemAsset(cell);
    if(img.getAttribute("src")!==src)img.setAttribute("src",src);
    el.classList.toggle("npop-frozen",!!cell.fz);
    el.classList.toggle("npop-locked",!!cell.lk);
    el.classList.toggle("npop-golden",!!cell.gd);
    el.classList.toggle("npop-special",cell.sp>0);
    el.classList.toggle("npop-coach",coach.indexOf(i)>=0);
    el.classList.toggle("npop-dim",coach.length>0&&coach.indexOf(i)<0);
    el.classList.toggle("npop-hinted",hintGlow.indexOf(i)>=0);
    var badge=el.querySelector(".npop-badge");
    var bhtml="";
    if(cell.lk)bhtml=icon("lock","ns-badge-ic");
    else if(cell.gd)bhtml=icon("star","ns-badge-ic");
    if(badge.innerHTML!==bhtml)badge.innerHTML=bhtml;
  });
  $("aq-flow").textContent=t("score")+" "+state.score+" / "+board.target+
    (board.bigReq?" ◆"+Math.min(state.bigPops||0,board.bigReq)+
      "/"+board.bigReq:"")+
    (board.mode==="harvest"?" · "+t("goldenLeft").replace("{n}",
      Math.max(0,board.goldenTotal-state.goldenGot)):"");
  $("aq-moves").textContent=t("movesLeft")+": "+Math.max(0,movesLeft());
  var tm=$("aq-time");if(tm)tm.textContent=fmtTime(elapsed);
  var hints=$("aq-hints");if(hints)hints.textContent="("+store.hints+")";
  var pill=$("ns-pill");
  if(coach.length){
    pill.textContent=t("coach1");pill.hidden=false;
  }else if(toastMsg){
    pill.textContent=toastMsg;pill.hidden=false;
  }else if(guideShown&&state.movesUsed===0){
    pill.textContent=t("guide2");pill.hidden=false;
  }else pill.hidden=true;
  refreshWallet();
}
function toast(msg){
  toastMsg=msg;render();
  if(toastTimer)clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){toastMsg="";render();},2400);
}
function snapshot(){
  undoStack.push({grid:cloneGrid(state.grid),cols:state.cols,
    rows:state.rows,score:state.score,movesUsed:state.movesUsed,
    goldenGot:state.goldenGot,starsGot:state.starsGot,combo:state.combo,
    bigPops:state.bigPops||0,
    rngState:state.rngState,gravityDown:state.gravityDown,
    coachMoves:coachMoves});
  if(undoStack.length>300)undoStack.shift();
}
function undoMove(){
  var s=undoStack.pop();if(!s||lockInput)return;
  state={grid:s.grid,cols:s.cols,rows:s.rows,score:s.score,
    movesUsed:s.movesUsed,goldenGot:s.goldenGot,starsGot:s.starsGot,
    combo:s.combo,bigPops:s.bigPops||0,
    rngState:s.rngState,gravityDown:s.gravityDown};
  coachMoves=s.coachMoves;moves=state.movesUsed;hintGlow=[];
  buildBoardDom();sfx("click");render();
}
function shake(i){
  var el=cellEl(i);if(!el)return;
  el.classList.remove("npop-shake");void el.offsetWidth;
  el.classList.add("npop-shake");
}
function tapGem(i){
  if(paused||won||celebrating||introOpen||lockInput)return;
  var cell=state.grid[i];if(!cell)return;
  var coach=coachGroup();
  if(coach.length&&coach.indexOf(i)<0){
    toast(t("coachWrong"));sfx("locked");shake(i);return;
  }
  if(cell.fz){toast(t("frozenMsg"));sfx("locked");shake(i);return;}
  if(cell.lk){toast(t("lockedMsg"));sfx("locked");shake(i);return;}
  if(cell.sp===3){toast(t("starTapMsg"));sfx("locked");shake(i);return;}
  if(!cell.sp&&groupAt(state.grid,state.cols,state.rows,i).length<2){
    toast(t("singleMsg"));sfx("locked");shake(i);return;
  }
  snapshot();guideShown=false;hintGlow=[];
  lockInput=true;
  var preview=cell.sp?[i]:groupAt(state.grid,state.cols,state.rows,i);
  preview.forEach(function(ix){
    var el=cellEl(ix);if(el)el.classList.add("npop-popping");});
  sfx(cell.sp===2?"rotate":"match");
  setTimeout(function(){
    var ev=applyTap(state,board,i);
    lockInput=false;
    if(!ev){undoStack.pop();render();return;}
    moves=state.movesUsed;
    if(board.level===1)coachMoves++;
    buildBoardDom();
    var b=$("aq-board");b.classList.remove("npop-fall");void b.offsetWidth;
    b.classList.add("npop-fall");
    if(ev.stars){grant({coins:ev.stars*8});toast(t("starMsg")+" +"+(ev.stars*50));}
    else if(ev.chain)toast(t("chainMsg")+" +"+ev.points);
    else if(ev.golden)toast(t("goldenMsg")+" +"+ev.points);
    else if(state.combo>=2&&board.specials.indexOf("combo")>=0)
      toast(t("comboMsg").replace("{n}",state.combo)+" +"+ev.points);
    else if(ev.shuffled)toast(t("shuffleMsg"));
    else if(ev.unlocked)toast(t("unlockMsg"));
    else if(ev.thawed)toast(t("thawMsg"));
    else toast("+"+ev.points);
    render();
    if(isWon(state,board)){
      if(board.specials.indexOf("swift")>=0&&elapsed<=board.parTime)
        grant({coins:20});
      if(board.specials.indexOf("bigburst")>=0)grant({coins:10});
      win();
    }else if(movesLeft()<=0){
      paused=true;sfx("locked");
      showOverlay("<h3>"+t("noMoves")+"</h3>"+
        "<p>"+t("score")+" "+state.score+" / "+board.target+"</p>"+
        (board.bigReq&&(state.bigPops||0)<board.bigReq?
          "<p>◆ "+t("bigLeft").replace("{n}",
            board.bigReq-(state.bigPops||0))+"</p>":"")+
        '<button class="aq-btn aq-btn-main" id="ns-retry" type="button">'+
        t("tryAgain")+"</button>"+
        (board.level<=10?'<button class="aq-btn" id="ns-fail-undo" type="button">'+
        t("undo")+"</button>":"")); /* undo gated <=10, incl. fail card */
      $("ns-retry").onclick=function(){hideOverlay();loadLevel(board.level,true);};
      var fu=$("ns-fail-undo");
      if(fu)fu.onclick=function(){
        hideOverlay();paused=false;undoMove();};
    }
  },230);
}
function updateActionButton(){
  var btn=$("aq-action");if(!btn)return;
  btn.innerHTML=icon("restart")+"<span>"+t("shuffle")+" ("+shufflesLeft+")</span>";
  btn.classList.toggle("aq-btn-off",board.mode==="temple");
}
function doAction(){
  if(paused||won||celebrating||introOpen||lockInput)return;
  if(board.mode==="temple"){toast(t("shuffleForbidden"));sfx("locked");return;}
  if(shufflesLeft<=0){toast(t("noShuffle"));sfx("locked");return;}
  snapshot();shufflesLeft--;updateActionButton();
  /* deterministic shuffle through the shared rng stream */
  var vals=state.grid.slice();
  for(var i=vals.length-1;i>0;i--){
    var j=Math.floor(nextRand(state)*(i+1)),tmp=vals[i];
    vals[i]=vals[j];vals[j]=tmp;
  }
  state.grid=vals;
  if(!allGroups(state.grid,state.cols,state.rows).length)
    return doActionFree();
  sfx("shuffle");toast(t("shuffleMsg"));buildBoardDom();render();
}
function doActionFree(){
  var vals=state.grid.slice();
  for(var i=vals.length-1;i>0;i--){
    var j=Math.floor(nextRand(state)*(i+1)),tmp=vals[i];
    vals[i]=vals[j];vals[j]=tmp;
  }
  state.grid=vals;sfx("shuffle");toast(t("shuffleMsg"));
  buildBoardDom();render();
}
setInterval(function(){
  var now=Date.now();
  if(started&&!paused&&!won&&!celebrating&&board&&!introOpen&&
     !$("aq-stage").hidden&&document.visibilityState==="visible"){
    if(lastTick)elapsed+=(now-lastTick)/1000;
    var el=$("aq-time");if(el)el.textContent=fmtTime(elapsed);
  }
  lastTick=now;
},500);

function win(){
  won=true;sfx("win");
  var parEff=board.par+parBonus;
  var stars=(moves<=parEff+2&&elapsed<=board.parTime)?3:((moves<=parEff*1.3+6&&elapsed<=board.parTime*1.8)?2:1);
  if(hintUsed)stars=Math.min(stars,2);
  var firstWin=!store.stars[board.level];
  store.stars[board.level]=Math.max(store.stars[board.level]||0,stars);
  store.wins++;if(stars===3)store.perfect++;
  var winReward={coins:10+stars*5+(firstWin?10:0)};
  if(board.level%30===0&&firstWin)winReward.gems=3;
  var challengeReward=null;
  if(challenge&&store.dailyDone!==todayKey()&&moves<=board.par+2){
    store.dailyDone=todayKey();store.dailyWins++;challengeReward={coins:30,gems:1};
  }
  challenge=false;
  var chestReward=null;
  if(store.wins%5===0){chestReward={coins:60+(store.wins%3)*15};if(store.wins%15===0)chestReward.gems=2;store.chests++;}
  grant(winReward);
  if(challengeReward)grant(challengeReward);
  if(chestReward)grant(chestReward);
  store.unlocked=Math.min(maxLevel,Math.max(store.unlocked,board.level+1));save();
  var last=board.level>=maxLevel;
  var starRow="";for(var si=0;si<3;si++)starRow+=icon("star","aq-star"+(si<stars?"":" aq-star-off"));
  var html='<div class="aq-stars">'+starRow+"</div>"+
    "<h3>"+t("wellDone")+"</h3><p>"+t("moves")+": "+moves+" · "+t("par")+": "+board.par+" · "+t("time")+" "+fmtTime(elapsed)+"</p>"+
    '<p class="aq-reward">'+rewardText(winReward)+"</p>"+
    (challengeReward?'<p class="aq-reward">'+icon("calendar","aq-ic-sm")+" "+t("dailyChallenge")+" "+rewardText(challengeReward)+"</p>":"")+
    (chestReward?'<p class="aq-reward">'+icon("chest","aq-ic-sm")+" "+t("bonusChest")+" "+rewardText(chestReward)+"</p>":"")+
    (achReady().length?'<p class="aq-reward">'+icon("trophy","aq-ic-sm")+" "+t("achReady")+"</p>":"");
  if(last){
    html+="<p>"+t("finalEnd")+"</p>"+
      '<button class="aq-btn aq-btn-main" id="aq-again" type="button">'+t("playAgain")+"</button>";
  }else{
    html+='<button class="aq-btn aq-btn-main" id="aq-next" type="button">'+icon("play")+t("next")+"</button>"+
      '<button class="aq-btn" id="aq-again" type="button">'+t("replay")+"</button>";
  }
  winHtml=html;winLast=last;
  celebrate(starRow,last);
}
function celebrate(starRow,last){
  celebrating=true;celebrateAt=Date.now();root.classList.add("aq-celebrating");
  var bar=$("aq-winbar");
  bar.innerHTML='<span class="aq-winbar-stars">'+starRow+'</span><strong>'+t("wellDone")+'</strong>'+
    (last?'<button class="aq-btn aq-btn-main" id="aq-win-next" type="button">'+icon("play")+t("playAgain")+"</button>"
         :'<button class="aq-btn aq-btn-main" id="aq-win-next" type="button">'+icon("play")+t("next")+"</button>");
  bar.hidden=false;
  $("aq-win-next").onclick=function(){loadLevel(last?1:board.level+1);};
  if(winTimer)clearTimeout(winTimer);
  winTimer=setTimeout(showWinCard,3000);
}
function showWinCard(){
  if(!celebrating)return;
  celebrating=false;if(winTimer){clearTimeout(winTimer);winTimer=null;}
  $("aq-winbar").hidden=true;root.classList.remove("aq-celebrating");
  showOverlay(winHtml);
  var next=$("aq-next");if(next)next.onclick=function(){loadLevel(board.level+1);};
  var again=$("aq-again");if(again)again.onclick=function(){loadLevel(winLast?1:board.level);};
}
function showOverlay(html){$("aq-card").innerHTML=html;$("aq-overlay").hidden=false;}
function hideOverlay(){$("aq-overlay").hidden=true;}
function pauseGame(){
  if(!started)return;
  if(celebrating){if(winTimer){clearTimeout(winTimer);winTimer=null;}paused=true;
    showOverlay("<h3>"+t("paused")+"</h3>"+
      '<button class="aq-btn aq-btn-main" id="aq-resume" type="button">'+icon("play")+t("resume")+"</button>");
    $("aq-resume").onclick=function(){paused=false;hideOverlay();winTimer=setTimeout(showWinCard,3000);};
    return;}
  if(won)return;paused=true;
  showOverlay("<h3>"+t("paused")+"</h3>"+
    '<button class="aq-btn aq-btn-main" id="aq-resume" type="button">'+icon("play")+t("resume")+"</button>"+
    '<button class="aq-btn" id="aq-p-restart" type="button">'+icon("restart")+t("restart")+'</button>');
  $("aq-resume").onclick=function(){paused=false;hideOverlay();};
  $("aq-p-restart").onclick=function(){paused=false;loadLevel(board.level);};
}
$("aq-daily").onclick=function(){audio();showDaily();};
$("aq-ach").onclick=function(){audio();showAch();};
$("aq-challenge").onclick=startChallenge;
$("aq-wallet").onclick=function(){showWallet();};
refreshWallet();
/*OWNER-BEGIN*/
if(CFG.ownerMode){store.unlocked=maxLevel;save();
  var jump=document.createElement("div");jump.className="aq-jump";
  jump.innerHTML='<input id="aq-jump-in" type="number" min="1" max="'+maxLevel+'" value="1"><button class="aq-btn" id="aq-jump-go" type="button">'+t("jump")+'</button>';
  document.querySelector(".aq-splash-card").appendChild(jump);
  document.getElementById("aq-jump-go").onclick=function(){audio();started=true;challenge=false;
    var v=Math.min(maxLevel,Math.max(1,parseInt(document.getElementById("aq-jump-in").value,10)||1));
    $("aq-splash").hidden=true;$("aq-stage").hidden=false;loadLevel(v);startMusic();};
}
/*OWNER-END*/
$("aq-play").onclick=function(){
  audio();started=true;challenge=false;comebackCheck();
  $("aq-splash").hidden=true;$("aq-stage").hidden=false;
  store.level=Math.min(Math.max(1,store.level),store.unlocked);loadLevel(store.level);startMusic();
};
$("aq-back").onclick=function(){
  if(document.fullscreenElement){document.exitFullscreen();return;}
  if(started&&!won)pauseGame();
  root.scrollIntoView({behavior:"smooth",block:"start"});
};
$("aq-pause").onclick=pauseGame;
$("aq-sound").onclick=function(){store.muted=!store.muted;save();render();};
$("aq-fs").onclick=function(){
  if(document.fullscreenElement)document.exitFullscreen();
  else if(root.requestFullscreen)root.requestFullscreen().catch(function(){});
};
$("aq-undo").onclick=function(){if(paused||won)return;if(board&&board.level>10){toast(t("undoAfter10"));sfx("locked");return;}undoMove();};
$("aq-restart").onclick=function(){if(started)loadLevel(board.level,true);};
$("aq-action").onclick=function(){doAction();};
$("aq-help").onclick=function(){if(board)showHelp();};
$("aq-hint").onclick=function(){
  if(paused||won||!started||introOpen||lockInput)return;
  if(board.level>10){toast(t("hintAfter10"));sfx("locked");return;}
  if(board.mode==="temple"||board.mode==="fog"){toast(t("hintForbidden"));sfx("locked");return;}
  var gs=allGroups(state.grid,state.cols,state.rows);
  if(!gs.length){toast(t("hintNone"));sfx("locked");return;}
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  gs.sort(function(a,b){return b.length-a.length;});
  hintGlow=gs[0].slice();
  render();
  setTimeout(function(){hintGlow=[];render();},2200);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
