#!/usr/bin/env python3
"""Custom order page, 5 languages (Rachid 2026-12-17): customer picks
levels/conditions/anything, we study it and email a price proposal
within one week. Static form -> mailto to contact@goplaynova.com."""
import os, json
import header as H
ROOT=os.path.dirname(os.path.abspath(__file__))
L={
'en':dict(dir='ltr',path='',title='Custom Game Order — Your Game, Your Levels | GoPlayNova Store',
 desc='Order a custom HTML5 game from GoPlayNova: choose the number of levels, worlds, languages, features and your own conditions. We study your request and email you a price proposal within one week.',
 h1='🎯 Custom game order',sub='Your game, your levels, your conditions',
 intro='Tell us exactly what you want: how many levels, which game, which features, and any conditions of your own. We take every detail into account, study your request, and propose a price.',
 steps=[('1 · Choose','Pick the game, the number of levels and everything you want below.'),('2 · We study it','We review your request carefully, detail by detail.'),('3 · Answer within a week','We email you our price proposal within one week. Check your email, and visit our store — you will find our answer waiting for you.'),('4 · Delivery via Gumroad','Once your custom game is ready, we upload it to Gumroad and email you its private link — you pay and download safely there.')] ,
 name='Your name',email='Your email (our answer goes here)',game='Which game?',
 games=['AquaNova Flow — Pipe Puzzle','GemLink Gardens — Gem Link Puzzle','NovaSort Alchemy — Elixir Sort Puzzle','NovaMahjong Tales — Mahjong Solitaire','NovaSlide Tales — Sliding Picture Puzzle','NovaPairs Tales — Memory Card Matching','NovaPop Tales — Tap-to-Pop Gem Groups','NovaMaze Tales — Maze Puzzle Adventure','NovaBlocks — 10x10 Block Placement Puzzle','NovaGrid — Picture Logic Puzzle (Nonogram)','A brand-new game (describe it below)','Android app / template','Assets, sounds or tools'],
 levels='How many levels do you want?',worlds='How many worlds / themes?',
 langs='Languages',features='Features you want',
 feats=['Daily gift & streak','Coins, gems & hints','Achievements','Daily challenge','Original music & sounds','Android Studio project','Code Assist project','Rebrandable (name, logo, colors)','Remove publisher credit completely'],
 license='License / usage',licenses=['Personal use — one website','Broader use — several websites','Company / commercial terms','Not sure — advise me'],
 deadline='When do you need it?',deadlines=['No rush','Within a month','As soon as possible'],
 budget='Your budget (optional, USD)',cond='Your conditions — anything else you want',
 condph='Write every condition or idea you have: theme, colors, difficulty, special mechanics, exclusivity…',
 send='✉️ Send my custom request',copy='📋 Copy my request',copied='Copied! Paste it into an email to contact@goplaynova.com',
 note='Sending opens your email app with your request ready — just press send. We study it and reply by email within one week with our price proposal. Please check your email (and spam folder), and visit our store: you will find our answer.',
 req='Please fill in your email so we can answer you.'),
'ar':dict(dir='rtl',path='ar/',title='طلب لعبة مخصصة — لعبتك بمستوياتك وشروطك | متجر GoPlayNova',
 desc='اطلب لعبة HTML5 مخصصة من GoPlayNova: اختر عدد المستويات والعوالم واللغات والميزات وشروطك الخاصة. ندرس طلبك ونرسل إليك اقتراح الثمن بالإيميل خلال أسبوع.',
 h1='🎯 طلب لعبة مخصصة',sub='لعبتك، بمستوياتك، وبشروطك',
 intro='قل لنا بالضبط ماذا تريد: كم مستوى، أي لعبة، أي ميزات، وأي شروط خاصة بك. نأخذ كل التفاصيل بعين الاعتبار، وندرس طلبك، ونقترح عليك الثمن.',
 steps=[('1 · اختر','اختر اللعبة وعدد المستويات وكل ما تريده أسفله.'),('2 · ندرس الطلب','نراجع طلبك بعناية، تفصيلا بتفصيل.'),('3 · الجواب خلال أسبوع','نرسل إليك اقتراح الثمن بالإيميل خلال أسبوع. قلّب إيميلك، وزور متجرنا، وستجد جوابنا بانتظارك.'),('4 · التسليم عبر Gumroad','بعد صنع لعبتك المخصصة نرفعها إلى Gumroad ونرسل إليك رابطها الخاص بالإيميل، فتدفع وتنزّلها بأمان من هناك.')] ,
 name='اسمك',email='إيميلك (جوابنا سيصلك هنا)',game='أي لعبة؟',
 games=['AquaNova Flow — ألغاز الأنابيب','GemLink Gardens — ألغاز وصل الجواهر','NovaSort Alchemy — ألغاز فرز الإكسيرات','NovaMahjong Tales — ماهجونغ سوليتير','NovaSlide Tales — بازل الصور المنزلقة','NovaPairs Tales — مطابقة بطاقات الذاكرة','NovaPop Tales — فرقعة مجموعات الجواهر','NovaMaze Tales — مغامرة ألغاز المتاهات','NovaBlocks — ألغاز تركيب البلوكات 10×10','NovaGrid — ألغاز منطق الصور (نونوغرام)','لعبة جديدة تماما (صِفها أسفله)','تطبيق أو قالب أندرويد','أصول أو أصوات أو أدوات'],
 levels='كم مستوى تريد؟',worlds='كم عالما / موضوعا؟',
 langs='اللغات',features='الميزات التي تريدها',
 feats=['هدية يومية وسلسلة أيام','عملات وجواهر وتلميحات','إنجازات','تحدٍّ يومي','موسيقى وأصوات أصلية','مشروع Android Studio','مشروع Code Assist','إعادة تسمية (الاسم والشعار والألوان)','حذف اعتماد الناشر كاملا'],
 license='الترخيص / الاستعمال',licenses=['استعمال شخصي — موقع واحد','استعمال أوسع — عدة مواقع','شروط شركة / تجارية','لست متأكدا — انصحوني'],
 deadline='متى تحتاجه؟',deadlines=['بلا استعجال','خلال شهر','في أقرب وقت ممكن'],
 budget='ميزانيتك (اختياري، بالدولار)',cond='شروطك — أي شيء آخر تريده',
 condph='اكتب كل شرط أو فكرة عندك: الموضوع، الألوان، الصعوبة، آليات خاصة، حصرية…',
 send='✉️ أرسل طلبي المخصص',copy='📋 انسخ طلبي',copied='نُسخ! الصقه في إيميل إلى contact@goplaynova.com',
 note='الإرسال يفتح تطبيق الإيميل عندك وطلبك جاهز فيه، اضغط إرسال فقط. ندرس الطلب ونرد عليك بالإيميل خلال أسبوع باقتراح الثمن. قلّب إيميلك (ومجلد الرسائل غير المرغوبة)، وزور متجرنا: ستجد جوابنا.',
 req='من فضلك املأ إيميلك حتى نستطيع الرد عليك.'),
'fr':dict(dir='ltr',path='fr/',title='Commande de jeu sur mesure — Votre jeu, vos niveaux | Boutique GoPlayNova',
 desc='Commandez un jeu HTML5 sur mesure chez GoPlayNova : choisissez niveaux, mondes, langues, fonctions et vos propres conditions. Nous étudions votre demande et vous envoyons une proposition de prix par email sous une semaine.',
 h1='🎯 Commande de jeu sur mesure',sub='Votre jeu, vos niveaux, vos conditions',
 intro='Dites-nous exactement ce que vous voulez : combien de niveaux, quel jeu, quelles fonctions, et vos propres conditions. Nous tenons compte de chaque détail, étudions votre demande et vous proposons un prix.',
 steps=[('1 · Choisissez','Choisissez le jeu, le nombre de niveaux et tout ce que vous voulez ci-dessous.'),('2 · Nous étudions','Nous examinons votre demande avec soin, détail par détail.'),('3 · Réponse sous une semaine','Nous vous envoyons notre proposition de prix par email sous une semaine. Vérifiez votre email et visitez notre boutique : vous y trouverez notre réponse.'),('4 · Livraison via Gumroad','Une fois votre jeu sur mesure prêt, nous le téléversons sur Gumroad et vous envoyons son lien privé par email : vous payez et téléchargez en sécurité.')] ,
 name='Votre nom',email='Votre email (notre réponse y arrivera)',game='Quel jeu ?',
 games=['AquaNova Flow — Puzzle de tuyaux','GemLink Gardens — Puzzle de gemmes','NovaSort Alchemy — Puzzle d’élixirs','NovaMahjong Tales — Mahjong solitaire','NovaSlide Tales — Puzzle d’image coulissant','NovaPairs Tales — Jeu de mémoire des paires','NovaPop Tales — Groupes de gemmes à éclater','NovaMaze Tales — Aventure de labyrinthes','NovaBlocks — Puzzle de blocs 10x10','NovaGrid — Puzzle logique en images (nonogramme)','Un tout nouveau jeu (décrivez-le ci-dessous)','Application / modèle Android','Assets, sons ou outils'],
 levels='Combien de niveaux voulez-vous ?',worlds='Combien de mondes / thèmes ?',
 langs='Langues',features='Fonctions souhaitées',
 feats=['Cadeau quotidien et série','Pièces, gemmes et indices','Succès','Défi quotidien','Musique et sons originaux','Projet Android Studio','Projet Code Assist','Rebrandable (nom, logo, couleurs)','Retirer complètement le crédit éditeur'],
 license='Licence / usage',licenses=['Usage personnel — un seul site','Usage plus large — plusieurs sites','Conditions entreprise / commerciales','Je ne sais pas — conseillez-moi'],
 deadline='Pour quand ?',deadlines=['Pas de presse','Sous un mois','Dès que possible'],
 budget='Votre budget (optionnel, USD)',cond='Vos conditions — tout le reste',
 condph='Écrivez chaque condition ou idée : thème, couleurs, difficulté, mécaniques spéciales, exclusivité…',
 send='✉️ Envoyer ma demande',copy='📋 Copier ma demande',copied='Copié ! Collez-le dans un email à contact@goplaynova.com',
 note='L’envoi ouvre votre application email avec votre demande prête : appuyez sur envoyer. Nous l’étudions et répondons par email sous une semaine avec notre proposition de prix. Vérifiez votre email (et les spams) et visitez notre boutique : vous y trouverez notre réponse.',
 req='Veuillez indiquer votre email pour que nous puissions vous répondre.'),
'es':dict(dir='ltr',path='es/',title='Pedido de juego personalizado — Tu juego, tus niveles | Tienda GoPlayNova',
 desc='Pide un juego HTML5 personalizado en GoPlayNova: elige niveles, mundos, idiomas, funciones y tus propias condiciones. Estudiamos tu pedido y te enviamos una propuesta de precio por email en una semana.',
 h1='🎯 Pedido de juego personalizado',sub='Tu juego, tus niveles, tus condiciones',
 intro='Dinos exactamente qué quieres: cuántos niveles, qué juego, qué funciones y tus propias condiciones. Tenemos en cuenta cada detalle, estudiamos tu pedido y te proponemos un precio.',
 steps=[('1 · Elige','Elige el juego, el número de niveles y todo lo que quieras abajo.'),('2 · Lo estudiamos','Revisamos tu pedido con cuidado, detalle a detalle.'),('3 · Respuesta en una semana','Te enviamos nuestra propuesta de precio por email en una semana. Revisa tu email y visita nuestra tienda: encontrarás nuestra respuesta.'),('4 · Entrega vía Gumroad','Cuando tu juego personalizado esté listo, lo subimos a Gumroad y te enviamos su enlace privado por email: pagas y descargas con seguridad.')] ,
 name='Tu nombre',email='Tu email (ahí llegará nuestra respuesta)',game='¿Qué juego?',
 games=['AquaNova Flow — Puzle de tuberías','GemLink Gardens — Puzle de gemas','NovaSort Alchemy — Puzle de elixires','NovaMahjong Tales — Mahjong solitario','NovaSlide Tales — Puzzle de imagen deslizante','NovaPairs Tales — Juego de memoria de parejas','NovaPop Tales — Grupos de gemas para explotar','NovaMaze Tales — Aventura de laberintos','NovaBlocks — Puzle de bloques 10x10','NovaGrid — Puzle lógico de imágenes (nonograma)','Un juego completamente nuevo (descríbelo abajo)','App / plantilla Android','Recursos, sonidos o herramientas'],
 levels='¿Cuántos niveles quieres?',worlds='¿Cuántos mundos / temas?',
 langs='Idiomas',features='Funciones que quieres',
 feats=['Regalo diario y racha','Monedas, gemas y pistas','Logros','Desafío diario','Música y sonidos originales','Proyecto Android Studio','Proyecto Code Assist','Renombrable (nombre, logo, colores)','Eliminar por completo el crédito del editor'],
 license='Licencia / uso',licenses=['Uso personal — un solo sitio web','Uso más amplio — varios sitios web','Términos de empresa / comerciales','No lo sé — aconsejadme'],
 deadline='¿Para cuándo lo necesitas?',deadlines=['Sin prisa','En un mes','Lo antes posible'],
 budget='Tu presupuesto (opcional, USD)',cond='Tus condiciones — todo lo demás que quieras',
 condph='Escribe cada condición o idea: tema, colores, dificultad, mecánicas especiales, exclusividad…',
 send='✉️ Enviar mi pedido',copy='📋 Copiar mi pedido',copied='¡Copiado! Pégalo en un email a contact@goplaynova.com',
 note='Al enviar se abre tu app de email con tu pedido listo: solo pulsa enviar. Lo estudiamos y respondemos por email en una semana con nuestra propuesta de precio. Revisa tu email (y la carpeta de spam) y visita nuestra tienda: encontrarás nuestra respuesta.',
 req='Por favor escribe tu email para que podamos responderte.'),
'pt':dict(dir='ltr',path='pt/',title='Pedido de jogo personalizado — Seu jogo, seus níveis | Loja GoPlayNova',
 desc='Peça um jogo HTML5 personalizado na GoPlayNova: escolha níveis, mundos, idiomas, recursos e suas próprias condições. Estudamos seu pedido e enviamos uma proposta de preço por email em uma semana.',
 h1='🎯 Pedido de jogo personalizado',sub='Seu jogo, seus níveis, suas condições',
 intro='Diga exatamente o que você quer: quantos níveis, qual jogo, quais recursos e suas próprias condições. Levamos cada detalhe em conta, estudamos seu pedido e propomos um preço.',
 steps=[('1 · Escolha','Escolha o jogo, o número de níveis e tudo o que quiser abaixo.'),('2 · Estudamos','Analisamos seu pedido com cuidado, detalhe por detalhe.'),('3 · Resposta em uma semana','Enviamos nossa proposta de preço por email em uma semana. Verifique seu email e visite nossa loja: você encontrará nossa resposta.'),('4 · Entrega via Gumroad','Quando seu jogo personalizado estiver pronto, enviamos para o Gumroad e mandamos o link privado por email: você paga e baixa com segurança.')] ,
 name='Seu nome',email='Seu email (nossa resposta chega aqui)',game='Qual jogo?',
 games=['AquaNova Flow — Puzzle de canos','GemLink Gardens — Puzzle de gemas','NovaSort Alchemy — Puzzle de elixires','NovaMahjong Tales — Mahjong solitário','NovaSlide Tales — Puzzle de imagem deslizante','NovaPairs Tales — Jogo da memória de pares','NovaPop Tales — Grupos de gemas para rebentar','NovaMaze Tales — Aventura de labirintos','NovaBlocks — Puzzle de blocos 10x10','NovaGrid — Puzzle lógico de imagens (nonograma)','Um jogo totalmente novo (descreva abaixo)','App / modelo Android','Recursos, sons ou ferramentas'],
 levels='Quantos níveis você quer?',worlds='Quantos mundos / temas?',
 langs='Idiomas',features='Recursos que você quer',
 feats=['Presente diário e sequência','Moedas, gemas e dicas','Conquistas','Desafio diário','Música e sons originais','Projeto Android Studio','Projeto Code Assist','Renomeável (nome, logo, cores)','Remover completamente o crédito do editor'],
 license='Licença / uso',licenses=['Uso pessoal — um único site','Uso mais amplo — vários sites','Termos de empresa / comerciais','Não sei — me aconselhem'],
 deadline='Para quando você precisa?',deadlines=['Sem pressa','Em um mês','O quanto antes'],
 budget='Seu orçamento (opcional, USD)',cond='Suas condições — tudo o mais que quiser',
 condph='Escreva cada condição ou ideia: tema, cores, dificuldade, mecânicas especiais, exclusividade…',
 send='✉️ Enviar meu pedido',copy='📋 Copiar meu pedido',copied='Copiado! Cole em um email para contact@goplaynova.com',
 note='Enviar abre seu aplicativo de email com o pedido pronto: é só apertar enviar. Estudamos e respondemos por email em uma semana com nossa proposta de preço. Verifique seu email (e a caixa de spam) e visite nossa loja: você encontrará nossa resposta.',
 req='Por favor informe seu email para podermos responder.'),
}
LANGS=['English','العربية','Français','Español','Português']
CSS="*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b1020;color:#eef1ff;line-height:1.65}main{max-width:880px;margin:auto;padding:24px 20px 52px}.hero{text-align:center;padding:30px 18px;background:linear-gradient(135deg,#1b2450,#3a1c71);border-radius:24px}h1{font-size:clamp(28px,6vw,44px);margin:0 0 8px}.sub{color:#ffb703;font-weight:800;font-size:19px;margin:0 0 12px}.hero p{max-width:680px;margin:auto;color:#dbe2ff}.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin:22px 0}.card{background:#151c38;border:1px solid #26305c;border-radius:18px;padding:18px;text-align:center}.card h3{margin:0 0 6px;color:#ffb703}.card p{margin:0;color:#c4cdf5}form{background:#151c38;border:1px solid #26305c;border-radius:22px;padding:22px}label{display:block;font-weight:800;margin:18px 0 6px}input,select,textarea{width:100%;padding:13px 15px;font-size:16px;border-radius:14px;border:1px solid #33407c;background:#0f1730;color:#eef1ff;font-family:inherit}.row{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:560px){.row{grid-template-columns:1fr}}.checks{display:flex;flex-wrap:wrap;gap:8px}.checks label{margin:0;font-weight:700;background:#1d2750;border:1px solid #33407c;border-radius:999px;padding:8px 14px;cursor:pointer;display:flex;gap:7px;align-items:center}.checks input{width:auto}.send{width:100%;margin-top:24px;padding:17px;border:0;border-radius:999px;font-size:19px;font-weight:900;cursor:pointer;background:linear-gradient(180deg,#ffd34d,#ffb703 55%,#f59e0b);color:#231600;box-shadow:0 7px 0 rgba(0,0,0,.45)}.copybtn{width:100%;margin-top:12px;padding:14px;border-radius:999px;font-size:16px;font-weight:800;cursor:pointer;background:linear-gradient(180deg,#3fe0c5,#19c2a6 55%,#0d9488);color:#04231d;border:0}.note{color:#aeb9e8;text-align:center;margin-top:16px}html[data-theme=light] body{background:#f2f5fd;color:#14204a}html[data-theme=light] .card,html[data-theme=light] form{background:#fff;border-color:#d7e0f2}html[data-theme=light] .card p{color:#3d4c7a}html[data-theme=light] input,html[data-theme=light] select,html[data-theme=light] textarea{background:#fff;color:#14204a;border-color:#c3cfee}html[data-theme=light] .checks label{background:#eef2ff;border-color:#d7e0f2}html[data-theme=light] .note{color:#3d4c7a}html[data-theme=light] .hero p{color:#e6ebff}"+H.CSS+H.LIGHT
def page(code,d):
    alt=''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{v["path"]}custom/">' for c,v in L.items())
    steps=''.join(f'<article class="card"><h3>{t}</h3><p>{x}</p></article>' for t,x in d['steps'])
    games=''.join(f'<option>{g}</option>' for g in d['games'])
    lics=''.join(f'<option>{g}</option>' for g in d['licenses'])
    dls=''.join(f'<option>{g}</option>' for g in d['deadlines'])
    langs=''.join(f'<label><input type="checkbox" class="f-lang" value="{g}">{g}</label>' for g in LANGS)
    feats=''.join(f'<label><input type="checkbox" class="f-feat" value="{g}">{g}</label>' for g in d['feats'])
    labels=json.dumps({k:d[k] for k in ('name','email','game','levels','worlds','langs','features','license','deadline','budget','cond','req','copied')},ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{d['dir']}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{d['title']}</title><meta name="description" content="{d['desc']}">
<link rel="canonical" href="https://store.goplaynova.com/{d['path']}custom/">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/custom/">
<meta property="og:type" content="website"><meta property="og:title" content="{d['title']}">
<meta property="og:description" content="{d['desc']}"><meta property="og:url" content="https://store.goplaynova.com/{d['path']}custom/">
<meta name="keywords" content="custom HTML5 game order, order custom puzzle game, HTML5 game development order, custom game levels, buy custom game source code"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:site_name" content="GoPlayNova Store"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0b1020">{H.THEME_INIT}{H.lang_init(code,d['path'],'custom/')}{H.FAVICON}<style>{CSS}</style></head><body>
{H.header(code,d['path'],'custom/')}
<main><section class="hero"><h1>{d['h1']}</h1><p class="sub">{d['sub']}</p><p>{d['intro']}</p></section>
<section class="steps">{steps}</section>
<form id="custom-form" novalidate>
<div class="row"><div><label for="f-name">{d['name']}</label><input id="f-name" type="text" autocomplete="name"></div>
<div><label for="f-email">{d['email']} *</label><input id="f-email" type="email" autocomplete="email" required></div></div>
<label for="f-game">{d['game']}</label><select id="f-game">{games}</select>
<div class="row"><div><label for="f-levels">{d['levels']}</label><input id="f-levels" type="number" min="1" max="100000" placeholder="1000"></div>
<div><label for="f-worlds">{d['worlds']}</label><input id="f-worlds" type="number" min="1" max="1000" placeholder="34"></div></div>
<label>{d['langs']}</label><div class="checks">{langs}</div>
<label>{d['features']}</label><div class="checks">{feats}</div>
<div class="row"><div><label for="f-license">{d['license']}</label><select id="f-license">{lics}</select></div>
<div><label for="f-deadline">{d['deadline']}</label><select id="f-deadline">{dls}</select></div></div>
<label for="f-budget">{d['budget']}</label><input id="f-budget" type="text" inputmode="decimal" placeholder="91">
<label for="f-cond">{d['cond']}</label><textarea id="f-cond" rows="6" placeholder="{d['condph']}"></textarea>
<button class="send" type="submit">{d['send']}</button>
<button class="copybtn" type="button" id="f-copy">{d['copy']}</button>
<p class="note">{d['note']}</p></form></main>
{H.linkcard(code,d['path'])}{H.footer(code,d['path'])}{H.JS}
<script>(function(){{var T={labels};
function val(id){{return document.getElementById(id).value.trim();}}
function picked(cls){{return [].slice.call(document.querySelectorAll('.'+cls+':checked')).map(function(x){{return x.value;}}).join(', ');}}
function body(){{var L=[];function add(k,v){{if(v)L.push(k+': '+v);}}
add(T.name,val('f-name'));add(T.email,val('f-email'));add(T.game,val('f-game'));
add(T.levels,val('f-levels'));add(T.worlds,val('f-worlds'));add(T.langs,picked('f-lang'));
add(T.features,picked('f-feat'));add(T.license,val('f-license'));add(T.deadline,val('f-deadline'));
add(T.budget,val('f-budget'));add(T.cond,val('f-cond'));return L.join('\\n');}}
document.getElementById('custom-form').addEventListener('submit',function(e){{e.preventDefault();
if(!val('f-email')){{alert(T.req);document.getElementById('f-email').focus();return;}}
location.href='mailto:contact@goplaynova.com?subject='+encodeURIComponent('Custom order — GoPlayNova Store')+'&body='+encodeURIComponent(body());}});
document.getElementById('f-copy').addEventListener('click',function(){{
if(navigator.clipboard)navigator.clipboard.writeText(body()).then(function(){{alert(T.copied);}});}});
}})();</script>
</body></html>'''
for code,d in L.items():
    p=os.path.join(ROOT,d['path'],'custom','index.html')
    os.makedirs(os.path.dirname(p),exist_ok=True)
    open(p,'w',encoding='utf-8').write(page(code,d));print(p)
print('custom done')
