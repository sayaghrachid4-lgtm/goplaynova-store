/* NovaSlide Tales — sliding tile picture puzzle engine.
   Instantly obvious: tap a tile next to the empty space and it slides
   in; arrange the tiles to complete the picture. Numbers on tiles and
   a small target preview are always visible (except stated modes).
   Levels are generated deterministically by legal slides from the
   solved state, so every level is guaranteed solvable and never
   starts solved; src/verify_levels.js replays the reverse solution
   for all 1000 levels under each level's exact rules.
   Innovation every 30 levels (new special), grid 3x3 -> 4x4 -> 5x5,
   scramble depth grows. ULTIMATE EXCLUSIVES (501-1000): chunks of
   5-10 alternate classic core with an exclusive chunk (exactly 250
   core + 250 exclusive), rotating 8 exclusive modes: locked tile,
   ice glide, portal swap, fog, move budget, rotating board, golden
   tile last, no-preview temple. Worlds 18-34 reuse the 17 world
   artworks/music tracks under a distinct hue/palette (honest reuse).
   Clean play screen (Rachid): board is the hero, HUD compact. */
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
 ["Grand Picture Hall","قاعة الصور الكبرى","Grande galerie d'images","Gran galería de imágenes","Grande galeria de imagens"]
].map(function(n,i){
  var art=i<17?i:((i-17)*5+3)%17;
  var hues=[38,-45,72,-80,120,-130,55,-65,95,-105,150,-155,28,-38,85,-95,140];
  return {bg:"world"+(art+1)+".webp",btn:"btn-world"+(art+1)+".webp",
    hue:i<17?0:hues[i-17],music:art+1,art:art+1,
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var CHUNK_SIZES=[5,6,7,8,9,7,6,5,8,9,10,6,7,5,8,9,10,7,6,5,8,9,10,6,7,5,8,9,10,7,6,7,5,10];
var MODE_ROTATION=["locked","ice","portal","fog","budget","rotate","golden","temple"];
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
var SPECIALS=["picture","numbers","chain","twoblank","stars","reverse",
  "wrap","peek","silent","rainbow","combo","timed"];
function specialsForLevel(level){
  if(level<=30)return [];
  var block=Math.floor((level-1)/30); /* 1..33 */
  if(block<=12)return [SPECIALS[block-1]];
  var a=SPECIALS[(block-13)%12],b=SPECIALS[(block-7)%12];
  return a===b?[a]:[a,b];
}
function gridForLevel(level){return level<=90?3:(level<=300?4:5);}
function depthForLevel(level){
  if(level===1)return 3;
  if(level===2)return 7;
  if(level<=90)return Math.min(28,Math.round(8+(level-2)*0.22));
  if(level<=300)return Math.min(60,Math.round(22+(level-91)*0.18));
  return Math.min(120,Math.round(45+(level-301)*0.11));
}
var MODE_I18N={
 core:{en:["Classic Slide","Tap a tile next to the empty space — it slides in. Complete the picture!"],
  ar:["الانزلاق الكلاسيكي","المس قطعة بجانب الفراغ — تنزلق إليه. أكمل الصورة!"],
  fr:["Glissement classique","Touche une tuile près du vide — elle glisse dedans. Complète l'image !"],
  es:["Deslizamiento clásico","Toca una ficha junto al hueco — se desliza dentro. ¡Completa la imagen!"],
  pt:["Deslize clássico","Toca numa peça junto ao vazio — ela desliza para dentro. Completa a imagem!"]},
 locked:{en:["Locked Tile","Exclusive: the chained tile is fixed in its correct place and cannot move. Slide around it."],
  ar:["القطعة المقفلة","حصري: القطعة المسلّلة ثابتة في مكانها الصحيح ولا تتحرك. انزلق حولها."],
  fr:["Tuile verrouillée","Exclusif : la tuile enchaînée est fixée à sa bonne place et ne bouge pas. Glisse autour."],
  es:["Ficha bloqueada","Exclusivo: la ficha encadenada está fija en su sitio correcto y no se mueve. Desliza a su alrededor."],
  pt:["Peça bloqueada","Exclusivo: a peça acorrentada está fixa no sítio certo e não se move. Desliza à volta dela."]},
 ice:{en:["Ice Glide","Exclusive: tap a frosty ice tile two cells away in the empty space's row or column — it glides twice."],
  ar:["انزلاق الجليد","حصري: المس قطعة جليدية على بعد خليتين في صف الفراغ أو عموده — تنزلق مرتين."],
  fr:["Glisse de glace","Exclusif : touche une tuile de glace à deux cases dans la ligne ou colonne du vide — elle glisse deux fois."],
  es:["Deslizamiento de hielo","Exclusivo: toca una ficha de hielo a dos casillas en la fila o columna del hueco — se desliza dos veces."],
  pt:["Deslize de gelo","Exclusivo: toca numa peça de gelo a duas casas na linha ou coluna do vazio — ela desliza duas vezes."]},
 portal:{en:["Portal Swap","Exclusive: press the Portal button to swap the two glowing portal tiles."],
  ar:["تبديل البوابة","حصري: اضغط زر البوابة لتبديل قطعتي البوابة المتوهجتين."],
  fr:["Échange portail","Exclusif : appuie sur le bouton Portail pour échanger les deux tuiles portail brillantes."],
  es:["Intercambio portal","Exclusivo: pulsa el botón Portal para intercambiar las dos fichas portal brillantes."],
  pt:["Troca de portal","Exclusivo: prime o botão Portal para trocar as duas peças portal brilhantes."]},
 fog:{en:["Fog Picture","Exclusive: tiles far from the empty space hide in fog. Bring the empty space near to reveal them."],
  ar:["صورة الضباب","حصري: القطع البعيدة عن الفراغ تختبئ في الضباب. قرّب الفراغ منها لتظهر."],
  fr:["Image de brouillard","Exclusif : les tuiles loin du vide se cachent dans le brouillard. Approche le vide pour les révéler."],
  es:["Imagen de niebla","Exclusivo: las fichas lejos del hueco se ocultan en la niebla. Acerca el hueco para revelarlas."],
  pt:["Imagem de nevoeiro","Exclusivo: as peças longe do vazio escondem-se no nevoeiro. Aproxima o vazio para as revelar."]},
 budget:{en:["Move Budget","Exclusive: complete the picture within {n} moves. Every slide counts!"],
  ar:["ميزانية الحركات","حصري: أكمل الصورة في {n} حركة كحد أقصى. كل انزلاق يُحسب!"],
  fr:["Budget de coups","Exclusif : complète l'image en {n} coups maximum. Chaque glissement compte !"],
  es:["Presupuesto de movimientos","Exclusivo: completa la imagen en {n} movimientos como máximo. ¡Cada deslizamiento cuenta!"],
  pt:["Orçamento de jogadas","Exclusivo: completa a imagem em {n} jogadas no máximo. Cada deslize conta!"]},
 rotate:{en:["Rotating Board","Exclusive: press Rotate to turn the whole board a quarter turn. The target picture stays fixed."],
  ar:["اللوحة الدوّارة","حصري: اضغط «تدوير» لتدوير اللوحة كلها ربع دورة. الصورة الهدف ثابتة."],
  fr:["Plateau rotatif","Exclusif : appuie sur Tourner pour pivoter tout le plateau d'un quart de tour. L'image cible reste fixe."],
  es:["Tablero giratorio","Exclusivo: pulsa Girar para girar todo el tablero un cuarto de vuelta. La imagen objetivo queda fija."],
  pt:["Tabuleiro rotativo","Exclusivo: prime Rodar para girar todo o tabuleiro um quarto de volta. A imagem alvo fica fixa."]},
 golden:{en:["Golden Tile Last","Exclusive: the golden tile can only slide as the very last, winning move."],
  ar:["القطعة الذهبية أخيرا","حصري: القطعة الذهبية لا تنزلق إلا في الحركة الأخيرة الفائزة."],
  fr:["Tuile dorée en dernier","Exclusif : la tuile dorée ne peut glisser qu'au tout dernier coup gagnant."],
  es:["Ficha dorada al final","Exclusivo: la ficha dorada solo puede deslizarse en el último movimiento ganador."],
  pt:["Peça dourada por último","Exclusivo: a peça dourada só pode deslizar na última jogada vencedora."]},
 temple:{en:["No-Preview Temple","Exclusive: no target preview and no hints in this temple. Trust the numbers!"],
  ar:["معبد بلا معاينة","حصري: لا معاينة هدف ولا تلميحات في هذا المعبد. ثق بالأرقام!"],
  fr:["Temple sans aperçu","Exclusif : pas d'image cible ni d'indices dans ce temple. Fais confiance aux nombres !"],
  es:["Templo sin vista previa","Exclusivo: sin imagen objetivo ni pistas en este templo. ¡Confía en los números!"],
  pt:["Templo sem prévia","Exclusivo: sem imagem alvo nem dicas neste templo. Confia nos números!"]}
};
var SPECIAL_I18N={
 picture:{en:["Pure Picture","New: numbers are hidden — solve by the picture alone."],
  ar:["الصورة النقية","جديد: الأرقام مخفية — حلّ بالصورة وحدها."],
  fr:["Image pure","Nouveau : les nombres sont cachés — résous avec l'image seule."],
  es:["Imagen pura","Nuevo: los números están ocultos — resuelve solo con la imagen."],
  pt:["Imagem pura","Novo: os números estão escondidos — resolve só com a imagem."]},
 numbers:{en:["Number Trail","New: the picture fades and big numbers lead the way."],
  ar:["درب الأرقام","جديد: الصورة تخفت والأرقام الكبيرة تقود الطريق."],
  fr:["Piste des nombres","Nouveau : l'image s'efface et les grands nombres guident."],
  es:["Sendero de números","Nuevo: la imagen se atenúa y los números grandes guían."],
  pt:["Trilho dos números","Novo: a imagem esbate-se e os números grandes guiam."]},
 chain:{en:["Chain Slide","New: tap any tile in the empty space's row or column — the whole line slides."],
  ar:["الانزلاق المتسلسل","جديد: المس أي قطعة في صف الفراغ أو عموده — ينزلق الصف كله."],
  fr:["Glissement en chaîne","Nouveau : touche toute tuile dans la ligne ou colonne du vide — toute la ligne glisse."],
  es:["Deslizamiento en cadena","Nuevo: toca cualquier ficha en la fila o columna del hueco — toda la línea se desliza."],
  pt:["Deslize em cadeia","Novo: toca em qualquer peça na linha ou coluna do vazio — toda a linha desliza."]},
 twoblank:{en:["Two Empty Spaces","New: two empty spaces — slide into either one."],
  ar:["فراغان","جديد: فراغان — انزلق إلى أي منهما."],
  fr:["Deux espaces vides","Nouveau : deux espaces vides — glisse dans l'un ou l'autre."],
  es:["Dos huecos","Nuevo: dos huecos — desliza hacia cualquiera de ellos."],
  pt:["Dois vazios","Novo: dois vazios — desliza para qualquer um deles."]},
 stars:{en:["Star Tiles","New: star tiles pay bonus coins when they land home."],
  ar:["قطع النجوم","جديد: قطع النجوم تمنح عملات إضافية عند وصولها مكانها."],
  fr:["Tuiles étoile","Nouveau : les tuiles étoile donnent des pièces bonus en arrivant chez elles."],
  es:["Fichas estrella","Nuevo: las fichas estrella dan monedas extra al llegar a su sitio."],
  pt:["Peças estrela","Novo: as peças estrela dão moedas bónus ao chegar ao sítio."]},
 reverse:{en:["Reverse Trail","New: numbers count down — the biggest number goes first. Check the preview!"],
  ar:["الدرب العكسي","جديد: الأرقام تنازلية — الرقم الأكبر أولا. انظر المعاينة!"],
  fr:["Piste inverse","Nouveau : les nombres descendent — le plus grand d'abord. Regarde l'aperçu !"],
  es:["Sendero inverso","Nuevo: los números descienden — el mayor va primero. ¡Mira la vista previa!"],
  pt:["Trilho inverso","Novo: os números descem — o maior vai primeiro. Vê a prévia!"]},
 wrap:{en:["Wrap-Around Edges","New: tiles slide across the edge to the other side."],
  ar:["حواف ملتفة","جديد: القطع تنزلق عبر الحافة إلى الجهة الأخرى."],
  fr:["Bords bouclés","Nouveau : les tuiles glissent par le bord vers l'autre côté."],
  es:["Bordes envolventes","Nuevo: las fichas se deslizan por el borde al otro lado."],
  pt:["Bordas circulares","Novo: as peças deslizam pela borda para o outro lado."]},
 peek:{en:["Peek Preview","New: the preview hides — press Peek to glimpse it (3 times)."],
  ar:["معاينة خاطفة","جديد: المعاينة مخفية — اضغط «نظرة» لرؤيتها لحظة (3 مرات)."],
  fr:["Aperçu éclair","Nouveau : l'aperçu se cache — appuie sur Regarder pour l'entrevoir (3 fois)."],
  es:["Vista fugaz","Nuevo: la vista previa se oculta — pulsa Mirar para verla un instante (3 veces)."],
  pt:["Espreitadela","Novo: a prévia esconde-se — prime Espreitar para a ver um instante (3 vezes)."]},
 silent:{en:["Silent Numbers","New: numbers show only near the empty space."],
  ar:["الأرقام الصامتة","جديد: الأرقام تظهر قرب الفراغ فقط."],
  fr:["Nombres silencieux","Nouveau : les nombres ne s'affichent que près du vide."],
  es:["Números silenciosos","Nuevo: los números solo se ven cerca del hueco."],
  pt:["Números silenciosos","Novo: os números só aparecem perto do vazio."]},
 rainbow:{en:["Rainbow Rows","New: each row of the picture has its own tint — a colour guide."],
  ar:["صفوف قوس قزح","جديد: كل صف في الصورة له لونه — دليل بالألوان."],
  fr:["Rangées arc-en-ciel","Nouveau : chaque rangée de l'image a sa teinte — un guide couleur."],
  es:["Filas arcoíris","Nuevo: cada fila de la imagen tiene su tinte — una guía de color."],
  pt:["Linhas arco-íris","Novo: cada linha da imagem tem o seu tom — um guia de cor."]},
 combo:{en:["Combo Coins","New: land tiles home one after another to build a coin combo."],
  ar:["عملات الكومبو","جديد: أوصل القطع إلى أماكنها تباعا لبناء كومبو عملات."],
  fr:["Pièces combo","Nouveau : place les tuiles chez elles à la suite pour un combo de pièces."],
  es:["Monedas combo","Nuevo: coloca fichas en su sitio seguidas para un combo de monedas."],
  pt:["Moedas combo","Novo: coloca peças no sítio seguidas para um combo de moedas."]},
 timed:{en:["Timed Stars","New: beat the par time for bonus coins."],
  ar:["نجوم الوقت","جديد: تغلب على وقت المعدل لعملات إضافية."],
  fr:["Étoiles chronométrées","Nouveau : bats le temps par pour des pièces bonus."],
  es:["Estrellas con tiempo","Nuevo: supera el tiempo par para monedas extra."],
  pt:["Estrelas com tempo","Novo: vence o tempo par para moedas bónus."]}
};
var EXTRA_I18N={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 target:{en:"Target",ar:"الهدف",fr:"Cible",es:"Objetivo",pt:"Alvo"},
 correct:{en:"correct",ar:"صحيحة",fr:"correctes",es:"correctas",pt:"corretas"},
 time:{en:"Time",ar:"الوقت",fr:"Temps",es:"Tiempo",pt:"Tempo"},
 tile:{en:"Tile",ar:"قطعة",fr:"Tuile",es:"Ficha",pt:"Peça"},
 portal:{en:"Portal",ar:"بوابة",fr:"Portail",es:"Portal",pt:"Portal"},
 rotate:{en:"Rotate",ar:"تدوير",fr:"Tourner",es:"Girar",pt:"Rodar"},
 peek:{en:"Peek",ar:"نظرة",fr:"Regarder",es:"Mirar",pt:"Espreitar"},
 previewBtn:{en:"Picture",ar:"الصورة",fr:"Image",es:"Imagen",pt:"Imagem"},
 coach1:{en:"Step {s}/{n}: tap the glowing tile!",
  ar:"الخطوة {s}/{n}: المس القطعة المتوهجة!",
  fr:"Étape {s}/{n} : touche la tuile brillante !",
  es:"Paso {s}/{n}: toca la ficha brillante",
  pt:"Passo {s}/{n}: toca na peça brilhante"},
 coachDone:{en:"You did it — the picture is complete!",ar:"أحسنت — اكتملت الصورة!",
  fr:"Bravo — l'image est complète !",es:"¡Lo lograste — la imagen está completa!",
  pt:"Conseguiste — a imagem está completa!"},
 coachWrong:{en:"Tap the glowing tile!",ar:"المس القطعة المتوهجة!",fr:"Touche la tuile brillante !",
  es:"¡Toca la ficha brillante!",pt:"Toca na peça brilhante!"},
 guide2:{en:"Tap a tile next to the empty space. Tiles in the right place glow green.",
  ar:"المس قطعة بجانب الفراغ. القطع في مكانها الصحيح تتوهج بالأخضر.",
  fr:"Touche une tuile près du vide. Les tuiles bien placées brillent en vert.",
  es:"Toca una ficha junto al hueco. Las fichas en su sitio brillan en verde.",
  pt:"Toca numa peça junto ao vazio. As peças no sítio certo brilham a verde."},
 hintUndo:{en:"Undo to get back on the solution path, then ask again.",
  ar:"تراجع للعودة إلى طريق الحل، ثم اطلب التلميح مجددا.",
  fr:"Annule pour revenir sur le chemin de la solution, puis redemande.",
  es:"Deshaz para volver al camino de la solución y pide de nuevo.",
  pt:"Anula para voltar ao caminho da solução e pede outra vez."},
 hintForbidden:{en:"No hints in this temple.",ar:"لا تلميحات في هذا المعبد.",
  fr:"Pas d'indices dans ce temple.",es:"Sin pistas en este templo.",pt:"Sem dicas neste templo."},
 hintNone:{en:"No hint right now.",ar:"لا تلميح الآن.",fr:"Pas d'indice pour le moment.",
  es:"Sin pista por ahora.",pt:"Sem dica por agora."},
 notEnough:{en:"Not enough — win levels or claim your daily gift.",
  ar:"لا يكفي — افُز بالمستويات أو استلم هديتك اليومية.",
  fr:"Pas assez — gagne des niveaux ou réclame ton cadeau du jour.",
  es:"No basta — gana niveles o reclama tu regalo diario.",
  pt:"Não chega — vence níveis ou reclama o presente diário."},
 lockedMsg:{en:"That tile is locked in place.",ar:"تلك القطعة مقفلة في مكانها.",
  fr:"Cette tuile est verrouillée.",es:"Esa ficha está bloqueada.",pt:"Essa peça está bloqueada."},
 goldenMsg:{en:"The golden tile slides only as the final winning move.",
  ar:"القطعة الذهبية تنزلق في الحركة الفائزة الأخيرة فقط.",
  fr:"La tuile dorée ne glisse qu'au dernier coup gagnant.",
  es:"La ficha dorada solo se desliza en el movimiento ganador final.",
  pt:"A peça dourada só desliza na jogada vencedora final."},
 budgetLeft:{en:"Moves left",ar:"الحركات المتبقية",fr:"Coups restants",es:"Movimientos restantes",pt:"Jogadas restantes"},
 budgetFail:{en:"Out of moves! The picture is not complete yet.",
  ar:"نفدت الحركات! الصورة لم تكتمل بعد.",fr:"Plus de coups ! L'image n'est pas encore complète.",
  es:"¡Sin movimientos! La imagen aún no está completa.",pt:"Sem jogadas! A imagem ainda não está completa."},
 tryAgain:{en:"Try again",ar:"حاول مجددا",fr:"Réessayer",es:"Intentar de nuevo",pt:"Tentar outra vez"},
 peekLeft:{en:"Peeks left",ar:"النظرات المتبقية",fr:"Regards restants",es:"Vistas restantes",pt:"Espreitadelas restantes"},
 noPeek:{en:"No peeks left.",ar:"لا نظرات متبقية.",fr:"Plus de regards.",es:"Sin vistas restantes.",pt:"Sem espreitadelas."},
 starBonus:{en:"Star tile home!",ar:"قطعة النجمة في مكانها!",fr:"Tuile étoile chez elle !",
  es:"¡Ficha estrella en su sitio!",pt:"Peça estrela no sítio!"},
 comboMsg:{en:"Combo x{n}!",ar:"كومبو ×{n}!",fr:"Combo x{n} !",es:"¡Combo x{n}!",pt:"Combo x{n}!"}
};
function goalFor(n,specials){
  var total=n*n,blanks=specials.indexOf("twoblank")>=0?2:1,vals=[],i;
  for(i=1;i<=total-blanks;i++)vals.push(i);
  if(specials.indexOf("reverse")>=0)vals.reverse();
  for(i=0;i<blanks;i++)vals.push(0);
  return vals;
}
function homeOf(board,value){return board.goal.indexOf(value);}
function isSolved(board,tiles){
  for(var i=0;i<tiles.length;i++){
    if(board.goal[i]===0){if(tiles[i]!==0)return false;}
    else if(tiles[i]!==board.goal[i])return false;
  }
  return true;
}
function correctCount(board,tiles){
  var c=0;
  for(var i=0;i<tiles.length;i++)if(tiles[i]!==0&&tiles[i]===board.goal[i])c++;
  return c;
}
function stateKey(tiles){return tiles.join(",");}
function adjacent(a,b,n,wrap){
  var ax=a%n,ay=(a/n)|0,bx=b%n,by=(b/n)|0;
  var dx=Math.abs(ax-bx),dy=Math.abs(ay-by);
  if(wrap){dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);}
  return dx+dy===1;
}
/* Apply one player action; returns new tiles array or null if illegal.
   action: {type:"slide",value,blank?} | {type:"swap"} | {type:"rotate"} */
function applyAction(board,tiles,action){
  var n=board.n,total=n*n,i;
  if(action.type==="swap"){
    if(board.mode!=="portal")return null;
    var out=tiles.slice(),p=board.portalCells;
    var tmp=out[p[0]];out[p[0]]=out[p[1]];out[p[1]]=tmp;
    return out;
  }
  if(action.type==="rotate"){
    if(board.mode!=="rotate")return null;
    var rot=new Array(total);
    for(i=0;i<total;i++){var x=i%n,y=(i/n)|0;rot[x*n+(n-1-y)]=tiles[i];}
    return rot;
  }
  if(action.type!=="slide")return null;
  var v=action.value;
  if(!v||v===board.lockedVal)return null;
  var idx=tiles.indexOf(v);if(idx<0)return null;
  var wrap=board.specials.indexOf("wrap")>=0;
  var blanks=[];
  for(i=0;i<total;i++)if(tiles[i]===0)blanks.push(i);
  var target=-1;
  if(action.blank!==undefined&&action.blank!==null){
    if(tiles[action.blank]!==0)return null;
    if(adjacent(idx,action.blank,n,wrap))target=action.blank;
  }
  if(target<0){
    var adj=blanks.filter(function(b){return adjacent(idx,b,n,wrap);});
    if(adj.length){
      /* two blanks: slide toward the blank nearer this tile's home */
      var home=homeOf(board,v),hx=home%n,hy=(home/n)|0;
      adj.sort(function(a,b){
        var da=Math.abs(a%n-hx)+Math.abs(((a/n)|0)-hy);
        var db=Math.abs(b%n-hx)+Math.abs(((b/n)|0)-hy);
        return da-db||a-b;});
      target=adj[0];
    }
  }
  if(target>=0){
    var res=tiles.slice();res[target]=v;res[idx]=0;
    if(v===board.goldenVal&&!isSolved(board,res))return null;
    return res;
  }
  /* chain slide / ice glide: same row or column as a blank */
  var chain=board.specials.indexOf("chain")>=0;
  var ice=board.mode==="ice"&&board.iceVals.indexOf(v)>=0;
  if(chain||ice){
    var ix=idx%n,iy=(idx/n)|0;
    for(var bi=0;bi<blanks.length;bi++){
      var b=blanks[bi],bx=b%n,by=(b/n)|0;
      if(bx!==ix&&by!==iy)continue;
      var dist=Math.abs(bx-ix)+Math.abs(by-iy);
      if(dist<2)continue;
      if(ice&&!chain&&dist!==2)continue;
      if(v===board.goldenVal)return null; /* golden only single final */
      var stepx=bx===ix?0:(bx>ix?1:-1),stepy=by===iy?0:(by>iy?1:-1);
      var seg=tiles.slice(),cx=bx,cy=by;
      while(cx!==ix||cy!==iy){
        var nx=cx-stepx,ny=cy-stepy;
        seg[cy*n+cx]=seg[ny*n+nx];cx=nx;cy=ny;
      }
      seg[idx]=0;
      if(board.lockedVal&&seg.indexOf(board.lockedVal)!==tiles.indexOf(board.lockedVal))return null;
      if(board.goldenVal&&seg.indexOf(board.goldenVal)!==tiles.indexOf(board.goldenVal)&&!isSolved(board,seg))return null;
      return seg;
    }
  }
  return null;
}
function generate(level){
  var world=Math.floor((level-1)/30);
  var n=gridForLevel(level),total=n*n;
  var mode=modeForLevel(level),specials=specialsForLevel(level);
  var goal=goalFor(n,specials);
  var rand=rng((level*2654435761^0x9E3779B9)>>>0);
  var board={level:level,world:world,n:n,mode:mode,specials:specials,
    goal:goal,lockedVal:0,goldenVal:0,iceVals:[],starVals:[],
    portalCells:[n-1,n*(n-1)],budget:0,par:0,parTime:0};
  if(mode==="locked")board.lockedVal=goal[Math.floor(total/2)];
  if(mode==="golden")board.goldenVal=goal[total-2];
  if(mode==="ice"){
    var picks=[goal[0],goal[n-1],goal[total-n],goal[Math.floor(total/2)]];
    picks.forEach(function(v){if(v&&board.iceVals.indexOf(v)<0)board.iceVals.push(v);});
  }
  if(specials.indexOf("stars")>=0){
    [goal[0],goal[Math.floor(total/2)],goal[total-2]].forEach(function(v){
      if(v&&board.starVals.indexOf(v)<0)board.starVals.push(v);});
  }
  var depth=depthForLevel(level);
  var tiles=goal.slice(),scramble=[],lastValue=-1,guard=0;
  function slideCandidates(){
    var out=[],blanks=[],i;
    for(i=0;i<total;i++)if(tiles[i]===0)blanks.push(i);
    var wrap=specials.indexOf("wrap")>=0;
    for(i=0;i<total;i++){
      var v=tiles[i];if(!v)continue;
      if(v===board.lockedVal)continue;
      if(scramble.length>0&&v===board.goldenVal)continue;
      if(v===lastValue)continue;
      for(var bi=0;bi<blanks.length;bi++){
        if(adjacent(i,blanks[bi],n,wrap)){
          out.push({type:"slide",value:v,blank:blanks[bi],from:i});break;
        }
      }
    }
    return out;
  }
  while(scramble.length<depth||isSolved(board,tiles)){
    if(++guard>depth*40+400)break;
    var action=null;
    if(mode==="golden"&&scramble.length===0){
      var gi=tiles.indexOf(board.goldenVal),gb=tiles.indexOf(0);
      action={type:"slide",value:board.goldenVal,blank:gb,from:gi};
    }else if(mode==="portal"&&scramble.length>2&&rand()<0.12&&
        scramble[scramble.length-1].type!=="swap"){
      action={type:"swap"};
    }else if(mode==="rotate"&&scramble.length>2&&rand()<0.10&&
        scramble[scramble.length-1].type!=="rotate"){
      action={type:"rotate"};
    }else{
      var cands=slideCandidates();
      if(!cands.length){lastValue=-1;continue;}
      action=cands[Math.floor(rand()*cands.length)];
    }
    var next=applyAction(board,tiles,action);
    if(!next&&action.type==="slide"&&action.value===board.goldenVal&&
        scramble.length===0){
      /* golden scramble opener: legal by construction; the player
         rule (golden only as final winning slide) guards play, and
         the reverse solution slides it back as the last move. */
      next=tiles.slice();next[action.blank]=action.value;next[action.from]=0;
    }
    if(!next){lastValue=-1;continue;}
    tiles=next;scramble.push(action);
    lastValue=action.type==="slide"?action.value:-1;
  }
  /* reverse solution */
  var solution=[];
  for(var si=scramble.length-1;si>=0;si--){
    var a=scramble[si];
    if(a.type==="slide")solution.push({type:"slide",value:a.value,blank:a.from});
    else if(a.type==="swap")solution.push({type:"swap"});
    else if(a.type==="rotate"){
      solution.push({type:"rotate"},{type:"rotate"},{type:"rotate"});
    }
  }
  board.tiles=tiles;
  board.solution=solution;
  board.par=solution.length;
  board.parTime=Math.round(board.par*(specials.indexOf("timed")>=0?2.5:4)+30);
  if(mode==="budget")board.budget=board.par+Math.ceil(board.par*0.5)+8;
  /* solution path keys for hint / coach tracking */
  board.pathKeys=[stateKey(tiles)];
  var cur=tiles;
  for(var pi=0;pi<solution.length;pi++){
    cur=applyAction(board,cur,solution[pi]);
    if(!cur)break;
    board.pathKeys.push(stateKey(cur));
  }
  return board;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,SPECIALS:SPECIALS,
    specialsForLevel:specialsForLevel,gridForLevel:gridForLevel,
    depthForLevel:depthForLevel,modeForLevel:modeForLevel,
    CHUNK_SIZES:CHUNK_SIZES,MODE_ROTATION:MODE_ROTATION,
    MODE_I18N:MODE_I18N,SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N,
    applyAction:applyAction,isSolved:isSolved,correctCount:correctCount,
    goalFor:goalFor,homeOf:homeOf,stateKey:stateKey,adjacent:adjacent};
  return;}

/* ---------------- browser game ---------------- */
var CFG=window.NOVASLIDE_CONFIG||{};
var I18N=window.NOVASLIDE_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novaslide-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novaslide")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novaslide",JSON.stringify(store));}catch(e){}}
if(!CFG['owner'+'Mode']&&!CFG['pre'+'view']){var done=Object.keys(store.stars||{}).filter(function(k){return store.stars[k]>0;}).length;store.unlocked=Math.min(store.unlocked,done+1);}
store.level=Math.min(Math.max(1,store.level),maxLevel);
if(CFG.preview)store.unlocked=Math.min(Math.max(1,store.unlocked),maxLevel); /* preview: win level 1 to unlock level 2; level 2 is last */
var board=null,moves=0,hintUsed=false,parBonus=0,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40" onerror="this.remove()">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600" onerror="this.style.visibility=\'hidden\'">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaSlide Tales")+'</h2>'+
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
var DAILY=[{coins:30},{coins:45},{gems:2},{coins:70,hints:1},{coins:90},{gems:4,hints:1},{coins:150,gems:6,hints:3}];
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
    '<button class="aq-btn aq-btn-main" id="aq-buy-hints" type="button">'+icon("hint")+t("buyHints")+" · 60</button>"+
    '<button class="aq-btn" id="aq-buy-par" type="button">'+icon("star")+t("parBonus")+" · 15</button>"+
    '<button class="aq-btn" id="aq-gem-coins" type="button">'+icon("gem")+t("gemCoins")+"</button>"+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
  $("aq-buy-hints").onclick=function(){
    if(store.coins<60){showWallet(t("notEnough"));return;}
    store.coins-=60;store.hints+=3;save();sfx("unlock");showWallet(t("gotHints"));};
  $("aq-buy-par").onclick=function(){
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
    grant({coins:50,hints:1});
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
  if(!started||store.muted||paused||!audio()||window.NOVASLIDE_ASSETS)return;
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
    if(!musicFailed&&!window.NOVASLIDE_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",slide:"sfx-flow.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",rotate:"sfx-rotate.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVASLIDE_ASSETS&&SFXMAP[name]){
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

function asset(name){if(window.NOVASLIDE_ASSETS&&window.NOVASLIDE_ASSETS[name])return window.NOVASLIDE_ASSETS[name];return (CFG.assetBase||"assets/")+name;}
var state=null,elapsed=0,lastTick=0,toastMsg="",toastTimer=null,
    combo=0,starClaimed={},peeksLeft=3,introOpen=false,helpTimer=null,
    guideShown=false;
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
  var pic=board.mode==="temple"
    ? '<div class="ns-intro-pic ns-intro-nopic">'+icon("lock","aq-big-ic")+'</div>'
    : '<img class="ns-intro-pic" src="'+asset(world.bg)+'" alt="">';
  return '<div class="ns-intro-card">'+pic+
    '<p class="ns-intro-world">'+(world.names[lang]||world.names.en)+
    ' · '+t("level")+" "+board.level+'</p>'+
    '<span class="aq-mode-badge'+(board.mode!=="core"?" aq-mode-exclusive":"")+'">'+
    (board.mode!=="core"?(EXTRA_I18N.exclusive[lang]||EXTRA_I18N.exclusive.en)+" · ":"")+
    mp[0]+'</span>'+
    '<p class="ns-intro-desc">'+desc+'</p>'+sp+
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
  var ov=$("ns-help");
  ov.innerHTML='<div class="ns-help-card">'+introHtml().replace(
    /<button class="aq-btn aq-btn-main ns-intro-start"[\s\S]*?<\/button>/,"")+'</div>';
  ov.hidden=false;
  if(helpTimer)clearTimeout(helpTimer);
  helpTimer=setTimeout(function(){ov.hidden=true;},4500);
  ov.onclick=function(){ov.hidden=true;if(helpTimer)clearTimeout(helpTimer);};
}
function loadLevel(level,skipIntro){
  board=generate(level);
  state={tiles:board.tiles.slice()};
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;
  celebrating=false;elapsed=0;combo=0;starClaimed={};peeksLeft=3;
  toastMsg="";guideShown=level===2;
  if(winTimer){clearTimeout(winTimer);winTimer=null;}
  var wb=$("aq-winbar");if(wb)wb.hidden=true;
  root.classList.remove("aq-celebrating");
  root.classList.toggle("ns-timed",board.specials.indexOf("timed")>=0);
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  root.style.setProperty("--board-ratio","1");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVASLIDE_ASSETS||window.NOVASLIDE_ASSETS[btnName])
    root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  buildBoardDom();
  updateActionButton();
  render();
  if(!skipIntro)showIntro();
}
function buildBoardDom(){
  var b=$("aq-board");b.innerHTML="";
  b.className="aq-board ns-board";
  b.style.setProperty("--n",board.n);
  var world=WORLDS[board.world];
  /* empty-space cells + portal markers under the tiles */
  for(var i=0;i<board.n*board.n;i++){
    var cell=document.createElement("div");
    cell.className="ns-cell"+(board.mode==="portal"&&
      board.portalCells.indexOf(i)>=0?" ns-portal-cell":"");
    cell.style.left=(i%board.n)*(100/board.n)+"%";
    cell.style.top=Math.floor(i/board.n)*(100/board.n)+"%";
    cell.style.width=(100/board.n)+"%";
    cell.style.height=(100/board.n)+"%";
    b.appendChild(cell);
  }
  board.goal.forEach(function(v){
    if(!v)return;
    var home=homeOf(board,v),hx=home%board.n,hy=Math.floor(home/board.n);
    var tile=document.createElement("button");
    tile.type="button";tile.className="ns-tile";tile.dataset.v=v;
    tile.setAttribute("aria-label",t("tile")+" "+v);
    tile.style.width=(100/board.n)+"%";
    tile.style.height=(100/board.n)+"%";
    var posX=board.n>1?(hx/(board.n-1))*100:0;
    var posY=board.n>1?(hy/(board.n-1))*100:0;
    var badges="";
    if(v===board.lockedVal)badges+=icon("lock","ns-badge-ic");
    if(v===board.goldenVal)badges+=icon("star","ns-badge-ic");
    if(board.starVals.indexOf(v)>=0)badges+=icon("star","ns-badge-ic");
    tile.innerHTML='<span class="ns-face" style="background-image:url(\''+
      asset(world.bg)+'\');background-size:'+(board.n*100)+'% '+(board.n*100)+
      '%;background-position:'+posX+'% '+posY+'%"></span>'+
      '<span class="ns-num">'+v+'</span>'+
      (badges?'<span class="ns-badge">'+badges+'</span>':"")+
      '<span class="ns-arrow"></span>';
    tile.addEventListener("click",function(){tapTile(v);});
    b.appendChild(tile);
  });
  /* target preview thumb in stats */
  var tp=$("ns-target");
  if(tp){
    if(board.mode==="temple"||board.specials.indexOf("peek")>=0){
      tp.innerHTML=icon("lock","ns-target-lock");
      tp.classList.add("ns-target-hidden");
    }else{
      tp.innerHTML='<img src="'+asset(world.bg)+'" alt="">';
      tp.classList.remove("ns-target-hidden");
    }
  }
}
function tileEl(v){
  return $("aq-board").querySelector('.ns-tile[data-v="'+v+'"]');
}
function fmtTime(sec){
  sec=Math.floor(sec);
  return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
}
function coachAction(){
  if(board.level!==1||won)return null;
  var idx=board.pathKeys.indexOf(stateKey(state.tiles));
  if(idx<0||idx>=board.solution.length)return null;
  return {action:board.solution[idx],step:idx+1,total:board.solution.length};
}
function render(){
  if(!board)return;
  var n=board.n,blanks=[];
  state.tiles.forEach(function(v,i){if(v===0)blanks.push(i);});
  var coach=coachAction();
  state.tiles.forEach(function(v,i){
    if(!v)return;
    var el=tileEl(v);if(!el)return;
    var x=i%n,y=Math.floor(i/n);
    el.style.transform="translate("+(x*100)+"%, "+(y*100)+"%)";
    el.style.zIndex=2;
    var home=homeOf(board,v);
    el.classList.toggle("ns-correct",i===home);
    el.classList.toggle("ns-locked",v===board.lockedVal);
    el.classList.toggle("ns-golden",v===board.goldenVal);
    el.classList.toggle("ns-ice",board.mode==="ice"&&board.iceVals.indexOf(v)>=0);
    el.classList.toggle("ns-portal-tile",board.mode==="portal"&&
      board.portalCells.indexOf(i)>=0);
    var nearBlank=blanks.some(function(b){
      return adjacent(i,b,n,board.specials.indexOf("wrap")>=0);});
    el.classList.toggle("ns-near",nearBlank&&(board.level<=2||!!coach));
    /* fog / silent / picture / numbers visibility */
    var distB=Math.min.apply(null,blanks.map(function(b){
      return Math.abs(x-b%n)+Math.abs(y-Math.floor(b/n));}));
    el.classList.toggle("ns-fog",board.mode==="fog"&&distB>2);
    var num=el.querySelector(".ns-num");
    var hideNum=board.specials.indexOf("picture")>=0||
      (board.specials.indexOf("silent")>=0&&distB>1)||
      (board.mode==="fog"&&distB>2);
    num.style.display=hideNum?"none":"";
    el.classList.toggle("ns-bignum",board.specials.indexOf("numbers")>=0);
    if(board.specials.indexOf("rainbow")>=0){
      var row=Math.floor(home/n);
      el.querySelector(".ns-face").style.boxShadow=
        "inset 0 0 0 3px hsla("+(row*62)+",90%,60%,.85)";
    }
    /* coach highlight + arrow toward the empty space */
    var isCoach=coach&&coach.action.type==="slide"&&coach.action.value===v;
    el.classList.toggle("ns-coach",!!isCoach);
    el.classList.toggle("ns-dim",!!coach&&!isCoach);
    var arrow=el.querySelector(".ns-arrow");
    if(isCoach&&blanks.length){
      var b=blanks[0],dx=(b%n)-x,dy=Math.floor(b/n)-y;
      arrow.className="ns-arrow ns-arrow-show "+
        (dx>0?"ns-arrow-r":dx<0?"ns-arrow-l":dy>0?"ns-arrow-d":"ns-arrow-u");
    }else arrow.className="ns-arrow";
  });
  /* compact HUD */
  var total=board.goal.filter(function(v){return v!==0;}).length;
  $("aq-flow").textContent=correctCount(board,state.tiles)+"/"+total+" "+
    t("correct");
  if(board.mode==="budget"){
    $("aq-moves").textContent=t("budgetLeft")+": "+
      Math.max(0,board.budget-moves);
  }else{
    $("aq-moves").textContent=t("moves")+": "+moves+" · "+t("par")+" "+board.par;
  }
  var tm=$("aq-time");if(tm)tm.textContent=fmtTime(elapsed);
  var hints=$("aq-hints");if(hints)hints.textContent="("+store.hints+")";
  /* coach / guide / toast pill: overlay, never shrinks the board */
  var pill=$("ns-pill");
  if(coach){
    pill.textContent=t("coach1").replace("{s}",coach.step)
      .replace("{n}",coach.total);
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
  toastTimer=setTimeout(function(){toastMsg="";render();},2600);
}
function snapshot(){
  undoStack.push({tiles:state.tiles.slice(),moves:moves,combo:combo,
    starClaimed:Object.assign({},starClaimed)});
  if(undoStack.length>300)undoStack.shift();
}
function undoMove(){
  var s=undoStack.pop();if(!s)return;
  state.tiles=s.tiles;moves=s.moves;combo=s.combo;
  starClaimed=s.starClaimed;sfx("click");render();
}
function afterMove(prevCorrect){
  moves++;guideShown=false;
  var nowCorrect=correctCount(board,state.tiles);
  if(board.specials.indexOf("stars")>=0){
    board.starVals.forEach(function(v){
      if(!starClaimed[v]&&state.tiles[homeOf(board,v)]===v){
        starClaimed[v]=true;grant({coins:8});toast(t("starBonus")+" +8");
      }});
  }
  if(board.specials.indexOf("combo")>=0){
    if(nowCorrect>prevCorrect){
      combo++;
      if(combo>=2){grant({coins:combo*2});
        toast(t("comboMsg").replace("{n}",combo)+" +"+(combo*2));}
    }else combo=0;
  }
  render();
  if(isSolved(board,state.tiles)){win();return;}
  if(board.mode==="budget"&&moves>=board.budget){
    paused=true;sfx("locked");
    showOverlay("<h3>"+t("budgetFail")+"</h3>"+
      '<button class="aq-btn aq-btn-main" id="ns-retry" type="button">'+
      t("tryAgain")+"</button>"+
      '<button class="aq-btn" id="ns-fail-undo" type="button">'+
      t("undo")+"</button>");
    $("ns-retry").onclick=function(){hideOverlay();loadLevel(board.level,true);};
    $("ns-fail-undo").onclick=function(){
      hideOverlay();paused=false;undoMove();};
  }
}
function tapTile(v){
  if(paused||won||celebrating||introOpen)return;
  var coach=coachAction();
  if(coach&&!(coach.action.type==="slide"&&coach.action.value===v)){
    toast(t("coachWrong"));sfx("locked");return;
  }
  if(v===board.lockedVal){toast(t("lockedMsg"));sfx("locked");shake(v);return;}
  var prevCorrect=correctCount(board,state.tiles);
  var next=applyAction(board,state.tiles,{type:"slide",value:v});
  if(!next){
    if(v===board.goldenVal)toast(t("goldenMsg"));
    sfx("locked");shake(v);return;
  }
  snapshot();state.tiles=next;sfx("slide");
  afterMove(prevCorrect);
}
function shake(v){
  var el=tileEl(v);if(!el)return;
  el.classList.remove("ns-shake");void el.offsetWidth;
  el.classList.add("ns-shake");
}
function actionKind(){
  if(board.mode==="portal")return "portal";
  if(board.mode==="rotate")return "rotate";
  if(board.specials.indexOf("peek")>=0)return "peek";
  return "picture";
}
function updateActionButton(){
  var btn=$("aq-action");if(!btn)return;
  var kind=actionKind();
  var label=kind==="portal"?t("portal"):kind==="rotate"?t("rotate"):
    kind==="peek"?t("peek")+" ("+peeksLeft+")":t("previewBtn");
  var ic=kind==="portal"?"levels":kind==="rotate"?"restart":
    kind==="peek"?"hint":"star";
  btn.innerHTML=icon(ic)+"<span>"+label+"</span>";
  btn.classList.toggle("aq-btn-off",board.mode==="temple");
}
function doAction(){
  if(paused||won||celebrating||introOpen)return;
  var kind=actionKind();
  if(board.mode==="temple"){toast(t("hintForbidden"));sfx("locked");return;}
  if(kind==="picture"){showHelp();return;}
  if(kind==="peek"){
    if(peeksLeft<=0){toast(t("noPeek"));sfx("locked");return;}
    peeksLeft--;updateActionButton();sfx("hint");
    var tp=$("ns-target"),world=WORLDS[board.world];
    tp.innerHTML='<img src="'+asset(world.bg)+'" alt="">';
    tp.classList.remove("ns-target-hidden");
    setTimeout(function(){
      if(board&&board.specials.indexOf("peek")>=0){
        tp.innerHTML=icon("lock","ns-target-lock");
        tp.classList.add("ns-target-hidden");
      }},2500);
    return;
  }
  var prevCorrect=correctCount(board,state.tiles);
  var next=applyAction(board,state.tiles,
    {type:kind==="portal"?"swap":"rotate"});
  if(!next){sfx("locked");return;}
  snapshot();state.tiles=next;sfx(kind==="portal"?"unlock":"rotate");
  afterMove(prevCorrect);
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
  if(store.wins%5===0){chestReward={coins:40+(store.wins%3)*15,hints:1};if(store.wins%15===0)chestReward.gems=2;store.chests++;}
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
$("aq-restart").onclick=function(){if(started)loadLevel(board.level,true);};
$("aq-action").onclick=function(){doAction();};
$("aq-help").onclick=function(){if(board)showHelp();};
$("aq-hint").onclick=function(){
  if(paused||won||!started||introOpen)return;
  if(board.mode==="temple"){toast(t("hintForbidden"));sfx("locked");return;}
  var idx=board.pathKeys.indexOf(stateKey(state.tiles));
  if(idx<0||idx>=board.solution.length){
    toast(t("hintUndo"));sfx("locked");
    var ub=$("aq-undo");ub.classList.add("ns-pulse");
    setTimeout(function(){ub.classList.remove("ns-pulse");},1800);
    return;
  }
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  var a=board.solution[idx];
  if(a.type==="slide"){
    var el=tileEl(a.value);
    if(el){el.classList.add("ns-hinted");
      setTimeout(function(){el.classList.remove("ns-hinted");},1800);}
  }else{
    var ab=$("aq-action");ab.classList.add("ns-pulse");
    setTimeout(function(){ab.classList.remove("ns-pulse");},1800);
  }
  render();
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
