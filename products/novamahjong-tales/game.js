/* NovaMahjong Tales — Mahjong solitaire engine.
   Tap two identical FREE tiles (nothing on top, left or right side
   open) to remove the pair; clear the whole board. Deterministic
   seeded construction: a removal sequence of free-tile groups is
   found first and faces/specials are dealt onto it, so replaying
   that sequence always wins. src/verify_levels.js replays the
   constructed solution for every level 1-1000 under the level's
   exact rules (specials and Ultimate modes included).
   Innovation every 30 levels: golden, harmony group, chained,
   veiled, key & gate, frozen, lantern, mirror, then combinations.
   ULTIMATE EXCLUSIVES (501-1000): chunks of 5-10 alternate core
   with innovation (250/250), rotating fog, tap budget, triple
   match, ordered suits, lantern radius, shuffle storm, combo
   target and no-hint temple. Worlds 18-34 reuse the 17 artworks
   and music tracks under a distinct hue/palette (honest reuse). */
(function () {
"use strict";
var WORLDS=[
 ["Bamboo Grove","بستان الخيزران","Bosquet de bambou","Arboleda de bambú","Bosque de bambu"],
 ["Jade Garden","حديقة اليشم","Jardin de jade","Jardín de jade","Jardim de jade"],
 ["Lantern Market","سوق الفوانيس","Marché aux lanternes","Mercado de faroles","Mercado das lanternas"],
 ["Cherry Blossom Court","فناء أزهار الكرز","Cour des cerisiers","Patio de cerezos","Pátio das cerejeiras"],
 ["Dragon Pagoda","باغودا التنين","Pagode du dragon","Pagoda del dragón","Pagode do dragão"],
 ["Moonlit Harbor","الميناء المقمر","Port au clair de lune","Puerto a la luz de la luna","Porto ao luar"],
 ["Silk Road Oasis","واحة طريق الحرير","Oasis de la route de la soie","Oasis de la ruta de la seda","Oásis da rota da seda"],
 ["Crystal Falls","الشلالات البلورية","Chutes de cristal","Cascadas de cristal","Cascatas de cristal"],
 ["Autumn Maple Temple","معبد القيقب الخريفي","Temple des érables d'automne","Templo de arces de otoño","Templo dos áceres de outono"],
 ["Snow Crane Peak","قمة كركي الثلج","Pic de la grue des neiges","Pico de la grulla de nieve","Pico do grou da neve"],
 ["Golden Koi Pond","بركة الكوي الذهبية","Étang aux koïs dorés","Estanque de kois dorados","Lago das carpas douradas"],
 ["Emerald Rainforest","الغابة المطيرة الزمردية","Forêt tropicale émeraude","Selva esmeralda","Floresta esmeralda"],
 ["Desert Mirage","سراب الصحراء","Mirage du désert","Espejismo del desierto","Miragem do deserto"],
 ["Coral Atoll","الجزيرة المرجانية","Atoll de corail","Atolón de coral","Atol de coral"],
 ["Violet Twilight","الشفق البنفسجي","Crépuscule violet","Crepúsculo violeta","Crepúsculo violeta"],
 ["Phoenix Terrace","شرفة العنقاء","Terrasse du phénix","Terraza del fénix","Terraço da fénix"],
 ["Ancient Library","المكتبة القديمة","Bibliothèque ancienne","Biblioteca antigua","Biblioteca antiga"],
 ["Starlight Observatory","مرصد ضوء النجوم","Observatoire étoilé","Observatorio estelar","Observatório estelar"],
 ["Amber Canyon","وادي الكهرمان","Canyon d'ambre","Cañón de ámbar","Canhão de âmbar"],
 ["Pearl Lagoon","بحيرة اللؤلؤ","Lagune de perles","Laguna de perlas","Lagoa das pérolas"],
 ["Thunder Bamboo","خيزران الرعد","Bambou du tonnerre","Bambú del trueno","Bambu do trovão"],
 ["Rose Quartz Cave","كهف الكوارتز الوردي","Grotte de quartz rose","Cueva de cuarzo rosa","Gruta de quartzo rosa"],
 ["Sapphire Glacier","نهر الياقوت الجليدي","Glacier de saphir","Glaciar de zafiro","Glaciar de safira"],
 ["Crimson Sunset","الغروب القرمزي","Coucher de soleil cramoisi","Atardecer carmesí","Pôr do sol carmesim"],
 ["Ivory Palace","القصر العاجي","Palais d'ivoire","Palacio de marfil","Palácio de marfim"],
 ["Misty Highlands","المرتفعات الضبابية","Hautes terres brumeuses","Tierras altas brumosas","Terras altas brumosas"],
 ["Sunflower Fields","حقول دوار الشمس","Champs de tournesols","Campos de girasoles","Campos de girassóis"],
 ["Obsidian Fortress","قلعة الأوبسيديان","Forteresse d'obsidienne","Fortaleza de obsidiana","Fortaleza de obsidiana"],
 ["Rainbow Waterfall","شلال قوس قزح","Cascade arc-en-ciel","Cascada arcoíris","Cascata arco-íris"],
 ["Silver Moon Garden","حديقة القمر الفضي","Jardin de la lune d'argent","Jardín de la luna de plata","Jardim da lua de prata"],
 ["Celestial Bridge","الجسر السماوي","Pont céleste","Puente celestial","Ponte celestial"],
 ["Velvet Night Market","سوق الليل المخملي","Marché de nuit de velours","Mercado nocturno de terciopelo","Mercado noturno de veludo"],
 ["Diamond Summit","قمة الألماس","Sommet de diamant","Cima de diamante","Cume de diamante"],
 ["Grand Mahjong Hall","قاعة الماهجونغ الكبرى","Grande salle de mahjong","Gran salón de mahjong","Grande salão de mahjong"]
].map(function(n,i){
  var art=i<17?i:((i-17)*5+3)%17;
  var hues=[38,-45,72,-80,120,-130,55,-65,95,-105,150,-155,28,-38,85,-95,140];
  return {bg:"world"+(art+1)+".webp",btn:"btn-world"+(art+1)+".webp",
    hue:i<17?0:hues[i-17],music:art+1,
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffleArr(a,rand){for(var i=a.length-1;i>0;i--){var j=Math.floor(rand()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}

/* Chunk pattern above 500: 34 pairs, each pair a core chunk and an
   innovation chunk of the same size (5-10), so exactly 250 core and
   250 innovation levels. Innovation modes rotate through 8 exclusives. */
var CHUNK_SIZES=[5,6,7,8,9,7,6,5,8,9,10,6,7,5,8,9,10,7,6,5,8,9,10,6,7,5,8,9,10,7,6,7,5,10];
var MODE_ROTATION=["fog","budget","triple","ordered","lantern","storm","combo","temple"];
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
/* Difficulty overhaul (Rachid 2026-12-18): help/guidance only in
   levels 1-10. Hard specials start at 11 and combine early; the
   matching helpers (golden/harmony/lantern) survive only as a
   single bonus pair in a few bands, never as a crutch. */
var SPECIALS=["golden","harmony","chained","veiled","keygate","frozen","lantern","mirror"];
function specialsForLevel(level){
  if(level<=10)return [];
  if(level<=20)return ["chained"];
  if(level<=30)return ["veiled"];
  if(level<=45)return ["chained","veiled","golden"];
  if(level<=60)return ["keygate","chained","veiled"];
  if(level<=75)return ["frozen","veiled","chained"];
  if(level<=90)return ["mirror","chained","veiled"];
  if(level<=105)return ["keygate","frozen","veiled","harmony"];
  if(level<=120)return ["mirror","keygate","chained","veiled"];
  var HARD=["chained","veiled","keygate","frozen","mirror"];
  var block=Math.floor((level-121)/30);
  var n=level<=300?3:4,out=[];
  for(var i=0;i<n;i++)out.push(HARD[(block+i*2)%5]);
  if(block%4===3)out.push(block%8===3?"lantern":"golden");
  return out;
}
var LAYOUTS=["pyramid","turtle","fortress","garden","bridge","diamond","cross","twin","river","pagoda"];
function layoutForLevel(level){
  var world=Math.floor((level-1)/30),third=Math.floor(((level-1)%30)/10);
  return LAYOUTS[(world+third*3)%LAYOUTS.length];
}
function pairsForLevel(level){
  if(level===1)return 6;
  if(level===2)return 8;
  if(level<=10)return Math.round(14+(level-3)*(10/7));   /* 14..24 */
  if(level<=30)return Math.round(26+(level-11)*(10/19));  /* 26..36 */
  if(level<=120)return Math.round(37+(level-31)*(13/89)); /* 37..50 */
  if(level<=500)return Math.round(50+(level-121)*(12/379));/* 50..62 */
  return Math.round(60+(level-501)*(10/499));             /* 60..70 */
}
function facesForLevel(level,pairs){
  /* After level 10 every one of the 24 faces is in play, so a free
     tile usually has exactly one mate somewhere on the board and
     matching groups are scarce. First 10 levels ramp up gently. */
  if(level<=10)return Math.min(16,6+level);
  return 24;
}

/* Mode names + short explanations, 5 languages (in-engine so every
   host page and package shows them; {n} = budget / combo target). */
var MODE_I18N={
 core:{en:["Classic Mahjong","Tap two identical free tiles — nothing on top, left or right side open — to remove the pair. Clear the board."],
  ar:["الماهجونغ الكلاسيكي","المس قطعتين متماثلتين حرتين — لا شيء فوقهما، والجهة اليسرى أو اليمنى مفتوحة — لإزالة الزوج. أفرغ اللوحة كاملة."],
  fr:["Mahjong classique","Touche deux tuiles libres identiques — rien dessus, côté gauche ou droit ouvert — pour retirer la paire. Vide le plateau."],
  es:["Mahjong clásico","Toca dos fichas libres idénticas — nada encima, lado izquierdo o derecho abierto — para retirar la pareja. Vacía el tablero."],
  pt:["Mahjong clássico","Toca em duas peças livres idênticas — nada por cima, lado esquerdo ou direito aberto — para retirar o par. Limpa o tabuleiro."]},
 fog:{en:["Fog of the Valley","Exclusive: only free tiles show their face. Tiles that are not free stay hidden in the fog."],
  ar:["ضباب الوادي","حصري: القطع الحرة فقط تُظهر وجهها. القطع غير الحرة تبقى مخفية في الضباب."],
  fr:["Brouillard de la vallée","Exclusif : seules les tuiles libres montrent leur face. Les autres restent cachées dans le brouillard."],
  es:["Niebla del valle","Exclusivo: solo las fichas libres muestran su cara. Las demás quedan ocultas en la niebla."],
  pt:["Nevoeiro do vale","Exclusivo: só as peças livres mostram a face. As restantes ficam escondidas no nevoeiro."]},
 budget:{en:["Tap Budget","Exclusive: clear the board within {n} taps. Every tile tap counts, so choose carefully."],
  ar:["ميزانية اللمسات","حصري: أفرغ اللوحة في {n} لمسة كحد أقصى. كل لمسة قطعة تُحسب، فاختر بعناية."],
  fr:["Budget de touches","Exclusif : vide le plateau en {n} touches maximum. Chaque touche compte, choisis bien."],
  es:["Presupuesto de toques","Exclusivo: vacía el tablero en {n} toques como máximo. Cada toque cuenta, elige bien."],
  pt:["Orçamento de toques","Exclusivo: limpa o tabuleiro em {n} toques no máximo. Cada toque conta, escolhe bem."]},
 triple:{en:["Triple Match","Exclusive: tap THREE identical free tiles to remove the trio. Pairs no longer work."],
  ar:["المطابقة الثلاثية","حصري: المس ثلاث قطع متماثلة حرة لإزالة الثلاثي. الأزواج لم تعد تعمل."],
  fr:["Triple assortiment","Exclusif : touche TROIS tuiles libres identiques pour retirer le trio. Les paires ne marchent plus."],
  es:["Triple coincidencia","Exclusivo: toca TRES fichas libres idénticas para retirar el trío. Las parejas ya no funcionan."],
  pt:["Triplo combinado","Exclusivo: toca em TRÊS peças livres idênticas para retirar o trio. Os pares já não funcionam."]},
 ordered:{en:["Ordered Suits","Exclusive: match suits in order — bamboo, circles, glyphs, honors, then repeat. Only the glowing suit can be matched."],
  ar:["الأصناف المرتبة","حصري: طابق الأصناف بالترتيب — الخيزران، الدوائر، الرموز، الشرف، ثم كرر. لا يمكن مطابقة إلا الصنف المتوهج."],
  fr:["Familles ordonnées","Exclusif : assortis les familles dans l'ordre — bambou, cercles, glyphes, honneurs, puis recommence. Seule la famille brillante peut être assortie."],
  es:["Palos ordenados","Exclusivo: empareja los palos en orden — bambú, círculos, glifos, honores y repite. Solo se puede emparejar el palo brillante."],
  pt:["Naipes ordenados","Exclusivo: combina os naipes por ordem — bambu, círculos, glifos, honras e repete. Só o naipe brilhante pode ser combinado."]},
 lantern:{en:["Lantern Radius","Exclusive: faces are visible only on free tiles or near a glowing lantern tile. Match lanterns for a coin bonus."],
  ar:["نطاق الفانوس","حصري: الوجوه ظاهرة فقط على القطع الحرة أو قرب قطعة فانوس متوهجة. طابق الفوانيس للحصول على تلميح إضافي."],
  fr:["Rayon de lanterne","Exclusif : les faces ne sont visibles que sur les tuiles libres ou près d'une tuile lanterne brillante. Assortis les lanternes pour un indice bonus."],
  es:["Radio de farol","Exclusivo: las caras solo se ven en fichas libres o cerca de una ficha farol brillante. Empareja faroles para una pista extra."],
  pt:["Raio da lanterna","Exclusivo: as faces só são visíveis em peças livres ou perto de uma peça lanterna brilhante. Combina lanternas para uma dica extra."]},
 storm:{en:["Shuffle Storm","Exclusive: after every 4 pairs, the remaining tiles are re-dealt. The board always stays solvable."],
  ar:["عاصفة الخلط","حصري: بعد كل 6 أزواج، تُعاد توزيع القطع المتبقية. تبقى اللوحة قابلة للحل دائما."],
  fr:["Tempête de mélange","Exclusif : après chaque série de 6 paires, les tuiles restantes sont redistribuées. Le plateau reste toujours soluble."],
  es:["Tormenta de mezcla","Exclusivo: tras cada 6 parejas, las fichas restantes se reparten de nuevo. El tablero siempre se puede resolver."],
  pt:["Tempestade de baralhar","Exclusivo: após cada 6 pares, as peças restantes são redistribuídas. O tabuleiro continua sempre resolvível."]},
 combo:{en:["Combo Chain","Exclusive: reach a chain of {n} matches in a row without a mistake. A wrong tap breaks the chain."],
  ar:["سلسلة الكومبو","حصري: حقق سلسلة من {n} مطابقة متتالية دون خطأ. اللمسة الخاطئة تكسر السلسلة."],
  fr:["Chaîne combo","Exclusif : atteins une chaîne de {n} assortiments d'affilée sans erreur. Une mauvaise touche brise la chaîne."],
  es:["Cadena combo","Exclusivo: logra una cadena de {n} parejas seguidas sin fallar. Un toque erróneo rompe la cadena."],
  pt:["Cadeia combo","Exclusivo: alcança uma cadeia de {n} pares seguidos sem errar. Um toque errado quebra a cadeia."]},
 temple:{en:["No-Hint Temple","Exclusive: hints are forbidden in this temple and many faces are veiled until their tile is free."],
  ar:["معبد بلا تلميح","حصري: التلميحات ممنوعة في هذا المعبد ووجوه كثيرة محجبة حتى تصبح قطعتها حرة."],
  fr:["Temple sans indice","Exclusif : les indices sont interdits dans ce temple et beaucoup de faces sont voilées jusqu'à ce que leur tuile soit libre."],
  es:["Templo sin pistas","Exclusivo: las pistas están prohibidas en este templo y muchas caras están veladas hasta que su ficha sea libre."],
  pt:["Templo sem dicas","Exclusivo: as dicas são proibidas neste templo e muitas faces estão veladas até a peça ficar livre."]}
};
var SPECIAL_I18N={
 golden:{en:["Golden Tiles","Any two golden tiles match each other and pay a coin bonus."],
  ar:["القطع الذهبية","أي قطعتين ذهبيتين تتطابقان وتمنحان مكافأة عملات."],
  fr:["Tuiles dorées","Deux tuiles dorées quelconques s'assortissent et donnent un bonus de pièces."],
  es:["Fichas doradas","Dos fichas doradas cualesquiera se emparejan y dan un bonus de monedas."],
  pt:["Peças douradas","Duas peças douradas quaisquer combinam e dão um bónus de moedas."]},
 harmony:{en:["Harmony Tiles","Ringed harmony tiles match any other harmony tile, even with a different face."],
  ar:["قطع الانسجام","قطع الانسجام المحلّقة تطابق أي قطعة انسجام أخرى، حتى لو اختلف الوجه."],
  fr:["Tuiles d'harmonie","Les tuiles d'harmonie cerclées s'assortissent avec toute autre tuile d'harmonie, même de face différente."],
  es:["Fichas de armonía","Las fichas de armonía con anillo se emparejan con cualquier otra ficha de armonía, aunque la cara sea distinta."],
  pt:["Peças de harmonia","As peças de harmonia com anel combinam com qualquer outra peça de harmonia, mesmo com face diferente."]},
 chained:{en:["Chained Tiles","A chained tile stays locked until enough pairs have been removed."],
  ar:["القطع المسلّلة","تبقى القطعة المسلّلة مقفلة حتى تُزال أزواج كافية."],
  fr:["Tuiles enchaînées","Une tuile enchaînée reste verrouillée jusqu'à ce qu'assez de paires soient retirées."],
  es:["Fichas encadenadas","Una ficha encadenada permanece bloqueada hasta retirar suficientes parejas."],
  pt:["Peças acorrentadas","Uma peça acorrentada fica bloqueada até retirar pares suficientes."]},
 veiled:{en:["Veiled Tiles","A veiled tile hides its face until it becomes free."],
  ar:["القطع المحجبة","القطعة المحجبة تخفي وجهها حتى تصبح حرة."],
  fr:["Tuiles voilées","Une tuile voilée cache sa face jusqu'à devenir libre."],
  es:["Fichas veladas","Una ficha velada oculta su cara hasta ser libre."],
  pt:["Peças veladas","Uma peça velada esconde a face até ficar livre."]},
 keygate:{en:["Key & Gate","Match the starred key pair to unlock the gated tiles."],
  ar:["المفتاح والبوابة","طابق زوج المفتاح المميز بنجمة لفتح قطع البوابة."],
  fr:["Clé et portail","Assortis la paire clé étoilée pour déverrouiller les tuiles du portail."],
  es:["Llave y puerta","Empareja la pareja llave con estrella para desbloquear las fichas de la puerta."],
  pt:["Chave e portão","Combina o par chave com estrela para desbloquear as peças do portão."]},
 frozen:{en:["Frozen Tiles","A frozen tile thaws when a neighbouring tile is removed."],
  ar:["القطع المجمدة","تذوب القطعة المجمدة عند إزالة قطعة مجاورة لها."],
  fr:["Tuiles gelées","Une tuile gelée dégèle quand une tuile voisine est retirée."],
  es:["Fichas congeladas","Una ficha congelada se descongela cuando se retira una ficha vecina."],
  pt:["Peças congeladas","Uma peça congelada descongela quando uma peça vizinha é retirada."]},
 lantern:{en:["Lantern Tiles","Matching a glowing lantern pair grants a coin bonus."],
  ar:["قطع الفانوس","مطابقة زوج فانوس متوهج تمنح مكافأة عملات."],
  fr:["Tuiles lanternes","Assortir une paire de lanternes brillantes donne un bonus de pièces."],
  es:["Fichas farol","Emparejar un par de faroles brillantes da un bonus de monedas."],
  pt:["Peças lanterna","Combinar um par de lanternas brilhantes dá um bónus de moedas."]},
 mirror:{en:["Mirror Tiles","A mirror tile matches its mirrored counterpart, not an identical face."],
  ar:["قطع المرآة","قطعة المرآة تطابق نظيرتها المعكوسة، لا وجها متماثلا."],
  fr:["Tuiles miroir","Une tuile miroir s'assortit avec son reflet, pas avec une face identique."],
  es:["Fichas espejo","Una ficha espejo se empareja con su reflejo, no con una cara idéntica."],
  pt:["Peças espelho","Uma peça espelho combina com o seu reflexo, não com uma face idêntica."]}
};
var EXTRA_I18N={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 shuffle:{en:"Shuffle",ar:"خلط",fr:"Mélanger",es:"Mezclar",pt:"Baralhar"},
 pairsLeft:{en:"pairs left",ar:"زوج متبقٍّ",fr:"paires restantes",es:"parejas restantes",pt:"pares restantes"},
 triosLeft:{en:"trios left",ar:"ثلاثي متبقٍّ",fr:"trios restants",es:"tríos restantes",pt:"trios restantes"},
 tapsLeft:{en:"taps left",ar:"لمسة متبقية",fr:"touches restantes",es:"toques restantes",pt:"toques restantes"},
 combo:{en:"combo",ar:"كومبو",fr:"combo",es:"combo",pt:"combo"},
 time:{en:"Time",ar:"الوقت",fr:"Temps",es:"Tiempo",pt:"Tempo"},
 tile:{en:"Tile",ar:"قطعة",fr:"Tuile",es:"Ficha",pt:"Peça"},
 blocked:{en:"That tile is not free yet.",ar:"هذه القطعة ليست حرة بعد.",fr:"Cette tuile n'est pas encore libre.",es:"Esa ficha aún no es libre.",pt:"Essa peça ainda não está livre."},
 chainedMsg:{en:"Chained: remove {n} more pairs to unlock it.",ar:"مسلّلة: أزل {n} زوجا آخر لفتحها.",fr:"Enchaînée : retire encore {n} paires pour la déverrouiller.",es:"Encadenada: retira {n} parejas más para desbloquearla.",pt:"Acorrentada: retira mais {n} pares para a desbloquear."},
 gateMsg:{en:"Gated: match the starred key pair first.",ar:"مبوّبة: طابق زوج المفتاح المميز بنجمة أولا.",fr:"Portail : assortis d'abord la paire clé étoilée.",es:"Puerta: empareja primero la pareja llave con estrella.",pt:"Portão: combina primeiro o par chave com estrela."},
 frozenMsg:{en:"Frozen: remove a neighbouring tile to thaw it.",ar:"مجمدة: أزل قطعة مجاورة لإذابتها.",fr:"Gelée : retire une tuile voisine pour la dégeler.",es:"Congelada: retira una ficha vecina para descongelarla.",pt:"Congelada: retira uma peça vizinha para a descongelar."},
 suitMsg:{en:"Only the glowing suit can be matched now.",ar:"لا يمكن مطابقة إلا الصنف المتوهج الآن.",fr:"Seule la famille brillante peut être assortie maintenant.",es:"Ahora solo se puede emparejar el palo brillante.",pt:"Agora só o naipe brilhante pode ser combinado."},
 suits:{en:["Bamboo","Circles","Glyphs","Honors"],ar:["الخيزران","الدوائر","الرموز","الشرف"],fr:["Bambou","Cercles","Glyphes","Honneurs"],es:["Bambú","Círculos","Glifos","Honores"],pt:["Bambu","Círculos","Glifos","Honras"]},
 noMoves:{en:"No matching free tiles left. Shuffle the remaining tiles, undo, or restart.",ar:"لم تبقَ قطع حرة متطابقة. اخلط القطع المتبقية أو تراجع أو أعد البدء.",fr:"Plus de tuiles libres assorties. Mélange les tuiles restantes, annule ou recommence.",es:"No quedan fichas libres que coincidan. Mezcla las restantes, deshaz o reinicia.",pt:"Não restam peças livres combináveis. Baralha as restantes, anula ou recomeça."},
 shufflesLeft:{en:"shuffles left",ar:"خلطة متبقية",fr:"mélanges restants",es:"mezclas restantes",pt:"baralhamentos restantes"},
 noUndo:{en:"No undos left for this level.",ar:"لا تراجعات متبقية في هذا المستوى.",fr:"Plus d'annulations pour ce niveau.",es:"No quedan deshacer en este nivel.",pt:"Não restam anulações neste nível."},
 noShuffle:{en:"No shuffles left for this level.",ar:"لا خلطات متبقية في هذا المستوى.",fr:"Plus de mélanges pour ce niveau.",es:"No quedan mezclas en este nivel.",pt:"Não restam baralhamentos neste nível."},
 goldenBonus:{en:"Golden pair! Coin bonus.",ar:"زوج ذهبي! مكافأة عملات.",fr:"Paire dorée ! Bonus de pièces.",es:"¡Pareja dorada! Bonus de monedas.",pt:"Par dourado! Bónus de moedas."},
 lanternBonus:{en:"Lantern pair! Coin bonus.",ar:"زوج فانوس! مكافأة عملات.",fr:"Paire de lanternes ! Bonus de pièces.",es:"¡Pareja de faroles! Bonus de monedas.",pt:"Par de lanternas! Bónus de moedas."},
 stormMsg:{en:"The storm re-deals the remaining tiles!",ar:"العاصفة تعيد توزيع القطع المتبقية!",fr:"La tempête redistribue les tuiles restantes !",es:"¡La tormenta reparte de nuevo las fichas restantes!",pt:"A tempestade redistribui as peças restantes!"},
 budgetOut:{en:"Out of taps! Undo the last move or restart the level.",ar:"نفدت اللمسات! تراجع عن آخر حركة أو أعد بدء المستوى.",fr:"Plus de touches ! Annule le dernier coup ou recommence le niveau.",es:"¡Sin toques! Deshaz el último movimiento o reinicia el nivel.",pt:"Sem toques! Anula a última jogada ou recomeça o nível."},
 comboFail:{en:"Board cleared, but the combo chain target was missed. Undo or restart.",ar:"أُفرغت اللوحة، لكن هدف سلسلة الكومبو لم يتحقق. تراجع أو أعد البدء.",fr:"Plateau vidé, mais l'objectif de chaîne combo est manqué. Annule ou recommence.",es:"Tablero vacío, pero no se alcanzó la cadena combo. Deshaz o reinicia.",pt:"Tabuleiro limpo, mas o objetivo da cadeia combo falhou. Anula ou recomeça."},
 hintNone:{en:"No matching free tiles right now — shuffle or undo.",ar:"لا قطع حرة متطابقة الآن — اخلط أو تراجع.",fr:"Aucune tuile libre assortie pour le moment — mélange ou annule.",es:"Ahora no hay fichas libres que coincidan — mezcla o deshaz.",pt:"Sem peças livres combináveis agora — baralha ou anula."},
 hintForbidden:{en:"Hints are forbidden in the No-Hint Temple.",ar:"التلميحات ممنوعة في معبد بلا تلميح.",fr:"Les indices sont interdits dans le Temple sans indice.",es:"Las pistas están prohibidas en el Templo sin pistas.",pt:"As dicas são proibidas no Templo sem dicas."},
 tutorial1:{en:"Tap the two identical tiles at the ends of a row. Free tiles glow.",ar:"المس القطعتين المتماثلتين في طرفي صف. القطع الحرة تتوهج.",fr:"Touche les deux tuiles identiques aux extrémités d'une rangée. Les tuiles libres brillent.",es:"Toca las dos fichas idénticas en los extremos de una fila. Las fichas libres brillan.",pt:"Toca nas duas peças idênticas nas pontas de uma fila. As peças livres brilham."},
 tutorial2:{en:"Tiles under another tile are blocked. Clear the top pair first.",ar:"القطع تحت قطعة أخرى محجوبة. أزل الزوج العلوي أولا.",fr:"Les tuiles sous une autre tuile sont bloquées. Retire d'abord la paire du dessus.",es:"Las fichas bajo otra ficha están bloqueadas. Retira primero la pareja superior.",pt:"As peças sob outra peça estão bloqueadas. Retira primeiro o par de cima."}
};

/* Layout shapes on a unit grid. A tile at (x,y,z) is FREE when no
   tile sits on top of it (x,y,z+1) and its left or right neighbour
   cell on the same layer is empty. Masks are nested (each upper
   layer is a subset of the one below) so nothing floats. */
function mask(kind,x,y,z,W,H){
  var cx=(W-1)/2,cy=(H-1)/2;
  if(kind==="pyramid")return x>=z&&x<W-z&&y>=z&&y<H-z;
  if(kind==="pagoda"){var ix=Math.ceil(z/2),iy=Math.floor(z/2);
    return x>=ix&&x<W-ix&&y>=iy&&y<H-iy;}
  if(kind==="turtle"){var dx=(x-cx)/(W/2),dy=(y-cy)/(H/2);
    if(dx*dx+dy*dy<=1.12-z*0.24)return true;
    return z===0&&y===Math.round(cy)&&(x===0||x===W-1);}
  if(kind==="fortress"){
    if(z===0)return true;
    if(z===1){ /* walls + courtyard hole */
      if(x<1||x>=W-1||y<1||y>=H-1)return false;
      return !(x>=3&&x<W-3&&y>=3&&y<H-3);}
    if(z===2) /* inner wall ring, supported by the z=1 ring */
      return x>=2&&x<W-2&&y>=2&&y<H-2&&(x===2||x===W-3||y===2||y===H-3);
    /* corner towers on the inner wall */
    return (x===2||x===W-3)&&(y===2||y===H-3);}
  if(kind==="garden"){
    var gi=Math.ceil(z/2);
    if(x<gi||x>=W-gi||y<gi||y>=H-gi)return false;
    return true;}
  if(kind==="bridge"){
    var mid=Math.floor(H/2);
    if(z===0)return x<3||x>=W-3||(y>=mid-1&&y<=mid+1);
    if(z===1)return x>=1&&x<W-1&&y>=mid-1&&y<=mid+1;
    return x>=z&&x<W-z&&y>=mid-1&&y<=mid;}
  if(kind==="diamond")
    return Math.abs(x-cx)+Math.abs(y-cy)<=Math.min(W,H)/2+1.6-z*0.8;
  if(kind==="cross"){
    var ci=Math.floor(z/2);
    if(x<ci||x>=W-ci||y<ci||y>=H-ci)return false;
    return Math.abs(x-cx)<=2.5-z*0.4||Math.abs(y-cy)<=2.5-z*0.4;}
  if(kind==="twin"){
    if(z===0&&y===H-1)return true;
    var c1=(W-1)/4,c2=3*(W-1)/4,ti=Math.ceil(z/2);
    return y>=ti&&y<H-ti&&(Math.abs(x-c1)<=2.6-z*0.5||Math.abs(x-c2)<=2.6-z*0.5);}
  if(kind==="river"){
    var curve=cy+Math.sin(x/(W-1)*Math.PI*1.6)*H*0.2;
    return Math.abs(y-curve)<=2.8-z*0.45;}
  return true;
}
var SHAPE_CACHE={};
function shapeTiles(kind,W,H,L){
  var ck=kind+"|"+W+"|"+H+"|"+L;
  if(SHAPE_CACHE[ck])return SHAPE_CACHE[ck];
  var tiles=[];
  for(var z=0;z<L;z++)for(var y=0;y<H;y++)for(var x=0;x<W;x++)
    if(mask(kind,x,y,z,W,H))tiles.push({x:x,y:y,z:z});
  SHAPE_CACHE[ck]=tiles;
  return tiles;
}
function maxShapeTiles(kind){return shapeTiles(kind,9,8,5).length;}
function key3(x,y,z){return x+","+y+","+z;}
/* Grow/trim a shape to exactly N tiles, keeping mirror symmetry
   where possible and never leaving a floating tile: trimming only
   removes tiles with nothing above them, growing only adds tiles
   with support below (or on the ground layer). */
function adjustTiles(tiles,N,W,H,rand){
  tiles=tiles.slice();
  function present(){var s={};tiles.forEach(function(t){s[key3(t.x,t.y,t.z)]=t;});return s;}
  var guard=0;
  while(tiles.length>N&&guard++<400){
    var s=present(),need=tiles.length-N;
    var cands=tiles.filter(function(t){return !s[key3(t.x,t.y,t.z+1)];});
    cands.sort(function(a,b){
      var ea=Math.min(a.x,W-1-a.x,a.y,H-1-a.y),eb=Math.min(b.x,W-1-b.x,b.y,H-1-b.y);
      return (b.z-a.z)||(ea-eb)||(rand()-0.5);});
    var removed=false;
    if(need>=2){
      for(var i=0;i<cands.length&&!removed;i++){
        var t=cands[i],mx=W-1-t.x;
        if(mx===t.x)continue;
        var mate=s[key3(mx,t.y,t.z)];
        if(mate&&!s[key3(mx,t.y,t.z+1)]){
          tiles=tiles.filter(function(u){return u!==t&&u!==mate;});
          removed=true;
        }
      }
    }
    if(!removed&&cands.length){
      var drop=cands[0];
      tiles=tiles.filter(function(u){return u!==drop;});
    }
  }
  guard=0;
  while(tiles.length<N&&guard++<400){
    var s2=present(),need2=N-tiles.length,maxZ=0;
    tiles.forEach(function(t){if(t.z>maxZ)maxZ=t.z;});
    var adds=[];
    for(var z=0;z<=Math.min(4,maxZ+1);z++)for(var y=0;y<H;y++)for(var x=0;x<W;x++){
      if(s2[key3(x,y,z)])continue;
      if(z>0&&!s2[key3(x,y,z-1)])continue;
      var dc=Math.abs(x-(W-1)/2)+Math.abs(y-(H-1)/2);
      adds.push({x:x,y:y,z:z,score:z*3-dc+rand()*0.6});
    }
    adds.sort(function(a,b){return b.score-a.score;});
    var addMap={};adds.forEach(function(a){addMap[key3(a.x,a.y,a.z)]=a;});
    var added=false;
    if(need2>=2){
      for(var j=0;j<adds.length&&!added;j++){
        var a2=adds[j],mx2=W-1-a2.x;
        if(mx2===a2.x)continue;
        var mate2=addMap[key3(mx2,a2.y,a2.z)];
        if(mate2){tiles.push({x:a2.x,y:a2.y,z:a2.z},{x:mate2.x,y:mate2.y,z:mate2.z});added=true;}
      }
    }
    if(!added&&adds.length)tiles.push({x:adds[0].x,y:adds[0].y,z:adds[0].z});
    if(!adds.length)break;
  }
  return tiles;
}
function buildLayout(level,kind,targetTiles,rand){
  /* search box/layers whose natural shape count is closest to the
     target, phone-readable: at most 9 columns (31px tiles at
     320px), prefer 8-9 columns and a near-square board */
  var best=null;
  for(var W=5;W<=9;W++)for(var H=4;H<=8;H++)for(var L=1;L<=5;L++){
    var count=shapeTiles(kind,W,H,L).length;
    var score=Math.abs(count-targetTiles)*2+(count<targetTiles*0.55?60:0)
      +Math.max(0,W-8)*6+Math.max(0,7-W)*2
      +Math.abs(W-H-1)*3+(L<2?10:0)
      +(targetTiles>=52&&L<3?45:0)+(targetTiles>=92&&L<4?35:0)
      +(targetTiles>=72&&W<8?18:0);
    if(!best||score<best.score)best={W:W,H:H,L:L,score:score};
  }
  var tiles=shapeTiles(kind,best.W,best.H,best.L);
  tiles=adjustTiles(tiles,targetTiles,best.W,best.H,rand);
  return {tiles:tiles,cols:best.W,rows:best.H,layers:best.L};
}
/* Occupancy helpers shared by construction and the pure rules. */
function occupancy(tiles,removed){
  var occ={};
  tiles.forEach(function(t,i){if(!removed[i])occ[key3(t.x,t.y,t.z)]=i;});
  return occ;
}
function isFreeTile(tiles,removed,i){
  if(removed[i])return false;
  var t=tiles[i],left=false,right=false;
  for(var j=0;j<tiles.length;j++){
    if(removed[j]||j===i)continue;
    var u=tiles[j];
    if(u.x===t.x&&u.y===t.y&&u.z===t.z+1)return false;
    if(u.z===t.z&&u.y===t.y){
      if(u.x===t.x-1)left=true;
      else if(u.x===t.x+1)right=true;
    }
  }
  return !left||!right;
}
function freeList(tiles,removed){
  var occ=occupancy(tiles,removed),out=[];
  tiles.forEach(function(t,i){
    if(removed[i])return;
    if(occ[key3(t.x,t.y,t.z+1)]!==undefined)return;
    if(occ[key3(t.x-1,t.y,t.z)]===undefined||
       occ[key3(t.x+1,t.y,t.z)]===undefined)out.push(i);
  });
  return out;
}
/* Find a removal sequence: repeatedly take groupSize free tiles.
   Randomised greedy succeeds on these layouts with high probability;
   retries use the same deterministic stream. Returns null if every
   attempt strands tiles (caller retries with a fresh layout). */
function findRemovalSequence(tiles,removed,groupSize,rand,attempts){
  for(var a=0;a<(attempts||60);a++){
    var rem=removed.slice(),seq=[],left=0,freeSince={};
    rem.forEach(function(r){if(!r)left++;});
    var step=0;
    while(left>0){
      var free=freeList(tiles,rem);
      if(free.length<groupSize)break;
      free.forEach(function(i){
        if(freeSince[i]===undefined)freeSince[i]=step;});
      var scored=free.map(function(i){
        return {i:i,score:freeSince[i]+rand()*2.5};});
      scored.sort(function(x,y){return y.score-x.score;});
      var g=[];
      while(g.length<groupSize&&scored.length){
        /* alternate newest-freed and longest-waiting free tile */
        g.push((g.length%2===0?scored.shift():scored.pop()).i);
      }
      g.forEach(function(i){rem[i]=true;});
      seq.push(g);left-=groupSize;step++;
    }
    if(left===0)return seq;
  }
  return null;
}

/* Face-swap hill climbing: swapping whole group faces keeps the
   constructed solution legal, so we can minimise cross-group
   matching pairs among selectable tiles at several points along
   the solution. This is what makes choices scarce all game, not
   just at the opening. Golden/harmony/mirror groups never swap;
   ordered mode swaps only inside the same suit slot. */
function matchKey(t){
  if(t.kind==="golden")return "G";
  if(t.kind==="harmony")return "H";
  if(t.kind==="mirror")return "M"+(t.face>12?t.face-12:t.face);
  return "F"+t.face;
}
function optimizeFaces(level,tiles,seq,mode,rand){
  if(level<=10)return;
  var groups=seq.length,groupOf={};
  seq.forEach(function(g,gi){g.forEach(function(i){groupOf[i]=gi;});});
  var swappable=[];
  seq.forEach(function(g,gi){
    var k=tiles[g[0]].kind;
    if(k!=="golden"&&k!=="harmony"&&k!=="mirror")swappable.push(gi);
  });
  if(swappable.length<4)return;
  var probe={level:level,mode:mode,groupSize:seq[0].length,budget:0,
    tiles:tiles,specials:[]};
  var checkpoints=[0,0.25,0.5,0.75].map(function(frac){
    var step=Math.floor(groups*frac),removed=tiles.map(function(){return false;});
    for(var gi=0;gi<step;gi++)seq[gi].forEach(function(i){removed[i]=true;});
    var state={removed:removed,moves:step,taps:step*seq[0].length,
      combo:0,maxCombo:0,mismatches:0};
    var sel=[];
    tiles.forEach(function(t,i){if(canSelect(probe,state,i))sel.push(i);});
    return sel;
  });
  function objective(){
    var total=0;
    checkpoints.forEach(function(sel){
      var cnt={},sameGroup=0,seen={};
      sel.forEach(function(i){
        var key=matchKey(tiles[i]);
        cnt[key]=(cnt[key]||0)+1;
        var gk=groupOf[i];
        if(seen[gk])sameGroup++;else seen[gk]=true;
      });
      for(var k in cnt)total+=cnt[k]*(cnt[k]-1)/2;
      total-=sameGroup;
    });
    return total;
  }
  function swapFaces(ga,gb){
    var fa=tiles[seq[ga][0]].face,fb=tiles[seq[gb][0]].face;
    seq[ga].forEach(function(i){tiles[i].face=fb;});
    seq[gb].forEach(function(i){tiles[i].face=fa;});
  }
  var best=objective();
  for(var iter=0;iter<320&&best>0;iter++){
    var ga=swappable[Math.floor(rand()*swappable.length)];
    var gb=swappable[Math.floor(rand()*swappable.length)];
    if(ga===gb)continue;
    if(mode==="ordered"&&(ga%4)!==(gb%4))continue;
    if(tiles[seq[ga][0]].face===tiles[seq[gb][0]].face)continue;
    swapFaces(ga,gb);
    var val=objective();
    if(val<best)best=val;else swapFaces(ga,gb);
  }
}

/* Hand-built readable tutorials. Level 1: three rows, each row
   [a b b a] — the matching ends are free, then the middles open.
   Level 2 adds a stacked 2x2 cap whose diagonal pairs are free,
   teaching that covered tiles are blocked. */
function tutorial(level){
  var tiles=[],solution=[];
  function add(x,y,z,face){tiles.push({x:x,y:y,z:z,face:face,kind:"normal",unlockAt:0});return tiles.length-1;}
  if(level===1){
    var faces=[[1,2],[3,4],[5,6]];
    for(var r=0;r<3;r++){
      var a=add(0,r,0,faces[r][0]),b=add(1,r,0,faces[r][1]),
          c=add(2,r,0,faces[r][1]),d=add(3,r,0,faces[r][0]);
      solution.push([a,d],[b,c]);
    }
    return finishBoard(level,tiles,4,3,"tutorial",solution);
  }
  var faces2=[[1,2],[3,4],[5,6]];
  var base=[];
  for(var r2=0;r2<3;r2++){
    base.push([add(0,r2,0,faces2[r2][0]),add(1,r2,0,faces2[r2][1]),
               add(2,r2,0,faces2[r2][1]),add(3,r2,0,faces2[r2][0])]);
  }
  var t1=add(1,0,1,7),t2=add(2,0,1,8),t3=add(1,1,1,8),t4=add(2,1,1,7);
  solution.push([t1,t4],[t2,t3]);
  base.forEach(function(row){solution.push([row[0],row[3]],[row[1],row[2]]);});
  return finishBoard(level,tiles,4,3,"tutorial",solution);
}
function finishBoard(level,tiles,cols,rows,layout,solution){
  var mode=modeForLevel(level);
  var groups=solution.length,groupSize=mode==="triple"?3:2;
  var board={level:level,world:Math.min(33,Math.floor((level-1)/30)),
    cols:cols,rows:rows,layout:layout,tiles:tiles,mode:mode,
    specials:level<=2?[]:(mode==="core"?specialsForLevel(level):[mode]),
    pairs:groups,groupSize:groupSize,
    par:groups*groupSize,
    parTime:Math.max(40,Math.round(groups*(level<=10?8:level<=30?6:
      level<=120?5:level<=500?4.2:3.6))),
    budget:mode==="budget"?groups*2+Math.max(4,Math.round(groups*0.12)):0,
    comboTarget:mode==="combo"?Math.min(18,Math.max(10,Math.round(groups/3.2))):0,
    shuffles:level<=10?2:(level<=750?1:0),
    undos:level<=10?99:(level<=120?3:(level<=500?2:1)),
    solution:solution};
  return board;
}
/* Deal faces + specials onto a removal sequence. Group index in the
   sequence = how many groups are already removed when this group is
   taken in the constructed solution, which is exactly what chained
   unlock counts, key-before-gate and frozen neighbours rely on. */
function neighbourListsFor(tiles){
  return tiles.map(function(t,i){
    var out=[];
    tiles.forEach(function(u,j){
      if(j===i)return;
      var adj=(u.z===t.z&&Math.abs(u.x-t.x)+Math.abs(u.y-t.y)===1)||
              (u.x===t.x&&u.y===t.y&&u.z===t.z-1);
      if(adj)out.push(j);
    });
    return out;
  });
}
function dealFaces(level,tiles,seq,mode,specials,rand,state,nbLists){
  var groups=seq.length;
  var facePool=[];
  var F=facesForLevel(level,groups);
  var allFaces=[];for(var f=1;f<=24;f++)allFaces.push(f);
  shuffleArr(allFaces,rand);
  facePool=allFaces.slice(0,F);
  var deck=[],steps=[5,7,11,13,17,19,23].filter(function(st){
    var a=st,b=facePool.length;while(b){var r=a%b;a=b;b=r;}return a===1;});
  var step=steps.length?steps[Math.floor(rand()*steps.length)]:1;
  var off=Math.floor(rand()*facePool.length);
  for(var di=0;di<groups;di++)deck.push(facePool[(off+di*step)%facePool.length]);
  var kindOf={},faceOf={},unlockOf={};
  seq.forEach(function(g,gi){kindOf[gi]="normal";faceOf[gi]=deck[gi];});
  if(mode==="ordered"){
    /* suit of group gi is gi%4; deal a face inside that suit */
    var suitDeck=[[],[],[],[]];
    for(var s=0;s<4;s++){for(var k=1;k<=6;k++)suitDeck[s].push(s*6+k);shuffleArr(suitDeck[s],rand);}
    var suitPos=[0,0,0,0];
    seq.forEach(function(g,gi){
      var suit=(gi+(state?state.moves:0))%4;
      faceOf[gi]=suitDeck[suit][suitPos[suit]++%6];
    });
    return applyDeal(tiles,seq,kindOf,faceOf,unlockOf,rand);
  }
  var wanted=[];
  function cnt(ratio,lo,hi){return Math.max(lo,Math.min(hi,Math.round(groups*ratio)));}
  if(mode==="temple")wanted=[["veiled",cnt(0.55,6,30)],["chained",cnt(0.12,3,7)],["keygate",1]];
  else if(mode==="lantern")wanted=[["lantern",2],["veiled",cnt(0.3,5,16)],["frozen",cnt(0.12,3,7)],["chained",cnt(0.12,3,7)],["keygate",1]];
  else if(mode==="fog")wanted=[["chained",cnt(0.14,3,8)],["frozen",cnt(0.12,3,7)],["keygate",1]];
  else if(mode==="budget")wanted=[["chained",cnt(0.14,3,8)],["veiled",cnt(0.28,5,15)],["keygate",1]];
  else if(mode==="triple")wanted=[["veiled",cnt(0.3,5,14)],["chained",cnt(0.12,3,6)],["frozen",cnt(0.1,2,5)],["keygate",1]];
  else if(mode==="ordered")wanted=[["chained",cnt(0.14,3,8)],["veiled",cnt(0.24,4,13)],["keygate",1]];
  else if(mode==="storm")wanted=[["veiled",cnt(0.3,5,16)],["frozen",cnt(0.12,3,7)],["chained",cnt(0.12,3,7)],["keygate",1]];
  else if(mode==="combo")wanted=[["chained",cnt(0.14,3,8)],["veiled",cnt(0.28,5,15)],["frozen",cnt(0.12,3,7)],["keygate",1]];
  else wanted=specials.map(function(sp){
    var n;
    if(sp==="keygate")n=1;
    else if(sp==="golden"||sp==="harmony"||sp==="lantern")n=1;
    else if(sp==="veiled")n=cnt(0.28,4,15);
    else n=cnt(0.15,3,9);
    if(specials.length>=4&&sp!=="veiled"&&n>1)n=Math.max(2,Math.round(n*0.8));
    return [sp,n];
  });
  var groupIndexOfTile={};
  seq.forEach(function(g,gi){g.forEach(function(i){groupIndexOfTile[i]=gi;});});
  var neighbourLists=nbLists||neighbourListsFor(tiles);
  function neighbours(i){return neighbourLists[i];}
  var used={};
  function pickGroups(count,filter){
    var cands=[];
    for(var gi=0;gi<groups;gi++)
      if(!used[gi]&&(!filter||filter(gi)))cands.push(gi);
    shuffleArr(cands,rand);
    var picked=cands.slice(0,count);
    picked.forEach(function(gi){used[gi]=true;});
    return picked;
  }
  var ok=true;
  wanted.forEach(function(w){
    var sp=w[0],count=w[1];
    if(sp==="keygate"){
      var keyPick=pickGroups(1,function(gi){return gi<=2;});
      if(!keyPick.length){ok=false;return;}
      kindOf[keyPick[0]]="key";
      var gateCount=Math.max(3,Math.min(8,Math.round(groups*0.14)));
      var gates=pickGroups(gateCount,function(gi){return gi>keyPick[0]+1;});
      if(gates.length<2){ok=false;return;}
      gates.forEach(function(gi){kindOf[gi]="gate";});
      return;
    }
    var filter=null;
    if(sp==="chained")filter=function(gi){return gi>=4;};
    if(sp==="veiled")filter=function(gi){return gi>=2;};
    if(sp==="frozen")filter=function(gi){
      if(gi<3)return false;
      return seq[gi].every(function(i){
        return neighbours(i).some(function(j){
          return groupIndexOfTile[j]!==undefined&&groupIndexOfTile[j]<gi;});
      });
    };
    var picked=pickGroups(count,filter);
    if(picked.length<count){ok=false;return;}
    picked.forEach(function(gi){
      kindOf[gi]=sp;
      if(sp==="chained")
        unlockOf[gi]=(state?state.moves:0)+Math.max(1,Math.min(gi,gi-1));
    });
  });
  if(!ok)return false;
  return applyDeal(tiles,seq,kindOf,faceOf,unlockOf,rand);
}
function applyDeal(tiles,seq,kindOf,faceOf,unlockOf,rand){
  seq.forEach(function(g,gi){
    var kind=kindOf[gi];
    g.forEach(function(i,idx){
      var t=tiles[i];
      t.kind=kind;t.unlockAt=unlockOf[gi]||0;
      if(kind==="golden")t.face=0;
      else if(kind==="harmony")t.face=21+((gi+idx*2)%4);
      else if(kind==="mirror"){
        var base=1+(faceOf[gi]-1)%12;
        t.face=idx===0?base:base+12;
      }
      else t.face=faceOf[gi];
    });
  });
  return true;
}
function generate(level){
  if(level<=2)return tutorial(level);
  var mode=modeForLevel(level);
  var specials=mode==="core"?specialsForLevel(level):[mode];
  var pairs=pairsForLevel(level);
  var groupSize=mode==="triple"?3:2;
  var kind=layoutForLevel(level);
  var capTiles=Math.ceil(maxShapeTiles(kind)*1.12);
  var targetTiles=Math.min(pairs*groupSize,capTiles,groupSize===3?138:144);
  targetTiles-=targetTiles%groupSize;
  var rand=rng(level*2654435761+424243);
  var lay=null;
  for(var lt=0;lt<12&&!lay;lt++){
    var cand=buildLayout(level,kind,targetTiles,rand);
    if(cand.tiles.length===targetTiles)lay=cand;
  }
  if(lay){
    /* scarce choices: after the 10 learning levels keep the deal
       whose opening offers the fewest matching groups (was 6-11),
       so the player must search and plan instead of tapping any
       pair. Best-of-N with a hard bound keeps level load fast. */
    var tries=level<=10?1:(level<=120?8:6),best=null,bestAvail=1e9;
    var nbLists=neighbourListsFor(lay.tiles);
    for(var attempt=0;attempt<tries;attempt++){
      var tiles=lay.tiles.map(function(t){
        return {x:t.x,y:t.y,z:t.z,face:1,kind:"normal",unlockAt:0};});
      var removed=tiles.map(function(){return false;});
      var seq=findRemovalSequence(tiles,removed,groupSize,rand,14);
      if(!seq)continue;
      if(!dealFaces(level,tiles,seq,mode,specials,rand,null,nbLists))continue;
      optimizeFaces(level,tiles,seq,mode,rand);
      var board=finishBoard(level,tiles,lay.cols,lay.rows,kind,seq);
      var avail=countAvailableGroups(board,initialState(board),
        bestAvail===1e9?99:bestAvail);
      if(avail>=1&&avail<bestAvail){best=board;bestAvail=avail;}
      if(bestAvail<=(level<=30?3:4))break;
    }
    if(best)return best;
  }
  /* Deterministic fallback (should never trigger; verify asserts
     layout variety, so a silent fallback would be caught): a plain
     pyramid with the same construction. */
  var lay2=buildLayout(level,"pyramid",targetTiles,rand);
  var tiles2=lay2.tiles.map(function(t){
    return {x:t.x,y:t.y,z:t.z,face:1,kind:"normal",unlockAt:0};});
  var seq2=findRemovalSequence(tiles2,tiles2.map(function(){return false;}),groupSize,rand,400);
  dealFaces(level,tiles2,seq2,mode,[],rand,null);
  return finishBoard(level,tiles2,lay2.cols,lay2.rows,"pyramid",seq2);
}
/* ---- pure rules, shared by the game and src/verify_levels.js ---- */
function initialState(board){
  return {removed:board.tiles.map(function(){return false;}),
    moves:0,taps:0,combo:0,maxCombo:0,mismatches:0};
}
function suitOf(face){return Math.floor((face-1)/6);}
function tilesMatch(a,b){
  if(a.kind==="golden"&&b.kind==="golden")return true;
  if(a.kind==="harmony"&&b.kind==="harmony")return true;
  if(a.kind==="mirror"&&b.kind==="mirror")
    return Math.abs(a.face-b.face)===12;
  if(a.kind==="golden"||b.kind==="golden")return false;
  if(a.kind==="harmony"||b.kind==="harmony")return false;
  if(a.kind==="mirror"||b.kind==="mirror")return false;
  return a.face===b.face;
}
function keyRemoved(board,state){
  var has=false,all=true;
  board.tiles.forEach(function(t,i){
    if(t.kind==="key"){has=true;if(!state.removed[i])all=false;}});
  return !has||all;
}
function blockReason(board,state,i){
  /* null when selectable, else a reason key for the UI message */
  if(state.removed[i])return "gone";
  if(!isFreeTile(board.tiles,state.removed,i))return "blocked";
  var t=board.tiles[i];
  if(t.kind==="chained"&&state.moves<t.unlockAt)return "chained";
  if(t.kind==="gate"&&!keyRemoved(board,state))return "gate";
  if(t.kind==="frozen"){
    var thawed=board.tiles.some(function(u,j){
      if(j===i||!state.removed[j])return false;
      return (u.z===t.z&&Math.abs(u.x-t.x)+Math.abs(u.y-t.y)===1)||
             (u.x===t.x&&u.y===t.y&&u.z===t.z-1);
    });
    if(!thawed)return "frozen";
  }
  return null;
}
function canSelect(board,state,i){return blockReason(board,state,i)===null;}
function groupLegal(board,state,ids){
  if(ids.length!==board.groupSize)return false;
  var seen={};
  for(var k=0;k<ids.length;k++){
    if(seen[ids[k]]||!canSelect(board,state,ids[k]))return false;
    seen[ids[k]]=true;
  }
  for(var a=0;a<ids.length;a++)for(var b=a+1;b<ids.length;b++)
    if(!tilesMatch(board.tiles[ids[a]],board.tiles[ids[b]]))return false;
  if(board.mode==="ordered"){
    var suit=state.moves%4;
    if(suitOf(board.tiles[ids[0]].face)!==suit)return false;
  }
  if(board.mode==="budget"&&state.taps+ids.length>board.budget)return false;
  return true;
}
function applyGroup(board,state,ids){
  var next={removed:state.removed.slice(),moves:state.moves+1,
    taps:state.taps+ids.length,combo:state.combo+1,
    maxCombo:Math.max(state.maxCombo,state.combo+1),
    mismatches:state.mismatches};
  ids.forEach(function(i){next.removed[i]=true;});
  return next;
}
function remainingCount(state){
  return state.removed.filter(function(r){return !r;}).length;
}
function findHintGroup(board,state){
  var free=[];
  board.tiles.forEach(function(t,i){if(canSelect(board,state,i))free.push(i);});
  for(var a=0;a<free.length;a++)for(var b=a+1;b<free.length;b++){
    if(board.groupSize===2){
      if(groupLegal(board,state,[free[a],free[b]]))return [free[a],free[b]];
    }else{
      for(var c=b+1;c<free.length;c++)
        if(groupLegal(board,state,[free[a],free[b],free[c]]))
          return [free[a],free[b],free[c]];
    }
  }
  return null;
}
function countAvailableGroups(board,state,cap){
  var free=[],count=0,used={};
  board.tiles.forEach(function(t,i){if(canSelect(board,state,i))free.push(i);});
  var suit=board.mode==="ordered"?state.moves%4:-1;
  for(var a=0;a<free.length&&count<cap;a++){
    if(used[free[a]])continue;
    if(suit>=0&&suitOf(board.tiles[free[a]].face)!==suit)continue;
    for(var b=a+1;b<free.length;b++){
      if(used[free[b]])continue;
      if(!tilesMatch(board.tiles[free[a]],board.tiles[free[b]]))continue;
      if(board.groupSize===2){
        used[free[a]]=true;used[free[b]]=true;count++;break;
      }
      var done=false;
      for(var c=b+1;c<free.length;c++){
        if(used[free[c]])continue;
        if(tilesMatch(board.tiles[free[a]],board.tiles[free[c]])){
          used[free[a]]=true;used[free[b]]=true;used[free[c]]=true;
          count++;done=true;break;
        }
      }
      if(done)break;
    }
  }
  return count;
}
function faceVisible(board,state,i){
  var t=board.tiles[i];
  if(state.removed[i])return false;
  var free=isFreeTile(board.tiles,state.removed,i);
  if(t.kind==="veiled"&&!free)return false;
  if(board.mode==="fog"&&!free)return false;
  if(board.mode==="lantern"&&!free){
    var near=board.tiles.some(function(u,j){
      return u.kind==="lantern"&&!state.removed[j]&&
        Math.abs(u.x-t.x)+Math.abs(u.y-t.y)+Math.abs(u.z-t.z)*2<=1;});
    if(!near)return false;
  }
  return true;
}
/* Re-deal the remaining tiles (player shuffle + shuffle storm):
   faces/kinds are dealt onto a fresh removal sequence of the
   remaining positions, so the board stays solvable by construction.
   Returns {tiles, solution} or null when no sequence was found. */
function redeal(board,state,seed){
  var rand=rng(seed>>>0);
  var tiles=board.tiles.map(function(t){
    return {x:t.x,y:t.y,z:t.z,face:t.face,kind:t.kind,unlockAt:t.unlockAt};});
  var nbLists=neighbourListsFor(tiles);
  for(var attempt=0;attempt<60;attempt++){
    var seq=findRemovalSequence(tiles,state.removed,board.groupSize,rand,30);
    if(!seq)continue;
    var specials=board.mode==="core"?board.specials:[board.mode];
    /* a gate whose key is already gone must not re-lock the board */
    if(board.mode==="core"&&specials.indexOf("keygate")>=0&&keyRemoved(board,state))
      specials=specials.filter(function(s){return s!=="keygate";});
    var copy=tiles.map(function(t){
      return {x:t.x,y:t.y,z:t.z,face:t.face,kind:t.kind,unlockAt:t.unlockAt};});
    if(!dealFaces(board.level,copy,seq,board.mode,specials,rand,state,nbLists))continue;
    var probe={level:board.level,mode:board.mode,groupSize:board.groupSize,
      budget:board.budget,tiles:copy,specials:board.specials};
    if(!groupLegal(probe,state,seq[0]))continue;
    return {tiles:copy,solution:seq};
  }
  return null;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,LAYOUTS:LAYOUTS,
    SPECIALS:SPECIALS,specialsForLevel:specialsForLevel,
    layoutForLevel:layoutForLevel,pairsForLevel:pairsForLevel,
    facesForLevel:facesForLevel,modeForLevel:modeForLevel,
    CHUNK_SIZES:CHUNK_SIZES,MODE_ROTATION:MODE_ROTATION,
    MODE_I18N:MODE_I18N,SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N,
    initialState:initialState,isFreeTile:isFreeTile,freeList:freeList,
    tilesMatch:tilesMatch,blockReason:blockReason,canSelect:canSelect,
    groupLegal:groupLegal,applyGroup:applyGroup,
    remainingCount:remainingCount,findHintGroup:findHintGroup,
    countAvailableGroups:countAvailableGroups,faceVisible:faceVisible,
    redeal:redeal,suitOf:suitOf,keyRemoved:keyRemoved};
  return;}

/* ---------------- browser game ---------------- */
var CFG=window.NOVAMAHJONG_CONFIG||{};
var I18N=window.NOVAMAHJONG_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novamahjong-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novamahjong")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novamahjong",JSON.stringify(store));}catch(e){}}
if(!CFG['owner'+'Mode']&&!CFG['pre'+'view']){var done=Object.keys(store.stars||{}).filter(function(k){return store.stars[k]>0;}).length;store.unlocked=Math.min(store.unlocked,done+1);}
store.level=Math.min(Math.max(1,store.level),maxLevel);
if(CFG.preview)store.unlocked=Math.min(Math.max(1,store.unlocked),maxLevel); /* preview: win level 1 to unlock level 2; level 2 is last */
var board=null,moves=0,hintUsed=false,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40" onerror="this.remove()">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600" onerror="this.style.visibility=\'hidden\'">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaMahjong Tales")+'</h2>'+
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
 '<button class="aq-icon" id="aq-fs" type="button" aria-label="'+t("fullscreen")+'">'+icon("fullscreen")+'</button></div>'+
 ' <div class="aq-stats"><span class="aq-capsule" id="aq-world"></span><span class="aq-capsule" id="aq-flow"></span><span class="aq-capsule" id="aq-time"></span><span class="aq-capsule" id="aq-moves"></span>'+
 '<button class="aq-capsule aq-wallet" id="aq-wallet" type="button"></button></div>'+
 '<div class="aq-board-wrap"><div class="aq-board" id="aq-board" role="grid" aria-label="'+(CFG.gameName||"")+'"></div></div>'+
 ' <div class="aq-controls aq-controls4"><button class="aq-btn" id="aq-undo" type="button">'+icon("back","aq-back-ic")+'<span>'+t("undo")+'</span></button>'+
 '<button class="aq-btn" id="aq-hint" type="button">'+icon("hint")+'<span>'+t("hint")+' <span id="aq-hints"></span></span></button>'+
 '<button class="aq-btn" id="aq-shuffle" type="button">'+icon("levels")+'<span>'+t("shuffle")+'</span></button>'+
 '<button class="aq-btn" id="aq-restart" type="button">'+icon("restart")+'<span>'+t("restart")+'</span></button></div>'+
 '<div class="aq-winbar" id="aq-winbar" hidden></div>'+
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
var DAILY=[{coins:30},{coins:45},{gems:2},{coins:90},{coins:90},{gems:4,coins:40},{coins:180,gems:6}];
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
    "   "+icon("heart","aq-ic-sm")+" "+store.streak+" "+t("dayStreak");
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
    "<p>"+icon("coin","aq-ic-sm")+" "+store.coins+"   "+icon("gem","aq-ic-sm")+" "+store.gems+"</p>"+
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
  var seq=[0,2,4,3,5,4,2,1,0,2,3,2,4,5,4,2];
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
  if(!started||store.muted||paused||!audio()||window.NOVAMAHJONG_ASSETS)return;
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
    if(!musicFailed&&!window.NOVAMAHJONG_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVAMAHJONG_ASSETS&&SFXMAP[name]){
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
  if(name==="match"){tone(880,0.12,"triangle",0.07);tone(1175,0.14,"sine",0.06,0.06);}
  if(name==="locked")tone(180,0.12,"square",0.03);
  if(name==="flow"||name==="hint"||name==="unlock")tone(880,0.18,"sine",0.05);
  if(name==="shuffle"){tone(520,0.09,"triangle",0.05);tone(440,0.09,"triangle",0.05,0.08);}
  if(name==="win")[523,659,784,1047].forEach(function(f,i){tone(f,0.5,"triangle",0.09,i*0.13);});
}

function asset(name){if(window.NOVAMAHJONG_ASSETS&&window.NOVAMAHJONG_ASSETS[name])return window.NOVAMAHJONG_ASSETS[name];return (CFG.assetBase||"assets/")+name;}

var state=null,selected=[],shufflesLeft=2,undosLeft=99,undoUsed=0,
    shuffleUsed=false,elapsed=0,lastTick=0,
    finalGroup=null,bonusClaimed={},toastMsg="";
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
root.style.setProperty("--btn-img","url('"+asset(WORLDS[0].btn)+"')");
var FACE_GLYPHS=["★","竹","◉","✿","龍","風","☾","☀","♞","♜","⚑","✦",
  "❀","♣","◆","●","▲","■","♥","♠","✚","☘","⚜","✧","♛"];
function tileFaceSrc(t){
  if(t.kind==="golden")return asset("tile-golden.webp");
  return asset("tile-"+String(t.face).padStart(2,"0")+".webp");
}
function loadLevel(level){
  board=generate(level);state=initialState(board);
  moves=0;hintUsed=false;undoStack=[];won=false;paused=false;
  celebrating=false;selected=[];shufflesLeft=board.shuffles;
  undosLeft=board.undos;undoUsed=0;shuffleUsed=false;elapsed=0;
  /* hints and guidance exist only in the first 10 learning levels */
  var hintBtn=$("aq-hint");
  if(hintBtn)hintBtn.style.display=level<=10?"":"none";
  var controls=document.querySelector(".aq-controls");
  if(controls)controls.className="aq-controls "+
    (level<=10?"aq-controls4":"aq-controls3");
  finalGroup=null;bonusClaimed={};toastMsg="";
  if(winTimer){clearTimeout(winTimer);winTimer=null;}
  var wb=$('aq-winbar');if(wb)wb.hidden=true;
  root.classList.remove('aq-celebrating');
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  $("aq-world").textContent=(world.names[lang]||world.names.en);
  var b=$("aq-board");b.innerHTML="";root.dataset.world=board.world+1;
  /* board geometry: tile aspect 3:4, each layer offset up-right;
     --board-ratio lets CSS fit width and height on any phone */
  var unitW=board.cols+0.62,unitH=board.rows*1.34+0.5;
  root.style.setProperty("--board-ratio",(unitW/unitH).toFixed(4));
  b.style.aspectRatio=unitW+" / "+unitH;
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVAMAHJONG_ASSETS||window.NOVAMAHJONG_ASSETS[btnName])
    root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  board.tiles.forEach(function(tile,i){
    var cell=document.createElement("button");cell.type="button";
    cell.className="mj-tile";cell.dataset.i=i;
    cell.setAttribute("aria-label",t("tile")+" "+(i+1));
    cell.style.left=((tile.x+tile.z*0.16)/unitW*100)+"%";
    cell.style.top=(((board.rows-1-tile.y)*1.34+0.34-tile.z*0.13)/unitH*100)+"%";
    cell.style.width=(1/unitW*100)+"%";
    cell.style.height=(1.34/unitH*100)+"%";
    cell.style.zIndex=String(tile.z*200+(board.rows-tile.y)*10+tile.x);
    cell.innerHTML='<span class="mj-body"><span class="mj-glyph"></span>'+
      '<img class="mj-face" alt="" draggable="false" '+
      'onerror="this.remove()"></span><span class="mj-badge"></span>';
    cell.addEventListener("click",function(){tapTile(i);});
    b.appendChild(cell);
  });
  setupModeBar();hideOverlay();render();
}
function modeEntries(){
  /* badge entries: ultimate mode, or the level's special(s), or
     the tutorial/classic explanation */
  if(board.level<=2)return [{name:t(board.level===1?"tutorial1":"tutorial2"),desc:"",tutorial:true}];
  function firstIntro(isMode,key){
    for(var l=11;l<board.level;l++){
      if(isMode?modeForLevel(l)===key:
        specialsForLevel(l).indexOf(key)>=0)return false;
    }
    return true;
  }
  if(board.mode!=="core"){
    var m=MODE_I18N[board.mode],pair=m[lang]||m.en;
    var n=board.mode==="budget"?board.budget:board.comboTarget;
    return [{name:pair[0],exclusive:true,
      desc:firstIntro(true,board.mode)?pair[1].replace("{n}",n):""}];
  }
  if(board.specials.length)
    return board.specials.map(function(sp){
      var s=SPECIAL_I18N[sp],pair=s[lang]||s.en;
      return {name:pair[0],
        desc:(board.level<=10||firstIntro(false,sp))?pair[1]:""};});
  if(board.level>500){
    var c=MODE_I18N.core,pair2=c[lang]||c.en;
    return [{name:pair2[0],desc:pair2[1]}];
  }
  return [];
}
function setupModeBar(){
  var bar=document.getElementById("aq-modebar");
  if(!bar){
    bar=document.createElement("div");bar.id="aq-modebar";bar.className="aq-modebar";
    var stats=document.querySelector(".aq-stats");
    stats.parentNode.insertBefore(bar,stats.nextSibling);
  }
  var entries=modeEntries();
  if(!entries.length){bar.hidden=true;return;}
  bar.hidden=false;
  bar.innerHTML=entries.map(function(e,i){
    return '<button class="aq-mode-badge'+(e.exclusive?" aq-mode-exclusive":"")+
      '" data-mode="'+i+'" type="button">'+e.name+'</button>';}).join("")+
    (entries.some(function(e){return e.desc;})?
      '<span class="aq-mode-desc">'+entries.map(function(e){return e.desc;}).join(" ")+'</span>':"")+
    '<span class="aq-mode-state" id="aq-mode-state"></span>';
  Array.prototype.forEach.call(bar.querySelectorAll("[data-mode]"),function(btn){
    btn.onclick=function(){
      var e=entries[Number(btn.dataset.mode)];
      paused=true;
      showOverlay("<h3>"+e.name+"</h3>"+(e.desc?"<p>"+e.desc+"</p>":"")+
        (e.exclusive?"<p>"+(EXTRA_I18N.exclusive[lang]||EXTRA_I18N.exclusive.en)+"</p>":"")+
        '<button class="aq-btn aq-btn-main" id="aq-close" type="button">'+t("close")+"</button>");
      document.getElementById("aq-close").onclick=closeCard;
    };
  });
}
function fmtTime(sec){
  var m=Math.floor(sec/60),s=Math.floor(sec%60);
  return m+":"+String(s).padStart(2,"0");
}
function render(){
  var cells=$("aq-board").children;
  board.tiles.forEach(function(tile,i){
    var cell=cells[i];
    var gone=state.removed[i]&&!(finalGroup&&finalGroup.indexOf(i)>=0);
    cell.classList.toggle("mj-gone",!!gone);
    cell.classList.toggle("mj-final",!!(finalGroup&&finalGroup.indexOf(i)>=0));
    if(gone)return;
    var reason=blockReason(board,state,i);
    var free=isFreeTile(board.tiles,state.removed,i);
    var guided=board.level<=10;
    cell.classList.toggle("mj-free",guided&&free&&!reason);
    cell.classList.toggle("mj-blocked",guided&&!!reason);
    cell.classList.toggle("mj-sel",selected.indexOf(i)>=0);
    cell.classList.toggle("mj-golden",tile.kind==="golden");
    cell.classList.toggle("mj-harmony",tile.kind==="harmony");
    cell.classList.toggle("mj-mirror",tile.kind==="mirror");
    cell.classList.toggle("mj-lantern",tile.kind==="lantern");
    cell.classList.toggle("mj-frozen",tile.kind==="frozen"&&reason==="frozen");
    cell.classList.toggle("mj-suit-glow",false);
    var visible=faceVisible(board,state,i)||(finalGroup&&finalGroup.indexOf(i)>=0);
    var img=cell.querySelector(".mj-face");
    var glyph=cell.querySelector(".mj-glyph");
    var want=visible?tileFaceSrc(tile):asset("tile-back.webp");
    if(img&&img.getAttribute("src")!==want)img.src=want;
    if(glyph)glyph.textContent=visible?(FACE_GLYPHS[tile.face]||""):"";
    var badge=cell.querySelector(".mj-badge"),badgeHtml="";
    if(tile.kind==="chained"&&reason==="chained")
      badgeHtml='<span class="mj-lock">'+icon("lock","mj-badge-ic")+
        (board.level<=10?'<b>'+(tile.unlockAt-state.moves)+"</b>":"")+"</span>";
    else if(tile.kind==="gate"&&reason==="gate")
      badgeHtml='<span class="mj-lock">'+icon("lock","mj-badge-ic")+"</span>";
    else if(tile.kind==="key"&&!state.removed[i])
      badgeHtml='<span class="mj-key">'+icon("star","mj-badge-ic")+"</span>";
    else if(tile.kind==="frozen"&&reason==="frozen")
      badgeHtml='<span class="mj-frost">❄</span>';
    if(badge&&badge.innerHTML!==badgeHtml)badge.innerHTML=badgeHtml;
  });
  var left=remainingCount(state)/board.groupSize;
  $("aq-flow").innerHTML='<img class="aq-ic aq-ic-sm" src="'+asset("icon-levels.webp")+
    '" alt="" onerror="this.style.visibility=\'hidden\'"> '+left+" "+
    t(board.groupSize===3?"triosLeft":"pairsLeft");
  $("aq-moves").textContent=t("moves")+" "+state.taps+
    (board.mode==="budget"?" / "+board.budget:"");
  $("aq-time").textContent=t("time")+" "+fmtTime(elapsed);
  var ms=document.getElementById("aq-mode-state");
  if(ms){
    var parts=[];
    if(toastMsg)parts.push(toastMsg);
    if(board.mode==="budget")
      parts.push(Math.max(0,board.budget-state.taps)+" "+t("tapsLeft"));
    if(board.mode==="combo")
      parts.push(t("combo")+" "+state.combo+" / "+board.comboTarget+
        " (max "+state.maxCombo+")");
    if(board.mode==="ordered")
      parts.push((EXTRA_I18N.suits[lang]||EXTRA_I18N.suits.en)[state.moves%4]);
    ms.textContent=parts.join(" · ");
  }
  $("aq-hints").textContent="("+store.hints+")";
  var sh=$("aq-shuffle");
  if(sh)sh.classList.toggle("aq-btn-off",shufflesLeft<=0);
  var ub=$("aq-undo");
  if(ub)ub.classList.toggle("aq-btn-off",undosLeft<=0||!undoStack.length);
  refreshWallet();
  $("aq-sound").innerHTML=icon(store.muted?"sound-off":"sound-on");
}
function snapshot(){
  undoStack.push({tiles:JSON.stringify(board.tiles),
    state:JSON.stringify(state),shufflesLeft:shufflesLeft,
    shuffleUsed:shuffleUsed});
}
function undoMove(){
  if(undosLeft<=0){toast(t("noUndo"));sfx("locked");return;}
  if(!undoStack.length)return;
  undosLeft--;undoUsed++;
  var u=undoStack.pop();
  board.tiles=JSON.parse(u.tiles);state=JSON.parse(u.state);
  shufflesLeft=u.shufflesLeft;shuffleUsed=!!u.shuffleUsed;
  selected=[];finalGroup=null;
  moves=state.taps;toastMsg="";render();
}
function toast(msg){toastMsg=msg;render();
  setTimeout(function(){if(toastMsg===msg){toastMsg="";if(started&&!won)render();}},2600);}
function shake(i){
  var cell=$("aq-board").children[i];
  if(!cell)return;
  cell.classList.remove("mj-shake");void cell.offsetWidth;
  cell.classList.add("mj-shake");
}
function blockedMessage(reason,i){
  if(reason==="chained")
    return t("chainedMsg").replace("{n}",board.tiles[i].unlockAt-state.moves);
  if(reason==="gate")return t("gateMsg");
  if(reason==="frozen")return t("frozenMsg");
  return t("blocked");
}
function tapTile(i){
  if(paused||won||!started||celebrating)return;
  var reason=blockReason(board,state,i);
  if(reason){state.taps++;moves=state.taps;sfx("locked");shake(i);
    if(board.level<=10)toast(blockedMessage(reason,i));
    checkBudget();return;}
  var at=selected.indexOf(i);
  if(at>=0){selected.splice(at,1);state.taps++;moves=state.taps;
    sfx("tap");render();checkBudget();return;}
  if(board.mode==="ordered"&&suitOf(board.tiles[i].face)!==state.moves%4){
    state.taps++;moves=state.taps;sfx("locked");shake(i);
    checkBudget();return;
  }
  selected.push(i);state.taps++;moves=state.taps;
  if(selected.length<board.groupSize){sfx("select");render();checkBudget();return;}
  var ids=selected.slice();selected=[];
  /* taps for this group were counted tap by tap; hand them to
     groupLegal/applyGroup as one group so budget math is exact */
  state.taps-=ids.length;
  if(groupLegal(board,state,ids)){removeGroup(ids);return;}
  state.taps+=ids.length;moves=state.taps;
  /* mismatch: the taps count, the combo breaks, the new tile
     becomes the fresh selection */
  state.mismatches++;state.combo=0;sfx("locked");
  ids.forEach(shake);
  selected=[i];render();checkBudget();
}
function checkBudget(){
  if(board.mode==="budget"&&!won&&state.taps>=board.budget&&remainingCount(state)>0)
    failOverlay(t("budgetOut"));
}
function removeGroup(ids){
  snapshot();
  var kinds=ids.map(function(i){return board.tiles[i].kind;});
  state=applyGroup(board,state,ids);moves=state.taps;
  sfx("match");
  ids.forEach(function(i){
    var cell=$("aq-board").children[i];
    if(cell)cell.classList.add("mj-pop");
  });
  var bonusKey=ids.slice().sort().join("-");
  if(!bonusClaimed[bonusKey]){
    bonusClaimed[bonusKey]=true;
    if(kinds.indexOf("golden")>=0){grant({coins:4});toast(t("goldenBonus"));}
    if(kinds.indexOf("lantern")>=0){grant({coins:15});toast(t("lanternBonus"));}
  }
  if(remainingCount(state)===0){
    finalGroup=ids.slice();
    if(board.mode==="combo"&&state.maxCombo<board.comboTarget){
      render();failOverlay(t("comboFail"));return;
    }
    render();win();return;
  }
  if(board.mode==="storm"&&state.moves%4===0&&remainingCount(state)>board.groupSize*2){
    var re=redeal(board,state,board.level*7919+state.moves*131);
    if(re){board.tiles=re.tiles;sfx("shuffle");toast(t("stormMsg"));}
  }
  render();
  if(!findHintGroup(board,state))noMovesOverlay();
}
function failOverlay(msg){
  paused=true;sfx("locked");
  showOverlay("<h3>"+modeEntries()[0].name+"</h3><p>"+msg+"</p>"+
    (undosLeft>0&&undoStack.length?
      '<button class="aq-btn aq-btn-main" id="aq-f-undo" type="button">'+t("undo")+"</button>":"")+
    '<button class="aq-btn" id="aq-f-restart" type="button">'+t("restart")+"</button>");
  var fu=document.getElementById("aq-f-undo");
  if(fu)fu.onclick=function(){paused=false;hideOverlay();undoMove();};
  document.getElementById("aq-f-restart").onclick=function(){
    paused=false;loadLevel(board.level);};
}
function noMovesOverlay(){
  if(won||celebrating)return;
  paused=true;
  showOverlay("<h3>"+t("noMoves").split(".")[0]+".</h3>"+
    (shufflesLeft>0?"<p>"+shufflesLeft+" "+t("shufflesLeft")+"</p>":"")+
    (shufflesLeft>0?'<button class="aq-btn aq-btn-main" id="aq-n-shuffle" type="button">'+t("shuffle")+"</button>":"")+
    (undosLeft>0&&undoStack.length?'<button class="aq-btn" id="aq-n-undo" type="button">'+t("undo")+"</button>":"")+
    '<button class="aq-btn" id="aq-n-restart" type="button">'+t("restart")+"</button>");
  var sh=document.getElementById("aq-n-shuffle");
  if(sh)sh.onclick=function(){paused=false;hideOverlay();doShuffle();};
  var nu=document.getElementById("aq-n-undo");
  if(nu)nu.onclick=function(){paused=false;hideOverlay();undoMove();};
  document.getElementById("aq-n-restart").onclick=function(){
    paused=false;loadLevel(board.level);};
}
function doShuffle(){
  if(paused||won||!started)return;
  if(shufflesLeft<=0){toast(t("noShuffle"));sfx("locked");return;}
  var re=redeal(board,state,board.level*104729+state.moves*977+shufflesLeft*31);
  if(!re){toast(t("hintNone"));return;}
  snapshot();board.tiles=re.tiles;shufflesLeft--;shuffleUsed=true;selected=[];
  sfx("shuffle");render();
}
/* timer: runs only while actually playing (pause, overlays, win
   celebration and hidden tab all stop it via the paused/won flags) */
setInterval(function(){
  var now=Date.now();
  if(started&&!paused&&!won&&!celebrating&&board&&
     !$("aq-stage").hidden&&document.visibilityState==="visible"){
    if(lastTick)elapsed+=(now-lastTick)/1000;
    var el=$("aq-time");
    if(el)el.textContent=t("time")+" "+fmtTime(elapsed);
  }
  lastTick=now;
},500);

function win(){
  won=true;sfx("win");
  var stars=(moves<=board.par+(board.level<=30?2:0)&&elapsed<=board.parTime)?3:((moves<=board.par*1.2+6&&elapsed<=board.parTime*1.7)?2:1);
  if(shuffleUsed)stars=Math.min(stars,1);else if(hintUsed||undoUsed>0)stars=Math.min(stars,2);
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
  if(store.wins%5===0){chestReward={coins:55+(store.wins%3)*15};if(store.wins%15===0)chestReward.gems=2;store.chests++;}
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
  try{bar.scrollIntoView({behavior:"smooth",block:"center"});}catch(e){}
  $("aq-win-next").onclick=function(){loadLevel(last?1:board.level+1);};
  if(winTimer)clearTimeout(winTimer);
  winTimer=setTimeout(showWinCard,3000);
}
function showWinCard(){
  if(!celebrating)return;
  celebrating=false;if(winTimer){clearTimeout(winTimer);winTimer=null;}
  $("aq-winbar").hidden=true;root.classList.remove("aq-celebrating");
  showOverlay(winHtml);
  try{$("aq-card").scrollIntoView({behavior:"smooth",block:"center"});}catch(e){}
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
$("aq-restart").onclick=function(){if(started)loadLevel(board.level);};
$("aq-shuffle").onclick=function(){doShuffle();};
$("aq-hint").onclick=function(){
  if(paused||won||!started)return;
  if(board.level>10)return; /* no hints after the learning levels */
  if(board.mode==="temple"){toast(t("hintForbidden"));sfx("locked");return;}
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  var grp=findHintGroup(board,state);
  if(!grp){toast(t("hintNone"));sfx("locked");return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  var cells=$("aq-board").children;
  grp.forEach(function(i){cells[i].classList.add("hinted");});
  setTimeout(function(){grp.forEach(function(i){
    if(cells[i])cells[i].classList.remove("hinted");});},1800);
  selected=[grp[0]];render();
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
