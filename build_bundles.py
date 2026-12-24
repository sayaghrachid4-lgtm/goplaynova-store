#!/usr/bin/env python3
"""Bundle customization page, 5 independent languages (Rachid 2026-12-17).
One page, edition chosen at top (never mixed), search/filter, game name
links to its preview, any count >= 10, live clear pricing, progress bar,
pick-best, saved selection, email with every detail + 1-7 day message.
Buy/send unlocks automatically by catalogue size (bundles.py)."""
import os, json
import header as H
import bundles as B
ROOT = os.path.dirname(os.path.abspath(__file__))
LANGS = {'en': ('ltr', ''), 'ar': ('rtl', 'ar/'), 'fr': ('ltr', 'fr/'),
         'es': ('ltr', 'es/'), 'pt': ('ltr', 'pt/')}

CSS = """
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b1020;color:#eef1ff;line-height:1.6}
main{max-width:1080px;margin:auto;padding:24px 20px 48px}
.hero{text-align:center;padding:28px 16px;background:linear-gradient(135deg,#1b2450,#3a1c71);border-radius:24px}
html[data-theme=light] .hero{background:linear-gradient(135deg,#dbe7ff,#eadcff)}
h1{font-size:clamp(28px,6vw,44px);margin:0 0 10px;line-height:1.25}
.hero p{max-width:760px;margin:8px auto;color:#dbe2ff}
html[data-theme=light] .hero p{color:#33437a}
h2{display:flex;align-items:center;justify-content:center;gap:14px;text-align:center;margin:40px 0 16px;font-size:26px}
h2::before,h2::after{content:'— ◆ —';color:#ffb703;font-size:13px;letter-spacing:2px;white-space:nowrap}
html[data-theme=light] h2::before,html[data-theme=light] h2::after{color:#b45309}
@media(max-width:640px){h2{font-size:clamp(11.5px,3.7vw,20px);gap:6px;white-space:nowrap}h2::before,h2::after{content:'—◆—';font-size:10px;letter-spacing:0}}
.card{background:#151c38;border:1px solid #26305c;border-radius:18px;padding:20px;text-align:center}
.card p{color:#c4cdf5}
html[data-theme=light] .card{background:#fff;border-color:#d7e0f2}
html[data-theme=light] .card p{color:#3d4c7a}
.note{color:#aeb9e8;font-size:14px;text-align:center}
html[data-theme=light] .note{color:#4a5a8c}
.tierpick{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:18px 0}
.tierbtn{cursor:pointer;border:2px solid #33407c;background:#151c38;color:#eef1ff;border-radius:18px;padding:16px;font-size:16px;font-weight:900;text-align:center}
.tierbtn small{display:block;font-weight:600;color:#aeb9e8;margin-top:6px;font-size:13px}
.tierbtn.on{border-color:#ffb703;background:#2a2150;box-shadow:0 0 0 3px rgba(255,183,3,.35)}
html[data-theme=light] .tierbtn{background:#fff;color:#14204a;border-color:#d7e0f2}
html[data-theme=light] .tierbtn small{color:#4a5a8c}
html[data-theme=light] .tierbtn.on{background:#fff7e0;border-color:#f59e0b}
.tools{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:14px 0}
.tools input{flex:1 1 220px;max-width:420px;padding:11px 16px;font-size:16px;border-radius:999px;border:1px solid #33407c;background:#151c38;color:#eef1ff;text-align:center}
html[data-theme=light] .tools input{background:#fff;color:#14204a;border-color:#d7e0f2}
.fchip{cursor:pointer;border:1px solid #33407c;background:#1d2750;color:#dbe2ff;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:700}
.fchip.on{background:#ffb703;color:#1a1400;border-color:#ffb703}
html[data-theme=light] .fchip{background:#eef2ff;color:#14204a;border-color:#d7e0f2}
html[data-theme=light] .fchip.on{background:#ffb703;color:#1a1400}
.nowstrip{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;margin:14px 0}.nowstrip a{display:block;text-align:center;text-decoration:none;color:inherit;font-weight:800}.nowstrip img{width:100%;height:auto;border-radius:16px;display:block}.nowbox{border:2px solid #ffb703;border-radius:20px;padding:18px;margin:22px 0;background:rgba(255,183,3,.08)}.nowbox h2{margin-top:0}.glist{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.gitem{display:flex;gap:12px;align-items:center;background:#151c38;border:2px solid #26305c;border-radius:18px;padding:12px;text-align:start}
.gitem.sel{border-color:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.3)}
html[data-theme=light] .gitem{background:#fff;border-color:#d7e0f2}
.gitem img{width:64px;height:64px;border-radius:14px;object-fit:cover;flex:none}
.gitem .gn{font-weight:900;color:inherit;text-decoration:none}
.gitem .gn:hover{color:#ffb703;text-decoration:underline}
.gitem .gp{color:#ffb703;font-weight:900}
html[data-theme=light] .gitem .gp{color:#b45309}
.gitem label{margin-inline-start:auto;display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:800}
.gitem input[type=checkbox]{width:26px;height:26px;accent-color:#22c55e;cursor:pointer}
.progress{height:18px;border-radius:999px;background:#1d2750;border:1px solid #33407c;overflow:hidden;margin:10px 0}
html[data-theme=light] .progress{background:#e3ebff;border-color:#d7e0f2}
.progress i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22c55e,#ffb703);border-radius:999px;transition:width .3s}
.summary{position:sticky;bottom:12px;z-index:50;background:#151c38;border:2px solid #ffb703;border-radius:20px;padding:18px;text-align:center;box-shadow:0 18px 44px rgba(0,0,0,.45);margin-top:22px}
html[data-theme=light] .summary{background:#fff}
.summary .row{display:flex;justify-content:center;gap:22px;flex-wrap:wrap;align-items:center}
.summary .lbl{font-size:13px;color:#aeb9e8;font-weight:700}
html[data-theme=light] .summary .lbl{color:#4a5a8c}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:16px 0}
.fields input{width:100%;padding:12px 16px;font-size:16px;border-radius:14px;border:1px solid #33407c;background:#151c38;color:#eef1ff}
html[data-theme=light] .fields input{background:#fff;color:#14204a;border-color:#d7e0f2}
#sentmsg{hidden}
.okmsg{background:#12351f;border:1px solid #22c55e;color:#bbf7d0;border-radius:16px;padding:16px;font-weight:700;text-align:center;margin-top:14px}
html[data-theme=light] .okmsg{background:#dcfce7;color:#14532d}
""" + B.CSS + H.CSS + H.LIGHT

def page(code):
    direction, path = LANGS[code]
    t = B.T[code]
    alt = ''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{p}bundles/">'
                  for c, (_, p) in LANGS.items())
    cards = ''.join(B.tier_card(code, path, tier) for tier in B.TIERS)
    rows = ''.join(f'<tr><td>{a}</td><td><b>{b}</b></td></tr>' for a, b in t['table'])
    tierbtns = ''.join(
        f'<button type="button" class="tierbtn" data-tier="{tier}">{t["tiers"][tier][0]}'
        f'<small>{t["tiers"][tier][1]}</small></button>' for tier in B.TIERS)
    items = ''.join(
        f'<div class="gitem" data-slug="{g["slug"]}" data-cat="{g["cat"]}" data-name="{g["name"].lower()}">'
        f'<img src="/assets/products/{g["slug"]}-thumb.webp" width="128" height="128" alt="{g["name"]}" loading="lazy">'
        f'<div><a class="gn" href="/{path}products/{g["slug"]}/#preview" target="_blank" rel="noopener">{g["name"]}</a>'
        f'<div><a href="/{path}products/{g["slug"]}/#preview" target="_blank" rel="noopener">▶ {t["preview_game"]}</a></div>'
        f'<div class="gp" data-price></div></div>'
        f'<label><input type="checkbox" data-pick="{g["slug"]}"></label></div>'
        for g in B.GAMES)
    cats = ''.join(f'<button type="button" class="fchip" data-f="{c}">{t.get(c, c)}</button>'
                   for c in dict.fromkeys(g['cat'] for g in B.GAMES))
    strip = ''.join(
        f'<a href="/{path}products/{g["slug"]}/#preview" target="_blank" rel="noopener"><img src="/assets/products/{g["slug"]}-thumb.webp" width="256" height="256" alt="{g["name"]}" loading="lazy">{g["name"]}<br>▶ {t["preview_game"]}</a>'
        for g in B.GAMES)
    data = json.dumps(dict(games=B.GAMES, levels=B.LEVELS, unlock=B.UNLOCK, tier_discounts=B.TIER_DISCOUNTS,
                           custom_over=B.CUSTOM_OVER, custom_pct=B.CUSTOM_PCT,
                           t={k: t[k] for k in ('selected','need','next_tier','top_tier','locked',
                                                'save','copied','sent_msg','req_email','per_game','levels_word',
                                                'mail_subject','mail_tier','mail_games','mail_count',
                                                'mail_original','mail_discount','mail_final','target_msg','sort_name','sort_price',
                                                'mail_name','mail_email','prep')},
                           tiernames={k: v[0] for k, v in t['tiers'].items()}), ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{direction}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t['title']}</title><meta name="description" content="{t['desc']}">
<link rel="canonical" href="https://store.goplaynova.com/{path}bundles/">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/bundles/">
<meta property="og:type" content="website"><meta property="og:title" content="{t['title']}">
<meta property="og:description" content="{t['desc']}"><meta property="og:url" content="https://store.goplaynova.com/{path}bundles/">
<meta name="keywords" content="HTML5 game bundle, buy game bundle, game source code bundle, rebrandable games bundle, puzzle games bundle discount">
<meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="GoPlayNova Store">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0b1020">
{H.THEME_INIT}{H.lang_init(code, path, 'bundles/')}{H.FAVICON}<style>{CSS}</style></head><body>
{H.header(code, path, 'bundles/')}
<main>
<p class="crumb"><a href="/{path}"><img src="/assets/ui/store-logo.webp?v={H.V['store-logo']}" width="26" height="26" alt=""><span class="arr">←</span>{H.RELATED[code]['home']}</a></p>
<section class="hero"><p><span class="launchbadge">{t['launch']}</span></p>
<h1>{t['h1']}</h1><p><b>{t['sub']}</b></p><p>{t['intro']}</p></section>
<section class="nowbox"><h2>{t['now_h'].format(c=len(B.GAMES))}</h2><p class="note">{t['now_note']}</p>
<div class="nowstrip">{strip}</div>
<p style="text-align:center"><a class="bbtn" style="display:inline-block;text-decoration:none" href="#build">{t['now_btn']}</a></p></section>

<h2>{t['home_h']}</h2>
<section class="bgrid">{cards}</section>

<h2>{t['table_h']}</h2>
<table class="dtable">{rows}</table>
<p class="note">{t['table_note']}</p>

<h2 id="build">{t['pick_h']}</h2>
<p class="note">{t['pick_sub']}</p><p class="locknote" id="locknote2"></p>
<div class="tierpick" id="tierpick">{tierbtns}</div>
<div class="tools">
<input id="bsearch" type="search" placeholder="{t['search']}" aria-label="{t['search']}">
<button type="button" class="fchip on" data-f="all">{t['all']}</button>
{cats}
<button type="button" class="fchip" id="bestbtn">{t['best']}</button>
<button type="button" class="fchip" id="clearbtn">{t['clear']}</button>
</div>
<div class="tools">
<button type="button" class="fchip" id="sortbtn">{t['sort_name']}</button>
<button type="button" class="fchip" id="onlysel">{t['only_sel']}</button>
<button type="button" class="fchip" id="selall">{t['sel_all']}</button>
<span class="note" style="margin:0">{t['target_h']}:</span>
<button type="button" class="fchip tchip on" data-target="10">10</button>
<button type="button" class="fchip tchip" data-target="50">50</button>
<button type="button" class="fchip tchip" data-target="100">100</button>
<input id="targetn" type="number" min="10" max="1000" value="10" style="flex:0 1 90px" aria-label="{t['target_h']}">
</div>
<section class="glist" id="glist">{items}</section>

<div class="summary" id="summary">
<p id="selcount" style="font-weight:900;margin:0"></p>
<div class="progress" aria-hidden="true"><i id="progbar"></i></div>
<p class="note" id="progmsg" style="margin:0 0 4px"></p><p class="note" id="targetmsg" style="margin:0 0 10px"></p>
<div class="row">
<div><div class="lbl">{t['original']}</div><div class="oldprice" id="oldp">$0</div></div>
<div><div class="lbl">{t['discount']}</div><span class="savecap" id="savecap">{t['save'].format(p=0)}</span></div>
<div><div class="lbl">{t['final']}</div><div class="newprice" id="newp">$0</div></div>
</div>
<div class="fields">
<input id="bname" type="text" placeholder="{t['name']}" autocomplete="name">
<input id="bemail" type="email" placeholder="{t['email']}" autocomplete="email">
</div>
<button type="button" class="bbtn" id="sendbtn">{t['send']}</button>
<button type="button" class="bbtn" id="copybtn" style="background:linear-gradient(135deg,#0f766e,#22c55e);color:#fff">{t['copy']}</button>
<p class="locknote" id="locknote"></p>
<p class="note">{t['prep']}</p>
<div class="okmsg" id="sentmsg" hidden></div>
</div>

<h2>{t['upgrade_h']}</h2>
<article class="card"><p>{t['upgrade']}</p><p>{t['clarity']}</p></article>
</main>
{H.related(code, path, '')}{H.linkcard(code, path)}{H.footer(code, path)}
<script>var BND={data};</script>
<script>(function(){{
var tier='standard',sel={{}},q=document.getElementById('bsearch'),f='all',sortMode='name',onlySel=false,target=10;
try{{var saved=JSON.parse(localStorage.getItem('gpn-bundle')||'null');
if(saved){{tier=saved.tier||tier;(saved.slugs||[]).forEach(function(s){{sel[s]=1;}});f=saved.f||f;sortMode=saved.sort||sortMode;onlySel=!!saved.onlySel;target=saved.target||target;q.value=saved.q||'';}}}}catch(e){{}}
var qp=new URLSearchParams(location.search).get('tier');
if(qp&&BND.unlock[qp])tier=qp;
function pct(n){{return n>BND.custom_over?BND.custom_pct:BND.tier_discounts[tier];}}
function money(x){{return '$'+x.toFixed(2);}}
function chosen(){{return BND.games.filter(function(g){{return sel[g.slug];}});}}
function save(){{try{{localStorage.setItem('gpn-bundle',JSON.stringify({{tier:tier,slugs:Object.keys(sel),f:f,sort:sortMode,onlySel:onlySel,target:target,q:q.value}}));}}catch(e){{}}}}
function norm(x){{return (x||'').toLowerCase();}}
function render(){{
 document.querySelectorAll('.tierbtn').forEach(function(b){{b.classList.toggle('on',b.dataset.tier===tier);}});
 document.querySelectorAll('.gitem').forEach(function(el){{
  var g=BND.games.filter(function(x){{return x.slug===el.dataset.slug;}})[0];
  el.querySelector('[data-price]').textContent=money(g.prices[tier])+' '+BND.t.per_game+' · '+BND.levels[tier]+' '+BND.t.levels_word;
  var cb=el.querySelector('[data-pick]');cb.checked=!!sel[g.slug];
  el.classList.toggle('sel',!!sel[g.slug]);
  var ok=(f==='all'||el.dataset.cat===f)&&norm(el.dataset.name).indexOf(norm(q.value).trim())>-1&&(!onlySel||sel[g.slug]);
  el.style.display=ok?'':'none';
 }});
 var gl=document.getElementById('glist');
 Array.prototype.slice.call(gl.children).sort(function(a,b){{
   var ga=BND.games.filter(function(x){{return x.slug===a.dataset.slug;}})[0];
   var gb=BND.games.filter(function(x){{return x.slug===b.dataset.slug;}})[0];
   return sortMode==='price'?(ga.prices[tier]-gb.prices[tier]||ga.name.localeCompare(gb.name)):ga.name.localeCompare(gb.name);
 }}).forEach(function(el){{gl.appendChild(el);}});
 document.querySelectorAll('.fchip[data-f]').forEach(function(x){{x.classList.toggle('on',x.dataset.f===f);}});
 document.querySelectorAll('.tchip').forEach(function(x){{x.classList.toggle('on',+x.dataset.target===target);}});
 var tn=document.getElementById('targetn');if(document.activeElement!==tn)tn.value=target;
 document.getElementById('onlysel').classList.toggle('on',onlySel);
 document.getElementById('sortbtn').textContent=sortMode==='price'?BND.t.sort_price:BND.t.sort_name;
 var list=chosen(),n=list.length,total=list.reduce(function(s,g){{return s+g.prices[tier];}},0);
 var p=pct(n),fin=total*(100-p)/100;
 document.getElementById('selcount').textContent=BND.t.selected.replace('{{n}}',n);
 document.getElementById('oldp').textContent=money(total);
 document.getElementById('newp').textContent=money(fin);
 document.getElementById('savecap').textContent=BND.t.save.replace('{{p}}',p);
 var msg,bar;
 if(n<10){{msg=BND.t.need.replace('{{n}}',10-n);bar=n/10*100;}}
 else if(n<=BND.custom_over){{msg=BND.t.next_tier.replace('{{n}}',BND.custom_over+1-n).replace('{{p}}',BND.custom_pct);
   bar=40+((n-10)/(BND.custom_over+1-10))*60;}}
 else{{msg=BND.t.top_tier;bar=100;}}
 document.getElementById('progmsg').textContent=msg;
 document.getElementById('targetmsg').textContent=BND.t.target_msg.replace('{{n}}',n).replace('{{t}}',target);
 document.getElementById('progbar').style.width=Math.min(100,bar)+'%';
 var unlocked=BND.games.length>=BND.unlock[tier];
 var send=document.getElementById('sendbtn');
 var ready=unlocked&&n>=10;
 send.disabled=!ready;send.classList.toggle('locked',!ready);
 document.getElementById('locknote').textContent=unlocked?''
   :'🔒 '+BND.t.locked.replace('{{n}}',BND.unlock[tier]).replace('{{c}}',BND.games.length);
 save();
}}
document.querySelectorAll('.tierbtn').forEach(function(b){{
 b.addEventListener('click',function(){{tier=b.dataset.tier;render();}});}});
document.querySelectorAll('[data-pick]').forEach(function(cb){{
 cb.addEventListener('change',function(){{
  if(cb.checked)sel[cb.dataset.pick]=1;else delete sel[cb.dataset.pick];render();}});}});
q.addEventListener('input',render);
document.querySelectorAll('.fchip[data-f]').forEach(function(b){{
 b.addEventListener('click',function(){{
  document.querySelectorAll('.fchip[data-f]').forEach(function(x){{x.classList.remove('on');}});
  b.classList.add('on');f=b.dataset.f;render();}});}});
document.getElementById('sortbtn').addEventListener('click',function(){{sortMode=sortMode==='name'?'price':'name';render();}});
document.getElementById('onlysel').addEventListener('click',function(){{onlySel=!onlySel;render();}});
document.getElementById('selall').addEventListener('click',function(){{
 document.querySelectorAll('.gitem').forEach(function(el){{if(el.style.display!=='none')sel[el.dataset.slug]=1;}});render();}});
document.querySelectorAll('.tchip').forEach(function(b){{b.addEventListener('click',function(){{target=+b.dataset.target;render();}});}});
document.getElementById('targetn').addEventListener('input',function(){{target=Math.max(10,Math.min(1000,+this.value||10));render();}});
document.getElementById('bestbtn').addEventListener('click',function(){{
 sel={{}};BND.games.slice(0,Math.min(BND.games.length,Math.max(10,target)))
  .forEach(function(g){{sel[g.slug]=1;}});render();}});
document.getElementById('clearbtn').addEventListener('click',function(){{sel={{}};render();}});
function requestText(){{
 var gl=document.getElementById('glist');
 Array.prototype.slice.call(gl.children).sort(function(a,b){{
   var ga=BND.games.filter(function(x){{return x.slug===a.dataset.slug;}})[0];
   var gb=BND.games.filter(function(x){{return x.slug===b.dataset.slug;}})[0];
   return sortMode==='price'?(ga.prices[tier]-gb.prices[tier]||ga.name.localeCompare(gb.name)):ga.name.localeCompare(gb.name);
 }}).forEach(function(el){{gl.appendChild(el);}});
 document.querySelectorAll('.fchip[data-f]').forEach(function(x){{x.classList.toggle('on',x.dataset.f===f);}});
 document.querySelectorAll('.tchip').forEach(function(x){{x.classList.toggle('on',+x.dataset.target===target);}});
 var tn=document.getElementById('targetn');if(document.activeElement!==tn)tn.value=target;
 document.getElementById('onlysel').classList.toggle('on',onlySel);
 document.getElementById('sortbtn').textContent=sortMode==='price'?BND.t.sort_price:BND.t.sort_name;
 var list=chosen(),n=list.length,total=list.reduce(function(s,g){{return s+g.prices[tier];}},0);
 var p=pct(n),fin=total*(100-p)/100,t=BND.t;
 return [t.mail_subject,'',t.mail_name+': '+document.getElementById('bname').value,
  t.mail_email+': '+document.getElementById('bemail').value,
  t.mail_tier+': '+BND.tiernames[tier],
  t.mail_count+': '+n,
  t.mail_games+': '+list.map(function(g){{return g.name+' ('+money(g.prices[tier])+')';}}).join(', '),
  t.mail_original+': '+money(total),
  t.mail_discount+': '+p+'%',
  t.mail_final+': '+money(fin),'',t.prep].join('\\n');
}}
document.getElementById('sendbtn').addEventListener('click',function(){{
 var em=document.getElementById('bemail').value.trim();
 if(!em||em.indexOf('@')<0){{alert(BND.t.req_email);return;}}
 var body=encodeURIComponent(requestText());
 location.href='mailto:contact@goplaynova.com?subject='
  +encodeURIComponent(BND.t.mail_subject)+'&body='+body;
 var m=document.getElementById('sentmsg');m.textContent=BND.t.sent_msg;m.hidden=false;
}});
document.getElementById('copybtn').addEventListener('click',function(){{
 var txt=requestText();
 if(navigator.clipboard)navigator.clipboard.writeText(txt);
 var m=document.getElementById('sentmsg');m.textContent=BND.t.copied;m.hidden=false;
}});
render();
}})();</script>
{H.JS}</body></html>'''

for code, (_, path) in LANGS.items():
    p = os.path.join(ROOT, path, 'bundles', 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(page(code))
    print(p)
print('bundles done, catalogue', len(B.GAMES))
