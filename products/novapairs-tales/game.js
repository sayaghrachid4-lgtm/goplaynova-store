/* NovaPairs Tales — memory card matching engine.
   Instantly obvious: tap a card, it flips; tap a second card; the
   same picture stays open. Match every pair to win. Deterministic
   seeded layouts: every face appears exactly twice, no pair starts
   open or side-by-side identical; src/verify_levels.js proves all
   1000 levels winnable under each level's exact rules (locked /
   frozen / golden-last / budget included) with a perfect-memory
   solver. Difficulty overhaul 2026-12-18: help only in levels 1-10,
   mistake budget on every level from 11, grid 3x2 -> 6x8, combined
   specials (fog/frozen/key/shuffle/golden-last/mirror/swift/timed). ULTIMATE EXCLUSIVES (501-1000): exactly 250 classic
   core + 250 exclusive chunks of 5-10, 8 modes with real rule
   changes, named+explained in 5 languages in the intro card.
   Worlds 18-34 reuse the 17 artworks/music under distinct hues
   (honest reuse). Clean play screen: board is the hero. */
(function () {
"use strict";
var WORLDS=[
 ["Sunny Meadow Cottage","كوخ المرج المشمس","Chaumière de la prairie","Cabaña de la pradera","Cabana do prado"],
 ["Coral Reef Lagoon","بحيرة الشعاب المرجانية","Lagune de corail","Laguna de coral","Lagoa de coral"],
 ["Autumn Forest Path","طريق غابة الخريف","Sentier d'automne","Sendero de otoño","Trilho de outono"],
 ["Snowy Mountain Village","قرية الجبل الثلجية","Village de montagne enneigé","Pueblo de montaña nevado","Aldeia de montanha nevada"],
 ["Desert Oasis","واحة الصحراء","Oasis du désert","Oasis del desierto","Oásis do deserto"],
 ["Cherry Blossom River","نهر أزهار الكرز","Rivière aux cerisiers","Río de cerezos","Rio das cerejeiras"],
 ["Balloon Valley","وادي المناطيد","Vallée des ballons","Valle de globos","Vale dos balões"],
 ["Lighthouse Coast","ساحل المنارة","Côte du phare","Costa del faro","Costa do farol"],
 ["Lavender Fields","حقول الخزامى","Champs de lavande","Campos de lavanda","Campos de lavanda"],
 ["Jungle Waterfall","شلال الغابة","Cascade de la jungle","Cascada de la selva","Cascata da selva"],
 ["Castle on the Hill","قلعة التلة","Château sur la colline","Castillo en la colina","Castelo na colina"],
 ["Northern Lights Lake","بحيرة الشفق القطبي","Lac des aurores","Lago de auroras","Lago das auroras"],
 ["Sunflower Farm","مزرعة عباد الشمس","Ferme aux tournesols","Granja de girasoles","Quinta dos girassóis"],
 ["Bamboo Panda Grove","بستان الباندا والخيزران","Bosquet du panda","Arboleda del panda","Bosque do panda"],
 ["Rainbow Canyon","الوادي الملون","Canyon arc-en-ciel","Cañón arcoíris","Canhão arco-íris"],
 ["Moonlit Harbor","الميناء المقمر","Port au clair de lune","Puerto a la luz de la luna","Porto ao luar"],
 ["Crystal Ice Palace","قصر الجليد البلوري","Palais de glace","Palacio de hielo","Palácio de gelo"],
 ["Golden Wheat Oak","بلوطة القمح الذهبي","Chêne des blés d'or","Roble del trigo dorado","Carvalho do trigo dourado"],
 ["Amber Canyon","وادي الكهرمان","Canyon d'ambre","Cañón de ámbar","Canhão de âmbar"],
 ["Pearl Lagoon","بحيرة اللؤلؤ","Lagune de perles","Laguna de perlas","Lagoa das pérolas"],
 ["Thunder Bamboo","خيزران الرعد","Bambou du tonnerre","Bambú del trueno","Bambu do trovão"],
 ["Rose Quartz Cave","كهف الكوارتز الوردي","Grotte de quartz rose","Cueva de cuarzo rosa","Gruta de quartzo rosa"],
 ["Sapphire Glacier","نهر الياقوت الجليدي","Glacier de saphir","Glaciar de zafiro","Glaciar de safira"],
 ["Crimson Sunset","الغروب القرمزي","Coucher de soleil cramoisi","Atardecer carmesí","Pôr do sol carmesim"],
 ["Ivory Palace","القصر العاجي","Palais d'ivoire","Palacio de marfil","Palácio de marfim"],
 ["Misty Highlands","المرتفعات الضبابية","Hautes terres brumeuses","Tierras altas brumosas","Terras altas brumosas"],
 ["Sunflower Heights","مرتفعات عباد الشمس","Hauteurs aux tournesols","Alturas de girasoles","Alturas dos girassóis"],
 ["Obsidian Fortress","قلعة الأوبسيديان","Forteresse d'obsidienne","Fortaleza de obsidiana","Fortaleza de obsidiana"],
 ["Rainbow Waterfall","شلال قوس قزح","Cascade arc-en-ciel","Cascada arcoíris","Cascata arco-íris"],
 ["Silver Moon Garden","حديقة القمر الفضي","Jardin de la lune d'argent","Jardín de la luna de plata","Jardim da lua de prata"],
 ["Celestial Bridge","الجسر السماوي","Pont céleste","Puente celestial","Ponte celestial"],
 ["Velvet Night Market","سوق الليل المخملي","Marché de nuit de velours","Mercado nocturno de terciopelo","Mercado noturno de veludo"],
 ["Diamond Summit","قمة الألماس","Sommet de diamant","Cima de diamante","Cume de diamante"],
 ["Grand Pairs Hall","قاعة الأزواج الكبرى","Grande galerie des paires","Gran galería de parejas","Grande galeria de pares"]
].map(function(n,i){
  var art=i<17?i:((i-17)*5+3)%17;
  var hues=[38,-45,72,-80,120,-130,55,-65,95,-105,150,-155,28,-38,85,-95,140];
  return {bg:"world"+(art+1)+".webp",btn:"btn-world"+(art+1)+".webp",
    hue:i<17?0:hues[i-17],music:art+1,art:art+1,
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var CHUNK_SIZES=[5,6,7,8,9,7,6,5,8,9,10,6,7,5,8,9,10,7,6,5,8,9,10,6,7,5,8,9,10,7,6,7,5,10];
var MODE_ROTATION=["keylock","storm","frozen","fog","budget","rotate","goldenlast","temple"];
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
var SPECIALS=["fog","frozen","keylock","shuffle","goldenlast",
  "mirror","swift","timed"];
/* Difficulty overhaul (Rachid 2026-12-18): hints/peek/undo/help only
   in the first 10 levels; from 11 a tight mistake budget on EVERY
   level, bigger grids earlier (6x8 from 401), faster flip-back,
   combined specials, similar category-cluster faces from 121 and a
   desaturating tint from 401. No peek/chain reveal specials. */
var COMBOS=[["fog","frozen","shuffle"],["keylock","mirror","swift"],
  ["goldenlast","fog","timed"],["shuffle","frozen","keylock"],
  ["mirror","fog","swift"],["timed","goldenlast","frozen"],
  ["keylock","shuffle","fog"],["swift","mirror","goldenlast"]];
function specialsForLevel(level){
  if(level<=10)return [];
  if(level<=30)return ["fog"];
  if(level<=60)return ["frozen"];
  if(level<=90)return ["keylock"];
  if(level<=120)return ["shuffle"];
  if(level<=150)return ["goldenlast","fog"];
  if(level<=180)return ["mirror","frozen"];
  if(level<=210)return ["swift","keylock"];
  if(level<=240)return ["timed","shuffle"];
  if(level<=270)return ["fog","frozen","keylock"];
  if(level<=300)return ["shuffle","goldenlast","mirror"];
  if(level<=330)return ["swift","fog","frozen"];
  if(level<=360)return ["timed","keylock","shuffle"];
  if(level<=390)return ["mirror","fog","goldenlast"];
  if(level<=420)return ["frozen","shuffle","swift"];
  if(level<=450)return ["keylock","fog","timed"];
  if(level<=480)return ["goldenlast","frozen","shuffle"];
  if(level<=500)return ["mirror","swift","keylock","fog"];
  return COMBOS[Math.floor((level-501)/30)%COMBOS.length].slice();
}
function gridForLevel(level){
  if(level===1)return {cols:3,rows:2};
  if(level<=5)return {cols:4,rows:3};
  if(level<=10)return {cols:4,rows:4};
  if(level<=30)return {cols:5,rows:4};
  if(level<=60)return {cols:6,rows:4};
  if(level<=120)return {cols:6,rows:5};
  if(level<=240)return {cols:6,rows:6};
  if(level<=400)return {cols:6,rows:7};
  return {cols:6,rows:8};
}
function budgetFor(level,pairs,mode){
  if(level<=10)return 0;
  /* ratios vs perfect-memory expectation ~0.59x pairs (MC 8k/band:
     24 pairs mean 14.2, p80 15, p95 16): late budget sits at/below
     the perfect-memory mean BEFORE fog/frozen/key/shuffle pressure;
     deterministic layout means retries teach positions, so a tight
     budget is hard but always eventually winnable. */
  var r=level<=30?0.80:level<=60?0.75:level<=120?0.70:
    level<=240?0.67:level<=400?0.64:level<=500?0.62:
    mode==="budget"?0.50:mode==="temple"?0.52:mode==="storm"?0.60:
    mode==="core"?0.60:0.58;
  return Math.ceil(pairs*r);
}
function flipMsFor(level,mode){
  var ms=level<=10?950:level<=30?800:level<=60?700:level<=120?620:
    level<=240?540:level<=400?470:level<=500?430:400;
  if(mode==="temple")ms=Math.round(ms*0.8);
  return ms;
}
var MODE_I18N={
 core:{en:["Classic Pairs","Tap a card — it flips. Tap a second card: the same picture stays open. Match every pair!"],
  ar:["الأزواج الكلاسيكية","المس بطاقة — تنقلب. المس بطاقة ثانية: الصورة نفسها تبقى مفتوحة. طابق كل الأزواج!"],
  fr:["Paires classiques","Touche une carte — elle se retourne. Touche une deuxième : la même image reste ouverte. Trouve toutes les paires !"],
  es:["Parejas clásicas","Toca una carta — se voltea. Toca una segunda: la misma imagen queda abierta. ¡Encuentra todas las parejas!"],
  pt:["Pares clássicos","Toca numa carta — ela vira. Toca numa segunda: a mesma imagem fica aberta. Encontra todos os pares!"]},
 keylock:{en:["Key & Locked Pairs","Exclusive: chained pairs stay locked until you match their glowing key pair first."],
  ar:["أزواج المفتاح والقفل","حصري: الأزواج المسلّلة تبقى مقفلة حتى تطابق زوج المفتاح المتوهج أولا."],
  fr:["Paires clé et verrou","Exclusif : les paires enchaînées restent verrouillées jusqu'à trouver leur paire clé brillante."],
  es:["Parejas llave y candado","Exclusivo: las parejas encadenadas quedan bloqueadas hasta encontrar su pareja llave brillante."],
  pt:["Pares chave e cadeado","Exclusivo: os pares acorrentados ficam bloqueados até encontrares o par chave brilhante."]},
 storm:{en:["Shuffle Storm","Exclusive: after every 3 mistakes, the storm shuffles all closed cards — and mistakes still count!"],
  ar:["عاصفة الخلط","حصري: بعد كل 3 أخطاء، تخلط العاصفة كل البطاقات المغلقة!"],
  fr:["Tempête de mélange","Exclusif : après 3 erreurs, la tempête mélange toutes les cartes fermées !"],
  es:["Tormenta mezcladora","Exclusivo: tras 3 errores, la tormenta mezcla todas las cartas cerradas."],
  pt:["Tempestade de baralhar","Exclusivo: após 3 erros, a tempestade baralha todas as cartas fechadas!"]},
 frozen:{en:["Frozen Pairs","Exclusive: icy pairs are frozen solid. Each pair you match thaws one frozen pair."],
  ar:["الأزواج المتجمدة","حصري: الأزواج الجليدية متجمدة تماما. كل زوج تطابقه يذيب زوجا متجمدا."],
  fr:["Paires gelées","Exclusif : les paires glacées sont gelées. Chaque paire trouvée en dégèle une."],
  es:["Parejas congeladas","Exclusivo: las parejas heladas están congeladas. Cada pareja encontrada descongela una."],
  pt:["Pares congelados","Exclusivo: os pares gelados estão congelados. Cada par encontrado descongela um."]},
 fog:{en:["Fog Cards","Exclusive: fog covers the whole board — wrong cards flip back very fast. Remember quickly!"],
  ar:["بطاقات الضباب","حصري: الضباب يغطي اللوحة كلها — البطاقات الخاطئة تنقلب بسرعة كبيرة. تذكّر بسرعة!"],
  fr:["Cartes de brouillard","Exclusif : le brouillard couvre le plateau — les erreurs se referment vite et les indices dorment. Mémorise vite !"],
  es:["Cartas de niebla","Exclusivo: la niebla cubre el tablero — los errores se cierran rápido y las pistas duermen. ¡Recuerda rápido!"],
  pt:["Cartas de nevoeiro","Exclusivo: o nevoeiro cobre o tabuleiro — os erros fecham rápido e as dicas dormem. Memoriza depressa!"]},
 budget:{en:["Mistake Budget","Exclusive: a brutal budget — at most {n} mistakes for the whole board. Think before you tap!"],
  ar:["ميزانية الأخطاء","حصري: ميزانية قاسية — {n} أخطاء كحد أقصى للوحة كلها. فكّر قبل أن تلمس!"],
  fr:["Budget d'erreurs","Exclusif : trouve toutes les paires avec {n} erreurs maximum. Réfléchis avant de toucher !"],
  es:["Presupuesto de errores","Exclusivo: encuentra todas las parejas con {n} errores como máximo. ¡Piensa antes de tocar!"],
  pt:["Orçamento de erros","Exclusivo: encontra todos os pares com {n} erros no máximo. Pensa antes de tocar!"]},
 rotate:{en:["Rotating Board","Exclusive: after every pair you match, the whole board turns a quarter turn!"],
  ar:["اللوحة الدوّارة","حصري: بعد كل زوج تطابقه، تدور اللوحة كلها ربع دورة!"],
  fr:["Plateau rotatif","Exclusif : après chaque paire trouvée, tout le plateau pivote d'un quart de tour !"],
  es:["Tablero giratorio","Exclusivo: tras cada pareja encontrada, todo el tablero gira un cuarto de vuelta."],
  pt:["Tabuleiro rotativo","Exclusivo: após cada par encontrado, todo o tabuleiro roda um quarto de volta!"]},
 goldenlast:{en:["Golden Pair Last","Exclusive: the golden pair refuses to flip until it is the only pair left. Save it for last!"],
  ar:["الزوج الذهبي أخيرا","حصري: الزوج الذهبي يرفض الانقلاب حتى يبقى الزوج الوحيد. اتركه للأخير!"],
  fr:["Paire dorée en dernier","Exclusif : la paire dorée refuse de se retourner jusqu'à être la seule restante. Garde-la pour la fin !"],
  es:["Pareja dorada al final","Exclusivo: la pareja dorada se niega a voltearse hasta ser la única que queda. ¡Déjala para el final!"],
  pt:["Par dourado por último","Exclusivo: o par dourado recusa virar até ser o único restante. Deixa-o para o fim!"]},
 temple:{en:["No-Peek Temple","Exclusive: the temple is faster and tighter — cards flip back sooner, the mistake budget is smaller, and time runs out. Your memory alone!"],
  ar:["معبد بلا نظرات","حصري: المعبد أسرع وأضيق — البطاقات تنقلب أبكر، وميزانية الأخطاء أصغر، والوقت ينفد. ذاكرتك وحدها!"],
  fr:["Temple sans regard","Exclusif : le temple est plus rapide et plus strict — retour plus tôt, budget d'erreurs réduit, temps limité. Ta mémoire seule !"],
  es:["Templo sin vistazos","Exclusivo: el templo es más rápido y estricto — volteo antes, presupuesto menor y tiempo limitado. ¡Solo tu memoria!"],
  pt:["Templo sem espreitadelas","Exclusivo: o templo é mais rápido e apertado — vira mais cedo, orçamento menor e tempo limitado. Só a tua memória!"]}
};
var SPECIAL_I18N={
 fog:{en:["Fog Cards","Foggy cards flip back much faster after a mistake. Watch closely!"],
  ar:["بطاقات الضباب","البطاقات الضبابية تنقلب أسرع بكثير بعد الخطأ. راقب جيدا!"],
  fr:["Cartes de brouillard","Les cartes brumeuses se referment bien plus vite après une erreur. Observe bien !"],
  es:["Cartas de niebla","Las cartas de niebla se cierran mucho más rápido tras un error. ¡Observa bien!"],
  pt:["Cartas de nevoeiro","As cartas de nevoeiro fecham muito mais rápido após um erro. Observa bem!"]},
 frozen:{en:["Frozen Pairs","Icy pairs are frozen solid. Each pair you match thaws one frozen pair."],
  ar:["الأزواج المتجمدة","الأزواج الجليدية متجمدة تماما. كل زوج تطابقه يذيب زوجا متجمدا."],
  fr:["Paires gelées","Les paires glacées sont gelées. Chaque paire trouvée en dégèle une."],
  es:["Parejas congeladas","Las parejas heladas están congeladas. Cada pareja encontrada descongela una."],
  pt:["Pares congelados","Os pares gelados estão congelados. Cada par encontrado descongela um."]},
 keylock:{en:["Key & Locked Pairs","Chained pairs open only after you match their glowing key pair."],
  ar:["أزواج المفتاح والقفل","الأزواج المسلّلة تنفتح فقط بعد مطابقة زوج مفتاحها المتوهج."],
  fr:["Paires clé et verrou","Les paires enchaînées s'ouvrent après leur paire clé brillante."],
  es:["Parejas llave y candado","Las parejas encadenadas se abren tras su pareja llave brillante."],
  pt:["Pares chave e cadeado","Os pares acorrentados abrem após o seu par chave brilhante."]},
 shuffle:{en:["Shuffle Breeze","After every few mistakes, all closed cards shuffle places."],
  ar:["نسيم الخلط","بعد كل بضعة أخطاء، كل البطاقات المغلقة تبدّل أماكنها."],
  fr:["Brise de mélange","Après quelques erreurs, toutes les cartes fermées changent de place."],
  es:["Brisa mezcladora","Tras unos pocos errores, todas las cartas cerradas cambian de sitio."],
  pt:["Brisa de baralhar","Após alguns erros, todas as cartas fechadas trocam de sítio."]},
 goldenlast:{en:["Golden Pair Last","The golden pair refuses to flip until it is the only pair left. Save it for last!"],
  ar:["الزوج الذهبي أخيرا","الزوج الذهبي يرفض الانقلاب حتى يبقى الزوج الوحيد. اتركه للأخير!"],
  fr:["Paire dorée en dernier","La paire dorée refuse de se retourner jusqu'à être la seule restante. Garde-la pour la fin !"],
  es:["Pareja dorada al final","La pareja dorada se niega a voltearse hasta ser la única que queda. ¡Déjala para el final!"],
  pt:["Par dourado por último","O par dourado recusa virar até ser o único restante. Deixa-o para o fim!"]},
 mirror:{en:["Mirror Pictures","Every picture is mirrored. Same picture still matches!"],
  ar:["الصور المعكوسة","كل صورة معكوسة كالمرآة. الصورة نفسها تبقى مطابقة!"],
  fr:["Images miroir","Chaque image est en miroir. La même image correspond toujours !"],
  es:["Imágenes espejo","Cada imagen está en espejo. ¡La misma imagen sigue coincidiendo!"],
  pt:["Imagens espelho","Cada imagem está em espelho. A mesma imagem continua a combinar!"]},
 swift:{en:["Swift Flip","Wrong cards flip back very quickly — and the clock runs out. Speed and memory!"],
  ar:["الانقلاب السريع","البطاقات الخاطئة تنقلب بسرعة كبيرة — والوقت ينفد. سرعة وذاكرة!"],
  fr:["Retour rapide","Les erreurs se referment très vite — et le temps s'écoule. Vitesse et mémoire !"],
  es:["Volteo rápido","Los errores se cierran muy rápido — y el tiempo se agota. ¡Velocidad y memoria!"],
  pt:["Virar rápido","Os erros fecham muito rápido — e o tempo acaba. Velocidade e memória!"]},
 timed:{en:["Timed Stars","Finish before the clock runs out, or the level fails."],
  ar:["نجوم الوقت","أنهِ قبل نفاد الوقت، وإلا فشل المستوى."],
  fr:["Étoiles chronométrées","Termine avant la fin du temps, sinon le niveau échoue."],
  es:["Estrellas con tiempo","Termina antes de que se acabe el tiempo o el nivel falla."],
  pt:["Estrelas com tempo","Termina antes de o tempo acabar, ou o nível falha."]}
};
var EXTRA_I18N={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 pairs:{en:"pairs",ar:"أزواج",fr:"paires",es:"parejas",pt:"pares"},
 time:{en:"Time",ar:"الوقت",fr:"Temps",es:"Tiempo",pt:"Tempo"},
 card:{en:"Card",ar:"بطاقة",fr:"Carte",es:"Carta",pt:"Carta"},
 peek:{en:"Peek",ar:"نظرة",fr:"Regarder",es:"Mirar",pt:"Espreitar"},
 mistakes:{en:"Mistakes",ar:"الأخطاء",fr:"Erreurs",es:"Errores",pt:"Erros"},
 coach1:{en:"Step {s}/{n}: tap the glowing card!",ar:"الخطوة {s}/{n}: المس البطاقة المتوهجة!",
  fr:"Étape {s}/{n} : touche la carte brillante !",es:"Paso {s}/{n}: toca la carta brillante",
  pt:"Passo {s}/{n}: toca na carta brilhante"},
 coach2:{en:"Now tap its twin — same picture!",ar:"الآن المس توأمها — الصورة نفسها!",
  fr:"Maintenant touche sa jumelle — même image !",es:"Ahora toca su gemela — ¡la misma imagen!",
  pt:"Agora toca na gémea — a mesma imagem!"},
 coachDone:{en:"You did it — every pair matched!",ar:"أحسنت — طابقت كل الأزواج!",
  fr:"Bravo — toutes les paires trouvées !",es:"¡Lo lograste — todas las parejas!",
  pt:"Conseguiste — todos os pares encontrados!"},
 coachWrong:{en:"Tap the glowing card!",ar:"المس البطاقة المتوهجة!",fr:"Touche la carte brillante !",
  es:"¡Toca la carta brillante!",pt:"Toca na carta brilhante!"},
 guide2:{en:"Tap a card, then find its twin with the same picture.",
  ar:"المس بطاقة، ثم ابحث عن توأمها بالصورة نفسها.",
  fr:"Touche une carte, puis trouve sa jumelle avec la même image.",
  es:"Toca una carta y encuentra su gemela con la misma imagen.",
  pt:"Toca numa carta e encontra a gémea com a mesma imagem."},
 matchMsg:{en:"Pair matched!",ar:"زوج مطابق!",fr:"Paire trouvée !",es:"¡Pareja encontrada!",pt:"Par encontrado!"},
 goldenMsg:{en:"Golden pair!",ar:"الزوج الذهبي!",fr:"Paire dorée !",es:"¡Pareja dorada!",pt:"Par dourado!"},
 starMsg:{en:"Star pair!",ar:"زوج النجوم!",fr:"Paire étoile !",es:"¡Pareja estrella!",pt:"Par estrela!"},
 comboMsg:{en:"Combo x{n}!",ar:"كومبو ×{n}!",fr:"Combo x{n} !",es:"¡Combo x{n}!",pt:"Combo x{n}!"},
 lockedMsg:{en:"Locked — match the glowing key pair first.",ar:"مقفل — طابق زوج المفتاح المتوهج أولا.",
  fr:"Verrouillé — trouve d'abord la paire clé brillante.",es:"Bloqueado — encuentra primero la pareja llave brillante.",
  pt:"Bloqueado — encontra primeiro o par chave brilhante."},
 frozenMsg:{en:"Frozen — match another pair to thaw it.",ar:"متجمد — طابق زوجا آخر لإذابته.",
  fr:"Gelé — trouve une autre paire pour le dégeler.",es:"Congelado — encuentra otra pareja para descongelarlo.",
  pt:"Congelado — encontra outro par para o descongelar."},
 goldenLastMsg:{en:"The golden pair flips only when it is the last pair left.",
  ar:"الزوج الذهبي ينقلب فقط عندما يبقى الزوج الأخير.",
  fr:"La paire dorée ne se retourne que lorsqu'elle est la dernière.",
  es:"La pareja dorada solo se voltea cuando es la última.",
  pt:"O par dourado só vira quando é o último par."},
 shuffleMsg:{en:"The cards shuffled!",ar:"اختلطت البطاقات!",fr:"Les cartes ont été mélangées !",
  es:"¡Las cartas se mezclaron!",pt:"As cartas foram baralhadas!"},
 thawMsg:{en:"A frozen pair thawed!",ar:"ذاب زوج متجمد!",fr:"Une paire gelée a dégelé !",
  es:"¡Una pareja congelada se descongeló!",pt:"Um par congelado descongelou!"},
 unlockMsg:{en:"The locked pair opened!",ar:"انفتح الزوج المقفل!",fr:"La paire verrouillée s'est ouverte !",
  es:"¡La pareja bloqueada se abrió!",pt:"O par bloqueado abriu!"},
 budgetFail:{en:"Too many mistakes! The pairs are not all matched yet.",
  ar:"أخطاء كثيرة! لم تُطابق كل الأزواج بعد.",fr:"Trop d'erreurs ! Toutes les paires ne sont pas encore trouvées.",
  es:"¡Demasiados errores! Aún no están todas las parejas.",pt:"Erros a mais! Ainda não estão todos os pares."},
 tryAgain:{en:"Try again",ar:"حاول مجددا",fr:"Réessayer",es:"Intentar de nuevo",pt:"Tentar outra vez"},
 hintForbidden:{en:"Hints only help in the first 10 levels.",ar:"التلميحات تساعد فقط في المستويات العشرة الأولى.",fr:"Les indices n'aident que dans les 10 premiers niveaux.",
  es:"Las pistas solo ayudan en los 10 primeros niveles.",pt:"As dicas só ajudam nos 10 primeiros níveis."},
 hintNone:{en:"No hint right now.",ar:"لا تلميح الآن.",fr:"Pas d'indice pour le moment.",
  es:"Sin pista por ahora.",pt:"Sem dica por agora."},
 peekForbidden:{en:"Peeks only help in the first 10 levels.",ar:"النظرات تساعد فقط في المستويات العشرة الأولى.",fr:"Les aperçus n'aident que dans les 10 premiers niveaux.",
  es:"Los vistazos solo ayudan en los 10 primeros niveles.",pt:"As espreitadelas só ajudam nos 10 primeiros níveis."},
 noPeek:{en:"No peeks left.",ar:"لا نظرات متبقية.",fr:"Plus de regards.",es:"Sin vistazos restantes.",pt:"Sem espreitadelas."},
 peeksLeft:{en:"Peeks left",ar:"النظرات المتبقية",fr:"Regards restants",es:"Vistas restantes",pt:"Espreitadelas restantes"},
 budgetLine:{en:"Mistake budget: at most {n} mistakes, or the level fails.",
  ar:"ميزانية الأخطاء: {n} أخطاء كحد أقصى، وإلا فشل المستوى.",
  fr:"Budget d'erreurs : {n} erreurs maximum, sinon le niveau échoue.",
  es:"Presupuesto de errores: {n} errores como máximo o el nivel falla.",
  pt:"Orçamento de erros: {n} erros no máximo, ou o nível falha."},
 noHelpLine:{en:"No hints, no peeks, no undo from level 11 — your memory alone.",
  ar:"لا تلميحات ولا نظرات ولا تراجع من المستوى 11 — ذاكرتك وحدها.",
  fr:"Pas d'indices, pas d'aperçu, pas d'annulation dès le niveau 11 — ta mémoire seule.",
  es:"Sin pistas, sin vistazos y sin deshacer desde el nivel 11 — solo tu memoria.",
  pt:"Sem dicas, sem espreitadelas e sem anular desde o nível 11 — só a tua memória."},
 timeLine:{en:"Time limit: {n} seconds.",
  ar:"حد الوقت: {n} ثانية.",fr:"Temps limite : {n} secondes.",
  es:"Tiempo límite: {n} segundos.",pt:"Tempo limite: {n} segundos."},
 timeFail:{en:"Time is up! The pairs are not all matched yet.",
  ar:"انتهى الوقت! لم تُطابق كل الأزواج بعد.",
  fr:"Temps écoulé ! Toutes les paires ne sont pas encore trouvées.",
  es:"¡Se acabó el tiempo! Aún no están todas las parejas.",
  pt:"O tempo acabou! Ainda não estão todos os pares."},
 undoForbidden:{en:"Undo only helps in the first 10 levels.",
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
function generate(level){
  var world=Math.floor((level-1)/30);
  var g=gridForLevel(level),cols=g.cols,rows=g.rows,pairs=cols*rows/2;
  var mode=modeForLevel(level),specials=specialsForLevel(level);
  var rand=rng((level*2654435761^0x85EBCA6B)>>>0);
  /* distinct faces per level, rotating through the 36 by world;
     from 121 consecutive ids = same category rows (animals, treats,
     symbols...) so faces look alike; from 401 a desaturating tint
     (board.tint) pulls their colours closer still. */
  var start=((world%17)*5+level)%36,faces=[],i;
  var step=level>=121?1:7;
  for(i=0;i<pairs;i++)faces.push(((start+i*step)%36)+1);
  /* layout: each face exactly twice, no identical neighbours */
  var layout=null,guard=0;
  while(!layout&&guard++<300){
    var deck=faces.concat(faces);
    for(i=deck.length-1;i>0;i--){var j=Math.floor(rand()*(i+1));
      var tmp=deck[i];deck[i]=deck[j];deck[j]=tmp;}
    var ok=true;
    for(i=0;i<deck.length;i++){
      if(i%cols<cols-1&&deck[i]===deck[i+1])ok=false;
      if(i+cols<deck.length&&deck[i]===deck[i+cols])ok=false;
    }
    if(ok)layout=deck;
  }
  if(!layout)layout=faces.concat(faces.slice().reverse());
  var goldenLast=specials.indexOf("goldenlast")>=0||mode==="goldenlast";
  var board={level:level,world:world,cols:cols,rows:rows,pairs:pairs,
    mode:mode,specials:specials,faces:faces,layout:layout,
    goldenFace:0,goldenLast:goldenLast,starFaces:[],frozenFaces:[],
    lockedFaces:[],keyFaces:[],fogFaces:[],budget:0,par:0,parTime:0,
    flipMs:flipMsFor(level,mode),timeLimit:0,shuffleEvery:0,
    helpAllowed:level<=10,tint:level>=401};
  /* disjoint special faces, allocated in a fixed spread order */
  var order=[0,5,2,7,3,9,4,11,6,13,8,15,10,17,12,19,14,21,16,23];
  var used={},oi=0;
  var take=function(){while(oi<order.length&&used[faces[order[oi]%pairs]])oi++;
    var f=faces[order[oi++%order.length]%pairs];used[f]=1;return f;};
  if(goldenLast||level>=31)board.goldenFace=take();
  var frozenN=specials.indexOf("frozen")>=0?
    1+(level>=181?1:0)+(level>=361?1:0)+(level>=481?1:0):0;
  if(mode==="frozen")frozenN=Math.min(5,frozenN+3);
  for(i=0;i<frozenN;i++)board.frozenFaces.push(take());
  var keyN=specials.indexOf("keylock")>=0?
    1+(level>=271?1:0)+(level>=451?1:0):0;
  if(mode==="keylock")keyN=Math.min(4,keyN+2);
  for(i=0;i<keyN;i++){board.keyFaces.push(take());board.lockedFaces.push(take());}
  if(world%3===2&&level>=31){board.starFaces=[take(),take()];}
  if(specials.indexOf("fog")>=0){
    var fogN=Math.ceil(pairs*(level<121?0.34:level<301?0.5:0.67));
    board.fogFaces=faces.filter(function(_,ix){
      return ix%Math.max(1,Math.round(pairs/fogN))===0;}).slice(0,fogN);
  }
  if(mode==="fog")board.fogFaces=faces.slice();
  board.shuffleEvery=mode==="storm"?3:
    specials.indexOf("shuffle")>=0?(level<241?4:3):0;
  board.budget=budgetFor(level,pairs,mode);
  board.par=level<=10?pairs+Math.ceil(pairs*0.5):
    pairs+Math.floor(board.budget*0.55);
  var secPer=level<=10?12:level<=60?9:level<=240?7.5:6.5;
  board.parTime=Math.round(pairs*secPer+15);
  if(specials.indexOf("timed")>=0||specials.indexOf("swift")>=0)
    board.timeLimit=board.parTime;
  if(mode==="temple")board.timeLimit=Math.round(pairs*6+10);
  return board;
}
/* Perfect-memory solver proof: match pairs in a legal order under
   the level's exact rules (key before locked, thaw frozen by other
   matches, golden last, within mistake budget with zero mistakes). */
function solveCheck(board){
  var matched={},order=[],remaining=board.faces.slice(),guard=0;
  var frozen=board.frozenFaces.slice();
  function isLocked(f){
    var ix=board.lockedFaces.indexOf(f);
    return ix>=0&&!matched[board.keyFaces[ix]];
  }
  while(remaining.length&&guard++<200){
    var progressed=false;
    for(var i=0;i<remaining.length;i++){
      var f=remaining[i];
      if(isLocked(f))continue;
      if(frozen.indexOf(f)>=0&&remaining.length>1)continue;
      if(board.goldenLast&&f===board.goldenFace&&remaining.length>1)continue;
      matched[f]=true;order.push(f);
      remaining.splice(i,1);progressed=true;
      if(frozen.length)frozen.shift();
      break;
    }
    if(!progressed)return null;
  }
  return remaining.length?null:order;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,SPECIALS:SPECIALS,
    specialsForLevel:specialsForLevel,gridForLevel:gridForLevel,
    modeForLevel:modeForLevel,CHUNK_SIZES:CHUNK_SIZES,
    MODE_ROTATION:MODE_ROTATION,MODE_I18N:MODE_I18N,
    SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N,solveCheck:solveCheck};
  return;}

/* ---------------- browser game ---------------- */
var CFG=window.NOVAPAIRS_CONFIG||{};
var I18N=window.NOVAPAIRS_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novapairs-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novapairs")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novapairs",JSON.stringify(store));}catch(e){}}
if(!CFG['owner'+'Mode']&&!CFG['pre'+'view']){var done=Object.keys(store.stars||{}).filter(function(k){return store.stars[k]>0;}).length;store.unlocked=Math.min(store.unlocked,done+1);}
store.level=Math.min(Math.max(1,store.level),maxLevel);
if(CFG.preview)store.unlocked=Math.max(store.unlocked,Math.min(2,maxLevel));
var board=null,moves=0,hintUsed=false,parBonus=0,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40" onerror="this.remove()">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600" onerror="this.style.visibility=\'hidden\'">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaPairs Tales")+'</h2>'+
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
var DAILY=[{coins:30},{coins:45},{gems:2},{coins:90},{coins:90},{gems:4,coins:60},{coins:150,gems:6}];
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
    '<button class="aq-btn" id="aq-gem-coins" type="button">'+icon("gem")+t("gemCoins")+"</button>"+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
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
    grant({coins:80});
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
  if(!started||store.muted||paused||!audio()||window.NOVAPAIRS_ASSETS)return;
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
    if(!musicFailed&&!window.NOVAPAIRS_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",slide:"sfx-flow.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",rotate:"sfx-rotate.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVAPAIRS_ASSETS&&SFXMAP[name]){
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

function asset(name){if(window.NOVAPAIRS_ASSETS&&window.NOVAPAIRS_ASSETS[name])return window.NOVAPAIRS_ASSETS[name];return (CFG.assetBase||"assets/")+name;}
var state=null,elapsed=0,lastTick=0,toastMsg="",toastTimer=null,
    combo=0,peeksLeft=3,introOpen=false,helpTimer=null,guideShown=false,
    firstPick=-1,lockInput=false,mistakes=0,matchedCount=0,
    frozenLeft=[],hintGlow=[],peekAll=false,coachPair=0,boardRot=0,
    failed=false;
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
root.style.setProperty("--btn-img","url('"+asset(WORLDS[0].btn)+"')");
function modePair(){var m=MODE_I18N[board.mode];return m[lang]||m.en;}
function specialPairs(){
  return board.specials.map(function(sp){
    var s=SPECIAL_I18N[sp];return s[lang]||s.en;});
}
function introHtml(){
  var world=WORLDS[board.world],mp=modePair();
  var desc=mp[1].replace("{n}",board.budget||"");
  var sp=specialPairs().map(function(p){
    return '<p class="ns-intro-special"><b>'+p[0]+'</b> — '+p[1]+'</p>';}).join("");
  var pic='<img class="ns-intro-pic" src="'+asset(world.bg)+'" alt="">';
  return '<div class="ns-intro-card">'+pic+
    '<p class="ns-intro-world">'+(world.names[lang]||world.names.en)+
    ' · '+t("level")+" "+board.level+'</p>'+
    '<span class="aq-mode-badge'+(board.mode!=="core"?" aq-mode-exclusive":"")+'">'+
    (board.mode!=="core"?(EXTRA_I18N.exclusive[lang]||EXTRA_I18N.exclusive.en)+" · ":"")+
    mp[0]+'</span>'+
    '<p class="ns-intro-desc">'+desc+'</p>'+sp+
    (board.budget?'<p class="ns-intro-special"><b>'+
      t("budgetLine").replace("{n}",board.budget)+'</b></p>'+
      '<p class="ns-intro-special">'+t("noHelpLine")+'</p>':"")+
    (board.timeLimit?'<p class="ns-intro-special"><b>'+
      t("timeLine").replace("{n}",board.timeLimit)+'</b></p>':"")+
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
  if(!board.helpAllowed)return; /* guidance only in levels 1-10 */
  var ov=$("ns-help");
  ov.innerHTML='<div class="ns-help-card">'+introHtml().replace(
    /<button class="aq-btn aq-btn-main ns-intro-start"[\s\S]*?<\/button>/,"")+'</div>';
  ov.hidden=false;
  if(helpTimer)clearTimeout(helpTimer);
  helpTimer=setTimeout(function(){ov.hidden=true;},4500);
  ov.onclick=function(){ov.hidden=true;if(helpTimer)clearTimeout(helpTimer);};
}
function loadLevel(level,skipIntro){
  hideOverlay(); /* win card must not resurface over the next level (NovaPop lesson) */
  board=generate(level);
  state={layout:board.layout.slice(),matched:{},open:{}};
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;
  celebrating=false;elapsed=0;combo=0;failed=false;
  peeksLeft=board.helpAllowed?2:0;firstPick=-1;
  lockInput=false;mistakes=0;matchedCount=0;hintGlow=[];peekAll=false;
  frozenLeft=board.frozenFaces.slice();coachPair=0;boardRot=0;
  toastMsg="";guideShown=level===2;
  if(winTimer){clearTimeout(winTimer);winTimer=null;}
  var wb=$("aq-winbar");if(wb)wb.hidden=true;
  root.classList.remove("aq-celebrating");
  root.classList.toggle("ns-timed",board.specials.indexOf("timed")>=0||
    board.specials.indexOf("swift")>=0);
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVAPAIRS_ASSETS||window.NOVAPAIRS_ASSETS[btnName])
    root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  buildBoardDom();
  updateActionButton();
  render();
  /* clean screen: hint/peek/undo/help exist only in levels 1-10;
     from 11 the bottom row is Restart alone. */
  ["aq-hint","aq-action","aq-undo","aq-help"].forEach(function(id){
    var el=$(id);if(el)el.style.display=board.helpAllowed?"":"none";});
  var ctrls=document.querySelector(".aq-controls4");
  if(ctrls)ctrls.classList.toggle("np-solo",!board.helpAllowed);
  if(!skipIntro)showIntro();
}
function faceAsset(f){return asset("face"+f+".webp");}
function buildBoardDom(){
  var b=$("aq-board");b.innerHTML="";
  b.className="aq-board np-board";
  b.style.setProperty("--cols",board.cols);
  b.style.setProperty("--rows",board.rows);
  b.style.aspectRatio=board.cols+" / "+board.rows;
  for(var i=0;i<state.layout.length;i++){
    (function(idx){
      var card=document.createElement("button");
      card.type="button";card.className="np-card";card.dataset.i=idx;
      card.setAttribute("aria-label",t("card")+" "+(idx+1));
      card.innerHTML='<span class="np-inner">'+
        '<span class="np-back" style="background-image:url(\''+
          asset("card-back.webp")+'\')"></span>'+
        '<span class="np-face"><img alt="" draggable="false"></span>'+
        '<span class="np-badge"></span></span>';
      card.addEventListener("click",function(){tapCard(idx);});
      b.appendChild(card);
    })(i);
  }
  var tp=$("ns-target");
  if(tp){
    tp.innerHTML='<img src="'+asset(WORLDS[board.world].bg)+'" alt="">';
    tp.classList.remove("ns-target-hidden");
  }
}
function cardEl(i){
  return $("aq-board").querySelector('.np-card[data-i="'+i+'"]');
}
function fmtTime(sec){
  sec=Math.floor(sec);
  return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
}
function isLockedFace(f){
  var ix=board.lockedFaces.indexOf(f);
  return ix>=0&&!state.matched[board.keyFaces[ix]];
}
function isFrozenFace(f){return frozenLeft.indexOf(f)>=0;}
function coachTarget(){
  if(board.level!==1||won)return -1;
  var order=solveCheck(board);
  if(!order||coachPair>=order.length)return -1;
  var f=order[coachPair];
  var cells=[];
  state.layout.forEach(function(v,i){if(v===f&&!state.matched[f])cells.push(i);});
  if(firstPick>=0&&state.layout[firstPick]===f)
    return cells.filter(function(c){return c!==firstPick;})[0];
  return cells[0];
}
function render(){
  if(!board)return;
  var coach=coachTarget();
  state.layout.forEach(function(f,i){
    var el=cardEl(i);if(!el)return;
    var img=el.querySelector(".np-face img");
    var src=faceAsset(f);
    if(img.getAttribute("src")!==src)img.setAttribute("src",src);
    var open=!!state.open[i]||!!state.matched[f]||peekAll;
    el.classList.toggle("np-open",open);
    el.classList.toggle("np-matched",!!state.matched[f]);
    el.classList.toggle("np-golden",f===board.goldenFace);
    el.classList.toggle("np-star",board.starFaces.indexOf(f)>=0);
    el.classList.toggle("np-frozen",isFrozenFace(f)&&!state.matched[f]);
    el.classList.toggle("np-locked",isLockedFace(f)&&!state.matched[f]);
    el.classList.toggle("np-key",board.keyFaces.indexOf(f)>=0&&
      !state.matched[f]&&board.lockedFaces.some(function(lf){
        return !state.matched[lf];}));
    el.classList.toggle("np-fog",board.fogFaces.indexOf(f)>=0&&!open);
    el.classList.toggle("np-mirror",board.specials.indexOf("mirror")>=0);
    el.classList.toggle("np-tint",!!board.tint);
    el.classList.toggle("np-coach",i===coach);
    el.classList.toggle("np-dim",coach>=0&&i!==coach&&!state.matched[f]);
    el.classList.toggle("np-hinted",hintGlow.indexOf(i)>=0);
    var badge=el.querySelector(".np-badge");
    var bhtml="";
    if(isLockedFace(f)&&!state.matched[f])bhtml=icon("lock","ns-badge-ic");
    else if(isFrozenFace(f)&&!state.matched[f])bhtml=icon("star","ns-badge-ic");
    else if(f===board.goldenFace&&!state.matched[f])bhtml=icon("star","ns-badge-ic");
    else if(board.starFaces.indexOf(f)>=0&&!state.matched[f])bhtml=icon("star","ns-badge-ic");
    else if(board.keyFaces.indexOf(f)>=0&&!state.matched[f]&&
      board.lockedFaces.some(function(lf){return !state.matched[lf];}))
      bhtml=icon("hint","ns-badge-ic");
    if(badge.innerHTML!==bhtml)badge.innerHTML=bhtml;
  });
  $("aq-board").style.transform=boardRot?
    "rotate("+boardRot+"deg) scale("+
    (boardRot%180?Math.min(1,board.cols/board.rows):1)+")":"";
  $("aq-flow").textContent=matchedCount+"/"+board.pairs;
  if(board.budget){
    $("aq-moves").textContent="\u2717"+mistakes+"/"+board.budget;
    $("aq-moves").classList.toggle("np-danger",
      mistakes>=board.budget-2);
  }else{
    $("aq-moves").textContent=t("moves")+": "+moves+" · "+t("par")+" "+board.par;
    $("aq-moves").classList.remove("np-danger");
  }
  var tm=$("aq-time");if(tm)tm.textContent=fmtTime(elapsed);
  var hints=$("aq-hints");if(hints)hints.textContent="("+store.hints+")";
  var pill=$("ns-pill");
  if(coach>=0){
    var step=coachPair*2+(firstPick>=0?2:1);
    pill.textContent=(firstPick>=0?t("coach2"):t("coach1")
      .replace("{s}",step).replace("{n}",board.pairs*2));
    pill.hidden=false;
  }else if(toastMsg){
    pill.textContent=toastMsg;pill.hidden=false;
  }else if(guideShown&&moves===0){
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
  undoStack.push({layout:state.layout.slice(),
    matched:Object.assign({},state.matched),moves:moves,
    mistakes:mistakes,matchedCount:matchedCount,combo:combo,
    frozenLeft:frozenLeft.slice(),coachPair:coachPair,boardRot:boardRot});
  if(undoStack.length>300)undoStack.shift();
}
function undoMove(){
  if(!board.helpAllowed){toast(t("undoForbidden"));sfx("locked");return;}
  var s=undoStack.pop();if(!s||lockInput)return;
  state.layout=s.layout;state.matched=s.matched;state.open={};
  moves=s.moves;mistakes=s.mistakes;matchedCount=s.matchedCount;
  combo=s.combo;frozenLeft=s.frozenLeft;coachPair=s.coachPair;
  boardRot=s.boardRot;firstPick=-1;hintGlow=[];
  buildBoardDom();sfx("click");render();
}
function shuffleClosed(){
  var closed=[];
  state.layout.forEach(function(f,i){if(!state.matched[f])closed.push(i);});
  var vals=closed.map(function(i){return state.layout[i];});
  var rand=rng((Date.now()%100000)+mistakes*7919+board.level);
  for(var i=vals.length-1;i>0;i--){var j=Math.floor(rand()*(i+1));
    var tmp=vals[i];vals[i]=vals[j];vals[j]=tmp;}
  closed.forEach(function(cell,k){state.layout[cell]=vals[k];});
  toast(t("shuffleMsg"));sfx("shuffle");
}
function tapCard(i){
  if(paused||won||celebrating||introOpen||lockInput||peekAll)return;
  var f=state.layout[i];
  if(state.matched[f]||state.open[i])return;
  var coach=coachTarget();
  if(coach>=0&&i!==coach){toast(t("coachWrong"));sfx("locked");shake(i);return;}
  if(isLockedFace(f)){toast(t("lockedMsg"));sfx("locked");shake(i);return;}
  if(isFrozenFace(f)&&matchedCount<board.pairs-1){
    toast(t("frozenMsg"));sfx("locked");shake(i);return;}
  if(board.goldenLast&&f===board.goldenFace&&
     matchedCount<board.pairs-1){
    toast(t("goldenLastMsg"));sfx("locked");shake(i);return;}
  if(firstPick<0)snapshot();
  state.open[i]=true;sfx("select");guideShown=false;hintGlow=[];
  if(firstPick<0){firstPick=i;render();return;}
  var a=firstPick;firstPick=-1;moves++;
  if(state.layout[a]===f){
    state.matched[f]=true;matchedCount++;combo++;
    if(board.level===1)coachPair++;
    sfx("match");
    if(f===board.goldenFace){grant({coins:25});toast(t("goldenMsg")+" +25");}
    else if(board.starFaces.indexOf(f)>=0){grant({coins:10});toast(t("starMsg")+" +10");}
    else if(combo>=3){
      grant({coins:combo*3});toast(t("comboMsg").replace("{n}",combo)+" +"+(combo*3));}
    else toast(t("matchMsg"));
    if(frozenLeft.length&&matchedCount<board.pairs){
      frozenLeft.shift();setTimeout(function(){toast(t("thawMsg"));},900);
    }
    if(board.keyFaces.indexOf(f)>=0&&board.lockedFaces.some(function(lf){
        return !state.matched[lf]&&!isLockedFace(lf);})){
      setTimeout(function(){toast(t("unlockMsg"));sfx("unlock");},900);
    }
    if(board.mode==="rotate")boardRot=(boardRot+90)%360;
    render();
    if(matchedCount>=board.pairs){
      if(board.timeLimit&&elapsed<=board.timeLimit*0.7)
        grant({coins:20});
      win();
    }
  }else{
    mistakes++;combo=0;sfx("locked");lockInput=true;render();
    var fast=board.mode==="fog"||board.fogFaces.indexOf(f)>=0||
      board.specials.indexOf("swift")>=0;
    var flipMs=Math.max(260,Math.round(board.flipMs*(fast?0.65:1)));
    setTimeout(function(){
      state.open[a]=false;state.open[i]=false;lockInput=false;
      if(board.shuffleEvery&&mistakes%board.shuffleEvery===0&&
         matchedCount<board.pairs)
        shuffleClosed();
      render();
      if(board.budget&&mistakes>board.budget)failLevel("budgetFail");
    },flipMs);
  }
}
function shake(i){
  var el=cardEl(i);if(!el)return;
  el.classList.remove("np-shake");void el.offsetWidth;
  el.classList.add("np-shake");
}
function failLevel(msgKey){
  if(failed||won)return;failed=true;paused=true;sfx("locked");
  showOverlay("<h3>"+t(msgKey)+"</h3>"+
    '<button class="aq-btn aq-btn-main" id="ns-retry" type="button">'+
    t("tryAgain")+"</button>");
  $("ns-retry").onclick=function(){
    hideOverlay();loadLevel(board.level,true);};
}
function doPeekAll(ms,free){
  if(!board.helpAllowed){
    if(!free){toast(t("peekForbidden"));sfx("locked");}
    return;
  }
  peekAll=true;sfx("hint");render();
  setTimeout(function(){peekAll=false;render();},ms||1400);
}
function updateActionButton(){
  var btn=$("aq-action");if(!btn)return;
  btn.innerHTML=icon("hint")+"<span>"+t("peek")+" ("+peeksLeft+")</span>";
  btn.classList.toggle("aq-btn-off",!board.helpAllowed);
}
function doAction(){
  if(paused||won||celebrating||introOpen||lockInput)return;
  if(!board.helpAllowed){
    toast(t("peekForbidden"));sfx("locked");return;}
  if(peeksLeft<=0){toast(t("noPeek"));sfx("locked");return;}
  peeksLeft--;updateActionButton();doPeekAll(1200);
}
setInterval(function(){
  var now=Date.now();
  if(started&&!paused&&!won&&!celebrating&&board&&!introOpen&&
     !$("aq-stage").hidden&&document.visibilityState==="visible"){
    if(lastTick)elapsed+=(now-lastTick)/1000;
    var el=$("aq-time");if(el)el.textContent=board.timeLimit?
      fmtTime(Math.max(0,board.timeLimit-elapsed)):fmtTime(elapsed);
    if(board.timeLimit&&elapsed>board.timeLimit)failLevel("timeFail");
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
  if(store.wins%5===0){chestReward={coins:65+(store.wins%3)*15};if(store.wins%15===0)chestReward.gems=2;store.chests++;}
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
$("aq-undo").onclick=function(){if(won)return;undoMove();};
$("aq-restart").onclick=function(){if(started)loadLevel(board.level,true);};
$("aq-action").onclick=function(){doAction();};
$("aq-help").onclick=function(){if(board)showHelp();};
$("aq-hint").onclick=function(){
  if(paused||won||!started||introOpen||lockInput)return;
  if(!board.helpAllowed){toast(t("hintForbidden"));sfx("locked");return;}
  var hidden=board.faces.filter(function(f){return !state.matched[f]&&
    !isLockedFace(f)&&!isFrozenFace(f)&&
    !(board.goldenLast&&f===board.goldenFace&&matchedCount<board.pairs-1);});
  if(!hidden.length){toast(t("hintNone"));sfx("locked");return;}
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  var f=hidden[0];hintGlow=[];
  state.layout.forEach(function(v,i){if(v===f)hintGlow.push(i);});
  render();
  setTimeout(function(){hintGlow=[];render();},2200);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
