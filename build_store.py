#!/usr/bin/env python3
"""GoPlayNova Store foundation generator — 5 languages, static, PageSpeed-first."""
import os
ROOT=os.path.dirname(os.path.abspath(__file__))
L={
'en':dict(dir='ltr',path='',name='English',title='GoPlayNova Store — HTML5 Games, Android Templates & Game Assets',
 desc='The official GoPlayNova store: original HTML5 games, editable Android game templates, PNG and UI packs, sounds and music, developer tools and bundles. Opening soon.',
 hero='Game assets & source games, made by GoPlayNova',sub='Original HTML5 games, editable Android templates, art packs, sounds and developer tools — prepared with the same care as our free games portal. The store is being built now; first products are coming soon.',
 soon='Coming soon',cats='What you will find here',tiers='Two editions, one game',
 tier1='Standard edition',tier1d='120 levels — planned at $15',tier2='Extended edition',tier2d='350–400 levels — planned at $45',
 tiernote='Planned pricing for our source games. Nothing is on sale yet and there is no checkout on this page; final prices will be shown on each product page at launch.',
 visit='Play free games on GoPlayNova',contact='Questions? contact@goplaynova.com',
 items=[('HTML5 Games','Complete original browser games with source code, ready to publish on your own portal.'),
 ('Android Templates','Editable Android game and light-app projects you can reskin and publish with your own signing key.'),
 ('PNG & UI Packs','Game-ready sprites, icons, buttons and interface kits in clean PNG packs.'),
 ('Sounds & Music','Original sound effects and music loops made for casual and puzzle games.'),
 ('Developer Tools','Small practical tools and starter kits that speed up game development.'),
 ('Bundles','Curated collections of games and assets at a better combined price.')]),
'ar':dict(dir='rtl',path='ar/',name='العربية',title='متجر GoPlayNova — ألعاب HTML5 وقوالب أندرويد وأصول ألعاب',
 desc='المتجر الرسمي لـGoPlayNova: ألعاب HTML5 أصلية، قوالب ألعاب أندرويد قابلة للتعديل، حزم PNG وواجهات، أصوات وموسيقى، أدوات مطورين وحزم مجمعة. الافتتاح قريبا.',
 hero='أصول ألعاب وألعاب كاملة من صنع GoPlayNova',sub='ألعاب HTML5 أصلية، قوالب أندرويد قابلة للتعديل، حزم رسوم وأصوات وأدوات مطورين، بعناية نفسها التي نبني بها بوابة ألعابنا المجانية. المتجر قيد البناء الآن وأول المنتجات قادمة قريبا.',
 soon='قريبا',cats='ماذا ستجد هنا',tiers='نسختان للعبة واحدة',
 tier1='النسخة المتوسطة',tier1d='120 مرحلة — مخطط لها بـ15 دولارا',tier2='النسخة الموسعة',tier2d='350–400 مرحلة — مخطط لها بـ45 دولارا',
 tiernote='أسعار مخطط لها لألعابنا الكاملة. لا شيء معروض للبيع بعد ولا توجد عملية شراء في هذه الصفحة؛ الأسعار النهائية ستظهر في صفحة كل منتج عند الإطلاق.',
 visit='العب ألعابا مجانية على GoPlayNova',contact='أسئلة؟ contact@goplaynova.com',
 items=[('ألعاب HTML5','ألعاب متصفح أصلية كاملة مع الكود المصدري، جاهزة للنشر في بوابتك الخاصة.'),
 ('قوالب أندرويد','مشاريع ألعاب وتطبيقات خفيفة قابلة للتعديل، تنشرها بمفتاح التوقيع الخاص بك.'),
 ('حزم PNG وواجهات','شخصيات وأيقونات وأزرار وحزم واجهات جاهزة للاستعمال في الألعاب.'),
 ('الأصوات والموسيقى','مؤثرات صوتية ومقاطع موسيقية أصلية لألعاب الألغاز والألعاب الخفيفة.'),
 ('أدوات المطورين','أدوات عملية صغيرة وحزم بداية تسرّع تطوير الألعاب.'),
 ('الحزم المجمعة','مجموعات مختارة من الألعاب والأصول بسعر مجمع أفضل.')]),
'fr':dict(dir='ltr',path='fr/',name='Français',title='Boutique GoPlayNova — Jeux HTML5, modèles Android et assets',
 desc='La boutique officielle GoPlayNova : jeux HTML5 originaux, modèles Android modifiables, packs PNG et UI, sons et musique, outils développeur et bundles. Ouverture prochaine.',
 hero='Assets et jeux complets, par GoPlayNova',sub='Jeux HTML5 originaux, modèles Android modifiables, packs graphiques, sons et outils développeur, préparés avec le même soin que notre portail de jeux gratuits. La boutique est en construction ; les premiers produits arrivent bientôt.',
 soon='Bientôt',cats='Ce que vous trouverez ici',tiers='Deux éditions, un seul jeu',
 tier1='Édition standard',tier1d='120 niveaux — prévue à 15 $',tier2='Édition étendue',tier2d='350–400 niveaux — prévue à 45 $',
 tiernote='Tarifs prévus pour nos jeux complets. Rien n’est encore en vente et cette page ne propose aucun paiement ; les prix finaux figureront sur chaque fiche produit au lancement.',
 visit='Jouer gratuitement sur GoPlayNova',contact='Une question ? contact@goplaynova.com',
 items=[('Jeux HTML5','Jeux navigateur originaux complets avec code source, prêts à publier sur votre portail.'),
 ('Modèles Android','Projets de jeux et applications légères modifiables, à publier avec votre propre clé de signature.'),
 ('Packs PNG & UI','Sprites, icônes, boutons et kits d’interface prêts pour vos jeux.'),
 ('Sons & musique','Effets sonores et boucles musicales originaux pour jeux casual et puzzle.'),
 ('Outils développeur','Petits outils pratiques et kits de démarrage pour aller plus vite.'),
 ('Bundles','Collections de jeux et d’assets à un meilleur prix combiné.')]),
'es':dict(dir='ltr',path='es/',name='Español',title='Tienda GoPlayNova — Juegos HTML5, plantillas Android y recursos',
 desc='La tienda oficial de GoPlayNova: juegos HTML5 originales, plantillas Android editables, paquetes PNG y UI, sonidos y música, herramientas y paquetes. Apertura pronto.',
 hero='Recursos y juegos completos, por GoPlayNova',sub='Juegos HTML5 originales, plantillas Android editables, paquetes gráficos, sonidos y herramientas, preparados con el mismo cuidado que nuestro portal de juegos gratuitos. La tienda está en construcción; los primeros productos llegan pronto.',
 soon='Pronto',cats='Qué encontrarás aquí',tiers='Dos ediciones, un juego',
 tier1='Edición estándar',tier1d='120 niveles — prevista a 15 $',tier2='Edición extendida',tier2d='350–400 niveles — prevista a 45 $',
 tiernote='Precios previstos para nuestros juegos completos. Aún no hay nada a la venta ni pago en esta página; los precios finales estarán en cada ficha al lanzamiento.',
 visit='Jugar gratis en GoPlayNova',contact='¿Preguntas? contact@goplaynova.com',
 items=[('Juegos HTML5','Juegos de navegador originales completos con código fuente, listos para tu portal.'),
 ('Plantillas Android','Proyectos de juegos y apps ligeras editables, para publicar con tu propia clave de firma.'),
 ('Paquetes PNG y UI','Sprites, iconos, botones y kits de interfaz listos para tus juegos.'),
 ('Sonidos y música','Efectos y bucles musicales originales para juegos casuales y de puzles.'),
 ('Herramientas','Herramientas prácticas y kits de inicio para desarrollar más rápido.'),
 ('Paquetes','Colecciones de juegos y recursos a mejor precio combinado.')]),
'pt':dict(dir='ltr',path='pt/',name='Português',title='Loja GoPlayNova — Jogos HTML5, modelos Android e recursos',
 desc='A loja oficial da GoPlayNova: jogos HTML5 originais, modelos Android editáveis, pacotes PNG e UI, sons e música, ferramentas e pacotes. Abertura em breve.',
 hero='Recursos e jogos completos, pela GoPlayNova',sub='Jogos HTML5 originais, modelos Android editáveis, pacotes gráficos, sons e ferramentas, preparados com o mesmo cuidado do nosso portal de jogos gratuitos. A loja está em construção; os primeiros produtos chegam em breve.',
 soon='Em breve',cats='O que você vai encontrar aqui',tiers='Duas edições, um jogo',
 tier1='Edição padrão',tier1d='120 níveis — prevista a 15 $',tier2='Edição estendida',tier2d='350–400 níveis — prevista a 45 $',
 tiernote='Preços previstos para os nossos jogos completos. Ainda não há nada à venda nem pagamento nesta página; os preços finais estarão em cada produto no lançamento.',
 visit='Jogar grátis na GoPlayNova',contact='Perguntas? contact@goplaynova.com',
 items=[('Jogos HTML5','Jogos de navegador originais completos com código-fonte, prontos para o seu portal.'),
 ('Modelos Android','Projetos de jogos e apps leves editáveis, para publicar com a sua própria chave de assinatura.'),
 ('Pacotes PNG e UI','Sprites, ícones, botões e kits de interface prontos para os seus jogos.'),
 ('Sons e música','Efeitos sonoros e loops musicais originais para jogos casuais e de puzzle.'),
 ('Ferramentas','Ferramentas práticas e kits iniciais para desenvolver mais rápido.'),
 ('Pacotes','Coleções de jogos e recursos com melhor preço combinado.')]),
}
CSS="*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b1020;color:#eef1ff;line-height:1.6}header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 20px;max-width:1080px;margin:auto}.logo{font-weight:800;font-size:22px;color:#fff;text-decoration:none}.logo span{color:#ffb703}nav{display:flex;gap:10px;flex-wrap:wrap}nav a{color:#cdd6ff;text-decoration:none;font-size:14px}main{max-width:1080px;margin:auto;padding:24px 20px 48px}.hero{text-align:center;padding:48px 16px;background:linear-gradient(135deg,#1b2450,#3a1c71);border-radius:24px}h1{font-size:clamp(28px,6vw,46px);margin:0 0 14px;line-height:1.25}.hero p{max-width:720px;margin:auto;color:#dbe2ff}.badge{display:inline-block;background:#ffb703;color:#1a1400;font-weight:700;border-radius:999px;padding:4px 14px;margin-bottom:16px}h2{margin:40px 0 16px;font-size:26px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.card{background:#151c38;border:1px solid #26305c;border-radius:18px;padding:20px}.card h3{margin:0 0 8px;font-size:19px}.card p{margin:0;color:#c4cdf5}.soon{color:#ffb703;font-size:13px;font-weight:700}.tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.note{color:#aeb9e8;font-size:14px}.cta{display:inline-block;margin-top:28px;background:#ffb703;color:#1a1400;font-weight:800;text-decoration:none;padding:13px 26px;border-radius:999px}footer{text-align:center;color:#93a0d4;padding:24px;font-size:14px}footer a{color:#cdd6ff}"
def page(code,d):
    alt=''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{v["path"]}">' for c,v in L.items())
    nav=''.join(f'<a href="/{v["path"]}">{v["name"]}</a>' for c,v in L.items() if c!=code)
    cards=''.join(f'<article class="card"><p class="soon">{d["soon"]}</p><h3>{t}</h3><p>{x}</p></article>' for t,x in d['items'])
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{d['dir']}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{d['title']}</title><meta name="description" content="{d['desc']}">
<link rel="canonical" href="https://store.goplaynova.com/{d['path']}">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/">
<meta property="og:type" content="website"><meta property="og:title" content="{d['title']}">
<meta property="og:description" content="{d['desc']}"><meta property="og:url" content="https://store.goplaynova.com/{d['path']}">
<meta name="theme-color" content="#0b1020"><style>{CSS}</style></head><body>
<header><a class="logo" href="/{d['path']}">GoPlay<span>Nova</span> Store</a><nav>{nav}</nav></header>
<main><section class="hero"><span class="badge">{d['soon']}</span><h1>{d['hero']}</h1><p>{d['sub']}</p>
<a class="cta" href="https://goplaynova.com/">{d['visit']}</a></section>
<h2>{d['cats']}</h2><section class="grid">{cards}</section>
<h2>{d['tiers']}</h2><section class="tiers">
<article class="card"><h3>{d['tier1']}</h3><p>{d['tier1d']}</p></article>
<article class="card"><h3>{d['tier2']}</h3><p>{d['tier2d']}</p></article></section>
<p class="note">{d['tiernote']}</p></main>
<footer>{d['contact']} · <a href="https://goplaynova.com/">goplaynova.com</a></footer></body></html>'''
for code,d in L.items():
    p=os.path.join(ROOT,d['path'],'index.html');os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'w',encoding='utf-8').write(page(code,d));print(p)
open(os.path.join(ROOT,'CNAME'),'w').write('store.goplaynova.com\n')
open(os.path.join(ROOT,'.nojekyll'),'w').write('')
open(os.path.join(ROOT,'robots.txt'),'w').write('User-agent: *\nAllow: /\nSitemap: https://store.goplaynova.com/sitemap.xml\n')
urls=''.join(f'<url><loc>https://store.goplaynova.com/{d["path"]}</loc></url>' for d in L.values())
open(os.path.join(ROOT,'sitemap.xml'),'w').write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
print('done')
