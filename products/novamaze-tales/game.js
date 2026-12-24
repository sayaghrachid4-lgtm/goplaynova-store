/* NovaMaze Tales — step-by-step maze engine. The player
   chooses every step (tap the next cell or swipe); no auto-routing. Collect every star, then reach
   the exit gate. Deterministic; pure logic shared by browser and
   verify_levels.js (solver replay, all 1000 levels). Innovation
   every 30 (12 specials); Ultimate 501-1000: 250 core + 250
   exclusive chunks 5-10, 8 modes. Worlds 18-34 reuse 17 art/music
   under distinct hues (honest). Board LTR all languages, upright
   solid sprites, clean board-hero screen. */
(function () {
"use strict";
function L(en,ar,fr,es,pt){return {en:en,ar:ar,fr:fr,es:es,pt:pt};}
var WORLD_NAMES=[
["Emerald Hedge Maze","متاهة السياج الزمردي","Labyrinthe de haies","Laberinto de setos","Labirinto de sebes"],
["Crystal Cave Maze","متاهة كهف البلور","Labyrinthe de cristal","Laberinto de cristal","Labirinto de cristal"],
["Golden Desert Maze","متاهة الصحراء الذهبية","Labyrinthe du désert","Laberinto del desierto","Labirinto do deserto"],
["Moonlit Forest Maze","متاهة غابة القمر","Labyrinthe forestier","Laberinto del bosque","Labirinto da floresta"],
["Coral Reef Maze","متاهة الشعاب المرجانية","Labyrinthe corallien","Laberinto de coral","Labirinto de coral"],
["Snowy Pine Maze","متاهة الصنوبر الثلجي","Labyrinthe enneigé","Laberinto nevado","Labirinto nevado"],
["Volcano Ember Maze","متاهة جمر البركان","Labyrinthe volcanique","Laberinto volcánico","Labirinto vulcânico"],
["Cherry Blossom Maze","متاهة زهر الكرز","Labyrinthe des cerisiers","Laberinto de cerezos","Labirinto das cerejeiras"],
["Ancient Temple Maze","متاهة المعبد القديم","Labyrinthe du temple","Laberinto del templo","Labirinto do templo"],
["Rainbow Falls Maze","متاهة شلالات قوس قزح","Labyrinthe des chutes","Laberinto de cascadas","Labirinto das cascatas"],
["Pirate Cove Maze","متاهة خليج القراصنة","Labyrinthe des pirates","Laberinto pirata","Labirinto pirata"],
["Mushroom Hollow Maze","متاهة وادي الفطر","Labyrinthe des champignons","Laberinto de setas","Labirinto dos cogumelos"],
["Royal Castle Maze","متاهة القلعة الملكية","Labyrinthe du château","Laberinto del castillo","Labirinto do castelo"],
["Starlight Sky Maze","متاهة سماء النجوم","Labyrinthe céleste","Laberinto celestial","Labirinto celestial"],
["Bamboo Zen Maze","متاهة الخيزران","Labyrinthe de bambou","Laberinto de bambú","Labirinto de bambu"],
["Candy Garden Maze","متاهة حديقة الحلوى","Labyrinthe bonbon","Laberinto de dulces","Labirinto de doces"],
["Grand Nova Palace Maze","متاهة قصر نوفا الكبير","Labyrinthe du palais Nova","Laberinto del palacio Nova","Labirinto do palácio Nova"],
["Amber Hedge Maze","متاهة السياج الكهرماني","Labyrinthe ambré","Laberinto ámbar","Labirinto âmbar"],
["Sapphire Cave Maze","متاهة الكهف الياقوتي","Labyrinthe saphir","Laberinto zafiro","Labirinto safira"],
["Solar Desert Maze","متاهة الصحراء الشمسية","Labyrinthe solaire","Laberinto solar","Labirinto solar"],
["Midnight Forest Maze","متاهة غابة منتصف الليل","Labyrinthe de minuit","Laberinto de medianoche","Labirinto da meia-noite"],
["Turquoise Reef Maze","متاهة الشعاب الفيروزية","Labyrinthe turquoise","Laberinto turquesa","Labirinto turquesa"],
["Ivory Snow Maze","متاهة الثلج العاجي","Labyrinthe ivoire","Laberinto marfil","Labirinto marfim"],
["Crimson Ember Maze","متاهة الجمر القرمزي","Labyrinthe cramoisi","Laberinto carmesí","Labirinto carmesim"],
["Rose Blossom Maze","متاهة زهر الورد","Labyrinthe des roses","Laberinto de rosas","Labirinto das rosas"],
["Obsidian Temple Maze","متاهة معبد السبج","Labyrinthe d'obsidienne","Laberinto de obsidiana","Labirinto de obsidiana"],
["Prism Falls Maze","متاهة شلالات المنشور","Labyrinthe prisme","Laberinto prisma","Labirinto prisma"],
["Emerald Cove Maze","متاهة الخليج الزمردي","Labyrinthe émeraude","Laberinto esmeralda","Labirinto esmeralda"],
["Violet Hollow Maze","متاهة الوادي البنفسجي","Labyrinthe violet","Laberinto violeta","Labirinto violeta"],
["Golden Castle Maze","متاهة القلعة الذهبية","Labyrinthe doré","Laberinto dorado","Labirinto dourado"],
["Aurora Sky Maze","متاهة سماء الشفق","Labyrinthe aurore","Laberinto aurora","Labirinto aurora"],
["Jade Bamboo Maze","متاهة خيزران اليشم","Labyrinthe de jade","Laberinto de jade","Labirinto de jade"],
["Ruby Garden Maze","متاهة حديقة الياقوت","Labyrinthe rubis","Laberinto rubí","Labirinto rubi"],
["Grand Maze Hall","قاعة المتاهة الكبرى","Grande salle du labyrinthe","Gran sala del laberinto","Grande sala do labirinto"]];
var WORLDS=WORLD_NAMES.map(function(n,i){
  var art=i<17?i:((i-17)*5+3)%17;
  var hues=[38,-45,72,-80,120,-130,55,-65,95,-105,150,-155,28,-38,85,-95,140];
  return {bg:"world"+(art+1)+".webp",btn:"btn-world"+(art+1)+".webp",
    hue:i<17?0:hues[i-17],music:art+1,art:art+1,
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var CHUNK_SIZES=[5,6,7,8,9,7,6,5,8,9,10,6,7,5,8,9,10,7,6,5,8,9,10,6,7,5,8,9,10,7,6,7,5,10];
var MODE_ROTATION=["keytemple","portal","ice","fog","budget","ordered","harvest","temple"];
function modeForLevel(level){
  if(level<=500)return "core";var lv=501;
  for(var i=0;i<CHUNK_SIZES.length;i++){
    if(level<lv+CHUNK_SIZES[i])return "core";lv+=CHUNK_SIZES[i];
    if(level<lv+CHUNK_SIZES[i])return MODE_ROTATION[i%MODE_ROTATION.length];
    lv+=CHUNK_SIZES[i];}
  return "core";}
var SPECIALS=["key","portal","ice","fog","oneway","golden","ordered","swift","coins","traps","twin","guardian"];
function specialsForLevel(level){
  if(level<=30)return [];
  var block=Math.floor((level-1)/30);
  if(block<=12)return [SPECIALS[block-1]];
  var a=SPECIALS[(block-13)%12],b=SPECIALS[(block-7)%12];
  return a===b?[a]:[a,b];}
function gridForLevel(level){
  if(level<=10)return {cols:7,rows:9,stars:level===1?1:2};
  if(level<=30)return {cols:9,rows:11,stars:3};
  if(level<=90)return {cols:9,rows:13,stars:3};
  if(level<=180)return {cols:11,rows:13,stars:4};
  if(level<=300)return {cols:11,rows:15,stars:4};
  if(level<=500)return {cols:13,rows:15,stars:5};
  return {cols:13,rows:17,stars:5};}
var MODE_I18N={
 core:L(["Classic Maze","Move step by step: tap the next cell or swipe. No auto-routing — choose your path, dodge traps, collect every star, then reach the exit before steps run out!"],["المتاهة الكلاسيكية","تحرك خطوة بخطوة: المس الخلية التالية أو مرّر بإصبعك. لا توجيه تلقائي — اختر طريقك بنفسك، تجنب الفخاخ، اجمع كل النجوم، ثم صل إلى الخروج قبل انتهاء الخطوات!"],["Labyrinthe classique","Avance pas à pas : touche la cellule suivante ou glisse. Aucun guidage automatique — choisis ton chemin, évite les pièges, ramasse les étoiles et sors avant la fin des pas !"],["Laberinto clásico","Avanza paso a paso: toca la celda siguiente o desliza. Sin ruta automática: elige tu camino, evita trampas, recoge las estrellas y sal antes de quedarte sin pasos."],["Labirinto clássico","Avança passo a passo: toca na célula seguinte ou desliza. Sem rota automática — escolhe o caminho, evita armadilhas, apanha as estrelas e sai antes de acabarem os passos!"]),
 keytemple:L(["Key Temple","Exclusive: two locked gates block the maze. Find each key first, then its gate opens!"],["معبد المفاتيح","حصري: بابان مقفلان يسدان المتاهة. اعثر على كل مفتاح أولا، ثم يفتح بابه!"],["Temple des clés","Exclusif : deux portes verrouillées bloquent le labyrinthe. Trouve chaque clé d'abord !"],["Templo de llaves","Exclusivo: dos puertas bloquean el laberinto. Encuentra cada llave primero."],["Templo das chaves","Exclusivo: duas portas bloqueiam o labirinto. Encontra cada chave primeiro."]),
 portal:L(["Portal Maze","Exclusive: step into a swirling portal and you appear at its twin portal!"],["متاهة البوابات","حصري: ادخل بوابة دوّارة فتظهر عند بوابتها التوأم!"],["Labyrinthe portail","Exclusif : entre dans un portail tourbillonnant et apparais à son jumeau !"],["Laberinto portal","Exclusivo: entra en un portal y aparece en su gemelo."],["Labirinto portal","Exclusivo: entra num portal e aparece no seu gémeo."]),
 ice:L(["Ice Slide Maze","Exclusive: ice corridors are slippery — the orb slides until the ice ends!"],["متاهة الانزلاق الجليدي","حصري: الممرات الجليدية زلقة — تنزلق الكرة حتى ينتهي الجليد!"],["Labyrinthe glacé","Exclusif : les couloirs de glace font glisser l'orbe jusqu'à la fin de la glace !"],["Laberinto helado","Exclusivo: los pasillos de hielo hacen deslizar el orbe."],["Labirinto gelado","Exclusivo: os corredores de gelo fazem o orbe deslizar."]),
 fog:L(["Foggy Maze","Exclusive: fog covers the maze and hints sleep. Only paths near the orb are clear!"],["المتاهة الضبابية","حصري: الضباب يغطي المتاهة والتلميحات نائمة. الممرات قرب الكرة فقط واضحة!"],["Labyrinthe brumeux","Exclusif : le brouillard couvre le labyrinthe et les indices dorment !"],["Laberinto con niebla","Exclusivo: la niebla cubre el laberinto y las pistas duermen."],["Labirinto de nevoeiro","Exclusivo: o nevoeiro cobre o labirinto e as dicas dormem."]),
 budget:L(["Step Budget","Exclusive: finish the maze in very few steps. Every walk must count!"],["ميزانية الخطوات","حصري: أنهِ المتاهة بخطوات قليلة جدا. كل مشية مهمة!"],["Budget de pas","Exclusif : termine le labyrinthe en très peu de pas !"],["Presupuesto de pasos","Exclusivo: termina el laberinto en muy pocos pasos."],["Orçamento de passos","Exclusivo: termina o labirinto em muito poucos passos."]),
 ordered:L(["Ordered Stars","Exclusive: collect the numbered stars in order — 1, then 2, then 3!"],["النجوم المرتّبة","حصري: اجمع النجوم المرقّمة بالترتيب — 1 ثم 2 ثم 3!"],["Étoiles ordonnées","Exclusif : ramasse les étoiles numérotées dans l'ordre — 1, 2, 3 !"],["Estrellas ordenadas","Exclusivo: recoge las estrellas numeradas en orden: 1, 2, 3."],["Estrelas ordenadas","Exclusivo: apanha as estrelas numeradas por ordem: 1, 2, 3."]),
 harvest:L(["Golden Harvest","Exclusive: collect every golden star too before the exit gate opens!"],["الحصاد الذهبي","حصري: اجمع كل النجوم الذهبية أيضا قبل أن يفتح باب الخروج!"],["Récolte dorée","Exclusif : ramasse aussi toutes les étoiles dorées avant la sortie !"],["Cosecha dorada","Exclusivo: recoge también todas las estrellas doradas."],["Colheita dourada","Exclusivo: apanha também todas as estrelas douradas."]),
 temple:L(["Guardian Temple","Exclusive: a red guardian patrols the maze and no hints work. If it catches you, you return to the start and lose 8 steps!"],["معبد الحارس","حصري: حارس أحمر يجول في المتاهة ولا تلميحات. إن أمسك بك عدت إلى البداية وخسرت 8 خطوات!"],["Temple du gardien","Exclusif : un gardien rouge patrouille, sans indices. S'il t'attrape, retour au départ et -8 pas !"],["Templo del guardián","Exclusivo: un guardián rojo patrulla, sin pistas. Si te atrapa, vuelves al inicio y pierdes 8 pasos."],["Templo do guardião","Exclusivo: um guardião vermelho patrulha, sem dicas. Se te apanhar, voltas ao início e perdes 8 passos."])
};
var SPECIAL_I18N={
 key:L(["Key & Gate","A locked gate blocks a corridor. Pick up the key and the gate opens."],["مفتاح وباب","باب مقفل يسد ممرا. خذ المفتاح فيفتح الباب."],["Clé et porte","Une porte verrouillée bloque un couloir. Prends la clé et elle s'ouvre."],["Llave y puerta","Una puerta bloquea un pasillo. Recoge la llave y se abre."],["Chave e porta","Uma porta bloqueia um corredor. Apanha a chave e ela abre."]),
 portal:L(["Portals","Step into a portal to appear at its twin."],["بوابات","ادخل بوابة لتظهر عند توأمها."],["Portails","Entre dans un portail pour apparaître à son jumeau."],["Portales","Entra en un portal para aparecer en su gemelo."],["Portais","Entra num portal para aparecer no gémeo."]),
 ice:L(["Ice Corridors","Ice is slippery: the orb slides until the ice ends."],["ممرات جليدية","الجليد زلق: تنزلق الكرة حتى ينتهي الجليد."],["Couloirs glacés","La glace fait glisser l'orbe jusqu'à sa fin."],["Pasillos helados","El hielo hace deslizar el orbe."],["Corredores gelados","O gelo faz o orbe deslizar."]),
 fog:L(["Fog","Fog hides distant corridors."],["ضباب","الضباب يخفي الممرات البعيدة."],["Brouillard","Le brouillard cache les couloirs lointains."],["Niebla","La niebla oculta pasillos lejanos."],["Nevoeiro","O nevoeiro esconde corredores distantes."]),
 oneway:L(["One-Way Arrows","Arrow cells can only be entered in the arrow's direction."],["أسهم اتجاه واحد","خلايا الأسهم تدخل فقط في اتجاه السهم."],["Flèches à sens unique","Les flèches ne s'entrent que dans leur direction."],["Flechas de sentido único","Las flechas solo se entran en su dirección."],["Setas de sentido único","As setas só se entram na sua direção."]),
 golden:L(["Golden Star","A golden star gives a big bonus."],["نجمة ذهبية","النجمة الذهبية تعطي مكافأة كبيرة."],["Étoile dorée","Une étoile dorée donne un gros bonus."],["Estrella dorada","Una estrella dorada da un gran bonus."],["Estrela dourada","Uma estrela dourada dá um grande bónus."]),
 ordered:L(["Ordered Stars","Collect stars in number order."],["نجوم مرتبة","اجمع النجوم بترتيب الأرقام."],["Étoiles ordonnées","Ramasse les étoiles dans l'ordre des numéros."],["Estrellas ordenadas","Recoge las estrellas en orden."],["Estrelas ordenadas","Apanha as estrelas por ordem."]),
 swift:L(["Swift Maze","Finish quickly for a coin bonus."],["متاهة سريعة","أنهِ بسرعة لمكافأة عملات."],["Labyrinthe rapide","Termine vite pour un bonus de pièces."],["Laberinto rápido","Termina rápido para un bonus."],["Labirinto rápido","Termina depressa para um bónus."]),
 coins:L(["Coin Trail","Coins in corridors give bonus points."],["درب العملات","العملات في الممرات تعطي نقاطا إضافية."],["Piste de pièces","Les pièces donnent des points bonus."],["Sendero de monedas","Las monedas dan puntos extra."],["Trilho de moedas","As moedas dão pontos extra."]),
 traps:L(["Trap Cells","Dark traps cost 6 extra steps if you step on one. Walk around them!"],["خلايا فخ","الفخاخ المظلمة تكلفك 6 خطوات إضافية إن دست عليها. دُر حولها!"],["Cellules pièges","Les pièges sombres coûtent 6 pas de plus. Contourne-les !"],["Celdas trampa","Las trampas oscuras cuestan 6 pasos extra. ¡Rodéalas!"],["Células armadilha","As armadilhas escuras custam 6 passos extra. Contorna-as!"]),
 twin:L(["Twin Gates","Two keys, two gates."],["بابان توأمان","مفتاحان وبابان."],["Portes jumelles","Deux clés, deux portes."],["Puertas gemelas","Dos llaves, dos puertas."],["Portas gémeas","Duas chaves, duas portas."]),
 guardian:L(["Maze Guardian","A red guardian patrols. If it catches you: back to start, -8 steps."],["حارس المتاهة","حارس أحمر يجول. إن أمسك بك: عدت للبداية وخسرت 8 خطوات."],["Gardien du labyrinthe","Un gardien rouge patrouille. S'il t'attrape : retour au départ, -8 pas."],["Guardián del laberinto","Un guardián rojo patrulla. Si te atrapa: al inicio, -8 pasos."],["Guardião do labirinto","Um guardião vermelho patrulha. Se te apanhar: ao início, -8 passos."])
};
var EXTRA_I18N={
 exclusive:L("Ultimate exclusive","حصري Ultimate","Exclusif Ultimate","Exclusivo Ultimate","Exclusivo Ultimate"),
 score:L("Stars","النجوم","Étoiles","Estrellas","Estrelas"),
 target:L("Stars","النجوم","Étoiles","Estrellas","Estrelas"),
 movesLeft:L("Steps","الخطوات","Pas","Pasos","Passos"),
 time:L("Time","الوقت","Temps","Tiempo","Tempo"),
 coach1:L("Tap the glowing next cell — step by step to the star!","المس الخلية المتوهجة التالية — خطوة بخطوة نحو النجمة!","Touche la cellule brillante, pas à pas !","Toca la celda brillante, paso a paso.","Toca na célula brilhante, passo a passo!"),
 coach2:L("Now step by step to the exit gate!","الآن خطوة بخطوة إلى باب الخروج!","Maintenant, pas à pas vers la sortie !","Ahora, paso a paso a la salida.","Agora, passo a passo até à saída!"),
 guide2:L("Tap the next cell or swipe to move. You choose the path — collect stars, then exit.","المس الخلية التالية أو مرّر للتحرك. أنت تختار الطريق — اجمع النجوم ثم اخرج.","Touche la cellule suivante ou glisse. Tu choisis le chemin.","Toca la celda siguiente o desliza. Tú eliges el camino.","Toca na célula seguinte ou desliza. Tu escolhes o caminho."),
 coachWrong:L("Tap the glowing target!","المس الهدف المتوهج!","Touche la cible brillante !","Toca el objetivo brillante.","Toca no alvo brilhante!"),
 wallMsg:L("That is a wall — step into a corridor.","هذا جدار — ادخل ممرا.","C'est un mur — entre dans un couloir.","Eso es una pared.","Isso é uma parede."),
 farMsg:L("Too far! Tap a cell next to the orb, or swipe.","بعيد! المس خلية بجوار الكرة أو مرّر بإصبعك.","Trop loin ! Touche une cellule voisine ou glisse.","¡Lejos! Toca una celda vecina o desliza.","Longe! Toca numa célula vizinha ou desliza."),
 trapMsg:L("Trap! -6 steps","فخ! -6 خطوات","Piège ! -6 pas","¡Trampa! -6 pasos","Armadilha! -6 passos"),
 guardianMsg:L("Caught! Back to start, -8 steps","أمسك بك الحارس! عدت للبداية، -8 خطوات","Attrapé ! Retour au départ, -8 pas","¡Atrapado! Al inicio, -8 pasos","Apanhado! Ao início, -8 passos"),
 timeOut:L("Time is up!","انتهى الوقت!","Temps écoulé !","¡Se acabó el tiempo!","Acabou o tempo!"),
 noUndo:L("No undos left.","لا تراجع متبقٍّ.","Plus d'annulations.","Sin deshacer.","Sem anulações."),
 exitLocked:L("Collect every star first!","اجمع كل النجوم أولا!","Ramasse d'abord toutes les étoiles !","Recoge primero todas las estrellas.","Apanha primeiro todas as estrelas!"),
 gateLocked:L("Locked! Find the key first.","مقفل! اعثر على المفتاح أولا.","Verrouillé ! Trouve la clé.","¡Bloqueado! Busca la llave.","Bloqueado! Encontra a chave."),
 starMsg:L("Star collected!","جمعت نجمة!","Étoile ramassée !","¡Estrella recogida!","Estrela apanhada!"),
 goldenMsg:L("Golden star!","نجمة ذهبية!","Étoile dorée !","¡Estrella dorada!","Estrela dourada!"),
 keyMsg:L("Key found — gate open!","وجدت المفتاح — فتح الباب!","Clé trouvée — porte ouverte !","¡Llave encontrada!","Chave encontrada!"),
 portalMsg:L("Portal!","بوابة!","Portail !","¡Portal!","Portal!"),
 coinMsg:L("Coins!","عملات!","Pièces !","¡Monedas!","Moedas!"),
 noMoves:L("Out of steps!","انتهت الخطوات!","Plus de pas !","¡Sin pasos!","Sem passos!"),
 tryAgain:L("Try again","حاول مجددا","Réessaie","Inténtalo otra vez","Tenta outra vez"),
 shuffle:L("Guide","إرشاد","Guide","Guía","Guia"),
 shuffleForbidden:L("No guide in this temple.","لا إرشاد في هذا المعبد.","Pas de guide ici.","Sin guía aquí.","Sem guia aqui."),
 noShuffle:L("No guides left.","لا إرشاد متبقٍّ.","Plus de guides.","Sin guías.","Sem guias."),
 shuffleMsg:L("Next 3 steps glow — the rest is yours!","الخطوات الثلاث التالية متوهجة — والباقي عليك!","Les 3 prochains pas brillent — le reste est à toi !","Los próximos 3 pasos brillan: ¡el resto es tuyo!","Os próximos 3 passos brilham — o resto é contigo!"),
 hintForbidden:L("Hints sleep here.","التلميحات نائمة هنا.","Les indices dorment ici.","Las pistas duermen aquí.","As dicas dormem aqui."),
 hintNone:L("No hint needed.","لا حاجة لتلميح.","Pas d'indice nécessaire.","Sin pista necesaria.","Sem dica necessária."),
 cell:L("Corridor","ممر","Couloir","Pasillo","Corredor")};
function cloneGrid(g){return g.slice();}
function idx(cols,x,y){return y*cols+x;}
function xy(cols,i){return [i%cols,Math.floor(i/cols)];}
var DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function has(board,sp){return board.specials.indexOf(sp)>=0;}
function isOrdered(board){return board.mode==="ordered"||has(board,"ordered");}
function isFog(board){return board.mode==="fog"||has(board,"fog");}
function newState(board){
  return {pos:board.start,starsGot:0,starFlags:board.stars.map(function(){return false;}),
    keys:{},goldenGot:0,goldenFlags:(board.golden||[]).map(function(){return false;}),
    coinsGot:0,coinFlags:(board.coins||[]).map(function(){return false;}),
    score:0,movesUsed:0,turns:0,rngState:board.rngState||1};}
function cloneState(s){
  return {pos:s.pos,starsGot:s.starsGot,starFlags:s.starFlags.slice(),
    keys:Object.assign({},s.keys),goldenGot:s.goldenGot,goldenFlags:s.goldenFlags.slice(),
    coinsGot:s.coinsGot,coinFlags:s.coinFlags.slice(),score:s.score,
    movesUsed:s.movesUsed,turns:s.turns||0,rngState:s.rngState};}
function gateAt(board,i){for(var k=0;k<board.gates.length;k++)if(board.gates[k].i===i)return board.gates[k];return null;}
function guardianPos(board,turns){
  var p=board.patrol||[];if(p.length<2)return -1;
  var period=2*(p.length-1),t=((turns%period)+period)%period;
  return t<p.length?p[t]:p[period-t];}
function starsDone(state,board){return state.starsGot>=board.stars.length;}
function goldenDone(state,board){return board.mode!=="harvest"||state.goldenGot>=(board.golden||[]).length;}
function isWon(state,board){return state.pos===board.exit&&starsDone(state,board)&&goldenDone(state,board);}
function passable(board,state,i,dir){
  if(i<0||i>=board.walls.length||board.walls[i])return false;
  var g=gateAt(board,i);
  if(g&&!state.keys[g.color])return false;
  if(i===board.exit&&!(starsDone(state,board)&&goldenDone(state,board)))return false;
  var ow=board.oneway[i];
  if(ow!==undefined&&dir!==undefined&&ow!==dir)return false;
  return true;}
function transition(board,state,from,dir,collect){
  var cols=board.cols,p=xy(cols,from),x=p[0]+DIRS[dir][0],y=p[1]+DIRS[dir][1];
  if(x<0||y<0||x>=cols||y>=board.rows)return null;
  var i=idx(cols,x,y);
  if(!passable(board,state,i,dir))return null;
  var cells=[i],cur=i,guard=0;
  if(collect)collect(cur);
  while(board.ice.indexOf(cur)>=0&&guard++<40){
    var q=xy(cols,cur),nx=q[0]+DIRS[dir][0],ny=q[1]+DIRS[dir][1];
    if(nx<0||ny<0||nx>=cols||ny>=board.rows)break;
    var ni=idx(cols,nx,ny);
    if(!passable(board,state,ni,dir))break;
    cur=ni;cells.push(cur);
    if(collect)collect(cur);
  }
  var pi=board.portals.indexOf(cur);
  if(pi>=0){
    var pair=board.portals[pi%2===0?pi+1:pi-1];
    if(pair!==undefined&&pair!==cur){cur=pair;cells.push(cur);if(collect)collect(cur);}
  }
  return {pos:cur,cells:cells};}
function collectAt(board,state,i,ev){
  board.stars.forEach(function(s,k){
    if(s===i&&!state.starFlags[k]){
      if(isOrdered(board)&&k!==state.starsGot)return;
      state.starFlags[k]=true;state.starsGot++;state.score+=100;ev.stars++;}});
  (board.golden||[]).forEach(function(s,k){
    if(s===i&&!state.goldenFlags[k]){state.goldenFlags[k]=true;state.goldenGot++;state.score+=250;ev.golden++;}});
  (board.coins||[]).forEach(function(s,k){
    if(s===i&&!state.coinFlags[k]){state.coinFlags[k]=true;state.coinsGot++;state.score+=20;ev.coins++;}});
  board.keys.forEach(function(kk){
    if(kk.i===i&&!state.keys[kk.color]){state.keys[kk.color]=true;state.score+=50;ev.keys++;}});}
function applyStep(state,board,dir){
  var prev=state.pos,ev={stars:0,golden:0,coins:0,keys:0,portal:false,trap:false,guardian:false,path:[],points:0};
  var tr=transition(board,state,prev,dir,function(c){collectAt(board,state,c,ev);});
  if(!tr)return null;
  ev.path=tr.cells;ev.portal=tr.cells.some(function(c){return board.portals.indexOf(c)>=0;});
  var cost=tr.cells.length;
  tr.cells.forEach(function(c){if(board.traps.indexOf(c)>=0){cost+=6;ev.trap=true;}});
  state.pos=tr.pos;state.turns=(state.turns||0)+1;
  var gNow=guardianPos(board,state.turns),gPrev=guardianPos(board,state.turns-1);
  if(gNow>=0&&(state.pos===gNow||(prev===gNow&&state.pos===gPrev))){
    ev.guardian=true;cost+=8;state.pos=board.start;ev.path=tr.cells.concat([board.start]);}
  state.movesUsed+=cost;ev.cost=cost;
  ev.points=ev.stars*100+ev.golden*250+ev.coins*20+ev.keys*50;
  return ev;}
function applyTap(state,board,dest){
  var a=xy(board.cols,state.pos),b=xy(board.cols,dest);
  for(var d=0;d<4;d++)if(a[0]+DIRS[d][0]===b[0]&&a[1]+DIRS[d][1]===b[1])
    return applyStep(state,board,d);
  return null;}
function stateKey(board,s){
  var km=0;board.keys.forEach(function(k){if(s.keys[k.color])km|=1<<k.color;});
  var gm=0;(board.golden||[]).forEach(function(g,i){if(s.goldenFlags[i])gm|=1<<i;});
  var sm=isOrdered(board)?s.starsGot:s.starFlags.reduce(function(a,f,i){return a+(f?1<<i:0);},0);
  var period=(board.patrol&&board.patrol.length>1)?2*(board.patrol.length-1):1;
  return s.pos+"|"+sm+"|"+km+"|"+gm+"|"+((s.turns||0)%period);}
/* Dijkstra over exact rules: optimal step cost incl. trap/guardian
   penalties, ice slides, portals, keys, ordered/golden objectives. */
function solveTo(board,state,isGoal){
  var heap=[{cost:0,s:cloneState(state),dirs:[],cells:[]}];
  var seen={};seen[stateKey(board,state)]=0;
  function push(n){heap.push(n);var i=heap.length-1;
    while(i>0){var p=(i-1)>>1;if(heap[p].cost<=heap[i].cost)break;
      var t=heap[p];heap[p]=heap[i];heap[i]=t;i=p;}}
  function pop(){var top=heap[0],last=heap.pop();
    if(heap.length){heap[0]=last;var i=0;
      for(;;){var l=2*i+1,r=l+1,m=i;
        if(l<heap.length&&heap[l].cost<heap[m].cost)m=l;
        if(r<heap.length&&heap[r].cost<heap[m].cost)m=r;
        if(m===i)break;var t=heap[m];heap[m]=heap[i];heap[i]=t;i=m;}}
    return top;}
  var guard=0;
  while(heap.length&&guard++<400000){
    var node=pop();
    if(isGoal(node.s))return {dirs:node.dirs,cells:node.cells,cost:node.cost,state:node.s};
    if(seen[stateKey(board,node.s)]<node.cost)continue;
    for(var d=0;d<4;d++){
      var s2=cloneState(node.s),ev=applyStep(s2,board,d);
      if(!ev)continue;
      var c2=node.cost+ev.cost,k=stateKey(board,s2);
      if(seen[k]!==undefined&&seen[k]<=c2)continue;
      seen[k]=c2;
      push({cost:c2,s:s2,dirs:node.dirs.concat([d]),cells:node.cells.concat(ev.path)});}}
  return null;}
function findPath(board,state,dest){
  var r=solveTo(board,state,function(s){return s.pos===dest;});
  return r?{cells:r.cells,dirs:r.dirs,cost:r.cost}:null;}
function objectives(board,state){
  var list=[];
  if(isOrdered(board)){
    if(state.starsGot<board.stars.length)list.push(board.stars[state.starsGot]);
  }else board.stars.forEach(function(s,k){if(!state.starFlags[k])list.push(s);});
  if(board.mode==="harvest")(board.golden||[]).forEach(function(s,k){if(!state.goldenFlags[k])list.push(s);});
  return list;}
function hintPath(board,state){
  var r=solveTo(board,state,function(s){return isWon(s,board);});
  return r?r.cells:null;}
function hintDest(board,state){
  var cells=hintPath(board,state);
  return cells&&cells.length?cells[0]:board.exit;}
function solve(board){
  var state=newState(board);
  var r=solveTo(board,state,function(s){return isWon(s,board);});
  if(!r)return null;
  return {moves:r.dirs,movesUsed:r.cost,score:r.state.score};}
function solveCheck(board){return solve(board);}
function carveMaze(cols,rows,rand,braidN){
  var walls=[];for(var i=0;i<cols*rows;i++)walls.push(true);
  var stack=[[1,1]];walls[idx(cols,1,1)]=false;
  while(stack.length){
    var cur=stack[stack.length-1],opts=[];
    DIRS.forEach(function(d){
      var nx=cur[0]+d[0]*2,ny=cur[1]+d[1]*2;
      if(nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&walls[idx(cols,nx,ny)])opts.push([nx,ny,d]);});
    if(!opts.length){stack.pop();continue;}
    var pick=opts[Math.floor(rand()*opts.length)];
    walls[idx(cols,cur[0]+pick[2][0],cur[1]+pick[2][1])]=false;
    walls[idx(cols,pick[0],pick[1])]=false;
    stack.push([pick[0],pick[1]]);}
  var braid=[];
  for(var b=0;b<(braidN===undefined?cols*rows/14:braidN);b++){
    var x=1+Math.floor(rand()*(cols-2)),y=1+Math.floor(rand()*(rows-2));
    if((x%2===0)!==(y%2===0)&&walls[idx(cols,x,y)]){
      walls[idx(cols,x,y)]=false;braid.push(idx(cols,x,y));}}
  walls.braid=braid;
  return walls;}
function distMap(board,from,avoid){
  var dist={},q=[from];dist[from]=0;
  while(q.length){var cur=q.shift(),p=xy(board.cols,cur);
    for(var d=0;d<4;d++){var nx=p[0]+DIRS[d][0],ny=p[1]+DIRS[d][1];
      if(nx<0||ny<0||nx>=board.cols||ny>=board.rows)continue;
      var ni=idx(board.cols,nx,ny);
      if(board.walls[ni]||dist[ni]!==undefined||ni===avoid)continue;
      dist[ni]=dist[cur]+1;q.push(ni);}}
  return dist;}
function buildBoard(level,attempt){
  var g=gridForLevel(level),rand=rng(level*7919+attempt*104729+13);
  var braidN=level<=10?3:level<=30?4:level<=120?3:level<=500?2:1;
  var walls=carveMaze(g.cols,g.rows,rand,braidN);
  var board={level:level,world:Math.floor((level-1)/30),cols:g.cols,rows:g.rows,
    walls:walls,grid:walls,mode:modeForLevel(level),specials:specialsForLevel(level),
    start:idx(g.cols,1,g.rows-2),exit:idx(g.cols,g.cols-2,1),
    stars:[],keys:[],gates:[],portals:[],ice:[],oneway:{},golden:[],coins:[],traps:[],patrol:[],
    rngState:level*31+attempt+7,guides:2};
  var floors=[];
  walls.forEach(function(w,i){if(!w&&i!==board.start&&i!==board.exit)floors.push(i);});
  var dist=distMap(board,board.start,-1);
  function degree(i){var p=xy(g.cols,i),n=0;
    DIRS.forEach(function(d){var nx=p[0]+d[0],ny=p[1]+d[1];
      if(nx>=0&&ny>=0&&nx<g.cols&&ny<g.rows&&!walls[idx(g.cols,nx,ny)])n++;});
    return n;}
  var sorted=floors.slice().sort(function(a,b){
    var da=degree(a)===1?1000:0,db=degree(b)===1?1000:0;
    return (db+(dist[b]||0))-(da+(dist[a]||0));});
  var chosen=[],guard=0;
  while(chosen.length<g.stars&&guard++<300){
    var c=sorted[Math.floor(rand()*Math.min(sorted.length,level<=30?20:14))];
    if(chosen.indexOf(c)>=0)continue;
    var ok=true;
    chosen.forEach(function(o){var a=xy(g.cols,c),b=xy(g.cols,o);
      if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<3)ok=false;});
    if(ok)chosen.push(c);}
  if(chosen.length<g.stars)return null;
  board.stars=chosen;
  var used={};used[board.start]=1;used[board.exit]=1;
  chosen.forEach(function(c){used[c]=1;});
  function freeCells(){return floors.filter(function(i){return !used[i];});}
  function pickFree(n){
    var pool=freeCells(),out=[];
    while(pool.length&&out.length<n){
      var i=pool.splice(Math.floor(rand()*pool.length),1)[0];
      out.push(i);used[i]=1;}
    return out;}
  var wantKeys=(board.mode==="keytemple"||has(board,"twin"))?2:(has(board,"key")?1:0);
  for(var kk=0;kk<wantKeys;kk++){
    var probe=Object.assign({},board,{stars:[]});
    var route=findPath(probe,newState(probe),board.exit);
    var placed=false;
    if(route){
      var cells=route.cells;
      for(var t=0;t<30&&!placed;t++){
        var gi=cells[Math.floor(cells.length*(0.35+rand()*0.4))];
        if(gi===undefined||used[gi])continue;
        var reach=distMap(board,board.start,gi);
        var keyPool=freeCells().filter(function(i){return reach[i]!==undefined&&i!==gi;});
        if(!keyPool.length)continue;
        var ki=keyPool[Math.floor(rand()*keyPool.length)];
        board.gates.push({i:gi,color:kk});board.keys.push({i:ki,color:kk});
        used[gi]=1;used[ki]=1;placed=true;}
    }
    if(!placed)return null;
  }
  if(board.mode==="portal"||has(board,"portal"))
    board.portals=pickFree(board.mode==="portal"?4:2);
  if(board.mode==="ice"||has(board,"ice"))
    board.ice=pickFree(Math.round(floors.length*0.13));
  if(has(board,"oneway")){
    /* one-way only on braid shortcut cells: main route stays open */
    var pool=(walls.braid||[]).filter(function(i){return !used[i];});
    for(var ow=0;ow<Math.min(4,pool.length);ow++){
      var cell=pool.splice(Math.floor(rand()*pool.length),1)[0];
      var cp=xy(g.cols,cell);
      /* direction along the corridor axis of the shortcut */
      board.oneway[cell]=(cp[0]%2===0)?(rand()<0.5?0:1):(rand()<0.5?2:3);
      used[cell]=1;}
    if(!Object.keys(board.oneway).length)return null;
  }
  if(board.mode==="harvest")board.golden=pickFree(3);
  else if(has(board,"golden"))board.golden=pickFree(1);
  if(has(board,"coins"))board.coins=pickFree(6);
  if(has(board,"traps")||level>300){
    var nTraps=has(board,"traps")?(level>500?6:4):3;
    var trapPool=freeCells().filter(function(i){return (dist[i]||0)>4;});
    while(board.traps.length<nTraps&&trapPool.length){
      var ti=trapPool.splice(Math.floor(rand()*trapPool.length),1)[0];
      board.traps.push(ti);used[ti]=1;}
  }
  if(board.mode==="temple"||has(board,"guardian")){
    /* short back-and-forth patrol on a corridor far from start,
       never on start/exit/star/key cells; timing is the challenge */
    var cand=freeCells().filter(function(i){return (dist[i]||0)>8;});
    var placed=false;
    for(var gt=0;gt<40&&!placed&&cand.length;gt++){
      var a0=cand[Math.floor(rand()*cand.length)];
      var dm=distMap(board,a0,-1);
      var far=Object.keys(dm).map(Number).filter(function(i){
        return dm[i]>=4&&dm[i]<=7&&!used[i]&&i!==board.start&&i!==board.exit;});
      if(!far.length)continue;
      var b0=far[Math.floor(rand()*far.length)];
      var probe2=Object.assign({},board,{stars:[],gates:[],keys:[],traps:[],patrol:[]});
      var st2=newState(probe2);st2.pos=a0;
      var route2=findPath(probe2,st2,b0);
      if(!route2||route2.cells.length<4)continue;
      var patrol=[a0].concat(route2.cells);
      if(patrol.some(function(i){return used[i]&&i!==a0;}))continue;
      board.patrol=patrol;placed=true;}
    if(!placed)return null;
  }
  board.target=board.stars.length;
  return board;}
function finishBoard(board,level){
  var sol=solve(board);
  if(!sol)return null;
  board.par=sol.movesUsed;
  var slack=board.mode==="budget"?3:level<=2?Math.max(14,sol.movesUsed):
    level<=10?Math.round(sol.movesUsed*0.6)+6:
    level<=30?Math.round(sol.movesUsed*0.4)+5:
    level<=120?Math.round(sol.movesUsed*0.25)+4:
    level<=500?Math.round(sol.movesUsed*0.18)+4:
    board.mode==="temple"?Math.round(sol.movesUsed*0.2)+6:
    Math.round(sol.movesUsed*0.12)+3;
  board.moves=sol.movesUsed+slack;
  board.parTime=Math.round(sol.movesUsed*0.9)+15;
  board.timeLimit=has(board,"swift")?Math.round(sol.movesUsed*0.9)+12:
    board.mode==="budget"?Math.round(sol.movesUsed*1.1)+15:
    level>700?Math.round(sol.movesUsed*1.6)+25:0;
  return board;}
function generate(level){
  if(level===1){
    var rows=["#######","#....X#","#.###.#","#...#.#","###.#.#","#S..#*#","#.....#","#######"];
    var cols=7,walls=[],start=0,exit=0,star=0;
    rows.forEach(function(r,y){r.split("").forEach(function(ch,x){
      walls.push(ch==="#");
      if(ch==="S")start=idx(cols,x,y);
      if(ch==="X")exit=idx(cols,x,y);
      if(ch==="*")star=idx(cols,x,y);});});
    var b={level:1,world:0,cols:cols,rows:rows.length,walls:walls,grid:walls,
      mode:"core",specials:[],start:start,exit:exit,stars:[star],
      keys:[],gates:[],portals:[],ice:[],oneway:{},golden:[],coins:[],traps:[],patrol:[],
      rngState:7,guides:2,target:1};
    return finishBoard(b,1);}
  for(var attempt=0;attempt<80;attempt++){
    var board=buildBoard(level,attempt);
    if(!board)continue;
    var done=finishBoard(board,level);
    if(done)return done;}
  throw new Error("generate failed "+level);}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,SPECIALS:SPECIALS,
    specialsForLevel:specialsForLevel,gridForLevel:gridForLevel,
    modeForLevel:modeForLevel,CHUNK_SIZES:CHUNK_SIZES,
    MODE_ROTATION:MODE_ROTATION,MODE_I18N:MODE_I18N,
    SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N,
    solveCheck:solveCheck,applyTap:applyTap,applyStep:applyStep,findPath:findPath,hintPath:hintPath,guardianPos:guardianPos,
    hintDest:hintDest,newState:newState,cloneState:cloneState,
    cloneGrid:cloneGrid,isWon:isWon,isFog:isFog,isOrdered:isOrdered,
    gateAt:gateAt,objectives:objectives};
  return;}

/* ---------------- browser game ---------------- */
var CFG=window.NOVAMAZE_CONFIG||{};
var I18N=window.NOVAMAZE_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novamaze-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novamaze")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novamaze",JSON.stringify(store));}catch(e){}}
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
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaMaze Tales")+'</h2>'+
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
    ((board?board.level:store.level)<=10?'<button class="aq-btn" id="aq-buy-par" type="button">'+icon("star")+t("parBonus")+" · 15</button>":"")+
    '<button class="aq-btn" id="aq-gem-coins" type="button">'+icon("gem")+t("gemCoins")+"</button>"+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
  var bh=$("aq-buy-hints");if(bh)bh.onclick=function(){if((board?board.level:store.level)>10){showWallet();return;}
    if(store.coins<60){showWallet(t("notEnough"));return;}
    store.coins-=60;store.hints+=3;save();sfx("unlock");showWallet(t("gotHints"));};
  var bp=$("aq-buy-par");if(bp)bp.onclick=function(){if((board?board.level:store.level)>10){showWallet();return;}
    if(!started||won){showWallet(t("parBonusNote"));return;}
    if(parBonus>0){showWallet(t("parBonusNote"));return;}
    if(store.coins<15){showWallet(t("notEnough"));return;}
    store.coins-=15;parBonus=5;save();sfx("unlock");showWallet(t("parBonusNote"));};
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
  if(!started||store.muted||paused||!audio()||window.NOVAMAZE_ASSETS)return;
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
    if(!musicFailed&&!window.NOVAMAZE_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",slide:"sfx-flow.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",rotate:"sfx-rotate.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVAMAZE_ASSETS&&SFXMAP[name]){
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

function asset(name){if(window.NOVAMAZE_ASSETS&&window.NOVAMAZE_ASSETS[name])return window.NOVAMAZE_ASSETS[name];return (CFG.assetBase||"assets/")+name;}
var state=null,elapsed=0,lastTick=0,toastMsg="",toastTimer=null,
    guidesLeft=3,introOpen=false,helpTimer=null,guideShown=false,
    lockInput=false,hintGlow=[],guidePath=[],animPos=-1,undosLeft=3,swipeStart=null;
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
root.style.setProperty("--btn-img","url('"+asset(WORLDS[0].btn)+"')");
function modePair(){var m=MODE_I18N[board.mode];return m[lang]||m.en;}
function specialPairs(){
  return board.specials.map(function(sp){
    var s=SPECIAL_I18N[sp];return s[lang]||s.en;});}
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
    '<p class="ns-intro-special"><b>'+t("target")+" "+board.stars.length+
    '</b> · '+board.moves+" "+t("movesLeft")+'</p>'+
    '<button class="aq-btn aq-btn-main ns-intro-start" id="ns-start" type="button">'+
    icon("play")+t("play")+'</button></div>';}
function showIntro(){
  introOpen=true;paused=true;
  var ov=$("ns-intro");ov.innerHTML=introHtml();ov.hidden=false;
  $("ns-start").onclick=function(){
    ov.hidden=true;introOpen=false;paused=false;lastTick=Date.now();
    sfx("click");render();};}
function showHelp(){
  var ov=$("ns-help");
  ov.innerHTML='<div class="ns-help-card">'+introHtml().replace(
    /<button class="aq-btn aq-btn-main ns-intro-start"[\s\S]*?<\/button>/,"")+'</div>';
  ov.hidden=false;
  if(helpTimer)clearTimeout(helpTimer);
  helpTimer=setTimeout(function(){ov.hidden=true;},4500);
  ov.onclick=function(){ov.hidden=true;if(helpTimer)clearTimeout(helpTimer);};}
function loadLevel(level,skipIntro){
  hideOverlay(); /* win-card Next must not cover next intro (NovaPop lesson) */
  board=generate(level);
  state=newState(board);
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;
  celebrating=false;elapsed=0;guidesLeft=board.level<=10?(board.guides||2):0;undosLeft=3;lockInput=false;
  hintGlow=[];guidePath=[];animPos=-1;toastMsg="";
  guideShown=level===2;
  if(winTimer){clearTimeout(winTimer);winTimer=null;}
  var wb=$("aq-winbar");if(wb)wb.hidden=true;
  root.classList.remove("aq-celebrating");
  root.classList.toggle("ns-timed",!!board.timeLimit);
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVAMAZE_ASSETS||window.NOVAMAZE_ASSETS[btnName])
    root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  buildBoardDom();updateActionButton();render();
  if(!skipIntro)showIntro();}
function buildBoardDom(){
  var b=$("aq-board");b.innerHTML="";
  b.className="aq-board nmaze-board"+(isFog(board)?" nmaze-fog":"");
  b.style.setProperty("--cols",board.cols);
  b.style.setProperty("--rows",board.rows);
  b.style.aspectRatio=board.cols+" / "+board.rows;
  for(var i=0;i<board.walls.length;i++){
    (function(idx){
      var cell=document.createElement("button");
      cell.type="button";cell.className="nmaze-cell";cell.dataset.i=idx;
      cell.setAttribute("aria-label",t("cell")+" "+(idx+1));
      cell.innerHTML='<span class="nmaze-tile"><img alt="" draggable="false"></span>'+
        '<span class="nmaze-entity"></span><span class="nmaze-badge"></span>';
      cell.addEventListener("click",function(){tapCell(idx);});
      b.appendChild(cell);})(i);}
  var tp=$("ns-target");
  if(tp){tp.innerHTML='<img src="'+asset(WORLDS[board.world].bg)+'" alt="">';
    tp.classList.remove("ns-target-hidden");}}
function cellEl(i){return $("aq-board").querySelector('.nmaze-cell[data-i="'+i+'"]');}
function fmtTime(sec){sec=Math.floor(sec);
  return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");}
function coachDest(){
  if(board.level!==1||won)return -1;
  var cells=hintPath(board,state);
  return cells&&cells.length?cells[0]:-1;}
function stepsLeft(){return board.moves+parBonus-state.movesUsed;}
function entityHtml(i){
  var pos=animPos>=0?animPos:state.pos;
  if(i===pos)return '<img src="'+asset("orb.webp")+'" alt="">';
  if(i===guardianPos(board,state.turns||0))
    return '<img class="nmaze-guardian" src="'+asset("orb.webp")+'" alt="">';
  var si=board.stars.indexOf(i);
  if(si>=0&&!state.starFlags[si]){
    var locked=isOrdered(board)&&si!==state.starsGot;
    return '<img class="'+(locked?"nmaze-star-locked":"nmaze-star-next")+
      '" src="'+asset("star.webp")+'" alt="">';}
  if(board.traps.indexOf(i)>=0)return '<span class="nmaze-trap-mark">✖</span>';
  var gi=(board.golden||[]).indexOf(i);
  if(gi>=0&&!state.goldenFlags[gi])
    return '<img class="nmaze-golden" src="'+asset("star.webp")+'" alt="">';
  if(i===board.exit)return '<img src="'+asset("gate.webp")+'" alt="">';
  var gate=gateAt(board,i);
  if(gate&&!state.keys[gate.color])
    return '<img src="'+asset("gate.webp")+'" alt="">';
  for(var k=0;k<board.keys.length;k++)
    if(board.keys[k].i===i&&!state.keys[board.keys[k].color])
      return '<img src="'+asset("key.webp")+'" alt="">';
  if(board.portals.indexOf(i)>=0)
    return '<img src="'+asset("portal.webp")+'" alt="">';
  var ci=(board.coins||[]).indexOf(i);
  if(ci>=0&&!state.coinFlags[ci])return icon("coin","nmaze-coin");
  if(board.oneway[i]!==undefined)
    return '<span class="nmaze-arrow" style="transform:rotate('+
      ([0,180,90,270][board.oneway[i]])+'deg)">➤</span>';
  return "";}
function render(){
  if(!board||!state)return;
  if($("aq-board").children.length!==board.walls.length)buildBoardDom();
  var b=$("aq-board");
  b.style.setProperty("--cols",board.cols);
  b.style.setProperty("--rows",board.rows);
  b.style.aspectRatio=board.cols+" / "+board.rows;
  var coach=coachDest(),pos=animPos>=0?animPos:state.pos;
  var px=pos%board.cols,py=Math.floor(pos/board.cols);
  board.walls.forEach(function(wall,i){
    var el=cellEl(i);if(!el)return;
    var img=el.querySelector(".nmaze-tile img");
    var src=asset(wall?"wall.webp":"floor.webp");
    if(img.getAttribute("src")!==src)img.setAttribute("src",src);
    el.classList.toggle("nmaze-wall",wall);
    el.classList.toggle("nmaze-ice",board.ice.indexOf(i)>=0);
    el.classList.toggle("nmaze-trap",board.traps.indexOf(i)>=0);
    el.classList.toggle("nmaze-coach",i===coach);
    el.classList.toggle("nmaze-dim",coach>=0&&i!==coach&&i!==pos);
    el.classList.toggle("nmaze-hinted",hintGlow.indexOf(i)>=0);
    el.classList.toggle("nmaze-guide",guidePath.indexOf(i)>=0);
    el.classList.toggle("nmaze-player",i===pos);
    var far=false;
    if(isFog(board)){
      var cx=i%board.cols,cy=Math.floor(i/board.cols);
      far=Math.abs(cx-px)+Math.abs(cy-py)>3&&i!==guardianPos(board,state.turns||0);}
    el.classList.toggle("nmaze-fogged",far);
    var ent=el.querySelector(".nmaze-entity"),html=entityHtml(i);
    if(ent.innerHTML!==html)ent.innerHTML=html;});
  $("aq-flow").textContent=t("score")+" "+state.starsGot+" / "+board.stars.length+
    (board.mode==="harvest"?" · ★ "+state.goldenGot+"/"+(board.golden||[]).length:"");
  $("aq-moves").textContent=t("movesLeft")+": "+Math.max(0,stepsLeft());
  var tm=$("aq-time");if(tm)tm.textContent=board.timeLimit?fmtTime(Math.max(0,board.timeLimit-elapsed)):fmtTime(elapsed);
  var hints=$("aq-hints");if(hints)hints.textContent="("+store.hints+")";
  var hb=$("aq-hint");if(hb)hb.classList.toggle("aq-btn-off",board.level>10);
  var pill=$("ns-pill");
  if(coach>=0){pill.textContent=state.starsGot<board.stars.length?t("coach1"):t("coach2");pill.hidden=false;}
  else if(toastMsg){pill.textContent=toastMsg;pill.hidden=false;}
  else if(guideShown&&state.movesUsed===0){pill.textContent=t("guide2");pill.hidden=false;}
  else pill.hidden=true;
  refreshWallet();}
function toast(msg){toastMsg=msg;render();
  if(toastTimer)clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){toastMsg="";render();},2400);}
function snapshot(){undoStack.push(cloneState(state));
  if(undoStack.length>300)undoStack.shift();}
function undoMove(){
  if(undosLeft<=0){toast(t("noUndo"));sfx("locked");return;}
  var s=undoStack.pop();if(!s||lockInput)return;undosLeft--;
  state=s;moves=state.movesUsed;hintGlow=[];guidePath=[];animPos=-1;
  sfx("click");render();}
function shake(i){var el=cellEl(i);if(!el)return;
  el.classList.remove("nmaze-shake");void el.offsetWidth;
  el.classList.add("nmaze-shake");}
function failSteps(){
  paused=true;sfx("locked");
  showOverlay("<h3>"+t("noMoves")+"</h3>"+
    "<p>"+t("score")+" "+state.starsGot+" / "+board.stars.length+"</p>"+
    '<button class="aq-btn aq-btn-main" id="ns-retry" type="button">'+
    t("tryAgain")+"</button>"+
    (undosLeft>0?'<button class="aq-btn" id="ns-fail-undo" type="button">'+
    t("undo")+" ("+undosLeft+")</button>":""));
  $("ns-retry").onclick=function(){hideOverlay();loadLevel(board.level,true);};
  var fu=$("ns-fail-undo");
  if(fu)fu.onclick=function(){hideOverlay();paused=false;undoMove();};}
function moveDir(dir){
  if(paused||won||celebrating||introOpen||lockInput)return;
  var probe=cloneState(state),ev0=applyStep(probe,board,dir);
  if(!ev0){sfx("locked");shake(state.pos);return;}
  var coach=coachDest();
  if(coach>=0&&ev0.path[0]!==coach){toast(t("coachWrong"));sfx("locked");return;}
  snapshot();guideShown=false;hintGlow=[];guidePath=[];
  lockInput=true;
  var ev=applyStep(state,board,dir);
  var path=ev.path.slice(),step=0;
  sfx("slide");
  var timer=setInterval(function(){
    if(step<path.length){animPos=path[step++];render();return;}
    clearInterval(timer);animPos=-1;lockInput=false;
    moves=state.movesUsed;
    if(ev.guardian){sfx("locked");toast(t("guardianMsg"));}
    else if(ev.trap){sfx("locked");toast(t("trapMsg"));}
    else if(ev.keys){sfx("unlock");toast(t("keyMsg"));}
    else if(ev.golden){sfx("star");toast(t("goldenMsg"));}
    else if(ev.stars){sfx("star");toast(t("starMsg"));}
    else if(ev.portal){sfx("rotate");toast(t("portalMsg"));}
    else if(ev.coins){sfx("coin");toast(t("coinMsg"));}
    render();
    if(isWon(state,board)){
      if(board.specials.indexOf("swift")>=0&&elapsed<=board.parTime)
        grant({coins:20});
      win();
    }else if(stepsLeft()<=0)failSteps();
  },70);}
function tapCell(i){
  if(paused||won||celebrating||introOpen||lockInput)return;
  if(board.walls[i]){toast(t("wallMsg"));sfx("locked");shake(i);return;}
  var px=state.pos%board.cols,py=Math.floor(state.pos/board.cols);
  var cx=i%board.cols,cy=Math.floor(i/board.cols);
  var dx=cx-px,dy=cy-py;
  if(Math.abs(dx)+Math.abs(dy)!==1){
    toast(t("farMsg"));sfx("locked");shake(i);return;}
  if(i===board.exit&&!(state.starsGot>=board.stars.length)){
    toast(t("exitLocked"));sfx("locked");shake(i);return;}
  var gate=gateAt(board,i);
  if(gate&&!state.keys[gate.color]){
    toast(t("gateLocked"));sfx("locked");shake(i);return;}
  moveDir(dx===1?0:dx===-1?1:dy===1?2:3);}
function updateActionButton(){
  var btn=$("aq-action");if(!btn)return;
  btn.innerHTML=icon("hint")+"<span>"+t("shuffle")+" ("+guidesLeft+")</span>";
  btn.classList.toggle("aq-btn-off",board.level>10||board.mode==="temple");}
function doAction(){
  if(paused||won||celebrating||introOpen||lockInput)return;
  if(board.level>10||board.mode==="temple"){toast(t("shuffleForbidden"));sfx("locked");return;}
  if(guidesLeft<=0){toast(t("noShuffle"));sfx("locked");return;}
  var cells=hintPath(board,state);
  if(!cells||!cells.length){toast(t("hintNone"));sfx("locked");return;}
  guidesLeft--;updateActionButton();
  guidePath=cells.slice(0,3);sfx("hint");toast(t("shuffleMsg"));render();
  setTimeout(function(){guidePath=[];render();},2600);}
setInterval(function(){
  var now=Date.now();
  if(started&&!paused&&!won&&!celebrating&&board&&!introOpen&&
     !$("aq-stage").hidden&&document.visibilityState==="visible"){
    if(lastTick)elapsed+=(now-lastTick)/1000;
    var el=$("aq-time");
    if(el)el.textContent=board.timeLimit?fmtTime(Math.max(0,board.timeLimit-elapsed)):fmtTime(elapsed);
    if(board.timeLimit&&elapsed>=board.timeLimit&&!won&&!introOpen){
      paused=true;sfx("locked");
      showOverlay("<h3>"+t("timeOut")+"</h3><p>"+t("score")+" "+
        state.starsGot+" / "+board.stars.length+"</p>"+
        '<button class="aq-btn aq-btn-main" id="ns-retry" type="button">'+
        t("tryAgain")+"</button>");
      $("ns-retry").onclick=function(){hideOverlay();loadLevel(board.level,true);};}}
  lastTick=now;},500);

/* Swipe anywhere on the board = one chosen step. Keyboard arrows too.
   Board stays LTR in every language, so directions never mirror. */
(function(){
  var b=$("aq-board");
  b.addEventListener("pointerdown",function(e){
    swipeStart={x:e.clientX,y:e.clientY};});
  b.addEventListener("pointerup",function(e){
    if(!swipeStart)return;
    var dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;
    swipeStart=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
    moveDir(Math.abs(dx)>Math.abs(dy)?(dx>0?0:1):(dy>0?2:3));});
  document.addEventListener("keydown",function(e){
    var dirs={ArrowRight:0,ArrowLeft:1,ArrowDown:2,ArrowUp:3};
    if(dirs[e.key]!==undefined&&started&&!$("aq-stage").hidden){
      e.preventDefault();moveDir(dirs[e.key]);}});
})();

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
$("aq-undo").onclick=function(){if(paused||won)return;undoMove();};
$("aq-restart").onclick=function(){if(started)loadLevel(board.level,true);};
$("aq-action").onclick=function(){doAction();};
$("aq-help").onclick=function(){if(board)showHelp();};
$("aq-hint").onclick=function(){
  if(paused||won||!started||introOpen||lockInput)return;
  if(board.level>10||board.mode==="temple"||board.mode==="fog"){toast(t("hintForbidden"));sfx("locked");return;}
  var dest=hintDest(board,state);
  var found=findPath(board,state,dest);
  if(!found){toast(t("hintNone"));sfx("locked");return;}
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  hintGlow=found.cells.slice(0,1);
  render();
  setTimeout(function(){hintGlow=[];render();},2400);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
