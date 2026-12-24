#!/usr/bin/env python3
"""NovaGrid product pages — 5 languages, game-first short text.
Buy buttons duplicated top+bottom (Rachid 2026-12-17), Gumroad overlay
checkout with variant preselection. Run after build_store.py + the other
product builders (sitemap here is the complete 65-URL one)."""
import os, hashlib, json, shutil, re
import header as H
ROOT=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.expanduser("~/workspace/store-products/novagrid")
def fp(rel): return hashlib.sha256(open(os.path.join(ROOT,rel),'rb').read()).hexdigest()[:8]

# --- preview runtime assets (2 levels, world 1) ---
prev=os.path.join(ROOT,'products','novagrid')
os.makedirs(os.path.join(prev,'assets'),exist_ok=True)
shutil.copy2(os.path.join(SRC,'src','game.js'),os.path.join(prev,'game.js'))
shutil.copy2(os.path.join(SRC,'src','game.css'),os.path.join(prev,'game.css'))
from PIL import Image
def conv(png,webp,side=512,q=85):
    img=Image.open(os.path.join(SRC,'package','assets',png)).convert('RGBA')
    img.thumbnail((side,side)); img.save(os.path.join(prev,'assets',webp),'WEBP',quality=q,method=6)
conv('publisher-logo.png','publisher-logo.webp',192,90)
conv('hero.png','hero-480.webp',480); conv('hero.png','hero.webp',960)
for i in ["play","pause","sound-on","sound-off","fullscreen","back","home","restart","hint",
          "levels","settings","trophy","gift","gem","chest","calendar","star","lock","heart","coin"]:
    conv(f'icon-{i}.png',f'icon-{i}.webp',192)
for n in (1,5,9,13,17):
    conv(f'world{n}.png',f'world{n}.webp',768,80)
    conv(f'world{n}.png',f'world{n}-480.webp',480,80)
conv('btn-world1.png','btn-world1.webp',512)
for t in ['tile1','tile2','tile3','tile4','tile5','tile-empty','tile-golden']:
    conv(f'{t}.png',f'{t}.webp',256)
# gallery shots: English hard-level screenshots (480x803) -> webp
SHOTS_SRC=os.path.expanduser("~/workspace/your_files/gumroad-screenshots")
for i,lv in enumerate((118,237,359,491),1):
    p=os.path.join(SHOTS_SRC,f'novagrid-level{lv}.png')
    if os.path.exists(p):
        Image.open(p).convert('RGB').save(os.path.join(prev,'assets',f'shot{i}-480.webp'),'WEBP',quality=82,method=6)
with open(os.path.join(prev,'game-config.js'),'w') as f:
    f.write('''window.NOVAGRID_CONFIG={gameName:"NovaGrid",tagline:"Picture Logic Puzzles",
logoImage:"/products/novagrid/assets/hero-480.webp",colors:{accent:"#ffb703",accent2:"#14b8c4"},
publisher:"GoPlayNova",showPublisher:true,publisherLogo:"/products/novagrid/assets/publisher-logo.webp",edition:"preview",maxLevel:2,preview:true,
assetBase:"/products/novagrid/assets/",storageKey:"novagrid-preview-v1"};
''')
CSSV=fp('products/novagrid/game.css');JSV=fp('products/novagrid/game.js');CFGV=fp('products/novagrid/game-config.js')

# game i18n: reuse the owner host dicts (NS_I18N_ALL in owner/index.html)
owner=open(os.path.join(SRC,'owner','index.html'),encoding='utf-8').read()
_m=re.search(r'var NS_I18N_ALL = (\{.*?\n\});',owner,re.S)
GAME_I18N=json.loads(_m.group(1))
SUB={'en':'Picture Logic Puzzles','ar':'ألغاز منطق الصور','fr':'Puzzles logiques en images','es':'Puzles lógicos de imágenes','pt':'Puzzles lógicos de imagens'}
PREV_END={'en':'That was the free preview. The full game continues through 4 worlds in the Standard edition — 17 worlds in the Extended edition and 1000 levels in Ultimate.',
'ar':'كانت هذه المعاينة المجانية. اللعبة الكاملة تكمل عبر 4 عوالم في النسخة المتوسطة، و17 عالما في الموسعة، و1000 مرحلة في القصوى.',
'fr':"C'était l'aperçu gratuit. Le jeu complet traverse 4 mondes en édition standard — 17 mondes en édition étendue et 1000 niveaux en ultime.",
'es':'Esa fue la vista previa gratuita. El juego completo recorre 4 mundos en la edición estándar, 17 mundos en la extendida y 1000 niveles en la definitiva.',
'pt':'Essa foi a prévia gratuita. O jogo completo atravessa 4 mundos na edição padrão, 17 mundos na estendida e 1000 níveis na definitiva.'}
for code,d in GAME_I18N.items():
    d['subtitle']=SUB[code]; d['editionNote']='2 · preview'; d['finalEnd']=PREV_END[code]
BUY={'en':('Buy Standard — $15','Buy Extended — $50'),'ar':('اشترِ المتوسطة — 15 دولارا','اشترِ الموسعة — 50 دولارا'),
'fr':('Acheter Standard — 15 $','Acheter Étendue — 50 $'),'es':('Comprar Estándar — 15 $','Comprar Extendida — 50 $'),
'pt':('Comprar Padrão — 15 $','Comprar Estendida — 50 $')}
ULT={'en': ('Ultimate edition', '$91', 'Buy Ultimate — $91', ['1000', '34', 'Exclusive innovation challenges after 500', '5 (EN, AR, FR, ES, PT)', 'Included, all 34 worlds', 'Included, all 34 worlds + Exclusive innovation challenges after 500'], '👑 Ultimate: after level 500, surprise exclusive challenges rotate every 5–10 levels — half core theme, half brand-new techniques you will not find elsewhere. Ultimate has its own broader license and terms, stated in the attached package files (LICENSE, INSTALL guide and sales certificate). Want different levels or your own conditions? <a href="/{path}custom/">🎯 Custom game order</a> — we study it and email a price proposal within one week.'), 'ar': ('النسخة القصوى', '91 دولارا', 'اشترِ القصوى — 91 دولارا', ['1000', '34', 'تحديات ابتكار حصرية بعد 500', '5 (EN, AR, FR, ES, PT)', 'مضمنة لكل العوالم الـ34', 'مضمنة لكل العوالم الـ34 + تحديات ابتكار حصرية بعد 500'], '👑 القصوى: بعد المستوى 500 تتناوب تحديات حصرية مفاجئة كل 5–10 مستويات، نصفها موضوع اللعبة الأصلي ونصفها تقنيات جديدة تماما لا تجدها في مكان آخر. للقصوى ترخيص وشروط مختلفان أوسع، مذكوران في الملفات المرفقة داخل الحزمة (الترخيص ودليل التثبيت وشهادة البيع). تريد مستويات مختلفة أو شروطك الخاصة؟ <a href="/{path}custom/">🎯 طلب لعبة مخصصة</a>، ندرسه ونرسل اقتراح الثمن بالإيميل خلال أسبوع.'), 'fr': ('Édition ultime', '91 $', 'Acheter Ultime — 91 $', ['1000', '34', 'Défis innovants exclusifs après 500', '5 (EN, AR, FR, ES, PT)', 'Inclus, les 34 mondes', 'Inclus, les 34 mondes + Défis innovants exclusifs après 500'], '👑 Ultime : après le niveau 500, des défis exclusifs surprises alternent tous les 5–10 niveaux — moitié thème original, moitié techniques entièrement nouvelles introuvables ailleurs. L’ultime a sa propre licence et ses conditions élargies, indiquées dans les fichiers du pack (licence, guide d’installation et certificat de vente). D’autres niveaux ou vos propres conditions ? <a href="/{path}custom/">🎯 Commande de jeu sur mesure</a> — nous l’étudions et envoyons une proposition de prix par email sous une semaine.'), 'es': ('Edición definitiva', '91 $', 'Comprar Definitiva — 91 $', ['1000', '34', 'Desafíos innovadores exclusivos tras 500', '5 (EN, AR, FR, ES, PT)', 'Incluidos, los 34 mundos', 'Incluidos, los 34 mundos + Desafíos innovadores exclusivos tras 500'], '👑 Definitiva: después del nivel 500, desafíos exclusivos sorpresa se alternan cada 5–10 niveles: mitad tema original, mitad técnicas totalmente nuevas que no encontrarás en otro sitio. La definitiva tiene su propia licencia y términos más amplios, indicados en los archivos del paquete (licencia, guía de instalación y certificado de venta). ¿Otros niveles o tus propias condiciones? <a href="/{path}custom/">🎯 Pedido de juego personalizado</a>: lo estudiamos y enviamos una propuesta de precio por email en una semana.'), 'pt': ('Edição definitiva', '91 $', 'Comprar Definitiva — 91 $', ['1000', '34', 'Desafios inovadores exclusivos após 500', '5 (EN, AR, FR, ES, PT)', 'Incluídos, os 34 mundos', 'Incluídos, os 34 mundos + Desafios inovadores exclusivos após 500'], '👑 Definitiva: depois do nível 500, desafios exclusivos surpresa alternam a cada 5–10 níveis — metade tema original, metade técnicas totalmente novas que você não encontra em outro lugar. A definitiva tem licença e termos próprios mais amplos, indicados nos arquivos do pacote (licença, guia de instalação e certificado de venda). Outros níveis ou suas próprias condições? <a href="/{path}custom/">🎯 Pedido de jogo personalizado</a> — estudamos e enviamos uma proposta de preço por email em uma semana.')}
GUMROAD='https://otoukimtdigistore.gumroad.com/l/novagrid'
UPGRADE={'en': 'Upgrade with a promo code: bought Standard and want Extended or Ultimate? Or Extended and want Ultimate? Contact us with your order proof and we send a private promo code so you pay only the difference — Standard→Extended $35, Standard→Ultimate $76, Extended→Ultimate $41 — never buy twice.', 'ar': 'الترقية بكود promo: اشتريت المتوسطة وتريد الموسعة أو القصوى؟ أو الموسعة وتريد القصوى؟ راسلنا بدليل الطلب ونرسل لك كود promo خاصا لتدفع الفرق فقط: المتوسطة إلى الموسعة 35 دولارا، المتوسطة إلى القصوى 76 دولارا، الموسعة إلى القصوى 41 دولارا، دون شراء مرتين.', 'fr': 'Mise à niveau avec code promo : standard achetée et vous voulez l’étendue ou l’ultime ? Ou étendue et vous voulez l’ultime ? Contactez-nous avec votre preuve d’achat : code promo privé pour ne payer que la différence — standard→étendue 35 $, standard→ultime 76 $, étendue→ultime 41 $.', 'es': 'Actualización con código promo: ¿estándar comprada y quieres la extendida o la definitiva? ¿O extendida y quieres la definitiva? Contáctanos con tu prueba de compra: código promo privado para pagar solo la diferencia: estándar→extendida 35 $, estándar→definitiva 76 $, extendida→definitiva 41 $.', 'pt': 'Atualização com código promo: padrão comprada e quer a estendida ou a definitiva? Ou estendida e quer a definitiva? Fale conosco com a prova de compra: código promo privado para pagar só a diferença: padrão→estendida 35 $, padrão→definitiva 76 $, estendida→definitiva 41 $.'}
P={
'en':{'dir':'ltr','path':'','home':'Store home',
'title':'NovaGrid — Nonogram Picture Logic HTML5 Game Source | GoPlayNova Store',
'desc':'NovaGrid is an original nonogram picture-logic HTML5 game: numbers beside rows and columns say how many filled cells run together, and a picture emerges. Guided first level, grids 5x5 to 20x20, up to 5 colours. Play the free 2-level preview. Standard 120 levels, Extended 500 levels across 17 worlds, Ultimate 1000 levels.',
'h1':'NovaGrid','sub':'Picture Logic Puzzles — fill cells by the numbers, reveal the picture',
'intro':['The numbers beside each row and column say how many filled cells run together — and in which colour. Fill the right cells and a picture emerges: a heart, a castle, a whale… Logic obvious from the first touch, then real stop-and-think difficulty: bigger grids, more colours, faded clues and a heart budget that tightens to zero.'],
'std':'Standard edition','ext':'Extended edition','price_std':'$15','price_ext':'$50',
'preview':'Play the free preview',
'previewd':'Two real levels from the game, exactly as your players will see them. Level 1 is guided step by step: a row of 5, cross marks for empty cells, then the columns finish the heart.',
'editions':'Three editions + custom',
'worldsd':'Every 30 levels the gallery changes identity: new world picture, button material, palette and music — and a new special arrives. The board is always the hero: explanation shows before the level, then disappears during play.',
'rows':[['Levels','120','500'],['Worlds','4','17'],
['Grid & specials','5x5 → 12x12 · two colours, wide canvas, three colours','5x5 → 18x18 · all 12 specials + combinations'],
['Languages','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'],
['Music & sounds','4 world tracks + SFX','17 world tracks + SFX'],
['Daily gift, achievements, challenge','Included','Included'],
['Publisher credit','Small GoPlayNova credit','Removable completely'],
['License','One website','Broader terms (see package)']],
'feats':'Built for your portal',
'features':[
'Every one of the 1000 pictures is proven uniquely solvable by pure line logic — propagation from an empty board reaches exactly the picture, so no guessing is ever required, and no level starts solved',
'Instantly obvious logic with a guided first level (one idea at a time); clean play screen with the board largest possible and explanation before the level that disappears during play',
'New special every 30 levels: two colours, wide canvas, three colours, faded clues, twin pictures, four colours, tall canvas, tight hearts, scene pictures, bigger canvas, deep faded clues, five colours',
'Daily gift with streak, coins/gems, bonus shop, achievements, daily challenge and bonus chest; real difficulty: hints, undo and help only in the first 10 levels and not even buyable after that, then grids to 20x20, five colours, faded clues and a heart budget down to zero mistakes make players stop and think for a month or more',
'Original generated artwork: hero art, 17 world pictures, glossy cell tiles, cartoon PNG icons and button plates with live text',
'Original MP3 music — one track per world — plus sound effects, all included',
'Five languages ready: English, Arabic (RTL), French, Spanish and Portuguese; the board itself always stays left-to-right',
'One brand config file: rename the game, swap the logo, change colors, show or hide the publisher credit'],
'inside':'What is inside the package',
'inside_items':['Complete HTML5 game (HTML, CSS, JavaScript) ready to host',
'All PNG artwork: hero art, 17 world pictures, cell tiles, icons and button plates',
'Sounds and music files (MP3)',
'Sale certificate with the license terms and refund policy for your edition',
'Step-by-step installation guide: website hosting, Android Studio, Code Assist and other popular tools',
'Android Studio / Gradle project, clean with no signing keys — you sign with your own key',
'Brand config file for renaming, colors and publisher credit'],
'compat':['Compatibility — tested, honestly','Standard HTML5 with no closed dependencies. Tested so far: Chromium-based browser at phone, tablet and desktop sizes; static hosting and iframe embedding; touch and mouse. Not yet compiled here: Android Studio/WebView and Code Assist (no SDK in our build environment) — the package includes the Gradle project and step-by-step guides, and the full tested-compatibility matrix.'],
'faq':'Questions',
'faqs':[['Can I rename the game?','Yes. One config file controls the name, logo, colors and publisher credit.'],
['Do I need a server?','No. It is static HTML5: upload the folder to any web host, or embed it in an iframe.'],
['Is the preview the real game?','Yes — the two preview levels run the same engine, artwork and music as the full editions.'],
['What is the difference between editions?','Extended adds thirteen worlds with their own identity, grids to 18x18, every special, more music and broader license terms. Ultimate reaches 1000 levels with 8 exclusive modes after level 500 (zero-mistake vault, faded gallery, silent temple, tap budget, golden cells, no-cross hall, mirror hall, grand canvas).']]},
'ar':{'dir':'rtl','path':'ar/','home':'رئيسية المتجر',
'title':'NovaGrid — لعبة منطق صور النونوغرام HTML5 | متجر GoPlayNova',
'desc':'NovaGrid لعبة HTML5 أصلية لمنطق الصور: الأرقام بجانب الأسطر والأعمدة تقول كم خانة ملونة متتابعة، فتظهر صورة. مستوى أول موجّه، شبكات من 5×5 إلى 20×20، حتى 5 ألوان. إلعب المعاينة المجانية بمرحلتين. المتوسطة 120 مستوى، الموسعة 500 مستوى في 17 عالما، القصوى 1000 مستوى.',
'h1':'NovaGrid','sub':'ألغاز منطق الصور — املأ الخانات بالأرقام واكشف الصورة',
'intro':['الأرقام بجانب كل سطر وعمود تقول كم خانة ملونة متتابعة، وبأي لون. املأ الخانات الصحيحة وستظهر صورة: قلب، قلعة، حوت… منطق واضح من أول لمسة، ثم صعوبة حقيقية تجعلك تقف وتفكر: شبكات أكبر، ألوان أكثر، أرقام باهتة، وقلوب تضيق حتى الصفر.'],
'std':'النسخة المتوسطة','ext':'النسخة الموسعة','price_std':'15 دولارا','price_ext':'50 دولارا',
'preview':'إلعب المعاينة المجانية',
'previewd':'مرحلتان حقيقيتان من اللعبة كما سيراهما لاعبوك تماما. المستوى الأول موجّه خطوة بخطوة: سطر من 5، علامات × للخانات الفارغة، ثم الأعمدة تكمل القلب.',
'editions':'ثلاث نسخ + طلب مخصص',
'worldsd':'كل 30 مستوى تتبدل هوية المعرض: صورة عالم جديدة وخامة أزرار وألوان وموسيقى، وتصل ميزة جديدة. اللوحة دائما هي البطل: الشرح يظهر قبل المستوى ثم يختفي أثناء اللعب.',
'rows':[['المراحل','120','500'],['العوالم','4','17'],
['الشبكة والمزايا','5×5 ← 12×12 · لونان، لوحة عريضة، ثلاثة ألوان','5×5 ← 18×18 · كل المزايا الـ12 + تركيبات'],
['اللغات','5 (إنجليزية، عربية، فرنسية، إسبانية، برتغالية)','5 (إنجليزية، عربية، فرنسية، إسبانية، برتغالية)'],
['الموسيقى والأصوات','4 مقاطع عوالم + مؤثرات','17 مقطع عالم + مؤثرات'],
['هدية يومية وإنجازات وتحدٍّ','مشمولة','مشمولة'],
['اعتماد الناشر','اعتماد صغير GoPlayNova','قابل للحذف كاملا'],
['الترخيص','موقع واحد','شروط أوسع (داخل الحزمة)']],
'feats':'مصممة لبوابتك',
'features':[
'كل صورة من الصور الألف موثقة الحل الوحيد بمنطق الأسطر الصافي: الانتشار من لوحة فارغة يصل إلى الصورة تماما، فلا تخمين مطلوب أبدا، ولا مستوى يبدأ محلولا',
'منطق واضح فورا مع مستوى أول موجّه (فكرة واحدة في كل مرة)؛ شاشة لعب نظيفة واللوحة أكبر ما يمكن وشرح قبل المستوى يختفي أثناء اللعب',
'ميزة جديدة كل 30 مستوى: لونان، لوحة عريضة، ثلاثة ألوان، أرقام باهتة، صورتان توأم، أربعة ألوان، لوحة طويلة، قلوب ضيقة، صور مشهدية، لوحة كبرى، أرقام باهتة عميقة، خمسة ألوان',
'هدية يومية بسلسلة، عملات وجواهر، متجر مكافآت، إنجازات، تحدٍّ يومي وصندوق مكافأة؛ صعوبة حقيقية: التلميحات والتراجع والمساعدة فقط في المستويات العشرة الأولى ولا تُشترى بعدها، ثم شبكات حتى 20×20 وخمسة ألوان وأرقام باهتة وقلوب حتى صفر أخطاء تجعل اللاعب يقف ويفكر لشهر أو أكثر',
'رسوم أصلية مولّدة: صورة رئيسية، 17 صورة عوالم، بلاطات خانات لامعة، أيقونات وأزرار كارتونية PNG بنص حي',
'موسيقى MP3 أصلية، مقطع لكل عالم، مع مؤثرات صوتية، كلها مضمنة',
'خمس لغات جاهزة: الإنجليزية والعربية (RTL) والفرنسية والإسبانية والبرتغالية؛ واللوحة نفسها تبقى دائما من اليسار إلى اليمين',
'ملف إعداد واحد للعلامة: أعد تسمية اللعبة وبدّل الشعار والألوان وأظهر اعتماد الناشر أو أخفه'],
'inside':'ما داخل الحزمة',
'inside_items':['لعبة HTML5 كاملة (HTML وCSS وJavaScript) جاهزة للاستضافة',
'كل رسوم PNG: الصورة الرئيسية، 17 صورة عوالم، بلاطات الخانات، أيقونات وأزرار',
'ملفات الأصوات والموسيقى (MP3)',
'شهادة بيع بشروط الترخيص وسياسة الاسترجاع لنسختك',
'دليل تثبيت خطوة بخطوة: استضافة المواقع وAndroid Studio وCode Assist وأدوات شائعة أخرى',
'مشروع Android Studio / Gradle نظيف بلا مفاتيح توقيع؛ توقّع بمفتاحك الخاص',
'ملف إعداد العلامة لتغيير الاسم والألوان واعتماد الناشر'],
'compat':['التوافق — مختبر بصدق','HTML5 قياسي بلا اعتماديات مغلقة. المختبر حتى الآن: متصفح Chromium بأحجام الهاتف واللوحة والحاسوب، الاستضافة الثابتة والتضمين iframe، اللمس والفأرة. لم يُجمَّع هنا بعد: Android Studio/WebView وCode Assist (لا SDK في بيئة بنائنا)؛ الحزمة تضم مشروع Gradle وأدلة خطوة بخطوة ومصفوفة التوافق المختبرة كاملة.'],
'faq':'أسئلة',
'faqs':[['هل أستطيع إعادة تسمية اللعبة؟','نعم. ملف إعداد واحد يتحكم في الاسم والشعار والألوان واعتماد الناشر.'],
['هل أحتاج خادما؟','لا. HTML5 ثابت: ارفع المجلد لأي استضافة، أو ضمّنه في iframe.'],
['هل المعاينة هي اللعبة الحقيقية؟','نعم، مرحلتا المعاينة تعملان بنفس المحرك والرسوم والموسيقى في النسخ الكاملة.'],
['ما الفرق بين النسخ؟','الموسعة تضيف ثلاثة عشر عالما بهويتها وشبكات حتى 18×18 وكل المزايا وموسيقى أكثر وشروط ترخيص أوسع. القصوى تصل إلى 1000 مستوى مع 8 أوضاع حصرية بعد المستوى 500 (قبو بلا أخطاء، معرض باهت، معبد صامت، ميزانية لمسات، خانات ذهبية، قاعة بلا علامات، قاعة مرآة، لوحة كبرى).']]},
'fr':{'dir':'ltr','path':'fr/','home':'Accueil boutique',
'title':'NovaGrid — Nonogramme logique en images, jeu HTML5 | Boutique GoPlayNova',
'desc':"NovaGrid est un jeu HTML5 original de logique en images : les nombres à côté des lignes et colonnes disent combien de cases remplies se suivent, et une image apparaît. Premier niveau guidé, grilles de 5x5 à 20x20, jusqu'à 5 couleurs. Aperçu gratuit de 2 niveaux. Standard 120 niveaux, Étendue 500 niveaux sur 17 mondes, Ultime 1000 niveaux.",
'h1':'NovaGrid','sub':'Puzzles logiques en images — remplis les cases selon les nombres, révèle l\'image',
'intro':["Les nombres à côté de chaque ligne et colonne disent combien de cases remplies se suivent — et dans quelle couleur. Remplis les bonnes cases et une image apparaît : un cœur, un château, une baleine… Évident dès la première touche, puis une vraie difficulté qui fait réfléchir : grilles plus grandes, plus de couleurs, indices effacés et des cœurs qui se resserrent jusqu'à zéro."],
'std':'Édition standard','ext':'Édition étendue','price_std':'15 $','price_ext':'50 $',
'preview':"Jouer l'aperçu gratuit",
'previewd':"Deux vrais niveaux du jeu, exactement comme tes joueurs les verront. Le niveau 1 est guidé pas à pas : une ligne de 5, des croix pour les cases vides, puis les colonnes finissent le cœur.",
'editions':'Trois éditions + sur mesure',
'worldsd':"Tous les 30 niveaux, la galerie change d'identité : nouvelle image de monde, matière de boutons, palette et musique — et un nouveau spécial arrive. Le plateau reste le héros : l'explication s'affiche avant le niveau, puis disparaît pendant le jeu.",
'rows':[['Niveaux','120','500'],['Mondes','4','17'],
['Grille et spéciaux','5x5 → 12x12 · deux couleurs, toile large, trois couleurs','5x5 → 18x18 · les 12 spéciaux + combinaisons'],
['Langues','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'],
['Musique et sons','4 pistes + effets','17 pistes + effets'],
['Cadeau du jour, succès, défi','Inclus','Inclus'],
['Crédit éditeur','Petit crédit GoPlayNova','Supprimable entièrement'],
['Licence','Un site web','Conditions élargies (dans le pack)']],
'feats':'Conçu pour votre portail',
'features':[
"Chacune des 1000 images est prouvée à solution unique par la seule logique des lignes — la propagation depuis un plateau vide atteint exactement l'image, aucun pari n'est jamais requis, et aucun niveau ne commence résolu",
"Logique évidente avec premier niveau guidé (une idée à la fois) ; écran propre, plateau le plus grand possible, explication avant le niveau qui disparaît pendant le jeu",
"Un nouveau spécial tous les 30 niveaux : deux couleurs, toile large, trois couleurs, indices effacés, images jumelles, quatre couleurs, toile haute, cœurs serrés, images scènes, grande toile, indices très effacés, cinq couleurs",
"Cadeau du jour avec série, pièces/gemmes, boutique bonus, succès, défi du jour et coffre bonus ; vraie difficulté : indices, annulation et aide seulement dans les 10 premiers niveaux et même pas achetables ensuite, puis grilles jusqu'à 20x20, cinq couleurs, indices effacés et cœurs jusqu'à zéro erreur font réfléchir un mois ou plus",
"Art original généré : art principal, 17 images de mondes, tuiles de cases brillantes, icônes et plaques de boutons PNG cartoon avec texte vivant",
"Musique MP3 originale — un titre par monde — plus effets sonores, tout inclus",
"Cinq langues prêtes : anglais, arabe (RTL), français, espagnol et portugais ; le plateau lui-même reste toujours de gauche à droite",
"Un fichier de marque : renomme le jeu, change logo et couleurs, affiche ou masque le crédit"],
'inside':'Contenu du pack',
'inside_items':['Jeu HTML5 complet (HTML, CSS, JavaScript) prêt à héberger',
"Tout l'art PNG : art principal, 17 mondes, tuiles de cases, icônes et plaques",
'Sons et musiques (MP3)',
'Certificat de vente avec licence et politique de remboursement de votre édition',
"Guide d'installation pas à pas : hébergement web, Android Studio, Code Assist et autres outils populaires",
'Projet Android Studio / Gradle propre, sans clés de signature — vous signez avec la vôtre',
'Fichier de marque pour renommer, couleurs et crédit éditeur'],
'compat':['Compatibilité — testée, honnêtement',"HTML5 standard sans dépendances fermées. Testé : navigateur Chromium aux tailles téléphone, tablette et bureau ; hébergement statique et iframe ; tactile et souris. Pas encore compilé ici : Android Studio/WebView et Code Assist (pas de SDK dans notre environnement) — le pack inclut le projet Gradle, les guides et la matrice complète."],
'faq':'Questions',
'faqs':[['Puis-je renommer le jeu ?','Oui. Un fichier contrôle nom, logo, couleurs et crédit.'],
['Faut-il un serveur ?','Non. HTML5 statique : déposez le dossier chez tout hébergeur, ou intégrez en iframe.'],
["L'aperçu est-il le vrai jeu ?",'Oui — même moteur, art et musique que les éditions complètes.'],
['Différence entre éditions ?',"L'étendue ajoute treize mondes avec leur identité, des grilles jusqu'à 18x18, tous les spéciaux, plus de musique et une licence élargie. L'ultime atteint 1000 niveaux avec 8 modes exclusifs après le niveau 500 (voûte zéro erreur, galerie effacée, temple silencieux, budget de touches, cases dorées, salle sans croix, salle des miroirs, grande toile)."]]},
'es':{'dir':'ltr','path':'es/','home':'Inicio de la tienda',
'title':'NovaGrid — Nonograma lógico de imágenes, juego HTML5 | Tienda GoPlayNova',
'desc':'NovaGrid es un juego HTML5 original de lógica de imágenes: los números junto a filas y columnas dicen cuántas celdas rellenas van seguidas, y aparece una imagen. Primer nivel guiado, cuadrículas de 5x5 a 20x20, hasta 5 colores. Vista previa gratuita de 2 niveles. Estándar 120 niveles, Extendida 500 niveles en 17 mundos, Definitiva 1000 niveles.',
'h1':'NovaGrid','sub':'Puzles lógicos de imágenes — rellena celdas según los números, revela la imagen',
'intro':['Los números junto a cada fila y columna dicen cuántas celdas rellenas van seguidas, y de qué color. Rellena las celdas correctas y aparecerá una imagen: un corazón, un castillo, una ballena… Evidente desde el primer toque, y luego dificultad real que hace pensar: cuadrículas más grandes, más colores, pistas desvanecidas y corazones que se estrechan hasta cero.'],
'std':'Edición estándar','ext':'Edición extendida','price_std':'15 $','price_ext':'50 $',
'preview':'Jugar la vista previa gratuita',
'previewd':'Dos niveles reales del juego, tal como los verán tus jugadores. El nivel 1 es guiado paso a paso: una fila de 5, cruces para las celdas vacías, y las columnas terminan el corazón.',
'editions':'Tres ediciones + personalizado',
'worldsd':'Cada 30 niveles la galería cambia de identidad: nueva imagen de mundo, material de botones, paleta y música, y llega un especial nuevo. El tablero siempre es el héroe: la explicación aparece antes del nivel y desaparece durante el juego.',
'rows':[['Niveles','120','500'],['Mundos','4','17'],
['Cuadrícula y especiales','5x5 → 12x12 · dos colores, lienzo ancho, tres colores','5x5 → 18x18 · los 12 especiales + combinaciones'],
['Idiomas','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'],
['Música y sonidos','4 pistas + efectos','17 pistas + efectos'],
['Regalo diario, logros, reto','Incluido','Incluido'],
['Crédito del editor','Pequeño crédito GoPlayNova','Eliminable por completo'],
['Licencia','Un sitio web','Términos ampliados (en el paquete)']],
'feats':'Hecho para tu portal',
'features':[
'Cada una de las 1000 imágenes está probada con solución única por pura lógica de líneas: la propagación desde un tablero vacío alcanza exactamente la imagen, nunca hace falta adivinar, y ningún nivel empieza resuelto',
'Lógica evidente con primer nivel guiado (una idea cada vez); pantalla limpia, tablero lo más grande posible y explicación antes del nivel que desaparece al jugar',
'Un especial nuevo cada 30 niveles: dos colores, lienzo ancho, tres colores, pistas desvanecidas, imágenes gemelas, cuatro colores, lienzo alto, corazones justos, imágenes escena, gran lienzo, pistas muy desvanecidas, cinco colores',
'Regalo diario con racha, monedas/gemas, tienda bonus, logros, desafío diario y cofre bonus; dificultad real: pistas, deshacer y ayuda solo en los 10 primeros niveles y ni siquiera comprables después; luego cuadrículas hasta 20x20, cinco colores, pistas desvanecidas y corazones hasta cero errores hacen pensar durante un mes o más',
'Arte original generado: arte principal, 17 imágenes de mundos, baldosas de celdas brillantes, iconos y placas PNG con texto vivo',
'Música MP3 original — una pista por mundo — más efectos de sonido, todo incluido',
'Cinco idiomas listos: inglés, árabe (RTL), francés, español y portugués; el tablero siempre va de izquierda a derecha',
'Un archivo de marca: renombra el juego, cambia logo y colores, muestra u oculta el crédito'],
'inside':'Qué incluye el paquete',
'inside_items':['Juego HTML5 completo (HTML, CSS, JavaScript) listo para alojar',
'Todo el arte PNG: arte principal, 17 mundos, baldosas de celdas, iconos y placas',
'Sonidos y música (MP3)',
'Certificado de venta con licencia y política de reembolso de tu edición',
'Guía de instalación paso a paso: hosting web, Android Studio, Code Assist y otras herramientas populares',
'Proyecto Android Studio / Gradle limpio, sin claves de firma: firmas con la tuya',
'Archivo de marca para renombrar, colores y crédito'],
'compat':['Compatibilidad — probada, con honestidad','HTML5 estándar sin dependencias cerradas. Probado: navegador Chromium en tamaños de teléfono, tableta y escritorio; hosting estático e iframe; tacto y ratón. Aún no compilado aquí: Android Studio/WebView y Code Assist (sin SDK en nuestro entorno); el paquete incluye el proyecto Gradle, guías y la matriz completa.'],
'faq':'Preguntas',
'faqs':[['¿Puedo renombrar el juego?','Sí. Un archivo controla nombre, logo, colores y crédito.'],
['¿Necesito un servidor?','No. HTML5 estático: sube la carpeta a cualquier hosting o incrústalo en un iframe.'],
['¿La vista previa es el juego real?','Sí: mismo motor, arte y música que las ediciones completas.'],
['¿Diferencia entre ediciones?','La extendida añade trece mundos con su identidad, cuadrículas hasta 18x18, todos los especiales, más música y licencia más amplia. La definitiva llega a 1000 niveles con 8 modos exclusivos tras el nivel 500 (bóveda sin errores, galería desvanecida, templo silencioso, presupuesto de toques, celdas doradas, sala sin cruces, sala de espejos, gran lienzo).']]},
'pt':{'dir':'ltr','path':'pt/','home':'Início da loja',
'title':'NovaGrid — Nonograma lógico de imagens, jogo HTML5 | Loja GoPlayNova',
'desc':'NovaGrid é um jogo HTML5 original de lógica de imagens: os números ao lado das linhas e colunas dizem quantas células preenchidas vão seguidas, e uma imagem aparece. Primeiro nível guiado, grelhas de 5x5 a 20x20, até 5 cores. Prévia gratuita de 2 níveis. Padrão 120 níveis, Estendida 500 níveis em 17 mundos, Definitiva 1000 níveis.',
'h1':'NovaGrid','sub':'Puzzles lógicos de imagens — preenche células pelos números, revela a imagem',
'intro':['Os números ao lado de cada linha e coluna dizem quantas células preenchidas vão seguidas — e de que cor. Preenche as células certas e uma imagem aparece: um coração, um castelo, uma baleia… Óbvio desde o primeiro toque, depois dificuldade real que faz pensar: grelhas maiores, mais cores, pistas desvanecidas e corações que apertam até zero.'],
'std':'Edição padrão','ext':'Edição estendida','price_std':'15 $','price_ext':'50 $',
'preview':'Jogar a prévia gratuita',
'previewd':'Dois níveis reais do jogo, exatamente como os teus jogadores os verão. O nível 1 é guiado passo a passo: uma linha de 5, cruzes para as células vazias, e as colunas terminam o coração.',
'editions':'Três edições + personalizado',
'worldsd':'A cada 30 níveis a galeria muda de identidade: nova imagem de mundo, material de botões, paleta e música — e chega um especial novo. O tabuleiro é sempre o herói: a explicação aparece antes do nível e desaparece durante o jogo.',
'rows':[['Níveis','120','500'],['Mundos','4','17'],
['Grelha e especiais','5x5 → 12x12 · duas cores, tela larga, três cores','5x5 → 18x18 · os 12 especiais + combinações'],
['Idiomas','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'],
['Música e sons','4 faixas + efeitos','17 faixas + efeitos'],
['Presente diário, conquistas, desafio','Incluído','Incluído'],
['Crédito da editora','Pequeno crédito GoPlayNova','Removível por completo'],
['Licença','Um site','Termos alargados (no pacote)']],
'feats':'Feito para o seu portal',
'features':[
'Cada uma das 1000 imagens está provada com solução única pela pura lógica das linhas — a propagação desde um tabuleiro vazio alcança exatamente a imagem, nunca é preciso adivinhar, e nenhum nível começa resolvido',
'Lógica óbvia com primeiro nível guiado (uma ideia de cada vez); ecrã limpo, tabuleiro o maior possível e explicação antes do nível que desaparece ao jogar',
'Um especial novo a cada 30 níveis: duas cores, tela larga, três cores, pistas desvanecidas, imagens gémeas, quatro cores, tela alta, corações apertados, imagens cena, grande tela, pistas muito desvanecidas, cinco cores',
'Presente diário com sequência, moedas/gemas, loja bónus, conquistas, desafio diário e baú bónus; dificuldade real: dicas, anular e ajuda só nos 10 primeiros níveis e nem compráveis depois; depois grelhas até 20x20, cinco cores, pistas desvanecidas e corações até zero erros fazem pensar durante um mês ou mais',
'Arte original gerada: arte principal, 17 imagens de mundos, ladrilhos de células brilhantes, ícones e placas PNG com texto vivo',
'Música MP3 original — uma faixa por mundo — mais efeitos sonoros, tudo incluído',
'Cinco idiomas prontos: inglês, árabe (RTL), francês, espanhol e português; o tabuleiro fica sempre da esquerda para a direita',
'Um arquivo de marca: renomeia o jogo, muda logótipo e cores, mostra ou oculta o crédito'],
'inside':'O que vem no pacote',
'inside_items':['Jogo HTML5 completo (HTML, CSS, JavaScript) pronto a alojar',
'Toda a arte PNG: arte principal, 17 mundos, ladrilhos de células, ícones e placas',
'Sons e música (MP3)',
'Certificado de venda com licença e política de reembolso da sua edição',
'Guia de instalação passo a passo: alojamento web, Android Studio, Code Assist e outras ferramentas populares',
'Projeto Android Studio / Gradle limpo, sem chaves de assinatura — assina com a sua',
'Arquivo de marca para renomear, cores e crédito'],
'compat':['Compatibilidade — testada, com honestidade','HTML5 padrão sem dependências fechadas. Testado: navegador Chromium em tamanhos de telemóvel, tablet e computador; alojamento estático e iframe; toque e rato. Ainda não compilado aqui: Android Studio/WebView e Code Assist (sem SDK no nosso ambiente); o pacote inclui o projeto Gradle, guias e a matriz completa.'],
'faq':'Perguntas',
'faqs':[['Posso renomear o jogo?','Sim. Um arquivo controla nome, logótipo, cores e crédito.'],
['Preciso de servidor?','Não. HTML5 estático: envie a pasta para qualquer alojamento ou incorpore num iframe.'],
['A prévia é o jogo real?','Sim: mesmo motor, arte e música das edições completas.'],
['Diferença entre edições?','A estendida adiciona treze mundos com a sua identidade, grelhas até 18x18, todos os especiais, mais música e licença mais ampla. A definitiva chega a 1000 níveis com 8 modos exclusivos após o nível 500 (abóbada sem erros, galeria desvanecida, templo silencioso, orçamento de toques, células douradas, sala sem cruzes, sala de espelhos, grande tela).']]}}
REFUND={'en': 'Refund policy: if a confirmed technical defect stops the game from working, we fix it first — and if it cannot be fixed, we refund the purchase price. Full terms are inside the package license and install guide.', 'ar': 'سياسة الاسترجاع: إذا منع عيب تقني مؤكد اللعبة من العمل، نصلحه أولا، وإن تعذر الإصلاح نرجع ثمن الشراء. الشروط الكاملة داخل ترخيص الحزمة ودليل التثبيت.', 'fr': 'Politique de remboursement : si un défaut technique confirmé empêche le jeu de fonctionner, nous le corrigeons d’abord — et s’il ne peut pas être corrigé, nous remboursons le prix d’achat. Conditions complètes dans la licence et le guide du pack.', 'es': 'Política de reembolso: si un defecto técnico confirmado impide que el juego funcione, primero lo corregimos; si no se puede corregir, devolvemos el precio de compra. Términos completos en la licencia y la guía del paquete.', 'pt': 'Política de reembolso: se um defeito técnico confirmado impedir o jogo de funcionar, primeiro corrigimos — e se não puder ser corrigido, devolvemos o preço da compra. Termos completos na licença e no guia do pacote.'}
TIERS={'en': '<strong>Three editions to choose from:</strong> Standard — 120 levels · $15 &nbsp;·&nbsp; Extended — 500 levels · $50 &nbsp;·&nbsp; Ultimate — 1000 levels · $91 — plus a <a href="/{path}custom/">🎯 custom order</a> if you want your own levels and conditions.', 'ar': '<strong>ثلاث نسخ للاختيار:</strong> المتوسطة — 120 مستوى · 15 دولارا &nbsp;·&nbsp; الموسعة — 500 مستوى · 50 دولارا &nbsp;·&nbsp; القصوى — 1000 مستوى · 91 دولارا، إضافة إلى <a href="/{path}custom/">🎯 طلب لعبة مخصصة</a> إن أردت مستوياتك وشروطك الخاصة.', 'fr': '<strong>Trois éditions au choix :</strong> Standard — 120 niveaux · 15 $ &nbsp;·&nbsp; Étendue — 500 niveaux · 50 $ &nbsp;·&nbsp; Ultime — 1000 niveaux · 91 $ — plus une <a href="/{path}custom/">🎯 commande sur mesure</a> pour vos propres niveaux et conditions.', 'es': '<strong>Tres ediciones para elegir:</strong> Estándar — 120 niveles · 15 $ &nbsp;·&nbsp; Extendida — 500 niveles · 50 $ &nbsp;·&nbsp; Definitiva — 1000 niveles · 91 $, además de un <a href="/{path}custom/">🎯 pedido personalizado</a> con tus propios niveles y condiciones.', 'pt': '<strong>Três edições para escolher:</strong> Padrão — 120 níveis · 15 $ &nbsp;·&nbsp; Estendida — 500 níveis · 50 $ &nbsp;·&nbsp; Definitiva — 1000 níveis · 91 $, além de um <a href="/{path}custom/">🎯 pedido personalizado</a> com os seus níveis e condições.'}
CSS="*{box-sizing:border-box}html,body{overflow-x:hidden;max-width:100%}.badge{margin:2px 0}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#071c29;color:#e6f4ec;line-height:1.65}main{max-width:1080px;margin:auto;padding:10px 20px 52px}.hero{display:grid;grid-template-columns:1fr;gap:22px;align-items:center}@media(min-width:1024px){.hero{grid-template-columns:1.15fr .85fr}}h1{font-size:clamp(30px,6vw,48px);line-height:1.18;margin:8px 0;color:#fff}.sub{color:#ffb703;font-weight:700;font-size:19px}.badge{display:inline-block;background:#ffb703;color:#2a1a00;font-weight:800;border-radius:999px;padding:4px 14px}.hero img{width:100%;height:auto;border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.45)}h2{margin:42px 0 14px;font-size:27px;color:#fff}.card{background:#0f2f24;border:1px solid #1e4a3a;border-radius:18px;padding:20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}ul{padding-inline-start:22px}li{margin:7px 0}.worlds{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.worlds img{width:100%;height:auto;border-radius:16px;display:block}table{width:100%;border-collapse:collapse;background:#0f2f24;border-radius:16px;overflow:hidden}th,td{padding:13px 15px;text-align:start;border-bottom:1px solid #1e4a3a}th{background:#17402f;color:#fff}.price{color:#f4b41a;font-weight:800}.note{color:#a9cbb4}.buyrow{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:20px 0;width:100%;padding-inline:8px}.buybtn{position:relative;display:flex;align-items:center;justify-content:center;text-align:center;gap:8px;width:100%;max-width:100%;min-width:0;height:auto;min-height:64px;flex-wrap:wrap;white-space:normal;overflow-wrap:anywhere;font-weight:900;text-decoration:none;padding:10px 12px;border-radius:20px;font-size:clamp(14px,1.6vw,17px);line-height:1.25;border:2px solid rgba(0,0,0,.25);box-shadow:0 10px 24px rgba(0,0,0,.28),0 3px 8px rgba(0,0,0,.18),inset 0 1px 0 rgba(255,255,255,.55);transition:transform .12s ease,box-shadow .12s ease,filter .12s ease;overflow:hidden}.buybtn::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.45) 48%,transparent 62%);transform:translateX(-120%);transition:transform .45s ease;pointer-events:none}.buybtn:hover{transform:translateY(-2px);filter:brightness(1.06);box-shadow:0 14px 30px rgba(0,0,0,.30),0 4px 10px rgba(0,0,0,.20),inset 0 1px 0 rgba(255,255,255,.55)}.buybtn:hover::after{transform:translateX(120%)}.buybtn:active{transform:translateY(1px);box-shadow:0 5px 14px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.5)}.buybtn img{width:26px;height:26px;flex:0 0 auto;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));animation:buybob 1.6s ease-in-out infinite}.buybtn.ext img{animation-delay:.4s}@keyframes buybob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-3px) rotate(4deg)}}@media(max-width:640px){.buyrow{gap:10px}.buybtn{min-height:62px;font-size:16px;padding:12px 14px}}.buyrow a.buybtn.gumroad-button{display:flex!important;width:100%!important;max-width:100%!important;height:auto!important;min-height:64px!important;white-space:normal!important;text-align:center!important;justify-content:center!important;align-items:center!important;flex-wrap:wrap!important;box-sizing:border-box!important}.buybtn>*{max-width:100%}.tiers a{color:inherit;font-weight:900;text-decoration:underline;text-underline-offset:3px}.customcta{display:flex;align-items:center;justify-content:center;gap:10px;width:calc(100% - 16px);min-height:62px;margin:-8px 8px 20px;padding:12px 16px;border-radius:20px;background:linear-gradient(180deg,#fda4af,#e11d63 55%,#be123c);color:#fff!important;font-weight:900;font-size:17px;text-decoration:none;text-align:center;border:2px solid rgba(0,0,0,.25);box-shadow:0 10px 24px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.55)}.customcta img{width:28px;height:28px}.tiers{margin:16px 0 0;padding:12px 16px;border-radius:16px;background:rgba(255,183,3,.14);border:1px solid rgba(255,183,3,.5);font-weight:700;text-align:center;line-height:1.55}.buybtn{background:linear-gradient(180deg,#5eead4,#2fbf71 55%,#15803d);color:#04240f}.buybtn.ext{background:linear-gradient(180deg,#fde68a,#f4b41a 55%,#d97706);color:#2a1a00}.buybtn.ult{background:linear-gradient(180deg,#c084fc,#9333ea 55%,#6d28d9);color:#fff}.status{border:1px solid rgba(255,183,3,.5);background:rgba(255,183,3,.08);border-radius:16px;padding:16px 18px}footer{text-align:center;color:#8fb59c;padding:24px;font-size:14px}footer a{color:#cfe9d8}.crumb a{color:#bcdcc8}@media(max-width:420px){th,td{padding:9px 8px;font-size:13px}main{padding:10px 14px 44px}}@media(max-width:340px){h1{font-size:25px}h2{font-size:22px}.sub{font-size:16px}}"+H.CSS+H.LIGHT

SHOTS={'en': 'Real gameplay — hard levels', 'ar': 'لعب حقيقي — مستويات صعبة', 'fr': 'Gameplay réel — niveaux difficiles', 'es': 'Juego real — niveles difíciles', 'pt': 'Jogabilidade real — níveis difíceis'}
def page(code,d):
    alt=''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{v["path"]}products/novagrid/">' for c,v in P.items())
    feats=''.join(f'<li>{f}</li>' for f in d['features'])
    inside=''.join(f'<li>{f}</li>' for f in d['inside_items'])
    rows=''.join(f'<tr><th>{a}</th><td>{b}</td><td>{c}</td><td>{ULT[code][3][i] if i<len(ULT[code][3]) else c}</td></tr>' for i,(a,b,c) in enumerate(d['rows']))
    faqs=''.join(f'<article class="card"><h3>{q}</h3><p>{a}</p></article>' for q,a in d['faqs'])
    shots=''.join(f'<figure style="margin:0"><img src="/products/novagrid/assets/shot{i}-480.webp?v=en1" width="480" height="803" loading="lazy" alt="novagrid gameplay level {lv}"><figcaption style="text-align:center;font-weight:700">{lv}</figcaption></figure>' for i,lv in enumerate([118, 237, 359, 491],1))
    worlds=''.join(f'<img src="/products/novagrid/assets/world{i}-480.webp" width="480" height="480" loading="lazy" alt="NovaGrid world {i}">' for i in (1,5,9,13))
    intro=''.join(f'<p>{p}</p>' for p in d['intro'])
    tiers=f'<p class="tiers">{TIERS[code].format(path=d['path'])}</p>'
    tiers=f'<p class="tiers">{TIERS[code].format(path=d['path'])}</p>'
    buyrow=(f'<div class="buyrow"><a class="buybtn gumroad-button" href="{GUMROAD}?wanted=true&variant=Standard%20%E2%80%94%20120%20Levels" data-gumroad-overlay-checkout="true"><img src="/products/novagrid/assets/icon-coin.webp" alt="" width="30" height="30">{BUY[code][0]}</a>'
            f'<a class="buybtn ext gumroad-button" href="{GUMROAD}?wanted=true&variant=Extended%20%E2%80%94%20500%20levels%20%2F%2017%20worlds" data-gumroad-overlay-checkout="true"><img src="/products/novagrid/assets/icon-star.webp" alt="" width="30" height="30">{BUY[code][1]}</a><a class="buybtn ult gumroad-button" href="{GUMROAD}?wanted=true&variant=Ultimate%20%E2%80%94%201000%20levels%20%2F%2034%20worlds" data-gumroad-overlay-checkout="true"><img src="/products/novagrid/assets/icon-trophy.webp" alt="" width="30" height="30">{ULT[code][2]}</a></div>')
    buyrow+='<a class="customcta" href="/'+d['path']+'custom/"><img src="/assets/ui/icon-custom.webp" alt="" width="28" height="28">'+H.CUSTOM[code][2:]+'</a>'
    ld=json.dumps({"@context":"https://schema.org","@type":"Product","name":"NovaGrid — Picture Logic Puzzles",
      "description":d['desc'],"image":"https://store.goplaynova.com/products/novagrid/assets/hero.webp",
      "brand":{"@type":"Brand","name":"GoPlayNova"},"offers":{"@type":"AggregateOffer","priceCurrency":"USD","lowPrice":"15","highPrice":"91","offerCount":"3","availability":"https://schema.org/InStock"}},ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{d['dir']}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{d['title']}</title><meta name="description" content="{d['desc']}">
<link rel="canonical" href="https://store.goplaynova.com/{d['path']}products/novagrid/">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/products/novagrid/">
<meta property="og:type" content="product"><meta property="og:title" content="{d['title']}">
<meta property="og:description" content="{d['desc']}"><meta property="og:image" content="https://store.goplaynova.com/products/novagrid/assets/hero.webp">
<meta name="keywords" content="nonogram game, picture logic puzzle, number puzzle, grid puzzle, HTML5 puzzle game, puzzle game source code, buy HTML5 game, rebrandable puzzle game, Android Studio game template, Code Assist game"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="GoPlayNova Store"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#071c29">{H.THEME_INIT}{H.lang_init(code,d['path'],'products/novagrid/')}{H.FAVICON}<style>{CSS}</style>
<link rel="stylesheet" href="/products/novagrid/game.css?v={CSSV}">
<script type="application/ld+json">{ld}</script></head><body>
{H.header(code,d['path'],'products/novagrid/')}
<main><p class="crumb"><a href="/{d['path']}"><span class="arr">‹</span><img src="/assets/ui/store-logo.webp?v={H.V["store-logo"]}" width="26" height="26" alt="">{d['home']}</a></p>
<section class="hero"><div><span class="badge">HTML5 · Logic</span><h1>{d['h1']}</h1><p class="sub">{d['sub']}</p>{intro}{tiers}{buyrow}</div>
<img src="/products/novagrid/assets/hero-480.webp" srcset="/products/novagrid/assets/hero-480.webp 480w,/products/novagrid/assets/hero.webp 960w" sizes="(max-width:820px) 92vw,460px" width="480" height="270" fetchpriority="high" alt="NovaGrid"></section>
<h2 id="preview">{d['preview']}</h2><p class="note">{d['previewd']}</p>
<div class="playcta"><button type="button" onclick="document.getElementById('novagrid-game').scrollIntoView({{behavior:'smooth',block:'center'}});var b=document.querySelector('#novagrid-game #aq-play');if(b)setTimeout(function(){{b.click()}},450)">▶ {d['preview']}</button></div>
<div id="novagrid-game"></div>
<h2 id="editions">{d['editions']}</h2><p class="note">{d['worldsd']}</p>
<div style="overflow-x:auto"><table><tr><th></th><th>{d['std']}<br><span class="price">{d['price_std']}</span></th><th>{d['ext']}<br><span class="price">{d['price_ext']}</span></th><th>{ULT[code][0]}<br><span class="price">{ULT[code][1]}</span></th></tr>{rows}</table></div><p class="note">{ULT[code][4].format(path=d['path'])}{UPGRADE[code]}</p>
<div class="worlds" style="margin-top:14px">{worlds}</div>
<h2>{SHOTS[code]}</h2><div class="worlds">{shots}</div>
<h2>{d['feats']}</h2><article class="card"><ul>{feats}</ul></article>
<h2>{d['inside']}</h2><article class="card"><ul>{inside}</ul></article>
{buyrow}
<p class="note">{REFUND[code]}</p>
<h2>{d['compat'][0]}</h2><article class="card"><p>{d['compat'][1]}</p></article>
<h2>{d['faq']}</h2><section class="grid">{faqs}</section></main>
{H.related(code,d['path'],'novagrid')}{H.linkcard(code,d['path'])}{H.footer(code,d['path'])}{H.JS}
<script>window.NOVAGRID_I18N={json.dumps(GAME_I18N[code],ensure_ascii=False)};</script>
<script src="/products/novagrid/game-config.js?v={CFGV}" defer></script>
<script src="/products/novagrid/game.js?v={JSV}" defer></script>
<script>(function(){{var slug="store-preview-novagrid";function hit(){{try{{if(sessionStorage.getItem("gpn-"+slug))return;sessionStorage.setItem("gpn-"+slug,"1");}}catch(e){{}}fetch("https://goplaynova-views.goplaynova.workers.dev/hit",{{method:"POST",headers:{{"Content-Type":"application/json"}},body:JSON.stringify({{slug:slug}}),keepalive:true}}).catch(function(){{}});}}document.addEventListener("click",function(e){{if(e.target.closest(".playcta button,#novagrid-game #aq-play"))hit();}},true);}})();</script>
<script src="https://gumroad.com/js/gumroad.js" defer></script>
</body></html>'''

for code,d in P.items():
    p=os.path.join(ROOT,d['path'],'products','novagrid','index.html')
    os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'w',encoding='utf-8').write(page(code,d));print(p)
# complete sitemap: 5 langs x (home + 10 products + 7 sections) = 90, with lastmod
import datetime as _dt
def _lm(rel):
    _f=os.path.join(ROOT,rel,'index.html')
    return (_dt.datetime.fromtimestamp(os.path.getmtime(_f),_dt.timezone.utc).date().isoformat()
            if os.path.exists(_f) else _dt.date.today().isoformat())
urls=[]
for d in P.values():
    for _x in ('','products/aquanova-flow/','products/gemlink-gardens/','products/novasort-alchemy/','products/novamahjong-tales/','products/novaslide-tales/','products/novapairs-tales/','products/novapop-tales/','products/novamaze-tales/','products/novablocks/','products/novagrid/','custom/','bundles/','privacy/','terms/','refund/','license/','contact/'):
        urls.append((f'https://store.goplaynova.com/{d["path"]}{_x}',_lm(d['path']+_x)))
open(os.path.join(ROOT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc><lastmod>{m}</lastmod></url>' for u,m in urls)+'</urlset>')
print('sitemap',len(urls),'css',CSSV,'js',JSV,'cfg',CFGV)
