/* NovaBlocks — 10x10 block placement engine.
   Instantly obvious: drag a piece from the tray onto the board;
   a full row or column clears. Reach the line target (and any
   collect target) before your pieces run out — and never let the
   board fill so no tray piece fits. Deterministic seeded levels;
   the pure placement logic below is shared by the browser board
   and src/verify_levels.js, which replays a beam-search solver
   through the exact rules for all 1000 levels. Hints/undo/help
   only in the first 10 levels (Rachid 2026-12-18); after that,
   tight piece budgets, bigger twisted pieces and locked blocks
   that need two clears make the player stop and think.
   Innovation every 30 levels (12 specials). ULTIMATE EXCLUSIVES
   (501-1000): exactly 250 core + 250 exclusive chunks of 5-10,
   8 modes with real rule changes, named+explained in 5 languages.
   Worlds 18-34 reuse the 17 artworks/music under distinct hues
   (honest reuse). Clean play screen: board is the hero.
   Cell encoding (number, bit flags): colour 1-6, lock hp <<3,
   frozen 32, star 64, golden 128, bomb 256, fog 512. */
(function () {
"use strict";
var WORLDS=[
 ["Emerald Crystal Meadow","مرج البلور الزمردي","Prairie cristal émeraude","Pradera cristal esmeralda","Prado cristal esmeralda"],
 ["Sapphire Lagoon","بحيرة الياقوت","Lagune saphir","Laguna zafiro","Lagoa safira"],
 ["Ruby Canyon","وادي الياقوت الأحمر","Canyon rubis","Cañón rubí","Canhão rubi"],
 ["Amber Desert Temple","معبد الكهرمان الصحراوي","Temple d'ambre du désert","Templo ámbar del desierto","Templo âmbar do deserto"],
 ["Amethyst Cave","كهف الجمشت","Grotte d'améthyste","Cueva de amatista","Gruta de ametista"],
 ["Turquoise Ice Palace","قصر الجليد الفيروزي","Palais de glace turquoise","Palacio de hielo turquesa","Palácio de gelo turquesa"],
 ["Rose Quartz Garden","حديقة الكوارتز الوردي","Jardin quartz rose","Jardín cuarzo rosa","Jardim quartzo rosa"],
 ["Golden Savanna","السافانا الذهبية","Savane dorée","Sabana dorada","Savana dourada"],
 ["Obsidian Aurora Fortress","حصن الشفق السجي","Forteresse aurore obsidienne","Fortaleza aurora obsidiana","Fortaleza aurora obsidiana"],
 ["Coral Crystal City","مدينة المرجان البلورية","Cité cristal corail","Ciudad cristal coral","Cidade cristal coral"],
 ["Jade Bamboo Forest","غابة الخيزران اليشمية","Forêt bambou jade","Bosque bambú jade","Floresta bambu jade"],
 ["Pearl Cloud Palace","قصر اللؤلؤ السحابي","Palais perle des nuages","Palacio perla de nubes","Palácio pérola das nuvens"],
 ["Crimson Volcano Field","حقل البركان القرمزي","Champ volcan cramoisi","Campo volcán carmesí","Campo vulcão carmesim"],
 ["Indigo Star Observatory","مرصد النجوم النيلي","Observatoire indigo","Observatorio índigo","Observatório índigo"],
 ["Mint Candy Valley","وادي الحلوى النعناعية","Vallée bonbon menthe","Valle caramelo menta","Vale rebuçado menta"],
 ["Bronze Clockwork Citadel","قلعة البرونز الميكانيكية","Citadelle bronze","Ciudadela bronce","Cidadela bronze"],
 ["Silver Moonlit Lake","بحيرة القمر الفضية","Lac argenté au clair de lune","Lago plateado a la luz de la luna","Lago prateado ao luar"],
 ["Emerald Dune Kingdom","مملكة الكثبان الزمردية","Royaume dunes émeraude","Reino dunas esmeralda","Reino dunas esmeralda"],
 ["Sapphire Reef Towers","أبراج الشعاب الياقوتية","Tours récif saphir","Torres arrecife zafiro","Torres recife safira"],
 ["Ruby Ember Highlands","مرتفعات الجمر الياقوتي","Hauts braises rubis","Altiplanos brasas rubí","Altiplanos brasas rubi"],
 ["Amber Mirage Oasis","واحة سراب الكهرمان","Oasis mirage ambre","Oasis espejismo ámbar","Oásis miragem âmbar"],
 ["Violet Amethyst Harbor","ميناء الجمشت البنفسجي","Port améthyste violet","Puerto amatista violeta","Porto ametista violeta"],
 ["Glacier Crown Summit","قمة تاج الجليد","Sommet couronne glacier","Cima corona glaciar","Cume coroa glaciar"],
 ["Rose Crystal Terraces","مدرجات البلور الوردي","Terrasses cristal rose","Terrazas cristal rosa","Terraços cristal rosa"],
 ["Solar Savanna Throne","عرش السافانا الشمسي","Trône savane solaire","Trono sabana solar","Trono savana solar"],
 ["Midnight Obsidian Temple","معبد السج الليلي","Temple obsidienne minuit","Templo obsidiana medianoche","Templo obsidiana meia-noite"],
 ["Coral Abyss Vault","قبو الهاوية المرجاني","Voûte abysse corail","Bóveda abismo coral","Abóbada abismo coral"],
 ["Jade Canopy Kingdom","مملكة المظلة اليشمية","Royaume canopée jade","Reino dosel jade","Reino copa jade"],
 ["Ivory Pearl Highlands","مرتفعات اللؤلؤ العاجي","Hauts perle ivoire","Altiplanos perla marfil","Altiplanos pérola marfim"],
 ["Magma Crystal Depths","أعماق بلور الصهارة","Profondeurs cristal magma","Profundidades cristal magma","Profundidades cristal magma"],
 ["Starlight Indigo Vault","قبو النجوم النيلي","Voûte indigo étoilée","Bóveda índigo estrellada","Abóbada índigo estrelada"],
 ["Mint Aurora Gardens","حدائق الشفق النعناعي","Jardins aurore menthe","Jardines aurora menta","Jardins aurora menta"],
 ["Bronze Gear Empire","إمبراطورية التروس البرونزية","Empire engrenages bronze","Imperio engranajes bronce","Império engrenagens bronze"],
 ["Grand NovaBlocks Hall","قاعة NovaBlocks الكبرى","Grande salle NovaBlocks","Gran sala NovaBlocks","Grande sala NovaBlocks"]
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
var SPECIALS=["combo","stars","golden","bomb","locked","frozen",
  "chain","swap","rotate","mega","gravity","fog"];
function specialsForLevel(level){
  if(level<=30)return [];
  var block=Math.floor((level-1)/30);
  if(block<=12)return [SPECIALS[block-1]];
  var a=SPECIALS[(block-13)%12],b=SPECIALS[(block-7)%12];
  return a===b?[a]:[a,b];
}
/* ---- pieces: polyominoes, small -> twisted ---- */
function P(cells){var w=0,h=0;cells.forEach(function(c){w=Math.max(w,c[0]+1);h=Math.max(h,c[1]+1);});
  return {cells:cells,w:w,h:h};}
var SHAPES={
 small:[P([[0,0]]),P([[0,0],[1,0]]),P([[0,0],[0,1]]),
   P([[0,0],[1,0],[2,0]]),P([[0,0],[0,1],[0,2]]),
   P([[0,0],[1,0],[0,1]]),P([[0,0],[1,0],[1,1]]),
   P([[0,0],[1,0],[0,1],[1,1]])],
 medium:[P([[0,0],[1,0],[2,0],[3,0]]),P([[0,0],[0,1],[0,2],[0,3]]),
   P([[0,0],[1,0],[2,0],[1,1]]),P([[0,1],[1,0],[1,1],[1,2]]),
   P([[0,0],[1,0],[0,1],[0,2]]),P([[0,0],[1,0],[1,1],[1,2]]),
   P([[1,0],[2,0],[0,1],[1,1]]),P([[0,0],[1,0],[1,1],[2,1]]),
   P([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]]),
   P([[0,0],[1,0],[0,1],[1,1],[0,2],[1,2]]),
   P([[0,0],[1,0],[2,0],[0,1],[2,1]])],
 large:[P([[0,0],[1,0],[2,0],[3,0],[4,0]]),P([[0,0],[0,1],[0,2],[0,3],[0,4]]),
   P([[0,0],[1,0],[0,1],[1,1],[0,2]]),           /* P pentomino */
   P([[0,0],[2,0],[0,1],[1,1],[2,1]]),           /* U */
   P([[0,0],[0,1],[0,2],[1,2],[2,2]]),           /* V */
   P([[0,0],[0,1],[1,1],[1,2],[2,2]]),           /* W */
   P([[1,0],[0,1],[1,1],[2,1],[1,2]]),           /* X plus */
   P([[1,0],[0,1],[1,1],[1,2],[1,3]]),           /* Y */
   P([[0,0],[1,0],[1,1],[1,2],[2,2]]),           /* Z */
   P([[0,0],[1,0],[2,0],[1,1],[1,2]]),           /* T5 */
   P([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2]]), /* 3x3 minus */
   P([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]), /* 3x3 */
   P([[0,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]])] /* U big */
};
function rotateShape(shape){
  var cells=shape.cells.map(function(c){return [shape.h-1-c[1],c[0]];});
  return P(cells);
}
function cellColor(v){return v&7;}
function cellLock(v){return (v>>3)&3;}
function cellFrozen(v){return (v>>5)&1;}
function cellStar(v){return (v>>6)&1;}
function cellGolden(v){return (v>>7)&1;}
function cellBomb(v){return (v>>8)&1;}
function cellFog(v){return (v>>9)&1;}
function cloneState(st){
  return {grid:st.grid.slice(),tray:st.tray.slice(),next:st.next,
    movesUsed:st.movesUsed,lines:st.lines,score:st.score,
    collected:st.collected,combo:st.combo,streak:st.streak,
    rngState:st.rngState,swaps:st.swaps,rotates:st.rotates,
    trayShapes:st.trayShapes?st.trayShapes.slice():null};
}
function nextRand(st){
  var a=st.rngState|0;a=a+0x6D2B79F5|0;
  var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;
  st.rngState=a;return ((t^t>>>14)>>>0)/4294967296;
}
function pieceShape(board,st,slot){
  if(st.trayShapes&&st.trayShapes[slot])return st.trayShapes[slot];
  var p=board.pieces[st.tray[slot]];return p?p.shape:null;
}
function canPlace(grid,shape,x,y){
  for(var i=0;i<shape.cells.length;i++){
    var cx=x+shape.cells[i][0],cy=y+shape.cells[i][1];
    if(cx<0||cy<0||cx>=10||cy>=10||grid[cy*10+cx])return false;
  }
  return true;
}
function anyPlacement(grid,shape){
  for(var y=0;y<=10-shape.h;y++)for(var x=0;x<=10-shape.w;x++)
    if(canPlace(grid,shape,x,y))return true;
  return false;
}
function trayFits(board,st){
  for(var s=0;s<3;s++){
    if(st.tray[s]===null||st.tray[s]===undefined)continue;
    var sh=pieceShape(board,st,s);
    if(sh&&anyPlacement(st.grid,sh))return true;
  }
  return false;
}
function isWon(st,board){
  return st.lines>=board.targetLines&&st.collected>=board.targetCollect;
}
/* Place tray piece `slot` at (x,y). Mutates st. Returns event or null. */
function applyPlace(st,board,slot,x,y){
  if(st.tray[slot]===null||st.tray[slot]===undefined)return null;
  var piece=board.pieces[st.tray[slot]];
  var shape=pieceShape(board,st,slot);
  if(!shape||!canPlace(st.grid,shape,x,y))return null;
  var i,cx,cy;
  for(i=0;i<shape.cells.length;i++){
    cx=x+shape.cells[i][0];cy=y+shape.cells[i][1];
    st.grid[cy*10+cx]=piece.c;
  }
  st.tray[slot]=null;
  if(st.trayShapes)st.trayShapes[slot]=null;
  st.movesUsed++;
  var ev={lines:0,cleared:0,collected:0,points:shape.cells.length*10,
    locksHit:0,thawed:0,bombs:0,refilled:false,storm:0,rotated:false};
  /* full rows / columns */
  var fullRows=[],fullCols=[],r,c,f;
  for(r=0;r<10;r++){f=true;for(c=0;c<10;c++)if(!st.grid[r*10+c]){f=false;break;}
    if(f)fullRows.push(r);}
  for(c=0;c<10;c++){f=true;for(r=0;r<10;r++)if(!st.grid[r*10+c]){f=false;break;}
    if(f)fullCols.push(c);}
  ev.lines=fullRows.length+fullCols.length;
  if(ev.lines){
    var inLine={};
    fullRows.forEach(function(rr){for(var cc=0;cc<10;cc++)inLine[rr*10+cc]=1;});
    fullCols.forEach(function(cc){for(var rr=0;rr<10;rr++)inLine[rr*10+cc]=1;});
    var queue=Object.keys(inLine).map(Number),seen={};
    while(queue.length){
      var idx=queue.pop();
      if(seen[idx])continue;seen[idx]=1;
      var v=st.grid[idx];if(!v)continue;
      if(cellLock(v)>0){
        st.grid[idx]=v-8;ev.locksHit++;
        if(cellLock(st.grid[idx])===0&&board.collectKind==="lock"){
          st.collected++;ev.collected++;}
        continue;
      }
      if(cellFrozen(v)){st.grid[idx]=v-32;ev.thawed++;continue;}
      st.grid[idx]=0;ev.cleared++;
      if(cellStar(v)){ev.points+=150;
        if(board.collectKind==="star"){st.collected++;ev.collected++;}}
      if(cellGolden(v)){ev.points+=300;
        if(board.collectKind==="golden"){st.collected++;ev.collected++;}}
      if(cellBomb(v)){
        ev.bombs++;ev.points+=200;
        var bx=idx%10,by=Math.floor(idx/10);
        for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){
          var nx=bx+dx,ny=by+dy;
          if(nx>=0&&ny>=0&&nx<10&&ny<10&&st.grid[ny*10+nx])
            queue.push(ny*10+nx);
        }
      }
    }
    st.lines+=ev.lines;
    st.streak++;
    var mult=1;
    if(board.specials.indexOf("combo")>=0&&ev.lines>=2)mult=2;
    if(board.specials.indexOf("chain")>=0&&st.streak>=2)
      mult=Math.max(mult,Math.min(4,st.streak));
    ev.points+=ev.lines*ev.lines*100*mult+ev.cleared*10;
    if(board.specials.indexOf("gravity")>=0){
      for(c=0;c<10;c++){
        var stack=[];
        for(r=9;r>=0;r--)if(st.grid[r*10+c])stack.push(st.grid[r*10+c]);
        for(r=9;r>=0;r--)st.grid[r*10+c]=stack[9-r]||0;
      }
      ev.gravity=true;
    }
  }else{
    st.streak=0;
  }
  st.score+=ev.points;
  /* refill tray when empty */
  if(st.tray.every(function(t){return t===null;})){
    if(st.next<board.pieces.length){
      for(i=0;i<3;i++)
        st.tray[i]=st.next+i<board.pieces.length?st.next+i:null;
      st.next+=3;ev.refilled=true;
      if(board.mode==="storm"){
        var empties=[];
        for(i=0;i<100;i++)if(!st.grid[i])empties.push(i);
        if(empties.length){
          var pick=empties[Math.floor(nextRand(st)*empties.length)];
          st.grid[pick]=1+Math.floor(nextRand(st)*6);ev.storm=1;
        }
      }
      if(board.mode==="rotate"){
        var ng=new Array(100);
        for(r=0;r<10;r++)for(c=0;c<10;c++)ng[c*10+(9-r)]=st.grid[r*10+c];
        st.grid=ng;ev.rotated=true;
      }
    }
  }
  return ev;
}
function evaluate(st,board){
  var occ=0,potential=0,r,c,f;
  for(var i=0;i<100;i++)if(st.grid[i])occ++;
  for(r=0;r<10;r++){f=0;for(c=0;c<10;c++)if(st.grid[r*10+c])f++;
    potential+=f>=7?(f-6)*(f-6)*9:f*0.4;}
  for(c=0;c<10;c++){f=0;for(r=0;r<10;r++)if(st.grid[r*10+c])f++;
    potential+=f>=7?(f-6)*(f-6)*9:f*0.4;}
  var holes=0;
  for(r=0;r<10;r++)for(c=0;c<10;c++){
    if(st.grid[r*10+c])continue;
    var n=0;
    if(r>0&&st.grid[(r-1)*10+c])n++;
    if(r<9&&st.grid[(r+1)*10+c])n++;
    if(c>0&&st.grid[r*10+c-1])n++;
    if(c<9&&st.grid[r*10+c+1])n++;
    if(n>=3)holes++;
  }
  var fit=0;
  for(var s=0;s<3;s++){
    if(st.tray[s]===null||st.tray[s]===undefined)continue;
    var sh=pieceShape(board,st,s);
    if(sh&&anyPlacement(st.grid,sh))fit+=14;else fit-=260;
  }
  return st.lines*1300+st.collected*1700+st.score*0.04-occ*4.6+
    potential-holes*11+fit;
}
/* Beam solver: proves winnability, sets par. Deterministic. */
function solve(board,maxPieces,width){
  width=width||9;
  var start={grid:board.grid.slice(),tray:[0,1,2],next:3,movesUsed:0,
    lines:0,score:0,collected:0,combo:0,streak:0,
    rngState:board.rngState,swaps:0,rotates:0,trayShapes:null};
  var beam=[{st:start,path:[]}];
  var best=beam[0];
  for(var step=0;step<maxPieces;step++){
    var cand=[];
    for(var b=0;b<beam.length;b++){
      var node=beam[b];
      for(var slot=0;slot<3;slot++){
        if(node.st.tray[slot]===null)continue;
        var shape=pieceShape(board,node.st,slot);
        if(!shape)continue;
        var opts=[];
        for(var y=0;y<=10-shape.h;y++)for(var x=0;x<=10-shape.w;x++){
          if(!canPlace(node.st.grid,shape,x,y))continue;
          var ns=cloneState(node.st);
          var ev=applyPlace(ns,board,slot,x,y);
          if(!ev)continue;
          opts.push({st:ns,path:node.path.concat([[slot,x,y]]),
            score:evaluate(ns,board),lines:ev.lines});
        }
        opts.sort(function(a,b2){return b2.score-a.score;});
        var keep=opts.slice(0,9);
        opts.forEach(function(o){
          if(o.lines>0&&keep.indexOf(o)<0&&keep.length<13)keep.push(o);});
        cand=cand.concat(keep);
      }
    }
    if(!cand.length)break;
    cand.sort(function(a,b2){return b2.score-a.score;});
    /* diversity: cap identical (lines,occ) buckets */
    var nextBeam=[],buckets={};
    for(var i=0;i<cand.length&&nextBeam.length<width;i++){
      var occ=0;for(var j=0;j<100;j++)if(cand[i].st.grid[j])occ++;
      var key=cand[i].st.lines+"_"+occ+"_"+cand[i].st.collected;
      buckets[key]=(buckets[key]||0)+1;
      if(buckets[key]>3)continue;
      nextBeam.push(cand[i]);
    }
    beam=nextBeam;
    if(beam[0]&&evaluate(beam[0].st,board)>evaluate(best.st,board))
      best=beam[0];
    /* prefer the beam head that maximises lines+collected */
    beam.forEach(function(n){
      if(n.st.lines*2+n.st.collected>best.st.lines*2+best.st.collected)
        best=n;});
  }
  return best;
}
function densityFor(level){
  if(level<=10)return 0.30;
  if(level<=30)return 0.36;
  if(level<=60)return 0.42;
  if(level<=120)return 0.47;
  if(level<=250)return 0.50;
  if(level<=500)return 0.52;
  return 0.53;
}
function maxPiecesFor(level,mode){
  if(level===1)return 6;
  if(level===2)return 7;
  if(level<=10)return 10;
  if(level<=30)return 13;
  if(level<=120)return 16;
  if(level<=500)return 19;
  return mode==="budget"?15:21;
}
function pickShape(rand,level,specials){
  var mega=specials.indexOf("mega")>=0;
  var r=rand();
  var largeP=level<=10?0.02:level<=30?0.10:level<=60?0.18:
    level<=120?0.24:level<=250?0.30:level<=500?0.36:0.40;
  if(mega)largeP+=0.14;
  var medP=level<=10?0.30:0.42;
  var pool=r<largeP?SHAPES.large:(r<largeP+medP?SHAPES.medium:SHAPES.small);
  var shape=pool[Math.floor(rand()*pool.length)];
  /* random orientation for asymmetric pieces */
  var turns=Math.floor(rand()*4);
  for(var i=0;i<turns;i++)shape=rotateShape(shape);
  return shape;
}
function buildAttempt(level,attempt){
  var mode=modeForLevel(level);
  var specials=specialsForLevel(level);
  var rand=rng(0x9E3779B9^Math.imul(level,2654435761)^Math.imul(attempt+1,40503));
  var grid=new Array(100).fill(0);
  if(level===1||level===2){
    /* hand-built readable teaching boards */
    var rows=level===1?[[9,4],[8,2],[7,6]]:[[9,3],[8,6],[7,1]];
    rows.forEach(function(spec){
      for(var c=0;c<10;c++)
        if(c!==spec[1]&&c!==spec[1]+1)
          grid[spec[0]*10+c]=1+Math.floor(rand()*6);
    });
    if(level===2){ /* a column almost full too */
      for(var r=0;r<6;r++)if(!grid[r*10+0])grid[r*10+0]=1+Math.floor(rand()*6);
    }
  }else{
    var target=Math.round(densityFor(level)*100)+
      (mode==="deepfreeze"?2:0)-
      (specials.indexOf("mega")>=0?5:0)-
      (mode==="vault"?3:0);
    var filled=0,guard=0;
    while(filled<target&&guard++<4000){
      /* grow clusters so lines are completable */
      var x=Math.floor(rand()*10),y=Math.floor(rand()*10);
      var len=2+Math.floor(rand()*6),horiz=rand()<0.5;
      for(var i=0;i<len;i++){
        var cx=horiz?Math.min(9,x+i):x,cy=horiz?y:Math.min(9,y+i);
        if(!grid[cy*10+cx]){grid[cy*10+cx]=1+Math.floor(rand()*6);filled++;}
      }
    }
    /* never start with a full row/column */
    var r2,c2,f2;
    for(r2=0;r2<10;r2++){f2=true;for(c2=0;c2<10;c2++)if(!grid[r2*10+c2])f2=false;
      if(f2)grid[r2*10+Math.floor(rand()*10)]=0;}
    for(c2=0;c2<10;c2++){f2=true;for(r2=0;r2<10;r2++)if(!grid[r2*10+c2])f2=false;
      if(f2)grid[Math.floor(rand()*10)*10+c2]=0;}
    /* flags */
    var occupied=[];
    for(var j=0;j<100;j++)if(grid[j])occupied.push(j);
    function flag(count,add){
      var pool=occupied.slice();
      for(var k=0;k<count&&pool.length;k++){
        var idx=pool.splice(Math.floor(rand()*pool.length),1)[0];
        if(!cellLock(grid[idx])&&!cellFrozen(grid[idx])&&
           !cellStar(grid[idx])&&!cellGolden(grid[idx])&&!cellBomb(grid[idx]))
          grid[idx]+=add;
      }
    }
    var lockN=0,frozenN=0;
    if(level>=41)lockN=Math.round(2+level/90);
    if(specials.indexOf("locked")>=0)lockN+=4;
    if(mode==="vault")lockN+=6;
    if(level>=121)frozenN=Math.round(2+level/130);
    if(specials.indexOf("frozen")>=0)frozenN+=4;
    if(mode==="deepfreeze")frozenN+=9;
    /* locked blocks need TWO clears: hp=2 (+20) */
    flag(lockN,16); /* hp=2 */
    flag(frozenN,32);
    if(specials.indexOf("stars")>=0||mode==="harvest")flag(mode==="harvest"?5:4,64);
    if(specials.indexOf("golden")>=0||mode==="harvest")flag(mode==="harvest"?5:4,128);
    if(specials.indexOf("bomb")>=0)flag(3,256);
    if(specials.indexOf("fog")>=0||mode==="fog")flag(14,512);
  }
  var pieces=[];
  if(level===1){
    pieces=[{shape:P([[0,0],[1,0]]),c:1},{shape:P([[0,0],[1,0]]),c:3},
      {shape:P([[0,0],[1,0]]),c:5},{shape:P([[0,0]]),c:2},
      {shape:P([[0,0],[1,0],[0,1]]),c:4},{shape:P([[0,0],[1,0]]),c:6},
      {shape:P([[0,0],[1,0],[2,0]]),c:2},{shape:P([[0,0],[0,1]]),c:1},
      {shape:P([[0,0],[1,0],[0,1],[1,1]]),c:3}];
  }else if(level===2){
    pieces=[{shape:P([[0,0],[1,0]]),c:2},{shape:P([[0,0],[1,0]]),c:4},
      {shape:P([[0,0],[1,0]]),c:6},{shape:P([[0,0],[0,1],[0,2]]),c:1},
      {shape:P([[0,0],[1,0],[2,0]]),c:3},{shape:P([[0,0],[1,0],[0,1]]),c:5},
      {shape:P([[0,0],[1,0]]),c:1},{shape:P([[0,0]]),c:4},
      {shape:P([[0,0],[1,0],[0,1],[1,1]]),c:2}];
  }else{
    for(var p=0;p<39;p++)
      pieces.push({shape:pickShape(rand,level,specials),
        c:1+Math.floor(rand()*6)});
  }
  var collectKind=null;
  if(mode==="vault")collectKind="lock";
  else if(mode==="harvest")collectKind="golden";
  else if(specials.indexOf("stars")>=0)collectKind="star";
  else if(specials.indexOf("golden")>=0)collectKind="golden";
  else if(specials.indexOf("locked")>=0&&level>=181)collectKind="lock";
  var board={level:level,world:Math.floor((level-1)/30),mode:mode,
    specials:specials,grid:grid,pieces:pieces,collectKind:collectKind,
    targetLines:1,targetCollect:0,moves:maxPiecesFor(level,mode),
    par:maxPiecesFor(level,mode),parTime:90+level,
    rngState:(0x51AB^Math.imul(level,97))|0,
    goldenTotal:grid.filter(function(v){return v&&cellGolden(v);}).length,
    starTotal:grid.filter(function(v){return v&&cellStar(v);}).length,
    lockTotal:grid.filter(function(v){return v&&cellLock(v);}).length};
  return board;
}
function generate(level){
  var best=null,bestSol=null;
  var attempts=level<=2?1:8;
  for(var a=0;a<attempts;a++){
    var board=buildAttempt(level,a);
    var sol=solve(board,maxPiecesFor(level,board.mode));
    var quality=sol.st.lines*2+sol.st.collected*(board.collectKind?4:1)+sol.path.length*0.35;
    if(!best||quality>bestSol.st.lines*2+bestSol.st.collected*(best.collectKind?4:1)+bestSol.path.length*0.35){
      best=board;bestSol=sol;
    }
    var minLines=level<=10?3:level<=30?4:level<=120?5:6;
    if(sol.st.lines>=minLines&&sol.path.length>=Math.min(maxPiecesFor(level,board.mode),level<=10?7:12)&&
       (!board.collectKind||sol.st.collected>=2))break;
  }
  var board2=best,sol2=bestSol;
  /* tuned by qa/audit_difficulty.js: at 92-98% of beam-solver
     lines a casual 1-step player won 0-6% after level 30 (too
     hard to be fun); these fractions keep near-misses the norm */
  var frac=level<=2?0.99:level<=10?0.68:level<=30?0.78:
    level<=120?0.82:level<=500?0.85:0.87;
  if(board2.mode==="budget")frac=0.92;
  if(board2.mode==="temple")frac=Math.max(frac,0.90);
  board2.targetLines=Math.max(1,Math.floor(sol2.st.lines*frac));
  if(level<=2)board2.targetLines=3;
  if(board2.collectKind){
    board2.targetCollect=Math.max(1,Math.floor(sol2.st.collected*(board2.collectKind==="lock"?0.65:0.75)));
    if(sol2.st.collected===0){board2.collectKind=null;board2.targetCollect=0;}
  }
  /* par = first solver step reaching both targets */
  var st={grid:board2.grid.slice(),tray:[0,1,2],next:3,movesUsed:0,
    lines:0,score:0,collected:0,combo:0,streak:0,
    rngState:board2.rngState,swaps:0,rotates:0,trayShapes:null};
  var par=sol2.path.length;
  for(var i=0;i<sol2.path.length;i++){
    applyPlace(st,board2,sol2.path[i][0],sol2.path[i][1],sol2.path[i][2]);
    if(isWon(st,board2)){par=i+1;break;}
  }
  board2.par=par;
  var slack=level<=10?3:board2.mode==="budget"?2:3;
  board2.moves=Math.min(board2.pieces.length,par+slack);
  board2.solverLines=sol2.st.lines;
  board2.solverCollected=sol2.st.collected;
  board2.solution=sol2.path;
  return board2;
}
function solveCheck(board){
  var st={grid:board.grid.slice(),tray:[0,1,2],next:3,movesUsed:0,
    lines:0,score:0,collected:0,combo:0,streak:0,
    rngState:board.rngState,swaps:0,rotates:0,trayShapes:null};
  var sol=solve(board,board.moves);
  var st2={grid:board.grid.slice(),tray:[0,1,2],next:3,movesUsed:0,
    lines:0,score:0,collected:0,combo:0,streak:0,
    rngState:board.rngState,swaps:0,rotates:0,trayShapes:null};
  for(var i=0;i<sol.path.length;i++){
    if(!applyPlace(st2,board,sol.path[i][0],sol.path[i][1],sol.path[i][2]))
      return null;
    if(isWon(st2,board))break;
  }
  return isWon(st2,board)?{movesUsed:st2.movesUsed,path:sol.path,state:st2}:null;
}
var MODE_I18N={
 core:{en:["Classic Blocks","Drag a piece onto the board. A full row or column clears! Reach the line target before your pieces run out."],
  ar:["البلوكات الكلاسيكية","اسحب قطعة إلى اللوحة. السطر أو العمود الكامل يختفي! صل إلى هدف الخطوط قبل انتهاء قطعك."],
  fr:["Blocs classiques","Glisse une pièce sur le plateau. Une ligne ou colonne pleine disparaît ! Atteins la cible avant la fin des pièces."],
  es:["Bloques clásicos","Arrastra una pieza al tablero. ¡Una fila o columna completa se limpia! Alcanza el objetivo antes de quedarte sin piezas."],
  pt:["Blocos clássicos","Arrasta uma peça para o tabuleiro. Uma linha ou coluna completa limpa! Alcança o alvo antes de acabarem as peças."]},
 vault:{en:["Locked Vault","Exclusive: many blocks are chained and need TWO line clears to break. Break the required locks and reach the line target!"],
  ar:["القبو المقفل","حصري: بلوكات كثيرة مسلّلة وتحتاج مسحين للخط لكسرها. اكسر الأقفال المطلوبة وصل إلى هدف الخطوط!"],
  fr:["Voûte verrouillée","Exclusif : beaucoup de blocs sont enchaînés et demandent DEUX lignes pour casser. Casse les serrures requises et atteins la cible !"],
  es:["Bóveda cerrada","Exclusivo: muchos bloques están encadenados y necesitan DOS limpiezas para romperse. ¡Rompe los candados y alcanza el objetivo!"],
  pt:["Abóbada trancada","Exclusivo: muitos blocos estão acorrentados e precisam de DUAS limpezas para partir. Parte os cadeados e alcança o alvo!"]},
 storm:{en:["Block Storm","Exclusive: every time the tray refills, the storm drops an extra block onto the board!"],
  ar:["عاصفة البلوكات","حصري: كلما امتلأت صينية القطع، تسقط العاصفة بلوكا إضافيا على اللوحة!"],
  fr:["Tempête de blocs","Exclusif : à chaque recharge du plateau de pièces, la tempête dépose un bloc de plus !"],
  es:["Tormenta de bloques","Exclusivo: cada vez que se rellena la bandeja, la tormenta deja un bloque extra en el tablero."],
  pt:["Tempestade de blocos","Exclusivo: sempre que a bandeja recarrega, a tempestade deixa um bloco extra no tabuleiro!"]},
 deepfreeze:{en:["Deep Freeze","Exclusive: many blocks are frozen. A line clear thaws them first — they only vanish on the next clear."],
  ar:["التجمد العميق","حصري: بلوكات كثيرة متجمدة. مسح الخط يذيبها أولا، وتختفي في المسح التالي فقط."],
  fr:["Gel profond","Exclusif : beaucoup de blocs sont gelés. Une ligne les dégèle d'abord — ils ne disparaissent qu'à la suivante."],
  es:["Congelación profunda","Exclusivo: muchos bloques están congelados. Una limpieza los descongela primero; desaparecen en la siguiente."],
  pt:["Congelamento profundo","Exclusivo: muitos blocos estão congelados. Uma limpeza descongela-os primeiro; desaparecem na seguinte."]},
 fog:{en:["Foggy Board","Exclusive: fog covers many blocks. They still fill their cells — plan by shape, not colour!"],
  ar:["اللوحة الضبابية","حصري: الضباب يغطي بلوكات كثيرة. ما تزال تملأ خاناتها، خطط بالشكل لا باللون!"],
  fr:["Plateau brumeux","Exclusif : le brouillard couvre beaucoup de blocs. Ils remplissent toujours leurs cases — planifie par la forme !"],
  es:["Tablero con niebla","Exclusivo: la niebla cubre muchos bloques. Siguen ocupando sus celdas: ¡planifica por la forma!"],
  pt:["Tabuleiro de nevoeiro","Exclusivo: o nevoeiro cobre muitos blocos. Continuam a ocupar as casas — planeia pela forma!"]},
 budget:{en:["Piece Budget","Exclusive: very few pieces for a high line target. Every placement must build toward a clear!"],
  ar:["ميزانية القطع","حصري: قطع قليلة جدا لهدف خطوط عالٍ. كل وضع يجب أن يبني نحو مسح!"],
  fr:["Budget de pièces","Exclusif : très peu de pièces pour une cible élevée. Chaque pose doit préparer une ligne !"],
  es:["Presupuesto de piezas","Exclusivo: muy pocas piezas para un objetivo alto. ¡Cada colocación debe preparar una limpieza!"],
  pt:["Orçamento de peças","Exclusivo: muito poucas peças para um alvo alto. Cada colocação deve preparar uma limpeza!"]},
 rotate:{en:["Turning Board","Exclusive: every time the tray refills, the whole board turns a quarter turn!"],
  ar:["اللوحة الدوّارة","حصري: كلما امتلأت صينية القطع، تدور اللوحة كلها ربع دورة!"],
  fr:["Plateau rotatif","Exclusif : à chaque recharge des pièces, tout le plateau pivote d'un quart de tour !"],
  es:["Tablero giratorio","Exclusivo: cada vez que se rellena la bandeja, todo el tablero gira un cuarto de vuelta."],
  pt:["Tabuleiro rotativo","Exclusivo: sempre que a bandeja recarrega, todo o tabuleiro roda um quarto de volta!"]},
 harvest:{en:["Golden Harvest","Exclusive: reach the line target AND collect the required golden star blocks by clearing their lines."],
  ar:["الحصاد الذهبي","حصري: صل إلى هدف الخطوط واجمع بلوكات النجوم الذهبية المطلوبة بمسح خطوطها."],
  fr:["Récolte dorée","Exclusif : atteins la cible ET collecte les blocs étoile dorés requis en effaçant leurs lignes."],
  es:["Cosecha dorada","Exclusivo: alcanza el objetivo Y recoge los bloques estrella dorados limpiando sus líneas."],
  pt:["Colheita dourada","Exclusivo: alcança o alvo E recolhe os blocos estrela dourados limpando as suas linhas."]},
 temple:{en:["Silent Temple","Exclusive: no swaps and no rotations in this temple, and a higher target. Your planning alone!"],
  ar:["المعبد الصامت","حصري: لا تبديل ولا تدوير في هذا المعبد، وهدف أعلى. تخطيطك وحده!"],
  fr:["Temple silencieux","Exclusif : pas d'échanges ni de rotations dans ce temple, et une cible plus haute. Ta planification seule !"],
  es:["Templo silencioso","Exclusivo: sin intercambios ni rotaciones en este templo, y un objetivo más alto. ¡Solo tu planificación!"],
  pt:["Templo silencioso","Exclusivo: sem trocas nem rotações neste templo, e um alvo mais alto. Só o teu planeamento!"]}
};
var SPECIAL_I18N={
 combo:{en:["Double Clear","New: clearing 2 or more lines at once pays double points!"],
  ar:["المسح المزدوج","جديد: مسح خطين أو أكثر دفعة واحدة يمنح نقاطا مضاعفة!"],
  fr:["Double ligne","Nouveau : effacer 2 lignes ou plus d'un coup donne le double de points !"],
  es:["Doble limpieza","Nuevo: limpiar 2 o más líneas a la vez da puntos dobles."],
  pt:["Limpeza dupla","Novo: limpar 2 ou mais linhas de uma vez dá pontos a dobrar!"]},
 stars:{en:["Star Blocks","New: golden star blocks sit on the board. Clear their line to collect them!"],
  ar:["بلوكات النجوم","جديد: بلوكات نجوم ذهبية على اللوحة. امسح خطها لجمعها!"],
  fr:["Blocs étoile","Nouveau : des blocs étoile dorés sont sur le plateau. Efface leur ligne pour les collecter !"],
  es:["Bloques estrella","Nuevo: hay bloques estrella dorados en el tablero. ¡Limpia su línea para recogerlos!"],
  pt:["Blocos estrela","Novo: há blocos estrela dourados no tabuleiro. Limpa a linha deles para os recolher!"]},
 golden:{en:["Golden Blocks","New: golden blocks pay big points when their line clears. Collect the required number!"],
  ar:["البلوكات الذهبية","جديد: البلوكات الذهبية تمنح نقاطا كبيرة عند مسح خطها. اجمع العدد المطلوب!"],
  fr:["Blocs dorés","Nouveau : les blocs dorés rapportent gros quand leur ligne s'efface. Collecte le nombre requis !"],
  es:["Bloques dorados","Nuevo: los bloques dorados dan muchos puntos al limpiar su línea. ¡Recoge el número requerido!"],
  pt:["Blocos dourados","Novo: os blocos dourados dão muitos pontos ao limpar a linha. Recolhe o número pedido!"]},
 bomb:{en:["Bomb Blocks","New: a bomb block explodes everything around it when its line clears!"],
  ar:["بلوكات القنابل","جديد: بلوك القنبلة يفجر كل ما حوله عند مسح خطه!"],
  fr:["Blocs bombe","Nouveau : un bloc bombe explose tout autour quand sa ligne s'efface !"],
  es:["Bloques bomba","Nuevo: un bloque bomba explota todo lo que lo rodea al limpiar su línea."],
  pt:["Blocos bomba","Novo: um bloco bomba explode tudo à volta ao limpar a sua linha!"]},
 locked:{en:["Locked Blocks","New: chained blocks need TWO line clears to break — the first clear only cracks the chain."],
  ar:["البلوكات المقفلة","جديد: البلوكات المسلّلة تحتاج مسحين للخط لكسرها، المسح الأول يشقق السلسلة فقط."],
  fr:["Blocs verrouillés","Nouveau : les blocs enchaînés demandent DEUX lignes pour casser — la première fissure seulement la chaîne."],
  es:["Bloques cerrados","Nuevo: los bloques encadenados necesitan DOS limpiezas: la primera solo agrieta la cadena."],
  pt:["Blocos trancados","Novo: os blocos acorrentados precisam de DUAS limpezas: a primeira só racha a corrente."]},
 frozen:{en:["Frozen Blocks","New: icy blocks thaw on the first line clear and vanish on the next."],
  ar:["البلوكات المتجمدة","جديد: البلوكات الجليدية تذوب في مسح الخط الأول وتختفي في التالي."],
  fr:["Blocs gelés","Nouveau : les blocs glacés dégèlent à la première ligne et disparaissent à la suivante."],
  es:["Bloques congelados","Nuevo: los bloques helados se descongelan en la primera limpieza y desaparecen en la siguiente."],
  pt:["Blocos congelados","Novo: os blocos gelados descongelam na primeira limpeza e desaparecem na seguinte."]},
 chain:{en:["Chain Clears","New: clear lines on consecutive placements to build a points multiplier!"],
  ar:["المسح المتسلسل","جديد: امسح خطوطا في أوضاع متتالية لبناء مضاعف نقاط!"],
  fr:["Lignes en chaîne","Nouveau : efface des lignes sur des poses consécutives pour un multiplicateur de points !"],
  es:["Limpiezas en cadena","Nuevo: limpia líneas en colocaciones consecutivas para un multiplicador de puntos."],
  pt:["Limpezas em cadeia","Novo: limpa linhas em colocações seguidas para um multiplicador de pontos!"]},
 swap:{en:["Tray Swap","New: the Swap button exchanges your whole tray for the next three pieces (once per level)."],
  ar:["تبديل الصينية","جديد: زر التبديل يستبدل صينيتك كلها بالقطع الثلاث التالية (مرة في المستوى)."],
  fr:["Échange de pièces","Nouveau : le bouton Échanger remplace tes trois pièces par les suivantes (une fois par niveau)."],
  es:["Intercambio","Nuevo: el botón Intercambiar sustituye tus tres piezas por las siguientes (una vez por nivel)."],
  pt:["Troca de peças","Novo: o botão Trocar substitui as tuas três peças pelas seguintes (uma vez por nível)."]},
 rotate:{en:["Rotate Piece","New: tap a tray piece twice to rotate it (limited rotations per level)."],
  ar:["تدوير القطعة","جديد: المس قطعة الصينية مرتين لتدويرها (تدويرات محدودة في المستوى)."],
  fr:["Pivoter la pièce","Nouveau : touche une pièce deux fois pour la pivoter (rotations limitées par niveau)."],
  es:["Girar pieza","Nuevo: toca una pieza dos veces para girarla (giros limitados por nivel)."],
  pt:["Rodar peça","Novo: toca numa peça duas vezes para a rodar (rotações limitadas por nível)."]},
 mega:{en:["Mega Pieces","New: bigger, more twisted pieces arrive. Leave them room — or clear lines fast!"],
  ar:["القطع العملاقة","جديد: قطع أكبر وأكثر التواء تصل. اترك لها مكانا، أو امسح الخطوط بسرعة!"],
  fr:["Méga pièces","Nouveau : des pièces plus grandes et tordues arrivent. Laisse-leur de la place — ou efface vite !"],
  es:["Piezas mega","Nuevo: llegan piezas más grandes y retorcidas. ¡Déjales sitio o limpia rápido!"],
  pt:["Peças mega","Novo: chegam peças maiores e mais retorcidas. Deixa-lhes espaço — ou limpa depressa!"]},
 gravity:{en:["Gravity Drop","New: after a line clears, blocks above fall down into the gaps!"],
  ar:["سقوط الجاذبية","جديد: بعد مسح خط، البلوكات فوقه تسقط إلى الفراغات!"],
  fr:["Chute de gravité","Nouveau : après une ligne effacée, les blocs du dessus tombent dans les vides !"],
  es:["Caída por gravedad","Nuevo: tras limpiar una línea, los bloques de arriba caen a los huecos."],
  pt:["Queda por gravidade","Novo: após limpar uma linha, os blocos de cima caem nos espaços!"]},
 fog:{en:["Fog Blocks","New: fog hides some block colours. They still fill their cells!"],
  ar:["بلوكات الضباب","جديد: الضباب يخفي ألوان بعض البلوكات. ما تزال تملأ خاناتها!"],
  fr:["Blocs de brouillard","Nouveau : le brouillard cache certaines couleurs. Ils remplissent toujours leurs cases !"],
  es:["Bloques de niebla","Nuevo: la niebla oculta algunos colores. ¡Siguen ocupando sus celdas!"],
  pt:["Blocos de nevoeiro","Novo: o nevoeiro esconde algumas cores. Continuam a ocupar as casas!"]}
};
var EXTRA_I18N={
 exclusive:{en:"Ultimate exclusive",ar:"حصري Ultimate",fr:"Exclusif Ultimate",es:"Exclusivo Ultimate",pt:"Exclusivo Ultimate"},
 score:{en:"Score",ar:"النقاط",fr:"Score",es:"Puntos",pt:"Pontos"},
 lines:{en:"Lines",ar:"الخطوط",fr:"Lignes",es:"Líneas",pt:"Linhas"},
 piecesLeft:{en:"Pieces",ar:"القطع",fr:"Pièces",es:"Piezas",pt:"Peças"},
 time:{en:"Time",ar:"الوقت",fr:"Temps",es:"Tiempo",pt:"Tempo"},
 block:{en:"Block",ar:"بلوك",fr:"Bloc",es:"Bloque",pt:"Bloco"},
 swap:{en:"Swap",ar:"تبديل",fr:"Échanger",es:"Cambiar",pt:"Trocar"},
 coach1:{en:"Drag the glowing piece into the glowing gap — fill the row!",
  ar:"اسحب القطعة المتوهجة إلى الفراغ المتوهج — املأ السطر!",
  fr:"Glisse la pièce brillante dans le trou brillant — remplis la ligne !",
  es:"Arrastra la pieza brillante al hueco brillante: ¡llena la fila!",
  pt:"Arrasta a peça brilhante para o espaço brilhante — enche a linha!"},
 coachWrong:{en:"Put it in the glowing gap to fill the row!",
  ar:"ضعها في الفراغ المتوهج لملء السطر!",
  fr:"Mets-la dans le trou brillant pour remplir la ligne !",
  es:"¡Ponla en el hueco brillante para llenar la fila!",
  pt:"Põe-na no espaço brilhante para encher a linha!"},
 guide2:{en:"Fill a whole row or column to clear it. Watch the tray pieces!",
  ar:"املأ سطرا أو عمودا كاملا لمسحه. انتبه لقطع الصينية!",
  fr:"Remplis une ligne ou colonne entière pour l'effacer. Surveille tes pièces !",
  es:"Llena una fila o columna completa para limpiarla. ¡Vigila tus piezas!",
  pt:"Enche uma linha ou coluna inteira para a limpar. Vigia as tuas peças!"},
 noFit:{en:"No piece fits! The board is blocked.",
  ar:"لا قطعة تناسب! اللوحة مسدودة.",
  fr:"Aucune pièce ne rentre ! Le plateau est bloqué.",
  es:"¡Ninguna pieza cabe! El tablero está bloqueado.",
  pt:"Nenhuma peça cabe! O tabuleiro está bloqueado."},
 noPieces:{en:"Out of pieces!",ar:"انتهت القطع!",fr:"Plus de pièces !",
  es:"¡Sin piezas!",pt:"Sem peças!"},
 tryAgain:{en:"Try again",ar:"حاول من جديد",fr:"Réessayer",
  es:"Intentar de nuevo",pt:"Tentar outra vez"},
 lineMsg:{en:"Line cleared!",ar:"مسحت خطا!",fr:"Ligne effacée !",
  es:"¡Línea limpia!",pt:"Linha limpa!"},
 linesMsg:{en:"{n} lines at once!",ar:"{n} خطوط دفعة واحدة!",
  fr:"{n} lignes d'un coup !",es:"¡{n} líneas a la vez!",
  pt:"{n} linhas de uma vez!"},
 lockMsg:{en:"Chain cracked! One more clear breaks it.",
  ar:"تشققت السلسلة! مسح آخر يكسرها.",
  fr:"Chaîne fissurée ! Une ligne de plus la casse.",
  es:"¡Cadena agrietada! Una limpieza más la rompe.",
  pt:"Corrente rachada! Mais uma limpeza parte-a."},
 thawMsg:{en:"Frozen block thawed!",ar:"ذاب البلوك المتجمد!",
  fr:"Bloc gelé dégelé !",es:"¡Bloque descongelado!",
  pt:"Bloco descongelado!"},
 bombMsg:{en:"Bomb blast!",ar:"انفجار قنبلة!",fr:"Explosion de bombe !",
  es:"¡Explosión de bomba!",pt:"Explosão de bomba!"},
 stormMsg:{en:"The storm dropped a block!",ar:"أسقطت العاصفة بلوكا!",
  fr:"La tempête a déposé un bloc !",es:"¡La tormenta dejó un bloque!",
  pt:"A tempestade deixou um bloco!"},
 rotateMsg:{en:"The board turned!",ar:"دارت اللوحة!",fr:"Le plateau a pivoté !",
  es:"¡El tablero giró!",pt:"O tabuleiro rodou!"},
 swapMsg:{en:"Tray swapped!",ar:"تبدلت الصينية!",fr:"Pièces échangées !",
  es:"¡Piezas cambiadas!",pt:"Peças trocadas!"},
 noSwap:{en:"No swap left in this level.",ar:"لا تبديل متبقٍ في هذا المستوى.",
  fr:"Plus d'échange dans ce niveau.",es:"No queda intercambio en este nivel.",
  pt:"Sem trocas neste nível."},
 swapLocked:{en:"Swap unlocks at level 241.",ar:"التبديل يفتح في المستوى 241.",
  fr:"L'échange se débloque au niveau 241.",es:"El intercambio se desbloquea en el nivel 241.",
  pt:"A troca desbloqueia no nível 241."},
 rotateLocked:{en:"Rotate unlocks at level 271 (tap a piece twice).",
  ar:"التدوير يفتح في المستوى 271 (المس القطعة مرتين).",
  fr:"La rotation se débloque au niveau 271 (touche une pièce deux fois).",
  es:"Girar se desbloquea en el nivel 271 (toca una pieza dos veces).",
  pt:"Rodar desbloqueia no nível 271 (toca numa peça duas vezes)."},
 noRotate:{en:"No rotations left in this level.",ar:"لا تدويرات متبقية في هذا المستوى.",
  fr:"Plus de rotations dans ce niveau.",es:"No quedan giros en este nivel.",
  pt:"Sem rotações neste nível."},
 templeMsg:{en:"No swaps or rotations in the Silent Temple.",
  ar:"لا تبديل ولا تدوير في المعبد الصامت.",
  fr:"Pas d'échanges ni de rotations dans le temple silencieux.",
  es:"Sin intercambios ni giros en el templo silencioso.",
  pt:"Sem trocas nem rotações no templo silencioso."},
 hintAfter10:{en:"Hints help only in the first 10 levels. You can do it!",
  ar:"التلميحات تساعد فقط في المستويات العشرة الأولى. أنت قادر!",
  fr:"Les indices n'aident que dans les 10 premiers niveaux. Tu peux le faire !",
  es:"Las pistas solo ayudan en los 10 primeros niveles. ¡Tú puedes!",
  pt:"As dicas só ajudam nos 10 primeiros níveis. Tu consegues!"},
 undoAfter10:{en:"Undo helps only in the first 10 levels.",
  ar:"التراجع يساعد فقط في المستويات العشرة الأولى.",
  fr:"Annuler n'aide que dans les 10 premiers niveaux.",
  es:"Deshacer solo ayuda en los 10 primeros niveles.",
  pt:"Anular só ajuda nos 10 primeiros níveis."},
 hintNone:{en:"No good placement to show right now.",
  ar:"لا وضع جيد لعرضه الآن.",fr:"Aucun bon placement à montrer.",
  es:"Ninguna buena colocación ahora.",pt:"Nenhuma boa colocação agora."},
 collectStar:{en:"Collect stars",ar:"اجمع النجوم",fr:"Collecte les étoiles",
  es:"Recoge estrellas",pt:"Recolhe estrelas"},
 collectGolden:{en:"Collect golden",ar:"اجمع الذهبية",fr:"Collecte les dorés",
  es:"Recoge dorados",pt:"Recolhe dourados"},
 collectLock:{en:"Break locks",ar:"اكسر الأقفال",fr:"Casse les serrures",
  es:"Rompe candados",pt:"Parte cadeados"},
 target:{en:"Target",ar:"الهدف",fr:"Cible",es:"Objetivo",pt:"Alvo"}
};
if(typeof module!=="undefined"&&module.exports){
  module.exports={generate:generate,WORLDS:WORLDS,SPECIALS:SPECIALS,
    MODE_ROTATION:MODE_ROTATION,modeForLevel:modeForLevel,
    specialsForLevel:specialsForLevel,applyPlace:applyPlace,
    canPlace:canPlace,anyPlacement:anyPlacement,trayFits:trayFits,
    isWon:isWon,solve:solve,solveCheck:solveCheck,
    cloneState:cloneState,pieceShape:pieceShape,rotateShape:rotateShape,
    cellLock:cellLock,cellFrozen:cellFrozen,cellStar:cellStar,
    cellGolden:cellGolden,cellBomb:cellBomb,cellFog:cellFog,
    MODE_I18N:MODE_I18N,SPECIAL_I18N:SPECIAL_I18N,EXTRA_I18N:EXTRA_I18N};
}

/* ---------------- browser game ---------------- */
var CFG=window.NOVABLOCKS_CONFIG||{};
var I18N=window.NOVABLOCKS_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){if(I18N[k])return I18N[k];var e=EXTRA_I18N[k];if(e)return e[lang]||e.en;return k;}
var root=document.getElementById("novablocks-game");
if(!root)return;
var maxLevel=Math.min(1000,CFG.maxLevel||1000);
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"novablocks")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"novablocks",JSON.stringify(store));}catch(e){}}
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
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"NovaBlocks")+'</h2>'+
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
 ' <div class="aq-stats"><span class="ns-target" id="ns-target"></span><span class="aq-capsule" id="aq-flow"></span><span class="aq-capsule" id="aq-moves"></span>'+
 '<button class="aq-capsule aq-wallet" id="aq-wallet" type="button"></button></div>'+
 '<div class="aq-board-wrap"><div class="aq-board" id="aq-board" role="grid" aria-label="'+(CFG.gameName||"")+'"></div><div class="ns-pill" id="ns-pill" hidden></div></div>'+
 '<div class="nblk-tray" id="nblk-tray"></div>'+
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
  if(!started||store.muted||paused||!audio()||window.NOVABLOCKS_ASSETS)return;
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
    if(!musicFailed&&!window.NOVABLOCKS_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={tap:"sfx-tap.mp3",slide:"sfx-flow.mp3",select:"sfx-select.mp3",match:"sfx-match.mp3",locked:"sfx-error.mp3",flow:"sfx-complete.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-complete.mp3",unlock:"sfx-gift.mp3",coin:"sfx-coin.mp3",star:"sfx-star.mp3",rotate:"sfx-rotate.mp3",shuffle:"sfx-shuffle.mp3"};
function sfx(name){
  if(store.muted||!audio())return;
  if(!window.NOVABLOCKS_ASSETS&&SFXMAP[name]){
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

function asset(name){if(window.NOVABLOCKS_ASSETS&&window.NOVABLOCKS_ASSETS[name])return window.NOVABLOCKS_ASSETS[name];return (CFG.assetBase||"assets/")+name;}
var state=null,elapsed=0,lastTick=0,toastMsg="",toastTimer=null,
    introOpen=false,helpTimer=null,guideShown=false,
    lockInput=false,hintGlow=[],coachDone=false,selectedSlot=-1,
    drag=null,lastCleared=[];
root.style.setProperty("--world-bg","url('"+asset(WORLDS[0].bg)+"')");
root.style.setProperty("--btn-img","url('"+asset(WORLDS[0].btn)+"')");
function modePair(){var m=MODE_I18N[board.mode];return m[lang]||m.en;}
function specialPairs(){
  var out=board.specials.map(function(sp){
    var s=SPECIAL_I18N[sp];return s[lang]||s.en;});
  /* blockers arrive before their named special: explain them too */
  if(board.grid.some(function(v){return v&&cellLock(v);})&&
     board.specials.indexOf("locked")<0){
    var l=SPECIAL_I18N.locked;out.push(l[lang]||l.en);}
  if(board.grid.some(function(v){return v&&cellFrozen(v);})&&
     board.specials.indexOf("frozen")<0){
    var f=SPECIAL_I18N.frozen;out.push(f[lang]||f.en);}
  return out;
}
/* Guidance gate (Rachid 2026-12-18): hints/coach/guide/help only in
   the first 10 levels. After that the intro card appears only when a
   genuinely new rule first arrives (new special, first locked/frozen
   blockers, first exclusive mode) — rules, not help — never repeats. */
function introWorthShowing(level){
  if(level<=10)return true;
  if(level===41||level===121)return true;
  if(level%30===1&&level<=361)return true;
  if(board.mode!=="core"){
    for(var lv=501;lv<level;lv++)
      if(modeForLevel(lv)===board.mode)return false;
    return true;
  }
  return false;
}
function collectLabel(){
  if(board.collectKind==="star")return t("collectStar");
  if(board.collectKind==="golden")return t("collectGolden");
  if(board.collectKind==="lock")return t("collectLock");
  return "";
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
    '<p class="ns-intro-special"><b>'+t("target")+" "+board.targetLines+
    " "+t("lines")+'</b>'+
    (board.targetCollect?' · <b>'+collectLabel()+" "+
      board.targetCollect+'</b>':"")+
    ' · '+board.moves+" "+t("piecesLeft")+'</p>'+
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
  state={grid:board.grid.slice(),tray:[0,1,2],next:3,movesUsed:0,
    lines:0,score:0,collected:0,combo:0,streak:0,
    rngState:board.rngState,
    swaps:(level>=241&&board.mode!=="temple")?1:0,
    rotates:(level>=271&&board.mode!=="temple")?3:0,
    trayShapes:[null,null,null]};
  moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;
  celebrating=false;elapsed=0;lockInput=false;selectedSlot=-1;drag=null;
  hintGlow=[];coachDone=false;lastCleared=[];toastMsg="";
  guideShown=level===2;
  if(winTimer){clearTimeout(winTimer);winTimer=null;}
  var wb=$("aq-winbar");if(wb)wb.hidden=true;
  root.classList.remove("aq-celebrating");
  store.level=level;save();
  var world=WORLDS[board.world];
  root.style.setProperty("--world-bg","url('"+asset(world.bg)+"')");
  root.style.setProperty("--world-hue",(world.hue||0)+"deg");
  root.style.setProperty("--btn-hue",((world.hue||0)*0.7)+"deg");
  $("aq-level").textContent=t("level")+" "+level+" / "+maxLevel;
  var btnName=world.btn||"btn-world1.webp";
  if(!window.NOVABLOCKS_ASSETS||window.NOVABLOCKS_ASSETS[btnName])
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
function blockAsset(v){
  if(cellLock(v))return asset("block9.webp");
  if(cellFrozen(v))return asset("block8.webp");
  if(cellStar(v)||cellGolden(v))return asset("block7.webp");
  return asset("block"+cellColor(v)+".webp");
}
function buildBoardDom(){
  var b=$("aq-board");b.innerHTML="";
  b.className="aq-board nblk-board"+(board.mode==="fog"?" nblk-fog":"");
  for(var i=0;i<100;i++){
    (function(idx){
      var cell=document.createElement("div");
      cell.className="nblk-cell";cell.dataset.i=idx;
      cell.innerHTML='<span class="nblk-block"><img alt="" draggable="false"></span>'+
        '<span class="nblk-badge"></span><span class="nblk-fogov"></span>';
      cell.addEventListener("click",function(){tapCell(idx);});
      b.appendChild(cell);
    })(i);
  }
  var tp=$("ns-target");
  if(tp){
    tp.innerHTML='<img src="'+asset(WORLDS[board.world].bg)+'" alt="">';
    tp.classList.remove("ns-target-hidden");
  }
  buildTrayDom();
}
function pieceHtml(slot){
  if(state.tray[slot]===null||state.tray[slot]===undefined)return "";
  var piece=board.pieces[state.tray[slot]];
  var shape=pieceShape(board,state,slot);
  var cell=Math.min(30,Math.floor(104/Math.max(shape.w,shape.h)));
  var html='<div class="nblk-piece" style="width:'+(shape.w*cell)+
    'px;height:'+(shape.h*cell)+'px">';
  shape.cells.forEach(function(c){
    html+='<span class="nblk-pcell" style="left:'+(c[0]*cell)+
      'px;top:'+(c[1]*cell)+'px;width:'+cell+'px;height:'+cell+
      'px"><img src="'+asset("block"+piece.c+".webp")+
      '" alt="" draggable="false"></span>';
  });
  return html+"</div>";
}
function buildTrayDom(){
  var tray=$("nblk-tray");if(!tray)return;
  tray.innerHTML="";
  for(var s=0;s<3;s++){
    (function(slot){
      var el=document.createElement("div");
      el.className="nblk-slot";el.dataset.slot=slot;
      el.setAttribute("role","button");
      el.setAttribute("aria-label",t("block")+" "+(slot+1));
      el.innerHTML=pieceHtml(slot);
      el.addEventListener("pointerdown",function(e){startDrag(e,slot);});
      tray.appendChild(el);
    })(s);
  }
}
function cellEl(i){
  return $("aq-board").querySelector('.nblk-cell[data-i="'+i+'"]');
}
function fmtTime(sec){
  sec=Math.floor(sec);
  return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
}
function coachCells(){
  if(board.level!==1||coachDone||state.movesUsed>0)return [];
  return [94,95];
}
function piecesLeft(){return board.moves+parBonus-state.movesUsed;}
function render(){
  if(!board||!state)return;
  if($("aq-board").children.length!==100)buildBoardDom();
  var coach=coachCells();
  state.grid.forEach(function(v,i){
    var el=cellEl(i);if(!el)return;
    var block=el.querySelector(".nblk-block");
    var img=block.querySelector("img");
    if(v){
      var src=blockAsset(v);
      if(img.getAttribute("src")!==src)img.setAttribute("src",src);
      block.style.visibility="visible";
    }else{
      block.style.visibility="hidden";
    }
    el.classList.toggle("nblk-filled",!!v);
    el.classList.toggle("nblk-locked",!!(v&&cellLock(v)));
    el.classList.toggle("nblk-frozen",!!(v&&cellFrozen(v)));
    el.classList.toggle("nblk-golden",!!(v&&(cellStar(v)||cellGolden(v))));
    el.classList.toggle("nblk-bomb",!!(v&&cellBomb(v)));
    el.classList.toggle("nblk-fogcell",!!(v&&cellFog(v)));
    el.classList.toggle("nblk-coach",coach.indexOf(i)>=0);
    el.classList.toggle("nblk-hinted",hintGlow.indexOf(i)>=0);
    var badge=el.querySelector(".nblk-badge");
    var bhtml="";
    if(v&&cellLock(v)===1)bhtml=icon("lock","ns-badge-ic");
    else if(v&&cellBomb(v))bhtml='<span class="nblk-bombdot"></span>';
    if(badge.innerHTML!==bhtml)badge.innerHTML=bhtml;
  });
  /* tray */
  var tray=$("nblk-tray");
  if(tray){
    for(var s=0;s<3;s++){
      var slotEl=tray.children[s];if(!slotEl)continue;
      var html=pieceHtml(s);
      if(slotEl.innerHTML!==html)slotEl.innerHTML=html;
      slotEl.classList.toggle("nblk-selected",selectedSlot===s);
      slotEl.classList.toggle("nblk-coach-slot",
        board.level===1&&!coachDone&&state.movesUsed===0&&s===0);
      var sh=state.tray[s]!==null?pieceShape(board,state,s):null;
      slotEl.classList.toggle("nblk-unfit",
        !!(sh&&!anyPlacement(state.grid,sh)));
    }
  }
  $("aq-flow").textContent=t("lines")+" "+state.lines+"/"+board.targetLines+
    (board.targetCollect?" · ★"+Math.min(state.collected,board.targetCollect)+
      "/"+board.targetCollect:"")+" · "+state.score;
  $("aq-moves").textContent=t("piecesLeft")+": "+Math.max(0,piecesLeft());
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
  undoStack.push({state:cloneState(state),coachDone:coachDone});
  if(undoStack.length>300)undoStack.shift();
}
function undoMove(){
  var s=undoStack.pop();if(!s||lockInput)return;
  state=s.state;coachDone=s.coachDone;moves=state.movesUsed;
  hintGlow=[];selectedSlot=-1;buildTrayDom();sfx("click");render();
}
function clearPreview(){
  document.querySelectorAll(".nblk-preview,.nblk-preview-bad,.nblk-willclear")
    .forEach(function(el){
      el.classList.remove("nblk-preview","nblk-preview-bad","nblk-willclear");});
}
function showPreview(slot,x,y){
  clearPreview();
  var shape=pieceShape(board,state,slot);if(!shape)return false;
  var ok=canPlace(state.grid,shape,x,y);
  var cells=shape.cells.map(function(c){return (y+c[1])*10+(x+c[0]);});
  cells.forEach(function(i){
    if(i<0||i>=100)return;
    var el=cellEl(i);
    if(el)el.classList.add(ok?"nblk-preview":"nblk-preview-bad");
  });
  if(ok){
    /* highlight rows/cols that would clear */
    var filled={};
    state.grid.forEach(function(v,i){if(v)filled[i]=1;});
    cells.forEach(function(i){filled[i]=1;});
    var r,c,full;
    for(r=0;r<10;r++){full=true;
      for(c=0;c<10;c++)if(!filled[r*10+c])full=false;
      if(full)for(c=0;c<10;c++){var e1=cellEl(r*10+c);
        if(e1)e1.classList.add("nblk-willclear");}}
    for(c=0;c<10;c++){full=true;
      for(r=0;r<10;r++)if(!filled[r*10+c])full=false;
      if(full)for(r=0;r<10;r++){var e2=cellEl(r*10+c);
        if(e2)e2.classList.add("nblk-willclear");}}
  }
  return ok;
}
function placeAt(slot,x,y){
  if(paused||won||celebrating||introOpen||lockInput)return false;
  if(state.tray[slot]===null)return false;
  var shape=pieceShape(board,state,slot);
  if(!shape||!canPlace(state.grid,shape,x,y)){
    sfx("locked");return false;
  }
  if(board.level===1&&!coachDone&&state.movesUsed===0){
    var cells=shape.cells.map(function(c){return (y+c[1])*10+(x+c[0]);});
    if(!(slot===0&&cells.indexOf(94)>=0&&cells.indexOf(95)>=0)){
      toast(t("coachWrong"));sfx("locked");return false;
    }
  }
  snapshot();guideShown=false;hintGlow=[];selectedSlot=-1;
  var before=state.grid.slice();
  var ev=applyPlace(state,board,slot,x,y);
  if(!ev){undoStack.pop();render();return false;}
  moves=state.movesUsed;
  if(board.level===1)coachDone=true;
  clearPreview();
  buildTrayDom();
  render();
  /* flash cleared cells */
  lastCleared=[];
  before.forEach(function(v,i){if(v&&!state.grid[i])lastCleared.push(i);});
  lastCleared.forEach(function(i){
    var el=cellEl(i);if(el){el.classList.remove("nblk-flash");
      void el.offsetWidth;el.classList.add("nblk-flash");}});
  if(ev.lines>=2){sfx("match");toast(t("linesMsg").replace("{n}",ev.lines)+
    " +"+ev.points);}
  else if(ev.lines===1){sfx("match");toast(t("lineMsg")+" +"+ev.points);}
  else if(ev.bombs){sfx("rotate");toast(t("bombMsg"));}
  else if(ev.locksHit){sfx("unlock");toast(t("lockMsg"));}
  else if(ev.thawed){sfx("flow");toast(t("thawMsg"));}
  else sfx("tap");
  if(ev.storm)setTimeout(function(){toast(t("stormMsg"));},900);
  if(ev.rotated)setTimeout(function(){toast(t("rotateMsg"));},900);
  render();
  if(isWon(state,board)){
    win();
  }else if(piecesLeft()<=0){
    fail(t("noPieces"));
  }else if(!trayFits(board,state)){
    fail(t("noFit"));
  }
  return true;
}
function fail(title){
  paused=true;sfx("locked");
  showOverlay("<h3>"+title+"</h3>"+
    "<p>"+t("lines")+" "+state.lines+" / "+board.targetLines+
    (board.targetCollect?" · "+collectLabel()+" "+state.collected+
      " / "+board.targetCollect:"")+"</p>"+
    '<button class="aq-btn aq-btn-main" id="ns-retry" type="button">'+
    t("tryAgain")+"</button>"+
    (board.level<=10?'<button class="aq-btn" id="ns-fail-undo" type="button">'+
    t("undo")+"</button>":"")); /* undo gated <=10, incl. fail card */
  $("ns-retry").onclick=function(){hideOverlay();loadLevel(board.level,true);};
  var fu=$("ns-fail-undo");
  if(fu)fu.onclick=function(){hideOverlay();paused=false;undoMove();};
}
function tapCell(idx){
  if(selectedSlot<0||paused||won||introOpen)return;
  var shape=pieceShape(board,state,selectedSlot);if(!shape)return;
  var cx=idx%10,cy=Math.floor(idx/10);
  var x=cx-Math.floor(shape.w/2),y=cy-Math.floor(shape.h/2);
  x=Math.max(0,Math.min(10-shape.w,x));
  y=Math.max(0,Math.min(10-shape.h,y));
  if(!placeAt(selectedSlot,x,y))showPreview(selectedSlot,x,y);
}
var lastTapSlot=-1,lastTapTime=0;
function startDrag(e,slot){
  if(paused||won||celebrating||introOpen||lockInput)return;
  if(state.tray[slot]===null)return;
  e.preventDefault();
  var now=Date.now();
  /* double-tap rotates (from level 271, limited, not in temple) */
  if(lastTapSlot===slot&&now-lastTapTime<350){
    lastTapSlot=-1;
    if(board.mode==="temple"){toast(t("templeMsg"));sfx("locked");return;}
    if(board.level<271){toast(t("rotateLocked"));sfx("locked");return;}
    if(state.rotates<=0){toast(t("noRotate"));sfx("locked");return;}
    snapshot();state.rotates--;
    var cur=pieceShape(board,state,slot);
    state.trayShapes[slot]=rotateShape(cur);
    sfx("rotate");buildTrayDom();render();return;
  }
  lastTapSlot=slot;lastTapTime=now;
  selectedSlot=slot;render();
  var boardEl=$("aq-board"),rect=boardEl.getBoundingClientRect();
  var cellPx=rect.width/10;
  var piece=board.pieces[state.tray[slot]];
  var shape=pieceShape(board,state,slot);
  var ghost=document.createElement("div");
  ghost.className="nblk-ghost";
  ghost.style.width=(shape.w*cellPx)+"px";
  ghost.style.height=(shape.h*cellPx)+"px";
  shape.cells.forEach(function(c){
    var s=document.createElement("span");
    s.className="nblk-pcell";
    s.style.left=(c[0]*cellPx)+"px";s.style.top=(c[1]*cellPx)+"px";
    s.style.width=cellPx+"px";s.style.height=cellPx+"px";
    s.innerHTML='<img src="'+asset("block"+piece.c+".webp")+'" alt="" draggable="false">';
    ghost.appendChild(s);
  });
  document.body.appendChild(ghost);
  drag={slot:slot,ghost:ghost,shape:shape,x:-99,y:-99,moved:false,
    startX:e.clientX,startY:e.clientY};
  moveDrag(e);
  function onMove(ev){moveDrag(ev);}
  function onUp(ev){
    document.removeEventListener("pointermove",onMove);
    document.removeEventListener("pointerup",onUp);
    document.removeEventListener("pointercancel",onUp);
    finishDrag(ev);
  }
  document.addEventListener("pointermove",onMove);
  document.addEventListener("pointerup",onUp);
  document.addEventListener("pointercancel",onUp);
}
function moveDrag(e){
  if(!drag)return;
  var boardEl=$("aq-board"),rect=boardEl.getBoundingClientRect();
  var cellPx=rect.width/10;
  /* ghost floats above the finger so the target stays visible */
  var gx=e.clientX-drag.shape.w*cellPx/2;
  var gy=e.clientY-drag.shape.h*cellPx-56;
  drag.ghost.style.left=gx+"px";drag.ghost.style.top=gy+"px";
  if(Math.abs(e.clientX-drag.startX)+Math.abs(e.clientY-drag.startY)>8)
    drag.moved=true;
  var x=Math.round((gx-rect.left)/cellPx);
  var y=Math.round((gy-rect.top)/cellPx);
  drag.x=x;drag.y=y;
  if(x>=-1&&y>=-1&&x<=10&&y<=10)showPreview(drag.slot,x,y);
  else clearPreview();
}
function finishDrag(e){
  if(!drag)return;
  var d=drag;drag=null;
  d.ghost.remove();
  clearPreview();
  if(!d.moved){render();return;} /* tap = select, tap board to place */
  if(!placeAt(d.slot,d.x,d.y))render();
}
function updateActionButton(){
  var btn=$("aq-action");if(!btn)return;
  btn.innerHTML=icon("restart")+"<span>"+t("swap")+
    (board&&board.level>=241?" ("+(state?state.swaps:0)+")":"")+"</span>";
  btn.classList.toggle("aq-btn-off",
    !board||board.level<241||board.mode==="temple"||(state&&state.swaps<=0));
}
function doAction(){
  if(paused||won||celebrating||introOpen||lockInput)return;
  if(board.mode==="temple"){toast(t("templeMsg"));sfx("locked");return;}
  if(board.level<241){toast(t("swapLocked"));sfx("locked");return;}
  if(state.swaps<=0){toast(t("noSwap"));sfx("locked");return;}
  if(state.next>=board.pieces.length){toast(t("noSwap"));sfx("locked");return;}
  snapshot();state.swaps--;
  for(var i=0;i<3;i++)
    state.tray[i]=state.next+i<board.pieces.length?state.next+i:null;
  state.next+=3;state.trayShapes=[null,null,null];
  selectedSlot=-1;updateActionButton();buildTrayDom();
  sfx("shuffle");toast(t("swapMsg"));render();
  if(!isWon(state,board)&&!trayFits(board,state))fail(t("noFit"));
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
  var best=null,bestScore=-1e18;
  for(var slot=0;slot<3;slot++){
    if(state.tray[slot]===null)continue;
    var shape=pieceShape(board,state,slot);if(!shape)continue;
    for(var y=0;y<=10-shape.h;y++)for(var x=0;x<=10-shape.w;x++){
      if(!canPlace(state.grid,shape,x,y))continue;
      var ns=cloneState(state);
      if(!applyPlace(ns,board,slot,x,y))continue;
      var sc=evaluate(ns,board);
      if(sc>bestScore){bestScore=sc;best={slot:slot,x:x,y:y,shape:shape};}
    }
  }
  if(!best){toast(t("hintNone"));sfx("locked");return;}
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  store.hints--;save();hintUsed=true;sfx("hint");
  selectedSlot=best.slot;
  hintGlow=best.shape.cells.map(function(c){
    return (best.y+c[1])*10+(best.x+c[0]);});
  render();
  setTimeout(function(){hintGlow=[];render();},2600);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
