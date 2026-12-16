"""Shared store header: brand, flag language menu, dark/light toggle.
Rachid rules 2026-12-16: header in its own professional bar like the main
portal — one flag language button (never a stacked language list), a
dark/light icon button, logo icon, and "STORE" centered directly under
"GoPlayNova". Header stays CLEAN: logo/name + theme + language only.
Home / product navigation lives in a separate slim strip under the
header, never inside it."""
import hashlib, os
ROOT = os.path.dirname(os.path.abspath(__file__))
def _fp(rel):
    return hashlib.sha256(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:8]
V = {n: _fp(f'assets/ui/{n}.webp') for n in
     ['store-logo', 'flag-en', 'flag-ar', 'flag-fr', 'flag-es', 'flag-pt', 'icon-sun', 'icon-moon']}
LANGS = [('en', '', 'English'), ('ar', 'ar/', 'العربية'), ('fr', 'fr/', 'Français'),
         ('es', 'es/', 'Español'), ('pt', 'pt/', 'Português')]
UI = {
 'en': dict(home='Home', product='AquaNova Flow', lang='Change language', dark='Switch to dark mode', light='Switch to light mode'),
 'ar': dict(home='الرئيسية', product='AquaNova Flow', lang='تغيير اللغة', dark='التبديل إلى الوضع الداكن', light='التبديل إلى الوضع الفاتح'),
 'fr': dict(home='Accueil', product='AquaNova Flow', lang='Changer de langue', dark='Passer au mode sombre', light='Passer au mode clair'),
 'es': dict(home='Inicio', product='AquaNova Flow', lang='Cambiar idioma', dark='Cambiar a modo oscuro', light='Cambiar a modo claro'),
 'pt': dict(home='Início', product='AquaNova Flow', lang='Mudar idioma', dark='Mudar para modo escuro', light='Mudar para modo claro'),
}
# Runs before CSS paint: saved choice wins, else device preference. No flash.
THEME_INIT = ("<script>(function(){try{var t=localStorage.getItem('gpn-store-theme');"
 "if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';"
 "document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();</script>")
FAVICON = (f'<link rel="icon" type="image/png" sizes="32x32" href="/assets/ui/store-logo-32.png">'
 f'<link rel="icon" type="image/png" sizes="192x192" href="/assets/ui/store-logo-192.png">'
 f'<link rel="apple-touch-icon" href="/assets/ui/apple-touch-icon.png">')
CSS = """
:root{color-scheme:dark;--hbg:rgba(10,16,36,.92);--hborder:#26305c;--htext:#eef1ff;--hmuted:#cdd6ff;--hbtn:#1a2450;--hmenu:#151c38;--hhover:#232f66;--gold:#ffb703}
html[data-theme=light]{color-scheme:light;--hbg:rgba(255,255,255,.94);--hborder:#d7e0f2;--htext:#14204a;--hmuted:#3d4c7a;--hbtn:#eef2ff;--hmenu:#fff;--hhover:#e3ebff}
.site-header{position:sticky;top:0;z-index:60;background:var(--hbg);backdrop-filter:blur(10px);border-bottom:1px solid var(--hborder)}
.header-inner{max-width:1080px;margin:auto;padding:8px 16px;display:flex;align-items:center;gap:14px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;flex:none}
.brand img{width:52px;height:52px;display:block}
.brand-text{display:flex;flex-direction:column;align-items:center;line-height:1.05}
.brand-name{font-weight:800;font-size:21px;color:var(--htext);letter-spacing:.2px}
.brand-name span{color:var(--gold)}
.brand-store{font-weight:800;font-size:11px;letter-spacing:6px;direction:ltr;text-indent:6px;color:var(--gold);text-transform:uppercase}
.sub-nav{background:var(--hbg);border-bottom:1px solid var(--hborder)}
.sub-nav-inner{max-width:1080px;margin:auto;padding:6px 16px;display:flex;gap:6px;justify-content:center}
.sub-nav a{color:var(--hmuted);text-decoration:none;font-size:14px;font-weight:600;padding:5px 14px;border-radius:999px}
.sub-nav a:hover{background:var(--hhover);color:var(--htext)}
.header-actions{margin-inline-start:auto;display:flex;align-items:center;gap:8px;flex:none}
.icon-btn{display:flex;align-items:center;gap:6px;background:var(--hbtn);border:1px solid var(--hborder);border-radius:999px;padding:5px 9px;cursor:pointer;min-height:42px}
.icon-btn img{width:30px;height:30px;display:block}
.icon-btn:active{transform:scale(.94)}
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
@media(max-width:700px){.header-inner{flex-wrap:nowrap;padding:7px 12px;gap:8px}.brand{gap:7px}.brand img{width:44px;height:44px}.brand-name{font-size:17px}.brand-store{font-size:9px;letter-spacing:5px}.sub-nav-inner{padding:5px 12px}.sub-nav a{font-size:13px;padding:4px 12px}.icon-btn{min-height:40px;padding:4px 8px}.icon-btn img{width:27px;height:27px}}
@media(max-width:400px){.header-inner{padding:6px 8px;gap:5px}.brand{gap:5px}.brand img{width:38px;height:38px}.brand-name{font-size:15px}.brand-store{font-size:8px;letter-spacing:4px}.header-actions{gap:5px}.icon-btn{padding:3px 6px;min-height:36px}.icon-btn img{width:24px;height:24px}.lang-code{font-size:12px}}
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
html[data-theme=light] .crumb a{color:#2c3c74}
html[data-theme=light] .hero img{box-shadow:0 18px 44px rgba(30,50,120,.22)}
"""
JS = """<script>(function(){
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
def header(code, path, suffix=''):
    """suffix: '' for homepages, 'products/aquanova-flow/' for product pages."""
    u = UI[code]
    items = ''.join(
        f'<a href="/{p}{suffix}" data-lang="{c}" hreflang="{c}"'
        + (' aria-current="true"' if c == code else '')
        + f'><img src="/assets/ui/flag-{c}.webp?v={V["flag-"+c]}" width="32" height="32" alt="">{name}'
        + ('<span class="tick">✓</span>' if c == code else '') + '</a>'
        for c, p, name in LANGS)
    return f'''<header class="site-header"><div class="header-inner">
<a class="brand" href="/{path}" aria-label="GoPlayNova Store"><img src="/assets/ui/store-logo.webp?v={V['store-logo']}" width="46" height="46" alt=""><span class="brand-text"><span class="brand-name">GoPlay<span>Nova</span></span><span class="brand-store">Store</span></span></a>
<div class="header-actions">
<button class="icon-btn" id="theme-btn" type="button" data-dark="{u['dark']}" data-light="{u['light']}" aria-label="{u['light']}"><img class="icon-sun" src="/assets/ui/icon-sun.webp?v={V['icon-sun']}" width="30" height="30" alt=""><img class="icon-moon" src="/assets/ui/icon-moon.webp?v={V['icon-moon']}" width="30" height="30" alt=""></button>
<div class="lang-wrap"><button class="icon-btn" id="lang-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="{u['lang']}"><img src="/assets/ui/flag-{code}.webp?v={V['flag-'+code]}" width="30" height="30" alt=""><span class="lang-code">{code}</span><span class="lang-caret"></span></button>
<div class="lang-menu" id="lang-menu">{items}</div></div>
</div></div></header>
<nav class="sub-nav"><div class="sub-nav-inner"><a href="/{path}">{u['home']}</a><a href="/{path}products/aquanova-flow/">{u['product']}</a></div></nav>'''
def footer_brand():
    return (f'<div class="footer-brand"><img src="/assets/ui/store-logo.webp?v={V["store-logo"]}" width="54" height="54" alt="" loading="lazy">'
            '<span class="brand-text"><span class="brand-name">GoPlay<span>Nova</span></span>'
            '<span class="brand-store">Store</span></span></div>')
