// waqfeya-library.js — موسوعة المكتبة الوقفية (PDF) مرتّبة بالأهم فالأهم + قارئ PDF مدمج وحفظ أوفلاين (IndexedDB)
(function () {
  "use strict";

  // ================= 1. تصنيفات ومستويات الأهمية =================
  const CATS = {
    all:     { label: "الكل (الأهم فالأهم)", ico: "🏛️" },
    tafsir:  { label: "التفسير وعلوم القرآن", ico: "📖" },
    history: { label: "السيرة والتاريخ والتراجم", ico: "🕌" },
    hadith:  { label: "شروح الحديث وعلومه", ico: "📚" },
    aqeedah: { label: "العقيدة والتوحيد", ico: "🌙" },
    fiqh:    { label: "الفقه وأصوله", ico: "⚖️" },
    tazkiyah:{ label: "الرقائق والتزكية والآداب", ico: "🌿" },
    arabic:  { label: "التجويد واللغة العربية", ico: "🎙️" }
  };

  const LEVELS = {
    all:  "كل المستويات",
    core: "⭐ أساسي (الأهم لكل مسلم)",
    mid:  "📘 متوسط (لطالب العلم)",
    ref:  "🏛️ موسوعي (مرجع كبير)"
  };

  // ================= 2. كتالوج أهم 64 كتاباً وموسوعة في المكتبة الوقفية (مرتّب بالأهم فالأهم) =================
  const WAQFEYA_BOOKS = [
    // [التفسير وعلوم القرآن]
    { id: "wq_saadi", rank: 1, cat: "tafsir", level: "core", title: "تيسير الكريم الرحمن في تفسير كلام المنان (تفسير السعدي)", author: "الشيخ عبد الرحمن بن ناصر السعدي", vols: "مجلد واحد", desc: "أيسر وأعذب تفسير معاصر كامل للقرآن الكريم، يجمع بين سلاسة العبارة وعمق الفوائد التربوية والإيمانية." },
    { id: "wq_ibnkathir", rank: 2, cat: "tafsir", level: "core", title: "تفسير القرآن العظيم (تفسير ابن كثير)", author: "الحافظ عماد الدين إسماعيل بن كثير", vols: "8 مجلدات (ط. طيبة)", desc: "أشهر وأصح كتب التفسير بالمأثور؛ يفسّر القرآن بالقرآن ثم بالسنة وأقوال الصحابة والتابعين مع نقد الإسرائيليات." },
    { id: "wq_mukhtasar_tafsir", rank: 3, cat: "tafsir", level: "core", title: "المختصر في تفسير القرآن الكريم", author: "مركز تفسير للدراسات القرآنية", vols: "مجلد واحد", desc: "تفسير مختصر وموثوق وميسّر جداً لقراءة الورد اليومي مع بيان مقاصد السور وفوائد الآيات." },
    { id: "wq_baghawi", rank: 4, cat: "tafsir", level: "mid", title: "معالم التنزيل (تفسير البغوي)", author: "الإمام محيي السنة الحسين بن مسعود البغوي", vols: "8 مجلدات", desc: "من أصفى التفاسير الوسطى وأسلمها عقيدةً، خالٍ من التطويل الممل والروايات المنكرة." },
    { id: "wq_qurtubi", rank: 5, cat: "tafsir", level: "ref", title: "الجامع لأحكام القرآن (تفسير القرطبي)", author: "الإمام أبو عبد الله محمد بن أحمد القرطبي", vols: "24 مجلداً (ط. الرسالة)", desc: "الموسوعة العظمى في استنباط الأحكام الفقهية واللغوية والقراءات من آيات القرآن الكريم." },
    { id: "wq_tabari", rank: 6, cat: "tafsir", level: "ref", title: "جامع البيان عن تأويل آي القرآن (تفسير الطبري)", author: "إمام المفسرين محمد بن جرير الطبري", vols: "26 مجلداً (ط. هجر)", desc: "شيخ التفاسير وأصلها الأعظم، يجمع أقوال السلف بالأسانيد ويرجّح بينها بدقة لغوية وعلمية فائقة." },
    { id: "wq_mabahith_qattan", rank: 7, cat: "tafsir", level: "core", title: "مباحث في علوم القرآن", author: "الشيخ مناع القطان", vols: "مجلد واحد", desc: "أفضل مدخل ميسّر ومنظم لفهم علوم القرآن: الوحي، الجمع، المكي والمدني، الناسخ والمنسوخ، وأصول التفسير." },
    { id: "wq_itqan", rank: 8, cat: "tafsir", level: "ref", title: "الإتقان في علوم القرآن", author: "الإمام جلال الدين السيوطي", vols: "4 مجلدات", desc: "الموسوعة الجامعة لثمانين نوعاً من أنواع علوم القرآن الكريم وأدوات المفسرين." },
    { id: "wq_adwa", rank: 9, cat: "tafsir", level: "ref", title: "أضواء البيان في إيضاح القرآن بالقرآن", author: "العلامة محمد الأمين الشنقيطي", vols: "10 مجلدات", desc: "من أنفس التفاسير المعاصرة في بيان تفسير القرآن بالقرآن مع تحقيقات أصولية وفقهية بديعة." },
    { id: "wq_siraj_gharib", rank: 10, cat: "tafsir", level: "core", title: "السراج في بيان غريب القرآن", author: "د. محمد بن عبد العزيز الخضيري", vols: "مجلد واحد", desc: "معجم مرتّب على صفحات المصحف لبيان معاني الكلمات الغريبة في كل صفحة باختصار شديد." },

    // [السيرة والتاريخ والتراجم — البداية والنهاية وأخواتها]
    { id: "wq_raheeq", rank: 1, cat: "history", level: "core", title: "الرحيق المختوم (بحث في السيرة النبوية)", author: "الشيخ صفي الرحمن المباركفوري", vols: "مجلد واحد", desc: "أشهر وأمتع كتاب معاصر في السيرة النبوية، حائز على الجائزة الأولى عالمياً؛ يجمع بين التوثيق وسلاسة السرد." },
    { id: "wq_bidayah", rank: 2, cat: "history", level: "ref", title: "البداية والنهاية (الطبعة المحققة كاملة)", author: "الحافظ عماد الدين إسماعيل بن كثير", vols: "21 مجلداً (ط. هجر / التركي)", desc: "أعظم موسوعة تاريخية إسلامية؛ تبدأ من بدء الخلق وقصص الأنبياء ثم السيرة النبوية والخلفاء والتاريخ الإسلامي حتى الفتن والملاحم وأشراط الساعة." },
    { id: "wq_qasas_anbiya", rank: 3, cat: "history", level: "core", title: "قصص الأنبياء لابن كثير", author: "الحافظ ابن كثير الدمشقي", vols: "مجلد واحد", desc: "الجزء المستخرج من البداية والنهاية في سير الأنبياء والمرسلين من آدم عليه السلام إلى عيسى عليه السلام بالأدلة الصحيحة." },
    { id: "wq_zad_maad", rank: 4, cat: "history", level: "mid", title: "زاد المعاد في هدي خير العباد", author: "الإمام شمس الدين ابن قيم الجوزية", vols: "6 مجلدات (ط. الرسالة)", desc: "كتاب فريد يجمع بين السيرة النبوية والفقه والطب النبوي وهدي النبي ﷺ في عباداته ومعاملاته وغزواته." },
    { id: "wq_suwar_sahabah", rank: 5, cat: "history", level: "core", title: "صور من حياة الصحابة", author: "د. عبد الرحمن رأفت الباشا", vols: "مجلد واحد", desc: "سير 65 صحابياً بأسلوب أدبي مؤثر ومشوّق، من أروع ما يُقرأ للشباب والعائلة." },
    { id: "wq_ibn_hisham", rank: 6, cat: "history", level: "mid", title: "السيرة النبوية لابن هشام", author: "الإمام عبد الملك بن هشام", vols: "4 مجلدات", desc: "أشهر أصل تاريخي قديم في السيرة النبوية، مهذّب عن سيرة ابن إسحاق ومعتمد لدى جميع المؤرخين." },
    { id: "wq_siyar_alam", rank: 7, cat: "history", level: "ref", title: "سير أعلام النبلاء", author: "الإمام شمس الدين الذهبي", vols: "25 مجلداً (ط. الرسالة)", desc: "أمتع وأضخم موسوعة في تراجم الصحابة والتابعين والعلماء والقادة عبر سبعة قرون بأسلوب نقدي رفيع." },
    { id: "wq_tarikh_khulafa", rank: 8, cat: "history", level: "mid", title: "تاريخ الخلفاء", author: "الإمام جلال الدين السيوطي", vols: "مجلد واحد", desc: "مختصر نفيس لتراجم الخلفاء الراشدين والأمويين والعباسيين وأبرز أحداث كل عهد." },
    { id: "wq_tarikh_tabari", rank: 9, cat: "history", level: "ref", title: "تاريخ الرسل والملوك (تاريخ الطبري)", author: "الإمام محمد بن جرير الطبري", vols: "11 مجلداً", desc: "المصدر الأم للتاريخ الإسلامي المسند مرتّباً على السنوات الهجرية." },
    { id: "wq_isabah", rank: 10, cat: "history", level: "ref", title: "الإصابة في تمييز الصحابة", author: "الحافظ ابن حجر العسقلاني", vols: "8 مجلدات", desc: "أوسع وأدق معجم لتراجم صحابة رسول الله ﷺ." },

    // [شروح الحديث وعلومه]
    { id: "wq_jami_ulum", rank: 1, cat: "hadith", level: "core", title: "جامع العلوم والحكم في شرح خمسين حديثاً من جوامع الكلم", author: "الحافظ ابن رجب الحنبلي", vols: "مجلدان", desc: "أعظم شرح للأربعين النووية (وزاد عليها 8 أحاديث)، كنز في الفقه والعقيدة والسلوك لا يستغني عنه مسلم." },
    { id: "wq_bahjat_nazirin", rank: 2, cat: "hadith", level: "core", title: "بهجة الناظرين شرح رياض الصالحين", author: "الشيخ سليم بن عيد الهلالي", vols: "3 مجلدات", desc: "شرح ميسّر وعملي لرياض الصالحين مع تخريج الأحاديث واستخلاص الفوائد التربوية." },
    { id: "wq_sharh_riyad_uth", rank: 3, cat: "hadith", level: "core", title: "شرح رياض الصالحين للشيخ ابن عثيمين", author: "العلامة محمد بن صالح العثيمين", vols: "6 مجلدات", desc: "شرح تربوي وفقهي سهل العبارة يربط الأحاديث بواقع الحياة اليومية." },
    { id: "wq_fath_bari", rank: 4, cat: "hadith", level: "ref", title: "فتح الباري بشرح صحيح البخاري", author: "الحافظ أحمد بن علي بن حجر العسقلاني", vols: "15 مجلداً (ط. السلفية / الرسالة)", desc: "أعظم شرح لصحيح البخاري على الإطلاق (لا هجرة بعد الفتح)، موسوعة شاملة في الحديث والفقه واللغة." },
    { id: "wq_sharh_muslim", rank: 5, cat: "hadith", level: "ref", title: "المنهاج في شرح صحيح مسلم بن الحجاج", author: "الإمام محيي الدين النووي", vols: "18 جزءاً في 9 مجلدات", desc: "أشهر وأدق شرح لصحيح مسلم، يتميز بالوضوح والإنصاف وبيان مذاهب الفقهاء وغريب الألفاظ." },
    { id: "wq_subul_salam", rank: 6, cat: "hadith", level: "mid", title: "سبل السلام الموصلة إلى بلوغ المرام", author: "الإمام محمد بن إسماعيل الصنعاني", vols: "4 مجلدات", desc: "أفضل شرح متوسط لكتاب بلوغ المرام في أحاديث الأحكام الفقهية." },
    { id: "wq_taysir_mustalah", rank: 7, cat: "hadith", level: "core", title: "تيسير مصطلح الحديث", author: "د. محمود الطحان", vols: "مجلد واحد", desc: "الكتاب الدراسي الأسهل والأكثر انتشاراً لتعلم قواعد علوم الحديث والجرح والتعديل." },
    { id: "wq_nuzhat_nazar", rank: 8, cat: "hadith", level: "mid", title: "نزهة النظر في توضيح نخبة الفكر", author: "الحافظ ابن حجر العسقلاني", vols: "مجلد واحد", desc: "العمدة المختصرة في مصطلح الحديث بأسلوب محكم ومرتب." },
    { id: "wq_nayl_awtar", rank: 9, cat: "hadith", level: "ref", title: "نيل الأوطار شرح منتقى الأخبار", author: "الإمام محمد بن علي الشوكاني", vols: "8 مجلدات", desc: "موسوعة في شرح أحاديث الأحكام والمقارنة بين أدلة المذاهب الفقهية." },
    { id: "wq_tuhfat_ahwadhi", rank: 10, cat: "hadith", level: "ref", title: "تحفة الأحوذي بشرح جامع الترمذي", author: "الإمام محمد عبد الرحمن المباركفوري", vols: "10 مجلدات", desc: "أشهر شرح متكامل لسنن الترمذي وعلله وأحكامه." },

    // [العقيدة والتوحيد]
    { id: "wq_sharh_usul3", rank: 1, cat: "aqeedah", level: "core", title: "شرح ثلاثة الأصول", author: "العلامة محمد بن صالح العثيمين", vols: "مجلد واحد", desc: "أوضح شرح ميسّر للأصول الثلاثة التي يُسأل عنها الإنسان في قبره." },
    { id: "wq_fath_majeed", rank: 2, cat: "aqeedah", level: "mid", title: "فتح المجيد شرح كتاب التوحيد", author: "الشيخ عبد الرحمن بن حسن آل الشيخ", vols: "مجلد واحد", desc: "أشهر وأشمل شرح لكتاب التوحيد بأدلته من الكتاب والسنة وأقوال السلف." },
    { id: "wq_tahawiyyah", rank: 3, cat: "aqeedah", level: "mid", title: "شرح العقيدة الطحاوية", author: "الإمام صدر الدين ابن أبي العز الحنفي", vols: "مجلدان (ط. الرسالة)", desc: "أعظم شرح لعقيدة أهل السنة والجماعة التي أجمع عليها العلماء عبر العصور." },
    { id: "wq_wasitiyyah", rank: 4, cat: "aqeedah", level: "core", title: "شرح العقيدة الواسطية", author: "العلامة محمد بن صالح العثيمين", vols: "مجلدان", desc: "بيان واضح ومؤصّل لأسماء الله وصفاته وأصول الإيمان باليوم الآخر والقدر وموقف أهل السنة من الصحابة." },
    { id: "wq_maarij", rank: 5, cat: "aqeedah", level: "ref", title: "معارج القبول بشرح سلم الوصول إلى علم الأصول", author: "الشيخ حافظ بن أحمد الحكمي", vols: "3 مجلدات", desc: "موسوعة شاملة في جميع أبواب العقيدة الإسلامية بأدلتها التفصيلية." },
    { id: "wq_qawaid_muthla", rank: 6, cat: "aqeedah", level: "core", title: "القواعد المثلى في صفات الله وأسمائه الحسنى", author: "العلامة محمد بن صالح العثيمين", vols: "مجلد واحد صغير", desc: "رسالة ماتعة تضبط فهم أسماء الله الحسنى وصفاته بقواعد واضحة وسهلة." },
    { id: "wq_ashqar_series", rank: 7, cat: "aqeedah", level: "core", title: "سلسلة العقيدة في ضوء الكتاب والسنة (العقيدة في الله، الملائكة، اليوم الآخر...)", author: "د. عمر سليمان الأشقر", vols: "8 مجلدات", desc: "سلسلة معاصرة مرتّبة بأسلوب شيّق تغطي أركان الإيمان الستة بوضوح تام." },
    { id: "wq_sharh_sunnah", rank: 8, cat: "aqeedah", level: "mid", title: "شرح أصول اعتقاد أهل السنة والجماعة", author: "الإمام أبو القاسم اللالكائي", vols: "4 مجلدات", desc: "مرجع أصيل في نقل عقيدة السلف بالأسانيد." },

    // [الفقه وأصوله]
    { id: "wq_fiqh_muyassar", rank: 1, cat: "fiqh", level: "core", title: "الفقه الميسر في ضوء الكتاب والسنة", author: "نخبة من العلماء (مجمع الملك فهد)", vols: "مجلد واحد", desc: "أفضل كتاب عصري مختصر وموثوق للعبادات والمعاملات والأحوال الشخصية بأدلتها الصحيحة." },
    { id: "wq_fiqh_sunnah", rank: 2, cat: "fiqh", level: "core", title: "فقه السنة", author: "الشيخ السيد سابق", vols: "3 مجلدات", desc: "كتاب فقهي مشهور وسهل الأسلوب لجميع أبواب الفقه بعيداً عن التعقيد المصطلحي." },
    { id: "wq_mulakhkhas_fiqhi", rank: 3, cat: "fiqh", level: "core", title: "الملخص الفقهي", author: "الشيخ صالح بن فوزان الفوزان", vols: "مجلدان", desc: "عرض فقهي مبسّط وشامل للمسائل اليومية في العبادات والمعاملات." },
    { id: "wq_sharh_mumti", rank: 4, cat: "fiqh", level: "ref", title: "الشرح الممتع على زاد المستقنع", author: "العلامة محمد بن صالح العثيمين", vols: "15 مجلداً", desc: "من أمتع الشروح الفقهية المعاصرة مع تطبيقات على النوازل الحديثة." },
    { id: "wq_mughni", rank: 5, cat: "fiqh", level: "ref", title: "المغني لابن قدامة", author: "الإمام موفق الدين ابن قدامة المقدسي", vols: "15 مجلداً (ط. هجر)", desc: "أشهر موسوعة في الفقه المقارن بين المذاهب الأربعة مع ذكر الأدلة والمناقشة العلمية." },
    { id: "wq_majmu", rank: 6, cat: "fiqh", level: "ref", title: "المجموع شرح المهذب", author: "الإمام محيي الدين النووي", vols: "23 مجلداً", desc: "موسوعة الفقه الشافعي المقارن، من أوسع كتب الفقه الإسلامي تحقيقاً للأدلة." },
    { id: "wq_bidayat_mujtahid", rank: 7, cat: "fiqh", level: "mid", title: "بداية المجتهد ونهاية المقتصد", author: "الإمام ابن رشد الحفيد", vols: "4 مجلدات", desc: "كتاب عبقري يشرح أسباب اختلاف الفقهاء في المسائل الفقهية." },
    { id: "wq_usul_min_ilm", rank: 8, cat: "fiqh", level: "core", title: "الأصول من علم الأصول", author: "العلامة محمد بن صالح العثيمين", vols: "مجلد واحد صغير", desc: "أسهل مدخل للمبتدئين لفهم علم أصول الفقه ومصادر التشريع." },
    { id: "wq_ashbah_suyuti", rank: 9, cat: "fiqh", level: "mid", title: "الأشباه والنظائر في قواعد وفروع فقه الشافعية", author: "الإمام جلال الدين السيوطي", vols: "مجلد واحد", desc: "المرجع الأشهر في القواعد الفقهية الكلية والفرعية وتطبيقاتها." },

    // [الرقائق والتزكية والآداب]
    { id: "wq_daa_dawaa", rank: 1, cat: "tazkiyah", level: "core", title: "الداء والدواء (الجواب الكافي لمن سأل عن الدواء الشافي)", author: "الإمام ابن قيم الجوزية", vols: "مجلد واحد", desc: "أعظم كتاب في علاج أمراض القلوب وآثار المعاصي والتوبة واللجوء إلى الله بالدعاء." },
    { id: "wq_fawaid", rank: 2, cat: "tazkiyah", level: "core", title: "الفوائد لابن القيم", author: "الإمام ابن قيم الجوزية", vols: "مجلد واحد", desc: "درر وتأملات قصيرة في القرآن والقلب والحياة، من أمتع الكتب للقراءة اليومية." },
    { id: "wq_wabil_sayyib", rank: 3, cat: "tazkiyah", level: "core", title: "الوابل الصيب من الكلم الطيب", author: "الإمام ابن قيم الجوزية", vols: "مجلد واحد", desc: "أروع ما كُتب في فضائل الذكر وفوائده السبعين وأثره في طمأنينة القلب." },
    { id: "wq_minhaj_qasidin", rank: 4, cat: "tazkiyah", level: "core", title: "مختصر منهاج القاصدين", author: "الإمام ابن قدامة المقدسي", vols: "مجلد واحد", desc: "خلاصة مهذّبة ومنقّحة لإحياء علوم الدين في العبادات والعادات والمهلكات والمنجيات." },
    { id: "wq_madarij", rank: 5, cat: "tazkiyah", level: "ref", title: "مدارج السالكين بين منازل إياك نعبد وإياك نستعين", author: "الإمام ابن قيم الجوزية", vols: "3 مجلدات", desc: "موسوعة السلوك إلى الله وأعمال القلوب (التوبة، الصبر، الشكر، التوكل، المحبة، الرضا)." },
    { id: "wq_hilyat_talib", rank: 6, cat: "tazkiyah", level: "core", title: "حلية طالب العلم", author: "الشيخ بكر بن عبد الله أبو زيد", vols: "مجلد واحد صغير", desc: "دستور آداب طالب العلم ومنهجية الطلب والحفظ والعمل." },
    { id: "wq_sayd_khatir", rank: 7, cat: "tazkiyah", level: "mid", title: "صيد الخاطر", author: "الإمام أبو الفرج بن الجوزي", vols: "مجلد واحد", desc: "خواطر حكيمة وتجارب حياتية وإيمانية نفيسة في إصلاح النفس والوقت." },
    { id: "wq_lataif_maarif", rank: 8, cat: "tazkiyah", level: "mid", title: "لطائف المعارف فيما لمواسم العام من الوظائف", author: "الحافظ ابن رجب الحنبلي", vols: "مجلد واحد", desc: "أروع كتاب في فضائل الشهور والمواسم (رمضان، شعبان، ذي الحجة، المحرم، عاشوراء)." },
    { id: "wq_tibyan_nawawi", rank: 9, cat: "tazkiyah", level: "core", title: "التبيان في آداب حملة القرآن", author: "الإمام محيي الدين النووي", vols: "مجلد واحد", desc: "المرجع الأول في آداب قراءة القرآن وحفظه وتدبره وتعليمه." },

    // [التجويد واللغة العربية]
    { id: "wq_tajweed_musawwar", rank: 1, cat: "arabic", level: "core", title: "التجويد المصور", author: "فضيلة الدكتور أيمن رشدي سويد", vols: "مجلدان مصوران", desc: "أروع وأوضح كتاب حديث في علم التجويد؛ يشرح المخارج والصفات بالرسوم التشريحية الملونة." },
    { id: "wq_ghayat_murid", rank: 2, cat: "arabic", level: "core", title: "غاية المريد في علم التجويد", author: "الشيخ عطية قابل نصر", vols: "مجلد واحد", desc: "من أشهر كتب التجويد المبسطة والمنهجية لرواية حفص عن عاصم." },
    { id: "wq_munir_tajweed", rank: 3, cat: "arabic", level: "core", title: "المنير في أحكام التجويد", author: "لجنة التلاوة بجمعية المحافظة على القرآن الكريم", vols: "مجلد واحد", desc: "منهج متكامل ومنظم جداً لتدريس ودراسة أحكام التلاوة بالتدريبات." },
    { id: "wq_tuhfah_saniyyah", rank: 4, cat: "arabic", level: "core", title: "التحفة السنية بشرح المقدمة الآجرومية", author: "الشيخ محمد محيي الدين عبد الحميد", vols: "مجلد واحد", desc: "أشهر وأسهل شرح لتأسيس علم النحو العربي للمبتدئين بالتطبيقات." },
    { id: "wq_qatr_nada", rank: 5, cat: "arabic", level: "mid", title: "شرح قطر الندى وبل الصدى", author: "الإمام ابن هشام الأنصاري", vols: "مجلد واحد", desc: "المرحلة المتوسطة الذهبية في علم النحو بعد الآجرومية." },
    { id: "wq_ibn_aqil", rank: 6, cat: "arabic", level: "mid", title: "شرح ابن عقيل على ألفية ابن مالك", author: "بهاء الدين عبد الله بن عقيل", vols: "4 أجزاء في مجلدين", desc: "أوضح وأشهر شرح لألفية ابن مالك في النحو والصرف." },
    { id: "wq_balaghah_wadihah", rank: 7, cat: "arabic", level: "core", title: "البلاغة الواضحة (البيان والمعاني والبديع)", author: "علي الجارم ومصطفى أمين", vols: "مجلد واحد", desc: "أيسر مدخل لفهم بلاغة اللغة العربية وإعجاز القرآن البياني." },
    { id: "wq_lisan_arab", rank: 8, cat: "arabic", level: "ref", title: "لسان العرب", author: "الإمام ابن منظور الأفريقي", vols: "15 مجلداً", desc: "أضخم وأشهر معجم تراثي جامع لمفردات اللغة العربية وشواهدها." }
  ];

  // ================= 3. تخزين ملفات PDF أوفلاين (IndexedDB) لقراءتها داخل المنصة =================
  const PDF_DB_NAME = "TilawatWaqfeyaPDF_v1";
  let pdfDbPromise = null;

  function openPdfDB() {
    if (pdfDbPromise) return pdfDbPromise;
    pdfDbPromise = new Promise((resolve) => {
      if (!("indexedDB" in window)) return resolve(null);
      const req = indexedDB.open(PDF_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("pdfs")) db.createObjectStore("pdfs");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return pdfDbPromise;
  }

  async function saveLocalPdf(bookId, file) {
    const db = await openPdfDB();
    if (!db) throw new Error("المتصفح لا يدعم الحفظ المحلي.");
    return new Promise((res, rej) => {
      const tx = db.transaction("pdfs", "readwrite");
      tx.objectStore("pdfs").put({
        id: bookId,
        name: file.name,
        size: file.size,
        blob: file,
        savedAt: Date.now()
      }, bookId);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }

  async function getLocalPdf(bookId) {
    const db = await openPdfDB();
    if (!db) return null;
    return new Promise((res) => {
      const req = db.transaction("pdfs", "readonly").objectStore("pdfs").get(bookId);
      req.onsuccess = () => res(req.result || null);
      req.onerror = () => res(null);
    });
  }

  async function delLocalPdf(bookId) {
    const db = await openPdfDB();
    if (!db) return;
    return new Promise((res) => {
      const tx = db.transaction("pdfs", "readwrite");
      tx.objectStore("pdfs").delete(bookId);
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    });
  }

  async function getAllLocalPdfKeys() {
    const db = await openPdfDB();
    if (!db) return [];
    return new Promise((res) => {
      const req = db.transaction("pdfs", "readonly").objectStore("pdfs").getAllKeys();
      req.onsuccess = () => res(req.result || []);
      req.onerror = () => res([]);
    });
  }

  // ================= 4. أدوات البحث والروابط (المكتبة الوقفية + الشاملة + PDF) =================
  function normAr(s = "") {
    return String(s)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim().toLowerCase();
  }

  function esc(s = "") {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function cleanBookTitleForSearch(title) {
    return String(title || "").replace(/\([^)]*\)/g, "").trim();
  }

  function buildWaqfeyaUrl(title) {
    const q = `site:waqfeya.net "${cleanBookTitleForSearch(title)}"`;
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  function buildWaqfeyaDirectPdfSearch(title) {
    const q = `site:waqfeya.net OR site:archive.org "${cleanBookTitleForSearch(title)}" pdf`;
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  function buildShamelaUrl(title) {
    const q = `site:shamela.ws "${cleanBookTitleForSearch(title)}"`;
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  // ================= 5. بناء الواجهة وحقنها في hadith.html بنظافة =================
  let activeCat = "all";
  let activeLevel = "all";
  let activePdfBlobUrl = null;
  let savedPdfIds = new Set();
  let pendingUploadBookId = null;

  function injectStyles() {
    if (document.getElementById("waqfeyaLibCss")) return;
    const st = document.createElement("style");
    st.id = "waqfeyaLibCss";
    st.textContent = `
      .wq-banner-card {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.16), rgba(224, 190, 116, 0.14));
        border: 1.5px solid rgba(224, 190, 116, 0.5);
        border-radius: 18px;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .wq-banner-card:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(0,0,0,0.28); }
      .wq-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      @media (max-width: 780px) { .wq-grid { grid-template-columns: 1fr; } }
      .wq-book-card {
        background: var(--panel);
        border: 1px solid var(--border);
        border-right: 4px solid var(--gold);
        border-radius: 16px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 9px;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.18);
      }
      .wq-book-card.is-core { border-right-color: #10b981; }
      .wq-rank-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 26px;
        height: 26px;
        padding: 0 7px;
        border-radius: 8px;
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #071510;
        font-size: 12px;
        font-weight: 800;
        flex-shrink: 0;
      }
      .wq-level-tag {
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 9px;
        border-radius: 99px;
        background: rgba(224, 190, 116, 0.15);
        color: var(--gold);
        border: 1px solid rgba(224, 190, 116, 0.35);
      }
      .wq-level-tag.core { background: rgba(16, 185, 129, 0.16); color: #34d399; border-color: rgba(16, 185, 129, 0.45); }
      body.paper-theme .wq-level-tag.core { color: #047857; }
      .wq-pdf-modal {
        position: fixed;
        inset: 0;
        z-index: 260;
        background: rgba(3, 10, 8, 0.92);
        backdrop-filter: blur(10px);
        display: flex;
        flex-direction: column;
        padding: 10px;
        gap: 8px;
      }
      .wq-pdf-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 8px 12px;
      }
      .wq-pdf-frame-wrap {
        flex: 1;
        border-radius: 14px;
        overflow: hidden;
        border: 1.5px solid var(--gold);
        background: #1a1a1a;
      }
      .wq-pdf-frame-wrap iframe {
        width: 100%;
        height: 100%;
        border: none;
        display: block;
        transition: filter 0.25s ease;
      }
      .wq-pdf-frame-wrap.mode-dark canvas { filter: invert(0.9) hue-rotate(180deg) contrast(0.95); }
      .wq-pdf-frame-wrap.mode-sepia canvas { filter: sepia(0.32) brightness(0.95); }
    `;
    document.head.appendChild(st);
  }

  function mountUI() {
    injectStyles();

    const tools = document.querySelector(".topbar-tools");
    if (tools && !document.getElementById("btnOpenWaqfeya")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "btnOpenWaqfeya";
      btn.className = "chip-btn active";
      btn.textContent = "📕 موسوعة الوقفية PDF";
      tools.prepend(btn);
      btn.addEventListener("click", openWaqfeyaSection);
    }

    const homeView = document.getElementById("homeView");
    const deptTabs = document.getElementById("deptTabs");
    if (homeView && deptTabs && !document.getElementById("wqHomePromoCard")) {
      const card = document.createElement("div");
      card.id = "wqHomePromoCard";
      card.className = "wq-banner-card";
      card.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
          <div style="width:48px; height:48px; border-radius:14px; background:linear-gradient(135deg,#eccd82,#c19442); color:#071510; display:grid; place-items:center; font-size:24px; flex-shrink:0;">📕</div>
          <div>
            <strong style="font-family:'Amiri',serif; font-size:20px; color:var(--gold); display:block;">موسوعة المكتبة الوقفية (PDF) — مرتّبة بالأهم فالأهم</strong>
            <div style="font-size:12px; color:var(--muted); margin-top:2px;">البداية والنهاية • تفسير ابن كثير والسعدي • فتح الباري • سير أعلام النبلاء • الرحيق المختوم • الداء والدواء + 64 كتاباً وقارئ PDF أوفلاين</div>
          </div>
        </div>
        <span class="chip-btn active" style="pointer-events:none;">تصفح الموسوعة ←</span>
      `;
      deptTabs.before(card);
      card.addEventListener("click", openWaqfeyaSection);
    }

    const main = document.querySelector("main.container");
    if (main && !document.getElementById("waqfeyaView")) {
      const sec = document.createElement("section");
      sec.id = "waqfeyaView";
      sec.className = "hidden";
      sec.style.cssText = "display:flex; flex-direction:column; gap:14px;";
      sec.innerHTML = `
        <div class="reader-toolbar">
          <div class="reader-head-row">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <button type="button" class="chip-btn active" id="btnBackFromWaqfeya">→ العودة للمكتبة</button>
              <div>
                <h2 style="font-family:'Amiri',serif; font-size:22px; color:var(--gold);">موسوعة المكتبة الوقفية (PDF)</h2>
                <div style="font-size:11.5px; color:var(--muted);">أهم ${WAQFEYA_BOOKS.length} كتاباً وموسوعة في التراث الإسلامي مرتّبة بالأهم فالأهم • مع قارئ PDF أوفلاين مدمج</div>
              </div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <a href="https://waqfeya.net/" target="_blank" rel="noopener" class="chip-btn" style="text-decoration:none;">🌐 موقع الوقفية الرسمي ↗</a>
              <button type="button" class="chip-btn green-on" id="btnOpenAnyLocalPdf">📂 فتح أي PDF من جهازك</button>
            </div>
          </div>

          <div class="pills-row" id="wqCatTabs">
            ${Object.entries(CATS).map(([k, v]) => `
              <button type="button" class="chip-btn ${k === "all" ? "active" : ""}" data-wqcat="${k}">${v.ico} ${v.label}</button>
            `).join("")}
          </div>

          <div class="search-row">
            <input type="search" id="wqSearchInput" class="search-input" placeholder="🔍 ابحث باسم الكتاب أو المؤلف (مثال: البداية والنهاية، ابن كثير، فتح الباري، ابن القيم)..." autocomplete="off" />
            <select id="wqLevelSelect" class="sel-box">
              ${Object.entries(LEVELS).map(([k, lbl]) => `<option value="${k}">${lbl}</option>`).join("")}
            </select>
            <button type="button" class="chip-btn active" id="btnSearchWaqfeyaLive" style="height:auto; padding:0 14px;">🔎 بحث في الوقفية كلها ↗</button>
          </div>
        </div>

        <div id="wqCountBar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:0 4px; font-size:12px; color:var(--muted);"></div>
        <div id="wqBooksGrid" class="wq-grid"></div>
        <input type="file" id="wqPdfFileInput" accept="application/pdf,.pdf" class="hidden" />
      `;
      main.appendChild(sec);

      const pdfModal = document.createElement("div");
      pdfModal.id = "wqPdfReaderModal";
      pdfModal.className = "wq-pdf-modal hidden";
      pdfModal.innerHTML = `
        <div class="wq-pdf-topbar">
          <div style="display:flex; align-items:center; gap:8px; min-width:0;">
            <strong id="wqPdfModalTitle" style="font-family:'Amiri',serif; font-size:18px; color:var(--gold); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">قارئ الكتاب PDF</strong>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span id="wqPdfPageCounter" style="font-size:11.5px;color:#6ee7b7;font-weight:700;padding:4px 8px;border-radius:999px;background:rgba(16,185,129,0.16);">—</span>
            <button type="button" class="chip-btn" id="btnWqPdfZoomOut">−</button>
            <button type="button" class="chip-btn" id="btnWqPdfZoomIn">+</button>
            <button type="button" class="chip-btn active" data-pdfmode="normal">☀️ عادي</button>
            <button type="button" class="chip-btn" data-pdfmode="sepia">📜 ورقي مريح</button>
            <button type="button" class="chip-btn" data-pdfmode="dark">🌙 ليلي</button>
            <button type="button" class="chip-btn" id="btnCloseWqPdfModal" style="color:var(--danger);">✕ إغلاق</button>
          </div>
        </div>
        <div class="wq-pdf-frame-wrap" id="wqPdfFrameWrap" style="overflow-y:auto;padding:12px;display:flex;flex-direction:column;align-items:center;gap:12px;background:#111a16;">
          <div id="wqPdfStatusBar" style="color:#f4d88c;font-size:13px;font-weight:700;padding:18px;text-align:center;">جاري تجهيز قارئ PDF...</div>
          <div id="wqPdfCanvasList" style="width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;"></div>
        </div>
      `;
      document.body.appendChild(pdfModal);

      bindWaqfeyaEvents();
    }
  }

  let activePdfDoc = null;
  let activePdfZoom = 1.25;
  let activePdfObserver = null;
  let pdfJsLoadingPromise = null;
  let nativeSavedPdfIds = new Set();

  function getOtaPdfPlugin() {
    return window.Capacitor?.Plugins?.TilawatOta || null;
  }

  function ensurePdfJsLoaded() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsLoadingPromise) return pdfJsLoadingPromise;
    pdfJsLoadingPromise = new Promise((resolve, reject) => {
      const urls = [
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"
      ];
      let idx = 0;
      function tryLoad() {
        if (idx >= urls.length) {
          pdfJsLoadingPromise = null;
          return reject(new Error("تعذر تحميل محرك PDF.js — تأكد من الإنترنت لأول مرة"));
        }
        const s = document.createElement("script");
        s.src = urls[idx++];
        s.onload = () => {
          if (window.pdfjsLib) resolve(window.pdfjsLib);
          else tryLoad();
        };
        s.onerror = tryLoad;
        document.head.appendChild(s);
      }
      tryLoad();
    });
    return pdfJsLoadingPromise;
  }

  async function renderPdfPageCanvas(pageNum, slotEl) {
    if (!activePdfDoc || slotEl.dataset.rendered === "1") return;
    slotEl.dataset.rendered = "1";
    try {
      const page = await activePdfDoc.getPage(pageNum);
      const wrap = document.getElementById("wqPdfFrameWrap");
      const maxW = Math.max(280, Math.min(820, (wrap?.clientWidth || window.innerWidth) - 24));
      const baseVp = page.getViewport({ scale: 1 });
      const scale = (maxW / baseVp.width) * activePdfZoom;
      const vp = page.getViewport({ scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width * dpr);
      canvas.height = Math.round(vp.height * dpr);
      canvas.style.cssText = "width:100%;max-width:" + Math.round(vp.width) + "px;height:auto;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.45);background:#fff;display:block;";
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      slotEl.innerHTML = "";
      slotEl.appendChild(canvas);
      const badge = document.createElement("div");
      badge.textContent = "صفحة " + pageNum + " من " + activePdfDoc.numPages;
      badge.style.cssText = "font-size:10.5px;color:#9bb6ab;text-align:center;margin-top:4px;";
      slotEl.appendChild(badge);
    } catch {
      slotEl.dataset.rendered = "0";
    }
  }

  function rebuildPdfPageSlots() {
    if (!activePdfDoc) return;
    const listEl = document.getElementById("wqPdfCanvasList");
    const counterEl = document.getElementById("wqPdfPageCounter");
    if (!listEl) return;
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} }
    listEl.innerHTML = "";
    const total = activePdfDoc.numPages;
    if (counterEl) counterEl.textContent = "صفحة 1 / " + total;

    activePdfObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const pNum = Number(en.target.dataset.pageNum);
          if (counterEl) counterEl.textContent = "صفحة " + pNum + " / " + total;
          renderPdfPageCanvas(pNum, en.target);
        }
      });
    }, { root: document.getElementById("wqPdfFrameWrap"), rootMargin: "500px 0px" });

    for (let p = 1; p <= total; p++) {
      const slot = document.createElement("div");
      slot.dataset.pageNum = String(p);
      slot.style.cssText = "width:100%;min-height:380px;display:flex;flex-direction:column;align-items:center;justify-content:center;";
      slot.innerHTML = '<div style="padding:18px;color:#9bb6ab;font-size:12px;">جاري تحميل صفحة ' + p + '...</div>';
      listEl.appendChild(slot);
      activePdfObserver.observe(slot);
    }
  }

  function renderOnlineEmbeddedPdf(url, title, identifier) {
    const statusBar = document.getElementById("wqPdfStatusBar");
    const listEl = document.getElementById("wqPdfCanvasList");
    const counterEl = document.getElementById("wqPdfPageCounter");
    if (statusBar) statusBar.style.display = "none";
    if (counterEl) counterEl.textContent = "قراءة مباشرة";
    if (!listEl) return;

    const archiveEmbed = identifier ? ("https://archive.org/embed/" + encodeURIComponent(identifier)) : "";
    const googleEmbed = "https://docs.google.com/gview?embedded=true&url=" + encodeURIComponent(url);
    const defaultSrc = archiveEmbed || googleEmbed;

    listEl.innerHTML = [
      '<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:4px 0;">',
      archiveEmbed ? '  <button type="button" class="chip-btn active" id="wqEmbArchiveBtn">📖 عارض أرشيف السريع</button>' : '',
      '  <button type="button" class="chip-btn ' + (archiveEmbed ? '' : 'active') + '" id="wqEmbGoogleBtn">📄 عارض Google PDF</button>',
      '  <a href="' + url + '" target="_blank" rel="noopener" class="chip-btn" style="text-decoration:none;color:#6ee7b7;">🌐 فتح / تنزيل بالمتصفح ↗</a>',
      '</div>',
      '<iframe id="wqOnlinePdfFrame" src="' + defaultSrc + '" style="width:100%;height:78vh;border:none;border-radius:12px;background:#fff;" allowfullscreen></iframe>'
    ].join("");

    const ifr = document.getElementById("wqOnlinePdfFrame");
    const bArc = document.getElementById("wqEmbArchiveBtn");
    const bGoo = document.getElementById("wqEmbGoogleBtn");
    bArc?.addEventListener("click", () => {
      if (ifr) ifr.src = archiveEmbed;
      bArc.classList.add("active");
      bGoo?.classList.remove("active");
    });
    bGoo?.addEventListener("click", () => {
      if (ifr) ifr.src = googleEmbed;
      bGoo.classList.add("active");
      bArc?.classList.remove("active");
    });
  }

  async function openPdfInViewer(blobOrUrl, title, metaOpt = {}) {
    document.getElementById("wqPdfModalTitle").textContent = title || "قارئ الكتاب PDF";
    document.getElementById("wqPdfReaderModal").classList.remove("hidden");
    const statusBar = document.getElementById("wqPdfStatusBar");
    const listEl = document.getElementById("wqPdfCanvasList");
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} activePdfObserver = null; }
    if (activePdfDoc) { try { activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
    if (listEl) listEl.innerHTML = "";

    // 1) الروابط الخارجية الأونلاين: فتح فوري داخل العارض المدمج بدون أي حظر CORS
    const isRemoteHttp = typeof blobOrUrl === "string" && /^https?:\/\//i.test(blobOrUrl) && !blobOrUrl.includes("/__local_pdf__/");
    if (isRemoteHttp) {
      renderOnlineEmbeddedPdf(blobOrUrl, title, metaOpt.identifier || "");
      return;
    }

    // 2) الملفات المحلية الأوفلاين (IndexedDB أو ذاكرة الـ APK): عرض بـ PDF.js بدون Worker خارجي
    if (statusBar) { statusBar.style.display = "block"; statusBar.textContent = "⏳ جاري فتح الكتاب الأوفلاين داخل القارئ المدمج..."; }
    try {
      const pdfjs = await ensurePdfJsLoaded();
      let ab;
      if (typeof blobOrUrl === "string") {
        const resp = await fetch(blobOrUrl);
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        ab = await resp.arrayBuffer();
      } else {
        ab = await blobOrUrl.arrayBuffer();
      }
      // disableWorker: true يضمن العمل 100% داخل Android WebView أوفلاين دون أي خطأ SecurityError
      activePdfDoc = await pdfjs.getDocument({ data: new Uint8Array(ab), disableWorker: true }).promise;
      if (statusBar) statusBar.style.display = "none";
      rebuildPdfPageSlots();
    } catch (err) {
      if (statusBar) {
        statusBar.style.display = "block";
        statusBar.innerHTML = "⚠️ تعذر عرض الملف محلياً (" + esc(err.message || "") + ")<br><small>تأكد من فتح التطبيق مرة مع الإنترنت لتخزين محرك PDF.js أو أعد تحميل الكتاب.</small>";
      }
    }
  }

  function closePdfViewer() {
    document.getElementById("wqPdfReaderModal")?.classList.add("hidden");
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} activePdfObserver = null; }
    if (activePdfDoc) { try { activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
    const listEl = document.getElementById("wqPdfCanvasList");
    if (listEl) listEl.innerHTML = "";
    if (activePdfBlobUrl) { URL.revokeObjectURL(activePdfBlobUrl); activePdfBlobUrl = null; }
  }

  async function fetchArchivePdfsForBook(bookTitle) {
    const cleanQ = cleanBookTitleForSearch(bookTitle).split(/\s+/).slice(0, 5).join(" ");
    const api = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent("(" + cleanQ + ") AND mediatype:texts") + "&fl[]=identifier&fl[]=title&rows=6&output=json";
    const r = await fetch(api);
    if (!r.ok) return [];
    const j = await r.json();
    const docs = j?.response?.docs || [];
    const results = [];
    for (const d of docs.slice(0, 4)) {
      try {
        const mr = await fetch("https://archive.org/metadata/" + encodeURIComponent(d.identifier) + "/files");
        if (!mr.ok) continue;
        const mj = await mr.json();
        const pdfs = (mj.result || []).filter((f) => f.name && f.name.toLowerCase().endsWith(".pdf") && !f.name.toLowerCase().includes("_text.pdf"));
        pdfs.slice(0, 3).forEach((f) => {
          const mb = f.size ? (Number(f.size) / (1024 * 1024)).toFixed(1) + " MB" : "";
          results.push({
            identifier: d.identifier,
            title: (d.title || cleanQ) + (pdfs.length > 1 ? (" — " + f.name.replace(/\.pdf$/i, "")) : ""),
            size: mb,
            url: "https://archive.org/download/" + encodeURIComponent(d.identifier) + "/" + encodeURIComponent(f.name)
          });
        });
        if (results.length >= 6) break;
      } catch {}
    }
    return results;
  }

  async function openSmartPdfPicker(book) {
    if (!book) return;
    if (nativeSavedPdfIds.has(book.id)) {
      openPdfInViewer("https://localhost/__local_pdf__/" + book.id + ".pdf", book.title);
      return;
    }
    const localRec = await getLocalPdf(book.id);
    if (localRec?.blob) {
      openPdfInViewer(localRec.blob, book.title);
      return;
    }

    let modal = document.getElementById("wqSmartPdfModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "wqSmartPdfModal";
      modal.className = "modal-backdrop hidden";
      modal.innerHTML = [
        '<div class="modal-card" style="max-width:520px;">',
        '  <div class="modal-head" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">',
        '    <h3 id="wqSmartTitle" style="font-family:\'Amiri\',serif;color:var(--gold);font-size:19px;">جلب ملفات PDF</h3>',
        '    <button type="button" class="round-btn" id="closeWqSmartModal">✕</button>',
        '  </div>',
        '  <div id="wqSmartBody" style="display:flex;flex-direction:column;gap:8px;max-height:58vh;overflow-y:auto;margin-top:10px;"></div>',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);">',
        '    <a id="wqSmartExtLink" href="#" target="_blank" rel="noopener" class="act-btn" style="text-decoration:none;flex:1;justify-content:center;">🌐 فتح صفحة الوقفية ↗</a>',
        '    <button type="button" id="wqSmartAttachBtn" class="act-btn primary" style="flex:1;justify-content:center;">📁 ربط PDF من جهازك</button>',
        '  </div>',
        '</div>'
      ].join("");
      document.body.appendChild(modal);
      document.getElementById("closeWqSmartModal")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
    }

    document.getElementById("wqSmartTitle").textContent = "📕 " + book.title;
    document.getElementById("wqSmartExtLink").href = buildWaqfeyaUrl(book.title);
    document.getElementById("wqSmartAttachBtn").onclick = () => {
      modal.classList.add("hidden");
      pendingUploadBookId = book.id;
      document.getElementById("wqPdfFileInput")?.click();
    };
    const bodyEl = document.getElementById("wqSmartBody");
    bodyEl.innerHTML = '<div style="text-align:center;padding:24px;color:var(--gold);font-size:13px;">⏳ جاري البحث عن نسخ PDF المباشرة من المكتبة الوقفية وأرشيف الإنترنت...</div>';
    modal.classList.remove("hidden");

    try {
      const files = await fetchArchivePdfsForBook(book.title);
      if (!files.length) {
        bodyEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px;line-height:1.8;">لم يتم العثور على رابط مباشر تلقائياً — اضغط «🌐 فتح صفحة الوقفية» لتنزيل الكتاب ثم اربطه من جهازك ليفتح أوفلاين دائماً داخل التطبيق.</div>';
        return;
      }
      bodyEl.innerHTML = files.map((f, idx) =>
        '<div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:7px;">' +
          '<div style="font-size:13px;font-weight:700;color:var(--text);">' + esc(f.title) + (f.size ? (' <span style="color:#6ee7b7;font-size:11px;">(' + f.size + ')</span>') : '') + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="act-btn primary" data-sm-read="' + idx + '" style="flex:1;justify-content:center;">📖 قراءة الآن داخل التطبيق</button>' +
            '<button type="button" class="act-btn" data-sm-dl="' + idx + '" style="flex:1;justify-content:center;border-color:rgba(16,185,129,0.5);color:#6ee7b7;">⬇️ تحميل وحفظ أوفلاين</button>' +
          '</div>' +
        '</div>'
      ).join("");

      bodyEl.querySelectorAll("[data-sm-read]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = files[Number(btn.dataset.smRead)];
          modal.classList.add("hidden");
          openPdfInViewer(item.url, book.title, { identifier: item.identifier });
        });
      });

      bodyEl.querySelectorAll("[data-sm-dl]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = files[Number(btn.dataset.smDl)];
          btn.disabled = true;
          btn.textContent = "⏳ جاري التحميل والحفظ أوفلاين...";
          const otaPlugin = getOtaPdfPlugin();
          if (otaPlugin && typeof otaPlugin.downloadPdf === "function") {
            try {
              const res = await otaPlugin.downloadPdf({ bookId: book.id, url: item.url });
              await renderWaqfeyaGrid();
              modal.classList.add("hidden");
              openPdfInViewer(res.localUrl || ("https://localhost/__local_pdf__/" + book.id + ".pdf"), book.title);
              return;
            } catch (err) {
              btn.disabled = false;
              btn.textContent = "⚠️ تعذر التنزيل المباشر — اضغط للقراءة";
              return;
            }
          }
          try {
            const resp = await fetch(item.url);
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            const blob = await resp.blob();
            const pdfFile = new File([blob], book.id + ".pdf", { type: "application/pdf" });
            await saveLocalPdf(book.id, pdfFile);
            await renderWaqfeyaGrid();
            modal.classList.add("hidden");
            openPdfInViewer(pdfFile, book.title);
          } catch {
            btn.disabled = false;
            btn.textContent = "🌐 فتح رابط التنزيل المباشر ↗";
            window.open(item.url, "_blank", "noopener");
          }
        });
      });
    } catch {
      bodyEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px;">تأكد من الاتصال بالإنترنت للبحث عن نسخ PDF المباشرة، أو اربط ملف PDF من جهازك.</div>';
    }
  }

  async function renderWaqfeyaGrid() {
    const keys = await getAllLocalPdfKeys();
    nativeSavedPdfIds = new Set();
    try {
      const otaPlug = getOtaPdfPlugin();
      if (otaPlug && typeof otaPlug.listLocalPdfs === "function") {
        const res = await otaPlug.listLocalPdfs();
        (res?.ids || []).forEach((id) => nativeSavedPdfIds.add(id));
      }
    } catch {}
    savedPdfIds = new Set([...keys, ...nativeSavedPdfIds]);

    const rawQ = (document.getElementById("wqSearchInput")?.value || "").trim();
    const q = normAr(rawQ);
    const grid = document.getElementById("wqBooksGrid");
    const countBar = document.getElementById("wqCountBar");

    const levelWeight = { core: 1, mid: 2, ref: 3 };
    let list = WAQFEYA_BOOKS.filter((b) => {
      if (activeCat !== "all" && b.cat !== activeCat) return false;
      if (activeLevel !== "all" && b.level !== activeLevel) return false;
      if (q && !normAr(`${b.title} ${b.author} ${b.desc} ${CATS[b.cat]?.label || ""}`).includes(q)) return false;
      return true;
    });

    list.sort((a, b) => {
      if (activeCat === "all") {
        const lw = (levelWeight[a.level] || 9) - (levelWeight[b.level] || 9);
        if (lw !== 0) return lw;
      }
      return a.rank - b.rank;
    });

    countBar.innerHTML = `
      <span>المعروض: <strong style="color:var(--gold);">${list.length}</strong> كتاب (مرتّب بالأهم فالأهم)</span>
      <span>المحفوظ أوفلاين PDF داخل جهازك: <strong style="color:#34d399;">${savedPdfIds.size}</strong> كتاب</span>
    `;

    if (!list.length) {
      grid.innerHTML = `
        <div class="loading-box" style="grid-column:1 / -1;">
          <p style="color:var(--gold); font-size:15px;">لم نجد «${esc(rawQ)}» في القائمة المختارة — يمكنك البحث عنه مباشرة في المكتبة الوقفية كلها!</p>
          <a href="${buildWaqfeyaUrl(rawQ)}" target="_blank" rel="noopener" class="chip-btn active" style="text-decoration:none; padding:8px 18px; height:auto;">🔎 ابحث عن «${esc(rawQ)}» في الوقفية PDF ↗</a>
        </div>`;
      return;
    }

    grid.innerHTML = list.map((b, idx) => {
      const catInfo = CATS[b.cat] || { label: "", ico: "📕" };
      const hasLocal = savedPdfIds.has(b.id);
      const lvlTxt = b.level === "core" ? "⭐ أساسي (الأهم)" : (b.level === "mid" ? "📘 متوسط" : "🏛️ موسوعي");
      return `
        <article class="wq-book-card ${b.level === "core" ? "is-core" : ""}">
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px; min-width:0;">
              <span class="wq-rank-badge" title="الترتيب حسب الأهمية">#${idx + 1}</span>
              <div style="min-width:0;">
                <div style="font-family:'Amiri',serif; font-size:18.5px; font-weight:700; color:var(--text); line-height:1.35;">${esc(b.title)}</div>
                <div style="font-size:11.5px; color:var(--muted); margin-top:2px;">✍️ ${esc(b.author)} • ${esc(b.vols)}</div>
              </div>
            </div>
            <span class="wq-level-tag ${b.level === "core" ? "core" : ""}">${lvlTxt}</span>
          </div>

          <p style="font-size:12.5px; color:var(--muted); line-height:1.72;">${esc(b.desc)}</p>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; padding-top:8px; border-top:1px solid rgba(255,255,255,0.07);">
            <span class="dept-pill-mini">${catInfo.ico} ${catInfo.label}</span>
            <div style="display:flex; gap:5px; flex-wrap:wrap;">
              <button type="button" class="act-btn primary" data-wq-smart-pdf="${b.id}">📕 فتح / تحميل PDF</button>
              <a href="${buildShamelaUrl(b.title)}" target="_blank" rel="noopener" class="act-btn" style="text-decoration:none;">📖 قراءة نصية ↗</a>
              ${hasLocal
                ? `<button type="button" class="act-btn" style="background:rgba(16,185,129,0.18); border-color:#10b981; color:#34d399;" data-wq-open-local="${b.id}">📂 اقرأه أوفلاين ✓</button>
                   <button type="button" class="act-btn" style="color:var(--danger);" data-wq-del-local="${b.id}" title="حذف النسخة المحفوظة">🗑️</button>`
                : `<button type="button" class="act-btn" data-wq-attach-pdf="${b.id}" title="بعد تنزيل PDF من الوقفية، اربطه هنا لقراءته أوفلاين داخل المنصة">📥 حفظ PDF أوفلاين</button>`}
            </div>
          </div>
        </article>`;
    }).join("");

    grid.querySelectorAll("[data-wq-smart-pdf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const meta = WAQFEYA_BOOKS.find((x) => x.id === btn.dataset.wqSmartPdf);
        if (meta) openSmartPdfPicker(meta);
      });
    });

    grid.querySelectorAll("[data-wq-attach-pdf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pendingUploadBookId = btn.dataset.wqAttachPdf;
        document.getElementById("wqPdfFileInput")?.click();
      });
    });

    grid.querySelectorAll("[data-wq-open-local]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const bid = btn.dataset.wqOpenLocal;
        const meta = WAQFEYA_BOOKS.find((x) => x.id === bid);
        if (nativeSavedPdfIds.has(bid)) {
          openPdfInViewer("https://localhost/__local_pdf__/" + bid + ".pdf", meta?.title || bid);
          return;
        }
        const rec = await getLocalPdf(bid);
        if (rec?.blob) openPdfInViewer(rec.blob, meta?.title || rec.name);
        else alert("لم يتم العثور على الملف المحفوظ.");
      });
    });

    grid.querySelectorAll("[data-wq-del-local]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("هل تريد حذف نسخة الـ PDF المحفوظة لهذا الكتاب لتوفير المساحة؟")) return;
        const bid = btn.dataset.wqDelLocal;
        await delLocalPdf(bid);
        try { await getOtaPdfPlugin()?.deleteLocalPdf?.({ bookId: bid }); } catch {}
        renderWaqfeyaGrid();
      });
    });
  }

  function openWaqfeyaSection() {
    if (typeof window.showView === "function") {
      window.showView("waqfeyaView");
    } else {
      ["homeView", "bookView", "favoritesView", "islamhouseView", "waqfeyaView"].forEach((id) => {
        document.getElementById(id)?.classList.toggle("hidden", id !== "waqfeyaView");
      });
    }
    renderWaqfeyaGrid();
  }

  function bindWaqfeyaEvents() {
    document.getElementById("btnBackFromWaqfeya")?.addEventListener("click", () => {
      if (typeof window.showView === "function") window.showView("homeView");
      else {
        document.getElementById("waqfeyaView")?.classList.add("hidden");
        document.getElementById("homeView")?.classList.remove("hidden");
      }
    });

    document.querySelectorAll("#wqCatTabs [data-wqcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.wqcat;
        document.querySelectorAll("#wqCatTabs [data-wqcat]").forEach((b) => b.classList.toggle("active", b === btn));
        renderWaqfeyaGrid();
      });
    });

    document.getElementById("wqLevelSelect")?.addEventListener("change", (e) => {
      activeLevel = e.target.value;
      renderWaqfeyaGrid();
    });

    let deb = null;
    document.getElementById("wqSearchInput")?.addEventListener("input", () => {
      clearTimeout(deb);
      deb = setTimeout(renderWaqfeyaGrid, 180);
    });

    document.getElementById("btnSearchWaqfeyaLive")?.addEventListener("click", () => {
      const q = (document.getElementById("wqSearchInput")?.value || "").trim();
      if (!q) window.open("https://waqfeya.net/", "_blank", "noopener");
      else window.open(buildWaqfeyaDirectPdfSearch(q), "_blank", "noopener");
    });

    document.getElementById("btnOpenAnyLocalPdf")?.addEventListener("click", () => {
      pendingUploadBookId = "__quick_view__";
      document.getElementById("wqPdfFileInput")?.click();
    });

    document.getElementById("wqPdfFileInput")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      if (pendingUploadBookId === "__quick_view__") {
        openPdfInViewer(file, file.name.replace(/\.pdf$/i, ""));
        return;
      }
      if (pendingUploadBookId) {
        const meta = WAQFEYA_BOOKS.find((x) => x.id === pendingUploadBookId);
        try {
          await saveLocalPdf(pendingUploadBookId, file);
          await renderWaqfeyaGrid();
          openPdfInViewer(file, meta?.title || file.name);
        } catch (err) {
          alert("تعذر حفظ ملف PDF محلياً: " + err.message);
        }
      }
    });

    document.getElementById("btnCloseWqPdfModal")?.addEventListener("click", closePdfViewer);
    document.getElementById("btnWqPdfZoomIn")?.addEventListener("click", () => { activePdfZoom = Math.min(2.2, activePdfZoom + 0.2); rebuildPdfPageSlots(); });
    document.getElementById("btnWqPdfZoomOut")?.addEventListener("click", () => { activePdfZoom = Math.max(0.75, activePdfZoom - 0.2); rebuildPdfPageSlots(); });
    document.querySelectorAll("#wqPdfReaderModal [data-pdfmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrap = document.getElementById("wqPdfFrameWrap");
        wrap.classList.remove("mode-dark", "mode-sepia");
        if (btn.dataset.pdfmode === "dark") wrap.classList.add("mode-dark");
        else if (btn.dataset.pdfmode === "sepia") wrap.classList.add("mode-sepia");
        document.querySelectorAll("#wqPdfReaderModal [data-pdfmode]").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
})();
