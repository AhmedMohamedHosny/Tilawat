// js/core/prophets-encyclopedia.js — v104: موسوعة قصص الأنبياء والقرآن (مسار زمني متصل + آيات حقيقية + استماع متصل بصوت قارئك المفضل)
(function () {
  "use strict";
  if (window.__TILAWAT_PROPHETS_ENCYCLOPEDIA_V104__) return;
  window.__TILAWAT_PROPHETS_ENCYCLOPEDIA_V104__ = true;

  const PROPHETS = [{"id":"adam","order":1,"group":"early","ululAzm":false,"name":"آدم عليه السلام","title":"أبو البشر وأول الأنبياء","region":"الجنة ثم الأرض","mentions":25,"miracles":"خلقه الله بيده، نفخ فيه من روحه، وعلّمه الأسماء كلها وأسجد له الملائكة.","lessons":["الاعتراف بالخطأ والمسارعة إلى التوبة دون استكبار.","الحذر الدائم من وساوس إبليس وتزيينه للمعصية.","الاستخلاف في الأرض مسؤولية وعلم وعمل."],"stages":[{"t":"إعلان الاستخلاف وتعليم الأسماء","d":"أخبر الله الملائكة بجعل خليفة في الأرض وأظهر فضل آدم بالعلم.","s":2,"a1":30,"a2":33},{"t":"سجود الملائكة واستكبار إبليس","d":"سجدت الملائكة طاعة لأمر الله وأبى إبليس استكباراً فطُرد من الرحمة.","s":7,"a1":11,"a2":18},{"t":"الابتلاء في الجنة ووسوسة الشيطان","d":"أسكن الله آدم وزوجه الجنة وحذّرهما من الشجرة فوسوس لهما الشيطان.","s":7,"a1":19,"a2":22},{"t":"التوبة الصادقة والهبوط إلى الأرض","d":"تلقّى آدم كلمات التوبة فتاب الله عليه وهبط إلى الأرض مستخلفاً.","s":2,"a1":37,"a2":39}]},{"id":"idris","order":2,"group":"early","ululAzm":false,"name":"إدريس عليه السلام","title":"النبي الصدّيق","region":"الأرض القديمة (العراق ومصر)","mentions":2,"miracles":"رفعه الله مكاناً عليّاً جزاءً لصدقه وصبره ورفعة منزلته.","lessons":["الصدق في القول والعمل سبب لرفعة الدرجات عند الله.","الصبر والثبات على الدعوة في أزمنة الفترات."],"stages":[{"t":"الثناء على صدقه ورفعته","d":"أثنى الله على إدريس بالصدق والنبوة ورفعه مكاناً عليّاً.","s":19,"a1":56,"a2":57},{"t":"تزكيته بالصبر والرحمة","d":"قرنه الله بالأنبياء الصابرين الصالحين وأدخله في رحمته.","s":21,"a1":85,"a2":86}]},{"id":"nuh","order":3,"group":"early","ululAzm":true,"name":"نوح عليه السلام","title":"أول الرسل وأول أولي العزم","region":"أرض العراق القديمة","mentions":43,"miracles":"بناء السفينة بأعين الله ووحيه والنجاة من الطوفان العظيم الذي أغرق المكذبين.","lessons":["الصبر الطويل وتنويع أساليب الدعوة سراً وجهاراً.","النجاة بالإيمان والعمل الصالح لا بالنسب والقرابة.","ثمرات الاستغفار العظيمة في الرزق والبركة."],"stages":[{"t":"دعوة قومه ليلاً ونهاراً 950 عاماً","d":"دعا نوح قومه للتوحيد والاستغفار بكل سبيل فما زادهم إلا فراراً.","s":71,"a1":1,"a2":12},{"t":"مناظرة الملأ وثباته مع الضعفاء","d":"رفض نوح طرد المؤمنين الفقراء وتمسك بالحق أمام استهزاء الكبراء.","s":11,"a1":27,"a2":31},{"t":"صناعة السفينة وحلول الطوفان","d":"أوحى الله إليه بصنع الفلك وحمل المؤمنين ومن كل زوجين اثنين.","s":11,"a1":36,"a2":41},{"t":"غرق ابنه ونجاة المؤمنين","d":"نادى ابنه ليركب فأبى فكان من المغرقين ثم استوت السفينة على الجودي.","s":11,"a1":42,"a2":48}]},{"id":"hud","order":4,"group":"arab","ululAzm":false,"name":"هود عليه السلام","title":"نبي قوم عاد","region":"الأحقاف (جنوب الجزيرة العربية)","mentions":7,"miracles":"ثباته وحيداً أمام قوة عاد الجبارة ونجاته مع المؤمنين من الريح العقيم.","lessons":["التوكل الكامل على الله يبدّد خوف الطغاة.","الاغترار بالقوة المادية والبنيان سبب للهلاك إذا غابت التقوى."],"stages":[{"t":"دعوة عاد إلى التوحيد وترك البطش","d":"ذكّر هود قومه بنعم الله والقوة التي آتاهم إياها وحذّرهم من التجبر.","s":26,"a1":123,"a2":135},{"t":"تحدي التوكل أمام آلهتهم","d":"أعلن هود براءته من شركهم وتحداهم بالتوكل المطلق على الله.","s":11,"a1":53,"a2":57},{"t":"الريح الصرصر وهلاك المكذبين","d":"أرسل الله عليهم ريحاً عقيمة سبع ليالٍ وثمانية أيام ونجّى هوداً والمؤمنين.","s":69,"a1":6,"a2":8}]},{"id":"saleh","order":5,"group":"arab","ululAzm":false,"name":"صالح عليه السلام","title":"نبي قوم ثمود","region":"الحِجر (مدائن صالح شمال الحجاز)","mentions":9,"miracles":"ناقة الله العظيمة آيةً مبصرة لهم بشربٍ معلوم.","lessons":["المعجزات الحسية لا تهدي قلباً مصراً على العناد.","اتخاذ بطانة الفساد والمكر يعجّل بزوال النعم."],"stages":[{"t":"دعوة ثمود وآية الناقة","d":"ذكّرهم صالح بتسخير الجبال والسهول وأراهم ناقة الله آية واضحة.","s":7,"a1":73,"a2":76},{"t":"مؤامرة التسعة وعقر الناقة","d":"تآمر المفسدون في المدينة وعقروا الناقة استكباراً وتحدياً.","s":27,"a1":48,"a2":52},{"t":"الإمهال ثلاثة أيام وحلول الصيحة","d":"أنذرهم صالح ثلاثة أيام ثم أخذتهم الصيحة ونجّى الله المؤمنين.","s":11,"a1":65,"a2":68}]},{"id":"ibrahim","order":6,"group":"early","ululAzm":true,"name":"إبراهيم عليه السلام","title":"خليل الرحمن وأبو الأنبياء","region":"العراق والشام وفلسطين ومكة","mentions":69,"miracles":"تحول النار برداً وسلاماً عليه، وإحياء الطير الأربع بعد تقطيعها.","lessons":["الأدب والرفق في دعوة الأهل والوالدين.","إقامة الحجة العقلية الهادئة على الباطل.","التسليم الكامل لأمر الله يورث الإمامة والذكر الحسن."],"stages":[{"t":"دعوة أبيه بالرفق ومحاجة قومه بالكواكب","d":"خاطب أباه بألطف نداء وناظر قومه بالعقل في الكوكب والقمر والشمس.","s":6,"a1":74,"a2":79},{"t":"تحطيم الأصنام والنجاة من النار","d":"أبطل عبادة الأصنام عملياً فألقوه في النار فجعلها الله برداً وسلاماً.","s":21,"a1":57,"a2":70},{"t":"محاجة النمرود وسؤال إحياء الموتى","d":"أفحم الملك المتجبر بدليل الشمس وسأل ربه رؤية إحياء الموتى ليطمئن قلبه.","s":2,"a1":258,"a2":260},{"t":"الابتلاء بذبح إسماعيل والفداء العظيم","d":"أسلما لأمر الله في أعظم اختبار طاعة ففداه الله بذبح عظيم.","s":37,"a1":100,"a2":109},{"t":"بناء الكعبة المشرفة ودعاؤه لمكة والأمة","d":"رفع القواعد مع ابنه إسماعيل ودعا لمكة بالأمن والرزق وببعثة النبي ﷺ.","s":2,"a1":127,"a2":129}]},{"id":"lut","order":7,"group":"early","ululAzm":false,"name":"لوط عليه السلام","title":"نبي قرى سدوم","region":"غور الأردن والبحر الميت","mentions":27,"miracles":"حماية الملائكة له وإنجاء أهله قبل قلب القرية وإمطارها بحجارة من سجيل.","lessons":["التمسك بالطهارة والفطرة ولو خالفك المجتمع كله.","الانتماء للأسرة الصالحة لا يُغني عن الإيمان الشخصي."],"stages":[{"t":"إنكار الفاحشة ودعوة قومه للطهارة","d":"واجه لوط انحراف قومه بجرأة ووضوح ودعاهم للتقوى.","s":26,"a1":160,"a2":169},{"t":"قدوم الملائكة ضيوفاً وهلاك القرية","d":"أمر الله لوطاً بالخروج ليلاً مع أهله إلا امرأته ثم جعل عالي القرية سافلها.","s":11,"a1":77,"a2":83}]},{"id":"ismail","order":8,"group":"arab","ululAzm":false,"name":"إسماعيل عليه السلام","title":"الذبيح والغلام الحليم وصادق الوعد","region":"مكة المكرمة والحجاز","mentions":12,"miracles":"تفجير بئر زمزم، فداؤه بذبح عظيم، ومشاركته في رفع قواعد الكعبة المشرفة.","lessons":["بر الوالدين وطاعة الله في أعظم الابتلاءات تورث البركة الخالدة.","الوفاء بالوعد وأمر الأهل بالصلاة والزكاة من صفات المقربين."],"stages":[{"t":"البشارة بالغلام الحليم واختبار الذبح","d":"استسلم إسماعيل لأمر الله قائلاً يا أبت افعل ما تؤمر ستجدني إن شاء الله من الصابرين.","s":37,"a1":101,"a2":107},{"t":"إسكان مكة وبناء الكعبة مع أبيه","d":"شارك والده إبراهيم في رفع قواعد البيت الحرام والدعاء بالقبول.","s":2,"a1":125,"a2":128},{"t":"ثناء الله عليه بصدق الوعد وأمر الأهل بالصلاة","d":"مدحه الله بصدق الوعد وأمر أهله بالصلاة والزكاة وكان عند ربه مرضياً.","s":19,"a1":54,"a2":55}]},{"id":"ishaq","order":9,"group":"early","ululAzm":false,"name":"إسحاق عليه السلام","title":"الغلام العليم ونبي الشام","region":"فلسطين وبلاد الشام","mentions":17,"miracles":"بشّرت به الملائكة أبويه إبراهيم وسارة في سن الكبر والشيخوخة.","lessons":["كرم الله وعطاؤه لا يتوقف عند الأسباب البشرية المعتادة.","بركة الذرية الصالحة التي تحمل مشعل النبوة والهداية."],"stages":[{"t":"بشارة الملائكة لإبراهيم وسارة بإسحاق","d":"تعجبت سارة من البشارة على كبر سنّها فأخبرتها الملائكة أن ذلك أمر الله ورحمته.","s":11,"a1":69,"a2":73},{"t":"البشارة به نبياً من الصالحين والبركة عليه","d":"بارك الله على إبراهيم وإسحاق وجعل النبوة والكتاب في ذريته.","s":37,"a1":112,"a2":113}]},{"id":"yaqub","order":10,"group":"israel","ululAzm":false,"name":"يعقوب عليه السلام","title":"إسرائيل — أبو الأسباط وإمام الصبر الجميل","region":"فلسطين (الشام) ثم مصر","mentions":16,"miracles":"بصيرة النبوة في تأويل رؤيا يوسف وارتداد بصره بإلقاء قميص يوسف على وجهه.","lessons":["الصبر الجميل وبث الشكوى والحزن إلى الله وحده.","عدم اليأس من روح الله مهما طال أمد الفراق والابتلاء.","تعاهد الأولاد بالتوحيد والوصية بالإسلام حتى آخر لحظة."],"stages":[{"t":"وصيته لبنيه بالتوحيد عند الموت","d":"سأل أبناءه ما تعبدون من بعدي فأشهدهم على الإسلام لله الواحد قبل وفاته.","s":2,"a1":132,"a2":133},{"t":"الصبر الجميل وبث الشكوى إلى الله","d":"تحمّل فراق يوسف وبنيامين وقال إنما أشكو بثي وحزني إلى الله ونهى عن اليأس.","s":12,"a1":83,"a2":87},{"t":"البشارة بالقميص وارتداد بصره","d":"أُلقي قميص يوسف على وجهه فارتد بصيراً واجتمع شمل الأسرة بسجدة شكر.","s":12,"a1":93,"a2":100}]},{"id":"yusuf","order":11,"group":"israel","ululAzm":false,"name":"يوسف عليه السلام","title":"الصديق — أحسن القصص","region":"فلسطين ثم مصر","mentions":27,"miracles":"تأويل الرؤى والأحاديث بإذن الله، وارتداد بصر يعقوب بقميصه.","lessons":["العفة عند الخلوة ومقاومة الفتنة مفتاح للتمكين.","عدم اليأس من رَوح الله وحسن الظن بتدبيره اللطيف.","العفو عند المقدرة شيمة الأنبياء والنفوس الكبيرة."],"stages":[{"t":"الرؤيا وكيد الإخوة وإلقاؤه في الجب","d":"رأى يوسف أحد عشر كوكباً والشمس والقمر له ساجدين فحسده إخوته وألقوه في البئر.","s":12,"a1":4,"a2":15},{"t":"العفة في قصر العزيز وتفضيل السجن","d":"استعصم بالله أمام الفتنة وقال ربّ السجن أحب إليّ مما يدعونني إليه.","s":12,"a1":23,"a2":34},{"t":"الدعوة في السجن وتأويل رؤيا الملك","d":"دعا صاحبي السجن للتوحيد ثم فسّر رؤيا الملك ووضع خطة إنقاذ مصر.","s":12,"a1":43,"a2":49},{"t":"إعلان البراءة والتمكين في خزائن الأرض","d":"ظهرت براءته كاملة فمكّنه الله على خزائن مصر بعلمه وأمانته.","s":12,"a1":51,"a2":57},{"t":"اللقاء والعفو الكريم وتحقق الرؤيا","d":"عفا عن إخوته وقال لا تثريب عليكم اليوم وجمع الله شمل الأسرة بمصر.","s":12,"a1":89,"a2":101}]},{"id":"ayyub","order":12,"group":"early","ululAzm":false,"name":"أيوب عليه السلام","title":"إمام الصابرين والأوابين","region":"الشام (حوران)","mentions":4,"miracles":"نبع العين الباردة بضربة رجله فشفاه الله وردّ له أهله ومثلهم معهم.","lessons":["الأدب الرفيع في الشكوى إلى الله وحده عند البلاء.","الصبر الجميل يعقبه فرج وعوض مضاعف من الرحيم."],"stages":[{"t":"النداء الخاشع وكشف الضر","d":"نادى أيوب ربه بألطف دعاء فاستجاب الله له وكشف ما به من ضر.","s":21,"a1":83,"a2":84},{"t":"العين الباردة وتخفيف اليمين والثناء عليه","d":"أمره الله بضرب الأرض برجله فكان الشفاء وأثنى عليه بنعم العبد الأواب.","s":38,"a1":41,"a2":44}]},{"id":"dhulkifl","order":13,"group":"early","ululAzm":false,"name":"ذو الكفل عليه السلام","title":"النبي الصابر الوفيّ","region":"بلاد الشام","mentions":2,"miracles":"تزكية الله له بالصبر والوفاء بالعهد واصطفائه من الأخيار الصالحين.","lessons":["الوفاء بما تكفل به العبد من طاعة وصيام وقيام وعدل بين الناس.","ضبط النفس وكظم الغيظ طريق لمرافقة الأخيار الصالحين."],"stages":[{"t":"شهادة الله له بالصبر والرحمة","d":"ذكره الله مع إسماعيل وإدريس من الصابرين الذين أدخلهم الله في رحمته.","s":21,"a1":85,"a2":86},{"t":"اصطفاؤه من الأخيار","d":"قرنه الله بإسماعيل واليسع ووسمهم جميعاً بأنهم من الأخيار.","s":38,"a1":48,"a2":48}]},{"id":"shuaib","order":14,"group":"arab","ululAzm":false,"name":"شعيب عليه السلام","title":"خطيب الأنبياء","region":"مدين والأيكة (شمال غرب الحجاز)","mentions":11,"miracles":"إهلاك المكذبين بعذاب يوم الظلة والرجفة ونجاة شعيب والمؤمنين.","lessons":["التوحيد يرتبط مباشرة بأمانة البيع والشراء ومنع الغش.","شعار المصلح الحق: إن أريد إلا الإصلاح ما استطعت."],"stages":[{"t":"الإصلاح الاقتصادي والعدل في الميزان","d":"دعا شعيب قومه لعبادة الله وإيفاء الكيل والميزان وترك التطفيف.","s":11,"a1":84,"a2":88},{"t":"الثبات أمام التهديد وعذاب الظلة","d":"هدده الملأ بالإخراج فتوكل على الله وأخذ المكذبين عذاب يوم الظلة.","s":26,"a1":176,"a2":190}]},{"id":"musa","order":15,"group":"israel","ululAzm":true,"name":"موسى عليه السلام","title":"كليم الله — أوسع قصة في القرآن","region":"مصر ومدين وسيناء","mentions":136,"miracles":"العصا تتحول حية وتفلق البحر وتفجر اثنتي عشرة عيناً، واليد البيضاء والآيات التسع.","lessons":["معية الله الخاصة تحفظ الصادق منذ طفولته حتى أشد المآزق.","القول اللين في الدعوة حتى مع أعتى الطغاة.","الاستعانة بالصبر والصلاة والتوكل مفتاح الفرج والوراثة."],"stages":[{"t":"الرضاعة في اليم ورعاية الله في بيت فرعون","d":"أوحى الله لأم موسى بإلقائه في اليم فحفظه وردّه إليها كي تقر عينها.","s":28,"a1":7,"a2":13},{"t":"الخروج إلى مدين والسقي والزواج","d":"سقى للمرأتين وتوجه لربه بدعاء الفقير فآواه الله وزوّجه بمدين.","s":28,"a1":22,"a2":28},{"t":"التكليم عند الطور وإيتاء العصا واليد","d":"ناداه الله في الوادي المقدس طوى وأعطاه المعجزات وأمره بالقول اللين لفرعون.","s":20,"a1":9,"a2":24},{"t":"يوم الزينة وإيمان السحرة وثباتهم","d":"أبطلت العصا سحرهم فخر السحرة سجداً لرب هارون وموسى ولم يبالوا بفرعون.","s":20,"a1":65,"a2":73},{"t":"انفلاق البحر وغرق آل فرعون","d":"عندما حوصروا قال كلا إن معي ربي سيهدين فانفلق البحر ونجوا وغرق الطاغية.","s":26,"a1":60,"a2":68},{"t":"الميقات الأربعين وتلقي التوراة والألواح","d":"واعد الله موسى أربعين ليلة وتجلّى للجبل وآتاه الألواح هدى ورحمة.","s":7,"a1":142,"a2":145}]},{"id":"harun","order":16,"group":"israel","ululAzm":false,"name":"هارون عليه السلام","title":"وزير موسى وفصيح اللسان","region":"مصر وسيناء","mentions":20,"miracles":"استجابة الله لدعاء أخيه موسى بجعله نبياً ووزيراً ومشاركاً في مواجهة فرعون.","lessons":["الأخوّة الإيمانية الصادقة والعمل الجماعي في حمل أعباء الدعوة.","الحكمة والرفق وحفظ وحدة الصف عند الفتن كما فعل في فتنة العجل."],"stages":[{"t":"دعاء موسى بإشراكه نبياً ووزيراً","d":"سأل موسى ربه أن يشد أزره بأخيه هارون لفصاحة لسانه فأجابه الله.","s":20,"a1":29,"a2":36},{"t":"حكمته ورفقه في فتنة العجل","d":"نصح هارون بني إسرائيل بحكمة وحرص على عدم تفريقهم حتى رجع موسى.","s":20,"a1":90,"a2":94},{"t":"ثناء الله عليهما بالكتاب المستبين","d":"سلّم الله على موسى وهارون وأثنى على إحسانهما في تبليغ الرسالة.","s":37,"a1":114,"a2":122}]},{"id":"dawud","order":17,"group":"israel","ululAzm":false,"name":"داود عليه السلام","title":"النبي الملك الأواب","region":"فلسطين (بيت المقدس)","mentions":16,"miracles":"تسبيح الجبال والطير معه، وإلانة الحديد بيده، وهزيمة جالوت، وإيتاء الزبور.","lessons":["شكر نعمة الملك والقوة بالتسبيح والعدل بين الناس.","التثبت في القضاء وسماع الطرفين قبل الحكم."],"stages":[{"t":"قتل جالوت وإيتاؤه الملك والحكمة","d":"نصر الله الفئة القليلة الصابرة وقتل داود جالوت فآتاه الله الملك والحكمة.","s":2,"a1":249,"a2":251},{"t":"تسبيح الجبال والطير وإلانة الحديد","d":"سخّر الله الجبال والطير تسبح معه وألان له الحديد لصنع الدروع.","s":34,"a1":10,"a2":11},{"t":"درس العدل في خصومة النعاج والتوبة","d":"ابتُلي داود بقصة الخصمين فاستغفر وخر راكعاً وأناب وأُمر بالحكم بالحق.","s":38,"a1":21,"a2":26}]},{"id":"sulaiman","order":18,"group":"israel","ululAzm":false,"name":"سليمان عليه السلام","title":"النبي الملك المسخّر له الكون","region":"فلسطين وبيت المقدس","mentions":17,"miracles":"فهم منطق الطير والنمل، وتسخير الريح والجن والشياطين، وإسالة عين القطر.","lessons":["التمكين والغنى يزيد المؤمن تواضعاً وشكراً لا غروراً.","توظيف القوة والعلم للدعوة للتوحيد وإعزاز الحق."],"stages":[{"t":"وراثة داود ومنطق الطير وقصة النملة","d":"فهم قول النملة فتبسم ضاحكاً ودعا الله أن يوزعه شكر نعمته.","s":27,"a1":15,"a2":19},{"t":"نبأ الهدهد ومملكة سبأ وإسلام الملكة","d":"جاءه الهدهد بخبر سبأ فدعاها للتوحيد وأحضر عرشها فأسلمت مع سليمان لله.","s":27,"a1":22,"a2":44},{"t":"تسخير الريح والجن ووفاته عبرةً للجن","d":"توفي متكئاً على منسأته حتى أكلتها دابة الأرض فبان للجن أنهم لا يعلمون الغيب.","s":34,"a1":12,"a2":14}]},{"id":"ilyas","order":19,"group":"israel","ululAzm":false,"name":"إلياس عليه السلام","title":"الداعي للتوحيد في بعلبك","region":"بعلبك (الشام ولبنان)","mentions":2,"miracles":"ثباته القوي في مواجهة عبادة الصنم بعل وتكريم الله له بالسلام والذكر الحسن في الآخرين.","lessons":["المفاصلة الواضحة مع الشرك والباطل بحجة التوحيد: أتدعون بعلاً وتذرون أحسن الخالقين.","العاقبة والثناء الدائم للمحسنين المخلصين."],"stages":[{"t":"دعوة قومه لترك عبادة بعل وتقوى الله","d":"واجه إلياس قومه بسؤال فطري يهز العقول: أتدعون بعلاً وتذرون أحسن الخالقين.","s":37,"a1":123,"a2":132},{"t":"ذكره في موكب الأنبياء الصالحين","d":"قرنه الله بزكريا ويحيى وعيسى ووسمهم جميعاً بالصلاح والهداية.","s":6,"a1":85,"a2":85}]},{"id":"alyasa","order":20,"group":"israel","ululAzm":false,"name":"اليسع عليه السلام","title":"النبي المصطفى من الأخيار","region":"بلاد الشام وبنو إسرائيل","mentions":2,"miracles":"فضّله الله على العالمين في زمانه وواصل مسيرة الدعوة والتوحيد بعد إلياس عليه السلام.","lessons":["تواصل رسالة الإصلاح والدعوة جيلًا بعد جيل دون انقطاع.","الثبات على الحق يورث الفضل والتفضيل عند الله."],"stages":[{"t":"تفضيله على العالمين في زمانه","d":"ذكره الله مع إسماعيل ويونس ولوط وبيّن تفضيلهم على العالمين.","s":6,"a1":86,"a2":87},{"t":"شهادة الله له بأنه من الأخيار","d":"أمر الله نبيه ﷺ بذكر إسماعيل واليسع وذي الكفل وكلٌّ من الأخيار.","s":38,"a1":48,"a2":48}]},{"id":"yunus","order":21,"group":"early","ululAzm":false,"name":"يونس عليه السلام","title":"ذو النون","region":"نينوى (الموصل بالعراق)","mentions":4,"miracles":"النجاة حياً من بطن الحوت في ظلمات البحر وإيمان أكثر من مائة ألف من قومه.","lessons":["دعوة ذي النون بالتوحيد والتسبيح والاعتراف أعظم مفتاح لتفريج الكرب.","التوبة الصادقة ترفع البلاء ولو اقترب وقوعه."],"stages":[{"t":"التقام الحوت ودعاؤه في الظلمات","d":"خرج مغاضباً فالتقمه الحوت فنادى في الظلمات لا إله إلا أنت سبحانك إني كنت من الظالمين.","s":21,"a1":87,"a2":88},{"t":"النجاة وإيمان مائة ألف من قومه","d":"نجّاه الله وأنبت عليه شجرة يقطين وأرسله لقومه فآمنوا جميعاً.","s":37,"a1":139,"a2":148},{"t":"إيمان قوم يونس ورفع العذاب عنهم","d":"القوم الوحيدون الذين آمنوا لما رأوا بوادر العذاب فكشف الله عنهم عذاب الخزي.","s":10,"a1":98,"a2":98}]},{"id":"zakariyya","order":22,"group":"israel","ululAzm":false,"name":"زكريا عليه السلام","title":"كافل مريم وصاحب النداء الخفي","region":"بيت المقدس (فلسطين)","mentions":7,"miracles":"بشارة الله له بولد رغم بلوغه الشيخوخة وعقم امرأته، وآية صمته ثلاث ليالٍ سويّاً.","lessons":["الدعاء الخفي الخاشع واليقين بحسن الإجابة: ولم أكن بدعائك رب شقياً.","كفالة الصالحين ورعاية المحاريب تفتح أبواب البركات السماوية."],"stages":[{"t":"كفالة مريم ورؤية رزق الله في المحراب","d":"كلما دخل عليها المحراب وجد عندها رزقاً، فهنالك دعا زكريا ربه بذرية طيبة.","s":3,"a1":37,"a2":41},{"t":"النداء الخفي والبشارة بيحيى","d":"ناجى ربه في خلوة المحراب فبشّرته الملائكة بيحيى لم يجعل له من قبل سمياً.","s":19,"a1":2,"a2":11}]},{"id":"yahya","order":23,"group":"israel","ululAzm":false,"name":"يحيى عليه السلام","title":"السيد الحصور والمبشَّر بالحكم صبياً","region":"فلسطين وبيت المقدس","mentions":5,"miracles":"وُلد معجزةً لأبوين كبيرين، وآتاه الله الحكم والفهم للكتاب منذ صباه، وسمّاه الله بنفسه.","lessons":["أخذ الكتاب بقوة وعزيمة منذ الصغر بلا تراخٍ.","الجمع بين الهيبة في الحق والرحمة والحنان والبر بالوالدين."],"stages":[{"t":"إيتاؤه الحكم صبياً وصفاته الزكية","d":"أمره الله بأخذ الكتاب بقوة وآتاه حناناً وزكاة وتقوى وبراً بوالديه.","s":19,"a1":12,"a2":15},{"t":"تصديقه بكلمة من الله وسيادته","d":"بشّرت به الملائكة مصدقاً بكلمة من الله وسيداً وحصوراً ونبياً من الصالحين.","s":3,"a1":39,"a2":39}]},{"id":"isa","order":24,"group":"israel","ululAzm":true,"name":"عيسى ابن مريم عليه السلام","title":"المسيح كلمة الله وروحه","region":"فلسطين (بيت لحم والناصرة والقدس)","mentions":25,"miracles":"ولادته من غير أب، كلامه في المهد، إبراء الأكمه والأبرص، إحياء الموتى بإذن الله، ونزول المائدة.","lessons":["التجرد للتوحيد الخالص وتنزيه الله عن الشريك والولد.","البذل والبر بالوالدة والمحافظة على الصلاة والزكاة ما دام حياً."],"stages":[{"t":"البشارة لمريم وولادة عيسى","d":"أرسل الله لمريم روحَه فبشّرها بكلمة من الله وحملت به بأمر كن فيكون.","s":19,"a1":16,"a2":26},{"t":"نطقه في المهد دفاعاً عن أمه","d":"أشارت إليه فتكلم رضيعاً معلناً عبوديته لله ونبوته وبره بوالدته.","s":19,"a1":27,"a2":34},{"t":"المعجزات ونصرة الحواريين ورفعه","d":"أيده الله بالبينات ونصره الحواريون ورفعه الله إليه وطهّره من مكر المكذبين.","s":3,"a1":49,"a2":55},{"t":"براءته يوم القيامة من الشرك","d":"يشهد يوم القيامة أنه ما قال لهم إلا اعبدوا الله ربي وربكم.","s":5,"a1":116,"a2":119}]},{"id":"muhammad","order":25,"group":"arab","ululAzm":true,"name":"محمد ﷺ خاتم الأنبياء","title":"رحمة للعالمين وسيد المرسلين","region":"مكة المكرمة والمدينة المنورة","mentions":4,"miracles":"القرآن الكريم المعجزة الخالدة، الإسراء والمعراج، انشقاق القمر، ونصر بدر والأحزاب والفتح المبين.","lessons":["الرحمة واللين وجمال الخلق أساس الدعوة الناجحة.","الثقة بنصر الله والصبر على الأذى في طريق الحق.","القرآن هو النور الدائم والأسوة النبوية هي المنهج العملي."],"stages":[{"t":"مطلع الوحي في غار حراء","d":"نزل جبريل بأول خمس آيات من القرآن تأمر بالقراءة والعلم باسم الرب الخالق.","s":96,"a1":1,"a2":5},{"t":"التثبيت الإلهي وجبر الخاطر بمكة","d":"طمأن الله نبيه برعايته الدائمة وشرح صدره ورفع ذكره في العالمين.","s":93,"a1":1,"a2":11},{"t":"معجزة الإسراء والهجرة","d":"أسرى الله به للمسجد الأقصى ثم حفظه في الهجرة بالغار «لا تحزن إن الله معنا».","s":17,"a1":1,"a2":1},{"t":"الفتح المبين وبيعة الرضوان","d":"بشّره الله بالفتح المبين وبيعة الرضوان ودخول الناس في دين الله أفواجاً.","s":48,"a1":1,"a2":5},{"t":"إكمال الدين وختام الرسالة","d":"أكمل الله الدين وأتم النعمة وجعل رسالته رحمة للعالمين.","s":110,"a1":1,"a2":3}]}];

  const EVERYAYAH_RECITERS = [
    { id: "yasser", name: "الشيخ ياسر الدوسري", folder: "Yasser_Ad-Dussary_128kbps" },
    { id: "minsh", name: "الشيخ محمد صديق المنشاوي", folder: "Minshawy_Murattal_128kbps" },
    { id: "afs", name: "الشيخ مشاري العفاسي", folder: "Alafasy_128kbps" },
    { id: "husr", name: "الشيخ محمود خليل الحصري", folder: "Husary_128kbps" },
    { id: "basit", name: "الشيخ عبد الباسط عبد الصمد", folder: "Abdul_Basit_Murattal_192kbps" },
    { id: "maher", name: "الشيخ ماهر المعيقلي", folder: "MaherAlMuaiqly128kbps" },
    { id: "qtm", name: "الشيخ ناصر القطامي", folder: "Nasser_Alqatami_128kbps" },
    { id: "s_gmd", name: "الشيخ سعد الغامدي", folder: "Ghamadi_40kbps" },
    { id: "sds", name: "الشيخ عبد الرحمن السديس", folder: "Abdurrahmaan_As-Sudais_192kbps" },
    { id: "frs_a", name: "الشيخ فارس عباد", folder: "Fares_Abbad_64kbps" },
    { id: "ayyub", name: "الشيخ محمد أيوب", folder: "Muhammad_Ayyoub_128kbps" },
    { id: "shatri", name: "الشيخ أبو بكر الشاطري", folder: "Abu_Bakr_Ash-Shaatree_128kbps" }
  ];

  const SURAH_NAMES = [
    "","الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه",
    "الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر",
    "فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة",
    "الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس",
    "التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات",
    "القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"
  ];

  const SVG = {
    scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M10 8h5M10 12h5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>'
  };

  let activeFilter = "all"; // "all" | "ululAzm" | "early" | "israel" | "arab"
  let searchQuery = "";
  let selectedProphetId = null;
  let storyReciterId = getPreferredEveryAyahId();

  const surahTextCache = new Map();
  const storyAudio = new Audio();
  storyAudio.preload = "auto";
  let storyQueue = []; // [{ prophetId, stageIdx, stageTitle, s, a }]
  let storyCursor = -1;
  let storyPlaying = false;
  let storySpeed = 1;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function getPreferredEveryAyahId() {
    const saved = localStorage.getItem("tilawat_prophets_reciter") || localStorage.getItem("selected_reciter") || "yasser";
    const hit = EVERYAYAH_RECITERS.find((r) => r.id === saved);
    return hit ? hit.id : "yasser";
  }
  function getReciterObj(id) {
    return EVERYAYAH_RECITERS.find((r) => r.id === id) || EVERYAYAH_RECITERS[0];
  }
  function buildAyahAudioUrl(reciterId, sNum, aNum) {
    const r = getReciterObj(reciterId);
    return "https://everyayah.com/data/" + r.folder + "/" + String(sNum).padStart(3, "0") + String(aNum).padStart(3, "0") + ".mp3";
  }

  async function fetchSurahVerses(surahNum) {
    if (surahTextCache.has(surahNum)) return surahTextCache.get(surahNum);
    try {
      const res = await fetch("https://api.alquran.cloud/v1/surah/" + surahNum + "/quran-uthmani");
      if (!res.ok) return null;
      const json = await res.json();
      const map = new Map();
      (json?.data?.ayahs || []).forEach((a) => {
        let txt = String(a.text || "").trim();
        if (surahNum !== 1 && surahNum !== 9 && a.numberInSurah === 1) {
          txt = txt.replace(/^ب[\u064B-\u065F\u0670]*س[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s+[اٱ]?ل[\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ه[\u064B-\u065F\u0670]*\s+[اٱ]?ل[\u064B-\u065F\u0670]*ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*ن[\u064B-\u065F\u0670]*\s+[اٱ]?ل[\u064B-\u065F\u0670]*ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*ي[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s*/u, "").trim();
        }
        map.set(a.numberInSurah, txt);
      });
      surahTextCache.set(surahNum, map);
      return map;
    } catch {
      return null;
    }
  }

  async function hydrateProphetVersesInDom(prophet) {
    if (!prophet) return;
    const uniqueSurahs = Array.from(new Set(prophet.stages.map((st) => st.s)));
    await Promise.all(uniqueSurahs.map((s) => fetchSurahVerses(s)));

    prophet.stages.forEach((st, stIdx) => {
      const box = document.getElementById("peStageVerses_" + stIdx);
      if (!box) return;
      const map = surahTextCache.get(st.s);
      if (!map) {
        box.innerHTML = '<div style="font-size:0.78rem;color:var(--muted);">تعذر جلب الآيات — تأكد من الاتصال بالإنترنت.</div>';
        return;
      }
      const parts = [];
      for (let a = st.a1; a <= st.a2; a++) {
        const txt = map.get(a);
        if (!txt) continue;
        parts.push('<span class="pe-ayah-span" data-pe-vk="' + st.s + ":" + a + '">' + esc(txt) + ' <span class="pe-ayah-num">﴿' + a.toLocaleString("ar-EG") + '﴾</span> </span>');
      }
      box.innerHTML = parts.join("");
      syncActiveVerseHighlight();
    });
  }

  // ================= مشغّل القصة المتصلة (آية بآية عبر السور المختلفة بدون انقطاع!) =================
  function buildProphetAudioQueue(prophet) {
    const q = [];
    prophet.stages.forEach((st, stIdx) => {
      for (let a = st.a1; a <= st.a2; a++) {
        q.push({ prophetId: prophet.id, prophetName: prophet.name, stageIdx: stIdx, stageTitle: st.t, s: st.s, a });
      }
    });
    return q;
  }

  function stopStoryAudio() {
    storyPlaying = false;
    try { storyAudio.pause(); storyAudio.removeAttribute("src"); } catch {}
    storyCursor = -1;
    storyQueue = [];
    document.getElementById("peStoryDock")?.classList.add("hidden");
    syncActiveVerseHighlight();
  }

  function syncActiveVerseHighlight() {
    document.querySelectorAll(".pe-ayah-span.is-playing").forEach((el) => el.classList.remove("is-playing"));
    document.querySelectorAll(".pe-stage-card.is-playing").forEach((el) => el.classList.remove("is-playing"));
    const cur = storyQueue[storyCursor];
    if (!cur || !storyPlaying) return;

    const stCard = document.getElementById("peStageCard_" + cur.stageIdx);
    if (stCard) stCard.classList.add("is-playing");
    const ayEl = document.querySelector('.pe-ayah-span[data-pe-vk="' + cur.s + ":" + cur.a + '"]');
    if (ayEl) {
      ayEl.classList.add("is-playing");
      try { ayEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch {}
    }
  }

  function updateStoryDockUI() {
    const dock = document.getElementById("peStoryDock");
    if (!dock) return;
    const cur = storyQueue[storyCursor];
    if (!cur) { dock.classList.add("hidden"); return; }

    dock.classList.remove("hidden");
    const rec = getReciterObj(storyReciterId);
    const pct = Math.round(((storyCursor + 1) / Math.max(1, storyQueue.length)) * 100);
    document.getElementById("peDockTitle").textContent = cur.prophetName + " • " + cur.stageTitle;
    document.getElementById("peDockSub").textContent =
      "سورة " + (SURAH_NAMES[cur.s] || cur.s) + " (آية " + cur.a + ") • " + rec.name + " • " + (storyCursor + 1) + "/" + storyQueue.length;
    const fill = document.getElementById("peDockFill");
    if (fill) fill.style.width = pct + "%";
    const playBtn = document.getElementById("peDockPlayBtn");
    if (playBtn) playBtn.innerHTML = storyAudio.paused ? SVG.play : SVG.pause;
  }

  function playStoryAtIndex(idx) {
    if (idx < 0 || idx >= storyQueue.length) {
      stopStoryAudio();
      notify("تمت تلاوة قصة النبي كاملة بحمد الله ✓");
      return;
    }
    // إيقاف المشغل الرئيسي للموقع حتى لا يتداخل صوتان
    const mainAudio = document.getElementById("audioElement");
    if (mainAudio && !mainAudio.paused) { try { mainAudio.pause(); } catch {} }

    storyCursor = idx;
    storyPlaying = true;
    const item = storyQueue[idx];
    storyAudio.src = buildAyahAudioUrl(storyReciterId, item.s, item.a);
    storyAudio.playbackRate = storySpeed;
    storyAudio.play().catch(() => {});
    updateStoryDockUI();
    syncActiveVerseHighlight();
  }

  function startProphetStoryAudio(prophet, startStageIdx = 0) {
    if (!prophet) return;
    storyQueue = buildProphetAudioQueue(prophet);
    if (!storyQueue.length) return;
    let startIdx = storyQueue.findIndex((x) => x.stageIdx === startStageIdx);
    if (startIdx < 0) startIdx = 0;
    notify("🎧 بدء الاستماع لقصة " + prophet.name + " بصوت " + getReciterObj(storyReciterId).name);
    playStoryAtIndex(startIdx);
  }

  storyAudio.addEventListener("ended", () => {
    if (storyPlaying && storyCursor + 1 < storyQueue.length) {
      playStoryAtIndex(storyCursor + 1);
    } else if (storyPlaying) {
      stopStoryAudio();
      notify("✨ اكتملت القصة القرآنية المتصلة بحمد الله!");
    }
  });
  storyAudio.addEventListener("play", updateStoryDockUI);
  storyAudio.addEventListener("pause", updateStoryDockUI);

  function injectStyles() {
    if (document.getElementById("tilawatProphetsCss")) return;
    const css = [
      ".pe-shell { display: flex; flex-direction: column; gap: 15px; direction: rtl; padding-bottom: 40px; }",
      ".pe-hero {",
      "  padding: 20px 18px; border-radius: 22px;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.18), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 42%, var(--border));",
      "  display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".pe-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.45rem, 3.6vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".pe-hero p { margin: 0; font-size: 0.85rem; color: var(--muted); line-height: 1.7; }",
      ".pe-filters { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }",
      ".pe-timeline-list { position: relative; display: flex; flex-direction: column; gap: 12px; padding-right: 26px; }",
      ".pe-timeline-list::before {",
      "  content: ''; position: absolute; right: 10px; top: 14px; bottom: 14px; width: 2.5px;",
      "  background: linear-gradient(180deg, var(--gold, #d4af64), rgba(16,185,129,0.5), var(--gold, #d4af64)); border-radius: 99px;",
      "}",
      ".pe-node {",
      "  position: relative; padding: 15px 16px; border-radius: 18px; cursor: pointer;",
      "  background: linear-gradient(158deg, color-mix(in srgb, var(--surface) 92%, rgba(224,190,116,0.09)), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 30%, var(--border));",
      "  display: flex; flex-direction: column; gap: 8px; transition: transform 0.14s ease, border-color 0.16s ease;",
      "}",
      ".pe-node:hover { border-color: var(--gold, #d4af64); transform: translateX(-2px); }",
      ".pe-node-dot {",
      "  position: absolute; right: -26px; top: 20px; width: 22px; height: 22px; border-radius: 50%;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  font-size: 0.72rem; font-weight: 900; display: grid; place-items: center; box-shadow: 0 0 0 4px var(--bg);",
      "}",
      ".pe-node-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".pe-node-name { margin: 0; font-family: 'Amiri', serif; font-size: 1.25rem; color: var(--gold, #e0be74); }",
      ".pe-node-title { font-size: 0.8rem; color: var(--muted); }",
      ".pe-pills { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".pe-pill { font-size: 0.72rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); color: var(--text); }",
      ".pe-pill.gold { background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); border-color: rgba(224,190,116,0.36); }",
      ".pe-pill.green { background: rgba(16,185,129,0.16); color: #34d399; border-color: rgba(16,185,129,0.36); }",
      "[data-theme='light'] .pe-pill.green { color: #047857; }",
      "",
      "/* === صفحة تفاصيل النبي والمسار الزمني للأحداث === */",
      ".pe-detail-hero {",
      "  padding: 18px; border-radius: 20px;",
      "  background: linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 46%, var(--border));",
      "  display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".pe-btn {",
      "  min-height: 38px; padding: 8px 14px; border-radius: 12px; font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text);",
      "}",
      ".pe-btn svg { width: 15px; height: 15px; }",
      ".pe-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".pe-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".pe-info-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }",
      "@media (max-width: 620px) { .pe-info-grid { grid-template-columns: 1fr; } }",
      ".pe-info-box { padding: 12px 13px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); }",
      ".pe-info-box strong { display: block; font-size: 0.82rem; color: var(--gold, #e0be74); margin-bottom: 5px; }",
      ".pe-info-box p, .pe-info-box li { font-size: 0.83rem; line-height: 1.72; color: var(--text); margin: 0; }",
      ".pe-info-box ul { margin: 0; padding-right: 18px; display: flex; flex-direction: column; gap: 4px; }",
      "",
      ".pe-stage-card {",
      "  position: relative; padding: 15px; border-radius: 18px;",
      "  background: var(--surface); border: 1px solid var(--border); border-right: 4px solid var(--gold, #d4af64);",
      "  display: flex; flex-direction: column; gap: 10px; transition: border-color 0.2s ease, box-shadow 0.2s ease;",
      "}",
      ".pe-stage-card.is-playing { border-color: #10b981; border-right-color: #10b981; box-shadow: 0 0 0 2px rgba(16,185,129,0.28); }",
      ".pe-stage-verses {",
      "  padding: 13px 14px; border-radius: 14px; font-family: 'Amiri Quran', 'Amiri', serif;",
      "  font-size: 1.24rem; line-height: 2.2; color: var(--text);",
      "  background: color-mix(in srgb, var(--bg) 62%, var(--surface)); border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 24%, var(--border));",
      "}",
      ".pe-ayah-num { color: var(--gold, #e0be74); font-size: 0.92em; }",
      ".pe-ayah-span { padding: 1px 3px; border-radius: 6px; transition: background 0.2s ease; }",
      ".pe-ayah-span.is-playing { background: rgba(16,185,129,0.28); color: #6ee7b7; }",
      "[data-theme='light'] .pe-ayah-span.is-playing { color: #065f46; }",
      "",
      "/* === شريط تشغيل القصة المتصلة العائم === */",
      ".pe-story-dock {",
      "  position: fixed; bottom: calc(74px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); z-index: 155;",
      "  width: min(540px, calc(100% - 20px)); padding: 10px 13px; border-radius: 18px; direction: rtl;",
      "  background: rgba(6, 22, 17, 0.96); color: #f7f3e8; border: 1.5px solid rgba(224,190,116,0.55);",
      "  box-shadow: 0 18px 46px rgba(0,0,0,0.58); backdrop-filter: blur(14px);",
      "  display: flex; flex-direction: column; gap: 7px;",
      "}",
      ".pe-story-dock.hidden { display: none !important; }",
      ".pe-dock-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".pe-dock-btns { display: flex; align-items: center; gap: 6px; }",
      ".pe-dock-btn { width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(224,190,116,0.4); background: rgba(255,255,255,0.07); color: #f7f3e8; display: grid; place-items: center; cursor: pointer; }",
      ".pe-dock-btn.main { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".pe-dock-btn svg { width: 15px; height: 15px; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatProphetsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function ensureStoryDock() {
    if (document.getElementById("peStoryDock")) return;
    document.body.insertAdjacentHTML("beforeend", [
      '<div class="pe-story-dock hidden" id="peStoryDock">',
      '  <div class="pe-dock-row">',
      '    <div style="flex:1;min-width:0;">',
      '      <div id="peDockTitle" style="font-size:0.84rem;font-weight:800;color:#f3d58e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">—</div>',
      '      <div id="peDockSub" style="font-size:0.72rem;color:#a7c6ba;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">—</div>',
      '    </div>',
      '    <div class="pe-dock-btns">',
      '      <button type="button" class="pe-dock-btn" id="peDockPrevBtn" title="الآية السابقة">' + SVG.prev + '</button>',
      '      <button type="button" class="pe-dock-btn main" id="peDockPlayBtn" title="تشغيل/إيقاف">' + SVG.pause + '</button>',
      '      <button type="button" class="pe-dock-btn" id="peDockNextBtn" title="الآية التالية">' + SVG.next + '</button>',
      '      <button type="button" class="pe-dock-btn" id="peDockSpeedBtn" style="font-size:10.5px;font-weight:900;">1x</button>',
      '      <button type="button" class="pe-dock-btn" id="peDockStopBtn" title="إغلاق" style="color:#fca5a5;">' + SVG.stop + '</button>',
      '    </div>',
      '  </div>',
      '  <div style="height:4px;border-radius:99px;background:rgba(255,255,255,0.14);overflow:hidden;"><div id="peDockFill" style="height:100%;width:0%;background:linear-gradient(90deg,#10b981,#eccd82);transition:width 0.3s ease;"></div></div>',
      '</div>'
    ].join("\n"));

    document.getElementById("peDockPlayBtn").onclick = () => {
      if (storyAudio.paused) storyAudio.play().catch(() => {});
      else storyAudio.pause();
    };
    document.getElementById("peDockPrevBtn").onclick = () => {
      if (storyCursor > 0) playStoryAtIndex(storyCursor - 1);
    };
    document.getElementById("peDockNextBtn").onclick = () => {
      if (storyCursor + 1 < storyQueue.length) playStoryAtIndex(storyCursor + 1);
    };
    document.getElementById("peDockSpeedBtn").onclick = () => {
      const speeds = [0.85, 1, 1.15, 1.3];
      storySpeed = speeds[(speeds.indexOf(storySpeed) + 1) % speeds.length];
      storyAudio.playbackRate = storySpeed;
      document.getElementById("peDockSpeedBtn").textContent = storySpeed + "x";
    };
    document.getElementById("peDockStopBtn").onclick = stopStoryAudio;
  }

  function renderProphetsView() {
    const root = document.getElementById("prophetsEncyclopediaRoot");
    if (!root) return;

    if (selectedProphetId) {
      const prophet = PROPHETS.find((p) => p.id === selectedProphetId);
      if (!prophet) { selectedProphetId = null; renderProphetsView(); return; }

      const totalAyat = prophet.stages.reduce((acc, st) => acc + (st.a2 - st.a1 + 1), 0);
      const uniqueSurahs = Array.from(new Set(prophet.stages.map((st) => SURAH_NAMES[st.s] || st.s)));
      const recOpts = EVERYAYAH_RECITERS.map((r) =>
        '<option value="' + r.id + '" ' + (r.id === storyReciterId ? "selected" : "") + '>' + esc(r.name) + '</option>'
      ).join("");

      root.innerHTML = [
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
        '  <button type="button" class="pe-btn" id="peBackToListBtn">' + SVG.back + '<span>العودة للخط الزمني للأنبياء (25 نبياً)</span></button>',
        '  <span class="pe-pill gold">المرتبة الزمنية: ' + prophet.order + ' من ' + PROPHETS.length + '</span>',
        '</div>',

        '<div class="pe-detail-hero">',
        '  <div>',
        '    <h2 style="margin:0;font-family:\'Amiri\',serif;font-size:1.75rem;color:var(--gold);">' + esc(prophet.name) + '</h2>',
        '    <div style="font-size:0.86rem;color:var(--muted);margin-top:3px;">' + esc(prophet.title) + '</div>',
        '  </div>',
        '  <div class="pe-pills">',
        (prophet.ululAzm ? '<span class="pe-pill gold">⭐ من أولي العزم من الرسل</span>' : ''),
        '    <span class="pe-pill green">ذُكر في القرآن: ' + prophet.mentions + ' مرة</span>',
        '    <span class="pe-pill">المكان: ' + esc(prophet.region) + '</span>',
        '    <span class="pe-pill">' + prophet.stages.length + ' محطات زمنية • ' + totalAyat + ' آية متصلة</span>',
        '  </div>',
        '  <div class="pe-info-grid">',
        '    <div class="pe-info-box"><strong>✨ أبرز المعجزات والآيات</strong><p>' + esc(prophet.miracles) + '</p></div>',
        '    <div class="pe-info-box"><strong>💡 الدروس والعبر العملية</strong><ul>' + prophet.lessons.map((l) => '<li>' + esc(l) + '</li>').join("") + '</ul></div>',
        '  </div>',
        '  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding-top:4px;">',
        '    <button type="button" class="pe-btn emerald" id="pePlayFullStoryBtn" style="flex:1;min-width:210px;padding:11px;font-size:0.9rem;">' + SVG.play + '<span>استمع للقصة كاملة متصلة (' + totalAyat + ' آية)</span></button>',
        '    <select id="peReciterSelect" class="input-select" style="min-width:190px;max-width:240px;">' + recOpts + '</select>',
        '  </div>',
        '  <div style="font-size:0.75rem;color:var(--muted);">السور التي جمعت أحداث القصة بالترتيب الزمني: <strong style="color:var(--gold);">' + esc(uniqueSurahs.join(" ← ")) + '</strong></div>',
        '</div>',

        '<div class="pe-timeline-list">' +
          prophet.stages.map((st, idx) => {
            const sName = SURAH_NAMES[st.s] || st.s;
            const rangeLbl = st.a1 === st.a2 ? ("الآية " + st.a1) : ("الآيات " + st.a1 + "–" + st.a2);
            return '<article class="pe-stage-card" id="peStageCard_' + idx + '">' +
              '<span class="pe-node-dot">' + (idx + 1) + '</span>' +
              '<div class="pe-node-top">' +
                '<div>' +
                  '<strong style="font-size:0.98rem;color:var(--gold);">' + esc(st.t) + '</strong>' +
                  '<div style="font-size:0.82rem;color:var(--muted);margin-top:3px;line-height:1.65;">' + esc(st.d) + '</div>' +
                '</div>' +
                '<span class="pe-pill gold">سورة ' + esc(sName) + ' • ' + rangeLbl + '</span>' +
              '</div>' +
              '<div class="pe-stage-verses" id="peStageVerses_' + idx + '"><span style="font-family:Cairo,sans-serif;font-size:0.8rem;color:var(--muted);">جاري تحميل الآيات الكريمة بالرسم العثماني...</span></div>' +
              '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
                '<button type="button" class="pe-btn gold" data-pe-play-stage="' + idx + '">' + SVG.play + '<span>استمع من هذه المرحلة</span></button>' +
                '<a class="pe-btn" href="mushaf.html?surah=' + st.s + '&ayah=' + st.a1 + '">' + SVG.book + '<span>فتح في المصحف</span></a>' +
              '</div>' +
            '</article>';
          }).join("") +
        '</div>'
      ].join("\n");

      document.getElementById("peBackToListBtn").onclick = () => {
        selectedProphetId = null;
        renderProphetsView();
      };
      document.getElementById("peReciterSelect").onchange = (e) => {
        storyReciterId = e.target.value;
        try { localStorage.setItem("tilawat_prophets_reciter", storyReciterId); } catch {}
        if (storyPlaying && storyCursor >= 0) playStoryAtIndex(storyCursor);
      };
      document.getElementById("pePlayFullStoryBtn").onclick = () => startProphetStoryAudio(prophet, 0);
      root.querySelectorAll("[data-pe-play-stage]").forEach((btn) => {
        btn.onclick = () => startProphetStoryAudio(prophet, Number(btn.dataset.pePlayStage));
      });

      hydrateProphetVersesInDom(prophet);
      return;
    }

    // شاشة الخط الزمني الكامل للأنبياء الـ 18
    const filtered = PROPHETS.filter((p) => {
      if (activeFilter === "ululAzm" && !p.ululAzm) return false;
      else if (activeFilter !== "all" && activeFilter !== "ululAzm" && p.group !== activeFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.title.toLowerCase().includes(q) || p.region.toLowerCase().includes(q);
      }
      return true;
    });

    root.innerHTML = [
      '<div class="pe-hero">',
      '  <h2>موسوعة قصص الأنبياء والقرآن الكريم 📜</h2>',
      '  <p>مسار زمني متصل يجمع آيات قصة كل نبي من مختلف السور بالترتيب التاريخي للأحداث، مع المعجزات والدروس والاستماع المتصل بصوت قارئك المفضل.</p>',
      '  <div class="pe-filters">',
      '    <input type="search" id="peSearchInp" class="input-search" style="flex:1;min-width:190px;" value="' + esc(searchQuery) + '" placeholder="ابحث باسم النبي أو القوم..." autocomplete="off" />',
      '  </div>',
      '  <div class="filter-group" id="peFilterGroup">',
      '    <button type="button" class="pill ' + (activeFilter === "all" ? "active" : "") + '" data-pef="all">الكل (25)</button>',
      '    <button type="button" class="pill ' + (activeFilter === "ululAzm" ? "active" : "") + '" data-pef="ululAzm">أولو العزم الخمسة ⭐</button>',
      '    <button type="button" class="pill ' + (activeFilter === "early" ? "active" : "") + '" data-pef="early">الأمم الأولى والخليل</button>',
      '    <button type="button" class="pill ' + (activeFilter === "israel" ? "active" : "") + '" data-pef="israel">أنبياء بني إسرائيل</button>',
      '    <button type="button" class="pill ' + (activeFilter === "arab" ? "active" : "") + '" data-pef="arab">أنبياء العرب وخاتمهم ﷺ</button>',
      '  </div>',
      '</div>',

      '<div class="pe-timeline-list">' +
        filtered.map((p) => {
          const totalA = p.stages.reduce((acc, s) => acc + (s.a2 - s.a1 + 1), 0);
          return '<article class="pe-node" data-pe-open="' + p.id + '">' +
            '<span class="pe-node-dot">' + p.order + '</span>' +
            '<div class="pe-node-top">' +
              '<div><h3 class="pe-node-name">' + esc(p.name) + '</h3><div class="pe-node-title">' + esc(p.title) + ' • ' + esc(p.region) + '</div></div>' +
              '<span class="pe-pill gold">' + p.stages.length + ' محطات • ' + totalA + ' آية ←</span>' +
            '</div>' +
            '<div class="pe-pills">' +
              (p.ululAzm ? '<span class="pe-pill gold">⭐ أولو العزم</span>' : '') +
              '<span class="pe-pill green">ذُكر ' + p.mentions + ' مرة</span>' +
              p.stages.slice(0, 3).map((s) => '<span class="pe-pill">' + esc(s.t) + '</span>').join("") +
            '</div>' +
          '</article>';
        }).join("") +
      '</div>'
    ].join("\n");

    const sInp = document.getElementById("peSearchInp");
    if (sInp) {
      sInp.oninput = (e) => {
        searchQuery = e.target.value.trim();
        renderProphetsView();
        const fresh = document.getElementById("peSearchInp");
        if (fresh) { fresh.focus(); fresh.setSelectionRange(fresh.value.length, fresh.value.length); }
      };
    }
    root.querySelectorAll("[data-pef]").forEach((b) => {
      b.onclick = () => { activeFilter = b.dataset.pef; renderProphetsView(); };
    });
    root.querySelectorAll("[data-pe-open]").forEach((card) => {
      card.onclick = () => {
        selectedProphetId = card.dataset.peOpen;
        renderProphetsView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });
  }

  function mountProphetsEncyclopedia() {
    injectStyles();
    ensureStoryDock();

    // زر سريع في الرئيسية (#homeQuickHub)
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-prophets="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-prophets="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:23px;height:23px;display:inline-flex;">' + SVG.scroll + '</span></span>' +
          '<strong>قصص الأنبياء</strong><small>مسار زمني متصل</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-prophets="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="prophets"]')?.click();
      };
    }

    renderProphetsView();
    window.openTilawatProphetsEncyclopedia = () => {
      document.querySelector('.nav-btn[data-tab="prophets"]')?.click();
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountProphetsEncyclopedia, 180));
  } else {
    setTimeout(mountProphetsEncyclopedia, 180);
  }
})();
