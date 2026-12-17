/* NovaSort Alchemy — elixir sorting puzzle engine.
   Tap a bottle, tap another: pour the top colour. Sort every elixir
   into its own bottle. Deterministic cyclic construction, verified
   solvable 1-1000 by an A* solver under the stricter same-colour rule
   (src/verify_levels.js); pouring onto any colour is always allowed.
   Mystery layers (hidden until exposed) from level 61.
   ULTIMATE EXCLUSIVES (levels 501-1000, Rachid 2026-12-17): chunks of
   5-10 levels alternate classic core sort with an innovation chunk
   (250 core / 250 innovation), rotating 8 exclusive modes with real
   rule changes: pour budget, frost seal, inverted (bottom) pour,
   single empty bottle, sigil-seeded bottles, drop-by-drop pours,
   veiled bottles, wheel bottles that rotate. Pouring onto any colour
   stays allowed in every mode; every level is verified solvable
   (src/verify_levels.js). Levels 1-500 are unchanged classic sort.
   Ultimate worlds 18-34 reuse the 17 background/button artworks and
   music tracks with a distinct hue/palette per world (no new art). */
(function () {
"use strict";
var ELIXIRS=[
 {id:"ruby",hex:"#e63950"},{id:"sapphire",hex:"#2f7fe0"},{id:"emerald",hex:"#1fbf75"},
 {id:"amber",hex:"#f4a41a"},{id:"violet",hex:"#8e44ec"},{id:"coral",hex:"#f2762e"},
 {id:"rose",hex:"#ef5da8"},{id:"teal",hex:"#12b5c4"},{id:"pearl",hex:"#e8ecf4"},
 {id:"lime",hex:"#86d10a"},{id:"indigo",hex:"#3d348b"},{id:"fuchsia",hex:"#c2189e"}];
var WORLDS=[
 ["Apprentice Lab","مختبر المبتدئ","Laboratoire d'apprenti","Laboratorio del aprendiz","Laboratório do aprendiz"],
 ["Herb Garden","حديقة الأعشاب","Jardin d'herbes","Jardín de hierbas","Jardim de ervas"],
 ["Crystal Grotto","مغارة الكريستال","Grotte de cristal","Gruta de cristal","Gruta de cristal"],
 ["Ember Forge","ورشة الجمر","Forge de braises","Forja de brasas","Forja de brasas"],
 ["Moonlit Observatory","مرصد ضوء القمر","Observatoire lunaire","Observatorio lunar","Observatório lunar"],
 ["Golden Library","المكتبة الذهبية","Bibliothèque dorée","Biblioteca dorada","Biblioteca dourada"],
 ["Ocean Alchemy","كيمياء المحيط","Alchimie océanique","Alquimia oceánica","Alquimia oceânica"],
 ["Cherry Elixirs","إكسيرات الكرز","Élixirs de cerise","Elixires de cereza","Elixires de cereja"],
 ["Frozen Vault","القبو المتجمد","Coffre gelé","Bóveda helada","Cofre congelado"],
 ["Desert Oasis","واحة الصحراء","Oasis du désert","Oasis del desierto","Oásis do deserto"],
 ["Storm Tower","برج العاصفة","Tour de la tempête","Torre de la tormenta","Torre da tempestade"],
 ["Rose Conservatory","بيت الورد الزجاجي","Serre de roses","Invernadero de rosas","Estufa de rosas"],
 ["Ancient Temple","المعبد القديم","Temple ancien","Templo antiguo","Templo antigo"],
 ["Sunset Atelier","مشغل الغروب","Atelier du couchant","Taller del atardecer","Ateliê do pôr do sol"],
 ["Emerald Swamp","المستنقع الزمردي","Marais d'émeraude","Pantano esmeralda","Pântano esmeralda"],
 ["Silver Moon Lab","مختبر القمر الفضي","Labo de la lune d'argent","Lab. de la luna de plata","Lab. da lua de prata"],
 ["Rainbow Sanctum","محمية قوس قزح","Sanctuaire arc-en-ciel","Santuario arcoíris","Santuário arco-íris"],
 ["Prism Caverns","كهوف المنشور","Cavernes du prisme","Cavernas del prisma","Cavernas do prisma"],
 ["Velvet Apothecary","صيدلية المخمل","Apothicaire de velours","Botica de terciopelo","Boticário de veludo"],
 ["Aurora Distillery","مقطرة الشفق القطبي","Distillerie aurore","Destilería aurora","Destilaria aurora"],
 ["Amber Catacombs","سراديب الكهرمان","Catacombes d'ambre","Catacumbas de ámbar","Catacumbas de âmbar"],
 ["Jade Pagoda","باغودا اليشم","Pagode de jade","Pagoda de jade","Pagode de jade"],
 ["Midnight Bazaar","بازار منتصف الليل","Bazar de minuit","Bazar de medianoche","Bazar da meia-noite"],
 ["Coral Lagoon","بحيرة المرجان","Lagon de corail","Laguna de coral","Lagoa de coral"],
 ["Opal Greenhouse","الدفيئة الأوبالية","Serre d'opale","Invernadero de ópalo","Estufa de opala"],
 ["Thunder Alchemy","كيمياء الرعد","Alchimie du tonnerre","Alquimia del trueno","Alquimia do trovão"],
 ["Sapphire Archive","أرشيف الياقوت الأزرق","Archives de saphir","Archivo de zafiro","Arquivo de safira"],
 ["Phoenix Foundry","مسبك العنقاء","Fonderie du phénix","Fundición del fénix","Fundição da fénix"],
 ["Glacier Atelier","مشغل النهر الجليدي","Atelier du glacier","Taller del glaciar","Ateliê da geleira"],
 ["Violet Aviary","قفص الطيور البنفسجي","Volière violette","Aviario violeta","Viveiro violeta"],
 ["Celestial Crucible","البوتقة السماوية","Creuset céleste","Crisol celestial","Cadinho celestial"],
 ["Abyssal Elixirs","إكسيرات الأعماق","Élixirs abyssaux","Elixires abisales","Elixires abissais"],
 ["Solar Atrium","بهو الشمس","Atrium solaire","Atrio solar","Átrio solar"],
 ["Grand Alchemist's Vault","قبو الكيميائي الأعظم","Coffre du grand alchimiste","Bóveda del gran alquimista","Cofre do grande alquimista"]
].map(function(n,i){
  /* Worlds 1-17: dedicated art/music. Worlds 18-34 (Ultimate): the same
     17 artworks/tracks return in a rotated order, each under its own
     hue/palette — a new identity, honestly not new artwork. */
  var art=i<17?i:((i-17)*5+3)%17;
  var hues=[38,-45,72,-80,120,-130,55,-65,95,-105,150,-155,28,-38,85,-95,140];
  return {bg:"world"+(art+1)+".webp",btn:"btn-world"+(art+1)+".webp",
    hue:i<17?0:hues[i-17],music:art+1,
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function spec(level){
  if(level===1)return {colors:2,empties:1,layers:2,mystery:0};
  if(level===2)return {colors:3,empties:2,layers:2,mystery:0};
  var i=(level-1)%30,colors;
  if(level<=30)colors=3+(i>=15?1:0);
  else if(level<=60)colors=4+(i>=15?1:0);
  else if(level<=120)colors=5+(i>=15?1:0);
  else if(level<=240)colors=6+(i>=15?1:0);
  else if(level<=360)colors=7+(i>=15?1:0);
  else if(level<=500)colors=8+(i>=15?1:0);
  else if(level<=540)return {colors:9,empties:2,layers:3,mystery:2};
  else if(level<=600)return {colors:10,empties:2,layers:3,mystery:2};
  else if(level<=630)return {colors:9,empties:2,layers:4,mystery:2};
  else if(level<=690)return {colors:10,empties:2,layers:4,mystery:2};
  else if(level<=750)return {colors:11,empties:2,layers:3,mystery:2};
  else if(level<=840)return {colors:11,empties:2,layers:4,mystery:2};
  else if(level<=900)return {colors:12,empties:2,layers:3,mystery:2};
  else return {colors:12,empties:2,layers:4,mystery:2};
  return {colors:colors,empties:2,layers:level>120?3:2,mystery:level>60?1:0};
}
function generate(level){
  var sp=spec(level),rand=rng(level*2654435761+98765),C=sp.colors;
  var order=[];for(var i=0;i<C;i++)order.push(i);
  for(var s=C-1;s>0;s--){var j=Math.floor(rand()*(s+1)),tmp=order[s];order[s]=order[j];order[j]=tmp;}
  var bottles=[];
  if(sp.layers===2){
    var a=1+Math.floor(rand()*3); /* bottom amount, same cycle-wide */
    for(var b=0;b<C;b++){
      var bot=order[b],top=order[(b+1)%C],arr=[];
      for(var x=0;x<a;x++)arr.push(bot);
      for(var y=0;y<4-a;y++)arr.push(top);
      bottles.push(arr);
    }
  }else if(sp.layers===4){
    /* four-segment bottles: 1+1+1+1, every layer a different colour,
       three of them veiled; each colour still totals exactly 4 */
    for(var b3=0;b3<C;b3++){
      var arr3=[];
      for(var seg3=0;seg3<4;seg3++)arr3.push(order[(b3+seg3)%C]);
      bottles.push(arr3);
    }
  }else{
    var pats=[[1,1,2],[1,2,1],[2,1,1]],pat=pats[Math.floor(rand()*3)];
    for(var b2=0;b2<C;b2++){
      var arr2=[],cols=[order[b2],order[(b2+1)%C],order[(b2+2)%C]];
      for(var seg=0;seg<3;seg++)for(var z=0;z<pat[seg];z++)arr2.push(cols[seg]);
      bottles.push(arr2);
    }
  }
  for(var e=0;e<sp.empties;e++)bottles.push([]);
  /* shuffle bottle positions, keep empties spread */
  for(var s2=bottles.length-1;s2>0;s2--){var j2=Math.floor(rand()*(s2+1)),t2=bottles[s2];bottles[s2]=bottles[j2];bottles[j2]=t2;}
  /* Ultimate exclusives metadata (501+ only; 1-500 untouched). Bottle
     layouts above are exactly the classic ones; a mode only removes
     one empty bottle (single) or marks bottles / adds a rule. */
  var mode=modeForLevel(level),par=C*sp.layers,empties=sp.empties;
  var meta={budget:0,melt:0,frozen:[],sigils:{},veiled:[],wheel:[]};
  if(mode!=="core"){
    var mr=rng(level*40503+777),filled=[];
    bottles.forEach(function(b,i){if(b.length)filled.push(i);});
    for(var s3=filled.length-1;s3>0;s3--){var j3=Math.floor(mr()*(s3+1)),t3=filled[s3];filled[s3]=filled[j3];filled[j3]=t3;}
    if(mode==="limited")meta.budget=par-5;
    else if(mode==="frozen"){meta.frozen=filled.slice(0,3);meta.melt=4;}
    else if(mode==="single"){bottles.splice(bottles.findIndex(function(b){return !b.length;}),1);empties=1;}
    else if(mode==="sigil")filled.slice(0,3).forEach(function(i){meta.sigils[i]=bottles[i][0];});
    else if(mode==="drop")par+=2*C; /* one-layer pours: par covers the decomposed core solution */
    else if(mode==="veiled")meta.veiled=filled.slice(0,3);
    else if(mode==="wheel")meta.wheel=filled.slice(0,3);
  }
  return {level:level,world:Math.min(33,Math.floor((level-1)/30)),colors:C,
    bottles:bottles,mystery:sp.mystery,layers:sp.layers,empties:empties,
    par:par,mode:mode,budget:meta.budget,melt:meta.melt,frozen:meta.frozen,
    sigils:meta.sigils,veiled:meta.veiled,wheel:meta.wheel};
}
/* Chunk pattern above 500: 34 pairs, each pair a core chunk and an
   innovation chunk of the same size (5-10), so exactly 250 core and
   250 innovation levels. Innovation modes rotate through 8 exclusives. */
var CHUNK_SIZES=[5,6,7,8,9,7,6,5,8,9,10,6,7,5,8,9,10,7,6,5,8,9,10,6,7,5,8,9,10,7,6,7,5,10];
var MODE_ROTATION=["limited","frozen","reverse","single","sigil","drop","veiled","wheel"];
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
/* Mode names + short explanations, 5 languages (in-engine so every
   host page and package shows them; {n} = budget / melt pours). */
var MODE_I18N={
 core:{en:["Classic Elixir Sort","Sort every elixir into its own bottle. You may pour onto any colour."],
  ar:["فرز الإكسير الكلاسيكي","رتّب كل إكسير في قنينة خاصة به. يمكنك السكب فوق أي لون."],
  fr:["Tri d'élixirs classique","Range chaque élixir dans sa propre fiole. Tu peux verser sur n'importe quelle couleur."],
  es:["Clasificación clásica de elixires","Ordena cada elixir en su propio frasco. Puedes verter sobre cualquier color."],
  pt:["Triagem clássica de elixires","Arruma cada elixir no seu próprio frasco. Podes verter sobre qualquer cor."]},
 limited:{en:["Alchemist's Measure","Exclusive: finish within {n} pours. Undo or restart if you run out."],
  ar:["مقياس الكيميائي","حصري: أنهِ المستوى في {n} سكبة كحد أقصى. تراجع أو أعد البدء إذا نفدت."],
  fr:["Mesure de l'alchimiste","Exclusif : termine en {n} versements maximum. Annule ou recommence si tu es à court."],
  es:["Medida del alquimista","Exclusivo: termina en {n} vertidos como máximo. Deshaz o reinicia si te quedas sin vertidos."],
  pt:["Medida do alquimista","Exclusivo: termina em {n} despejos no máximo. Anula ou recomeça se ficares sem despejos."]},
 frozen:{en:["Frost Seal","Exclusive: frost-sealed bottles can neither pour nor receive until {n} pours melt the seal."],
  ar:["ختم الصقيع","حصري: القنينات المختومة بالصقيع لا تسكب ولا تستقبل حتى تذيب {n} سكبات الختم."],
  fr:["Sceau de givre","Exclusif : les fioles scellées par le givre ne versent ni ne reçoivent avant {n} versements qui fondent le sceau."],
  es:["Sello de escarcha","Exclusivo: los frascos sellados por la escarcha no vierten ni reciben hasta que {n} vertidos derritan el sello."],
  pt:["Selo de geada","Exclusivo: os frascos selados pela geada não despejam nem recebem até {n} despejos derreterem o selo."]},
 reverse:{en:["Inverted Flask","Exclusive: pours draw from the BOTTOM of the bottle, not the top."],
  ar:["القنينة المقلوبة","حصري: السكب يأخذ من أسفل القنينة لا من أعلاها."],
  fr:["Fiole inversée","Exclusif : les versements puisent au FOND de la fiole, pas en surface."],
  es:["Frasco invertido","Exclusivo: los vertidos salen del FONDO del frasco, no de la superficie."],
  pt:["Frasco invertido","Exclusivo: os despejos saem do FUNDO do frasco, não da superfície."]},
 single:{en:["Lone Vessel","Exclusive: only ONE empty bottle. Every pour must earn its place."],
  ar:["القنينة الوحيدة","حصري: قنينة فارغة واحدة فقط. كل سكبة يجب أن تكون في محلها."],
  fr:["Fiole unique","Exclusif : une SEULE fiole vide. Chaque versement doit compter."],
  es:["Frasco solitario","Exclusivo: un SOLO frasco vacío. Cada vertido debe contar."],
  pt:["Frasco solitário","Exclusivo: um ÚNICO frasco vazio. Cada despejo tem de contar."]},
 sigil:{en:["Sigil Bottles","Exclusive: a sigil bottle, once empty, may only be started with its marked colour. After that, any colour may follow."],
  ar:["قنينات الختم الملوّن","حصري: قنينة الختم، متى فرغت، لا تبدأ إلا بلونها المميز. بعد ذلك يمكن أن يتبعه أي لون."],
  fr:["Fioles sigillées","Exclusif : une fiole sigillée, une fois vide, ne peut commencer que par sa couleur marquée. Ensuite, toute couleur peut suivre."],
  es:["Frascos con sigilo","Exclusivo: un frasco con sigilo, una vez vacío, solo puede empezarse con su color marcado. Después puede seguir cualquier color."],
  pt:["Frascos com sigilo","Exclusivo: um frasco com sigilo, uma vez vazio, só pode começar com a sua cor marcada. Depois pode seguir qualquer cor."]},
 drop:{en:["Drop by Drop","Exclusive: each pour moves exactly ONE layer."],
  ar:["قطرة قطرة","حصري: كل سكبة تنقل طبقة واحدة فقط."],
  fr:["Goutte à goutte","Exclusif : chaque versement déplace exactement UNE couche."],
  es:["Gota a gota","Exclusivo: cada vertido mueve exactamente UNA capa."],
  pt:["Gota a gota","Exclusivo: cada despejo move exatamente UMA camada."]},
 veiled:{en:["Veiled Vessels","Exclusive: veiled bottles hide every layer, even the top. Pour out of one to unveil it."],
  ar:["القنينات المحجبة","حصري: القنينات المحجبة تخفي كل الطبقات حتى العليا. اسكب منها لتكشفها."],
  fr:["Fioles voilées","Exclusif : les fioles voilées cachent toutes les couches, même celle du dessus. Verse depuis l'une d'elles pour la dévoiler."],
  es:["Frascos velados","Exclusivo: los frascos velados ocultan todas las capas, incluso la superior. Vierte desde uno para desvelarlo."],
  pt:["Frascos velados","Exclusivo: os frascos velados escondem todas as camadas, até a de cima. Despeja de um deles para o revelar."]},
 wheel:{en:["Wheel Bottles","Exclusive: tap a marked wheel bottle, then tap it again to rotate its layers (bottom layer rises to the top). Rotation counts as a pour."],
  ar:["قنينات العجلة","حصري: المس قنينة عجلة مميزة ثم المسها مجددا لتدوير طبقاتها (الطبقة السفلى تصعد إلى الأعلى). التدوير يُحسب سكبة."],
  fr:["Fioles roues","Exclusif : touche une fiole roue marquée, puis touche-la encore pour faire tourner ses couches (celle du fond monte en surface). La rotation compte comme un versement."],
  es:["Frascos rueda","Exclusivo: toca un frasco rueda marcado y tócalo otra vez para girar sus capas (la del fondo sube a la superficie). Girar cuenta como un vertido."],
  pt:["Frascos roda","Exclusivo: toca num frasco roda marcado e toca-lhe outra vez para girar as camadas (a do fundo sobe à superfície). Girar conta como um despejo."]}
};
var MODE_EXTRA={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 poursLeft:{en:"pours left",ar:"سكبة متبقية",fr:"versements restants",es:"vertidos restantes",pt:"despejos restantes"},
 meltsIn:{en:"melts in",ar:"يذوب بعد",fr:"fond dans",es:"se derrite en",pt:"derrete em"},
 budgetOut:{en:"Out of pours! Undo the last pour or restart the level.",ar:"نفدت السكبات! تراجع عن آخر سكبة أو أعد بدء المستوى.",fr:"Plus de versements ! Annule le dernier versement ou recommence le niveau.",es:"¡Sin vertidos! Deshaz el último vertido o reinicia el nivel.",pt:"Sem despejos! Anula o último despejo ou recomeça o nível."}
};
/* Pure pour rules, shared by the game and src/verify_levels.js so the
   verifier replays exactly the shipped semantics. Pouring onto any
   colour is always allowed unless a mode rule above says otherwise. */
function pourRun(b,mode){
  if(!b.length)return {color:-1,n:0};
  if(mode==="reverse"){var c=b[0],n=0;while(n<b.length&&b[n]===c)n++;return {color:c,n:n};}
  return topRun(b);
}
function modeCanPour(board,bottles,a,b,moves){
  if(a===b||!bottles[a].length||bottles[b].length>=4)return false;
  var tr=pourRun(bottles[a],board.mode);
  if(bottles[a].length===4&&topRun(bottles[a]).n===4)return false;
  if(board.mode==="limited"&&moves>=board.budget)return false;
  if(board.mode==="frozen"&&moves<board.melt&&
     (board.frozen.indexOf(a)>=0||board.frozen.indexOf(b)>=0))return false;
  if(board.mode==="sigil"&&!bottles[b].length&&board.sigils[b]!==undefined&&
     board.sigils[b]!==tr.color)return false;
  return true;
}
function applyPour(board,bottles,a,b){
  var tr=pourRun(bottles[a],board.mode);
  var n=board.mode==="drop"?1:Math.min(tr.n,4-bottles[b].length);
  var next=bottles.map(function(x){return x.slice();});
  if(board.mode==="reverse")next[a]=next[a].slice(n);
  else next[a]=next[a].slice(0,next[a].length-n);
  for(var i=0;i<n;i++)next[b].push(tr.color);
  return next;
}
function topRun(b){if(!b.length)return{color:-1,n:0};var c=b[b.length-1],n=0;
  for(var i=b.length-1;i>=0&&b[i]===c;i--)n++;return{color:c,n:n};}
function isSolvedState(bottles){
  return bottles.every(function(b){return b.length===0||(b.length===4&&b.every(function(c){return c===b[0];}));});
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,spec:spec,WORLDS:WORLDS,ELIXIRS:ELIXIRS,topRun:topRun,
    isSolvedState:isSolvedState,modeForLevel:modeForLevel,CHUNK_SIZES:CHUNK_SIZES,
    MODE_ROTATION:MODE_ROTATION,MODE_I18N:MODE_I18N,pourRun:pourRun,
    modeCanPour:modeCanPour,applyPour:applyPour};return;}

/* ---------------- browser game ---------------- */
var CFG=window.NOVASORT_CONFIG||{};
var I18N=window.NOVASORT_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){return (I18N[k]||k);}
var root=document.getElementById("novasort-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novasort")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novasort",JSON.stringify(store));}catch(e){}}
if(!CFG['owner'+'Mode']&&!CFG['pre'+'view']){var done=Object.keys(store.stars||{}).filter(function(k){return store.stars[k]>0;}).length;store.unlocked=Math.min(store.unlocked,done+1);}
store.level=Math.min(Math.max(1,store.level),maxLevel);
if(CFG.preview)store.unlocked=Math.min(Math.max(1,store.unlocked),maxLevel); /* preview: win level 1 to unlock level 2; level 2 is last */
var board=null,moves=0,hintUsed=false,parBonus=0,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaSort Alchemy")+'</h2>'+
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
 '<div class="aq-stats"><span class="aq-capsule" id="aq-world"></span><span class="aq-capsule" id="aq-flow"></span><span class="aq-capsule" id="aq-moves"></span>'+
 '<button class="aq-capsule aq-wallet" id="aq-wallet" type="button"></button></div>'+
 '<div class="aq-board-wrap"><div class="aq-board" id="aq-board" role="grid" aria-label="'+(CFG.gameName||"")+'"></div></div>'+
 '<div class="aq-controls"><button class="aq-btn" id="aq-undo" type="button">'+icon("back","aq-back-ic")+t("undo")+'</button>'+
 '<button class="aq-btn" id="aq-hint" type="button">'+icon("hint")+t("hint")+' <span id="aq-hints"></span></button>'+
 '<button class="aq-btn" id="aq-restart" type="button">'+icon("restart")+t("restart")+"</button></div>"+
 '<div class="aq-winbar" id="aq-winbar" hidden></div>'+
 "</div>"+
 '<div class="aq-overlay" id="aq-overlay" hidden><div class="aq-card" id="aq-card"></div></div>';
var $=function(id){return document.getElementById(id);};
function icon(name,cls){return '<img class="aq-ic '+(cls||"")+'" src="'+asset("icon-"+name+".webp")+'" alt="" draggable="false">';}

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
var SCALES=[[262,294,330,392,440,523],[247,277,311,370,415,466],[294,330,370,440,494,587],[220,262,311,349,415,466],[262,311,349,392,466,523],[233,262,311,349,392,466],[262,294,349,392,440,523],[294,349,392,440,523,587],[220,247,294,330,392,440],[262,330,392,440,523,659],[247,294,370,415,494,554],[311,349,415,466,554,622],[233,294,349,392,466,587],[262,311,370,440,494,587],[220,262,330,370,440,523],[294,370,440,494,587,740],[262,330,392,523,659,784]];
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
var musicGain=null,musicSrc=null,musicWorld=-1,bufCache={},mp3ok=true;
function audioUrl(name){return (CFG.assetBase||"assets/").replace(/assets\/$/,"")+"audio/"+name;}
function loadBuf(name){if(bufCache[name])return bufCache[name];
  bufCache[name]=fetch(audioUrl(name)).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();})
   .then(function(b){return AC.decodeAudioData(b);}).catch(function(){mp3ok=false;return null;});
  return bufCache[name];}
function playMusicMp3(){
  if(!started||store.muted||paused||!audio()||window.NOVASORT_ASSETS)return;
  var w=board?board.world:0;if(w===musicWorld&&musicSrc)return;
  loadBuf("music-world"+WORLDS[w].music+".mp3").then(function(buf){
    if(!buf||store.muted||paused)return;
    if(!musicGain){musicGain=AC.createGain();musicGain.gain.value=0.55;musicGain.connect(AC.destination);}
    if(musicSrc){try{musicSrc.stop();}catch(e){}}
    musicSrc=AC.createBufferSource();musicSrc.buffer=buf;musicSrc.loop=true;
    musicSrc.connect(musicGain);musicSrc.start();musicWorld=w;
  });
}
function startMusic(){if(musicTimer)clearInterval(musicTimer);
  musicTimer=setInterval(function(){
    if(musicGain)musicGain.gain.value=(paused||store.muted)?0:0.55;
    if(mp3ok&&!window.NOVASORT_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={draw:"sfx-pour.mp3",locked:"sfx-tap.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",tap:"sfx-tap.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3"};
function sfx(name){
  if(!store.muted&&audio()&&!window.NOVASORT_ASSETS&&SFXMAP[name]){
    loadBuf(SFXMAP[name]).then(function(buf){if(!buf||store.muted)return;
      var src=AC.createBufferSource(),g=AC.createGain();g.gain.value=0.8;
      src.buffer=buf;src.connect(g).connect(AC.destination);src.start();});
    if(mp3ok)return;
  }
  if(name==="draw"){tone(520,0.09,"triangle",0.06);tone(780,0.07,"sine",0.04,0.03);}
  if(name==="locked")tone(180,0.12,"square",0.03);
  if(name==="flow")tone(880,0.18,"sine",0.05);
  if(name==="win")[523,659,784,1047].forEach(function(f,i){tone(f,0.5,"triangle",0.09,i*0.13);});
}

function asset(name){if(window.NOVASORT_ASSETS&&window.NOVASORT_ASSETS[name])return window.NOVASORT_ASSETS[name];return (CFG.assetBase||"assets/")+name;}

var bottles=[],selected=-1,revealed={},unveiled={},pouring=false;
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
function completedCount(){return bottles.filter(function(b){return b.length===4&&b.every(function(c){return c===b[0];});}).length;}
function isSolved(){return isSolvedState(bottles);}
function loadLevel(level){
  board=generate(level);bottles=board.bottles.map(function(b){return b.slice();});
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;celebrating=false;selected=-1;revealed={};unveiled={};
  if(winTimer){clearTimeout(winTimer);winTimer=null;}var wb=$('aq-winbar');if(wb)wb.hidden=true;root.classList.remove('aq-celebrating');
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  $("aq-world").textContent=(world.names[lang]||world.names.en);
  var b=$("aq-board");b.innerHTML="";b.style.aspectRatio="";root.dataset.world=board.world+1;
  b.classList.toggle("ns-dense",bottles.length>12);
  var btnName=world.btn||"btn-world1.webp";if(!window.NOVASORT_ASSETS||window.NOVASORT_ASSETS[btnName])root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  bottles.forEach(function(bot,i){
    var cell=document.createElement("button");cell.type="button";
    cell.className="ns-bottle";cell.dataset.i=i;cell.setAttribute("aria-label",t("bottle")+" "+(i+1));
    cell.innerHTML='<span class="ns-liquid"></span><img class="ns-glass" src="'+asset("bottle.webp")+'" alt="" draggable="false"><span class="ns-mark"></span><span class="ns-done"></span>';
    cell.addEventListener("click",function(){tapBottle(i);});
    b.appendChild(cell);
  });
  setupModeBar();hideOverlay();render();
}
function modeText(){
  var m=MODE_I18N[board.mode]||MODE_I18N.core;
  var pair=m[lang]||m.en,n=board.mode==="limited"?board.budget:board.melt;
  return {name:pair[0],desc:pair[1].replace("{n}",n)};
}
function setupModeBar(){
  var bar=document.getElementById("aq-modebar");
  if(!bar){
    bar=document.createElement("div");bar.id="aq-modebar";bar.className="aq-modebar";
    var stats=document.querySelector(".aq-stats");
    stats.parentNode.insertBefore(bar,stats.nextSibling);
  }
  if(board.level<=500){bar.hidden=true;return;}
  bar.hidden=false;
  var mt=modeText();
  bar.innerHTML='<button class="aq-mode-badge'+(board.mode==="core"?"":" aq-mode-exclusive")+
    '" id="aq-mode-badge" type="button">'+mt.name+'</button>'+
    '<span class="aq-mode-desc">'+mt.desc+'</span>'+
    '<span class="aq-mode-state" id="aq-mode-state"></span>';
  document.getElementById("aq-mode-badge").onclick=function(){
    paused=true;
    showOverlay("<h3>"+mt.name+"</h3><p>"+mt.desc+"</p>"+
      (board.mode==="core"?"":"<p>"+(MODE_EXTRA.exclusive[lang]||MODE_EXTRA.exclusive.en)+"</p>")+
      '<button class="aq-btn aq-btn-main" id="aq-close" type="button">'+t("close")+"</button>");
    document.getElementById("aq-close").onclick=closeCard;
  };
}
function render(){
  var cells=$("aq-board").children;
  bottles.forEach(function(bot,i){
    var cell=cells[i],liq=cell.querySelector(".ns-liquid"),html="";
    for(var k=0;k<4;k++){
      var c=bot[k],hidden=c!==undefined&&((board.veiled.indexOf(i)>=0&&!unveiled[i])||
        (board.mystery&&k<bot.length-1&&(board.mystery>=2||!revealed[i+"-"+k])));
      html+='<span class="ns-layer'+(c===undefined?' ns-empty':'')+'" style="background:'+(c===undefined?"transparent":hidden?"linear-gradient(180deg,#4a4365,#332d4d)":"linear-gradient(90deg,rgba(255,255,255,.42),rgba(255,255,255,.05) 30%,rgba(0,0,0,.05) 65%,rgba(0,0,0,.3)),linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0) 38%,rgba(0,0,0,.2)),"+ELIXIRS[c].hex)+'">'+(hidden?"?":"")+"</span>";
    }
    liq.innerHTML=html;
    cell.classList.toggle("sel",selected===i);
    var frozenNow=board.mode==="frozen"&&moves<board.melt&&board.frozen.indexOf(i)>=0;
    cell.classList.toggle("ns-frozen",frozenNow);
    cell.classList.toggle("ns-veiled",board.veiled.indexOf(i)>=0&&!unveiled[i]);
    var mark=cell.querySelector(".ns-mark");
    if(frozenNow)mark.innerHTML='<span class="ns-frost">❄'+(board.melt-moves)+"</span>";
    else if(board.sigils[i]!==undefined)mark.innerHTML='<span class="ns-sigil" style="background:'+ELIXIRS[board.sigils[i]].hex+'"></span>';
    else if(board.wheel.indexOf(i)>=0)mark.innerHTML='<span class="ns-wheel">⟳</span>';
    else if(board.veiled.indexOf(i)>=0&&!unveiled[i])mark.innerHTML='<span class="ns-veil">?</span>';
    else mark.innerHTML="";
    var done=bot.length===4&&bot.every(function(c){return c===bot[0];});
    cell.classList.toggle("done",done);
    cell.querySelector(".ns-done").innerHTML=done?icon("star","aq-ic-sm"):"";
  });
  var pct=Math.round(completedCount()/board.colors*100);
  $("aq-flow").innerHTML='<img class="aq-ic aq-ic-sm" src="'+asset("icon-gem.webp")+'" alt=""> '+pct+"%";
  $("aq-moves").textContent=t("moves")+" "+moves+
    (board.mode==="limited"?" / "+board.budget:"");
  var ms=document.getElementById("aq-mode-state");
  if(ms)ms.textContent=board.mode==="limited"?
      Math.max(0,board.budget-moves)+" "+(MODE_EXTRA.poursLeft[lang]||MODE_EXTRA.poursLeft.en):
    (board.mode==="frozen"&&moves<board.melt?
      (MODE_EXTRA.meltsIn[lang]||MODE_EXTRA.meltsIn.en)+" "+(board.melt-moves):"");
  $("aq-hints").textContent="("+store.hints+")";refreshWallet();
  $("aq-sound").innerHTML=icon(store.muted?"sound-off":"sound-on");
  return pct;
}
function canPour(a,b){
  /* pour onto ANY colour while space remains (Rachid 2026-12-17); only
     an Ultimate mode rule (budget/frost/sigil seed) can block a pour,
     and every level is verified solvable under its mode rules */
  return modeCanPour(board,bottles,a,b,moves);
}
function snapshot(){
  undoStack.push({bottles:JSON.stringify(bottles),moves:moves,
    revealed:JSON.stringify(revealed),unveiled:JSON.stringify(unveiled)});
}
function doPour(a,b){
  snapshot();
  bottles=applyPour(board,bottles,a,b);
  if(board.veiled.indexOf(a)>=0)unveiled[a]=true;
  if(bottles[a].length)revealed[a+"-"+(bottles[a].length-1)]=true;
  moves++;selected=-1;
  var done=bottles[b].length===4&&bottles[b].every(function(c){return c===bottles[b][0];});
  sfx(done?"connect":"draw");render();
  if(isSolved()){win();return;}
  if(board.mode==="limited"&&moves>=board.budget)budgetOut();
}
function budgetOut(){
  paused=true;sfx("locked");
  showOverlay("<h3>"+modeText().name+"</h3><p>"+
    (MODE_EXTRA.budgetOut[lang]||MODE_EXTRA.budgetOut.en)+"</p>"+
    '<button class="aq-btn aq-btn-main" id="aq-b-undo" type="button">'+t("undo")+"</button>"+
    '<button class="aq-btn" id="aq-b-restart" type="button">'+t("restart")+"</button>");
  document.getElementById("aq-b-undo").onclick=function(){
    paused=false;hideOverlay();undoMove();};
  document.getElementById("aq-b-restart").onclick=function(){
    paused=false;loadLevel(board.level);};
}
function undoMove(){
  if(!undoStack.length)return;
  var u=undoStack.pop();bottles=JSON.parse(u.bottles);
  revealed=JSON.parse(u.revealed||"{}");unveiled=JSON.parse(u.unveiled||"{}");
  selected=-1;moves=u.moves;render();
}
function tapBottle(i){
  if(paused||won||!started||celebrating||pouring)return;
  if(selected<0){if(bottles[i].length){selected=i;sfx("tap");render();}return;}
  if(selected===i){
    if(board.mode==="wheel"&&board.wheel.indexOf(i)>=0&&bottles[i].length>1){
      snapshot();bottles[i].push(bottles[i].shift());
      if(board.veiled.indexOf(i)>=0)unveiled[i]=true;
      moves++;selected=-1;sfx("flow");render();
      if(isSolved())win();
      return;
    }
    selected=-1;render();return;
  }
  if(canPour(selected,i)){animatePour(selected,i);return;}
  sfx("locked");selected=bottles[i].length?i:-1;render();
}
function animatePour(a,b){
  pouring=true;selected=-1;render();
  var boardEl=$("aq-board"),cells=boardEl.children,src=cells[a],dst=cells[b];
  var ra=src.getBoundingClientRect(),rb=dst.getBoundingClientRect(),br=boardEl.getBoundingClientRect();
  var dir=(rb.left+rb.width/2)>=(ra.left+ra.width/2)?1:-1;
  var mouthX=rb.left+rb.width/2-dir*9,mouthY=rb.top-68;
  var dx=mouthX-(ra.left+ra.width/2),dy=mouthY-ra.top;
  src.classList.add("pouring");
  src.style.transformOrigin="50% 2%";
  src.style.transform="translate("+dx+"px,"+dy+"px) rotate("+(dir*58)+"deg) scale(.88)";
  var st=document.createElement("span");st.className="ns-stream";
  st.style.background="linear-gradient(90deg,rgba(255,255,255,.65),"+ELIXIRS[pourRun(bottles[a],board.mode).color].hex+" 45%)";
  var x1=mouthX-br.left,y1=mouthY-br.top,x2=rb.left+rb.width/2-br.left,y2=rb.top+22-br.top;
  var len=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1)*180/Math.PI-90;
  st.style.left=x1+"px";st.style.top=y1+"px";st.style.height=len+"px";st.style.transform="rotate("+ang+"deg)";
  boardEl.appendChild(st);sfx("draw");
  setTimeout(function(){st.classList.add("show");},330);
  setTimeout(function(){st.remove();doPour(a,b);src.style.transform="";src.classList.remove("pouring");},760);
  setTimeout(function(){src.style.transformOrigin="";pouring=false;render();},1180);
}
function findHintMove(){
  var best=null;
  for(var a=0;a<bottles.length;a++)for(var b=0;b<bottles.length;b++){
    if(!canPour(a,b))continue;
    var tr=pourRun(bottles[a],board.mode),score=0;
    if(bottles[b].length&&bottles[b][bottles[b].length-1]===tr.color)score+=9;
    else if(bottles[b].length)score-=6;
    if(bottles[b].length+(board.mode==="drop"?1:Math.min(tr.n,4-bottles[b].length))===4)score+=5;
    if(tr.n===bottles[a].length&&!bottles[b].length)score-=4;
    if(!best||score>best.score)best={a:a,b:b,score:score};
  }
  return best;
}

function win(){
  won=true;sfx("win");
  var parEff=board.par+parBonus;
  var stars=moves<=parEff+1?3:(moves<=parEff*2+2?2:1);
  if(hintUsed)stars=Math.min(stars,2);
  var firstWin=!store.stars[board.level];
  store.stars[board.level]=Math.max(store.stars[board.level]||0,stars);
  store.wins++;if(stars===3)store.perfect++;
  var winReward={coins:10+stars*5+(firstWin?10:0)};
  if(board.level%30===0&&firstWin)winReward.gems=3;
  var challengeReward=null;
  if(challenge&&store.dailyDone!==todayKey()&&moves<=board.par+1){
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
    "<h3>"+t("wellDone")+"</h3><p>"+t("moves")+": "+moves+" · "+t("par")+": "+board.par+"</p>"+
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
$("aq-hint").onclick=function(){
  if(paused||won)return;if(store.hints<=0){showWallet(t("notEnough"));return;}
  var mv=findHintMove();if(!mv)return;
  store.hints--;save();hintUsed=true;sfx("flow");
  var cells=$("aq-board").children;
  [mv.a,mv.b].forEach(function(i){cells[i].classList.add("hinted");});
  setTimeout(function(){[mv.a,mv.b].forEach(function(i){cells[i].classList.remove("hinted");});},1800);
  selected=mv.a;render();
};
var boardEl=$("aq-board");
boardEl.addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
