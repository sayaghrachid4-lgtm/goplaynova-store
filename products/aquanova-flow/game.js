/* AquaNova Flow — pipe puzzle engine.
   Deterministic level generation: every level number always builds the same
   solvable board. 30 levels per world; identity changes every world.
   Standard edition = 120 levels / 4 worlds. Extended = 480 / 16 worlds. */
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
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gridSize(level){
  var w=Math.floor((level-1)/30), i=(level-1)%30;
  if(level<=5)return [3,4];
  if(level<=15)return [4,5];
  var table=[[5,6],[5,6],[5,7],[5,7],[6,7],[6,7],[6,8],[6,8],[6,8],[7,8],[7,8],[7,8],[7,9],[7,9],[7,9],[7,9],[7,9]];
  var a=table[Math.min(w,15)], b=table[Math.min(w+1,16)];
  return i<15?a:b;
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
  return {level:level,world:0,cols:3,rows:4,tiles:tiles,source:0,
          par:level===1?4:5,targets:level===1?1:2};
}
function generate(level){
  if(level<=2)return tutorial(level);
  var w=Math.floor((level-1)/30), size=gridSize(level), cols=size[0], rows=size[1];
  var rand=rng(level*2654435761+97), n=cols*rows;
  var inTree=new Array(n).fill(false), conn=[]; for(var k=0;k<n;k++)conn.push([]);
  var start=Math.floor(rand()*n); inTree[start]=true; var count=1;
  var branchBias=Math.min(0.85,0.15+w*0.07+((level-1)%30)*0.008); // more tees later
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
  var targetSet={}; leaves.filter(function(c){return c!==source;}).slice(0,Math.min(6,3+w)).forEach(function(c){targetSet[c]=true;});
  var tiles=[];
  for(var i3=0;i3<n;i3++){
    var dirs=conn[i3].slice().sort(), type;
    if(i3===source)type="source";
    else if(targetSet[i3])type="target";
    else if(dirs.length===1)type="end";
    else if(dirs.length===2)type=(Math.abs(dirs[0]-dirs[1])===2)?"straight":"elbow";
    else if(dirs.length===3)type="tee"; else type="cross";
    var sol=0;
    for(var r=0;r<4;r++){var mapped=BASE[type].map(function(d){return (d+r)%4;}).sort().join(",");
      if(mapped===dirs.join(",")){sol=r;break;}}
    tiles.push({type:type,solution:sol,rotation:sol,locked:false,dirs:dirs});
  }
  // locked valves: introduced level 16, growing share in extended worlds
  var lockCount=0;
  if(level>=16) lockCount=Math.min(Math.floor(n*0.18),1+Math.floor((level-16)/18));
  var lockable=tiles.map(function(t,i){return i;}).filter(function(i){return tiles[i].type!=="source"&&tiles[i].type!=="cross";});
  for(var L=0;L<lockCount&&lockable.length;L++){
    var idx=lockable.splice(Math.floor(rand()*lockable.length),1)[0];
    tiles[idx].locked=true;
  }
  // scramble (never leave the board solved, keep a fair minimum distance)
  var par=0;
  var rotatable=tiles.map(function(t,i){return i;}).filter(function(i){return !tiles[i].locked&&tiles[i].type!=="cross";});
  for(var s2=rotatable.length-1;s2>0;s2--){var j=Math.floor(rand()*(s2+1));var tmp=rotatable[s2];rotatable[s2]=rotatable[j];rotatable[j]=tmp;}
  var scrambleFrac=Math.min(1,0.45+level*0.03);
  var scrambleCount=Math.max(3,Math.round(rotatable.length*scrambleFrac));
  var scrambleSet={};rotatable.slice(0,scrambleCount).forEach(function(i){scrambleSet[i]=true;});
  tiles.forEach(function(t,i){
    if(!scrambleSet[i]){t.rotation=t.solution;return;}
    var roll=rand();var off=level<=10?3:(roll<0.55?3:(roll<0.88?2:1));
    if(t.type==="straight"&&off===2)off=3;
    t.rotation=(t.solution+off)%4;
    par+=(t.solution-t.rotation+4)%4;
  });
  return {level:level,world:w,cols:cols,rows:rows,tiles:tiles,source:source,par:par,
          targets:Object.keys(targetSet).length};
}
function openings(t){return BASE[t.type].map(function(d){return (d+t.rotation)%4;});}
function flowState(board){
  var seen=new Array(board.cols*board.rows).fill(false), q=[board.source];
  seen[board.source]=true;
  while(q.length){var c=q.pop(),x=c%board.cols,y=(c/board.cols)|0;
    openings(board.tiles[c]).forEach(function(d){
      var nx=x+DIRS[d][0],ny=y+DIRS[d][1];
      if(nx<0||ny<0||nx>=board.cols||ny>=board.rows)return;
      var m=ny*board.cols+nx;
      if(seen[m])return;
      if(openings(board.tiles[m]).indexOf((d+2)%4)>=0){seen[m]=true;q.push(m);}
    });
  }
  var wet=seen.filter(Boolean).length;
  return {seen:seen,wet:wet,total:seen.length,solved:wet===seen.length};
}
if(typeof module!=="undefined"&&module.exports){module.exports={generate:generate,flowState:flowState,WORLDS:WORLDS,gridSize:gridSize};return;}

/* ---------------- browser game ---------------- */
var CFG=window.AQUANOVA_CONFIG||{};
var I18N=window.AQUANOVA_I18N||{};
var lang=document.documentElement.lang||"en";
function t(k){return (I18N[k]||k);}
var root=document.getElementById("aquanova-game");
if(!root)return;
var maxLevel=CFG.maxLevel||2, owner=!!CFG.ownerMode;
var store={level:1,unlocked:1,stars:{},muted:false,coins:50,gems:5,hints:5,streak:0,lastClaim:"",lastSeen:"",ach:{},wins:0,perfect:0,chests:0,dailyDone:"",dailyWins:0,challengeLevel:0};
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
  loadBuf("music-world"+(w+1)+".mp3").then(function(buf){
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
  $("aq-stage").style.backgroundImage="linear-gradient(rgba(6,24,36,.55),rgba(6,24,36,.72)),url('"+asset(world.bg)+"')";
  $("aq-level").textContent=t("level")+" "+level+(owner?" / "+maxLevel:"");
  $("aq-world").textContent=(world.names[lang]||world.names.en);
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
    cell.innerHTML='<img class="aq-plate" src="'+asset("plate.webp")+'" alt="" draggable="false">'+pipeHtml+
      (tile.locked?'<img class="aq-valve" src="'+asset("valve.webp")+'" alt="" draggable="false">':"");
    cell.addEventListener("click",function(){rotate(i);});
    b.appendChild(cell);
  });
  if(owner){$("aq-jump").value=level;$("aq-owner-info").textContent=board.cols+"×"+board.rows+" · par "+board.par+" · "+t("targets")+" "+board.targets;}
  hideOverlay();render();
}
function render(){
  var flow=flowState(board);
  var cells=$("aq-board").children;
  board.tiles.forEach(function(tile,i){
    var cell=cells[i],pipe=cell.querySelector(".aq-pipe");
    pipe.style.transform="rotate("+(tile.rotation*90)+"deg)";
    cell.classList.toggle("wet",flow.seen[i]);
    if(tile.type==="target"){var bd=cell.querySelector(".aq-body");var want=asset(flow.seen[i]?"target-wet.webp":"target-body.webp");if(bd&&bd.getAttribute("src")!==want)bd.src=want;}
    cell.classList.toggle("locked",tile.locked);
  });
  $("aq-flow").innerHTML='<img class="aq-ic aq-ic-sm" src="'+asset("source-body.webp")+'" alt=""> '+Math.round(flow.wet/flow.total*100)+"%";
  $("aq-moves").textContent=t("moves")+" "+moves;
  $("aq-hints").textContent="("+store.hints+")";refreshWallet();
  $("aq-sound").innerHTML=icon(store.muted?"sound-off":"sound-on");
  return flow;
}
function rotate(i){
  if(paused||won||!started)return;
  var tile=board.tiles[i];
  if(tile.locked||tile.type==="cross"){sfx("locked");return;}
  undoStack.push({i:i,rotation:tile.rotation,moves:moves});
  tile.rotation=(tile.rotation+1)%4;moves++;sfx("rotate");
  var flow=render();
  if(flow.solved)win();
}
function win(){
  won=true;sfx("win");
  var parEff=board.par+parBonus;
  var stars=moves<=parEff+2?3:(moves<=parEff*1.5+4?2:1);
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
function showOverlay(html){$("aq-card").innerHTML=html;var ov=$("aq-overlay");ov.style.backgroundImage="url('"+asset(WORLDS[board?board.world:0].bg)+"')";ov.style.backgroundSize="cover";ov.style.backgroundPosition="center";ov.hidden=false;}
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
  var u=undoStack.pop();board.tiles[u.i].rotation=u.rotation;moves=u.moves;render();
};
$("aq-restart").onclick=function(){if(started)loadLevel(board.level);};
$("aq-hint").onclick=function(){
  if(paused||won)return;if(store.hints<=0){showWallet(t("notEnough"));return;}
  var wrong=board.tiles.map(function(tile,i){return i;}).filter(function(i){
    var tile=board.tiles[i];
    if(tile.locked)return false;
    return openings(tile).slice().sort().join(",")!==tile.dirs.join(",");
  });
  if(!wrong.length)return;
  var flowNow=flowState(board);
  var frontier=wrong.filter(function(i){
    var x=i%board.cols,y=(i/board.cols)|0;
    return DIRS.some(function(d){var nx=x+d[0],ny=y+d[1];
      return nx>=0&&ny>=0&&nx<board.cols&&ny<board.rows&&flowNow.seen[ny*board.cols+nx];});
  });
  var i=(frontier.length?frontier:wrong)[0];undoStack.push({i:i,rotation:board.tiles[i].rotation,moves:moves});
  board.tiles[i].rotation=board.tiles[i].solution;store.hints--;save();hintUsed=true;sfx("flow");
  var cell=$("aq-board").children[i];cell.classList.add("hinted");
  setTimeout(function(){cell.classList.remove("hinted");},1800);
  var flow=render();if(flow.solved)win();
};
if(owner)$("aq-go").onclick=function(){
  var v=Math.min(maxLevel,Math.max(1,parseInt($("aq-jump").value,10)||1));
  started=true;$("aq-splash").hidden=true;$("aq-stage").hidden=false;loadLevel(v);
};
$("aq-board").addEventListener("click",function(){if(celebrating&&!paused&&Date.now()-celebrateAt>700)showWinCard();});
root.addEventListener("contextmenu",function(e){e.preventDefault();});
document.addEventListener("visibilitychange",function(){if(document.hidden&&started&&!won)pauseGame();});
})();
