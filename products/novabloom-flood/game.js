/* NovaBloom Flood — color-flood puzzle engine.
   A source flower controls a flooded region of bloom tiles. Tap a
   color in the palette: the region changes to that color and absorbs
   every adjacent tile of that color (flood fill). Fill the whole
   garden within the move limit to win; stars come from moves vs par.
   Deterministic seeded generation; a beam-search solver proves every
   level solvable and sets par (generation retries seeds until the
   solver wins inside the cap). src/verify_levels.js replays the
   solver solution for levels 1-1000 under each level's exact rules.
   Innovation every 30 levels: stone walls, frozen blooms, portal
   pairs, wild rainbow blooms, locked golden buds, diagonal blooms,
   dew drops (+1 move), prism blooms (color cycles each move), then
   rotating combinations of two. ULTIMATE EXCLUSIVES (501-1000):
   chunks of 5-10 alternate core with innovation (250/250), rotating
   twin sources, fog garden, tight budget, rotating palette, mirror
   garden, frozen storm, portal maze and no-hint temple.
   Worlds 18-34 reuse the 17 artworks/music under a distinct hue. */
(function () {
"use strict";
var WORLDS=[
 ["Rose Dawn Garden","حديقة فجر الورد","Jardin de l'aube rose","Jardín del amanecer rosa","Jardim da aurora rosa"],
 ["Tulip Meadows","مروج التوليب","Prairies de tulipes","Prados de tulipanes","Prados de tulipas"],
 ["Lavender Hills","تلال الخزامى","Collines de lavande","Colinas de lavanda","Colinas de lavanda"],
 ["Sunflower Fields","حقول دوار الشمس","Champs de tournesols","Campos de girasoles","Campos de girassóis"],
 ["Lotus Pond","بركة اللوتس","Étang aux lotus","Estanque de lotos","Lago de lótus"],
 ["Orchid Greenhouse","بيت الأوركيد الزجاجي","Serre aux orchidées","Invernadero de orquídeas","Estufa de orquídeas"],
 ["Cherry Blossom Lane","زقاق أزهار الكرز","Allée des cerisiers","Calle de cerezos","Rua das cerejeiras"],
 ["Iris Riverbank","ضفة نهر السوسن","Rive aux iris","Ribera de iris","Margem dos íris"],
 ["Poppy Valley","وادي الخشخاش","Vallée des coquelicots","Valle de amapolas","Vale das papoilas"],
 ["Jasmine Courtyard","فناء الياسمين","Cour au jasmin","Patio de jazmín","Pátio de jasmim"],
 ["Daffodil Slope","منحدر النرجس","Pente aux jonquilles","Ladera de narcisos","Encosta de narcisos"],
 ["Violet Woodland","غابة البنفسج","Bois de violettes","Bosque de violetas","Bosque de violetas"],
 ["Marigold Terrace","شرفة القطيفة","Terrasse aux soucis","Terraza de caléndulas","Terraço de calêndulas"],
 ["Hydrangea Cove","خليج الكوبية","Crique aux hortensias","Cala de hortensias","Enseada de hortênsias"],
 ["Peony Palace Gardens","حدائق قصر الفاوانيا","Jardins du palais aux pivoines","Jardines del palacio de peonías","Jardins do palácio das peónias"],
 ["Camellia Maze","متاهة الكاميليا","Labyrinthe de camélias","Laberinto de camelias","Labirinto de camélias"],
 ["Magnolia Summit","قمة الماغنوليا","Sommet des magnolias","Cima de magnolias","Cume das magnólias"],
 ["Moonflower Grotto","مغارة زهرة القمر","Grotte aux fleurs de lune","Gruta de flores de luna","Gruta das flores da lua"],
 ["Amber Chrysanthemum Fields","حقول الأقحوان الكهرماني","Champs de chrysanthèmes ambrés","Campos de crisantemos ámbar","Campos de crisântemos âmbar"],
 ["Pearl Gardenia Bay","خليج الغاردينيا اللؤلؤية","Baie aux gardénias perle","Bahía de gardenias perla","Baía das gardénias pérola"],
 ["Thunder Iris Cliffs","منحدرات سوسن الرعد","Falaises aux iris de tonnerre","Acantilados de iris trueno","Falésias de íris trovão"],
 ["Rose Quartz Arbor","تعريشة الكوارتز الوردي","Tonnelle de quartz rose","Pérgola de cuarzo rosa","Caramanchão de quartzo rosa"],
 ["Sapphire Forget-Me-Not Lake","بحيرة لا تنسني الياقوتية","Lac saphir de myosotis","Lago zafiro de nomeolvides","Lago safira de miosótis"],
 ["Crimson Dahlia Sunset","غروب الداليا القرمزية","Coucher de soleil aux dahlias cramoisis","Atardecer de dalias carmesí","Pôr do sol das dálias carmesim"],
 ["Ivory Lily Palace","قصر الزنبق العاجي","Palais aux lis d'ivoire","Palacio de lirios marfil","Palácio de lírios marfim"],
 ["Misty Bluebell Highlands","مرتفعات الجريس الضبابية","Hautes terres brumeuses aux jacinthes","Tierras altas brumosas de campanillas","Terras altas brumosas de campainhas"],
 ["Golden Zinnia Plains","سهول الزينيا الذهبية","Plaines de zinnias dorés","Llanuras de zinnias doradas","Planícies de zínias douradas"],
 ["Obsidian Night Garden","حديقة الليل السبجية","Jardin de nuit d'obsidienne","Jardín nocturno de obsidiana","Jardim noturno de obsidiana"],
 ["Rainbow Petal Falls","شلالات البتلات الملونة","Chutes de pétales arc-en-ciel","Cascadas de pétalos arcoíris","Cascatas de pétalas arco-íris"],
 ["Silver Moon Garden","حديقة القمر الفضي","Jardin de la lune d'argent","Jardín de la luna de plata","Jardim da lua de prata"],
 ["Celestial Bloom Bridge","جسر الأزهار السماوي","Pont de fleurs céleste","Puente de flores celestial","Ponte de flores celestial"],
 ["Velvet Hibiscus Market","سوق الخبيزة المخملية","Marché aux hibiscus de velours","Mercado de hibiscos de terciopelo","Mercado de hibiscos de veludo"],
 ["Diamond Edelweiss Summit","قمة إديلويس الألماسية","Sommet d'edelweiss diamant","Cima de edelweiss diamante","Cume de edelvais diamante"],
 ["Grand Bloom Hall","قاعة الأزهار الكبرى","Grande halle des fleurs","Gran salón de flores","Grande salão das flores"]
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
var MODE_ROTATION=["twin","fog","tight","rotating","mirror","storm","maze","temple"];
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
/* Innovation specials, one new mechanic every 30 levels, then
   rotating combinations of two. Levels 1-30 are classic flood. */
var SPECIALS=["wall","frozen","portal","wild","locked","diag","dew","prism"];
function specialsForLevel(level){
  if(level<=30)return [];
  var block=Math.floor((level-1)/30); /* 1..33 */
  if(block<=8)return [SPECIALS[block-1]];
  var a=SPECIALS[(block-9)%8],b=SPECIALS[(block-5)%8];
  return a===b?[a]:[a,b];
}
function sizeForLevel(level){
  if(level===1)return 4;
  if(level===2)return 5;
  if(level<=15)return 5;
  if(level<=40)return 6;
  if(level<=80)return 7;
  if(level<=140)return 8;
  if(level<=220)return 9;
  if(level<=320)return 10;
  if(level<=430)return 11;
  return 12;
}
function colorsForLevel(level){
  if(level<=20)return 3;
  if(level<=90)return 4;
  if(level<=200)return 5;
  return 6;
}
function slackForLevel(level,mode){
  if(mode==="tight")return 0;
  if(level<=30)return 5;
  if(level<=120)return 4;
  return 3;
}
/* Mode names + short explanations, 5 languages (in-engine so every
   host page and package shows them; {n} = move limit). */
var MODE_I18N={
 core:{en:["Classic Bloom Flood","Tap a color below: your garden changes to that color and absorbs every touching bloom of the same color. Fill the whole garden within the move limit."],
  ar:["فيضان الأزهار الكلاسيكي","المس لونا في الأسفل: تتبدل حديقتك إلى ذلك اللون وتمتص كل زهرة ملامسة من اللون نفسه. املأ الحديقة كاملة ضمن حد الحركات."],
  fr:["Flood de fleurs classique","Touche une couleur ci-dessous : ton jardin prend cette couleur et absorbe chaque fleur voisine de la même couleur. Remplis tout le jardin dans la limite de coups."],
  es:["Inundación de flores clásica","Toca un color abajo: tu jardín cambia a ese color y absorbe cada flor vecina del mismo color. Llena todo el jardín dentro del límite de movimientos."],
  pt:["Inundação de flores clássica","Toca numa cor abaixo: o teu jardim muda para essa cor e absorve cada flor vizinha da mesma cor. Enche todo o jardim dentro do limite de jogadas."]},
 twin:{en:["Twin Sources","Exclusive: two source flowers, in opposite corners, flood together as one garden."],
  ar:["المصدران التوأم","حصري: زهرتا مصدر في زاويتين متقابلتين تفيضان معا كحديقة واحدة."],
  fr:["Sources jumelles","Exclusif : deux fleurs sources, dans des coins opposés, inondent ensemble comme un seul jardin."],
  es:["Fuentes gemelas","Exclusivo: dos flores fuente, en esquinas opuestas, inundan juntas como un solo jardín."],
  pt:["Fontes gémeas","Exclusivo: duas flores fonte, em cantos opostos, inundam juntas como um só jardim."]},
 fog:{en:["Fog Garden","Exclusive: blooms beyond your garden's edge hide their color in the fog. Only the frontier shows its colors."],
  ar:["حديقة الضباب","حصري: الأزهار البعيدة عن حافة حديقتك تخفي لونها في الضباب. الحافة وحدها تُظهر ألوانها."],
  fr:["Jardin de brouillard","Exclusif : les fleurs au-delà du bord de ton jardin cachent leur couleur dans le brouillard. Seule la frontière montre ses couleurs."],
  es:["Jardín de niebla","Exclusivo: las flores más allá del borde de tu jardín ocultan su color en la niebla. Solo la frontera muestra sus colores."],
  pt:["Jardim de nevoeiro","Exclusivo: as flores além da borda do teu jardim escondem a cor no nevoeiro. Só a fronteira mostra as cores."]},
 tight:{en:["Tight Budget","Exclusive: the move limit is exactly par — {n} moves, not one more. Plan every tap."],
  ar:["الميزانية الضيقة","حصري: حد الحركات يساوي المعدل تماما — {n} حركة، لا واحدة أكثر. خطط لكل لمسة."],
  fr:["Budget serré","Exclusif : la limite de coups est exactement le par — {n} coups, pas un de plus. Planifie chaque touche."],
  es:["Presupuesto ajustado","Exclusivo: el límite de movimientos es exactamente el par — {n} movimientos, ni uno más. Planifica cada toque."],
  pt:["Orçamento apertado","Exclusivo: o limite de jogadas é exatamente o par — {n} jogadas, nem mais uma. Planeia cada toque."]},
 rotating:{en:["Rotating Palette","Exclusive: one color is locked on every move and the lock rotates. The locked color cannot be tapped."],
  ar:["لوحة الألوان الدوارة","حصري: لون واحد مقفل في كل حركة والقفل يدور. لا يمكن لمس اللون المقفل."],
  fr:["Palette rotative","Exclusif : une couleur est verrouillée à chaque coup et le verrou tourne. La couleur verrouillée ne peut pas être touchée."],
  es:["Paleta giratoria","Exclusivo: un color está bloqueado en cada movimiento y el bloqueo gira. El color bloqueado no se puede tocar."],
  pt:["Paleta rotativa","Exclusivo: uma cor está bloqueada em cada jogada e o bloqueio roda. A cor bloqueada não pode ser tocada."]},
 mirror:{en:["Mirror Garden","Exclusive: when your flood absorbs a bloom, its mirror twin across the garden is absorbed too if it matches the color."],
  ar:["حديقة المرآة","حصري: عندما يمتص فيضانك زهرة، تُمتَص توأمتها المرآة عبر الحديقة أيضا إن طابقت اللون."],
  fr:["Jardin miroir","Exclusif : quand ton flood absorbe une fleur, sa jumelle miroir de l'autre côté du jardin est aussi absorbée si elle a la même couleur."],
  es:["Jardín espejo","Exclusivo: cuando tu inundación absorbe una flor, su gemela espejo al otro lado del jardín también se absorbe si coincide el color."],
  pt:["Jardim espelho","Exclusivo: quando a tua inundação absorve uma flor, a sua gémea espelho do outro lado do jardim também é absorvida se a cor coincidir."]},
 storm:{en:["Frozen Storm","Exclusive: a storm froze blooms all over the garden. A frozen bloom thaws when your flood first touches it, and joins on a later matching move."],
  ar:["العاصفة المجمدة","حصري: عاصفة جمّدت أزهارا في الحديقة كلها. الزهرة المجمدة تذوب عندما يلمسها فيضانك أول مرة، وتنضم في حركة مطابقة لاحقة."],
  fr:["Tempête gelée","Exclusif : une tempête a gelé des fleurs dans tout le jardin. Une fleur gelée dégèle au premier contact de ton flood et rejoint lors d'un coup assorti plus tard."],
  es:["Tormenta helada","Exclusivo: una tormenta congeló flores por todo el jardín. Una flor congelada se descongela al primer contacto de tu inundación y se une en un movimiento coincidente posterior."],
  pt:["Tempestade gelada","Exclusivo: uma tempestade congelou flores por todo o jardim. Uma flor congelada descongela ao primeiro toque da tua inundação e junta-se numa jogada coincidente posterior."]},
 maze:{en:["Portal Maze","Exclusive: stone walls block the flood, but portal pairs carry it across the garden."],
  ar:["متاهة البوابات","حصري: جدران حجرية تسد الفيضان، لكن أزواج البوابات تحمله عبر الحديقة."],
  fr:["Labyrinthe de portails","Exclusif : des murs de pierre bloquent le flood, mais les paires de portails le transportent à travers le jardin."],
  es:["Laberinto de portales","Exclusivo: muros de piedra bloquean la inundación, pero las parejas de portales la llevan a través del jardín."],
  pt:["Labirinto de portais","Exclusivo: muros de pedra bloqueiam a inundação, mas os pares de portais levam-na através do jardim."]},
 temple:{en:["No-Hint Temple","Exclusive: hints are forbidden in this temple, and locked golden buds guard the garden."],
  ar:["معبد بلا تلميح","حصري: التلميحات ممنوعة في هذا المعبد، وبراعم ذهبية مقفلة تحرس الحديقة."],
  fr:["Temple sans indice","Exclusif : les indices sont interdits dans ce temple, et des bourgeons dorés verrouillés gardent le jardin."],
  es:["Templo sin pistas","Exclusivo: las pistas están prohibidas en este templo, y capullos dorados bloqueados guardan el jardín."],
  pt:["Templo sem dicas","Exclusivo: as dicas são proibidas neste templo, e botões dourados bloqueados guardam o jardim."]}
};
var SPECIAL_I18N={
 wall:{en:["Stone Walls","Stone walls block the flood. Grow around them."],
  ar:["الجدران الحجرية","الجدران الحجرية تسد الفيضان. كبّر حديقتك حولها."],
  fr:["Murs de pierre","Les murs de pierre bloquent le flood. Grandis autour d'eux."],
  es:["Muros de piedra","Los muros de piedra bloquean la inundación. Crece a su alrededor."],
  pt:["Muros de pedra","Os muros de pedra bloqueiam a inundação. Cresce à volta deles."]},
 frozen:{en:["Frozen Blooms","A frozen bloom thaws when your flood first touches it, then joins on a later move of its color."],
  ar:["الأزهار المجمدة","الزهرة المجمدة تذوب عندما يلمسها فيضانك أول مرة، ثم تنضم في حركة لاحقة بلونها."],
  fr:["Fleurs gelées","Une fleur gelée dégèle au premier contact de ton flood, puis rejoint lors d'un coup ultérieur de sa couleur."],
  es:["Flores congeladas","Una flor congelada se descongela al primer contacto de tu inundación y se une en un movimiento posterior de su color."],
  pt:["Flores congeladas","Uma flor congelada descongela ao primeiro toque da tua inundação e junta-se numa jogada posterior da sua cor."]},
 portal:{en:["Portal Pairs","Absorb one portal bloom and its twin across the garden joins your flood too."],
  ar:["أزواج البوابات","امتص زهرة بوابة واحدة وتنضم توأمتها عبر الحديقة إلى فيضانك أيضا."],
  fr:["Paires de portails","Absorbe une fleur portail et sa jumelle de l'autre côté du jardin rejoint aussi ton flood."],
  es:["Parejas de portales","Absorbe una flor portal y su gemela al otro lado del jardín también se une a tu inundación."],
  pt:["Pares de portais","Absorve uma flor portal e a sua gémea do outro lado do jardim também se junta à tua inundação."]},
 wild:{en:["Wild Rainbow Blooms","A wild rainbow bloom joins your flood on any color move."],
  ar:["أزهار قوس قزح البرية","زهرة قوس قزح البرية تنضم إلى فيضانك مع أي لون تختاره."],
  fr:["Fleurs arc-en-ciel sauvages","Une fleur arc-en-ciel sauvage rejoint ton flood avec n'importe quelle couleur."],
  es:["Flores arcoíris salvajes","Una flor arcoíris salvaje se une a tu inundación con cualquier color."],
  pt:["Flores arco-íris selvagens","Uma flor arco-íris selvagem junta-se à tua inundação com qualquer cor."]},
 locked:{en:["Locked Golden Buds","A locked golden bud opens after the number of moves shown on it, then joins when its color is tapped."],
  ar:["البراعم الذهبية المقفلة","البرعم الذهبي المقفل يفتح بعد عدد الحركات المكتوب عليه، ثم ينضم عندما يُلمس لونه."],
  fr:["Bourgeons dorés verrouillés","Un bourgeon doré verrouillé s'ouvre après le nombre de coups indiqué dessus, puis rejoint quand sa couleur est touchée."],
  es:["Capullos dorados bloqueados","Un capullo dorado bloqueado se abre tras el número de movimientos indicado y se une cuando se toca su color."],
  pt:["Botões dourados bloqueados","Um botão dourado bloqueado abre após o número de jogadas indicado e junta-se quando a sua cor é tocada."]},
 diag:{en:["Diagonal Blooms","A marked diagonal bloom also connects corner to corner, so your flood can slip through diagonally."],
  ar:["الأزهار القطرية","الزهرة القطرية المميزة تتصل أيضا من زاوية إلى زاوية، فينزلق فيضانك عبر القطر."],
  fr:["Fleurs diagonales","Une fleur diagonale marquée se connecte aussi de coin à coin, ton flood peut donc passer en diagonale."],
  es:["Flores diagonales","Una flor diagonal marcada también conecta de esquina a esquina, así tu inundación puede pasar en diagonal."],
  pt:["Flores diagonais","Uma flor diagonal marcada também liga de canto a canto, por isso a tua inundação pode passar na diagonal."]},
 dew:{en:["Dew Drops","Absorb a dew drop bloom to gain one extra move."],
  ar:["قطرات الندى","امتص زهرة قطرة الندى لتكسب حركة إضافية."],
  fr:["Gouttes de rosée","Absorbe une fleur goutte de rosée pour gagner un coup supplémentaire."],
  es:["Gotas de rocío","Absorbe una flor gota de rocío para ganar un movimiento extra."],
  pt:["Gotas de orvalho","Absorve uma flor gota de orvalho para ganhar uma jogada extra."]},
 prism:{en:["Prism Blooms","A prism bloom changes color after every move. Catch it when its color matches your tap."],
  ar:["أزهار المنشور","زهرة المنشور تبدل لونها بعد كل حركة. التقطها عندما يطابق لونها لمستك."],
  fr:["Fleurs prisme","Une fleur prisme change de couleur après chaque coup. Attrape-la quand sa couleur correspond à ta touche."],
  es:["Flores prisma","Una flor prisma cambia de color tras cada movimiento. Atrápala cuando su color coincida con tu toque."],
  pt:["Flores prisma","Uma flor prisma muda de cor após cada jogada. Apanha-a quando a cor coincidir com o teu toque."]}
};
var EXTRA_I18N={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 extraMoves:{en:"Extra moves",ar:"حركات إضافية",fr:"Coups +",es:"Mov. extra",pt:"Jogadas +"},
 blooms:{en:"blooms",ar:"زهرة",fr:"fleurs",es:"flores",pt:"flores"},
 movesLeft:{en:"moves left",ar:"حركة متبقية",fr:"coups restants",es:"mov. restantes",pt:"jogadas restantes"},
 time:{en:"Time",ar:"الوقت",fr:"Temps",es:"Tiempo",pt:"Tempo"},
 outOfMoves:{en:"Out of moves! The garden is not full yet.",ar:"نفدت الحركات! الحديقة لم تمتلئ بعد.",fr:"Plus de coups ! Le jardin n'est pas encore plein.",es:"¡Sin movimientos! El jardín aún no está lleno.",pt:"Sem jogadas! O jardim ainda não está cheio."},
 buyMoves:{en:"+3 moves · 20 coins",ar:"+3 حركات · 20 عملة",fr:"+3 coups · 20 pièces",es:"+3 movimientos · 20 monedas",pt:"+3 jogadas · 20 moedas"},
 hintColor:{en:"Try this color next.",ar:"جرّب هذا اللون تاليا.",fr:"Essaie cette couleur ensuite.",es:"Prueba este color ahora.",pt:"Experimenta esta cor a seguir."},
 hintStuck:{en:"No winning line found from here within the moves left — undo or restart, honestly.",ar:"لا طريق فوز من هنا ضمن الحركات المتبقية — تراجع أو أعد البدء، بصراحة.",fr:"Aucune ligne gagnante d'ici dans les coups restants — annule ou recommence, honnêtement.",es:"No hay línea ganadora desde aquí con los movimientos que quedan: deshaz o reinicia, con honestidad.",pt:"Sem linha vencedora daqui nas jogadas restantes — anula ou recomeça, com honestidade."},
 hintForbidden:{en:"Hints are forbidden in the No-Hint Temple.",ar:"التلميحات ممنوعة في معبد بلا تلميح.",fr:"Les indices sont interdits dans le Temple sans indice.",es:"Las pistas están prohibidas en el Templo sin pistas.",pt:"As dicas são proibidas no Templo sem dicas."},
 colorLocked:{en:"That color is locked this move.",ar:"ذلك اللون مقفل في هذه الحركة.",fr:"Cette couleur est verrouillée pour ce coup.",es:"Ese color está bloqueado en este movimiento.",pt:"Essa cor está bloqueada nesta jogada."},
 dewBonus:{en:"Dew drop! +1 move.",ar:"قطرة ندى! +1 حركة.",fr:"Goutte de rosée ! +1 coup.",es:"¡Gota de rocío! +1 movimiento.",pt:"Gota de orvalho! +1 jogada."},
 thawed:{en:"A frozen bloom thawed.",ar:"ذابت زهرة مجمدة.",fr:"Une fleur gelée a dégelé.",es:"Una flor congelada se descongeló.",pt:"Uma flor congelada descongelou."},
 tutorialTitle:{en:"👆 How to play",ar:"👆 كيف تلعب",fr:"👆 Comment jouer",es:"👆 Cómo jugar",pt:"👆 Como jogar"},
 tutorial1:{en:"1) The glowing flower in the corner is YOUR garden. 2) Tap a color circle below: your whole garden changes to that color and absorbs every touching bloom of the same color, so it grows. 3) Repeat until the whole board is one color, before your moves run out.",ar:"١) الزهرة المضيئة في الزاوية هي حديقتك. ٢) المس دائرة لون في الأسفل: حديقتك كلها تتبدل إلى ذلك اللون وتمتص كل زهرة ملامسة لها من اللون نفسه فتكبر. ٣) كرر حتى تصبح اللوحة كلها بلون واحد، قبل أن تنفد حركاتك.",fr:"1) La fleur lumineuse dans le coin est TON jardin. 2) Touche un cercle de couleur ci-dessous : tout ton jardin prend cette couleur et absorbe chaque fleur voisine de la même couleur, il grandit donc. 3) Répète jusqu'à ce que tout le plateau soit d'une seule couleur, avant la fin de tes coups.",es:"1) La flor brillante de la esquina es TU jardín. 2) Toca un círculo de color abajo: todo tu jardín cambia a ese color y absorbe cada flor vecina del mismo color, así crece. 3) Repite hasta que todo el tablero sea de un solo color, antes de quedarte sin movimientos.",pt:"1) A flor brilhante no canto é o TEU jardim. 2) Toca num círculo de cor abaixo: todo o teu jardim muda para essa cor e absorve cada flor vizinha da mesma cor, e assim cresce. 3) Repete até todo o tabuleiro ficar de uma só cor, antes de acabarem as jogadas."},
 tutorial2:{en:"Watch the glowing region: that is your garden. Each tap recolors ALL of it and it swallows the matching blooms touching it. Fill 100% of the board to win.",ar:"راقب المنطقة المضيئة: تلك هي حديقتك. كل لمسة تعيد تلوينها كلها وتبتلع الأزهار المطابقة الملامسة لها. املأ اللوحة ١٠٠٪ لتربح.",fr:"Regarde la zone lumineuse : c'est ton jardin. Chaque touche la recolore ENTIÈREMENT et elle avale les fleurs assorties qui la touchent. Remplis 100 % du plateau pour gagner.",es:"Mira la zona brillante: ese es tu jardín. Cada toque lo recolorea TODO y traga las flores coincidentes que lo tocan. Llena el 100 % del tablero para ganar.",pt:"Olha para a zona brilhante: esse é o teu jardim. Cada toque recolore-o TODO e ele engole as flores coincidentes que o tocam. Enche 100 % do tabuleiro para ganhar."},
 yourGarden:{en:"Your garden",ar:"حديقتك",fr:"Ton jardin",es:"Tu jardín",pt:"O teu jardim"},
 absorbed:{en:"absorbed!",ar:"امتُصت!",fr:"absorbées !",es:"¡absorbidas!",pt:"absorvidas!"},
 coachStart:{en:"👇 Step {n}: tap the glowing {color} circle below. Watch your garden grow!",ar:"👇 الخطوة {n}: المس الدائرة {color} المضيئة في الأسفل، وشاهد حديقتك تكبر!",fr:"👇 Étape {n} : touche le cercle {color} lumineux ci-dessous. Regarde ton jardin grandir !",es:"👇 Paso {n}: toca el círculo {color} brillante de abajo. ¡Mira crecer tu jardín!",pt:"👇 Passo {n}: toca no círculo {color} brilhante abaixo. Vê o teu jardim crescer!"},
 coachNext:{en:"🎉 Well done, your garden grew! Step {n}: now tap the glowing {color} circle.",ar:"🎉 أحسنت، حديقتك كبرت! الخطوة {n}: الآن المس الدائرة {color} المضيئة.",fr:"🎉 Bravo, ton jardin a grandi ! Étape {n} : touche maintenant le cercle {color} lumineux.",es:"🎉 ¡Bien hecho, tu jardín creció! Paso {n}: ahora toca el círculo {color} brillante.",pt:"🎉 Muito bem, o teu jardim cresceu! Passo {n}: agora toca no círculo {color} brilhante."},
 coachWrong:{en:"👇 Tap the glowing circle below.",ar:"👇 المس الدائرة المضيئة في الأسفل.",fr:"👇 Touche le cercle lumineux ci-dessous.",es:"👇 Toca el círculo brillante de abajo.",pt:"👇 Toca no círculo brilhante abaixo."},
 colorNames:{en:["red","blue","yellow","purple","green","orange"],ar:["الحمراء","الزرقاء","الصفراء","البنفسجية","الخضراء","البرتقالية"],fr:["rouge","bleu","jaune","violet","vert","orange"],es:["rojo","azul","amarillo","morado","verde","naranja"],pt:["vermelho","azul","amarelo","roxo","verde","laranja"]}
};
/* ---------------- pure rules ----------------
   Tile: {c:color, k:kind, pair:portal id, unlock:moves to open}
   kinds: normal, wall, frozen, portal, wild, locked, diag, dew, prism
   State: {f:Uint8Array flooded, th:Uint8Array thawed, color, moves,
           extra (dew moves), count (flooded), boundary:[indices]} */
function neighborsOf(board,i){
  var cols=board.cols,rows=board.rows,x=i%cols,y=(i/cols)|0,out=[];
  if(x>0)out.push(i-1);
  if(x<cols-1)out.push(i+1);
  if(y>0)out.push(i-cols);
  if(y<rows-1)out.push(i+cols);
  return out;
}
function prepare(board){
  if(board._adj)return board;
  var n=board.cols*board.rows,adj=[],partner=[],mirror=[];
  for(var i=0;i<n;i++){
    var list=neighborsOf(board,i);
    /* diagonal blooms connect corner-to-corner both ways */
    var x=i%board.cols,y=(i/board.cols)|0;
    for(var dy=-1;dy<=1;dy+=2)for(var dx=-1;dx<=1;dx+=2){
      var nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=board.cols||ny>=board.rows)continue;
      var j=ny*board.cols+nx;
      if(board.tiles[i].k==="diag"||board.tiles[j].k==="diag")list.push(j);
    }
    adj.push(list);partner.push(-1);
    mirror.push((board.rows-1-y)*board.cols+(board.cols-1-x));
  }
  var byPair={};
  board.tiles.forEach(function(t,i){
    if(t.k==="portal"){
      if(byPair[t.pair]===undefined)byPair[t.pair]=i;
      else{partner[i]=byPair[t.pair];partner[byPair[t.pair]]=i;}
    }
  });
  board._adj=adj;board._partner=partner;board._mirror=mirror;
  board.floodable=board.tiles.filter(function(t){return t.k!=="wall";}).length;
  return board;
}
function effColor(board,i,moves){
  var t=board.tiles[i];
  if(t.k==="prism")return (t.c+moves)%board.colors;
  return t.c;
}
function lockedColorFor(board,moves){
  if(board.mode!=="rotating")return -1;
  return (board.level+moves)%board.colors;
}
function canAbsorb(board,i,color,moves,th){
  var t=board.tiles[i];
  if(t.k==="wall")return false;
  if(t.k==="wild")return true;
  if(t.k==="locked"&&moves<t.unlock)return false;
  if(t.k==="frozen"&&!th[i])return false;
  return effColor(board,i,moves)===color;
}
/* Closure: starting from flooded set f, absorb everything reachable
   under chosen color. Frozen tiles touching the region thaw (but do
   not join this move). Mutates f/th; returns {count,extra,boundary,
   thawedNow} where extra counts dew absorbed in this closure. */
function closure(board,f,th,color,moves,boundary,startCount){
  var queue=[],extra=0,thawedNow=0,count=startCount||0;
  if(!board._mark)board._mark=new Uint8Array(board.cols*board.rows);
  var mark=board._mark,newBoundary=[];
  boundary.forEach(function(i){mark[i]=1;});
  function absorb(i){
    f[i]=1;count++;mark[i]=0;queue.push(i);
    if(board.tiles[i].k==="dew")extra++;
  }
  function tryAbsorb(i){
    if(f[i]||board.tiles[i].k==="wall")return false;
    if(!canAbsorb(board,i,color,moves,th))return false;
    absorb(i);
    var p=board._partner[i];
    if(p>=0&&!f[p])absorb(p);
    if(board.mode==="mirror"){
      var m=board._mirror[i];
      if(m!==i&&!f[m]&&canAbsorb(board,m,color,moves,th)){
        absorb(m);
        var mp=board._partner[m];
        if(mp>=0&&!f[mp])absorb(mp);
      }
    }
    return true;
  }
  boundary.slice().forEach(tryAbsorb);
  while(queue.length){
    var cur=queue.pop();
    var nb=board._adj[cur];
    for(var a=0;a<nb.length;a++){
      var j=nb[a];
      if(f[j]||board.tiles[j].k==="wall")continue;
      if(!tryAbsorb(j)&&!mark[j]){mark[j]=1;newBoundary.push(j);}
    }
  }
  boundary.forEach(function(i){if(!f[i])newBoundary.push(i);});
  newBoundary.forEach(function(i){
    mark[i]=0;
    if(board.tiles[i].k==="frozen"&&!th[i]){th[i]=1;thawedNow++;}
  });
  return {count:count,extra:extra,boundary:newBoundary,thawedNow:thawedNow};
}
function initialState(board){
  prepare(board);
  var n=board.cols*board.rows;
  var f=new Uint8Array(n),th=new Uint8Array(n);
  board.sources.forEach(function(s){f[s]=1;});
  var boundary=[];
  board.sources.forEach(function(s){
    board._adj[s].forEach(function(j){
      if(!f[j]&&board.tiles[j].k!=="wall"&&boundary.indexOf(j)<0)boundary.push(j);
    });
  });
  var color=board.tiles[board.sources[0]].c;
  /* each source absorbs its own-color component (twin sources may
     start with different colors; they recolor together on move 1) */
  var res=closure(board,f,th,color,0,boundary,board.sources.length);
  if(board.sources.length>1){
    var c2=board.tiles[board.sources[1]].c;
    if(c2!==color){var r2=closure(board,f,th,c2,0,res.boundary,res.count);r2.extra+=res.extra;r2.thawedNow+=res.thawedNow;res=r2;}
  }
  return {f:f,th:th,color:color,moves:0,extra:res.extra,thawed:res.thawedNow,
    count:res.count,boundary:res.boundary};
}
function isWon(board,state){return state.count>=board.floodable;}
function applyMove(board,state,color){
  prepare(board);
  if(color<0||color>=board.colors)return null;
  if(color===lockedColorFor(board,state.moves))return null;
  var f=state.f.slice(),th=state.th.slice();
  var res=closure(board,f,th,color,state.moves,state.boundary,state.count);
  return {f:f,th:th,color:color,moves:state.moves+1,
    extra:state.extra+res.extra,thawed:(state.thawed||0)+res.thawedNow,count:res.count,boundary:res.boundary,
    thawedNow:res.thawedNow};
}
function tileVisible(board,state,i){
  if(board.mode!=="fog")return true;
  if(state.f[i])return true;
  return state.boundary.indexOf(i)>=0;
}
/* ---------------- beam solver ----------------
   Finds a winning color sequence from a state within cap moves.
   Score favours flooded count, thawed frozen, dew, and a strong
   next frontier; dedup by flooded/thawed bitpack + color + phase
   (locked-bud countdown, prism cycle and rotating lock all depend
   on the move number, so the phase is part of the state). */
function packBits(arr){
  var s="";
  for(var i=0;i<arr.length;i+=8){
    var v=0;
    for(var b=0;b<8&&i+b<arr.length;b++)if(arr[i+b])v|=1<<b;
    s+=String.fromCharCode(v);
  }
  return s;
}
function solve(board,state,cap,width){
  prepare(board);
  if(isWon(board,state))return [];
  width=width||(board.cols*board.rows<=64?48:52);
  var hasFrozen=board.tiles.some(function(t){return t.k==="frozen";});
  var hasLocked=board.tiles.some(function(t){return t.k==="locked";});
  var hasPrism=board.tiles.some(function(t){return t.k==="prism";});
  var maxUnlock=0;
  board.tiles.forEach(function(t){if(t.unlock>maxUnlock)maxUnlock=t.unlock;});
  function key(st){
    var phase=(st.moves%board.colors)+":"+
      (hasLocked?Math.min(st.moves,maxUnlock):0);
    return packBits(st.f)+(hasFrozen?packBits(st.th):"")+st.color+phase;
  }
  function score(st){
    var frontier={},distinct=0,best=0;
    st.boundary.forEach(function(i){
      var t=board.tiles[i];
      if(t.k==="wild"){best=Math.max(best,2);return;}
      var c=effColor(board,i,st.moves);
      if(!frontier[c]){frontier[c]=0;distinct++;}
      frontier[c]++;
      if(frontier[c]>best)best=frontier[c];
    });
return st.count*100+(st.thawed||0)*25+st.extra*60+best*7-distinct*3;
  }
  var beam=[{st:state,path:[]}];
  var seen={};seen[key(state)]=1;
  for(var depth=0;depth<cap;depth++){
    var next=[];
    for(var bi=0;bi<beam.length;bi++){
      var cur=beam[bi];
      for(var c=0;c<board.colors;c++){
        if(c===lockedColorFor(board,cur.st.moves))continue;
        var ns=applyMove(board,cur.st,c);
        if(!ns)continue;
        var changed=ns.count>cur.st.count||ns.thawedNow>0;
        if(!changed&&c===cur.st.color&&!hasLocked&&
           board.mode!=="rotating"&&
           !hasPrism)
          continue; /* pure pass only when waiting can help */
        if(isWon(board,ns))return cur.path.concat([c]);
        var k=key(ns);
        if(seen[k])continue;
        seen[k]=1;
        next.push({st:ns,path:cur.path.concat([c]),score:score(ns)});
      }
    }
    if(!next.length)return null;
    next.sort(function(a,b){return b.score-a.score;});
    beam=next.slice(0,width);
  }
  return null;
}
function hintColor(board,state,movesLeft){
  if(board.mode==="temple")return -2;
  var path=solve(board,state,Math.max(0,movesLeft),64);
  if(!path||!path.length)return -1;
  return path[0];
}
/* ---------------- generation ---------------- */
function clusteredColors(size,colors,rand){
  var n=size*size,seeds=[];
  var patchCount=Math.max(colors*2,Math.round(n/7));
  for(var s=0;s<patchCount;s++)
    seeds.push({x:rand()*size,y:rand()*size,c:Math.floor(rand()*colors)});
  var tiles=[];
  for(var y=0;y<size;y++)for(var x=0;x<size;x++){
    var best=1e9,bc=0;
    for(var k=0;k<seeds.length;k++){
      var d=Math.abs(seeds[k].x-x)+Math.abs(seeds[k].y-y)+rand()*1.6;
      if(d<best){best=d;bc=seeds[k].c;}
    }
    tiles.push({c:bc,k:"normal",pair:-1,unlock:0});
  }
  return tiles;
}
function specialCounts(specials,mode,n){
  var counts={};
  function add(kind,count){counts[kind]=(counts[kind]||0)+count;}
  if(mode==="storm")add("frozen",Math.round(n*0.16));
  else if(mode==="maze"){add("wall",Math.round(n*0.10));add("portal",6);}
  else if(mode==="temple"){add("locked",Math.round(n*0.05));add("wild",Math.round(n*0.04));}
  else if(mode==="core"){
    var scale=specials.length>1?0.7:1;
    specials.forEach(function(sp){
      if(sp==="wall")add("wall",Math.round(n*0.06*scale));
      else if(sp==="frozen")add("frozen",Math.round(n*0.09*scale));
      else if(sp==="portal")add("portal",2*Math.max(1,Math.round(n/64*scale)));
      else if(sp==="wild")add("wild",Math.round(n*0.05*scale));
      else if(sp==="locked")add("locked",Math.max(2,Math.round(n*0.045*scale)));
      else if(sp==="diag")add("diag",Math.round(n*0.07*scale));
      else if(sp==="dew")add("dew",3);
      else if(sp==="prism")add("prism",Math.round(n*0.06*scale));
    });
  }
  return counts;
}
function placeSpecials(board,counts,rand){
  var n=board.cols*board.rows;
  var reserved={};
  board.sources.forEach(function(s){
    reserved[s]=1;
    neighborsOf(board,s).forEach(function(j){reserved[j]=1;});
  });
  var free=[];
  for(var i=0;i<n;i++)if(!reserved[i])free.push(i);
  shuffleArr(free,rand);
  var pairId=0;
  Object.keys(counts).forEach(function(kind){
    var want=counts[kind];
    if(kind==="portal"){
      while(want>=2&&free.length>=2){
        var a=free.pop(),b=free.pop();
        board.tiles[a].k="portal";board.tiles[a].pair=pairId;
        board.tiles[b].k="portal";board.tiles[b].pair=pairId;
        board.tiles[b].c=board.tiles[a].c;
        pairId++;want-=2;
      }
      return;
    }
    while(want>0&&free.length){
      var idx=free.pop();
      board.tiles[idx].k=kind;
      if(kind==="locked")board.tiles[idx].unlock=2+Math.floor(rand()*6);
      want--;
    }
  });
}
function connected(board){
  prepare(board);
  var start=board.sources[0],seen={},queue=[start],count=0;
  seen[start]=1;
  while(queue.length){
    var cur=queue.pop();count++;
    var nb=board._adj[cur].concat(board._partner[cur]>=0?[board._partner[cur]]:[]);
    nb.forEach(function(j){
      if(!seen[j]&&board.tiles[j].k!=="wall"){seen[j]=1;queue.push(j);}
    });
  }
  return count>=board.floodable;
}
var TUTORIALS={
 1:{size:4,colors:3,rows:[[0,0,1,1],[0,1,1,2],[2,2,1,2],[2,2,2,2]]},
 2:{size:5,colors:3,rows:[[0,0,1,1,2],[0,1,1,2,2],[1,1,2,2,0],[1,2,2,0,0],[2,2,0,0,1]]}
};
function generate(level){
  var mode=modeForLevel(level);
  var specials=mode==="core"?specialsForLevel(level):[];
  var size=sizeForLevel(level),colors=colorsForLevel(level);
  var world=Math.min(33,Math.floor((level-1)/30));
  var cap=10+size*2;
  var minPar=level<=2?2:Math.max(4,Math.round(size*0.65));
  if(mode==="twin"||mode==="mirror")minPar=Math.max(4,Math.round(minPar*0.55));
  for(var attempt=0;attempt<90;attempt++){
    var rand=rng((level*2654435761^attempt*40503^0x9e3779b9)>>>0);
    var tiles;
    if(TUTORIALS[level]){
      var tut=TUTORIALS[level];size=tut.size;colors=tut.colors;
      tiles=[];
      tut.rows.forEach(function(row){row.forEach(function(c){
        tiles.push({c:c,k:"normal",pair:-1,unlock:0});});});
    }else{
      tiles=clusteredColors(size,colors,rand);
    }
    var sources=[0];
    if(mode==="twin")sources.push(size*size-1);
    var board={level:level,world:world,mode:mode,specials:specials,
      cols:size,rows:size,colors:colors,tiles:tiles,sources:sources,
      par:0,limit:0,solution:[]};
    if(level>2)placeSpecials(board,specialCounts(specials,mode,size*size),rand);
    prepare(board);
    if(!connected(board))continue;
    var state=initialState(board);
    if(isWon(board,state))continue;
    if(state.count>board.floodable*(mode==="twin"?0.6:0.45))continue;
    var path=solve(board,state,cap);
    if(!path)continue;
    if(path.length<minPar&&level>2)continue;
    board.par=path.length;
    board.limit=path.length+slackForLevel(level,mode);
    board.solution=path;
    return board;
  }
  /* Deterministic fallback: plain clustered board, fewer colors.
     The solver cap is generous; verify_levels proves this branch is
     never needed for levels 1-1000 (it reports any fallback board
     because par would still be set only after a solver win). */
  throw new Error("NovaBloom generate failed for level "+level);
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,SPECIALS:SPECIALS,
    specialsForLevel:specialsForLevel,modeForLevel:modeForLevel,
    CHUNK_SIZES:CHUNK_SIZES,MODE_ROTATION:MODE_ROTATION,
    MODE_I18N:MODE_I18N,SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N,
    sizeForLevel:sizeForLevel,colorsForLevel:colorsForLevel,
    initialState:initialState,applyMove:applyMove,isWon:isWon,
    solve:solve,hintColor:hintColor,effColor:effColor,
    lockedColorFor:lockedColorFor,tileVisible:tileVisible,prepare:prepare};
  return;
}

/* ---------------- browser game ---------------- */
var CFG=window.NOVABLOOM_CONFIG||{};
var I18N=window.NOVABLOOM_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novabloom-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novabloom")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novabloom",JSON.stringify(store));}catch(e){}}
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
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaBloom Flood")+'</h2>'+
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
 ' <div id="aq-palette" role="group" aria-label="palette"></div>'+
 ' <div class="aq-controls aq-controls4"><button class="aq-btn" id="aq-undo" type="button">'+icon("back","aq-back-ic")+'<span>'+t("undo")+'</span></button>'+
 '<button class="aq-btn" id="aq-hint" type="button">'+icon("hint")+'<span>'+t("hint")+' <span id="aq-hints"></span></span></button>'+
 '<button class="aq-btn" id="aq-extra" type="button">'+icon("coin")+'<span>'+t("extraMoves")+'</span></button>'+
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
    store.coins-=15;parBonus=5;extraMoves+=5;if(board&&started)render();save();sfx("unlock");showWallet(t("parBonusNote"));};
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
var SCALES=[[262,294,330,392,440],[294,330,392,440,494],[262,311,370,440,523],[220,262,330,392,440],[247,311,370,440,494],[262,330,392,494,587],[233,294,349,440,523],[294,349,440,523,587],[220,247,330,370,440],[262,294,370,440,523],[247,294,370,415,494],[311,370,440,494,587],[233,262,349,392,466],[262,311,392,466,523],[220,262,311,370,440],[294,330,440,494,587],[262,330,440,523,659]];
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
  if(!started||store.muted||paused||!audio()||window.NOVABLOOM_ASSETS)return;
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
    if(!musicFailed&&!window.NOVABLOOM_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVABLOOM_ASSETS&&SFXMAP[name]){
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
  if(name==="tap"||name==="select")tone(740,0.08,"sine",0.05);
  if(name==="match"){tone(988,0.12,"sine",0.06);tone(1319,0.16,"triangle",0.05,0.06);}
  if(name==="locked")tone(196,0.12,"square",0.03);
  if(name==="flow"||name==="hint"||name==="unlock"||name==="coin")tone(1047,0.18,"sine",0.05);
  if(name==="shuffle"){tone(587,0.09,"triangle",0.05);tone(784,0.09,"triangle",0.05,0.08);}
  if(name==="win")[523,659,784,1047,1319].forEach(function(f,i){tone(f,0.5,"triangle",0.09,i*0.13);});
}

function asset(name){if(window.NOVABLOOM_ASSETS&&window.NOVABLOOM_ASSETS[name])return window.NOVABLOOM_ASSETS[name];return (CFG.assetBase||"assets/")+name;}

var state=null,elapsed=0,lastTick=0,extraMoves=0,buyCount=0,toastMsg="";
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
root.style.setProperty("--btn-img","url('"+asset(WORLDS[0].btn)+"')");
/* colorblind-safe: every color also carries a distinct shape glyph */
var BLOOM_COLORS=[ /* order matches bloom-1..6 artwork exactly */
 {glyph:"●",css:"linear-gradient(150deg,#ff8fab,#e63946)"},
 {glyph:"▲",css:"linear-gradient(150deg,#6ec6ff,#1d6fe0)"},
 {glyph:"■",css:"linear-gradient(150deg,#ffe45e,#f4c20d)"},
 {glyph:"◆",css:"linear-gradient(150deg,#c77dff,#7b2ff7)"},
 {glyph:"★",css:"linear-gradient(150deg,#80ed99,#1d9e57)"},
 {glyph:"♥",css:"linear-gradient(150deg,#ffb703,#fb8500)"}];
function limitTotal(){return board.limit+extraMoves+(state?state.extra:0);}
function loadLevel(level){
  board=generate(level);state=initialState(board);
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;
  celebrating=false;elapsed=0;extraMoves=0;buyCount=0;toastMsg="";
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
  root.style.setProperty("--board-ratio","1");
  b.style.aspectRatio="1 / 1";
  b.style.gridTemplateColumns="repeat("+board.cols+",1fr)";
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVABLOOM_ASSETS||window.NOVABLOOM_ASSETS[btnName])
    root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  board.tiles.forEach(function(tile,i){
    var cell=document.createElement("button");cell.type="button";
    cell.className="nb-tile";cell.dataset.i=i;
    cell.setAttribute("aria-label",t("blooms")+" "+(i+1));
    cell.innerHTML='<img class="nb-bloom" alt="" draggable="false" '+
      'onerror="this.style.visibility=\'hidden\'">'+
      '<img class="nb-overlay" alt="" draggable="false" '+
      'onerror="this.style.visibility=\'hidden\'">'+
      '<span class="nb-glyph"></span><span class="nb-badge"></span>';
    cell.addEventListener("click",function(){tapTile(i);});
    b.appendChild(cell);
  });
  var pal=$("aq-palette");pal.innerHTML="";
  for(var c=0;c<board.colors;c++){
    (function(color){
      var btn=document.createElement("button");btn.type="button";
      btn.className="nb-pal";btn.dataset.color=color;
      btn.style.background=BLOOM_COLORS[color].css;
      btn.setAttribute("aria-label",t("blooms")+" "+BLOOM_COLORS[color].glyph);
      btn.innerHTML='<img alt="" draggable="false" src="'+
        asset("bloom-"+(color+1)+".webp")+
        '" onerror="this.style.visibility=\'hidden\'">'+
        '<span class="nb-pal-glyph">'+BLOOM_COLORS[color].glyph+'</span>'+
        '<span class="nb-pal-lock">'+icon("lock","nb-pal-lock-ic")+'</span>';
      btn.addEventListener("click",function(){tapColor(color);});
      pal.appendChild(btn);
    })(c);
  }
  setupModeBar();hideOverlay();render();
}
function modeEntries(){
  if(board.level<=2)return [{name:t("tutorialTitle"),desc:t(board.level===1?"tutorial1":"tutorial2"),tutorial:true,hideDesc:board.level===1}];
  if(board.mode!=="core"){
    var m=MODE_I18N[board.mode],pair=m[lang]||m.en;
    return [{name:pair[0],desc:pair[1].replace("{n}",board.limit),exclusive:true}];
  }
  if(board.specials.length)
    return board.specials.map(function(sp){
      var s=SPECIAL_I18N[sp],pair=s[lang]||s.en;
      return {name:pair[0],desc:pair[1]};});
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
    '<span class="aq-mode-desc">'+entries.filter(function(e){return !e.hideDesc;}).map(function(e){return e.desc;}).join(" ")+'</span>'+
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
function tileArt(tile,i,visible){
  if(!visible)return "";
  if(state.f[i])return asset("bloom-"+(state.color+1)+".webp");
  if(tile.k==="wall")return asset("tile-wall.webp");
  if(tile.k==="wild")return asset("tile-wild.webp");
  if(tile.k==="portal")return asset("tile-portal.webp");
  if(tile.k==="locked"&&state.moves<tile.unlock)return asset("tile-locked.webp");
  return asset("bloom-"+(effColor(board,i,state.moves)+1)+".webp");
}
function render(){
  var cells=$("aq-board").children;
  var boundarySet={};
  state.boundary.forEach(function(i){boundarySet[i]=1;});
  board.tiles.forEach(function(tile,i){
    var cell=cells[i];
    var visible=tileVisible(board,state,i);
    var flooded=!!state.f[i];
    cell.classList.toggle("nb-flooded",flooded);
    cell.classList.toggle("nb-frontier",!!boundarySet[i]&&visible);
    cell.classList.toggle("nb-fog",!visible);
    cell.classList.toggle("nb-wall",tile.k==="wall");
    cell.classList.toggle("nb-frozen",tile.k==="frozen"&&!state.th[i]&&!flooded);
    if(tile.k==="wall")cell.style.background="linear-gradient(150deg,#8d99ae,#4a5568)";
    else if(!visible)cell.style.background="linear-gradient(150deg,#3a506b,#1c2541)";
    else if(flooded)cell.style.background=BLOOM_COLORS[state.color].css;
    else if(tile.k==="wild")cell.style.background=
      "conic-gradient(#e63946,#fb8500,#f4c20d,#1d9e57,#1d6fe0,#7b2ff7,#e63946)";
    else cell.style.background=BLOOM_COLORS[effColor(board,i,state.moves)].css;
    cell.classList.toggle("nb-source",board.sources.indexOf(i)>=0);
    var img=cell.querySelector(".nb-bloom");
    var want=tileArt(tile,i,visible);
    if(img&&want&&img.getAttribute("src")!==want){img.style.visibility="";img.src=want;}
    if(img)img.style.display=want?"":"none";
    var ov=cell.querySelector(".nb-overlay"),ovWant="";
    if(visible&&tile.k==="frozen"&&!state.th[i]&&!flooded)ovWant=asset("tile-frozen.webp");
    else if(board.sources.indexOf(i)>=0)ovWant=asset("tile-source.webp");
    if(ov&&ovWant&&ov.getAttribute("src")!==ovWant){ov.style.visibility="";ov.src=ovWant;}
    if(ov){ov.style.display=ovWant?"":"none";ov.classList.toggle("nb-ov-source",board.sources.indexOf(i)>=0&&!!ovWant);}
    var glyph=cell.querySelector(".nb-glyph");
    if(glyph)glyph.textContent=!visible?"?":(tile.k==="wall"?"":
      BLOOM_COLORS[flooded?state.color:effColor(board,i,state.moves)].glyph);
    var badge=cell.querySelector(".nb-badge"),badgeHtml="";
    if(visible&&tile.k==="locked"&&state.moves<tile.unlock&&!flooded)
      badgeHtml="<b>"+(tile.unlock-state.moves)+"</b>";
    else if(visible&&tile.k==="dew"&&!flooded)badgeHtml="<b>◆</b>";
    else if(visible&&tile.k==="diag"&&!flooded)badgeHtml="<b>✦</b>";
    else if(visible&&tile.k==="prism"&&!flooded)badgeHtml="<b>◐</b>";
    else if(visible&&tile.k==="frozen"&&!state.th[i]&&!flooded)badgeHtml="<b>❄</b>";
    if(badge&&badge.innerHTML!==badgeHtml)badge.innerHTML=badgeHtml;
  });
  var pal=$("aq-palette").children;
  var locked=lockedColorFor(board,state.moves);
  var guide={};
  var guided=board.level===1&&!won&&moves<board.solution.length;
  if(guided)guide[board.solution[moves]]=1;
  else if(board.level===2)state.boundary.forEach(function(i){
    if(board.tiles[i].k!=="wall")guide[effColor(board,i,state.moves)]=1;});
  var coach=document.getElementById("nb-coach");
  if(!coach){
    coach=document.createElement("div");coach.id="nb-coach";
    var palEl=$("aq-palette");palEl.parentNode.insertBefore(coach,palEl);
  }
  if(guided){
    var need=board.solution[moves];
    var names=(EXTRA_I18N.colorNames[lang]||EXTRA_I18N.colorNames.en);
    coach.hidden=false;
    coach.textContent=t(moves===0?"coachStart":"coachNext")
      .replace("{n}",moves+1).replace("{color}",names[need]);
  }else coach.hidden=true;
  for(var c=0;c<pal.length;c++){
    pal[c].classList.toggle("nb-pal-sel",c===state.color);
    pal[c].classList.toggle("nb-pal-locked",c===locked);
    pal[c].classList.toggle("nb-pal-guide",!!guide[c]);
    pal[c].classList.toggle("nb-pal-dim",guided&&!guide[c]);
    pal[c].disabled=c===locked||(guided&&!guide[c]);
  }
  var prog=document.getElementById("nb-progress");
  if(!prog){
    prog=document.createElement("div");prog.id="nb-progress";
    prog.innerHTML='<span class="nb-prog-label"></span><span class="nb-prog-track"><span class="nb-prog-fill"></span></span>';
    var bw=document.querySelector(".aq-board-wrap");
    bw.parentNode.insertBefore(prog,bw);
  }
  var pct=Math.round(state.count/board.floodable*100);
  prog.querySelector(".nb-prog-fill").style.width=pct+"%";
  prog.querySelector(".nb-prog-label").textContent=toastMsg||
    (t("yourGarden")+": "+state.count+"/"+board.floodable+" · "+pct+"%");
  $("aq-flow").innerHTML='<img class="aq-ic aq-ic-sm" src="'+asset("icon-levels.webp")+
    '" alt="" onerror="this.style.visibility=\'hidden\'"> '+
    state.count+"/"+board.floodable+" "+t("blooms");
  $("aq-moves").textContent=t("moves")+" "+moves+" / "+limitTotal()+
    " · "+t("par")+" "+board.par;
  $("aq-time").textContent=t("time")+" "+fmtTime(elapsed);
  var ms=document.getElementById("aq-mode-state");
  if(ms){
    var parts=[];
    if(toastMsg)parts.push(toastMsg);
    parts.push(Math.max(0,limitTotal()-moves)+" "+t("movesLeft"));
    ms.textContent=parts.join(" · ");
  }
  $("aq-hints").textContent="("+store.hints+")";
  var ex=$("aq-extra");
  if(ex)ex.classList.toggle("aq-btn-off",buyCount>=3);
  refreshWallet();
  $("aq-sound").innerHTML=icon(store.muted?"sound-off":"sound-on");
}
function snapshot(){
  undoStack.push({f:state.f.slice(),th:state.th.slice(),color:state.color,
    moves:state.moves,extra:state.extra,thawed:state.thawed,
    count:state.count,boundary:state.boundary.slice(),
    extraMoves:extraMoves,buyCount:buyCount});
}
function undoMove(){
  if(!undoStack.length)return;
  var u=undoStack.pop();
  state={f:u.f,th:u.th,color:u.color,moves:u.moves,extra:u.extra,
    thawed:u.thawed,count:u.count,boundary:u.boundary};
  extraMoves=u.extraMoves;buyCount=u.buyCount;
  moves=state.moves;toastMsg="";render();
}
function toast(msg){toastMsg=msg;render();
  setTimeout(function(){if(toastMsg===msg){toastMsg="";if(started&&!won)render();}},2600);}
function tapTile(i){
  if(paused||won||!started||celebrating)return;
  var tile=board.tiles[i];
  if(state.f[i]||tile.k==="wall"||tile.k==="wild")return;
  if(!tileVisible(board,state,i))return;
  tapColor(effColor(board,i,state.moves));
}
var animUntil=0;
function tapColor(color){
  if(paused||won||!started||celebrating)return;
  if(Date.now()<animUntil)return;
  if(color===lockedColorFor(board,state.moves)){
    sfx("locked");toast(t("colorLocked"));return;
  }
  if(board.level===1&&moves<board.solution.length&&
     color!==board.solution[moves]){
    sfx("locked");toast(t("coachWrong"));return;
  }
  snapshot();
  var before=state.count,beforeExtra=state.extra,oldF=state.f.slice();
  state=applyMove(board,state,color);
  moves=state.moves;
  var gained=state.count-before;
  if(gained>0)sfx("match");else sfx("select");
  render();
  /* animate the flood: newly absorbed blooms pop in waves spreading
     outward from the old region; the old region pulses as it recolors */
  animUntil=Date.now()+320;
  var cells=$("aq-board").children,dist={},queue=[];
  for(var i=0;i<oldF.length;i++)if(oldF[i]){dist[i]=0;queue.push(i);}
  while(queue.length){
    var cur=queue.shift(),nb=board._adj[cur].slice();
    if(board._partner[cur]>=0)nb.push(board._partner[cur]);
    for(var a=0;a<nb.length;a++){
      var j=nb[a];
      if(dist[j]!==undefined||!state.f[j])continue;
      dist[j]=dist[cur]+1;queue.push(j);
    }
  }
  var animated=[];
  for(var k=0;k<cells.length;k++){
    if(!state.f[k])continue;
    var d=dist[k]||0;
    cells[k].style.animationDelay=Math.min(d,14)*65+"ms";
    cells[k].classList.remove("nb-absorb","nb-recolor");
    void cells[k].offsetWidth;
    cells[k].classList.add(oldF[k]?"nb-recolor":"nb-absorb");
    animated.push(cells[k]);
  }
  setTimeout(function(){animated.forEach(function(el){
    el.classList.remove("nb-absorb","nb-recolor");el.style.animationDelay="";});},1600);
  if(gained>0)toast("🌸 +"+gained+" "+t("absorbed")+"  "+
    state.count+"/"+board.floodable);
  else if(state.extra>beforeExtra)toast(t("dewBonus"));
  else if(state.thawedNow>0)toast(t("thawed"));
  if(isWon(board,state)){setTimeout(win,650);return;}
  if(moves>=limitTotal())setTimeout(function(){
    if(!won&&moves>=limitTotal())failOverlay();},900);
}
function failOverlay(){
  paused=true;sfx("locked");
  var entries=modeEntries();
  showOverlay("<h3>"+(entries.length?entries[0].name:t("level")+" "+board.level)+"</h3>"+
    "<p>"+t("outOfMoves")+"<br>"+state.count+"/"+board.floodable+" "+t("blooms")+"</p>"+
    (store.coins>=20&&buyCount<3?
      '<button class="aq-btn aq-btn-main" id="aq-f-buy" type="button">'+
      icon("coin")+t("buyMoves")+"</button>":"")+
    '<button class="aq-btn" id="aq-f-undo" type="button">'+t("undo")+"</button>"+
    '<button class="aq-btn" id="aq-f-restart" type="button">'+t("restart")+"</button>");
  var buy=document.getElementById("aq-f-buy");
  if(buy)buy.onclick=function(){
    if(store.coins<20)return;
    store.coins-=20;extraMoves+=3;buyCount++;save();sfx("coin");
    paused=false;hideOverlay();render();
  };
  document.getElementById("aq-f-undo").onclick=function(){
    paused=false;hideOverlay();undoMove();};
  document.getElementById("aq-f-restart").onclick=function(){
    paused=false;loadLevel(board.level);};
}
function doExtraMoves(){
  if(paused||won||!started)return;
  if(buyCount>=3||store.coins<20){showWallet(t("notEnough"));return;}
  store.coins-=20;extraMoves+=3;buyCount++;save();sfx("coin");
  toast(t("buyMoves"));render();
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
  var parEff=board.par+parBonus;
  var stars=moves<=parEff+1?3:(moves<=board.limit-1?2:1);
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
$("aq-restart").onclick=function(){if(started)loadLevel(board.level);};
$("aq-extra").onclick=function(){doExtraMoves();};
$("aq-hint").onclick=function(){
  if(paused||won||!started)return;
  if(board.mode==="temple"){toast(t("hintForbidden"));sfx("locked");return;}
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  var color=hintColor(board,state,limitTotal()-moves);
  if(color<0){toast(t("hintStuck"));sfx("locked");return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  toast(t("hintColor"));
  var pal=$("aq-palette").children;
  if(pal[color])pal[color].classList.add("hinted");
  var cells=$("aq-board").children,lit=[];
  state.boundary.forEach(function(i){
    if(board.tiles[i].k==="wild"||effColor(board,i,state.moves)===color)lit.push(i);
  });
  lit.forEach(function(i){cells[i].classList.add("hinted");});
  setTimeout(function(){
    if(pal[color])pal[color].classList.remove("hinted");
    lit.forEach(function(i){if(cells[i])cells[i].classList.remove("hinted");});
  },1800);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
