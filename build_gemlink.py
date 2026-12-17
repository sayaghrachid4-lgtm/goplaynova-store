#!/usr/bin/env python3
"""GemLink Gardens product pages — 5 languages, game-first short text.
Buy buttons duplicated top+bottom (Rachid 2026-12-17), linked to Gumroad
overlay checkout like AquaNova. Run after build_store.py + build_product.py."""
import os, hashlib, json, shutil
import header as H
ROOT=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.expanduser("~/workspace/store-products/gemlink-gardens")
def fp(rel): return hashlib.sha256(open(os.path.join(ROOT,rel),'rb').read()).hexdigest()[:8]

# --- preview runtime assets (2 levels, world 1) ---
prev=os.path.join(ROOT,'products','gemlink-gardens')
os.makedirs(os.path.join(prev,'assets'),exist_ok=True)
shutil.copy2(os.path.join(SRC,'src','game.js'),os.path.join(prev,'game.js'))
shutil.copy2(os.path.join(SRC,'src','game.css'),os.path.join(prev,'game.css'))
from PIL import Image
def conv(png,webp,side=512,q=85):
    img=Image.open(os.path.join(SRC,'package','assets',png)).convert('RGBA')
    img.thumbnail((side,side)); img.save(os.path.join(prev,'assets',webp),'WEBP',quality=q,method=6)
conv('tile.png','tile.webp',256); conv('locked.png','locked.webp',256); conv('publisher-logo.png','publisher-logo.webp',192,90)
conv('hero.png','hero-480.webp',480); conv('hero.png','hero.webp',960)
for g in ["red","blue","green","yellow","purple","orange","pink","teal","white","black"]:
    conv(f'gem-{g}.png',f'gem-{g}.webp',256,88)
for i in ["play","pause","sound-on","sound-off","fullscreen","back","home","restart","hint",
          "levels","settings","trophy","gift","gem","chest","calendar","star","lock","heart","coin"]:
    conv(f'icon-{i}.png',f'icon-{i}.webp',192)
for n in (1,5,9,13,17):
    conv(f'world{n}.png',f'world{n}.webp',768,80)
    conv(f'world{n}.png',f'world{n}-480.webp',480,80)
conv('btn-world1.png','btn-world1.webp',512)
with open(os.path.join(prev,'game-config.js'),'w') as f:
    f.write('''window.GEMLINK_CONFIG={gameName:"GemLink Gardens",tagline:"Gem Link Puzzle",
logoImage:"assets/hero-480.webp",colors:{accent:"#2fbf71",accent2:"#f4b41a"},
publisher:"GoPlayNova",showPublisher:true,publisherLogo:"/products/gemlink-gardens/assets/publisher-logo.webp",edition:"preview",maxLevel:2,preview:true,
assetBase:"/products/gemlink-gardens/assets/",storageKey:"gemlink-preview-v1"};\n''')
CSSV=fp('products/gemlink-gardens/game.css');JSV=fp('products/gemlink-gardens/game.js');CFGV=fp('products/gemlink-gardens/game-config.js')

# game i18n: reuse AquaNova dicts, retitle keys
seg=open(os.path.join(ROOT,'build_product.py')).read()
GAME_I18N=eval(seg[seg.index('GAME_I18N=')+10:seg.index('\n}\n',seg.index('GAME_I18N='))+2])
SUB={'en':'Gem Link Puzzle','ar':'ألغاز وصل الجواهر','fr':'Puzzle de gemmes','es':'Puzle de gemas','pt':'Puzzle de gemas'}
WELL={'en':'Garden complete!','ar':'اكتملت الحديقة!','fr':'Jardin terminé !','es':'¡Jardín completo!','pt':'Jardim completo!'}
PREV_END={'en':'That was the free preview. The full game continues through 4 worlds in the Standard edition — and 17 worlds in the Extended edition.',
'ar':'كانت هذه المعاينة المجانية. اللعبة الكاملة تكمل عبر 4 عوالم في النسخة المتوسطة، و17 عالما في النسخة الموسعة.',
'fr':"C'était l'aperçu gratuit. Le jeu complet traverse 4 mondes en édition standard — et 17 mondes en édition étendue.",
'es':'Esa fue la vista previa gratuita. El juego completo recorre 4 mundos en la edición estándar y 17 mundos en la extendida.',
'pt':'Essa foi a prévia gratuita. O jogo completo atravessa 4 mundos na edição padrão — e 17 mundos na edição estendida.'}
for code,d in GAME_I18N.items():
    d['subtitle']=SUB[code]; d['wellDone']=WELL[code]; d['previewEnd']=PREV_END[code]
    d['editionNote']='2 · preview'; d['finalEnd']=PREV_END[code]
    d['moves']={'en':'Paths','ar':'المسارات','fr':'Chemins','es':'Caminos','pt':'Caminhos'}[code]

BUY={'en':('Buy Standard — $15','Buy Extended — $50'),'ar':('اشترِ المتوسطة — 15 دولارا','اشترِ الموسعة — 50 دولارا'),
'fr':('Acheter Standard — 15 $','Acheter Étendue — 50 $'),'es':('Comprar Estándar — 15 $','Comprar Extendida — 50 $'),
'pt':('Comprar Padrão — 15 $','Comprar Estendida — 50 $')}
GUMROAD='https://otoukimtdigistore.gumroad.com/l/gemlink-gardens'
UPGRADE={'en':'Upgrade: bought Standard first? Contact us with your purchase email and we will send a private code for $15 off Extended, so you pay only the $35 difference.',
'ar':'الترقية: اشتريت المتوسطة أولا؟ راسلنا بإيميل الشراء ونرسل لك كودا خاصا بخصم 15 دولارا على الموسعة، فتدفع فرق 35 دولارا فقط.',
'fr':'Mise à niveau : vous avez d’abord acheté Standard ? Écrivez-nous avec l’e-mail d’achat et nous vous enverrons un code privé de 15 $ de réduction sur Étendue : vous ne payez que la différence de 35 $.',
'es':'Actualización: ¿compraste primero Estándar? Escríbenos con el correo de compra y te enviaremos un código privado de 15 $ de descuento en Extendida, así pagas solo la diferencia de 35 $.',
'pt':'Atualização: comprou primeiro Padrão? Escreva-nos com o e-mail da compra e enviaremos um código privado de 15 $ de desconto na Estendida, pagando apenas a diferença de 35 $.'}
REFUND={'en':'Refund policy: if a confirmed technical defect stops the game from working, we fix it first — and if it cannot be fixed, we refund the purchase price. Full terms are inside the package license and install guide.',
'ar':'سياسة الاسترجاع: إذا منع عيب تقني مؤكد اللعبة من العمل، نصلحه أولا، وإن تعذر الإصلاح نرجع ثمن الشراء. الشروط الكاملة داخل ترخيص الحزمة ودليل التثبيت.',
'fr':'Politique de remboursement : si un défaut technique confirmé empêche le jeu de fonctionner, nous le corrigeons d’abord — et s’il ne peut pas être corrigé, nous remboursons le prix d’achat. Conditions complètes dans la licence et le guide du pack.',
'es':'Política de reembolso: si un defecto técnico confirmado impide que el juego funcione, primero lo corregimos; si no se puede corregir, devolvemos el precio de compra. Términos completos en la licencia y la guía del paquete.',
'pt':'Política de reembolso: se um defeito técnico confirmado impedir o jogo de funcionar, primeiro corrigimos — e se não puder ser corrigido, devolvemos o preço da compra. Termos completos na licença e no guia do pacote.'}

P={
'en':dict(dir='ltr',path='',home='Store home',
 title='GemLink Gardens — Gem Link Puzzle HTML5 Game Source | GoPlayNova Store',
 desc='GemLink Gardens is an original gem-link HTML5 puzzle: connect matching gems and fill the whole board. Play the free 2-level preview. Standard 120 levels, Extended 500 levels across 17 worlds.',
 h1='GemLink Gardens',sub='Gem Link Puzzle — connect the gems, fill the garden',
 intro=['Drag a path between every pair of matching gems and cover the whole board without crossing. Calm to look at, quietly demanding to solve.'],
 std='Standard edition',ext='Extended edition',price_std='$15',price_ext='$50',
 preview='Play the free preview',previewd='Two real levels from the game, exactly as your players will see them. Drag from a gem to its twin and fill every tile.',
 editions='Two editions',worldsd='Every 30 levels the garden changes identity: new background, button material, palette and music.',
 rows=[('Levels','120','500'),('Worlds','4','17'),('Boards','5×5 → 7×7, walls','up to 9×9, walls + locked cells'),
       ('Languages','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'),
       ('Music & sounds','4 world tracks + SFX','17 world tracks + SFX'),
       ('Daily gift, achievements, challenge','Included','Included'),
       ('Publisher credit','Small GoPlayNova credit','Removable completely'),
       ('License','One website','Broader terms (see package)')],
 feats='Built for your portal',features=[
  'Deterministic level engine — every level always builds the same tested, solvable board, never starting solved',
  'Boards grow from a gentle 4×4 to a demanding 9×9 with up to 10 gem colours, walls and locked cells',
  'Daily gift with streak, coins/gems, bonus shop, 10 achievements, daily challenge and bonus chest',
  'Original generated artwork: hero art, 17 world backgrounds, semi-realistic gems, cartoon PNG icons and button plates with live text',
  'Original MP3 music — one track per world — plus sound effects, all included',
  'Five languages ready: English, Arabic (RTL), French, Spanish and Portuguese',
  'One brand config file: rename the game, swap the logo, change colors, show or hide the publisher credit',
  'Lightweight static HTML5 — no build step, works in any modern browser and inside iframes'],
 inside='What is inside the package',inside_items=[
  'Complete HTML5 game (HTML, CSS, JavaScript) ready to host',
  'All PNG artwork: hero art, world backgrounds, gems, icons and button plates',
  'Sounds and music files (MP3)',
  'Sale certificate with the license terms and refund policy for your edition',
  'Step-by-step installation guide: website hosting, Android Studio, Code Assist and other popular tools',
  'Android Studio / Gradle project, clean with no signing keys — you sign with your own key',
  'Brand config file for renaming, colors and publisher credit'],
 compat=('Compatibility — tested, honestly','Standard HTML5 with no closed dependencies. Tested so far: Chromium-based browser at phone, tablet and desktop sizes; static hosting and iframe embedding; touch and mouse. Not yet compiled here: Android Studio/WebView and Code Assist (no SDK in our build environment) — the package includes the Gradle project and step-by-step guides, and the full tested-compatibility matrix.'),
 faq='Questions',faqs=[('Can I rename the game?','Yes. One config file controls the name, logo, colors and publisher credit.'),
  ('Do I need a server?','No. It is static HTML5: upload the folder to any web host, or embed it in an iframe.'),
  ('Is the preview the real game?','Yes — the two preview levels run the same engine, artwork and music as the full editions.'),
  ('What is the difference between editions?','Extended is not just more levels: thirteen extra worlds with their own identity, larger boards, locked cells, more music and broader license terms.')]),
'ar':dict(dir='rtl',path='ar/',home='رئيسية المتجر',
 title='GemLink Gardens — لعبة ألغاز وصل الجواهر HTML5 | متجر GoPlayNova',
 desc='GemLink Gardens لعبة ألغاز أصلية: صِل الجواهر المتشابهة واملأ اللوحة كلها. العب المعاينة المجانية بمرحلتين. المتوسطة 120 مرحلة، والموسعة 500 مرحلة عبر 17 عالما.',
 h1='GemLink Gardens',sub='ألغاز وصل الجواهر — صِل الجواهر واملأ الحديقة',
 intro=['اسحب مسارا بين كل زوج جواهر متشابهة وغطِّ اللوحة كلها دون تقاطع. هادئة في النظر، ومتطلبة بهدوء في الحل.'],
 std='النسخة المتوسطة',ext='النسخة الموسعة',price_std='15 دولارا',price_ext='50 دولارا',
 preview='العب المعاينة المجانية',previewd='مرحلتان حقيقيتان من اللعبة كما سيراهما لاعبوك تماما. اسحب من جوهرة إلى توأمها واملأ كل بلاطة.',
 editions='نسختان',worldsd='كل 30 مرحلة تتبدل هوية الحديقة: خلفية وأزرار وألوان وموسيقى جديدة.',
 rows=[('المراحل','120','500'),('العوالم','4','17'),('الألواح','5×5 إلى 7×7 مع جدران','حتى 9×9 مع جدران وخلايا مقفلة'),
       ('اللغات','5 (إنجليزية، عربية، فرنسية، إسبانية، برتغالية)','5 (إنجليزية، عربية، فرنسية، إسبانية، برتغالية)'),
       ('الموسيقى والأصوات','4 مقاطع عوالم + مؤثرات','17 مقطع عالم + مؤثرات'),
       ('هدية يومية وإنجازات وتحدٍّ','مشمولة','مشمولة'),
       ('اعتماد الناشر','اعتماد صغير GoPlayNova','قابل للحذف كاملا'),
       ('الترخيص','موقع واحد','شروط أوسع (داخل الحزمة)')],
 feats='مصممة لبوابتك',features=[
  'محرك مراحل حتمي: كل مرحلة تبني دائما نفس اللوحة المختبرة القابلة للحل، ولا تبدأ محلولة أبدا',
  'ألواح تكبر من 4×4 هادئة إلى 9×9 متطلبة بعشرة ألوان جواهر وجدران وخلايا مقفلة',
  'هدية يومية بسلسلة، عملات وجواهر، متجر مكافآت، 10 إنجازات، تحدٍّ يومي وصندوق مكافأة',
  'رسوم أصلية مولدة: صورة رئيسية و17 خلفية عالم وجواهر شبه واقعية وأيقونات وأزرار PNG كارتونية بنص حي',
  'موسيقى MP3 أصلية، مقطع لكل عالم، مع مؤثرات صوتية، كلها مشمولة',
  'خمس لغات جاهزة: الإنجليزية والعربية والفرنسية والإسبانية والبرتغالية',
  'ملف إعداد واحد للعلامة: غيّر الاسم والشعار والألوان واعتماد الناشر',
  'HTML5 ثابت خفيف بلا خطوة بناء، يعمل في أي متصفح حديث وداخل iframe'],
 inside='ما داخل الحزمة',inside_items=[
  'لعبة HTML5 كاملة (HTML وCSS وJavaScript) جاهزة للاستضافة',
  'كل رسوم PNG: الصورة الرئيسية وخلفيات العوالم والجواهر والأيقونات والأزرار',
  'ملفات الأصوات والموسيقى (MP3)',
  'شهادة بيع بشروط الترخيص وسياسة الاسترجاع لنسختك',
  'دليل تثبيت خطوة بخطوة: استضافة المواقع وAndroid Studio وCode Assist وأدوات شائعة أخرى',
  'مشروع Android Studio / Gradle نظيف بلا مفاتيح توقيع؛ توقّع بمفتاحك الخاص',
  'ملف إعداد العلامة لتغيير الاسم والألوان واعتماد الناشر'],
 compat=('التوافق — مختبر بصدق','HTML5 قياسي بلا اعتماديات مغلقة. المختبر حتى الآن: متصفح Chromium بأحجام الهاتف واللوحة والحاسوب، الاستضافة الثابتة والتضمين iframe، اللمس والفأرة. لم يُجمَّع هنا بعد: Android Studio/WebView وCode Assist (لا SDK في بيئة بنائنا)؛ الحزمة تضم مشروع Gradle وأدلة خطوة بخطوة ومصفوفة التوافق المختبرة كاملة.'),
 faq='أسئلة',faqs=[('هل أستطيع إعادة تسمية اللعبة؟','نعم. ملف إعداد واحد يتحكم في الاسم والشعار والألوان واعتماد الناشر.'),
  ('هل أحتاج خادما؟','لا. HTML5 ثابت: ارفع المجلد لأي استضافة، أو ضمّنه في iframe.'),
  ('هل المعاينة هي اللعبة الحقيقية؟','نعم، مرحلتا المعاينة تعملان بنفس المحرك والرسوم والموسيقى في النسختين الكاملتين.'),
  ('ما الفرق بين النسختين؟','الموسعة ليست مراحل أكثر فقط: ثلاثة عشر عالما إضافيا بهوية خاصة وألواح أكبر وخلايا مقفلة وموسيقى أكثر وشروط ترخيص أوسع.')]),
'fr':dict(dir='ltr',path='fr/',home='Accueil boutique',
 title='GemLink Gardens — Puzzle de gemmes HTML5 | GoPlayNova Store',
 desc='GemLink Gardens est un puzzle original : reliez les gemmes identiques et remplissez tout le plateau. Aperçu gratuit de 2 niveaux. Standard 120 niveaux, Étendue 500 niveaux sur 17 mondes.',
 h1='GemLink Gardens',sub='Puzzle de gemmes — reliez les gemmes, remplissez le jardin',
 intro=['Tracez un chemin entre chaque paire de gemmes identiques et couvrez tout le plateau sans croiser.'],
 std='Édition standard',ext='Édition étendue',price_std='15 $',price_ext='50 $',
 preview='Jouer l’aperçu gratuit',previewd='Deux vrais niveaux, exactement comme vos joueurs les verront. Glissez d’une gemme à sa jumelle et remplissez chaque case.',
 editions='Deux éditions',worldsd='Tous les 30 niveaux, le jardin change d’identité : fond, boutons, palette et musique.',
 rows=[('Niveaux','120','500'),('Mondes','4','17'),('Plateaux','5×5 → 7×7, murs','jusqu’à 9×9, murs + cases verrouillées'),
       ('Langues','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'),
       ('Musique et sons','4 pistes + effets','17 pistes + effets'),
       ('Cadeau du jour, succès, défi','Inclus','Inclus'),
       ('Crédit éditeur','Petit crédit GoPlayNova','Supprimable entièrement'),
       ('Licence','Un site web','Conditions élargies (dans le pack)')],
 feats='Conçu pour votre portail',features=[
  'Moteur déterministe : chaque niveau construit toujours le même plateau testé et soluble, jamais déjà résolu',
  'Plateaux de 4×4 paisible à 9×9 exigeant, jusqu’à 10 couleurs, murs et cases verrouillées',
  'Cadeau du jour avec série, pièces/gemmes, boutique bonus, 10 succès, défi du jour et coffre bonus',
  'Art original généré : visuel principal, 17 fonds de mondes, gemmes semi-réalistes, icônes et boutons PNG cartoon à texte vivant',
  'Musique MP3 originale, une piste par monde, plus effets sonores, tout inclus',
  'Cinq langues prêtes : anglais, arabe (RTL), français, espagnol et portugais',
  'Un fichier de marque : renommez, changez logo et couleurs, affichez ou masquez le crédit',
  'HTML5 statique léger, sans build, dans tout navigateur moderne et en iframe'],
 inside='Contenu du pack',inside_items=[
  'Jeu HTML5 complet (HTML, CSS, JavaScript) prêt à héberger',
  'Tout l’art PNG : visuel, fonds de mondes, gemmes, icônes et boutons',
  'Sons et musiques (MP3)',
  'Certificat de vente avec licence et politique de remboursement de votre édition',
  'Guide d’installation pas à pas : hébergement web, Android Studio, Code Assist et autres outils populaires',
  'Projet Android Studio / Gradle propre, sans clés de signature — vous signez avec la vôtre',
  'Fichier de marque pour renommer, couleurs et crédit éditeur'],
 compat=('Compatibilité — testée, honnêtement','HTML5 standard sans dépendances fermées. Testé : navigateur Chromium aux tailles téléphone, tablette et bureau ; hébergement statique et iframe ; tactile et souris. Pas encore compilé ici : Android Studio/WebView et Code Assist (pas de SDK dans notre environnement) — le pack inclut le projet Gradle, les guides et la matrice complète.'),
 faq='Questions',faqs=[('Puis-je renommer le jeu ?','Oui. Un fichier contrôle nom, logo, couleurs et crédit.'),
  ('Faut-il un serveur ?','Non. HTML5 statique : déposez le dossier chez tout hébergeur, ou intégrez en iframe.'),
  ('L’aperçu est-il le vrai jeu ?','Oui — même moteur, art et musique que les éditions complètes.'),
  ('Différence entre éditions ?','L’étendue ajoute treize mondes à identité propre, de plus grands plateaux, des cases verrouillées, plus de musique et une licence élargie.')]),
'es':dict(dir='ltr',path='es/',home='Inicio de la tienda',
 title='GemLink Gardens — Puzle de gemas HTML5 | GoPlayNova Store',
 desc='GemLink Gardens es un puzle original: conecta las gemas iguales y llena todo el tablero. Vista previa gratuita de 2 niveles. Estándar 120 niveles, Extendida 500 niveles en 17 mundos.',
 h1='GemLink Gardens',sub='Puzle de gemas — conecta las gemas, llena el jardín',
 intro=['Traza un camino entre cada par de gemas iguales y cubre todo el tablero sin cruzar.'],
 std='Edición estándar',ext='Edición extendida',price_std='15 $',price_ext='50 $',
 preview='Jugar la vista previa gratuita',previewd='Dos niveles reales, tal como los verán tus jugadores. Arrastra de una gema a su gemela y llena cada casilla.',
 editions='Dos ediciones',worldsd='Cada 30 niveles el jardín cambia de identidad: fondo, botones, paleta y música.',
 rows=[('Niveles','120','500'),('Mundos','4','17'),('Tableros','5×5 → 7×7, muros','hasta 9×9, muros + casillas bloqueadas'),
       ('Idiomas','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'),
       ('Música y sonidos','4 pistas + efectos','17 pistas + efectos'),
       ('Regalo diario, logros, reto','Incluido','Incluido'),
       ('Crédito del editor','Pequeño crédito GoPlayNova','Eliminable por completo'),
       ('Licencia','Un sitio web','Términos ampliados (en el paquete)')],
 feats='Hecho para tu portal',features=[
  'Motor determinista: cada nivel construye siempre el mismo tablero probado y resoluble, nunca resuelto al empezar',
  'Tableros de 4×4 tranquilo a 9×9 exigente, hasta 10 colores, muros y casillas bloqueadas',
  'Regalo diario con racha, monedas/gemas, tienda bonus, 10 logros, reto diario y cofre bonus',
  'Arte original generado: imagen principal, 17 fondos, gemas semirrealistas, iconos y botones PNG cartoon con texto vivo',
  'Música MP3 original, una pista por mundo, más efectos de sonido, todo incluido',
  'Cinco idiomas listos: inglés, árabe (RTL), francés, español y portugués',
  'Un archivo de marca: renombra, cambia logo y colores, muestra u oculta el crédito',
  'HTML5 estático ligero, sin compilación, en cualquier navegador moderno e iframe'],
 inside='Qué incluye el paquete',inside_items=[
  'Juego HTML5 completo (HTML, CSS, JavaScript) listo para alojar',
  'Todo el arte PNG: imagen principal, fondos, gemas, iconos y botones',
  'Sonidos y música (MP3)',
  'Certificado de venta con licencia y política de reembolso de tu edición',
  'Guía de instalación paso a paso: hosting web, Android Studio, Code Assist y otras herramientas populares',
  'Proyecto Android Studio / Gradle limpio, sin claves de firma: firmas con la tuya',
  'Archivo de marca para renombrar, colores y crédito'],
 compat=('Compatibilidad — probada, con honestidad','HTML5 estándar sin dependencias cerradas. Probado: navegador Chromium en tamaños de teléfono, tableta y escritorio; hosting estático e iframe; tacto y ratón. Aún no compilado aquí: Android Studio/WebView y Code Assist (sin SDK en nuestro entorno); el paquete incluye el proyecto Gradle, guías y la matriz completa.'),
 faq='Preguntas',faqs=[('¿Puedo renombrar el juego?','Sí. Un archivo controla nombre, logo, colores y crédito.'),
  ('¿Necesito un servidor?','No. HTML5 estático: sube la carpeta a cualquier hosting o incrústalo en un iframe.'),
  ('¿La vista previa es el juego real?','Sí: mismo motor, arte y música que las ediciones completas.'),
  ('¿Diferencia entre ediciones?','La extendida añade trece mundos con identidad propia, tableros mayores, casillas bloqueadas, más música y licencia ampliada.')]),
'pt':dict(dir='ltr',path='pt/',home='Início da loja',
 title='GemLink Gardens — Puzzle de gemas HTML5 | GoPlayNova Store',
 desc='GemLink Gardens é um puzzle original: ligue as gemas iguais e preencha todo o tabuleiro. Prévia gratuita de 2 níveis. Padrão 120 níveis, Estendida 500 níveis em 17 mundos.',
 h1='GemLink Gardens',sub='Puzzle de gemas — ligue as gemas, preencha o jardim',
 intro=['Trace um caminho entre cada par de gemas iguais e cubra todo o tabuleiro sem cruzar.'],
 std='Edição padrão',ext='Edição estendida',price_std='15 $',price_ext='50 $',
 preview='Jogar a prévia gratuita',previewd='Dois níveis reais, exatamente como os seus jogadores verão. Arraste de uma gema à sua gémea e preencha cada casa.',
 editions='Duas edições',worldsd='A cada 30 níveis o jardim muda de identidade: fundo, botões, paleta e música.',
 rows=[('Níveis','120','500'),('Mundos','4','17'),('Tabuleiros','5×5 → 7×7, muros','até 9×9, muros + casas bloqueadas'),
       ('Idiomas','5 (EN, AR, FR, ES, PT)','5 (EN, AR, FR, ES, PT)'),
       ('Música e sons','4 faixas + efeitos','17 faixas + efeitos'),
       ('Presente diário, conquistas, desafio','Incluído','Incluído'),
       ('Crédito da editora','Pequeno crédito GoPlayNova','Removível por completo'),
       ('Licença','Um site','Termos alargados (no pacote)')],
 feats='Feito para o seu portal',features=[
  'Motor determinista: cada nível constrói sempre o mesmo tabuleiro testado e solúvel, nunca resolvido ao começar',
  'Tabuleiros de 4×4 calmo a 9×9 exigente, até 10 cores, muros e casas bloqueadas',
  'Presente diário com sequência, moedas/gemas, loja bónus, 10 conquistas, desafio diário e baú bónus',
  'Arte original gerada: imagem principal, 17 fundos, gemas semi-realistas, ícones e botões PNG cartoon com texto vivo',
  'Música MP3 original, uma faixa por mundo, mais efeitos sonoros, tudo incluído',
  'Cinco idiomas prontos: inglês, árabe (RTL), francês, espanhol e português',
  'Um arquivo de marca: renomeie, troque logótipo e cores, mostre ou oculte o crédito',
  'HTML5 estático leve, sem build, em qualquer navegador moderno e iframe'],
 inside='O que vem no pacote',inside_items=[
  'Jogo HTML5 completo (HTML, CSS, JavaScript) pronto a alojar',
  'Toda a arte PNG: imagem principal, fundos, gemas, ícones e botões',
  'Sons e música (MP3)',
  'Certificado de venda com licença e política de reembolso da sua edição',
  'Guia de instalação passo a passo: alojamento web, Android Studio, Code Assist e outras ferramentas populares',
  'Projeto Android Studio / Gradle limpo, sem chaves de assinatura — assina com a sua',
  'Arquivo de marca para renomear, cores e crédito'],
 compat=('Compatibilidade — testada, com honestidade','HTML5 padrão sem dependências fechadas. Testado: navegador Chromium em tamanhos de telemóvel, tablet e computador; alojamento estático e iframe; toque e rato. Ainda não compilado aqui: Android Studio/WebView e Code Assist (sem SDK no nosso ambiente); o pacote inclui o projeto Gradle, guias e a matriz completa.'),
 faq='Perguntas',faqs=[('Posso renomear o jogo?','Sim. Um arquivo controla nome, logótipo, cores e crédito.'),
  ('Preciso de servidor?','Não. HTML5 estático: envie a pasta para qualquer alojamento ou incorpore num iframe.'),
  ('A prévia é o jogo real?','Sim: mesmo motor, arte e música das edições completas.'),
  ('Diferença entre edições?','A estendida junta treze mundos com identidade própria, tabuleiros maiores, casas bloqueadas, mais música e licença alargada.')]),
}

CSS="*{box-sizing:border-box}html,body{overflow-x:hidden;max-width:100%}.badge{margin:2px 0}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0a1a12;color:#e6f4ec;line-height:1.65}main{max-width:1080px;margin:auto;padding:10px 20px 52px}.hero{display:grid;grid-template-columns:1fr;gap:22px;align-items:center}@media(min-width:820px){.hero{grid-template-columns:1.15fr .85fr}}h1{font-size:clamp(30px,6vw,48px);line-height:1.18;margin:8px 0;color:#fff}.sub{color:#f4b41a;font-weight:700;font-size:19px}.badge{display:inline-block;background:#2fbf71;color:#04240f;font-weight:800;border-radius:999px;padding:4px 14px}.hero img{width:100%;height:auto;border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.45)}h2{margin:42px 0 14px;font-size:27px;color:#fff}.card{background:#10281a;border:1px solid #1e4a30;border-radius:18px;padding:20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}ul{padding-inline-start:22px}li{margin:7px 0}.worlds{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.worlds img{width:100%;height:auto;border-radius:16px;display:block}table{width:100%;border-collapse:collapse;background:#10281a;border-radius:16px;overflow:hidden}th,td{padding:13px 15px;text-align:start;border-bottom:1px solid #1e4a30}th{background:#173a26;color:#fff}.price{color:#f4b41a;font-weight:800}.note{color:#a9cbb4}.buyrow{display:flex;flex-wrap:wrap;gap:14px;margin:20px 0}.buybtn{position:relative;display:inline-flex;align-items:center;gap:10px;font-weight:900;text-decoration:none;padding:16px 28px;border-radius:999px;font-size:18px;line-height:1.2;border:3px solid rgba(0,0,0,.35);box-shadow:0 7px 0 rgba(0,0,0,.45),0 14px 26px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.65),inset 0 -4px 0 rgba(0,0,0,.18);transition:transform .12s ease,box-shadow .12s ease,filter .12s ease;overflow:hidden}.buybtn::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.45) 48%,transparent 62%);transform:translateX(-120%);transition:transform .45s ease;pointer-events:none}.buybtn:hover{transform:translateY(-3px) scale(1.03);filter:brightness(1.06)}.buybtn:hover::after{transform:translateX(120%)}.buybtn:active{transform:translateY(5px) scale(.98);box-shadow:0 2px 0 rgba(0,0,0,.45),0 6px 14px rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.5)}.buybtn img{width:30px;height:30px;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));animation:buybob 1.6s ease-in-out infinite}.buybtn.ext img{animation-delay:.4s}@keyframes buybob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-3px) rotate(4deg)}}@media(max-width:420px){.buybtn{flex:1 1 100%;justify-content:center;font-size:17px;padding:15px 18px}}.buybtn{background:linear-gradient(180deg,#5eead4,#2fbf71 55%,#15803d);color:#04240f}.buybtn.ext{background:linear-gradient(180deg,#fde68a,#f4b41a 55%,#d97706);color:#2a1a00}.status{border:1px solid rgba(47,191,113,.5);background:rgba(47,191,113,.08);border-radius:16px;padding:16px 18px}footer{text-align:center;color:#8fb59c;padding:24px;font-size:14px}footer a{color:#cfe9d8}.crumb a{color:#bcdcc8}@media(max-width:420px){th,td{padding:9px 8px;font-size:13px}main{padding:10px 14px 44px}}@media(max-width:340px){h1{font-size:25px}h2{font-size:22px}.sub{font-size:16px}}"+H.CSS+H.LIGHT

def page(code,d):
    alt=''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{v["path"]}products/gemlink-gardens/">' for c,v in P.items())
    feats=''.join(f'<li>{f}</li>' for f in d['features'])
    inside=''.join(f'<li>{f}</li>' for f in d['inside_items'])
    rows=''.join(f'<tr><th>{a}</th><td>{b}</td><td>{c}</td></tr>' for a,b,c in d['rows'])
    faqs=''.join(f'<article class="card"><h3>{q}</h3><p>{a}</p></article>' for q,a in d['faqs'])
    worlds=''.join(f'<img src="/products/gemlink-gardens/assets/world{i}-480.webp" width="480" height="480" loading="lazy" alt="GemLink Gardens world {i}">' for i in (1,5,9,13))
    intro=''.join(f'<p>{p}</p>' for p in d['intro'])
    buyrow=(f'<div class="buyrow"><a class="buybtn gumroad-button" href="{GUMROAD}?wanted=true&variant=Standard%20%E2%80%94%20120%20levels%20%2F%204%20worlds" data-gumroad-overlay-checkout="true"><img src="/products/gemlink-gardens/assets/icon-coin.webp" alt="" width="30" height="30">{BUY[code][0]}</a>'
            f'<a class="buybtn ext gumroad-button" href="{GUMROAD}?wanted=true&variant=Extended%20%E2%80%94%20500%20levels%20%2F%2017%20worlds" data-gumroad-overlay-checkout="true"><img src="/products/gemlink-gardens/assets/icon-star.webp" alt="" width="30" height="30">{BUY[code][1]}</a></div>')
    ld=json.dumps({"@context":"https://schema.org","@type":"Product","name":"GemLink Gardens — Gem Link Puzzle",
      "description":d['desc'],"image":"https://store.goplaynova.com/products/gemlink-gardens/assets/hero.webp",
      "brand":{"@type":"Brand","name":"GoPlayNova"},"offers":{"@type":"AggregateOffer","priceCurrency":"USD","lowPrice":"15","highPrice":"50","offerCount":"2","availability":"https://schema.org/InStock"}},ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{d['dir']}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{d['title']}</title><meta name="description" content="{d['desc']}">
<link rel="canonical" href="https://store.goplaynova.com/{d['path']}products/gemlink-gardens/">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/products/gemlink-gardens/">
<meta property="og:type" content="product"><meta property="og:title" content="{d['title']}">
<meta property="og:description" content="{d['desc']}"><meta property="og:image" content="https://store.goplaynova.com/products/gemlink-gardens/assets/hero.webp">
<meta name="keywords" content="HTML5 gem connect puzzle, connect the gems game, puzzle game source code, buy HTML5 game, rebrandable puzzle game, Android Studio game template, Code Assist game"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="GoPlayNova Store"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0a1a12">{H.THEME_INIT}{H.FAVICON}<style>{CSS}</style>
<link rel="stylesheet" href="/products/gemlink-gardens/game.css?v={CSSV}">
<script type="application/ld+json">{ld}</script></head><body>
{H.header(code,d['path'],'products/gemlink-gardens/')}
<main><p class="crumb"><a href="/{d['path']}">‹ {d['home']}</a></p>
<section class="hero"><div><span class="badge">HTML5 · Puzzle</span><h1>{d['h1']}</h1><p class="sub">{d['sub']}</p>{intro}{buyrow}</div>
<img src="/products/gemlink-gardens/assets/hero-480.webp" srcset="/products/gemlink-gardens/assets/hero-480.webp 480w,/products/gemlink-gardens/assets/hero.webp 960w" sizes="(max-width:820px) 92vw,460px" width="480" height="600" fetchpriority="high" alt="GemLink Gardens"></section>
<h2 id="preview">{d['preview']}</h2><p class="note">{d['previewd']}</p>
<div id="gemlink-game"></div>
<h2 id="editions">{d['editions']}</h2><p class="note">{d['worldsd']}</p>
<div style="overflow-x:auto"><table><tr><th></th><th>{d['std']}<br><span class="price">{d['price_std']}</span></th><th>{d['ext']}<br><span class="price">{d['price_ext']}</span></th></tr>{rows}</table></div>
<div class="worlds" style="margin-top:14px">{worlds}</div>
<h2>{d['feats']}</h2><article class="card"><ul>{feats}</ul></article>
<h2>{d['inside']}</h2><article class="card"><ul>{inside}</ul></article>
{buyrow}
<p class="status">{UPGRADE[code]}</p>
<p class="note">{REFUND[code]}</p>
<h2>{d['compat'][0]}</h2><article class="card"><p>{d['compat'][1]}</p></article>
<h2>{d['faq']}</h2><section class="grid">{faqs}</section></main>
<nav class="note"><a href="/{d['path']}products/aquanova-flow/">AquaNova Flow — HTML5 Pipe Puzzle</a> · <a href="/{d['path']}">GoPlayNova Store</a> · <a rel="noopener" href="https://goplaynova.com/">Free online games</a> · <a rel="noopener" href="https://otoukimtdigistore.gumroad.com/l/gemlink-gardens">Gumroad</a></nav><footer>{H.footer_brand()}contact@goplaynova.com · <a href="https://goplaynova.com/">goplaynova.com</a></footer>{H.JS}
<script>window.GEMLINK_I18N={json.dumps(GAME_I18N[code],ensure_ascii=False)};</script>
<script src="/products/gemlink-gardens/game-config.js?v={CFGV}" defer></script>
<script src="/products/gemlink-gardens/game.js?v={JSV}" defer></script>
<script src="https://gumroad.com/js/gumroad.js" defer></script>
</body></html>'''

for code,d in P.items():
    p=os.path.join(ROOT,d['path'],'products','gemlink-gardens','index.html')
    os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'w',encoding='utf-8').write(page(code,d));print(p)
urls=[]
for d in P.values():
    urls.append(f'https://store.goplaynova.com/{d["path"]}')
    urls.append(f'https://store.goplaynova.com/{d["path"]}products/aquanova-flow/')
    urls.append(f'https://store.goplaynova.com/{d["path"]}products/gemlink-gardens/')
open(os.path.join(ROOT,'sitemap.xml'),'w').write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
print('sitemap',len(urls),'css',CSSV,'js',JSV,'cfg',CFGV)
