/* GemLink Gardens — gem-link puzzle engine.
   Connect every pair of matching gems with a path and fill the whole
   board without crossing. Deterministic seeded generation: a randomized
   Hamiltonian path (backbite moves) is cut into coloured segments, so
   every level always has a full-board solution and never starts solved.
   Walls (edges the solution never crosses) and locked path cells add
   difficulty in later worlds. Rebrand via game-config.js. */
(function () {
"use strict";
var DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
var GEMCOLORS = [
 {id:"red",hex:"#e63950"},{id:"blue",hex:"#2f7fe0"},{id:"green",hex:"#2fbf71"},
 {id:"yellow",hex:"#f4b41a"},{id:"purple",hex:"#8e44ec"},{id:"orange",hex:"#f2762e"},
 {id:"pink",hex:"#ef5da8"},{id:"teal",hex:"#14b8c4"},{id:"white",hex:"#e8ecf4"},
 {id:"black",hex:"#3a3f52"},
 /* Ultimate colours 11-12: palette variants of existing gem art */
 {id:"lime",hex:"#84cc16",art:"green",filter:"hue-rotate(-38deg) saturate(1.25)"},
 {id:"silver",hex:"#9aa5b1",art:"white",filter:"grayscale(.85) brightness(.72) contrast(1.1)"}];
var WORLD_NAMES = [
 ["Emerald Garden","حديقة الزمرد","Jardin d'émeraude","Jardín esmeralda","Jardim esmeralda"],
 ["Golden Desert","الصحراء الذهبية","Désert doré","Desierto dorado","Deserto dourado"],
 ["Crystal Snow","ثلج الكريستال","Neige de cristal","Nieve de cristal","Neve de cristal"],
 ["Volcano Heart","قلب البركان","Cœur du volcan","Corazón del volcán","Coração do vulcão"],
 ["Ocean Pearl","لؤلؤة المحيط","Perle de l'océan","Perla del océano","Pérola do oceano"],
 ["Autumn Forest","غابة الخريف","Forêt d'automne","Bosque de otoño","Floresta de outono"],
 ["Starry Night","الليل النجمي","Nuit étoilée","Noche estrellada","Noite estrelada"],
 ["Cherry Blossom","زهر الكرز","Fleurs de cerisier","Flor de cerezo","Flor de cerejeira"],
 ["Crystal Cave","كهف الكريستال","Grotte de cristal","Cueva de cristal","Caverna de cristal"],
 ["Oasis Palms","نخيل الواحة","Palmiers de l'oasis","Palmeras del oasis","Palmeiras do oásis"],
 ["Polar Ice","الجليد القطبي","Glace polaire","Hielo polar","Gelo polar"],
 ["Rose Garden","حديقة الورد","Roseraie","Jardín de rosas","Jardim de rosas"],
 ["Ancient Temple","المعبد القديم","Temple ancien","Templo antiguo","Templo antigo"],
 ["Sunset Sky","سماء الغروب","Ciel du couchant","Cielo del atardecer","Céu do pôr do sol"],
 ["Emerald Swamp","المستنقع الزمردي","Marais d'émeraude","Pantano esmeralda","Pântano esmeralda"],
 ["Silver Moon","القمر الفضي","Lune d'argent","Luna de plata","Lua de prata"],
 ["Rainbow Garden","حديقة قوس قزح","Jardin arc-en-ciel","Jardín arcoíris","Jardim arco-íris"],
 /* Ultimate worlds 18-34: new names/palettes; background + button art is
    reused from worlds 1-17 with a distinct hue/saturation treatment
    (no new background art is claimed for these worlds). */
 ["Amethyst Grove","بستان الجمشت","Bosquet d'améthyste","Arboleda de amatista","Bosque de ametista"],
 ["Coral Lagoon","بحيرة المرجان","Lagune de corail","Laguna de coral","Lagoa de coral"],
 ["Sapphire Falls","شلالات الياقوت الأزرق","Chutes de saphir","Cascadas de zafiro","Cascatas de safira"],
 ["Amber Dunes","كثبان الكهرمان","Dunes d'ambre","Dunas de ámbar","Dunas de âmbar"],
 ["Jade Bamboo","خيزران اليشم","Bambou de jade","Bambú de jade","Bambu de jade"],
 ["Ruby Canyon","وادي الياقوت الأحمر","Canyon de rubis","Cañón de rubí","Cânion de rubi"],
 ["Opal Mist","ضباب الأوبال","Brume d'opale","Niebla de ópalo","Névoa de opala"],
 ["Topaz Meadow","مرج التوباز","Prairie de topaze","Prado de topacio","Prado de topázio"],
 ["Turquoise Reef","شعاب الفيروز","Récif turquoise","Arrecife turquesa","Recife turquesa"],
 ["Garnet Ember","جمر العقيق","Braise de grenat","Brasa de granate","Brasa de granada"],
 ["Peridot Hills","تلال الزبرجد","Collines de péridot","Colinas de peridoto","Colinas de peridoto"],
 ["Aquamarine Shore","شاطئ الزبرجد الأزرق","Rivage aigue-marine","Costa de aguamarina","Costa de água-marinha"],
 ["Citrine Sunfield","حقل شمس السترين","Champ solaire de citrine","Campo solar de citrino","Campo solar de citrino"],
 ["Onyx Garden","حديقة العقيق الأسود","Jardin d'onyx","Jardín de ónix","Jardim de ônix"],
 ["Moonpetal Garden","حديقة بتلات القمر","Jardin des pétales de lune","Jardín de pétalos lunares","Jardim de pétalas lunares"],
 ["Prism Highlands","مرتفعات المنشور","Hauts plateaux du prisme","Tierras altas del prisma","Terras altas do prisma"],
 ["Eternal Garden Crown","تاج الحديقة الأبدية","Couronne du jardin éternel","Corona del jardín eterno","Coroa do jardim eterno"]
];
var WORLD_HUES=[55,160,210,35,90,320,190,45,175,340,75,200,30,260,285,130,300];
var WORLD_ACCENTS=[["#a855f7","#ec4899"],["#fb7185","#f59e0b"],["#3b82f6","#06b6d4"],
 ["#f59e0b","#ea580c"],["#22c55e","#84cc16"],["#e11d48","#f97316"],["#c4b5fd","#67e8f9"],
 ["#facc15","#fb923c"],["#14b8a6","#22d3ee"],["#dc2626","#f59e0b"],["#a3e635","#22c55e"],
 ["#2dd4bf","#38bdf8"],["#fde047","#f97316"],["#94a3b8","#a855f7"],["#e9d5ff","#93c5fd"],
 ["#f472b6","#38bdf8"],["#fbbf24","#a855f7"]];
var WORLDS=WORLD_NAMES.map(function(n,i){
  var base=i<17?i:i-17;
  return {bg:"world"+(base+1)+".webp",btn:"btn-world"+(base+1)+".webp",
    hue:i<17?0:WORLD_HUES[i-17],sat:i<17?1:1.12,
    accent:i<17?null:WORLD_ACCENTS[i-17][0],
    accent2:i<17?null:WORLD_ACCENTS[i-17][1],
    names:{en:n[0],ar:n[1],fr:n[2],es:n[3],pt:n[4]}};});
/* Ultimate exclusives above level 500: chunks of 5-10 levels alternate
   classic core rules with one of six innovation modes (~50/50 of
   501-1000). Every mode is generated solution-first, so a valid route
   always exists under the mode's own rules. */
var MODES=["gates","order","onestroke","lantern","waypoint","moving"];
var MODE_CHUNKS=[8,7,6,9,10,5,7,8,5,10,9,6];
function modeFor(level){
  if(level<=500)return {kind:"core",innovation:false,chunk:-1};
  var pos=level-501,chunkIdx;
  if(pos<450){
    var cycle=Math.floor(pos/90),rem=pos%90,acc=0;
    for(var i=0;i<MODE_CHUNKS.length;i++){
      if(rem<acc+MODE_CHUNKS[i]){chunkIdx=cycle*12+i;break;}
      acc+=MODE_CHUNKS[i];
    }
  }else chunkIdx=60+Math.floor((pos-450)/5);
  if(chunkIdx%2===0)return {kind:"core",innovation:false,chunk:chunkIdx};
  var ii=Math.floor(chunkIdx/2);
  return {kind:MODES[(ii+2*Math.floor(ii/6))%6],innovation:true,
    chunk:chunkIdx,modeIndex:ii};
}
var MODE_I18N={
 core:{en:["Classic Garden","Classic rules: connect every gem pair and fill the board."],
  ar:["الحديقة الكلاسيكية","القواعد الكلاسيكية: صل كل زوج جواهر واملأ اللوحة."],
  fr:["Jardin classique","Règles classiques : reliez chaque paire de gemmes et remplissez le plateau."],
  es:["Jardín clásico","Reglas clásicas: conecta cada par de gemas y llena el tablero."],
  pt:["Jardim clássico","Regras clássicas: ligue cada par de gemas e preencha o tabuleiro."]},
 gates:{en:["One-Way Gates","Follow the arrows: a gated edge can only be crossed in the arrow direction."],
  ar:["بوابات الاتجاه الواحد","اتبع الأسهم: لا يمكن عبور حافة ذات بوابة إلا في اتجاه السهم."],
  fr:["Portes à sens unique","Suivez les flèches : un bord avec porte ne se traverse que dans le sens de la flèche."],
  es:["Puertas de sentido único","Sigue las flechas: un borde con puerta solo se cruza en la dirección de la flecha."],
  pt:["Portões de sentido único","Siga as setas: uma borda com portão só pode ser atravessada na direção da seta."]},
 order:{en:["Numbered Order","Complete the colours in number order: 1 first, then 2, and so on."],
  ar:["الترتيب المرقم","أكمل الألوان بترتيب الأرقام: 1 أولا، ثم 2، وهكذا."],
  fr:["Ordre numéroté","Terminez les couleurs dans l'ordre des numéros : 1 d'abord, puis 2, etc."],
  es:["Orden numerado","Completa los colores en orden numérico: primero el 1, luego el 2, etc."],
  pt:["Ordem numerada","Complete as cores na ordem dos números: primeiro o 1, depois o 2, etc."]},
 onestroke:{en:["One Stroke","Draw each colour in one continuous stroke: lifting your finger erases that colour."],
  ar:["ضربة واحدة","ارسم كل لون بضربة واحدة متواصلة: رفع إصبعك يمحو ذلك اللون."],
  fr:["Un seul trait","Dessinez chaque couleur en un seul trait continu : lever le doigt efface cette couleur."],
  es:["Un solo trazo","Dibuja cada color en un solo trazo continuo: levantar el dedo borra ese color."],
  pt:["Um só traço","Desenhe cada cor em um só traço contínuo: levantar o dedo apaga essa cor."]},
 lantern:{en:["Lantern Garden","Only cells near your lantern are lit. Remember the dark part of the garden."],
  ar:["حديقة الفانوس","لا تضيء إلا الخلايا القريبة من فانوسك. تذكر الجزء المظلم من الحديقة."],
  fr:["Jardin lanterne","Seules les cases près de votre lanterne sont éclairées. Mémorisez la partie sombre."],
  es:["Jardín linterna","Solo se iluminan las celdas cercanas a tu linterna. Recuerda la parte oscura."],
  pt:["Jardim lanterna","Só as células perto da sua lanterna ficam iluminadas. Lembre-se da parte escura."]},
 waypoint:{en:["Star Waypoint","The starred gem is a waypoint: its own colour path must pass through it."],
  ar:["نجمة العبور","الجوهرة ذات النجمة نقطة عبور: يجب أن يمر بها مسار لونها نفسه."],
  fr:["Étoile de passage","La gemme étoilée est un passage obligé : le chemin de sa couleur doit la traverser."],
  es:["Estrella de paso","La gema con estrella es un punto de paso: el camino de su color debe pasar por ella."],
  pt:["Estrela de passagem","A gema com estrela é um ponto de passagem: o caminho da sua cor deve passar por ela."]},
 moving:{en:["Shifting Walls","The walls move after each completed colour. A route always remains open."],
  ar:["جدران متحركة","تتحرك الجدران بعد إكمال كل لون. ويبقى طريق مفتوح دائما."],
  fr:["Murs mouvants","Les murs bougent après chaque couleur terminée. Un chemin reste toujours ouvert."],
  es:["Muros móviles","Los muros se mueven tras completar cada color. Siempre queda una ruta abierta."],
  pt:["Muros móveis","Os muros se movem após cada cor concluída. Um caminho sempre permanece aberto."]}
};
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function spec(level){
  /* Difficulty overhaul 2026-12-18 (Rachid: too easy, help only first
     10 levels). Bigger boards and more colours much earlier; walls
     from level 6; locked cells kept sparse because a pre-filled cell
     reveals part of the solution, so they are a light constraint,
     not the difficulty driver. */
  if(level===1)return {cols:4,rows:4,colors:2,walls:0,locked:0,mode:"core"};
  if(level===2)return {cols:5,rows:5,colors:3,walls:0,locked:0,mode:"core"};
  var w=Math.floor((level-1)/30), i=(level-1)%30;
  var cols,rows,colors,walls,locked;
  if(level<=5){cols=5;rows=5;colors=level<=3?3:4;walls=0;locked=0;}
  else if(level<=10){cols=6;rows=6;colors=level<=7?4:5;walls=level-5;locked=0;}
  else if(level<=30){cols=7;rows=7;colors=level<=17?5:(level<=24?6:7);
    walls=3+Math.floor((level-11)/4);locked=0;}
  else if(level<=60){cols=8;rows=8;colors=level<=45?7:8;
    walls=8+Math.floor((level-31)/7);locked=level<45?0:2;}
  else if(level<=120){cols=8;rows=8;colors=level<=90?8:9;
    walls=12+Math.floor((level-61)/15);locked=2+Math.floor((level-61)/30);}
  else if(level<=240){cols=9;rows=9;colors=level<=180?9:10;
    walls=16+Math.floor((level-121)/20);locked=3+Math.floor((level-121)/60);}
  else if(level<=360){cols=w%2?10:9;rows=w%2?9:10;colors=10;
    walls=22+Math.floor((level-241)/20);locked=4+Math.floor((level-241)/60);}
  else if(level<=500){cols=10;rows=10;colors=10;
    walls=28+Math.floor((level-361)/23);locked=5+Math.floor((level-361)/70);}
  else if(level<=600){cols=10;rows=10;colors=11;
    walls=34+Math.floor((level-501)/25);locked=6+Math.floor((level-501)/50);}
  else if(level<=720){cols=w%2?11:10;rows=w%2?10:11;colors=level<=660?11:12;
    walls=38+Math.floor((level-601)/20);locked=7+Math.floor((level-601)/60);}
  else if(level<=840){cols=11;rows=11;colors=12;
    walls=44+Math.floor((level-721)/20);locked=8+Math.floor((level-721)/60);}
  else{cols=11;rows=11;colors=12;
    walls=50+Math.floor((level-841)/20);locked=10+Math.floor((level-841)/80);}
  if(level===1000){walls=60;locked=12;}
  var mode=level>500?modeFor(level).kind:"core";
  if(mode==="gates")walls=Math.ceil(walls/2);
  if(mode==="lantern")walls=Math.max(0,walls-4);
  return {cols:cols,rows:rows,colors:colors,walls:walls,locked:locked,mode:mode};
}
function generate(level){
  /* Difficulty: try several seeded candidates and keep the hardest
     scoring one (endpoints far apart, no adjacent pair, balanced
     segment lengths). Tutorial levels 1-10 stay single-candidate. */
  var tries=level<=10?1:(level<=120?18:(level<=500?12:8));
  var best=null,bestScore=-1e18;
  for(var ti=0;ti<tries;ti++){
    var cand=generateOnce(level,ti),score=0;
    cand.endpoints.forEach(function(ep,ci){
      var a=ep[0],b=ep[1];
      var d=Math.abs(a%cand.cols-b%cand.cols)+Math.abs(((a/cand.cols)|0)-((b/cand.cols)|0));
      score+=d*2+(d===1?-30:(d===2?-10:0));
      var len=cand.solution[ci].length,avg=cand.cols*cand.rows/cand.colors;
      score-=Math.abs(len-avg)*0.6;
    });
    if(score>bestScore){bestScore=score;best=cand;}
  }
  return best;
}
function generateOnce(level,salt){
  var sp=spec(level),cols=sp.cols,rows=sp.rows,n=cols*rows;
  var rand=rng(level*2654435761+12345+salt*1013904223);
  /* snake Hamiltonian path, randomized by backbite moves */
  var path=[];
  for(var y=0;y<rows;y++){var xs=[];for(var x=0;x<cols;x++)xs.push(x);
    if(y%2)xs.reverse();xs.forEach(function(xx){path.push(y*cols+xx);});}
  var pos=new Array(n);path.forEach(function(c,i){pos[c]=i;});
  var moves=n*14;
  for(var m=0;m<moves;m++){
    var endFirst=rand()<0.5, end=endFirst?path[0]:path[n-1];
    var ex=end%cols,ey=(end/cols)|0,cands=[];
    for(var d=0;d<4;d++){var nx=ex+DIRS[d][0],ny=ey+DIRS[d][1];
      if(nx<0||ny<0||nx>=cols||ny>=rows)continue;
      var c=ny*cols+nx;if(Math.abs(pos[c]-pos[end])>1)cands.push(c);}
    if(!cands.length)continue;
    var pick=cands[Math.floor(rand()*cands.length)],pi=pos[pick];
    if(endFirst){path=path.slice(0,pi).reverse().concat(path.slice(pi));}
    else{path=path.slice(0,pi+1).concat(path.slice(pi+1).reverse());}
    path.forEach(function(c,i){pos[c]=i;});
  }
  /* cut into BALANCED colour segments (2026-12-18 overhaul: the old
     random cut left 55-65% of segments <=4 cells in later bands, so
     most pairs were trivial and one giant path filled the rest).
     Every segment now stays near the average length. */
  var k=sp.colors,avg=n/k;
  var lo=level<=10?3:Math.max(4,Math.floor(avg*0.65));
  var hi=level<=10?n:Math.ceil(avg*1.45);
  var cuts=[];for(var s=0;s<k;s++)cuts.push(lo);
  var remaining=n-lo*k,guard=0;
  while(remaining>0&&guard++<10000){
    var idx=Math.floor(rand()*k);
    if(cuts[idx]<hi){cuts[idx]++;remaining--;}
  }
  while(remaining>0){cuts[0]++;remaining--;}
  var solution=[],endpoints=[],offset=0;
  cuts.forEach(function(len,ci){
    var seg=path.slice(offset,offset+len);offset+=len;
    solution.push(seg);endpoints.push([seg[0],seg[seg.length-1]]);
  });
  var solOwner=new Array(n).fill(-1);
  solution.forEach(function(seg,ci){seg.forEach(function(c){solOwner[c]=ci;});});
  var gemAt=new Array(n).fill(-1);
  endpoints.forEach(function(ep,ci){gemAt[ep[0]]=ci;gemAt[ep[1]]=ci;});
  /* walls: edges the solution never crosses */
  var solEdge={};
  solution.forEach(function(seg){for(var i=1;i<seg.length;i++){
    var a=Math.min(seg[i-1],seg[i]),b=Math.max(seg[i-1],seg[i]);solEdge[a+"-"+b]=true;}});
  var wallCands=[];
  for(var c2=0;c2<n;c2++){var cx=c2%cols,cy=(c2/cols)|0;
    [[1,0],[0,1]].forEach(function(dd){var nx=cx+dd[0],ny=cy+dd[1];
      if(nx>=cols||ny>=rows)return;var m2=ny*cols+nx;
      var a=Math.min(c2,m2),b=Math.max(c2,m2);
      if(!solEdge[a+"-"+b])wallCands.push([a,b]);});}
  var walls={};
  wallCands.sort(function(e1,e2){
    function gemW(e){return (gemAt[e[0]]>=0?1:0)+(gemAt[e[1]]>=0?1:0);}
    return (gemW(e1)+rand()*1.6)-(gemW(e2)+rand()*1.6);
  });
  for(var wi=0;wi<sp.walls&&wallCands.length;wi++){
    var wp=wallCands.splice(Math.floor(rand()*Math.min(wallCands.length,Math.max(6,wallCands.length>>1))),1)[0];
    walls[wp[0]+"-"+wp[1]]=true;
  }
  /* locked cells: pre-filled solution cells (never gems) */
  var lockCands=[];for(var c3=0;c3<n;c3++)if(gemAt[c3]<0)lockCands.push(c3);
  var lockedCells={};
  for(var li=0;li<sp.locked&&lockCands.length;li++){
    lockedCells[lockCands.splice(Math.floor(rand()*lockCands.length),1)[0]]=true;
  }
  /* innovation-mode data (levels >500 only; solution-first, see above) */
  var gates={},order=null,waypoint=null,wallCandsAll=null;
  if(sp.mode==="gates"){
    var solEdges=[];
    solution.forEach(function(seg){for(var gi=1;gi<seg.length;gi++)
      solEdges.push([seg[gi-1],seg[gi]]);});
    var gateCount=Math.min(16,8+Math.floor((level-501)/50));
    var fromSol=Math.ceil(gateCount/2),picked={};
    for(var g1=0;g1<fromSol&&solEdges.length;g1++){
      var e1=solEdges.splice(Math.floor(rand()*solEdges.length),1)[0];
      var key1=Math.min(e1[0],e1[1])+"-"+Math.max(e1[0],e1[1]);
      if(picked[key1]){g1--;continue;}
      picked[key1]=true;gates[key1]=e1[0];
    }
    var nonSol=wallCands.slice();
    for(var g2=Object.keys(gates).length;g2<gateCount&&nonSol.length;g2++){
      var e2=nonSol.splice(Math.floor(rand()*nonSol.length),1)[0];
      var key2=e2[0]+"-"+e2[1];
      if(picked[key2]||walls[key2]){g2--;continue;}
      picked[key2]=true;gates[key2]=rand()<0.5?e2[0]:e2[1];
    }
  }else if(sp.mode==="order"){
    order=[];for(var oi=0;oi<k;oi++)order.push(oi);
    for(var oj=k-1;oj>0;oj--){var ok2=Math.floor(rand()*(oj+1));
      var tmp=order[oj];order[oj]=order[ok2];order[ok2]=tmp;}
  }else if(sp.mode==="waypoint"){
    var wpCands=[];
    solution.forEach(function(seg,ci){
      for(var wi2=2;wi2<seg.length-2;wi2++)
        if(!lockedCells[seg[wi2]])wpCands.push([ci,seg[wi2]]);
    });
    if(wpCands.length){
      var wp=wpCands[Math.floor(rand()*wpCands.length)];
      waypoint={color:wp[0],cell:wp[1]};gemAt[wp[1]]=wp[0];
    }
  }else if(sp.mode==="moving"){
    wallCandsAll=wallCands.slice();
    /* phase-0 walls must also come from the candidate pool */
    Object.keys(walls).forEach(function(key){
      var parts=key.split("-");
      wallCandsAll.push([+parts[0],+parts[1]]);
    });
  }
  return {level:level,world:Math.min(33,Math.floor((level-1)/30)),cols:cols,rows:rows,
    colors:k,solution:solution,endpoints:endpoints,gemAt:gemAt,solOwner:solOwner,
    walls:walls,lockedCells:lockedCells,par:k,mode:sp.mode,
    gates:gates,order:order,waypoint:waypoint,
    wallCands:wallCandsAll,wallCount:sp.walls};
}
function wallBetween(board,a,b){
  return !!board.walls[Math.min(a,b)+"-"+Math.max(a,b)];
}
function wallsForPhase(board,phase){
  if(board.mode!=="moving"||phase===0||!board.wallCands)return board.walls;
  var rand=rng(board.level*1000003+phase*9176);
  var cands=board.wallCands.slice(),walls={};
  for(var i=0;i<board.wallCount&&cands.length;i++){
    var e=cands.splice(Math.floor(rand()*cands.length),1)[0];
    walls[e[0]+"-"+e[1]]=true;
  }
  return walls;
}
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,spec:spec,WORLDS:WORLDS,GEMCOLORS:GEMCOLORS,
    wallBetween:wallBetween,modeFor:modeFor,MODES:MODES,MODE_I18N:MODE_I18N,
    wallsForPhase:wallsForPhase};return;}

/* ---------------- browser game ---------------- */
var CFG=window.GEMLINK_CONFIG||{};
var I18N=window.GEMLINK_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){return (I18N[k]||k);}
var root=document.getElementById("gemlink-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"gemlink")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"gemlink",JSON.stringify(store));}catch(e){}}
store.level=Math.min(Math.max(1,store.level),maxLevel);
if(CFG.preview)store.unlocked=Math.max(store.unlocked,Math.min(2,maxLevel));
var board=null,moves=0,hintUsed=false,parBonus=0,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"GemLink Gardens")+'</h2>'+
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
 '<p class="aq-mode-line" id="aq-mode-line" hidden><span class="aq-capsule aq-mode" id="aq-mode"></span> <span id="aq-mode-desc"></span></p>'+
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
 {id:"daily5",icon:"calendar",goal:5,coins:90,gems:2,key:"achDaily",val:function(){return store.dailyWins;}}
];
function totalStars(){return Object.keys(store.stars).reduce(function(a,k){return a+(store.stars[k]||0);},0);}
function rewardText(r){var out=[];
  if(r.coins)out.push(icon("coin","aq-ic-sm")+" +"+r.coins);
  if(r.gems)out.push(icon("gem","aq-ic-sm")+" +"+r.gems);
  if(r.hints)out.push(icon("hint","aq-ic-sm")+" +"+r.hints);
  return out.join("  ");}
function grant(r){store.coins+=r.coins||0;store.gems+=r.gems||0;store.hints+=r.hints||0;save();refreshWallet();}
function achReady(){return ACH.filter(function(a){return !store.ach[a.id]&&a.val()>=a.goal;});}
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
  var rows=ACH.map(function(a){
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
  var bh=$("aq-buy-hints");if(bh)bh.onclick=function(){
    if(store.coins<60){showWallet(t("notEnough"));return;}
    store.coins-=60;store.hints+=3;save();sfx("unlock");showWallet(t("gotHints"));};
  var bp=$("aq-buy-par");if(bp)bp.onclick=function(){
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
  tone(scale[seq[step%seq.length]]*((board&&board.world>=17)?1.122:1),0.9,"triangle",0.045);
  if(step%4===0)tone(scale[0]/2*((board&&board.world>=17)?1.122:1),1.8,"sine",0.05);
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
  if(!started||store.muted||paused||!audio()||window.GEMLINK_ASSETS)return;
  var w=board?board.world:0;if(w===musicWorld&&musicSrc)return;
  loadBuf("music-world"+((w%17)+1)+".mp3").then(function(buf){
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
    if(mp3ok&&!window.GEMLINK_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={draw:"sfx-draw.mp3",locked:"sfx-tap.mp3",flow:"sfx-connect.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-connect.mp3",unlock:"sfx-gift.mp3",tap:"sfx-tap.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3"};
function sfx(name){
  if(!store.muted&&audio()&&!window.GEMLINK_ASSETS&&SFXMAP[name]){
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

function asset(name){if(window.GEMLINK_ASSETS&&window.GEMLINK_ASSETS[name])return window.GEMLINK_ASSETS[name];return (CFG.assetBase||"assets/")+name;}

var paths=[],activeColor=-1,dragging=false,dragHead=-1;
function resetPaths(){
  paths=board.solution.map(function(){return [];});
  Object.keys(board.lockedCells).forEach(function(c){
    c=+c;var ci=board.solOwner[c];
    /* locked run: collect contiguous locked solution cells of this colour */
    if(paths[ci].indexOf(c)<0)paths[ci].push(c);
  });
  paths.forEach(function(p,ci){
    if(p.length)p.sort(function(a,b){return board.solution[ci].indexOf(a)-board.solution[ci].indexOf(b);});
  });
}
function ownerOf(cell){
  for(var ci=0;ci<paths.length;ci++)if(paths[ci].indexOf(cell)>=0)return ci;
  if(board.gemAt[cell]>=0)return board.gemAt[cell];
  return -1;
}
function pathComplete(ci){
  var p=paths[ci];if(p.length<2)return false;
  var ep=board.endpoints[ci];
  return (p[0]===ep[0]&&p[p.length-1]===ep[1])||(p[0]===ep[1]&&p[p.length-1]===ep[0]);
}
function filledCount(){
  var seen={};paths.forEach(function(p){p.forEach(function(c){seen[c]=true;});});
  board.endpoints.forEach(function(ep){seen[ep[0]]=true;seen[ep[1]]=true;});
  return Object.keys(seen).length;
}
function isSolved(){
  if(filledCount()<board.cols*board.rows)return false;
  for(var ci=0;ci<board.colors;ci++)if(!pathComplete(ci))return false;
  return true;
}
function loadLevel(level){
  board=generate(level);moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;celebrating=false;activeColor=-1;dragging=false;
  if(winTimer){clearTimeout(winTimer);winTimer=null;}var wb=$('aq-winbar');if(wb)wb.hidden=true;root.classList.remove('aq-celebrating');
  resetPaths();
  store.level=level;save();
  var world=WORLDS[board.world];
  var stage=$("aq-stage");
  stage.style.setProperty("--world-bg","linear-gradient(rgba(10,20,16,.45),rgba(10,20,16,.62)),url('"+asset(world.bg)+"')");
  stage.style.setProperty("--world-hue",(world.hue||0)+"deg");
  stage.style.setProperty("--world-sat",world.sat||1);
  root.style.setProperty("--btn-hue",(world.hue||0)+"deg");
  root.style.setProperty("--ui-hue",world.hue?Math.round(world.hue/3)+"deg":"0deg");
  if(world.accent){root.style.setProperty("--accent",world.accent);
    root.style.setProperty("--accent2",world.accent2||world.accent);}
  else{root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
    root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");}
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  $("aq-world").textContent=(world.names[lang]||world.names.en);
  root.dataset.mode=board.mode;
  var modeLine=$("aq-mode-line");
  if(level>500){
    var mi=(MODE_I18N[board.mode]||MODE_I18N.core);
    var mt=mi[lang]||mi.en;
    $("aq-mode").textContent="★ "+mt[0];
    $("aq-mode-desc").textContent=mt[1];
    modeLine.hidden=false;
  }else modeLine.hidden=true;
  var b=$("aq-board");
  b.style.gridTemplateColumns="repeat("+board.cols+",1fr)";
  b.style.aspectRatio=board.cols+"/"+board.rows;root.style.setProperty("--board-ratio",board.cols/board.rows);
  root.dataset.world=board.world+1;
  var btnName=world.btn||"btn-world1.webp";if(!window.GEMLINK_ASSETS||window.GEMLINK_ASSETS[btnName])root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  b.innerHTML="";
  var svgNS="http://www.w3.org/2000/svg";
  var svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("class","gl-paths");svg.setAttribute("viewBox","0 0 "+board.cols+" "+board.rows);
  svg.setAttribute("preserveAspectRatio","none");
  for(var ci=0;ci<board.colors;ci++){
    var pl=document.createElementNS(svgNS,"polyline");
    pl.setAttribute("class","gl-line");pl.dataset.ci=ci;
    pl.setAttribute("stroke",GEMCOLORS[ci].hex);
    svg.appendChild(pl);
  }
  b.appendChild(svg);
  for(var i=0;i<board.cols*board.rows;i++){
    var cell=document.createElement("div");
    cell.className="aq-cell gl-cell";cell.dataset.i=i;
    var html='<img class="aq-plate" src="'+asset("tile.webp")+'" alt="" draggable="false">';
    var x=i%board.cols,y=(i/board.cols)|0;
    if(board.mode==="moving"){
      if(x+1<board.cols)html+='<span class="gl-wall gl-wall-r" data-edge="'+i+"-"+(i+1)+'"'+(wallBetween(board,i,i+1)?"":" hidden")+'></span>';
      if(y+1<board.rows)html+='<span class="gl-wall gl-wall-b" data-edge="'+i+"-"+(i+board.cols)+'"'+(wallBetween(board,i,i+board.cols)?"":" hidden")+'></span>';
    }else{
      if(x+1<board.cols&&wallBetween(board,i,i+1))html+='<span class="gl-wall gl-wall-r"></span>';
      if(y+1<board.rows&&wallBetween(board,i,i+board.cols))html+='<span class="gl-wall gl-wall-b"></span>';
    }
    if(board.mode==="gates"){
      [[i+1,"r"],[i+board.cols,"b"]].forEach(function(pr){
        var nb=pr[0];
        if(pr[1]==="r"&&x+1>=board.cols)return;
        if(pr[1]==="b"&&y+1>=board.rows)return;
        var gk=Math.min(i,nb)+"-"+Math.max(i,nb);
        if(board.gates[gk]!==undefined)
          html+='<span class="gl-gate gl-gate-'+pr[1]+(board.gates[gk]===i?" gl-gate-fwd":" gl-gate-back")+'"></span>';
      });
    }
    if(board.gemAt[i]>=0){var gc=GEMCOLORS[board.gemAt[i]];
      html+='<img class="gl-gem" src="'+asset("gem-"+(gc.art||gc.id)+".webp")+'" alt="" draggable="false"'+(gc.filter?' style="filter:'+gc.filter+' drop-shadow(0 .12rem .18rem rgba(0,0,0,.5))"':"")+">";}
    if(board.lockedCells[i])html+='<img class="gl-locked" src="'+asset("locked.webp")+'" alt="" draggable="false">';
    if(board.mode==="order"&&board.gemAt[i]>=0)
      html+='<span class="gl-order-badge">'+(board.order.indexOf(board.gemAt[i])+1)+"</span>";
    if(board.mode==="waypoint"&&board.waypoint&&board.waypoint.cell===i)
      html+='<span class="gl-waypoint-ring"></span><span class="gl-waypoint-star">★</span>';
    cell.innerHTML=html;
    b.appendChild(cell);
  }
  var hintBtn=$("aq-hint");if(hintBtn)hintBtn.hidden=level>10;
  var ctrls=document.querySelector(".aq-controls");
  if(ctrls)ctrls.classList.toggle("aq-controls-nohint",level>10);
  hideOverlay();render();
}
function render(){
  if(board.mode==="moving"){
    var phase=0;
    for(var pci=0;pci<board.colors;pci++)if(pathComplete(pci))phase++;
    if(board._phase!==phase){
      board._phase=phase;board.walls=wallsForPhase(board,phase);
      Array.prototype.forEach.call($("aq-board").querySelectorAll(".gl-wall"),function(el){
        el.hidden=!board.walls[el.dataset.edge];
      });
    }
  }
  if(board.mode==="lantern"){
    var lit={};
    function light(c,r){
      var cx=c%board.cols,cy=(c/board.cols)|0;
      for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++){
        if(Math.abs(dx)+Math.abs(dy)>r)continue;
        var nx=cx+dx,ny=cy+dy;
        if(nx>=0&&ny>=0&&nx<board.cols&&ny<board.rows)lit[ny*board.cols+nx]=true;
      }
    }
    board.endpoints.forEach(function(ep){light(ep[0],1);light(ep[1],1);});
    Object.keys(board.lockedCells).forEach(function(c){light(+c,1);});
    paths.forEach(function(p){p.forEach(function(c){light(c,1);});});
    if(dragHead>=0)light(dragHead,2);
    var cells=$("aq-board").children;
    for(var ci2=0;ci2<board.cols*board.rows;ci2++)
      if(cells[ci2+1])cells[ci2+1].classList.toggle("gl-fog",!lit[ci2]);
  }
  var lines=$("aq-board").querySelectorAll(".gl-line");
  paths.forEach(function(p,ci){
    var pts=p.map(function(c){return ((c%board.cols)+0.5)+","+(((c/board.cols)|0)+0.5);}).join(" ");
    lines[ci].setAttribute("points",pts);
    lines[ci].classList.toggle("done",pathComplete(ci));
  });
  var pct=Math.round(filledCount()/(board.cols*board.rows)*100);
  $("aq-flow").innerHTML='<img class="aq-ic aq-ic-sm" src="'+asset("icon-gem.webp")+'" alt=""> '+pct+"%";
  $("aq-moves").textContent=t("moves")+" "+moves;
  $("aq-hints").textContent="("+store.hints+")";refreshWallet();
  $("aq-sound").innerHTML=icon(store.muted?"sound-off":"sound-on");
  return pct;
}
function snapshot(){return JSON.stringify(paths);}
function beginDrag(cell){
  if(paused||won||!started||celebrating)return;
  var ci=ownerOf(cell);if(ci<0)return;
  if(board.lockedCells[cell]&&board.gemAt[cell]<0)return;
  if(board.mode==="waypoint"&&board.waypoint&&cell===board.waypoint.cell){sfx("locked");return;}
  if(board.mode==="order"&&board.order){
    var nextCi=-1;
    for(var oi=0;oi<board.order.length;oi++)
      if(!pathComplete(board.order[oi])){nextCi=board.order[oi];break;}
    if(ci!==nextCi){sfx("locked");return;}
  }
  undoStack.push({paths:snapshot(),moves:moves});
  if(board.gemAt[cell]===ci){
    /* start fresh from this gem, keep locked run of same colour */
    var locked=paths[ci].filter(function(c){return board.lockedCells[c];});
    /* Start gem stays path[0] whichever end the player drags from, so
       pathComplete works in both directions; locked cells ride along
       and dragHead (not the array end) tracks the drawing position. */
    paths[ci]=[cell].concat(locked.filter(function(c){return c!==cell;}));
  }else{
    var idx=paths[ci].indexOf(cell);
    paths[ci]=paths[ci].slice(0,idx+1);
  }
  activeColor=ci;dragging=true;dragHead=cell;moves++;sfx("draw");render();
}
function extendDrag(cell){
  if(!dragging||activeColor<0||paused||won)return;
  var p=paths[activeColor],head=dragHead>=0?dragHead:p[p.length-1];
  if(cell===head)return;
  var hx=head%board.cols,hy=(head/board.cols)|0,cx=cell%board.cols,cy=(cell/board.cols)|0;
  if(Math.abs(hx-cx)+Math.abs(hy-cy)!==1)return;
  if(wallBetween(board,head,cell)){sfx("locked");return;}
  if(board.mode==="gates"){
    var gk=Math.min(head,cell)+"-"+Math.max(head,cell);
    if(board.gates[gk]!==undefined&&board.gates[gk]!==head){sfx("locked");return;}
  }
  if(pathComplete(activeColor))return;
  var ownIdx=p.indexOf(cell);
  if(ownIdx>=0){
    /* Locked cells sit in the path from the start: stepping onto one
       moves the drag head through it, it must not truncate the path
       (truncation made locked levels unwinnable in one stroke). */
    if(board.lockedCells[cell]){dragHead=cell;render();return;}
    paths[activeColor]=p.slice(0,ownIdx+1);dragHead=cell;render();return;}
  var gem=board.gemAt[cell];
  if(gem>=0&&gem!==activeColor)return;
  if(board.lockedCells[cell]&&board.solOwner[cell]!==activeColor)return;
  var other=ownerOf(cell);
  if(other>=0&&other!==activeColor){
    var oi=paths[other].indexOf(cell);
    if(oi>=0)paths[other]=paths[other].slice(0,oi);
  }
  p.push(cell);dragHead=cell;sfx(gem===activeColor?"connect":"draw");render();
  if(isSolved()){dragging=false;win();}
}
function endDrag(){
  if(dragging&&activeColor>=0&&board&&board.mode==="onestroke"&&!won&&
     !pathComplete(activeColor)){
    var ci=activeColor;
    paths[ci]=board.solution[ci].filter(function(c){return board.lockedCells[c];});
    sfx("locked");render();
  }
  dragging=false;activeColor=-1;dragHead=-1;
}
function cellFromEvent(e){
  var b=$("aq-board"),r=b.getBoundingClientRect();
  var x=Math.floor((e.clientX-r.left)/r.width*board.cols);
  var y=Math.floor((e.clientY-r.top)/r.height*board.rows);
  if(x<0||y<0||x>=board.cols||y>=board.rows)return -1;
  return y*board.cols+x;
}

function win(){
  won=true;sfx("win");
  var parEff=board.par+(board.level<=10?parBonus:0);
  var stars=moves<=parEff?3:(moves<=parEff+Math.ceil(parEff/2)?2:1);
  if(hintUsed)stars=Math.min(stars,2);
  var firstWin=!store.stars[board.level];
  store.stars[board.level]=Math.max(store.stars[board.level]||0,stars);
  store.wins++;if(stars===3)store.perfect++;
  var winReward={coins:10+stars*5+(firstWin?10:0)};
  if(board.level%30===0&&firstWin)winReward.gems=3;
  var challengeReward=null;
  if(challenge&&store.dailyDone!==todayKey()&&moves<=board.par){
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
function showOverlay(html){$("aq-card").innerHTML=html;var ov=$("aq-overlay");var w=WORLDS[board?board.world:0];ov.style.setProperty("--world-bg","url('"+asset(w.bg)+"')");ov.style.setProperty("--world-hue",(w.hue||0)+"deg");ov.style.setProperty("--world-sat",w.sat||1);ov.hidden=false;}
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
$("aq-undo").onclick=function(){if(paused||won||!undoStack.length)return;var u=undoStack.pop();paths=JSON.parse(u.paths);moves=u.moves;render();};
$("aq-restart").onclick=function(){if(started)loadLevel(board.level);};
$("aq-hint").onclick=function(){
  if(paused||won||board.level>10)return; /* hints: first 10 levels only (Rachid 2026-12-18) */if(store.hints<=0){showWallet(t("notEnough"));return;}
  var ci=-1;if(board.mode==="order"&&board.order){for(var i=0;i<board.order.length;i++)if(!pathComplete(board.order[i])){ci=board.order[i];break;}}else for(var i=0;i<board.colors;i++)if(!pathComplete(i)){ci=i;break;}
  if(ci<0)return;
  undoStack.push({paths:snapshot(),moves:moves});
  var sol=board.solution[ci];
  paths.forEach(function(p,oi){if(oi!==ci)paths[oi]=p.filter(function(c){return sol.indexOf(c)<0||board.gemAt[c]===oi;});});
  paths[ci]=sol.slice();
  store.hints--;save();hintUsed=true;sfx("flow");render();
  var cells=$("aq-board").children;
  sol.forEach(function(c){if(cells[c+1])cells[c+1].classList.add("hinted");});
  setTimeout(function(){sol.forEach(function(c){if(cells[c+1])cells[c+1].classList.remove("hinted");});},1800);
  if(isSolved())win();
};
var boardEl=$("aq-board");
boardEl.addEventListener("pointerdown",function(e){e.preventDefault();var c=cellFromEvent(e);if(c>=0)beginDrag(c);});
boardEl.addEventListener("pointermove",function(e){if(!dragging)return;e.preventDefault();var c=cellFromEvent(e);if(c>=0)extendDrag(c);});
window.addEventListener("pointerup",endDrag);
boardEl.addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
