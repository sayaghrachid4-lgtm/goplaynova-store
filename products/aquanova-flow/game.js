/* AquaNova Flow — pipe puzzle engine.
   Deterministic level generation: every level number always builds the
   same solvable board. 30 levels per world; identity changes every world.
   Standard edition = 120 levels / 4 worlds. Extended = 480 / 16 worlds.
   Ultimate = 1000 levels / 34 worlds (world 34 is a 10-level finale).
   Worlds 17-34 reuse the world 1-16 background/button art with a distinct
   name, palette tint and hue treatment per world (no new background art);
   the finale uses the existing hero key art.
   Difficulty overhaul (2026-12-18, Rachid verdict: too easy, too much
   help): levels 1-10 teach the logic (hints, flow %, generous help).
   From level 11 there are NO hints and no flow percentage, every pipe
   opening must meet a matching opening (no leaks), and a tight move
   limit (par + small slack; undo counts as a move) forces planning
   instead of trial-and-error tapping. Boards grow much earlier
   (7x9 by level 120, 8x11 in Extended, 9x12 in Ultimate), loop
   junctions and spread-out lotus targets start at level 31, locked
   anchor valves are rare, and every rotatable pipe starts scrambled.
   Rule-changing modes (one-way valves, echo pairs, frozen thaw order,
   twin-colour springs, leak sealing, precision budget, mirror
   controls) are introduced one at a time from level 31, rotate through
   Extended, and COMBINE in pairs for 250 of the Ultimate levels
   501-1000 (the other 250 are single-mode). Every board is solvable
   by construction and verified by release/test_levels.js. */
(function () {
"use strict";
var DIRS = [[0,-1],[1,0],[0,1],[-1,0]]; // N E S W
var BASE = { straight:[0,2], elbow:[0,1], tee:[0,1,3], cross:[0,1,2,3], end:[0], source:[0], target:[0] };
var WORLDS = [
 {bg:"world1.webp",hue:0, btn:"btn-world1.webp",names:{en:"Emerald Terraces",ar:"المدرجات الزمردية",fr:"Terrasses d'émeraude",es:"Terrazas esmeralda",pt:"Terraços esmeralda"}},
 {bg:"world2.webp",hue:-38, btn:"btn-world2.webp",names:{en:"Desert Oasis",ar:"واحة الصحراء",fr:"Oasis du désert",es:"Oasis del desierto",pt:"Oásis do deserto"}},
 {bg:"world3.webp",hue:24, btn:"btn-world3.webp",names:{en:"Crystal Ice",ar:"الجليد البلوري",fr:"Glace de cristal",es:"Hielo de cristal",pt:"Gelo de cristal"}},
 {bg:"world4.webp",hue:-70, btn:"btn-world4.webp",names:{en:"Obsidian Volcano",ar:"بركان الأوبسيديان",fr:"Volcan d'obsidienne",es:"Volcán de obsidiana",pt:"Vulcão de obsidiana"}},
 {bg:"world5.webp",hue:12, btn:"btn-world5.webp",names:{en:"Coral Reef",ar:"الشعاب المرجانية",fr:"Récif de corail",es:"Arrecife de coral",pt:"Recife de coral"}},
 {bg:"world6.webp",hue:-52, btn:"btn-world6.webp",names:{en:"Maple Forest",ar:"غابة القيقب",fr:"Forêt d'érables",es:"Bosque de arces",pt:"Floresta de bordos"}},
 {bg:"world7.webp",hue:58, btn:"btn-world7.webp",names:{en:"Star Observatory",ar:"مرصد النجوم",fr:"Observatoire des étoiles",es:"Observatorio estelar",pt:"Observatório das estrelas"}},
 {bg:"world8.webp",hue:96, btn:"btn-world8.webp",names:{en:"Candy Valley",ar:"وادي الحلوى",fr:"Vallée des bonbons",es:"Valle de caramelos",pt:"Vale dos doces"}},
 {bg:"world9.webp",hue:18, btn:"btn-world9.webp",names:{en:"Bamboo Mist",ar:"ضباب الخيزران",fr:"Brume de bambou",es:"Niebla de bambú",pt:"Névoa de bambu"}},
 {bg:"world10.webp",hue:-30, btn:"btn-world10.webp",names:{en:"Golden Savannah",ar:"السافانا الذهبية",fr:"Savane dorée",es:"Sabana dorada",pt:"Savana dourada"}},
 {bg:"world11.webp",hue:42, btn:"btn-world11.webp",names:{en:"Aurora Peaks",ar:"قمم الشفق",fr:"Pics d'aurore",es:"Picos de aurora",pt:"Picos da aurora"}},
 {bg:"world12.webp",hue:-10, btn:"btn-world12.webp",names:{en:"Sunken Temple",ar:"المعبد الغارق",fr:"Temple englouti",es:"Templo hundido",pt:"Templo submerso"}},
 {bg:"world13.webp",hue:52, btn:"btn-world13.webp",names:{en:"Cherry Blossom",ar:"أزهار الكرز",fr:"Fleurs de cerisier",es:"Flores de cerezo",pt:"Flores de cerejeira"}},
 {bg:"world14.webp",hue:68, btn:"btn-world14.webp",names:{en:"Neon Harbor",ar:"الميناء النيوني",fr:"Port néon",es:"Puerto neón",pt:"Porto néon"}},
 {bg:"world15.webp",hue:28, btn:"btn-world15.webp",names:{en:"Cloud Kingdom",ar:"مملكة الغيوم",fr:"Royaume des nuages",es:"Reino de las nubes",pt:"Reino das nuvens"}},
 {bg:"world16.webp",hue:-22, btn:"btn-world16.webp",names:{en:"Rainbow Falls",ar:"شلالات قوس قزح",fr:"Chutes arc-en-ciel",es:"Cascadas arcoíris",pt:"Cachoeiras arco-íris"}}
];
/* Mode schedule. Levels 1-30 are core (1-10 teach, 11-30 add the
   no-leak rule + move limit). From 31, chunks alternate core / one
   rule-changing mode; Ultimate 501-1000 alternates single-mode chunks
   with combined two-mode chunks (250 + 250 levels, chunks of 5-10). */
var ULT_PAIRS=[[8,6,10,5,7,9],[7,10,6,9,5,8],[9,5,8,7,10,6],
               [6,9,5,10,8,7],[10,7,9,6,8,5],[8,7,10]];
var ULT_MODES=["oneway","echo","frozen","color","leak","budget","mirror",
  "color","echo","leak","mirror","oneway","budget","frozen","echo","mirror",
  "color","frozen","leak","oneway","budget","mirror","echo","frozen","leak",
  "budget","color","leak","echo","frozen","mirror","budget","oneway"];
var MODE_PARTNER={oneway:"mirror",echo:"color",frozen:"mirror",color:"leak",
  leak:"echo",budget:"oneway",mirror:"color"};
var INTRO_MODES=["core","oneway","core","leak","core","frozen","core","echo",
  "core","mirror","core","color","core","budget","core","oneway","core","leak"];
var ROTATE_MODES=["oneway","frozen","echo","color","leak","mirror","budget"];
function modesForLevel(level){
  if(level<=30)return [];
  if(level<=120){
    var m=INTRO_MODES[Math.floor((level-31)/5)];
    return m==="core"?[]:[m];
  }
  if(level<=500){
    var sizes=[6,8,5,9,7,10],p=level-121,idx=0;
    while(true){
      var size=sizes[idx%sizes.length];
      if(p<size)return idx%2===0?[]:[ROTATE_MODES[Math.floor(idx/2)%ROTATE_MODES.length]];
      p-=size;idx++;
    }
  }
  var q=level-501,ci=0;
  for(var c=0;c<ULT_PAIRS.length;c++)for(var k=0;k<ULT_PAIRS[c].length;k++){
    var sz=ULT_PAIRS[c][k],mode=ULT_MODES[ci];
    if(q<sz)return [mode];
    q-=sz;
    if(q<sz)return [mode,MODE_PARTNER[mode]];
    q-=sz;ci++;
  }
  return [];
}
function modeForLevel(level){
  var m=modesForLevel(level);
  return m.length?m[0]:"core";
}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gridSize(level){
  if(level<=5)return [3,4];
  if(level<=10)return [4,5];
  if(level<=20)return [5,6];
  if(level<=30)return [5,7];
  if(level<=60)return [6,8];
  if(level<=90)return [7,8];
  if(level<=120)return [7,9];
  if(level<=210)return [7,10];
  if(level<=330)return [8,10];
  if(level<=500)return [8,11];
  if(level<=700)return [9,11];
  return [9,12];
}

/* Tutorial levels 1-2 (Rachid, 2026-12-16): hand-built readable boards.
   Level 1 is one clear snake path to a single lotus; level 2 adds one
   branch and a second lotus. Solution must read at first glance. */
function tutorial(level){
  var spec=level===1?[
    ["source",1,0],["straight",1,1],["elbow",2,0],
    ["elbow",1,0],["straight",1,0],["elbow",3,3],
    ["elbow",0,3],["straight",1,0],["elbow",2,0],
    ["target",1,0],["straight",1,1],["elbow",3,0]
  ]:[
    ["source",1,0],["straight",1,1],["elbow",2,0],
    ["end",2,0],["target",1,0],["tee",3,3],
    ["tee",1,3],["target",3,0],["straight",0,1],
    ["elbow",0,0],["straight",1,1],["elbow",3,0]
  ];
  var tiles=spec.map(function(sp){
    var dirs=BASE[sp[0]].map(function(d){return (d+sp[1])%4;}).sort();
    return {type:sp[0],solution:sp[1],rotation:(sp[1]+sp[2])%4,locked:false,dirs:dirs};
  });
  return {level:level,world:0,cols:3,rows:4,tiles:tiles,source:0,sources:[0],
          par:level===1?4:5,targets:level===1?1:2,modes:[],mode:"core"};
}
function generate(level){
  if(level<=2)return tutorial(level);
  var modes=modesForLevel(level);
  var w=Math.floor((level-1)/30), size=gridSize(level), cols=size[0], rows=size[1];
  var rand=rng(level*2654435761+97), n=cols*rows;
  var inTree=new Array(n).fill(false), conn=[]; for(var k=0;k<n;k++)conn.push([]);
  var start=Math.floor(rand()*n); inTree[start]=true; var count=1;
  var branchBias=level<=10?0.35:Math.min(0.95,0.72+w*0.015); // junction-heavy after the teaching levels
  while(count<n){
    var frontier=[];
    for(var c=0;c<n;c++){ if(!inTree[c])continue;
      var x=c%cols,y=(c/cols)|0;
      for(var d=0;d<4;d++){var nx=x+DIRS[d][0],ny=y+DIRS[d][1];
        if(nx<0||ny<0||nx>=cols||ny>=rows)continue;
        var m=ny*cols+nx; if(inTree[m])continue;
        var deg=conn[c].length;
        var score=rand()+(deg>=2?branchBias*rand():0)+(deg===0?0.2:0);
        frontier.push({from:c,to:m,dir:d,score:score});
      }
    }
    frontier.sort(function(p,q){return q.score-p.score;});
    var pick=frontier[Math.floor(rand()*Math.min(3,frontier.length))];
    conn[pick.from].push(pick.dir); conn[pick.to].push((pick.dir+2)%4);
    inTree[pick.to]=true; count++;
  }
  var leaves=[]; for(var i2=0;i2<n;i2++) if(conn[i2].length===1) leaves.push(i2);
  // source: leaf nearest a corner; targets: up to 6 other leaves
  var source=leaves[0], best=1e9;
  leaves.forEach(function(c){var x=c%cols,y=(c/cols)|0;var dd=Math.min(x+y,(cols-1-x)+y,x+(rows-1-y),(cols-1-x)+(rows-1-y));if(dd<best){best=dd;source=c;}});
  var targetSet={};
  if(level<=10){
    leaves.filter(function(c){return c!==source;}).slice(0,3).forEach(function(c){targetSet[c]=true;});
  }else{
    // Many lotus targets, spread far apart (greedy farthest-point) so the
    // whole board must be reasoned about, not one corner. Remaining
    // leaves stay as plain dead-end pipes (decoys).
    var wantTargets=level<=30?4:(level<=120?6:(level<=500?8:(level<=700?10:12)));
    var pool=leaves.filter(function(c){return c!==source;}), chosen=[source];
    while(pool.length&&Object.keys(targetSet).length<wantTargets){
      var pickT=pool[0], pickScore=-1;
      pool.forEach(function(c){
        var cx=c%cols,cy=(c/cols)|0,nearest=1e9;
        chosen.forEach(function(o){
          var dd=Math.abs(cx-(o%cols))+Math.abs(cy-((o/cols)|0));
          if(dd<nearest)nearest=dd;
        });
        if(nearest>pickScore){pickScore=nearest;pickT=c;}
      });
      targetSet[pickT]=true;chosen.push(pickT);
      pool=pool.filter(function(c){return c!==pickT;});
    }
  }
  // Twin springs (colour mode, and every level from 801): a second
  // spring leaf, far from the first, feeds the board too. Solvable by
  // construction: tile types/rotations derive from the connection graph.
  var source2=-1;
  if(level>=801||modes.indexOf("color")>=0){ // twin springs; colour mode needs both
    var far=-1;
    leaves.forEach(function(c){
      if(c===source||targetSet[c])return;
      var dd=Math.abs((c%cols)-(source%cols))+Math.abs(((c/cols)|0)-((source/cols)|0));
      if(dd>far){far=dd;source2=c;}
    });
  }
  if(level>30){
    // Loop junctions: extra connections beyond the spanning tree create
    // more tee/cross junctions and alternate routes, so the solution is
    // no longer forced tile by tile. Springs and lotus targets keep
    // their single opening, so edges never touch them.
    var loopCount=level<=120?2+Math.floor((level-31)/30)
      :(level<=500?Math.min(10,5+Math.floor((level-121)/60))
      :Math.min(12,9+Math.floor((level-501)/140)));
    var protectedCell={};protectedCell[source]=true;
    if(source2>=0)protectedCell[source2]=true;
    Object.keys(targetSet).forEach(function(c){protectedCell[c]=true;});
    var candidates=[];
    for(var cc=0;cc<n;cc++){
      if(protectedCell[cc])continue;
      var cx2=cc%cols,cy2=(cc/cols)|0;
      [1,2].forEach(function(d){ // E,S only: each pair once
        var nx=cx2+DIRS[d][0],ny=cy2+DIRS[d][1];
        if(nx>=cols||ny>=rows)return;
        var m=ny*cols+nx;
        if(protectedCell[m]||conn[cc].indexOf(d)>=0)return;
        candidates.push({from:cc,to:m,dir:d});
      });
    }
    for(var sh=candidates.length-1;sh>0;sh--){
      var sj=Math.floor(rand()*(sh+1)),stmp=candidates[sh];
      candidates[sh]=candidates[sj];candidates[sj]=stmp;
    }
    var added=0;
    for(var ci=0;ci<candidates.length&&added<loopCount;ci++){
      var cand=candidates[ci];
      if(conn[cand.from].length>=4||conn[cand.to].length>=4)continue;
      if(conn[cand.from].indexOf(cand.dir)>=0)continue;
      conn[cand.from].push(cand.dir);conn[cand.to].push((cand.dir+2)%4);
      added++;
    }
  }
  var tiles=[];
  for(var i3=0;i3<n;i3++){
    var dirs=conn[i3].slice().sort(), type;
    if(i3===source||i3===source2)type="source";
    else if(targetSet[i3])type="target";
    else if(dirs.length===1)type="end";
    else if(dirs.length===2)type=(Math.abs(dirs[0]-dirs[1])===2)?"straight":"elbow";
    else if(dirs.length===3)type="tee"; else type="cross";
    var sol=0;
    for(var r=0;r<4;r++){var mapped=BASE[type].map(function(d){return (d+r)%4;}).sort().join(",");
      if(mapped===dirs.join(",")){sol=r;break;}}
    tiles.push({type:type,solution:sol,rotation:sol,locked:false,dirs:dirs});
  }
  // Locked valves sit at their solution rotation, so each one is a free
  // anchor that gives the answer away around it. They stay RARE on
  // purpose (difficulty overhaul): 1 in levels 11-30, then 4-8% of tiles.
  var lockCount=0;
  if(level>500) lockCount=Math.floor(n*0.08);
  else if(level>120) lockCount=Math.floor(n*0.06);
  else if(level>30) lockCount=Math.floor(n*0.04);
  else if(level>10) lockCount=1;
  var lockable=tiles.map(function(t,i){return i;}).filter(function(i){
    return tiles[i].type!=="source"&&tiles[i].type!=="target"&&tiles[i].type!=="cross";});
  for(var L=0;L<lockCount&&lockable.length;L++){
    var idx=lockable.splice(Math.floor(rand()*lockable.length),1)[0];
    tiles[idx].locked=true;
  }
  // scramble (never leave the board solved, keep a fair minimum distance)
  var par=0;
  var rotatable=tiles.map(function(t,i){return i;}).filter(function(i){return !tiles[i].locked&&tiles[i].type!=="cross";});
  for(var s2=rotatable.length-1;s2>0;s2--){var j=Math.floor(rand()*(s2+1));var tmp=rotatable[s2];rotatable[s2]=rotatable[j];rotatable[j]=tmp;}
  var scrambleFrac=level<=5?0.5:(level<=10?0.75:1); // after 10, nothing starts solved
  var scrambleCount=Math.max(3,Math.round(rotatable.length*scrambleFrac));
  var scrambleSet={};rotatable.slice(0,scrambleCount).forEach(function(i){scrambleSet[i]=true;});
  tiles.forEach(function(t,i){
    if(!scrambleSet[i]){t.rotation=t.solution;return;}
    var roll=rand();
    // Ultimate scrambles sit farther from solved (more taps to par).
    var off=level<=10?3:(level<=30?(roll<0.60?3:(roll<0.85?2:1))
      :(level<=120?(roll<0.45?3:(roll<0.78?2:1)):(roll<0.34?1:(roll<0.67?2:3))));
    if(t.type==="straight"&&off===2)off=3;
    t.rotation=(t.solution+off)%4;
    par+=(t.solution-t.rotation+4)%4;
  });
  var board={level:level,world:w,cols:cols,rows:rows,tiles:tiles,source:source,
          sources:source2>=0?[source,source2]:[source],par:par,
          targets:Object.keys(targetSet).length,modes:modes,
          mode:modes.length?modes[0]:"core"};
  if(level>10)applyModes(board,modes);
  return board;
}
/* Rule overlays for levels 11-1000. Each mode changes a real rule
   (win condition, flow, controls or interaction), never just colours,
   and each is solvable by construction: the stored solution state
   always satisfies every active mode rule (verified in
   release/test_levels.js). Modes combine in Ultimate; a tile carries
   at most one of one-way / frozen / leak / echo so combined rules can
   never contradict each other on the same pipe. Selection uses its
   own seeded rng. Every level above 10 also gets a tight move limit. */
function applyModes(board,modes){
  var level=board.level,tiles=board.tiles,cols=board.cols,n=tiles.length;
  var mirror=modes.indexOf("mirror")>=0;
  var salt=0;modes.join("+").split("").forEach(function(ch){salt=salt*31+ch.charCodeAt(0);});
  var rand=rng(level*2246822519+salt*40503+17);
  function shuffled(list){var a=list.slice();
    for(var i=a.length-1;i>0;i--){var j=Math.floor(rand()*(i+1));var tmp=a[i];a[i]=a[j];a[j]=tmp;}
    return a;}
  function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
  function plain(t){return t.oneWay===undefined&&!t.frozen&&!t.leak&&t.echo===undefined;}
  // BFS over the solution connection graph (tile dirs), from the springs.
  function bfs(){
    var parent=new Array(n).fill(-2),depth=new Array(n).fill(0),q=[];
    board.sources.forEach(function(s){parent[s]=-1;q.push(s);});
    while(q.length){var c=q.shift(),x=c%cols,y=(c/cols)|0;
      tiles[c].dirs.forEach(function(d){
        var m=(y+DIRS[d][1])*cols+(x+DIRS[d][0]);
        if(parent[m]===-2){parent[m]=c;depth[m]=depth[c]+1;q.push(m);}
      });}
    return {parent:parent,depth:depth};
  }
  function aligned(t){return openings(t).slice().sort().join(",")===t.dirs.join(",");}
  if(modes.indexOf("color")>=0){
    // Blue lotus must be reached by the blue spring, rose by rose.
    // Colours are balanced and geographic (nearer spring's colour).
    var dist=[null,null];
    board.sources.forEach(function(s,si){
      var d=new Array(n).fill(1e9),q=[s];d[s]=0;
      while(q.length){var c=q.shift(),x=c%cols,y=(c/cols)|0;
        tiles[c].dirs.forEach(function(dir){
          var m=(y+DIRS[dir][1])*cols+(x+DIRS[dir][0]);
          if(d[m]>d[c]+1){d[m]=d[c]+1;q.push(m);}
        });}
      dist[si]=d;
    });
    tiles[board.sources[0]].color=0;tiles[board.sources[1]].color=1;
    var tg=tiles.map(function(t,i){return i;}).filter(function(i){return tiles[i].type==="target";});
    tg.sort(function(a,b){return (dist[0][a]-dist[1][a])-(dist[0][b]-dist[1][b])||a-b;});
    tg.forEach(function(i,k){tiles[i].color=k<Math.ceil(tg.length/2)?0:1;});
  }
  if(modes.indexOf("oneway")>=0){
    // Arrow tiles (straight/elbow only, so one entry + one exit): water
    // may exit only in the arrow direction. Arrows point along the
    // solution route away from the springs, so the solution flows.
    var tree=bfs(),cand=[];
    tiles.forEach(function(t,i){
      if(t.locked||t.dirs.length!==2||tree.parent[i]<0)return;
      var px=tree.parent[i]%cols,py=(tree.parent[i]/cols)|0;
      var x=i%cols,y=(i/cols)|0,entry=-1;
      for(var d=0;d<4;d++)if(x+DIRS[d][0]===px&&y+DIRS[d][1]===py)entry=d;
      var exit=t.dirs[0]===entry?t.dirs[1]:t.dirs[0];
      cand.push({i:i,exit:exit});
    });
    shuffled(cand).slice(0,clamp(Math.round(n*0.16),6,16)).forEach(function(c){
      tiles[c.i].oneWay=(c.exit-tiles[c.i].solution+4)%4;
    });
  }
  if(modes.indexOf("frozen")>=0){
    // Numbered frozen pipes thaw in order: pipe k+1 unlocks once pipe k
    // is wet. Frozen pipes sit in separate branches (no frozen pipe is
    // an ancestor of another), so water can always be routed to the
    // next pipe in line — the order can never deadlock.
    var ft=bfs();
    function isAncestor(a,b){var c=b;while(c>=0){if(c===a)return true;c=ft.parent[c];}return false;}
    var fcand=shuffled(tiles.map(function(t,i){return i;}).filter(function(i){
      var t=tiles[i];
      return !t.locked&&plain(t)&&t.type!=="cross"&&t.type!=="source"&&!aligned(t);
    }));
    fcand.sort(function(a,b){return ft.depth[b]-ft.depth[a];});
    var want=clamp(Math.round(n/13),4,8),picked=[];
    for(var fi=0;fi<fcand.length&&picked.length<want;fi++){
      var idx=fcand[fi],ok=true;
      for(var fj=0;fj<picked.length;fj++)
        if(isAncestor(idx,picked[fj])||isAncestor(picked[fj],idx)){ok=false;break;}
      if(ok)picked.push(idx);
    }
    picked.sort(function(a,b){return ft.depth[a]-ft.depth[b]||a-b;});
    picked.forEach(function(i,k){tiles[i].frozen=k+1;tiles[i].thawed=k===0;});
  }
  if(modes.indexOf("leak")>=0){
    // Cracked pipes leak: water enters but cannot pass through until
    // the pipe is aligned exactly as in the solution; then it seals
    // and locks. Alternate-route alignments do not seal a crack.
    var lcand=shuffled(tiles.map(function(t,i){return i;}).filter(function(i){
      var t=tiles[i];
      return !t.locked&&plain(t)&&t.dirs.length>=2&&t.type!=="cross"&&!aligned(t);
    }));
    lcand.slice(0,clamp(Math.round(n/11),5,9)).forEach(function(i){
      tiles[i].leak=true;tiles[i].sealed=false;
    });
  }
  if(modes.indexOf("echo")>=0){
    // Paired pipes rotate together: tapping either turns both. Pairs
    // start the same number of taps from solved, so the pair is always
    // solvable as one unit; par counts each pair once.
    var ecand=shuffled(tiles.map(function(t,i){return i;}).filter(function(i){
      var t=tiles[i];
      return !t.locked&&plain(t)&&t.type!=="cross"&&t.type!=="source"&&
             t.type!=="target"&&t.type!=="straight";
    }));
    var wantPairs=clamp(Math.round(n/12),5,9),used={},pairs=[];
    for(var ei=0;ei<ecand.length&&pairs.length<wantPairs;ei++){
      var a=ecand[ei];if(used[a])continue;
      for(var ej=ei+1;ej<ecand.length;ej++){
        var b=ecand[ej];if(used[b])continue;
        var dist2=Math.abs((a%cols)-(b%cols))+Math.abs(((a/cols)|0)-((b/cols)|0));
        if(dist2>=4){used[a]=used[b]=true;pairs.push([a,b]);break;}
      }
    }
    pairs.forEach(function(pr,k){
      var taps=1+Math.floor(rand()*3);
      pr.forEach(function(i){
        tiles[i].echo=k;tiles[i].echoWith=i===pr[0]?pr[1]:pr[0];
        // Mirror controls tap counter-clockwise, so the pair must start
        // the same number of counter-clockwise taps from solved.
        tiles[i].rotation=mirror?(tiles[i].solution+taps)%4:(tiles[i].solution-taps+4)%4;
      });
    });
    if(flowState(board).solved&&pairs.length){ // never start solved
      pairs[0].forEach(function(i){tiles[i].rotation=(tiles[i].rotation+1)%4;});
    }
  }
  // Par = exact taps from the scrambled start to the stored solution,
  // counted under the active control rule (mirror taps counter-
  // clockwise; an echo pair is one unit).
  board.par=tiles.reduce(function(acc,t,i){
    if(t.echo!==undefined&&t.echoWith<i)return acc;
    return acc+(mirror?((t.rotation-t.solution+4)%4):((t.solution-t.rotation+4)%4));
  },0);
  // Tight move limit on every level above 10: planning beats tapping
  // everything. Slack shrinks as levels rise; precision-budget chunks
  // are tighter still. Undo counts as a move (see the undo handler).
  var slackRatio=modes.indexOf("budget")>=0?0.05
    :(level<=30?0.35:(level<=120?0.25:(level<=500?0.18:0.12)));
  board.moveLimit=board.par+Math.max(4,Math.ceil(board.par*slackRatio));
}
function openings(t){return BASE[t.type].map(function(d){return (d+t.rotation)%4;});}
function flowState(board){
  var modes=board.modes||modesForLevel(board.level||1);
  function bfs(seeds){
    var seen=new Array(board.cols*board.rows).fill(false);
    var q=seeds.slice();
    q.forEach(function(s){seen[s]=true;});
    while(q.length){var c=q.pop(),x=c%board.cols,y=(c/board.cols)|0;
      var tile=board.tiles[c];
      // Leak rule: an unsealed crack that is not aligned exactly as in
      // the solution lets water in but not through.
      if(tile.leak&&!tile.sealed&&
         openings(tile).slice().sort().join(",")!==tile.dirs.join(","))continue;
      openings(tile).forEach(function(d){
        // One-way rule: arrow tiles let water exit only along the arrow.
        if(tile.oneWay!==undefined&&d!==(tile.oneWay+tile.rotation)%4)return;
        var nx=x+DIRS[d][0],ny=y+DIRS[d][1];
        if(nx<0||ny<0||nx>=board.cols||ny>=board.rows)return;
        var m=ny*board.cols+nx;
        if(seen[m])return;
        if(openings(board.tiles[m]).indexOf((d+2)%4)>=0){seen[m]=true;q.push(m);}
      });
    }
    return seen;
  }
  var seen=bfs(board.sources||[board.source]); // twin springs seed both
  var wet=seen.filter(Boolean).length;
  // No-leak rule (level 11+): every opening must meet a matching
  // opening. A dangling opening leaks, and a leaking board is not
  // solved even when every tile is wet.
  var leaks=0;
  board.tiles.forEach(function(tile,i){
    var x=i%board.cols,y=(i/board.cols)|0;
    openings(tile).forEach(function(d){
      var nx=x+DIRS[d][0],ny=y+DIRS[d][1];
      if(nx<0||ny<0||nx>=board.cols||ny>=board.rows){leaks++;return;}
      if(openings(board.tiles[ny*board.cols+nx]).indexOf((d+2)%4)<0)leaks++;
    });
  });
  var solved=wet===seen.length&&((board.level||1)<=10||leaks===0),colorSeen=null;
  if(modes.indexOf("color")>=0){
    // Colour rule: every lotus must be reached by its own spring.
    colorSeen=[bfs([board.sources[0]]),bfs([board.sources[1]])];
    if(solved)board.tiles.forEach(function(t,i){
      if(t.type==="target"&&!colorSeen[t.color][i])solved=false;
    });
  }
  return {seen:seen,wet:wet,total:seen.length,solved:solved,leaks:leaks,colorSeen:colorSeen};
}
if(typeof module!=="undefined"&&module.exports){module.exports={generate:generate,flowState:flowState,WORLDS:WORLDS,gridSize:gridSize,modeForLevel:modeForLevel,modesForLevel:modesForLevel,ULT_PAIRS:ULT_PAIRS,ULT_MODES:ULT_MODES};return;}

/* ---------------- browser game ---------------- */
var CFG=window.AQUANOVA_CONFIG||{};
var I18N=window.AQUANOVA_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){return (I18N[k]||k);}
/* Ultimate mode names + short explanations, all five site languages.
   Built into the engine so every edition/page language shows them. */
var MODE_LANG=(lang||"en").slice(0,2);
if(["en","ar","fr","es","pt"].indexOf(MODE_LANG)<0)MODE_LANG="en";
var MODE_I18N={
 core:{name:{en:"No Leaks",ar:"بلا تسربات",fr:"Sans fuites",es:"Sin fugas",pt:"Sem vazamentos"},
  desc:{en:"Connect the spring to every lotus with NO leaks: every pipe opening must meet a matching opening. No hints from level 11 — plan within the move limit.",ar:"صِل الينبوع بكل زهرة لوتس دون أي تسرب: كل فتحة أنبوب يجب أن تقابل فتحة مطابقة. لا تلميحات من المستوى 11، فخطط ضمن حد الحركات.",fr:"Reliez la source à chaque lotus SANS fuites : chaque ouverture doit rencontrer une ouverture correspondante. Aucun indice dès le niveau 11 — planifiez dans la limite de coups.",es:"Conecta el manantial con cada loto SIN fugas: cada abertura debe encontrar una abertura coincidente. Sin pistas desde el nivel 11: planifica dentro del límite de movimientos.",pt:"Ligue a nascente a cada lótus SEM vazamentos: cada abertura deve encontrar uma abertura correspondente. Sem dicas a partir do nível 11 — planeje dentro do limite de movimentos."}},
 oneway:{name:{en:"One-Way Valves",ar:"صمامات أحادية الاتجاه",fr:"Valves à sens unique",es:"Válvulas unidireccionales",pt:"Válvulas de sentido único"},
  desc:{en:"Water exits arrow pipes only in the arrow direction.",ar:"الماء يخرج من أنابيب السهم في اتجاه السهم فقط.",fr:"L'eau ne sort des tuyaux fléchés que dans le sens de la flèche.",es:"El agua sale de las tuberías con flecha solo en esa dirección.",pt:"A água sai dos canos com seta apenas no sentido da seta."}},
 echo:{name:{en:"Echo Pairs",ar:"أزواج الصدى",fr:"Paires écho",es:"Parejas eco",pt:"Pares eco"},
  desc:{en:"Tapping a marked pipe also rotates its matching pair.",ar:"النقر على أنبوب مُعلَّم يُدير أيضًا زوجه المطابق.",fr:"Toucher un tuyau marqué fait aussi tourner son pair.",es:"Tocar una tubería marcada también gira su pareja.",pt:"Tocar num cano marcado também gira o seu par."}},
 frozen:{name:{en:"Frozen Thaw",ar:"ذوبان الجليد بالترتيب",fr:"Dégel ordonné",es:"Deshielo en orden",pt:"Degelo em ordem"},
  desc:{en:"Frozen pipes thaw in number order: wet one to free the next.",ar:"الأنابيب المتجمدة تذوب بالترتيب الرقمي: بلِّل واحدًا ليتحرر التالي.",fr:"Les tuyaux gelés dégèlent dans l'ordre : mouillez-en un pour libérer le suivant.",es:"Las tuberías heladas se descongelan en orden: moja una para liberar la siguiente.",pt:"Os canos congelados degelam por ordem: molhe um para libertar o seguinte."}},
 color:{name:{en:"Twin-Colour Springs",ar:"ينبوعان ملوّنان",fr:"Sources bicolores",es:"Manantiales bicolores",pt:"Nascentes bicolores"},
  desc:{en:"Blue lotus needs blue spring water, rose needs rose. Connect both springs.",ar:"اللوتس الأزرق يحتاج ماء الينبوع الأزرق، والوردي يحتاج الوردي. صِل الينبوعين.",fr:"Le lotus bleu exige la source bleue, le rose la source rose. Reliez les deux.",es:"El loto azul necesita el manantial azul y el rosa el rosa. Conecta ambos.",pt:"O lótus azul precisa da nascente azul e o rosa da rosa. Ligue as duas."}},
 leak:{name:{en:"Seal the Leaks",ar:"سدّ التسربات",fr:"Colmatez les fuites",es:"Sella las fugas",pt:"Vede os vazamentos"},
  desc:{en:"Cracked pipes block the flow until aligned exactly, then they seal and lock.",ar:"الأنابيب المتشققة تحبس الماء حتى تُحاذى بدقة، ثم تُسدّ وتُقفل.",fr:"Les tuyaux fissurés bloquent l'eau jusqu'à l'alignement exact, puis ils se scellent.",es:"Las tuberías agrietadas bloquean el agua hasta alinearlas exactamente; luego se sellan.",pt:"Os canos rachados bloqueiam a água até ao alinhamento exato; depois selam-se."}},
 budget:{name:{en:"Precision Budget",ar:"ميزانية الدقة",fr:"Budget de précision",es:"Presupuesto de precisión",pt:"Orçamento de precisão"},
  desc:{en:"A much tighter move limit: almost every tap must be right. Undo also counts as a move.",ar:"حدّ حركات أضيق بكثير: كل نقرة تقريبا يجب أن تكون صائبة. والتراجع يُحسب حركة أيضا.",fr:"Une limite de coups bien plus serrée : presque chaque toucher doit être juste. Annuler compte aussi comme un coup.",es:"Un límite de movimientos mucho más estricto: casi cada toque debe ser correcto. Deshacer también cuenta como movimiento.",pt:"Um limite de movimentos bem mais apertado: quase cada toque tem de ser certo. Desfazer também conta como movimento."}},
 mirror:{name:{en:"Mirror Controls",ar:"تحكّم معكوس",fr:"Commandes miroir",es:"Controles espejo",pt:"Controles espelhados"},
  desc:{en:"Every tap rotates counter-clockwise.",ar:"كل نقرة تُدير عكس اتجاه عقارب الساعة.",fr:"Chaque toucher tourne dans le sens inverse des aiguilles.",es:"Cada toque gira en sentido contrario a las agujas del reloj.",pt:"Cada toque gira no sentido contrário aos ponteiros do relógio."}}
};
var MODE_STATUS={
 movesLeft:{en:"Moves left: {a}",ar:"الحركات المتبقية: {a}",fr:"Coups restants : {a}",es:"Movimientos restantes: {a}",pt:"Movimentos restantes: {a}"},
 thawed:{en:"Thawed {a}/{b}",ar:"ذاب {a}/{b}",fr:"Dégelés {a}/{b}",es:"Descongeladas {a}/{b}",pt:"Degelados {a}/{b}"},
 sealed:{en:"Sealed {a}/{b}",ar:"سُدّ {a}/{b}",fr:"Scellées {a}/{b}",es:"Selladas {a}/{b}",pt:"Selados {a}/{b}"},
 matched:{en:"Lotus matched {a}/{b}",ar:"لوتس مطابق {a}/{b}",fr:"Lotus assortis {a}/{b}",es:"Lotos emparejados {a}/{b}",pt:"Lótus combinados {a}/{b}"},
 budgetFail:{en:"Out of moves!",ar:"انتهت الحركات!",fr:"Plus de coups !",es:"¡Sin movimientos!",pt:"Sem movimentos!"},
 budgetFailDesc:{en:"The move budget is spent. Undo the last move or restart the level.",ar:"نفدت ميزانية الحركات. تراجع عن آخر حركة أو أعد المستوى.",fr:"Le budget de coups est épuisé. Annulez le dernier coup ou recommencez.",es:"Se acabó el presupuesto. Deshaz el último movimiento o reinicia.",pt:"O orçamento acabou. Desfaça o último movimento ou reinicie."}
};
function modeText(mode,kind){var m=MODE_I18N[mode]||MODE_I18N.core;return m[kind][MODE_LANG]||m[kind].en;}
var RULE_I18N={
 hintLocked:{en:"Hints are only for the first 10 levels, while you learn the logic. From level 11 you solve on your own — plan before you tap!",ar:"التلميحات للمستويات العشرة الأولى فقط أثناء تعلم المنطق. من المستوى 11 تحل بنفسك، فخطط قبل أن تنقر!",fr:"Les indices sont réservés aux 10 premiers niveaux, le temps d'apprendre la logique. Dès le niveau 11, vous résolvez seul — planifiez avant de toucher !",es:"Las pistas son solo para los primeros 10 niveles, mientras aprendes la lógica. Desde el nivel 11 resuelves por tu cuenta: ¡planifica antes de tocar!",pt:"As dicas são só para os primeiros 10 níveis, enquanto aprende a lógica. A partir do nível 11 resolve sozinho — planeje antes de tocar!"},
 leaks:{en:"Leaks: {a}",ar:"التسربات: {a}",fr:"Fuites : {a}",es:"Fugas: {a}",pt:"Vazamentos: {a}"},
 start:{en:"Start level",ar:"ابدأ المستوى",fr:"Commencer",es:"Empezar",pt:"Começar"},
 rules:{en:"No leaks, no hints, tight move limit. Undo counts as a move.",ar:"بلا تسربات، بلا تلميحات، حد حركات ضيق. والتراجع يُحسب حركة.",fr:"Sans fuites, sans indices, limite de coups serrée. Annuler compte comme un coup.",es:"Sin fugas, sin pistas, límite estricto. Deshacer cuenta como movimiento.",pt:"Sem vazamentos, sem dicas, limite apertado. Desfazer conta como movimento."}
};
function ruleText(key,a){var s=(RULE_I18N[key]||{})[MODE_LANG]||"";return s.replace("{a}",a);}
function statusText(key,a,b){var s=(MODE_STATUS[key]||{})[MODE_LANG]||"";return s.replace("{a}",a).replace("{b}",b);}
var root=document.getElementById("aquanova-game");
if(!root)return;
var maxLevel=CFG.maxLevel||2, owner=!!CFG.ownerMode;
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0,seenRules:{}};
try{var saved=JSON.parse(localStorage.getItem(CFG.storageKey||"aquanova")||"null");if(saved)store=Object.assign(store,saved);}catch(e){}
function save(){try{localStorage.setItem(CFG.storageKey||"aquanova",JSON.stringify(store));}catch(e){}}
if(owner)store.unlocked=maxLevel;
store.level=Math.min(Math.max(1,store.level),maxLevel);
var board=null,moves=0,hintUsed=false,parBonus=0,challenge=false,undoStack=[],paused=false,started=false,won=false,celebrating=false,winTimer=null,celebrateAt=0,winHtml='',winLast=false;

root.style.setProperty("--accent",(CFG.colors||{}).accent||"#ffb703");
root.style.setProperty("--accent2",(CFG.colors||{}).accent2||"#14b8c4");
var pubLogo=CFG.publisherLogo===undefined?asset("publisher-logo.webp"):CFG.publisherLogo;
var pubHtml=pubLogo?'<img class="aq-pub-logo" src="'+pubLogo+'" alt="" width="40" height="40">':"";
root.innerHTML=
 '<div class="aq-splash" id="aq-splash"><img class="aq-splash-img" src="'+(CFG.logoImage||"")+'" alt="" width="480" height="600">'+
 '<div class="aq-splash-card"><h2 class="aq-title">'+(CFG.gameName||"AquaNova Flow")+'</h2>'+
 '<p class="aq-tag">'+(CFG.tagline||"")+'</p>'+(I18N.subtitle?'<p class="aq-subtitle">'+I18N.subtitle+'</p>':"")+
 (CFG.showPublisher?'<p class="aq-pub">'+pubHtml+'<span>'+t("by")+" "+(CFG.publisher||"")+"</span></p>":"")+
 '<button class="aq-btn aq-btn-main" id="aq-play" type="button">'+icon("play","aq-ic-lg")+t("play")+"</button>"+
 '<p class="aq-preview-note">'+(owner?t("ownerNote"):t("previewNote"))+"</p>"+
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
 '<div class="aq-mode" id="aq-mode" hidden><button class="aq-mode-name" id="aq-mode-name" type="button"></button>'+
 '<span class="aq-mode-status" id="aq-mode-status" hidden></span></div>'+
 '<div class="aq-board-wrap"><div class="aq-board" id="aq-board" role="grid" aria-label="'+(CFG.gameName||"")+'"></div></div>'+
 '<div class="aq-controls"><button class="aq-btn" id="aq-undo" type="button">'+icon("back","aq-back-ic")+t("undo")+'</button>'+
 '<button class="aq-btn" id="aq-hint" type="button">'+icon("hint")+t("hint")+' <span id="aq-hints"></span></button>'+
 '<button class="aq-btn" id="aq-restart" type="button">'+icon("restart")+t("restart")+"</button></div>"+
 '<div class="aq-winbar" id="aq-winbar" hidden></div>'+
 (owner?'<div class="aq-owner"><label>'+t("jump")+' <input id="aq-jump" type="number" min="1" max="'+maxLevel+'" value="1"></label><button class="aq-btn" id="aq-go" type="button">'+t("go")+'</button><span id="aq-owner-info"></span></div>':"")+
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
    ((board?board.level:store.level)>10?"":'<button class="aq-btn aq-btn-main" id="aq-buy-hints" type="button">'+icon("hint")+t("buyHints")+" · 60</button>")+
    ((board?board.level:store.level)>10?"":'<button class="aq-btn" id="aq-buy-par" type="button">'+icon("star")+t("parBonus")+" · 15</button>")+
    '<button class="aq-btn" id="aq-gem-coins" type="button">'+icon("gem")+t("gemCoins")+"</button>"+
    '<button class="aq-btn" id="aq-close" type="button">'+t("close")+"</button>");
  $("aq-close").onclick=closeCard;
  var bh=$("aq-buy-hints");if(bh)bh.onclick=function(){
    if(board&&board.level>10){showWallet(ruleText("hintLocked"));return;}
    if(store.coins<60){showWallet(t("notEnough"));return;}
    store.coins-=60;store.hints+=3;save();sfx("unlock");showWallet(t("gotHints"));};
  var bp=$("aq-buy-par");if(bp)bp.onclick=function(){
    if(board&&board.level>10){showWallet(ruleText("hintLocked"));return;}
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
var SCALES=[[262,294,330,392,440,523],[247,294,330,370,440,494],[262,311,349,392,466,523],[220,262,311,349,392,466]];
function musicTick(){
  if(paused||store.muted||!started)return;
  var scale=SCALES[(board?board.world:0)%4];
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
  if(!started||store.muted||paused||!audio()||window.AQUANOVA_ASSETS)return;
  var w=board?board.world:0;if(w===musicWorld&&musicSrc)return;
  loadBuf("music-world"+((w%16)+1)+".mp3").then(function(buf){ // 16 tracks; Ultimate worlds 17-34 cycle them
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
    if(mp3ok&&!window.AQUANOVA_ASSETS){playMusicMp3();if(musicSrc)return;}
    musicTick();
  },520);playMusicMp3();}
var SFXMAP={rotate:"sfx-rotate.mp3",locked:"sfx-error.mp3",flow:"sfx-flow.mp3",win:"sfx-win.mp3",hint:"sfx-hint.mp3",click:"sfx-click.mp3",connect:"sfx-connect.mp3",unlock:"sfx-unlock.mp3",tap:"sfx-tap.mp3"};
function sfx(name){
  if(!store.muted&&audio()&&!window.AQUANOVA_ASSETS&&SFXMAP[name]){
    loadBuf(SFXMAP[name]).then(function(buf){if(!buf||store.muted)return;
      var src=AC.createBufferSource(),g=AC.createGain();g.gain.value=0.8;
      src.buffer=buf;src.connect(g).connect(AC.destination);src.start();});
    if(mp3ok)return;
  }
  if(name==="rotate"){tone(520,0.09,"triangle",0.06);tone(780,0.07,"sine",0.04,0.03);}
  if(name==="locked")tone(180,0.12,"square",0.03);
  if(name==="flow")tone(880,0.18,"sine",0.05);
  if(name==="win")[523,659,784,1047].forEach(function(f,i){tone(f,0.5,"triangle",0.09,i*0.13);});
}

function asset(name){if(window.AQUANOVA_ASSETS&&window.AQUANOVA_ASSETS[name])return window.AQUANOVA_ASSETS[name];return (CFG.assetBase||"assets/")+name;}
function loadLevel(level){
  board=generate(level);moves=0;hintUsed=false;parBonus=0;undoStack=[];won=false;paused=false;celebrating=false;if(winTimer){clearTimeout(winTimer);winTimer=null;}var wb=$('aq-winbar');if(wb)wb.hidden=true;root.classList.remove('aq-celebrating');
  store.level=level;save();
  var world=WORLDS[board.world];
  $("aq-stage").style.backgroundImage="linear-gradient("+(world.tint||"rgba(6,24,36,.55),rgba(6,24,36,.72)")+"),url('"+asset(world.bg)+"')";
  $("aq-level").textContent=t("level")+" "+level+(owner?" / "+maxLevel:"");
  $("aq-world").textContent=(world.names[lang]||world.names.en);
  var modes=board.modes||[];
  root.dataset.mode=level>10?(modes.join("-")||"core"):"";
  var modeBar=$("aq-mode");
  if(level>10){
    // Clean play screen: only a compact rule chip + live status stay.
    // The full explanation shows before the level (brief card below)
    // and again briefly when the chip is tapped.
    modeBar.hidden=false;modeBar.className="aq-mode";
    $("aq-mode-name").textContent=(modes.length?modes:["core"]).map(function(m){return modeText(m,"name");}).join(" + ");
  }else modeBar.hidden=true;
  var hintBtn=$("aq-hint");
  if(level>10){
    hintBtn.classList.add("aq-hint-locked");hintBtn.setAttribute("aria-disabled","true");
    hintBtn.innerHTML=icon("lock")+t("hint");
  }else{
    hintBtn.classList.remove("aq-hint-locked");hintBtn.removeAttribute("aria-disabled");
    hintBtn.innerHTML=icon("hint")+t("hint")+' <span id="aq-hints"></span>';
  }
  var b=$("aq-board");
  b.style.gridTemplateColumns="repeat("+board.cols+",1fr)";
  b.style.aspectRatio=board.cols+"/"+board.rows;root.style.setProperty("--board-ratio",board.cols/board.rows);
  b.style.setProperty("--hue",(world.hue||0)+"deg");root.style.setProperty("--ui-hue",((world.hue||0)*0.6)+"deg");root.dataset.world=board.world+1;
  var btnName=world.btn||"btn-world1.webp";if(!window.AQUANOVA_ASSETS||window.AQUANOVA_ASSETS[btnName])root.style.setProperty("--btn-img","url('"+asset(btnName)+"')");
  b.innerHTML="";
  board.tiles.forEach(function(tile,i){
    var cell=document.createElement("button");
    cell.type="button";cell.className="aq-cell";cell.dataset.i=i;
    cell.setAttribute("aria-label",t("tile")+" "+(i+1));
    var pipeHtml=(tile.type==="source"||tile.type==="target")
      ? '<img class="aq-pipe aq-connector" src="'+asset("connector.webp")+'" alt="" draggable="false">'
        +'<img class="aq-body" src="'+asset(tile.type+"-body.webp")+'" alt="" draggable="false">'
      : '<img class="aq-pipe" src="'+asset(tile.type+".webp")+'" alt="" draggable="false">';
    var overlay="";
    if(tile.oneWay!==undefined)overlay+='<span class="aq-oneway" aria-hidden="true"></span>';
    if(tile.frozen)overlay+='<span class="aq-frost" aria-hidden="true"></span><span class="aq-frost-num">'+tile.frozen+"</span>";
    if(tile.leak)overlay+='<span class="aq-leak" aria-hidden="true"></span>';
    if(tile.echo!==undefined)overlay+='<span class="aq-echo aq-echo-'+(tile.echo%9)+'">'+["◆","●","▲","■","✦","⬟","♥","★","⬢"][tile.echo]+"</span>";
    if(tile.color!==undefined){cell.classList.add("aq-color-"+tile.color);overlay+='<span class="aq-color-ring" aria-hidden="true"></span>';}
    cell.innerHTML='<img class="aq-plate" src="'+asset("plate.webp")+'" alt="" draggable="false">'+pipeHtml+
      (tile.locked?'<img class="aq-valve" src="'+asset("valve.webp")+'" alt="" draggable="false">':"")+overlay;
    cell.addEventListener("click",function(){rotate(i);});
    b.appendChild(cell);
  });
  if(owner){$("aq-jump").value=level;$("aq-owner-info").textContent=board.cols+"×"+board.rows+" · par "+board.par+" · "+t("targets")+" "+board.targets+" · "+(modes.join("+")||"core");}
  hideOverlay();render();
  maybeBrief();
}
function briefHtml(){
  var modes=board.modes||[];
  var parts=(modes.length?modes:["core"]).map(function(m){
    return "<h3>"+modeText(m,"name")+"</h3><p>"+modeText(m,"desc")+"</p>";
  }).join("");
  return parts+"<p>"+ruleText("rules")+"</p>";
}
function maybeBrief(){
  if(board.level<=10||!started)return;
  var key=(board.modes||[]).join("+")||"core";
  store.seenRules=store.seenRules||{};
  if(store.seenRules[key])return;
  paused=true;
  showOverlay(briefHtml()+'<button class="aq-btn aq-btn-main" id="aq-brief-start" type="button">'+icon("play")+ruleText("start")+"</button>");
  $("aq-brief-start").onclick=function(){
    store.seenRules[key]=true;save();paused=false;hideOverlay();
  };
}
function render(){
  var flow=flowState(board);
  var modes=board.modes||[];
  // Mode progression: thaw the next frozen pipe once its predecessor is
  // wet; seal a cracked pipe once it is wet and aligned exactly.
  if(modes.indexOf("frozen")>=0){
    var byOrder={};
    board.tiles.forEach(function(tile,i){if(tile.frozen)byOrder[tile.frozen]=i;});
    Object.keys(byOrder).forEach(function(k){
      var tile=board.tiles[byOrder[k]];
      if(!tile.thawed&&flow.seen[byOrder[k-1]])tile.thawed=true;
    });
  }
  if(modes.indexOf("leak")>=0){
    board.tiles.forEach(function(tile,i){
      if(tile.leak&&!tile.sealed&&flow.seen[i]&&
         openings(tile).slice().sort().join(",")===tile.dirs.join(",")){
        tile.sealed=true;tile.locked=true;
        if(started&&moves>0)sfx("connect");
      }
    });
  }
  var cells=$("aq-board").children;
  board.tiles.forEach(function(tile,i){
    var cell=cells[i],pipe=cell.querySelector(".aq-pipe");
    pipe.style.transform="rotate("+(tile.rotation*90)+"deg)";
    cell.classList.toggle("wet",flow.seen[i]);
    if(flow.colorSeen){
      cell.classList.toggle("wet-a",flow.colorSeen[0][i]);
      cell.classList.toggle("wet-b",flow.colorSeen[1][i]);
    }
    if(tile.oneWay!==undefined){
      var arrow=cell.querySelector(".aq-oneway");
      if(arrow)arrow.style.transform="rotate("+(((tile.oneWay+tile.rotation)%4)*90)+"deg)";
    }
    if(tile.frozen)cell.classList.toggle("thawed",!!tile.thawed);
    if(tile.leak)cell.classList.toggle("sealed",!!tile.sealed);
    if(tile.type==="target"){var bd=cell.querySelector(".aq-body");var want=asset(flow.seen[i]?"target-wet.webp":"target-body.webp");if(bd&&bd.getAttribute("src")!==want)bd.src=want;}
    cell.classList.toggle("locked",tile.locked);
  });
  // Guidance gate: the flow percentage only teaches levels 1-10. After
  // that the capsule shows the leak count (state, not a hint: it never
  // says where the leaks are).
  if(board.level<=10){
    $("aq-flow").innerHTML='<img class="aq-ic aq-ic-sm" src="'+asset("source-body.webp")+'" alt=""> '+Math.round(flow.wet/flow.total*100)+"%";
  }else{
    $("aq-flow").textContent=ruleText("leaks",flow.leaks);
    $("aq-flow").classList.toggle("aq-leaks-ok",flow.leaks===0);
  }
  $("aq-moves").textContent=t("moves")+" "+moves+(board.moveLimit?" / "+board.moveLimit:"");
  var status=$("aq-mode-status");
  if(board.level>10&&status){
    var parts=[];
    if(board.moveLimit)parts.push(statusText("movesLeft",Math.max(0,board.moveLimit-moves)));
    if(modes.indexOf("frozen")>=0){
      var fr=board.tiles.filter(function(x){return x.frozen;});
      parts.push(statusText("thawed",fr.filter(function(x){return x.thawed;}).length,fr.length));
    }
    if(modes.indexOf("leak")>=0){
      var lk=board.tiles.filter(function(x){return x.leak;});
      parts.push(statusText("sealed",lk.filter(function(x){return x.sealed;}).length,lk.length));
    }
    if(modes.indexOf("color")>=0&&flow.colorSeen){
      var tg=board.tiles.map(function(x,i){return i;}).filter(function(i){return board.tiles[i].type==="target";});
      parts.push(statusText("matched",tg.filter(function(i){return flow.colorSeen[board.tiles[i].color][i];}).length,tg.length));
    }
    status.textContent=parts.join(" · ");status.hidden=!parts.length;
    status.classList.toggle("aq-mode-danger",!!board.moveLimit&&board.moveLimit-moves<=5);
  }
  var hintsEl=$("aq-hints");if(hintsEl)hintsEl.textContent="("+store.hints+")";
  refreshWallet();
  $("aq-sound").innerHTML=icon(store.muted?"sound-off":"sound-on");
  return flow;
}
function snapshotTiles(indices){
  return indices.map(function(i){
    var tile=board.tiles[i];
    return {i:i,rotation:tile.rotation,locked:tile.locked,sealed:tile.sealed};
  });
}
function budgetFail(){
  paused=true;sfx("locked");
  showOverlay("<h3>"+statusText("budgetFail")+"</h3><p>"+statusText("budgetFailDesc")+"</p>"+
    '<button class="aq-btn aq-btn-main" id="aq-budget-undo" type="button">'+icon("back","aq-back-ic")+t("undo")+"</button>"+
    '<button class="aq-btn" id="aq-budget-retry" type="button">'+icon("restart")+t("restart")+"</button>");
  $("aq-budget-undo").onclick=function(){
    paused=false;hideOverlay();
    var u=undoStack.pop();
    if(u){u.tiles.forEach(function(s){var tile=board.tiles[s.i];tile.rotation=s.rotation;tile.locked=s.locked;tile.sealed=s.sealed;});moves=u.moves;}
    render();
  };
  $("aq-budget-retry").onclick=function(){paused=false;loadLevel(board.level);};
}
function rotate(i){
  if(paused||won||!started)return;
  var tile=board.tiles[i],modes=board.modes||[];
  if(tile.frozen&&!tile.thawed){
    sfx("locked");
    var cell=$("aq-board").children[i];
    cell.classList.remove("shake");void cell.offsetWidth;cell.classList.add("shake");
    return;
  }
  if(tile.locked||tile.type==="cross"){sfx("locked");return;}
  var affected=[i];
  if(tile.echo!==undefined)affected.push(tile.echoWith);
  undoStack.push({tiles:snapshotTiles(affected),moves:moves});
  var delta=modes.indexOf("mirror")>=0?3:1;
  affected.forEach(function(j){
    board.tiles[j].rotation=(board.tiles[j].rotation+delta)%4;
  });
  moves++;sfx("rotate");
  var flow=render();
  if(flow.solved)win();
  else if(board.moveLimit&&moves>=board.moveLimit)budgetFail();
}
function win(){
  won=true;sfx("win");
  var parEff=board.par+parBonus;
  var stars=moves<=parEff+1?3:(moves<=Math.ceil(parEff*1.18)+2?2:1);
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
    "<h3>"+t("wellDone")+"</h3><p>"+t("moves")+": "+moves+" · "+t("par")+": "+board.par+"</p>"+
    '<p class="aq-reward">'+rewardText(winReward)+"</p>"+
    (challengeReward?'<p class="aq-reward">'+icon("calendar","aq-ic-sm")+" "+t("dailyChallenge")+" "+rewardText(challengeReward)+"</p>":"")+
    (chestReward?'<p class="aq-reward">'+icon("chest","aq-ic-sm")+" "+t("bonusChest")+" "+rewardText(chestReward)+"</p>":"")+
    (achReady().length?'<p class="aq-reward">'+icon("trophy","aq-ic-sm")+" "+t("achReady")+"</p>":"");
  if(last&&!owner){
    html+="<p>"+t("previewEnd")+"</p>"+
      '<a class="aq-btn aq-btn-main" href="#editions">'+t("seeEditions")+"</a>"+
      '<button class="aq-btn" id="aq-again" type="button">'+t("playAgain")+"</button>";
  }else if(last){
    html+="<p>"+t("ownerEnd")+"</p>"+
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
function showOverlay(html){$("aq-card").innerHTML=html;var ov=$("aq-overlay"),ow=WORLDS[board?board.world:0];ov.style.backgroundImage="linear-gradient("+(ow.tint||"rgba(6,24,36,.55),rgba(6,24,36,.72)")+"),url('"+asset(ow.bg)+"')";ov.style.backgroundSize="cover";ov.style.backgroundPosition="center";ov.hidden=false;}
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
$("aq-undo").onclick=function(){
  if(paused||won||!undoStack.length)return;
  var u=undoStack.pop();
  u.tiles.forEach(function(s){var tile=board.tiles[s.i];tile.rotation=s.rotation;tile.locked=s.locked;tile.sealed=s.sealed;});
  // Teaching levels refund the move; from 11 undo itself costs a move,
  // so it cannot be used to probe the board for free.
  moves=board.level>10?moves+1:u.moves;
  var flow=render();
  if(flow.solved)win();
  else if(board.moveLimit&&moves>=board.moveLimit)budgetFail();
};
$("aq-restart").onclick=function(){if(started)loadLevel(board.level);};
$("aq-mode-name").onclick=function(){
  if(paused||won||!board||board.level<=10)return;
  paused=true;
  showOverlay(briefHtml()+'<button class="aq-btn aq-btn-main" id="aq-brief-close" type="button">'+t("close")+"</button>");
  var timer=setTimeout(function(){if(paused){paused=false;hideOverlay();}},6000);
  $("aq-brief-close").onclick=function(){clearTimeout(timer);paused=false;hideOverlay();};
};
$("aq-hint").onclick=function(){
  if(paused||won)return;
  if(board.level>10){
    paused=true;sfx("locked");
    showOverlay(icon("lock","aq-big-ic")+"<h3>"+t("hint")+"</h3><p>"+ruleText("hintLocked")+"</p>"+
      '<button class="aq-btn aq-btn-main" id="aq-hint-close" type="button">'+t("close")+"</button>");
    $("aq-hint-close").onclick=function(){paused=false;hideOverlay();};
    return;
  }
  if(store.hints<=0){showWallet(t("notEnough"));return;}
  var wrong=board.tiles.map(function(tile,i){return i;}).filter(function(i){
    var tile=board.tiles[i];
    if(tile.locked)return false;
    if(tile.frozen&&!tile.thawed)return false;
    return openings(tile).slice().sort().join(",")!==tile.dirs.join(",");
  });
  if(!wrong.length)return;
  var flowNow=flowState(board);
  var frontier=wrong.filter(function(i){
    var x=i%board.cols,y=(i/board.cols)|0;
    return DIRS.some(function(d){var nx=x+d[0],ny=y+d[1];
      return nx>=0&&ny>=0&&nx<board.cols&&ny<board.rows&&flowNow.seen[ny*board.cols+nx];});
  });
  var i=(frontier.length?frontier:wrong)[0];
  var affected=[i];
  if(board.tiles[i].echo!==undefined)affected.push(board.tiles[i].echoWith);
  undoStack.push({tiles:snapshotTiles(affected),moves:moves});
  var delta=(board.tiles[i].solution-board.tiles[i].rotation+4)%4;
  affected.forEach(function(j){
    board.tiles[j].rotation=(board.tiles[j].rotation+delta)%4;
  });
  if(board.moveLimit)moves++;
  store.hints--;save();hintUsed=true;sfx("flow");
  var cell=$("aq-board").children[i];cell.classList.add("hinted");
  setTimeout(function(){cell.classList.remove("hinted");},1800);
  var flow=render();
  if(flow.solved)win();
  else if(board.moveLimit&&moves>=board.moveLimit)budgetFail();
};
if(owner)$("aq-go").onclick=function(){
  var v=Math.min(maxLevel,Math.max(1,parseInt($("aq-jump").value,10)||1));
  started=true;$("aq-splash").hidden=true;$("aq-stage").hidden=false;loadLevel(v);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
