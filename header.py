"""Shared store header: brand, flag language menu, dark/light toggle.
Rachid rules 2026-12-16: header in its own professional bar like the main
portal — one flag language button (never a stacked language list), a
dark/light icon button, logo icon, and "STORE" centered directly under
"GoPlayNova". Header stays CLEAN: logo/name + theme + language only.
No navigation strip under the header either (Rachid 2026-12-16 night:
it had no real role with one product and duplicated the product-page
back link). Header groups spread to the inline start/end edges with
balanced margins — never clustered in the center."""
import hashlib, os
ROOT = os.path.dirname(os.path.abspath(__file__))
def _fp(rel):
    return hashlib.sha256(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:8]
V = {n: _fp(f'assets/ui/{n}.webp') for n in
     ['store-logo', 'flag-en', 'flag-ar', 'flag-fr', 'flag-es', 'flag-pt', 'icon-sun', 'icon-moon', 'icon-custom']}
LANGS = [('en', '', 'English'), ('ar', 'ar/', 'العربية'), ('fr', 'fr/', 'Français'),
         ('es', 'es/', 'Español'), ('pt', 'pt/', 'Português')]

# Language names shown in the menu follow the CURRENT site language
# (Rachid 2026-12-17), e.g. on the Arabic site: الإنجليزية، العربية، الفرنسية...
LANG_NAMES={
 'en':{'en':'English','ar':'Arabic','fr':'French','es':'Spanish','pt':'Portuguese'},
 'ar':{'en':'الإنجليزية','ar':'العربية','fr':'الفرنسية','es':'الإسبانية','pt':'البرتغالية'},
 'fr':{'en':'Anglais','ar':'Arabe','fr':'Français','es':'Espagnol','pt':'Portugais'},
 'es':{'en':'Inglés','ar':'Árabe','fr':'Francés','es':'Español','pt':'Portugués'},
 'pt':{'en':'Inglês','ar':'Árabe','fr':'Francês','es':'Espanhol','pt':'Português'},
}
UI = {
 'en': dict(home='Home', product='AquaNova Flow', lang='Change language', dark='Switch to dark mode', light='Switch to light mode'),
 'ar': dict(home='الرئيسية', product='AquaNova Flow', lang='تغيير اللغة', dark='التبديل إلى الوضع الداكن', light='التبديل إلى الوضع الفاتح'),
 'fr': dict(home='Accueil', product='AquaNova Flow', lang='Changer de langue', dark='Passer au mode sombre', light='Passer au mode clair'),
 'es': dict(home='Inicio', product='AquaNova Flow', lang='Cambiar idioma', dark='Cambiar a modo oscuro', light='Cambiar a modo claro'),
 'pt': dict(home='Início', product='AquaNova Flow', lang='Mudar idioma', dark='Mudar para modo escuro', light='Mudar para modo claro'),
}
# Runs before CSS paint: saved manual choice wins, else LIGHT always (Rachid 2026-12-17). No flash.
THEME_INIT = ("<script>(function(){try{var t=localStorage.getItem('gpn-store-theme');"
 "if(t!=='dark'&&t!=='light')t='light';"
 "document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();</script>")
FAVICON = (f'<link rel="icon" type="image/png" sizes="32x32" href="/assets/ui/store-logo-32.png">'
 f'<link rel="icon" type="image/png" sizes="192x192" href="/assets/ui/store-logo-192.png">'
 f'<link rel="apple-touch-icon" href="/assets/ui/apple-touch-icon.png">')
CSS = """
:root{color-scheme:dark;--hbg:rgba(10,16,36,.92);--hborder:#26305c;--htext:#eef1ff;--hmuted:#cdd6ff;--hbtn:#1a2450;--hmenu:#151c38;--hhover:#232f66;--gold:#ffb703}
html[data-theme=light]{color-scheme:light;--hbg:rgba(255,255,255,.94);--hborder:#d7e0f2;--htext:#14204a;--hmuted:#3d4c7a;--hbtn:#eef2ff;--hmenu:#fff;--hhover:#e3ebff}
.site-header{position:sticky;top:0;z-index:60;background:var(--hbg);backdrop-filter:blur(10px);border-bottom:1px solid var(--hborder)}
.header-inner{width:100%;max-width:1080px;margin:auto;padding:9px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;flex:none}
.brand img{width:48px;height:48px;display:block}
.brand-text{display:flex;flex-direction:column;align-items:center;line-height:1.05}
.brand-name{font-weight:800;font-size:20px;color:var(--htext);letter-spacing:.2px}
.brand-name span{color:var(--gold)}
.brand-store{font-weight:800;font-size:11px;letter-spacing:6px;direction:ltr;text-indent:6px;color:var(--gold);text-transform:uppercase}
.header-actions{margin-inline-start:auto;display:flex;align-items:center;gap:8px;flex:none}
.icon-btn{display:flex;align-items:center;justify-content:center;gap:6px;background:var(--hbtn);border:1px solid var(--hborder);border-radius:999px;padding:5px 10px;cursor:pointer;height:44px;min-width:44px}
.icon-btn img{width:30px;height:30px;display:block}
.icon-btn:active{transform:scale(.94)}
@media(max-width:700px){.header-inner{padding:8px 10px;gap:8px}.brand img{width:38px;height:38px}.brand-name{font-size:16px}.brand-store{font-size:9px;letter-spacing:4px}.header-actions{gap:6px}.icon-btn{height:40px;min-width:40px;padding:4px 8px}.icon-btn img{width:24px;height:24px}}@media(max-width:340px){.brand-text{display:none}}@media(max-width:380px){.header-inner{padding:8px 6px;gap:5px}.brand{gap:5px}.brand img{width:32px;height:32px}.brand-name{font-size:13px}.brand-store{display:none}.header-actions{gap:4px}.icon-btn{height:36px;min-width:36px;padding:3px 6px}.icon-btn img{width:20px;height:20px}.lang-code{display:none}}
.lang-wrap{position:relative}
.lang-code{font-weight:800;font-size:13px;color:var(--htext);text-transform:uppercase}
.lang-caret{width:0;height:0;border-inline-start:5px solid transparent;border-inline-end:5px solid transparent;border-top:6px solid var(--hmuted)}
.lang-menu{position:absolute;top:calc(100% + 8px);inset-inline-end:0;min-width:205px;background:var(--hmenu);border:1px solid var(--hborder);border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.35);padding:6px;display:none}
.lang-menu.open{display:block}
.lang-menu a{display:flex;align-items:center;gap:11px;padding:9px 11px;border-radius:11px;color:var(--htext);text-decoration:none;font-weight:600;font-size:15px}
.lang-menu a:hover{background:var(--hhover)}
.lang-menu a img{width:32px;height:32px}
.lang-menu a[aria-current=true]{background:var(--hhover)}
.lang-menu .tick{margin-inline-start:auto;color:var(--gold);font-weight:900}
html[data-theme=dark] .icon-moon{display:none}
html[data-theme=light] .icon-sun{display:none}
.footer-brand{display:flex;flex-direction:column;align-items:center;gap:2px;margin-bottom:8px}
.footer-brand img{width:54px;height:54px}
.crumb{margin:16px 0 6px;text-align:center}
.crumb a{display:inline-flex;align-items:center;gap:9px;padding:8px 20px;padding-inline-start:14px;border-radius:999px;background:linear-gradient(135deg,var(--hbtn),var(--hmenu));border:1.5px solid var(--hborder);color:var(--htext);font-weight:800;font-size:15px;line-height:1.2;text-decoration:none;box-shadow:0 8px 22px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.28);transition:transform .15s,box-shadow .15s,border-color .15s}
.crumb a:hover{transform:translateY(-2px);border-color:var(--gold);box-shadow:0 12px 26px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.3)}
.crumb a:active{transform:scale(.97)}
.crumb a:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.crumb img{width:26px;height:26px;display:block}
.crumb .arr{color:var(--gold);font-size:20px;font-weight:900;line-height:1}
html[data-theme=light] .crumb a{box-shadow:0 8px 20px rgba(30,50,120,.16),inset 0 1px 0 #fff}
.linkcard{margin:44px auto 0;max-width:1080px;background:linear-gradient(135deg,#141d42,#2b1660);border:1px solid #3b4a8f;border-radius:26px;padding:26px 20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.linkcard h2{margin:0 0 18px;color:#fff}
.caps{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;max-width:640px;margin:auto}
.cap{display:flex;align-items:center;justify-content:center;gap:10px;font-weight:900;font-size:17px;text-decoration:none;padding:17px 22px;border-radius:18px;border:1px solid rgba(255,255,255,.35);box-shadow:0 10px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.55);transition:transform .15s}
.cap:hover{transform:translateY(-2px)}
.cap.free{background:linear-gradient(135deg,#0f766e,#22c55e);color:#fff}
.cap.gum{background:linear-gradient(135deg,#be123c,#f43f5e);color:#fff}.cap.custom{background:linear-gradient(180deg,#ffd34d,#ffb703 55%,#f59e0b);color:#231600;grid-column:1/-1}.cap.bundle{background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff;grid-column:1/-1}
html[data-theme=light] .linkcard{background:linear-gradient(135deg,#e0e9ff,#f3e8ff);border-color:#c7d2fe;box-shadow:0 16px 40px rgba(30,50,120,.14)}
html[data-theme=light] .linkcard h2{color:#14204a}
.related{margin:44px auto 0;max-width:1080px;text-align:center}.related h2{color:var(--htext)}.rel-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;max-width:700px;margin:0 auto 18px}.rel-card{display:flex;align-items:center;gap:14px;padding:14px;border-radius:20px;background:var(--hbtn);border:1px solid var(--hborder);color:var(--htext);text-decoration:none;text-align:start;transition:transform .15s}.rel-card:hover{transform:translateY(-2px)}.rel-card img{width:72px;height:72px;border-radius:14px;object-fit:cover}.rel-card b{display:block;font-size:17px}.rel-card small{color:var(--hmuted);font-weight:700}
.site-footer{text-align:center;padding:30px 20px 34px;border-top:1px solid var(--hborder);margin-top:44px}
.legal-title{font-weight:800;color:var(--htext);margin:16px 0 10px;font-size:15px}
.legal-nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:820px;margin:0 auto}
.legal-nav a{display:inline-flex;align-items:center;padding:9px 16px;border-radius:999px;background:var(--hbtn);border:1px solid var(--hborder);color:var(--htext);text-decoration:none;font-weight:700;font-size:14px;transition:transform .15s,background .15s}
.legal-nav a:hover{background:var(--hhover);transform:translateY(-2px)}
.footer-contact{margin-top:16px;color:var(--hmuted);font-size:14px}
.footer-contact a{color:var(--gold);font-weight:800;text-decoration:none}
html[data-theme=light] .footer-contact a{color:#1d4ed8}
@media(max-width:700px){.header-inner{flex-wrap:nowrap;padding:8px 14px;gap:10px}.brand{gap:8px}.brand img{width:44px;height:44px}.brand-name{font-size:18px}.brand-store{font-size:9px;letter-spacing:5px}.icon-btn{height:42px;min-width:42px;padding:4px 9px}.icon-btn img{width:28px;height:28px}}
@media(max-width:400px){.header-inner{padding:7px 8px;gap:5px}.brand{gap:5px}.brand img{width:36px;height:36px}.brand-name{font-size:15px}.brand-store{font-size:8px;letter-spacing:4px}.header-actions{gap:5px}.icon-btn{padding:3px 6px;height:40px;min-width:38px}.icon-btn img{width:24px;height:24px}.lang-code{display:none}.lang-caret{display:none}}
#preview{scroll-margin-top:84px;text-align:center}
.playcta{display:flex;justify-content:center;margin:18px 0 6px}
.playcta button{cursor:pointer;border:3px solid rgba(255,255,255,.7);border-radius:999px;padding:16px 42px;font-size:21px;font-weight:900;color:#fff;background:linear-gradient(180deg,#4ade80,#16a34a 60%,#15803d);box-shadow:0 0 0 0 rgba(74,222,128,.75),0 10px 28px rgba(22,163,74,.55),inset 0 2px 0 rgba(255,255,255,.65);animation:playglow 1.5s ease-in-out infinite}
.playcta button:active{transform:scale(.96)}
@keyframes playglow{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(74,222,128,.75),0 10px 28px rgba(22,163,74,.55),inset 0 2px 0 rgba(255,255,255,.65)}50%{transform:scale(1.07);box-shadow:0 0 0 16px rgba(74,222,128,0),0 14px 38px rgba(22,163,74,.8),inset 0 2px 0 rgba(255,255,255,.8)}}
#aq-play .aq-ic-lg{animation:playglow 1.5s ease-in-out infinite;border-radius:50%}
@media(prefers-reduced-motion:reduce){.playcta button,#aq-play .aq-ic-lg{animation:none!important}}
"""
# Light theme for page bodies (dark stays the base design).
LIGHT = """
html[data-theme=light] body{background:#f2f5fd;color:#1a2650}
html[data-theme=light] h1,html[data-theme=light] h2{color:#14204a}
html[data-theme=light] .hero{background:linear-gradient(135deg,#dbe7ff,#eadcff)}
html[data-theme=light] .hero p{color:#33437a}
html[data-theme=light] .card{background:#fff;border-color:#d7e0f2;box-shadow:0 8px 24px rgba(30,50,120,.07)}
html[data-theme=light] .card p{color:#3d4c7a}
html[data-theme=light] .chip{background:#eef2ff;border-color:#c9d6f5;color:#2c3c74}
html[data-theme=light] .note{color:#4a5a8c}
html[data-theme=light] .soon{color:#9a6a00}
html[data-theme=light] footer{color:#5a6a9c}
html[data-theme=light] footer a{color:#2c3c74}
html[data-theme=light] .sub{color:#9a6a00}
html[data-theme=light] table{background:#fff}
html[data-theme=light] th{background:#e8efff;color:#14204a}
html[data-theme=light] th,html[data-theme=light] td{border-bottom-color:#d7e0f2}
html[data-theme=light] .price{color:#9a6a00}
html[data-theme=light] .status{background:#fff7e0;border-color:#e8c96a;color:#5c4700}
html[data-theme=light] .hero img{box-shadow:0 18px 44px rgba(30,50,120,.22)}
"""
JS = """<script>(function(){
if(location.hash&&location.hash.length>1){try{history.scrollRestoration='manual'}catch(e){}var targetId=decodeURIComponent(location.hash.slice(1)),userMoved=false;['touchstart','wheel','keydown'].forEach(function(ev){addEventListener(ev,function(){userMoved=true},{passive:true,once:true})});var jump=function(){if(userMoved)return;var el=document.getElementById(targetId);if(el)el.scrollIntoView({block:'start'})};[0,120,400,900,1600].forEach(function(t){setTimeout(jump,t)});addEventListener('load',function(){setTimeout(jump,60)});}
var root=document.documentElement,btn=document.getElementById('theme-btn'),meta=document.querySelector('meta[name=theme-color]');
function paint(){var d=root.dataset.theme==='dark';btn.setAttribute('aria-label',d?btn.dataset.light:btn.dataset.dark);if(meta)meta.content=d?'#0b1020':'#f2f5fd';}
paint();
btn.addEventListener('click',function(){root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('gpn-store-theme',root.dataset.theme);}catch(e){}paint();});
var lb=document.getElementById('lang-btn'),menu=document.getElementById('lang-menu');
lb.addEventListener('click',function(e){e.stopPropagation();var o=menu.classList.toggle('open');lb.setAttribute('aria-expanded',o);});
document.addEventListener('click',function(e){if(!menu.contains(e.target)){menu.classList.remove('open');lb.setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){menu.classList.remove('open');lb.setAttribute('aria-expanded','false');}});
menu.addEventListener('click',function(e){var a=e.target.closest('a[data-lang]');if(a){try{localStorage.setItem('gpn-store-lang',a.dataset.lang);}catch(err){}}});
})();</script>"""
def lang_init(code, path, suffix=''):
    """Device language is the default (Rachid 2026-12-17): on an English
    (root) page, a saved manual choice wins; otherwise the device language
    if it is one of the five, else English stays. Explicit non-English URLs
    are never redirected away."""
    if code != 'en':
        return ''
    return ("<script>(function(){try{var l=localStorage.getItem('gpn-store-lang');"
      "if(!l)l=(navigator.language||'en').slice(0,2).toLowerCase();"
      "if(['ar','fr','es','pt'].indexOf(l)>-1)location.replace('/'+l+'/" + suffix + "'+location.search+location.hash);"
      "}catch(e){}})();</script>")

def header(code, path, suffix=''):
    """suffix: '' for homepages, 'products/aquanova-flow/' for product pages."""
    u = UI[code]
    items = ''.join(
        f'<a href="/{p}{suffix}" data-lang="{c}" hreflang="{c}"'
        + (' aria-current="true"' if c == code else '')
        + f'><img src="/assets/ui/flag-{c}.webp?v={V["flag-"+c]}" width="32" height="32" alt="">{name}'
        + ('<span class="tick">✓</span>' if c == code else '') + '</a>'
        for c, p, name in [(c,p,LANG_NAMES[code][c]) for c,p,_ in LANGS])
    return f'''<header class="site-header"><div class="header-inner">
<a class="brand" href="/{path}" aria-label="GoPlayNova Store"><img src="/assets/ui/store-logo.webp?v={V['store-logo']}" width="46" height="46" alt=""><span class="brand-text"><span class="brand-name">GoPlay<span>Nova</span></span><span class="brand-store">Store</span></span></a>
<div class="header-actions">
<button class="icon-btn" id="theme-btn" type="button" data-dark="{u['dark']}" data-light="{u['light']}" aria-label="{u['light']}"><img class="icon-sun" src="/assets/ui/icon-sun.webp?v={V['icon-sun']}" width="30" height="30" alt=""><img class="icon-moon" src="/assets/ui/icon-moon.webp?v={V['icon-moon']}" width="30" height="30" alt=""></button>
<div class="lang-wrap"><button class="icon-btn" id="lang-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="{u['lang']}"><img src="/assets/ui/flag-{code}.webp?v={V['flag-'+code]}" width="30" height="30" alt=""><span class="lang-code">{code}</span><span class="lang-caret"></span></button>
<div class="lang-menu" id="lang-menu">{items}</div></div>
</div></div></header>'''
def footer_brand():
    return (f'<div class="footer-brand"><img src="/assets/ui/store-logo.webp?v={V["store-logo"]}" width="54" height="54" alt="" loading="lazy">'
            '<span class="brand-text"><span class="brand-name">GoPlay<span>Nova</span></span>'
            '<span class="brand-store">Store</span></span></div>')

LEGAL_SLUGS=['privacy','terms','refund','license','contact']
LEGAL={
 'en':('Legal & support',['Privacy Policy','Terms of Use','Refund Policy','License','Contact Us']),
 'ar':('المعلومات القانونية والدعم',['سياسة الخصوصية','شروط الاستعمال','سياسة الاسترجاع','الترخيص','اتصل بنا']),
 'fr':('Mentions légales & aide',['Politique de confidentialité',"Conditions d'utilisation",'Politique de remboursement','Licence','Nous contacter']),
 'es':('Legal y soporte',['Política de privacidad','Términos de uso','Política de reembolso','Licencia','Contacto']),
 'pt':('Legal e suporte',['Política de privacidade','Termos de uso','Política de reembolso','Licença','Contato']),
}
GA=('<!-- Google Analytics 4 (GoPlayNova property; store subdomain measured separately by hostname) -->'
 '<script async src="https://www.googletagmanager.com/gtag/js?id=G-D4K56JENFM"></script>'
 '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}'
 'gtag("js",new Date());gtag("config","G-D4K56JENFM");</script>')
BUNDLE={'en':'📦 Save with game bundles — up to 15% off','ar':'📦 وفّر مع حزم الألعاب — خصم حتى 15%','fr':'📦 Économisez avec les bundles — jusqu’à 15 %','es':'📦 Ahorra con los paquetes — hasta 15 %','pt':'📦 Economize com os pacotes — até 15 %'}
CUSTOM={'en':'🎯 Custom game order','ar':'🎯 طلب لعبة مخصصة','fr':'🎯 Commande de jeu sur mesure','es':'🎯 Pedido de juego personalizado','pt':'🎯 Pedido de jogo personalizado'}
def footer(code,path):
    title,labels=LEGAL[code]
    links=f'<a href="/{path}bundles/">{BUNDLE[code]}</a><a href="/{path}custom/">{CUSTOM[code]}</a>'+''.join(f'<a href="/{path}{s}/">{t}</a>' for s,t in zip(LEGAL_SLUGS,labels))
    return (f'<footer class="site-footer">{footer_brand()}'
      f'<p class="legal-title">{title}</p><nav class="legal-nav" aria-label="{title}">{links}</nav>'
      '<p class="footer-contact"><a href="mailto:contact@goplaynova.com">contact@goplaynova.com</a>'
      ' · <a href="https://goplaynova.com/">goplaynova.com</a><br>© 2026 GoPlayNova Store</p>'+GA+'</footer>')

VISIT={'en':'Play free games on GoPlayNova','ar':'إلعب ألعابا مجانية على GoPlayNova',
 'fr':'Jouer gratuitement sur GoPlayNova','es':'Jugar gratis en GoPlayNova',
 'pt':'Jogar grátis na GoPlayNova'}
def linkcard(code,path=''):
    """The two professional capsules (free games + Gumroad Store), same on
    homepage and every product page — no plain old links (Rachid 2026-12-17)."""
    return (f'<section class="linkcard"><h2>GoPlayNova</h2><div class="caps">'
      f'<a class="cap free" rel="noopener" href="https://goplaynova.com/{path}">🎮 {VISIT[code]}</a>'
      '<a class="cap gum" rel="noopener" href="https://otoukimtdigistore.gumroad.com/">🛒 Gumroad Store</a>'
      f'<a class="cap custom" href="/{path}custom/">{CUSTOM[code]}</a>'
      f'<a class="cap bundle" href="/{path}bundles/">{BUNDLE[code]}</a>'
      '</div></section>')

RELATED={
 'en':dict(title='More from our store',home='Store home — all games',tryit='Preview & buy'),
 'ar':dict(title='المزيد من متجرنا',home='رئيسية المتجر — كل الألعاب',tryit='عاين واشتر'),
 'fr':dict(title='Plus de notre boutique',home='Accueil boutique — tous les jeux',tryit='Aperçu & achat'),
 'es':dict(title='Más de nuestra tienda',home='Inicio de la tienda — todos los juegos',tryit='Vista previa y compra'),
 'pt':dict(title='Mais da nossa loja',home='Início da loja — todos os jogos',tryit='Prévia e compra'),
}
PRODUCTS=[('aquanova-flow','AquaNova Flow'),('gemlink-gardens','GemLink Gardens'),('novasort-alchemy','NovaSort Alchemy'),('novamahjong-tales','NovaMahjong Tales'),('novaslide-tales','NovaSlide Tales'),('novapairs-tales','NovaPairs Tales'),('novapop-tales','NovaPop Tales'),('novamaze-tales','NovaMaze Tales'),('novablocks','NovaBlocks'),('novagrid','NovaGrid')]
def related(code,path,current):
    """Visible internal links inside every product page (Rachid 2026-12-17):
    the other game(s), store home and legal pages, same language."""
    r=RELATED[code]; title,labels=LEGAL[code]
    cards=''.join(
      f'<a class="rel-card" href="/{path}products/{slug}/">'
      f'<img src="/assets/products/{slug}-thumb.webp" width="120" height="120" alt="{name}" loading="lazy">'
      f'<span><b>{name}</b><small>{r["tryit"]}</small></span></a>'
      for slug,name in PRODUCTS if slug!=current)
    legal=f'<a href="/{path}custom/">{CUSTOM[code]}</a>'+''.join(f'<a href="/{path}{s}/">{t}</a>' for s,t in zip(LEGAL_SLUGS,labels))
    return (f'<section class="related"><h2>{r["title"]}</h2><div class="rel-grid">{cards}'
      f'<a class="rel-card" href="/{path}"><img src="/assets/ui/store-logo.webp?v={V["store-logo"]}" width="120" height="120" alt="" loading="lazy">'
      f'<span><b>{r["home"]}</b><small>GoPlayNova Store</small></span></a></div>'
      f'<nav class="legal-nav rel-legal" aria-label="{title}">{legal}</nav></section>')
