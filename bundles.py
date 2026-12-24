#!/usr/bin/env python3
"""Game bundles (Rachid 2026-12-17 voice decisions).

Rules, exactly as decided:
- Three bundle tiers, NEVER mixed: Standard / Extended / Ultimate.
  Every game in a bundle is the same edition.
- Sizes 10 / 50 / 100 games, and customizing allows ANY count >= 10.
- Discount BY EDITION on the total of the chosen games' own prices (future
  games may cost more or less than $15; the percentage applies to the real
  total), corrected by Rachid 2026-12-17:
    Standard bundle = 8% · Extended bundle = 10% · Ultimate bundle = 12%
    Custom bundle of MORE than 100 games = 15% always, any edition.
    Exactly 100 games keeps the edition percentage.
- Default bundle games are ours (first / curated); the customer may replace
  ALL of them in the customization page, never fewer than 10.
- Price display: original struck through, final price glowing, a glowing
  "Save X%" capsule, launch offer badge (6 months).
- Activation is AUTOMATIC by catalogue size, no site edit needed later:
  ALL THREE tiers unlock together at 10 games (Rachid corrected
  2026-12-17: 50 and 100 are bundle SIZES the customer chooses, not
  tier gates). Until 10 games buy/customize buttons are grey/disabled.
- Upgrade: a customer who already owns games contacts us with proof, we
  send a private promo code worth what they paid, they pay only the
  difference on the bundle.
"""
import json

# Catalogue: add a game here (and its product page) and bundles, prices,
# counts and activation thresholds update automatically on rebuild.
GAMES = [
 dict(slug='aquanova-flow', name='AquaNova Flow', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='gemlink-gardens', name='GemLink Gardens', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novasort-alchemy', name='NovaSort Alchemy', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novamahjong-tales', name='NovaMahjong Tales', cat='mahjong',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novaslide-tales', name='NovaSlide Tales', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novapairs-tales', name='NovaPairs Tales', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novapop-tales', name='NovaPop Tales', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novamaze-tales', name='NovaMaze Tales', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novablocks', name='NovaBlocks', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
 dict(slug='novagrid', name='NovaGrid', cat='puzzle',
      prices=dict(standard=15, extended=50, ultimate=91)),
]
LEVELS = dict(standard=120, extended=500, ultimate=1000)
TIERS = ['standard', 'extended', 'ultimate']
UNLOCK = dict(standard=10, extended=10, ultimate=10)
# Discount percentage BY EDITION; a custom bundle of MORE than 100 games
# always gets CUSTOM_PCT, whatever the edition (Rachid 2026-12-17).
TIER_DISCOUNTS = dict(standard=8, extended=10, ultimate=12)
CUSTOM_OVER = 100
CUSTOM_PCT = 15

def discount_pct(tier, n):
    if n > CUSTOM_OVER:
        return CUSTOM_PCT
    return TIER_DISCOUNTS[tier]

def example(tier, n=10):
    """Example bundle price from the first n catalogue prices (or the tier's
    typical price repeated while the catalogue is still smaller than n)."""
    prices = [g['prices'][tier] for g in GAMES]
    while len(prices) < n:
        prices.append(prices[-1] if prices else 0)
    total = sum(prices[:n])
    pct = discount_pct(tier, n)
    return total, round(total * (100 - pct) / 100, 2), pct

T = {
'en': dict(
 title='Game Bundles — Save up to 15% | GoPlayNova Store',
 desc='Build your own HTML5 game bundle at GoPlayNova: Standard, Extended or Ultimate editions, any number of games from 10, Standard 8%, Extended 10%, Ultimate 12% discount, and 15% for custom bundles over 100 games, clear prices and a free preview of every game.',
 h1='📦 Game bundles', sub='More games, one edition, a clear discount',
 intro='Choose one edition — Standard, Extended or Ultimate; games are never mixed inside a bundle. Take our ready bundle as it is, or customize it and replace every game with your own choice, any number from 10 games up. The discount applies automatically to the real total of your games.',
 launch='🚀 Launch offer — first 6 months', save='Save {p}%',
 tiers=dict(standard=('Standard bundle', '120 levels per game · small GoPlayNova credit · one website'),
            extended=('Extended bundle', '480–500 levels per game · credit fully removable · broader terms'),
            ultimate=('Ultimate bundle', '1000 levels per game · broadest license · exclusive challenges after level 500')),
 games10='10 games', customize='🎯 Custom bundle order', buy='Buy this bundle',
 locked='Opens automatically at {n} games in the store (now {c})',
 preview_page='Preview the bundle page',
 table_h='Discount by edition',
 table=[('Standard bundle', '8%'), ('Extended bundle', '10%'), ('Ultimate bundle', '12%'), ('Custom bundle — more than 100 games', '15% always')],
 table_note='The percentage always applies to the real total of the games you choose — games may cost more or less in the future, the rule stays the same.',
 upgrade_h='Already own some of our games?',
 upgrade='Never pay twice. Contact us with your order proof and we send you a private promo code worth what you already paid, so on your bundle you pay only the difference. The same upgrade logic applies between editions: Standard → Extended, Standard → Ultimate and Extended → Ultimate.',
 clarity='Everything is shown before you send: your games, the original total struck through, your discount percentage, and the final price. No waiting for a price quote — the price is calculated in front of you.',
 pick_h='Build your bundle', now_h='🎮 Games you can preview now ({c})', now_note='These are the games already in the store — preview any of them below. Bundle choosing switches on automatically when the store reaches 10 games.', now_btn='👇 See the game list', pick_sub='1 · Choose the edition (never mixed)  2 · Choose your games (10 minimum)  3 · Send — we prepare your file',
 search='Search a game…', all='All', puzzle='Puzzle', mahjong='Mahjong',
 best='✨ Pick the best for me', clear='Clear', sort_name='Sort: name', sort_price='Sort: price', only_sel='Selected only', sel_all='Select all shown', target_h='Bundle size target', target_msg='{n} / {t} games toward your target',
 selected='{n} game(s) selected', need='Choose {n} more game(s) to reach the 10-game minimum',
 next_tier='Add {n} more game(s) — over 100 games the custom discount is always {p}%', top_tier='Top discount reached: 15%',
 original='Original total', discount='Your discount', final='You pay',
 name='Your name', email='Your email (our answer goes here)',
 send='✉️ Send my bundle request', copy='📋 Copy my request',
 copied='Copied! Paste it into an email to contact@goplaynova.com',
 sent_msg='✅ Request ready! Your email app opened with every detail — just press send. We prepare your bundle file within 1 to 7 days and reply to your email. Please check your email (and spam folder).',
 prep='⏳ File preparation time: 1 to 7 days after we confirm your request.',
 req_email='Please fill in your email so we can answer you.',
 preview_game='Preview', per_game='per game', levels_word='levels',
 home_h='Game bundles', home_sub='Buy 10, 50 or 100 games in one edition and save automatically — or customize any number from 10 games up.',
 prev='Previous', nxt='Next', page='Page',
 capsule='📦 Save with game bundles — up to 15% off',
 mail_subject='GoPlayNova bundle request', mail_tier='Edition', mail_games='Games',
 mail_count='Number of games', mail_original='Original total', mail_discount='Discount',
 mail_final='Final price', mail_name='Name', mail_email='Email',
),
'ar': dict(
 title='حزم الألعاب — وفّر حتى 15% | متجر GoPlayNova',
 desc='ابنِ حزمة ألعاب HTML5 الخاصة بك في GoPlayNova: النسخة المتوسطة أو الموسعة أو القصوى، أي عدد من الألعاب ابتداء من 10، خصم المتوسطة 8% والموسعة 10% والقصوى 12%، و15% للحزم المخصصة فوق 100 لعبة، أثمنة واضحة ومعاينة مجانية لكل لعبة.',
 h1='📦 حزم الألعاب', sub='ألعاب أكثر، نسخة واحدة، خصم واضح',
 intro='اختر نسخة واحدة: المتوسطة أو الموسعة أو القصوى، فالألعاب لا تخلط أبدا داخل الحزمة. خذ حزمتنا الجاهزة كما هي، أو خصّصها وبدّل كل الألعاب باختيارك، بأي عدد ابتداء من 10 ألعاب. الخصم يطبق تلقائيا على المجموع الحقيقي لألعابك.',
 launch='🚀 عرض الإطلاق — أول 6 أشهر', save='وفّر {p}%',
 tiers=dict(standard=('حزمة النسخة المتوسطة', '120 مستوى في كل لعبة · اعتماد GoPlayNova صغير · موقع واحد'),
            extended=('حزمة النسخة الموسعة', '480–500 مستوى في كل لعبة · حذف الاعتماد كاملا · شروط أوسع'),
            ultimate=('حزمة النسخة القصوى', '1000 مستوى في كل لعبة · أوسع ترخيص · تحديات حصرية بعد المستوى 500')),
 games10='10 ألعاب', customize='🎯 طلب حزمة مخصصة', buy='اشتر هذه الحزمة',
 locked='تفتح تلقائيا عند {n} ألعاب في المتجر (حاليا {c})',
 preview_page='عاين صفحة الحزم',
 table_h='الخصم حسب النسخة',
 table=[('حزمة النسخة المتوسطة', '8%'), ('حزمة النسخة الموسعة', '10%'), ('حزمة النسخة القصوى', '12%'), ('حزمة مخصصة — أكثر من 100 لعبة', '15% دائما')],
 table_note='النسبة تطبق دائما على المجموع الحقيقي للألعاب التي تختارها، فقد تكون أثمنة الألعاب مستقبلا أقل أو أكثر، والقاعدة تبقى نفسها.',
 upgrade_h='عندك من قبل بعض ألعابنا؟',
 upgrade='لا تدفع مرتين أبدا. راسلنا بدليل شرائك ونرسل إليك كود promo خاصا بقيمة ما خلّصته من قبل، فتدفع على حزمتك الفرق فقط. ونفس منطق الترقية بين النسخ: من المتوسطة إلى الموسعة، ومن المتوسطة إلى القصوى، ومن الموسعة إلى القصوى.',
 clarity='كل شيء يظهر أمامك قبل الإرسال: ألعابك، المجموع الأصلي مشطوبا، نسبة خصمك، والثمن النهائي. بلا انتظار اقتراح ثمن، فالثمن يحسب أمامك.',
 pick_h='ابنِ حزمتك', now_h='🎮 ألعاب تستطيع معاينتها الآن ({c})', now_note='هذه هي الألعاب الموجودة في المتجر حاليا، عاين أي واحدة منها أسفله. اختيار ألعاب الحزمة يتفعل تلقائيا عندما يصل المتجر إلى 10 ألعاب.', now_btn='👇 انظر قائمة الألعاب', pick_sub='1 · اختر النسخة (بلا خلط أبدا)  2 · اختر ألعابك (10 على الأقل)  3 · أرسل، ونحن نجهز ملفك',
 search='ابحث عن لعبة…', all='الكل', puzzle='ألغاز', mahjong='ماهجونغ',
 best='✨ اختر لي الأفضل', clear='امسح', sort_name='رتب: الاسم', sort_price='رتب: الثمن', only_sel='المختارة فقط', sel_all='اختر كل الظاهرة', target_h='حجم الحزمة المستهدف', target_msg='{n} / {t} لعبة نحو هدفك',
 selected='اخترت {n} لعبة', need='اختر {n} لعبة أخرى لتصل إلى حد 10 ألعاب',
 next_tier='زد {n} لعبة أخرى — فوق 100 لعبة خصم الحزمة المخصصة دائما {p}%', top_tier='وصلت إلى أعلى خصم: 15%',
 original='المجموع الأصلي', discount='خصمك', final='تدفع',
 name='اسمك', email='إيميلك (جوابنا سيصلك هنا)',
 send='✉️ أرسل طلب حزمتي', copy='📋 انسخ طلبي',
 copied='نُسخ! الصقه في إيميل إلى contact@goplaynova.com',
 sent_msg='✅ طلبك جاهز! فتح تطبيق الإيميل عندك وفيه جميع التفاصيل، اضغط إرسال فقط. نجهز ملف حزمتك خلال يوم واحد إلى سبعة أيام ونرد على إيميلك. قلّب إيميلك (ومجلد الرسائل غير المرغوبة).',
 prep='⏳ مدة إعداد الملف: من يوم واحد إلى سبعة أيام بعد تأكيد طلبك.',
 req_email='من فضلك املأ إيميلك حتى نستطيع الرد عليك.',
 preview_game='المعاينة', per_game='للّعبة', levels_word='مستوى',
 home_h='حزم الألعاب', home_sub='اشتر 10 أو 50 أو 100 لعبة بنسخة واحدة ووفّر تلقائيا، أو خصّص أي عدد ابتداء من 10 ألعاب.',
 prev='السابق', nxt='اللاحق', page='صفحة',
 capsule='📦 وفّر مع حزم الألعاب — خصم حتى 15%',
 mail_subject='طلب حزمة GoPlayNova', mail_tier='النسخة', mail_games='الألعاب',
 mail_count='عدد الألعاب', mail_original='المجموع الأصلي', mail_discount='الخصم',
 mail_final='الثمن النهائي', mail_name='الاسم', mail_email='الإيميل',
),
'fr': dict(
 title='Bundles de jeux — Économisez jusqu’à 15 % | Boutique GoPlayNova',
 desc='Composez votre bundle de jeux HTML5 chez GoPlayNova : édition standard, étendue ou ultime, n’importe quel nombre de jeux dès 10, remise standard 8 %, étendue 10 %, ultime 12 %, et 15 % pour les bundles personnalisés de plus de 100 jeux, prix clairs et aperçu gratuit de chaque jeu.',
 h1='📦 Bundles de jeux', sub='Plus de jeux, une seule édition, une remise claire',
 intro='Choisissez une seule édition — standard, étendue ou ultime ; les jeux ne sont jamais mélangés dans un bundle. Prenez notre bundle prêt tel quel, ou personnalisez-le et remplacez tous les jeux par votre choix, n’importe quel nombre dès 10 jeux. La remise s’applique automatiquement au total réel de vos jeux.',
 launch='🚀 Offre de lancement — 6 premiers mois', save='Économisez {p} %',
 tiers=dict(standard=('Bundle standard', '120 niveaux par jeu · petit crédit GoPlayNova · un seul site'),
            extended=('Bundle étendu', '480–500 niveaux par jeu · crédit entièrement supprimable · conditions élargies'),
            ultimate=('Bundle ultime', '1000 niveaux par jeu · licence la plus large · défis exclusifs après le niveau 500')),
 games10='10 jeux', customize='🎯 Commande de bundle sur mesure', buy='Acheter ce bundle',
 locked='S’ouvre automatiquement à {n} jeux dans la boutique (actuellement {c})',
 preview_page='Aperçu de la page bundles',
 table_h='Remise par édition',
 table=[('Bundle standard', '8 %'), ('Bundle étendu', '10 %'), ('Bundle ultime', '12 %'), ('Bundle personnalisé — plus de 100 jeux', '15 % toujours')],
 table_note='Le pourcentage s’applique toujours au total réel des jeux choisis — les prix pourront varier à l’avenir, la règle reste la même.',
 upgrade_h='Vous avez déjà certains de nos jeux ?',
 upgrade='Ne payez jamais deux fois. Contactez-nous avec votre preuve d’achat et nous vous envoyons un code promo privé de la valeur déjà payée : sur votre bundle, vous ne payez que la différence. Même logique entre éditions : standard → étendue, standard → ultime, étendue → ultime.',
 clarity='Tout s’affiche avant l’envoi : vos jeux, le total original barré, votre pourcentage de remise et le prix final. Pas d’attente de devis — le prix se calcule devant vous.',
 pick_h='Composez votre bundle', now_h='🎮 Jeux à prévisualiser maintenant ({c})', now_note='Voici les jeux déjà dans la boutique — prévisualisez-les ci-dessous. Le choix des jeux du bundle s’active automatiquement quand la boutique atteint 10 jeux.', now_btn='👇 Voir la liste des jeux', pick_sub='1 · Choisissez l’édition (jamais mélangée)  2 · Choisissez vos jeux (10 minimum)  3 · Envoyez — nous préparons votre fichier',
 search='Rechercher un jeu…', all='Tout', puzzle='Puzzle', mahjong='Mahjong',
 best='✨ Choisissez le meilleur pour moi', clear='Effacer', sort_name='Trier : nom', sort_price='Trier : prix', only_sel='Sélectionnés seulement', sel_all='Tout sélectionner (affichés)', target_h='Taille de bundle visée', target_msg='{n} / {t} jeux vers votre objectif',
 selected='{n} jeu(x) sélectionné(s)', need='Choisissez encore {n} jeu(x) pour atteindre le minimum de 10',
 next_tier='Ajoutez encore {n} jeu(x) — au-delà de 100 jeux, la remise personnalisée est toujours de {p} %', top_tier='Remise maximale atteinte : 15 %',
 original='Total original', discount='Votre remise', final='Vous payez',
 name='Votre nom', email='Votre email (notre réponse y arrivera)',
 send='✉️ Envoyer ma demande de bundle', copy='📋 Copier ma demande',
 copied='Copié ! Collez-le dans un email à contact@goplaynova.com',
 sent_msg='✅ Demande prête ! Votre application email s’est ouverte avec tous les détails — appuyez sur envoyer. Nous préparons votre fichier sous 1 à 7 jours et répondons à votre email. Vérifiez votre email (et les spams).',
 prep='⏳ Délai de préparation du fichier : 1 à 7 jours après confirmation de votre demande.',
 req_email='Veuillez indiquer votre email pour que nous puissions vous répondre.',
 preview_game='Aperçu', per_game='par jeu', levels_word='niveaux',
 home_h='Bundles de jeux', home_sub='Achetez 10, 50 ou 100 jeux dans une seule édition et économisez automatiquement — ou personnalisez n’importe quel nombre dès 10 jeux.',
 prev='Précédent', nxt='Suivant', page='Page',
 capsule='📦 Économisez avec les bundles — jusqu’à 15 %',
 mail_subject='Demande de bundle GoPlayNova', mail_tier='Édition', mail_games='Jeux',
 mail_count='Nombre de jeux', mail_original='Total original', mail_discount='Remise',
 mail_final='Prix final', mail_name='Nom', mail_email='Email',
),
'es': dict(
 title='Paquetes de juegos — Ahorra hasta 15 % | Tienda GoPlayNova',
 desc='Crea tu paquete de juegos HTML5 en GoPlayNova: edición estándar, extendida o definitiva, cualquier número de juegos desde 10, descuento estándar 8 %, extendido 10 %, definitivo 12 %, y 15 % en paquetes personalizados de más de 100 juegos, precios claros y vista previa gratuita de cada juego.',
 h1='📦 Paquetes de juegos', sub='Más juegos, una edición, un descuento claro',
 intro='Elige una sola edición — estándar, extendida o definitiva; los juegos nunca se mezclan dentro de un paquete. Toma nuestro paquete listo tal cual, o personalízalo y reemplaza todos los juegos por tu elección, cualquier número desde 10 juegos. El descuento se aplica automáticamente al total real de tus juegos.',
 launch='🚀 Oferta de lanzamiento — primeros 6 meses', save='Ahorra {p} %',
 tiers=dict(standard=('Paquete estándar', '120 niveles por juego · crédito GoPlayNova pequeño · un sitio web'),
            extended=('Paquete extendido', '480–500 niveles por juego · crédito totalmente eliminable · términos más amplios'),
            ultimate=('Paquete definitivo', '1000 niveles por juego · licencia más amplia · desafíos exclusivos tras el nivel 500')),
 games10='10 juegos', customize='🎯 Pedido de paquete personalizado', buy='Comprar este paquete',
 locked='Se abre automáticamente con {n} juegos en la tienda (ahora {c})',
 preview_page='Ver la página de paquetes',
 table_h='Descuento por edición',
 table=[('Paquete estándar', '8 %'), ('Paquete extendido', '10 %'), ('Paquete definitivo', '12 %'), ('Paquete personalizado — más de 100 juegos', '15 % siempre')],
 table_note='El porcentaje siempre se aplica al total real de los juegos que eliges — los precios podrán variar en el futuro, la regla es la misma.',
 upgrade_h='¿Ya tienes algunos de nuestros juegos?',
 upgrade='Nunca pagues dos veces. Escríbenos con tu prueba de compra y te enviamos un código promo privado por el valor ya pagado: en tu paquete pagas solo la diferencia. La misma lógica entre ediciones: estándar → extendida, estándar → definitiva, extendida → definitiva.',
 clarity='Todo se muestra antes de enviar: tus juegos, el total original tachado, tu porcentaje de descuento y el precio final. Sin esperar presupuesto — el precio se calcula delante de ti.',
 pick_h='Crea tu paquete', now_h='🎮 Juegos que puedes previsualizar ahora ({c})', now_note='Estos son los juegos que ya están en la tienda: previsualiza cualquiera abajo. La elección de juegos del paquete se activa automáticamente cuando la tienda llegue a 10 juegos.', now_btn='👇 Ver la lista de juegos', pick_sub='1 · Elige la edición (nunca mezclada)  2 · Elige tus juegos (mínimo 10)  3 · Envía — preparamos tu archivo',
 search='Buscar un juego…', all='Todo', puzzle='Puzles', mahjong='Mahjong',
 best='✨ Elige lo mejor para mí', clear='Borrar', sort_name='Ordenar: nombre', sort_price='Ordenar: precio', only_sel='Solo seleccionados', sel_all='Seleccionar mostrados', target_h='Tamaño objetivo del paquete', target_msg='{n} / {t} juegos hacia tu objetivo',
 selected='{n} juego(s) seleccionado(s)', need='Elige {n} juego(s) más para llegar al mínimo de 10',
 next_tier='Añade {n} juego(s) más — con más de 100 juegos el descuento personalizado es siempre {p} %', top_tier='Descuento máximo alcanzado: 15 %',
 original='Total original', discount='Tu descuento', final='Pagas',
 name='Tu nombre', email='Tu email (nuestra respuesta irá aquí)',
 send='✉️ Enviar mi solicitud de paquete', copy='📋 Copiar mi solicitud',
 copied='¡Copiado! Pégalo en un email a contact@goplaynova.com',
 sent_msg='✅ ¡Solicitud lista! Tu app de email se abrió con todos los detalles — solo pulsa enviar. Preparamos tu archivo en 1 a 7 días y respondemos a tu email. Revisa tu email (y la carpeta de spam).',
 prep='⏳ Tiempo de preparación del archivo: de 1 a 7 días tras confirmar tu solicitud.',
 req_email='Por favor completa tu email para poder responderte.',
 preview_game='Vista previa', per_game='por juego', levels_word='niveles',
 home_h='Paquetes de juegos', home_sub='Compra 10, 50 o 100 juegos en una edición y ahorra automáticamente — o personaliza cualquier número desde 10 juegos.',
 prev='Anterior', nxt='Siguiente', page='Página',
 capsule='📦 Ahorra con los paquetes — hasta 15 %',
 mail_subject='Solicitud de paquete GoPlayNova', mail_tier='Edición', mail_games='Juegos',
 mail_count='Número de juegos', mail_original='Total original', mail_discount='Descuento',
 mail_final='Precio final', mail_name='Nombre', mail_email='Email',
),
'pt': dict(
 title='Pacotes de jogos — Economize até 15 % | Loja GoPlayNova',
 desc='Monte seu pacote de jogos HTML5 na GoPlayNova: edição padrão, estendida ou definitiva, qualquer número de jogos a partir de 10, desconto padrão 8 %, estendido 10 %, definitivo 12 %, e 15 % em pacotes personalizados com mais de 100 jogos, preços claros e prévia gratuita de cada jogo.',
 h1='📦 Pacotes de jogos', sub='Mais jogos, uma edição, um desconto claro',
 intro='Escolha uma só edição — padrão, estendida ou definitiva; os jogos nunca se misturam dentro de um pacote. Pegue nosso pacote pronto como está, ou personalize e troque todos os jogos pela sua escolha, qualquer número a partir de 10 jogos. O desconto aplica-se automaticamente ao total real dos seus jogos.',
 launch='🚀 Oferta de lançamento — primeiros 6 meses', save='Economize {p} %',
 tiers=dict(standard=('Pacote padrão', '120 níveis por jogo · crédito GoPlayNova pequeno · um site'),
            extended=('Pacote estendido', '480–500 níveis por jogo · crédito totalmente removível · termos mais amplos'),
            ultimate=('Pacote definitivo', '1000 níveis por jogo · licença mais ampla · desafios exclusivos após o nível 500')),
 games10='10 jogos', customize='🎯 Pedido de pacote personalizado', buy='Comprar este pacote',
 locked='Abre automaticamente com {n} jogos na loja (agora {c})',
 preview_page='Ver a página de pacotes',
 table_h='Desconto por edição',
 table=[('Pacote padrão', '8 %'), ('Pacote estendido', '10 %'), ('Pacote definitivo', '12 %'), ('Pacote personalizado — mais de 100 jogos', '15 % sempre')],
 table_note='A porcentagem sempre se aplica ao total real dos jogos escolhidos — os preços podem variar no futuro, a regra continua a mesma.',
 upgrade_h='Já tem alguns dos nossos jogos?',
 upgrade='Nunca pague duas vezes. Fale conosco com seu comprovante de compra e enviamos um código promo privado no valor já pago: no seu pacote você paga só a diferença. A mesma lógica entre edições: padrão → estendida, padrão → definitiva, estendida → definitiva.',
 clarity='Tudo aparece antes de enviar: seus jogos, o total original riscado, sua porcentagem de desconto e o preço final. Sem esperar orçamento — o preço é calculado na sua frente.',
 pick_h='Monte seu pacote', now_h='🎮 Jogos para pré-visualizar agora ({c})', now_note='Estes são os jogos que já estão na loja — pré-visualize qualquer um abaixo. A escolha dos jogos do pacote ativa-se automaticamente quando a loja chegar a 10 jogos.', now_btn='👇 Ver a lista de jogos', pick_sub='1 · Escolha a edição (nunca misturada)  2 · Escolha seus jogos (mínimo 10)  3 · Envie — preparamos seu arquivo',
 search='Pesquisar um jogo…', all='Tudo', puzzle='Puzzle', mahjong='Mahjong',
 best='✨ Escolha o melhor para mim', clear='Limpar', sort_name='Ordenar: nome', sort_price='Ordenar: preço', only_sel='Só selecionados', sel_all='Selecionar mostrados', target_h='Tamanho alvo do pacote', target_msg='{n} / {t} jogos rumo ao seu objetivo',
 selected='{n} jogo(s) selecionado(s)', need='Escolha mais {n} jogo(s) para chegar ao mínimo de 10',
 next_tier='Adicione mais {n} jogo(s) — com mais de 100 jogos o desconto personalizado é sempre {p} %', top_tier='Desconto máximo alcançado: 15 %',
 original='Total original', discount='Seu desconto', final='Você paga',
 name='Seu nome', email='Seu email (nossa resposta vai aqui)',
 send='✉️ Enviar meu pedido de pacote', copy='📋 Copiar meu pedido',
 copied='Copiado! Cole em um email para contact@goplaynova.com',
 sent_msg='✅ Pedido pronto! Seu app de email abriu com todos os detalhes — só apertar enviar. Preparamos seu arquivo em 1 a 7 dias e respondemos ao seu email. Verifique seu email (e a caixa de spam).',
 prep='⏳ Tempo de preparação do arquivo: de 1 a 7 dias após confirmarmos seu pedido.',
 req_email='Por favor preencha seu email para podermos responder.',
 preview_game='Prévia', per_game='por jogo', levels_word='níveis',
 home_h='Pacotes de jogos', home_sub='Compre 10, 50 ou 100 jogos em uma edição e economize automaticamente — ou personalize qualquer número a partir de 10 jogos.',
 prev='Anterior', nxt='Próximo', page='Página',
 capsule='📦 Economize com os pacotes — até 15 %',
 mail_subject='Pedido de pacote GoPlayNova', mail_tier='Edição', mail_games='Jogos',
 mail_count='Número de jogos', mail_original='Total original', mail_discount='Desconto',
 mail_final='Preço final', mail_name='Nome', mail_email='Email',
),
}

CSS = """
.bgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.bcard{background:#151c38;border:1px solid #26305c;border-radius:20px;padding:22px;text-align:center;position:relative}
.bcard h3{margin:6px 0 6px;font-size:20px}.bcard p{color:#c4cdf5;margin:0 0 8px}
html[data-theme=light] .bcard{background:#fff;border-color:#d7e0f2}
html[data-theme=light] .bcard p{color:#3d4c7a}
.launchbadge{display:inline-block;background:linear-gradient(135deg,#f43f5e,#f97316);color:#fff;font-weight:900;border-radius:999px;padding:5px 16px;font-size:13px;box-shadow:0 6px 18px rgba(244,63,94,.45)}
.savecap{display:inline-block;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;font-weight:900;border-radius:999px;padding:4px 14px;font-size:14px;animation:saveglow 1.6s ease-in-out infinite}
@keyframes saveglow{0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.7)}50%{box-shadow:0 0 0 10px rgba(74,222,128,0)}}
@media(prefers-reduced-motion:reduce){.savecap{animation:none}}
.oldprice{color:#93a0d4;text-decoration:line-through;font-size:18px;font-weight:700}
html[data-theme=light] .oldprice{color:#7a88b8}
.newprice{font-size:34px;font-weight:900;color:#ffb703;text-shadow:0 0 18px rgba(255,183,3,.55);line-height:1.2}
html[data-theme=light] .newprice{color:#b45309;text-shadow:0 0 14px rgba(245,158,11,.4)}
.bbtn{display:block;width:100%;margin-top:12px;padding:14px 18px;border-radius:16px;border:0;font-size:16px;font-weight:900;cursor:pointer;text-decoration:none;text-align:center;background:linear-gradient(180deg,#ffd34d,#ffb703 55%,#f59e0b);color:#231600;box-shadow:0 10px 24px rgba(0,0,0,.3)}
.bbtn:active{transform:scale(.97)}
.bbtn[disabled],.bbtn.locked{background:#3a4266;color:#9aa5cc;cursor:not-allowed;box-shadow:none;pointer-events:none}
html[data-theme=light] .bbtn[disabled],html[data-theme=light] .bbtn.locked{background:#d7deef;color:#7a88b8}
.locknote{font-size:13px;color:#93a0d4;margin-top:8px}
html[data-theme=light] .locknote{color:#5a6a9c}
.bprev{display:inline-block;margin-top:10px;font-weight:800;color:#ffb703}
html[data-theme=light] .bprev{color:#b45309}
.dtable{width:100%;border-collapse:collapse;background:#151c38;border-radius:16px;overflow:hidden}
.dtable th,.dtable td{padding:12px 16px;border-bottom:1px solid #26305c;text-align:center}
.dtable th{background:#1d2750;color:#ffb703}
.pager{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:18px 0 4px}
.pager button{cursor:pointer;border:1px solid #33407c;background:#1d2750;color:#dbe2ff;border-radius:999px;padding:8px 16px;font-weight:800;font-size:14px}
.pager button.on{background:#ffb703;color:#1a1400;border-color:#ffb703}
.pager button[disabled]{opacity:.4;cursor:not-allowed}
html[data-theme=light] .pager button{background:#eef2ff;color:#14204a;border-color:#d7e0f2}
html[data-theme=light] .pager button.on{background:#ffb703;color:#1a1400}
.cap.bundle{background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff;grid-column:1/-1}
"""

def money(x):
    return '$%.2f' % x

def tier_card(code, path, tier):
    t = T[code]
    total, final, pct = example(tier)
    unlocked = len(GAMES) >= UNLOCK[tier]
    name, desc = t['tiers'][tier]
    if unlocked:
        btn = f'<a class="bbtn" href="/{path}bundles/?tier={tier}#build">{t["customize"]}</a>'
        lock = ''
    else:
        btn = f'<button class="bbtn locked" type="button" disabled aria-disabled="true">🔒 {t["customize"]}</button>'
        lock = f'<p class="locknote">{t["locked"].format(n=UNLOCK[tier], c=len(GAMES))}</p>'
    return (f'<article class="bcard"><span class="launchbadge">{t["launch"]}</span>'
            f'<h3>{name}</h3><p>{desc}</p><p><b>{t["games10"]}</b></p>'
            f'<p class="oldprice">{money(total)}</p>'
            f'<p class="newprice">{money(final)}</p>'
            f'<p><span class="savecap">{t["save"].format(p=pct)}</span></p>'
            f'{btn}{lock}</article>')

def home_section(code, path):
    t = T[code]
    cards = ''.join(tier_card(code, path, tier) for tier in TIERS)
    return (f'<h2 id="bundles">{t["home_h"]}</h2>'
            f'<p class="note">{t["home_sub"]}</p>'
            f'<section class="bgrid">{cards}</section>'
            f'<p class="note"><a class="bprev" href="/{path}bundles/">{t["preview_page"]} ←</a></p>')

def catalogue_json():
    return json.dumps(GAMES, ensure_ascii=False)
