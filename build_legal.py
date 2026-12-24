#!/usr/bin/env python3
"""Legal/support pages for GoPlayNova Store — 5 languages, short & honest."""
import os
import header as H
ROOT = os.path.dirname(os.path.abspath(__file__))
LANGS = {'en': ('ltr', ''), 'ar': ('rtl', 'ar/'), 'fr': ('ltr', 'fr/'),
         'es': ('ltr', 'es/'), 'pt': ('ltr', 'pt/')}
UPDATED = {'en': 'Last updated: 17 December 2026', 'ar': 'آخر تحديث: 17 دجنبر 2026',
           'fr': 'Dernière mise à jour : 17 décembre 2026',
           'es': 'Última actualización: 17 de diciembre de 2026',
           'pt': 'Última atualização: 17 de dezembro de 2026'}
MAIL = '<a href="mailto:contact@goplaynova.com">contact@goplaynova.com</a>'
# slug -> lang -> (title, [paragraphs])
P = {
'privacy': {
 'en': ('Privacy Policy', [
   'This store is a static website. It has no user accounts and we do not collect personal data on these pages.',
   'Your language and light/dark theme choices are saved only in your own browser (local storage) so the site remembers them. They are not sent to us.',
   'Purchases are completed on Gumroad, which processes your payment and order email under its own privacy policy. We receive the order information needed to support your purchase.',
   f'If you email us at {MAIL}, we use your message only to reply and help you. We never sell personal data.']),
 'ar': ('سياسة الخصوصية', [
   'هذا المتجر موقع ثابت. لا توجد فيه حسابات مستخدمين ولا نجمع أي بيانات شخصية في هذه الصفحات.',
   'اختيارك للغة وللوضع الفاتح أو الداكن يحفظ فقط في متصفحك أنت (التخزين المحلي) ليتذكره الموقع، ولا يرسل إلينا.',
   'تتم عمليات الشراء على منصة Gumroad التي تعالج الدفع وبريد الطلب وفق سياسة الخصوصية الخاصة بها، ونتلقى معلومات الطلب اللازمة لدعم شرائك.',
   f'إذا راسلتنا على {MAIL} نستعمل رسالتك فقط للرد عليك ومساعدتك. لا نبيع البيانات الشخصية أبدا.']),
 'fr': ('Politique de confidentialité', [
   'Cette boutique est un site statique. Il n’y a pas de comptes utilisateurs et nous ne collectons aucune donnée personnelle sur ces pages.',
   'Vos choix de langue et de thème clair/sombre sont enregistrés uniquement dans votre navigateur (stockage local), sans nous être envoyés.',
   'Les achats sont effectués sur Gumroad, qui traite votre paiement et l’e-mail de commande selon sa propre politique de confidentialité. Nous recevons les informations nécessaires au suivi de votre achat.',
   f'Si vous nous écrivez à {MAIL}, votre message sert uniquement à vous répondre et vous aider. Nous ne vendons jamais de données personnelles.']),
 'es': ('Política de privacidad', [
   'Esta tienda es un sitio web estático. No hay cuentas de usuario y no recopilamos datos personales en estas páginas.',
   'Tu idioma y tu tema claro/oscuro se guardan solo en tu navegador (almacenamiento local) y no se nos envían.',
   'Las compras se completan en Gumroad, que procesa tu pago y el correo del pedido según su propia política de privacidad. Recibimos la información necesaria para dar soporte a tu compra.',
   f'Si nos escribes a {MAIL}, usamos tu mensaje solo para responderte y ayudarte. Nunca vendemos datos personales.']),
 'pt': ('Política de privacidade', [
   'Esta loja é um site estático. Não há contas de usuário e não coletamos dados pessoais nestas páginas.',
   'Seu idioma e tema claro/escuro ficam salvos apenas no seu navegador (armazenamento local) e não são enviados para nós.',
   'As compras são concluídas no Gumroad, que processa seu pagamento e o e-mail do pedido conforme a própria política de privacidade. Recebemos as informações necessárias para apoiar sua compra.',
   f'Se você nos escrever para {MAIL}, usamos sua mensagem apenas para responder e ajudar. Nunca vendemos dados pessoais.']),
},
'terms': {
 'en': ('Terms of Use', [
   'GoPlayNova Store sells original digital products: HTML5 games, Android templates, art and sound packs, and developer tools.',
   'Every game offers a free 2-level preview on its product page so you can try before you buy. Prices and edition contents are shown on the product page and confirmed at Gumroad checkout.',
   'After payment, Gumroad delivers your download. Please keep your download and order email safe.',
   'Using a purchased product must respect its license (see the License page). Product pages may be updated over time; the edition you bought remains yours under the terms at purchase.']),
 'ar': ('شروط الاستعمال', [
   'يبيع متجر GoPlayNova منتجات رقمية أصلية: ألعاب HTML5 وقوالب أندرويد وحزم رسوم وأصوات وأدوات مطورين.',
   'كل لعبة توفر معاينة مجانية بمرحلتين في صفحة المنتج لتجرب قبل الشراء. الأثمنة ومحتويات النسخ مبينة في صفحة المنتج وتؤكد عند الدفع على Gumroad.',
   'بعد الدفع تسلمك منصة Gumroad رابط التحميل. احتفظ بملفاتك وبريد الطلب في مكان آمن.',
   'استعمال المنتج المشترى يجب أن يحترم ترخيصه (انظر صفحة الترخيص). قد تحدث صفحات المنتجات مع الوقت، وتبقى النسخة التي اشتريتها لك وفق شروط وقت الشراء.']),
 'fr': ("Conditions d'utilisation", [
   'GoPlayNova Store vend des produits numériques originaux : jeux HTML5, modèles Android, packs graphiques et sonores, et outils développeur.',
   'Chaque jeu propose un aperçu gratuit de 2 niveaux sur sa fiche produit. Les prix et le contenu des éditions y sont indiqués et confirmés au paiement Gumroad.',
   'Après le paiement, Gumroad vous livre le téléchargement. Conservez vos fichiers et l’e-mail de commande en lieu sûr.',
   'L’utilisation d’un produit acheté doit respecter sa licence (voir la page Licence). Les fiches peuvent évoluer ; l’édition achetée reste la vôtre selon les conditions au moment de l’achat.']),
 'es': ('Términos de uso', [
   'GoPlayNova Store vende productos digitales originales: juegos HTML5, plantillas Android, paquetes gráficos y de sonido, y herramientas para desarrolladores.',
   'Cada juego ofrece una vista previa gratuita de 2 niveles en su página. Los precios y el contenido de cada edición se muestran allí y se confirman al pagar en Gumroad.',
   'Tras el pago, Gumroad entrega tu descarga. Guarda tus archivos y el correo del pedido en un lugar seguro.',
   'El uso de un producto comprado debe respetar su licencia (ver la página Licencia). Las páginas pueden actualizarse; la edición comprada sigue siendo tuya según las condiciones de la compra.']),
 'pt': ('Termos de uso', [
   'A GoPlayNova Store vende produtos digitais originais: jogos HTML5, modelos Android, pacotes gráficos e de som, e ferramentas para desenvolvedores.',
   'Cada jogo oferece uma prévia gratuita de 2 níveis na página do produto. Preços e conteúdo das edições aparecem ali e são confirmados no pagamento do Gumroad.',
   'Após o pagamento, o Gumroad entrega o seu download. Guarde seus arquivos e o e-mail do pedido em local seguro.',
   'O uso de um produto comprado deve respeitar sua licença (veja a página Licença). As páginas podem ser atualizadas; a edição comprada continua sua conforme as condições da compra.']),
},
'refund': {
 'en': ('Refund Policy', [
   'Try the free 2-level preview before buying — it shows exactly how the game looks and plays.',
   f'If a purchased product has a confirmed technical defect, contact us at {MAIL} with your order email and a description or screenshot of the problem. We will fix it first.',
   'If we cannot fix a confirmed technical defect, your purchase price is refunded through Gumroad.',
   'Because these are downloadable digital products, refunds are for confirmed technical defects we cannot fix, not for a change of mind after download.']),
 'ar': ('سياسة الاسترجاع', [
   'جرّب المعاينة المجانية بمرحلتين قبل الشراء، فهي تبين لك تماما شكل اللعبة وطريقة لعبها.',
   f'إذا كان في منتج اشتريته عيب تقني مؤكد، راسلنا على {MAIL} مع بريد الطلب ووصف المشكل أو صورة منه، وسنصلحه أولا.',
   'إذا تعذر علينا إصلاح عيب تقني مؤكد، يسترجع لك ثمن الشراء عبر Gumroad.',
   'لأن هذه منتجات رقمية قابلة للتحميل، فالاسترجاع يكون للعيوب التقنية المؤكدة التي لا نستطيع إصلاحها، لا لتغيير الرأي بعد التحميل.']),
 'fr': ('Politique de remboursement', [
   'Essayez l’aperçu gratuit de 2 niveaux avant d’acheter : il montre exactement le jeu et son fonctionnement.',
   f'Si un produit acheté présente un défaut technique confirmé, écrivez-nous à {MAIL} avec l’e-mail de commande et une description ou capture du problème. Nous le corrigerons d’abord.',
   'Si nous ne pouvons pas corriger un défaut technique confirmé, le prix d’achat est remboursé via Gumroad.',
   'Ces produits étant téléchargeables, les remboursements concernent les défauts techniques confirmés non corrigeables, et non un changement d’avis après téléchargement.']),
 'es': ('Política de reembolso', [
   'Prueba la vista previa gratuita de 2 niveles antes de comprar: muestra exactamente cómo se ve y se juega.',
   f'Si un producto comprado tiene un defecto técnico confirmado, escríbenos a {MAIL} con el correo del pedido y una descripción o captura del problema. Primero intentaremos corregirlo.',
   'Si no podemos corregir un defecto técnico confirmado, se reembolsa el precio de compra a través de Gumroad.',
   'Al ser productos digitales descargables, los reembolsos son para defectos técnicos confirmados que no podamos corregir, no por cambio de opinión tras la descarga.']),
 'pt': ('Política de reembolso', [
   'Experimente a prévia gratuita de 2 níveis antes de comprar: ela mostra exatamente como o jogo é e como se joga.',
   f'Se um produto comprado tiver um defeito técnico confirmado, escreva para {MAIL} com o e-mail do pedido e uma descrição ou captura do problema. Primeiro tentaremos corrigir.',
   'Se não conseguirmos corrigir um defeito técnico confirmado, o preço da compra é reembolsado pelo Gumroad.',
   'Por serem produtos digitais para download, os reembolsos são para defeitos técnicos confirmados que não conseguimos corrigir, não por mudança de ideia após o download.']),
},
'license': {
 'en': ('License', [
   'Standard edition: rich core content for personal use on one website. A small GoPlayNova credit stays in the game.',
   'Extended edition: much more content, extra worlds and exclusive features, broader usage limits, and the GoPlayNova credit can be removed completely.',
   'You may rebrand the game (name, logo and colors from one config) and publish it as your own product within your edition limits. You may not resell or redistribute the source code or assets as a standalone product, nor claim authorship of the original work.',
   'Bundles carry their own company terms. The full license certificate inside each package is the binding text; this page is a plain summary.']),
 'ar': ('الترخيص', [
   'النسخة المتوسطة: محتوى أساسي غني للاستعمال الشخصي في موقع واحد، ويبقى اعتماد صغير لـGoPlayNova داخل اللعبة.',
   'النسخة الموسعة: محتوى أكبر بكثير وعوالم وميزات حصرية وحدود استعمال أوسع، ويمكن حذف اعتماد GoPlayNova كاملا.',
   'يمكنك إعادة تسمية اللعبة (الاسم والشعار والألوان من إعداد واحد) ونشرها كمنتجك ضمن حدود نسختك. لا يجوز إعادة بيع الكود المصدري أو الأصول أو توزيعها كمنتج مستقل، ولا ادعاء تأليف العمل الأصلي.',
   'الحزم المجمعة لها شروط خاصة بالشركات. شهادة الترخيص الكاملة داخل كل حزمة هي النص الملزم، وهذه الصفحة ملخص مبسط.']),
 'fr': ('Licence', [
   'Édition standard : contenu essentiel riche, usage personnel sur un seul site. Un petit crédit GoPlayNova reste dans le jeu.',
   'Édition étendue : bien plus de contenu, mondes et fonctions exclusifs, limites d’usage plus larges, et le crédit GoPlayNova peut être entièrement supprimé.',
   'Vous pouvez renommer le jeu (nom, logo et couleurs depuis une seule configuration) et le publier comme votre produit dans les limites de votre édition. Vous ne pouvez pas revendre ni redistribuer le code source ou les assets comme produit autonome, ni revendiquer la paternité de l’œuvre originale.',
   'Les bundles ont leurs propres conditions entreprises. Le certificat de licence complet dans chaque pack est le texte contraignant ; cette page en est un résumé simple.']),
 'es': ('Licencia', [
   'Edición estándar: contenido principal rico para uso personal en un solo sitio web. Queda un pequeño crédito de GoPlayNova en el juego.',
   'Edición extendida: mucho más contenido, mundos y funciones exclusivas, límites de uso más amplios, y el crédito de GoPlayNova puede eliminarse por completo.',
   'Puedes renombrar el juego (nombre, logo y colores desde una sola configuración) y publicarlo como tu producto dentro de los límites de tu edición. No puedes revender ni redistribuir el código fuente o los recursos como producto independiente, ni atribuirte la autoría original.',
   'Los paquetes tienen sus propios términos para empresas. El certificado de licencia completo dentro de cada paquete es el texto vinculante; esta página es un resumen sencillo.']),
 'pt': ('Licença', [
   'Edição padrão: conteúdo principal rico para uso pessoal em um único site. Um pequeno crédito da GoPlayNova permanece no jogo.',
   'Edição estendida: muito mais conteúdo, mundos e recursos exclusivos, limites de uso mais amplos, e o crédito da GoPlayNova pode ser removido por completo.',
   'Você pode renomear o jogo (nome, logo e cores em uma única configuração) e publicá-lo como seu produto dentro dos limites da sua edição. Não pode revender nem redistribuir o código-fonte ou os recursos como produto autônomo, nem reivindicar a autoria original.',
   'Os pacotes têm termos próprios para empresas. O certificado de licença completo dentro de cada pacote é o texto vinculante; esta página é um resumo simples.']),
},
'contact': {
 'en': ('Contact Us', [
   f'Questions about a product, your order, or a technical problem? Email us at {MAIL}.',
   'To help us answer faster, include the product name, the edition (Standard or Extended), your order email, and a screenshot if something looks wrong.',
   'You can also play our free games at goplaynova.com and find our products on the Gumroad store linked at the bottom of the homepage.']),
 'ar': ('اتصل بنا', [
   f'عندك سؤال عن منتج أو طلبك أو مشكل تقني؟ راسلنا على {MAIL}.',
   'لكي نجيبك بسرعة، اذكر اسم المنتج والنسخة (المتوسطة أو الموسعة) وبريد الطلب، وأرفق صورة إذا بدا شيء غير سليم.',
   'يمكنك أيضا أن تلعب ألعابنا المجانية على goplaynova.com والعثور على منتجاتنا في متجر Gumroad المرتبط أسفل الصفحة الرئيسية.']),
 'fr': ('Nous contacter', [
   f'Une question sur un produit, votre commande ou un problème technique ? Écrivez-nous à {MAIL}.',
   'Pour une réponse plus rapide, indiquez le nom du produit, l’édition (standard ou étendue), l’e-mail de commande, et une capture si quelque chose semble anormal.',
   'Vous pouvez aussi jouer à nos jeux gratuits sur goplaynova.com et retrouver nos produits sur la boutique Gumroad liée en bas de la page d’accueil.']),
 'es': ('Contacto', [
   f'¿Preguntas sobre un producto, tu pedido o un problema técnico? Escríbenos a {MAIL}.',
   'Para responder más rápido, incluye el nombre del producto, la edición (estándar o extendida), tu correo de pedido y una captura si algo se ve mal.',
   'También puedes jugar gratis en goplaynova.com y encontrar nuestros productos en la tienda Gumroad enlazada al final de la página principal.']),
 'pt': ('Contato', [
   f'Perguntas sobre um produto, seu pedido ou um problema técnico? Escreva para {MAIL}.',
   'Para respondermos mais rápido, inclua o nome do produto, a edição (padrão ou estendida), seu e-mail do pedido e uma captura se algo parecer errado.',
   'Você também pode jogar grátis em goplaynova.com e encontrar nossos produtos na loja Gumroad ligada no fim da página inicial.']),
},
}
from legal_content import P as _P
P={k:{c:(ti,[x.replace('{MAIL}',MAIL) if isinstance(x,str) else x for x in ps]) for c,(ti,ps) in v.items()} for k,v in _P.items()}
CSS = ("*{box-sizing:border-box}html,body{overflow-x:hidden;max-width:100%}"
 "body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b1020;color:#eef1ff;line-height:1.75}"
 "main{max-width:820px;margin:auto;padding:28px 20px 10px}h1{font-size:clamp(28px,6vw,42px);margin:6px 0 6px;color:#fff}"
 ".upd{color:#aeb9e8;font-size:14px;margin:0 0 20px}"
 ".card{background:#151c38;border:1px solid #26305c;border-radius:20px;padding:24px}"
 ".card p{margin:0 0 16px;color:#dbe2ff}.card p:last-child{margin-bottom:0}"
 ".card a{color:#ffb703;font-weight:800;text-decoration:none}"
 "html[data-theme=light] .card a{color:#1d4ed8}") + H.CSS + H.LIGHT

for slug, langs in P.items():
    for code, (direction, path) in LANGS.items():
        title, paras = langs[code]
        alt = ''.join(f'<link rel="alternate" hreflang="{c}" href="https://store.goplaynova.com/{p}{slug}/">'
                      for c, (_, p) in LANGS.items())
        body = ''.join(f'<h2>{t[1]}</h2>' if isinstance(t,tuple) else f'<p>{t}</p>' for t in paras)
        import re as _re
        _first = next((t for t in paras if isinstance(t, str)), title)
        desc = _re.sub(r'<[^>]+>', '', _first).replace('"', '&quot;')
        desc = (desc[:152].rsplit(' ', 1)[0] + '…') if len(desc) > 155 else desc
        html = f'''<!DOCTYPE html>
<html lang="{code}" dir="{direction}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — GoPlayNova Store</title><meta name="description" content="{desc}">
<link rel="canonical" href="https://store.goplaynova.com/{path}{slug}/">{alt}
<link rel="alternate" hreflang="x-default" href="https://store.goplaynova.com/{slug}/">
<meta name="robots" content="index,follow"><meta property="og:type" content="website">
<meta property="og:title" content="{title} — GoPlayNova Store"><meta property="og:site_name" content="GoPlayNova Store">
<meta name="theme-color" content="#0b1020">{H.THEME_INIT}{H.lang_init(code,path,slug+'/')}{H.FAVICON}<style>{CSS}</style></head><body>
{H.header(code, path, slug + '/')}
<main><h1>{title}</h1><p class="upd">{UPDATED[code]}</p><article class="card">{body}</article></main>
{H.footer(code, path)}{H.JS}</body></html>'''
        out = os.path.join(ROOT, path, slug, 'index.html')
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w', encoding='utf-8').write(html)
        print(out)
print('legal done')
