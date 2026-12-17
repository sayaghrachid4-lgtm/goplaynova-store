#!/usr/bin/env python3
"""GoPlayNova Store foundation generator — 5 languages, static, PageSpeed-first."""
import os
import header as H
ROOT=os.path.dirname(os.path.abspath(__file__))
L={
'en':dict(dir='ltr',path='',name='English',title='GoPlayNova Store — HTML5 Games, Android Templates & Game Assets',
 desc='The official GoPlayNova store: original HTML5 games, editable Android game templates, PNG and UI packs, sounds and music, developer tools and bundles. Opening soon.',
 hero='Game assets & source games, made by GoPlayNova',sub='Original HTML5 games, editable Android templates, art packs, sounds and developer tools — prepared with the same care as our free games portal. The store is being built now; first products are coming soon.',
 soon='Coming soon',cats='What you will find here',tiers='Two editions, one game',
 tier1='Standard edition',tier1d='120 levels — planned at $15',tier2='Extended edition',tier2d='400–500 levels — planned at $50',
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
 tier1='النسخة المتوسطة',tier1d='120 مرحلة — مخطط لها بـ15 دولارا',tier2='النسخة الموسعة',tier2d='400–500 مرحلة — مخطط لها بـ50 دولارا',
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
 tier1='Édition standard',tier1d='120 niveaux — prévue à 15 $',tier2='Édition étendue',tier2d='400–500 niveaux — prévue à 50 $',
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
 tier1='Edición estándar',tier1d='120 niveles — prevista a 15 $',tier2='Edición extendida',tier2d='400–500 niveles — prevista a 50 $',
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
 tier1='Edição padrão',tier1d='120 níveis — prevista a 15 $',tier2='Edição estendida',tier2d='400–500 níveis — prevista a 50 $',
 tiernote='Preços previstos para os nossos jogos completos. Ainda não há nada à venda nem pagamento nesta página; os preços finais estarão em cada produto no lançamento.',
 visit='Jogar grátis na GoPlayNova',contact='Perguntas? contact@goplaynova.com',
 items=[('Jogos HTML5','Jogos de navegador originais completos com código-fonte, prontos para o seu portal.'),
 ('Modelos Android','Projetos de jogos e apps leves editáveis, para publicar com a sua própria chave de assinatura.'),
 ('Pacotes PNG e UI','Sprites, ícones, botões e kits de interface prontos para os seus jogos.'),
 ('Sons e música','Efeitos sonoros e loops musicais originais para jogos casuais e de puzzle.'),
 ('Ferramentas','Ferramentas práticas e kits iniciais para desenvolver mais rápido.'),
 ('Pacotes','Coleções de jogos e recursos com melhor preço combinado.')]),
}
EXTRA={
'en':dict(prod=('First product preview', 'AquaNova Flow — Pipe Puzzle', 'Our first source game is taking shape: rotate glossy pipes and wake the lotus gardens. Play the free 2-level preview now.', 'Play the preview'),prod2=('GemLink Gardens — Gem Link Puzzle','Connect matching gems and fill the whole garden board without crossing. Play the free 2-level preview now.','Play the preview'),sec='Store sections',preview='Try before you buy',previewd='Every game will open with a preview window where you can play the first 2 levels before deciding. Rich real artwork and visible variety from level to level — what you try is what you get.',
 bundles='Game bundles',bundlesd='Each game is also sold on its own. For bigger libraries we are preparing bundles of 10, 50 and 100 games; bundle prices will be announced at launch.',lic='What is inside every package',licd='Every game ships complete: all PNG artwork, sounds and music included, plus a sale certificate with the license terms and a step-by-step installation guide. The medium edition covers regular personal use on one website; the expanded edition carries broader terms, and bundles carry separate company terms. The guide covers website hosting, Android Studio, the Code Assist phone app and other popular tools that support our formats.',
 android='Android projects are delivered clean — Code Assist (.caproj) plus a Gradle export for Android Studio, with no signing keys inside. You sign and publish with your own key.',
 sections=[('HTML5 Games','Complete original browser games with source code, ready for your portal.',['Arcade','Racing','Puzzle','Match-3','Cards','Mahjong','Sports','Strategy','Hidden Objects','Word','Girls']),
 ('Android Apps & Games','Editable Android games and light apps made with Code Assist.',['.caproj projects','Gradle / Android Studio','Games','Light apps']),
 ('Assets & Add-ons','Everything around the game, ready to drop into your project.',['PNG packs','Sounds & music','UI kits','Developer tools'])]),
'ar':dict(prod=('معاينة أول منتج', 'AquaNova Flow — ألغاز الأنابيب', 'أول لعبة كاملة لدينا تتشكل الآن: أدر الأنابيب اللامعة وأيقظ حدائق اللوتس. العب المعاينة المجانية بمرحلتين الآن.', 'العب المعاينة'),prod2=('GemLink Gardens — ألغاز وصل الجواهر','صِل الجواهر المتشابهة واملأ لوحة الحديقة كلها دون تقاطع. العب المعاينة المجانية بمرحلتين الآن.','العب المعاينة'),sec='أقسام المتجر',preview='جرّب قبل الشراء',previewd='كل لعبة ستفتح بنافذة معاينة تلعب فيها أول مرحلتين قبل أن تقرر. رسوم حقيقية غنية وتنوع واضح من مرحلة إلى أخرى؛ ما تجربه هو ما تحصل عليه.',
 bundles='حزم الألعاب',bundlesd='كل لعبة تباع أيضا وحدها. وللمكتبات الأكبر نجهز حزما من 10 و50 و100 لعبة؛ أسعار الحزم تعلن عند الإطلاق.',lic='ماذا يوجد داخل كل حزمة',licd='كل لعبة تسلم كاملة: جميع صور PNG والأصوات والموسيقى مضمنة، مع شهادة بيع تتضمن شروط الترخيص ودليل تثبيت خطوة بخطوة. النسخة المتوسطة للاستعمال العادي والشخصي في موقع واحد؛ والنسخة الموسعة لها شروط أوسع، والحزم لها شروط خاصة بالشركات. الدليل يغطي الاستضافة على موقع، وAndroid Studio، وتطبيق Code Assist على الهاتف، وأدوات مشهورة أخرى تدعم صيغنا.',
 android='مشاريع أندرويد تسلم نظيفة: مشروع Code Assist بصيغة .caproj مع نسخة Gradle لـAndroid Studio، دون أي مفاتيح توقيع داخلها؛ توقع وتنشر بمفتاحك الخاص.',
 sections=[('ألعاب HTML5','ألعاب متصفح أصلية كاملة مع الكود المصدري، جاهزة لبوابتك.',['أركيد','سباقات','ألغاز','مطابقة ثلاثية','بطاقات','ماهجونغ','رياضة','استراتيجية','أشياء مخفية','كلمات','بنات']),
 ('تطبيقات وألعاب أندرويد','ألعاب وتطبيقات خفيفة قابلة للتعديل مصنوعة بـCode Assist.',['مشاريع .caproj','Gradle / Android Studio','ألعاب','تطبيقات خفيفة']),
 ('الملحقات والإضافات','كل ما يحيط باللعبة، جاهز للاستعمال في مشروعك.',['حزم PNG','أصوات وموسيقى','حزم واجهات','أدوات مطورين'])]),
'fr':dict(prod=('Aperçu du premier produit', 'AquaNova Flow — Puzzle de tuyaux', "Notre premier jeu complet prend forme : tournez les tuyaux et éveillez les jardins de lotus. Jouez l'aperçu gratuit de 2 niveaux.", "Jouer l'aperçu"),prod2=('GemLink Gardens — Puzzle de gemmes','Reliez les gemmes identiques et remplissez tout le plateau sans croiser. Jouez l’aperçu gratuit de 2 niveaux.','Jouer l’aperçu'),sec='Sections de la boutique',preview='Essayez avant d’acheter',previewd='Chaque jeu s’ouvrira avec un aperçu où vous jouez les 2 premiers niveaux avant de décider. Graphismes riches et variété visible d’un niveau à l’autre.',
 bundles='Bundles de jeux',bundlesd='Chaque jeu est aussi vendu seul. Pour les grandes bibliothèques, nous préparons des bundles de 10, 50 et 100 jeux ; prix annoncés au lancement.',lic='Contenu de chaque pack',licd='Chaque jeu est livré complet : tous les graphismes PNG, sons et musiques inclus, avec un certificat de vente contenant les conditions de licence et un guide d’installation pas à pas. L’édition moyenne couvre un usage personnel régulier sur un seul site ; l’édition étendue a des conditions plus larges, et les bundles des conditions entreprises séparées. Le guide couvre l’hébergement web, Android Studio, l’application Code Assist sur téléphone et d’autres outils populaires compatibles.',
 android='Projets Android livrés propres : Code Assist (.caproj) plus export Gradle pour Android Studio, sans clés de signature. Vous signez avec votre propre clé.',
 sections=[('Jeux HTML5','Jeux navigateur originaux complets avec code source.',['Arcade','Course','Puzzle','Match-3','Cartes','Mahjong','Sport','Stratégie','Objets cachés','Mots','Filles']),
 ('Apps & jeux Android','Jeux et applications légères modifiables, faits avec Code Assist.',['Projets .caproj','Gradle / Android Studio','Jeux','Apps légères']),
 ('Assets & add-ons','Tout autour du jeu, prêt pour votre projet.',['Packs PNG','Sons & musique','Kits UI','Outils développeur'])]),
'es':dict(prod=('Vista previa del primer producto', 'AquaNova Flow — Puzle de tuberías', 'Nuestro primer juego completo toma forma: gira los tubos y despierta los jardines de loto. Juega la vista previa gratuita de 2 niveles.', 'Jugar la vista previa'),prod2=('GemLink Gardens — Puzle de gemas','Conecta las gemas iguales y llena todo el tablero sin cruzar. Juega la vista previa gratuita de 2 niveles.','Jugar la vista previa'),sec='Secciones de la tienda',preview='Prueba antes de comprar',previewd='Cada juego se abrirá con una vista previa donde juegas los 2 primeros niveles antes de decidir. Arte rico y variedad visible de nivel en nivel.',
 bundles='Paquetes de juegos',bundlesd='Cada juego también se vende por separado. Preparamos paquetes de 10, 50 y 100 juegos; precios al lanzamiento.',lic='Qué incluye cada paquete',licd='Cada juego se entrega completo: todo el arte PNG, sonidos y música incluidos, con un certificado de venta con los términos de licencia y una guía de instalación paso a paso. La edición media cubre uso personal regular en un solo sitio web; la edición ampliada tiene términos más amplios, y los paquetes términos separados para empresas. La guía cubre alojamiento web, Android Studio, la app Code Assist en el teléfono y otras herramientas populares compatibles.',
 android='Proyectos Android limpios: Code Assist (.caproj) más exportación Gradle para Android Studio, sin claves de firma. Firmas con tu propia clave.',
 sections=[('Juegos HTML5','Juegos de navegador originales completos con código fuente.',['Arcade','Carreras','Puzles','Match-3','Cartas','Mahjong','Deportes','Estrategia','Objetos ocultos','Palabras','Chicas']),
 ('Apps y juegos Android','Juegos y apps ligeras editables hechos con Code Assist.',['Proyectos .caproj','Gradle / Android Studio','Juegos','Apps ligeras']),
 ('Recursos y complementos','Todo alrededor del juego, listo para tu proyecto.',['Paquetes PNG','Sonidos y música','Kits UI','Herramientas'])]),
'pt':dict(prod=('Prévia do primeiro produto', 'AquaNova Flow — Puzzle de canos', 'Nosso primeiro jogo completo está ganhando forma: gire os canos e acorde os jardins de lótus. Jogue a prévia gratuita de 2 níveis.', 'Jogar a prévia'),prod2=('GemLink Gardens — Puzzle de gemas','Ligue as gemas iguais e preencha todo o tabuleiro sem cruzar. Jogue a prévia gratuita de 2 níveis.','Jogar a prévia'),sec='Seções da loja',preview='Experimente antes de comprar',previewd='Cada jogo abre com uma prévia onde você joga os 2 primeiros níveis antes de decidir. Arte rica e variedade visível de nível em nível.',
 bundles='Pacotes de jogos',bundlesd='Cada jogo também é vendido sozinho. Preparamos pacotes de 10, 50 e 100 jogos; preços no lançamento.',lic='O que vem em cada pacote',licd='Cada jogo é entregue completo: toda a arte PNG, sons e música incluídos, com um certificado de venda com os termos da licença e um guia de instalação passo a passo. A edição média cobre uso pessoal regular em um único site; a edição expandida tem termos mais amplos, e os pacotes termos separados para empresas. O guia cobre hospedagem em site, Android Studio, o app Code Assist no celular e outras ferramentas populares compatíveis.',
 android='Projetos Android limpos: Code Assist (.caproj) mais exportação Gradle para Android Studio, sem chaves de assinatura. Você assina com a sua chave.',
 sections=[('Jogos HTML5','Jogos de navegador originais completos com código-fonte.',['Arcade','Corrida','Puzzle','Match-3','Cartas','Mahjong','Esporte','Estratégia','Objetos ocultos','Palavras','Meninas']),
 ('Apps e jogos Android','Jogos e apps leves editáveis feitos com Code Assist.',['Projetos .caproj','Gradle / Android Studio','Jogos','Apps leves']),
 ('Recursos e complementos','Tudo ao redor do jogo, pronto para o seu projeto.',['Pacotes PNG','Sons e música','Kits UI','Ferramentas'])]),
}

UI={'en':('Products','Search products…','All','Puzzle','HTML5 Games','No product matches your search.'),'ar':('المنتجات','ابحث عن منتج…','الكل','ألغاز','ألعاب HTML5','لا منتج يطابق بحثك.'),'fr':('Produits','Rechercher un produit…','Tout','Puzzle','Jeux HTML5','Aucun produit ne correspond.'),'es':('Productos','Buscar productos…','Todo','Puzles','Juegos HTML5','Ningún producto coincide.'),'pt':('Produtos','Pesquisar produtos…','Tudo','Puzzle','Jogos HTML5','Nenhum produto corresponde.')}
CSS=".prodgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.prodcard{background:#151c38;border:1px solid #26305c;border-radius:18px;overflow:hidden}.prodcard img{width:100%;height:230px;object-fit:cover;display:block}.prodcard .pb{padding:16px}.prodcard h3{margin:0 0 8px;font-size:19px}.prodcard p{margin:0;color:#c4cdf5}.prodtools{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;align-items:center}.prodtools input{flex:1 1 200px;padding:11px 16px;border-radius:999px;border:1px solid #33407c;background:#151c38;color:#eef1ff;font-size:15px}.fchip{cursor:pointer;border:1px solid #33407c;background:#1d2750;color:#dbe2ff;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:700}.fchip.on{background:#ffb703;color:#1a1400;border-color:#ffb703}html[data-theme=light] .prodcard{background:#fff;border-color:#d7e0f2}html[data-theme=light] .prodcard p{color:#3d4c7a}html[data-theme=light] .prodtools input{background:#fff;color:#14204a;border-color:#d7e0f2}html[data-theme=light] .fchip{background:#eef2ff;color:#14204a;border-color:#d7e0f2}html[data-theme=light] .fchip.on{background:#ffb703;color:#1a1400}*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b1020;color:#eef1ff;line-height:1.6}main{max-width:1080px;margin:auto;padding:24px 20px 48px}.hero{text-align:center;padding:28px 16px;background:linear-gradient(135deg,#1b2450,#3a1c71);border-radius:24px}h1{font-size:clamp(28px,6vw,46px);margin:0 0 14px;line-height:1.25}.hero p{max-width:720px;margin:auto;color:#dbe2ff}.badge{display:inline-block;background:#ffb703;color:#1a1400;font-weight:700;border-radius:999px;padding:4px 14px;margin-bottom:16px}h2{margin:40px 0 16px;font-size:26px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.card{background:#151c38;border:1px solid #26305c;border-radius:18px;padding:20px}.card h3{margin:0 0 8px;font-size:19px}.card p{margin:0;color:#c4cdf5}.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.chip{background:#1d2750;border:1px solid #33407c;color:#dbe2ff;border-radius:999px;padding:3px 12px;font-size:13px}.soon{color:#ffb703;font-size:13px;font-weight:700}.tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}.note{color:#aeb9e8;font-size:14px}.cta{display:inline-block;margin-top:28px;background:#ffb703;color:#1a1400;font-weight:800;text-decoration:none;padding:13px 26px;border-radius:999px}footer{text-align:center;color:#93a0d4;padding:24px;font-size:14px}footer a{color:#cdd6ff}"+H.CSS+H.LIGHT
def page(code,d):
    alt=''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{v["path"]}">' for c,v in L.items())
    e=EXTRA[code]
    secs=''.join(f'<article class="card"><p class="soon">{d["soon"]}</p><h3>{t}</h3><p>{x}</p><div class="chips">'+''.join(f'<span class="chip">{c}</span>' for c in ch)+'</div></article>' for t,x,ch in e['sections'])
    cards=''.join(f'<article class="card"><p class="soon">{d["soon"]}</p><h3>{t}</h3><p>{x}</p></article>' for t,x in d['items'])
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{d['dir']}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{d['title']}</title><meta name="description" content="{d['desc']}">
<link rel="canonical" href="https://store.goplaynova.com/{d['path']}">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/">
<meta property="og:type" content="website"><meta property="og:title" content="{d['title']}">
<meta property="og:description" content="{d['desc']}"><meta property="og:url" content="https://store.goplaynova.com/{d['path']}">
<meta name="keywords" content="HTML5 games source code, buy HTML5 games, rebrandable games, puzzle game source code, Android game template, game assets PNG, buy game source code"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="GoPlayNova Store"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0b1020">{H.THEME_INIT}{H.FAVICON}<style>{CSS}</style></head><body>
{H.header(code,d['path'])}
<main><section class="hero"><span class="badge">{d['soon']}</span><h1>{d['hero']}</h1><p>{d['sub']}</p>
</section>
<h2>{UI[code][0]}</h2><div class="prodtools"><input id="prodsearch" type="search" placeholder="{UI[code][1]}" aria-label="{UI[code][1]}"><button class="fchip on" data-f="all">{UI[code][2]}</button><button class="fchip" data-f="puzzle">{UI[code][3]}</button><button class="fchip" data-f="html5">{UI[code][4]}</button></div>
<section class="prodgrid" id="prodgrid">
<article class="prodcard" data-cat="puzzle html5" data-name="aquanova flow pipe puzzle"><img src="/assets/products/aquanova-flow-thumb.webp" width="640" height="640" alt="{e['prod'][1]}" loading="lazy"><div class="pb"><h3>{e['prod'][1]}</h3><p>{e['prod'][2]}</p><p><a class="cta" href="/{d['path']}products/aquanova-flow/">{e['prod'][3]}</a></p></div></article>
<article class="prodcard" data-cat="puzzle html5" data-name="gemlink gardens gem link puzzle"><img src="/assets/products/gemlink-gardens-thumb.webp" width="640" height="640" alt="{e['prod2'][0]}" loading="lazy"><div class="pb"><h3>{e['prod2'][0]}</h3><p>{e['prod2'][1]}</p><p><a class="cta" href="/{d['path']}products/gemlink-gardens/">{e['prod2'][2]}</a></p></div></article>
</section><p class="note" id="prodnone" hidden>{UI[code][5]}</p>
<script>(function(){{var q=document.getElementById('prodsearch'),cards=[].slice.call(document.querySelectorAll('.prodcard')),chips=[].slice.call(document.querySelectorAll('.fchip')),f='all';function run(){{var t=(q.value||'').toLowerCase(),n=0;cards.forEach(function(c){{var ok=(f==='all'||c.dataset.cat.split(' ').indexOf(f)>-1)&&(!t||(c.dataset.name+' '+c.textContent.toLowerCase()).indexOf(t)>-1);c.style.display=ok?'':'none';if(ok)n++;}});document.getElementById('prodnone').hidden=n>0;}}q.addEventListener('input',run);chips.forEach(function(b){{b.addEventListener('click',function(){{chips.forEach(function(x){{x.classList.remove('on');}});b.classList.add('on');f=b.dataset.f;run();}});}});}})();</script>
<h2>{e['sec']}</h2><section class="grid">{secs}</section>
<p class="note">{e['android']}</p>
<h2>{e['preview']}</h2><article class="card"><p>{e['previewd']}</p></article>
<h2>{e['lic']}</h2><article class="card"><p>{e['licd']}</p></article>
<h2>{e['bundles']}</h2><article class="card"><p class="soon">{d['soon']}</p><p>{e['bundlesd']}</p></article>
<h2>{d['tiers']}</h2><section class="tiers">
<article class="card"><h3>{d['tier1']}</h3><p>{d['tier1d']}</p></article>
<article class="card"><h3>{d['tier2']}</h3><p>{d['tier2d']}</p></article></section>
<p class="note">{d['tiernote']}</p></main>
<nav class="note"><a href="/{d['path']}products/aquanova-flow/">AquaNova Flow</a> · <a href="/{d['path']}products/gemlink-gardens/">GemLink Gardens</a> · <a rel="noopener" href="https://goplaynova.com/">{d['visit']}</a> · <a rel="noopener" href="https://otoukimtdigistore.gumroad.com/">Gumroad store</a></nav><footer>{H.footer_brand()}{d['contact']} · <a href="https://goplaynova.com/">goplaynova.com</a></footer>{H.JS}</body></html>'''
for code,d in L.items():
    p=os.path.join(ROOT,d['path'],'index.html');os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'w',encoding='utf-8').write(page(code,d));print(p)
open(os.path.join(ROOT,'CNAME'),'w').write('store.goplaynova.com\n')
open(os.path.join(ROOT,'.nojekyll'),'w').write('')
open(os.path.join(ROOT,'robots.txt'),'w').write('User-agent: *\nAllow: /\nSitemap: https://store.goplaynova.com/sitemap.xml\n')
urls=''.join(f'<url><loc>https://store.goplaynova.com/{d["path"]}{x}</loc></url>' for d in L.values() for x in ('','products/aquanova-flow/','products/gemlink-gardens/'))
open(os.path.join(ROOT,'sitemap.xml'),'w').write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>')
print('done')
