// mushaf-qiraat.js — محرك مصاحف القراءات العشر المتواترة (تنزيل مصحف كل رواية أوفلاين + خط مجمع الملك فهد + صوتيات 20 رواية + أصول)
(function () {
  "use strict";

  const QIRAAT_CACHE_KEY = "tilawat_mp3quran_qiraat_v3";
  const QIRAAT_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
  const ACTIVE_RIWAYAH_KEY = "tilawat_active_riwayah_v1";
  const QIRAAT_DB_NAME = "TilawatQiraatMushafsDB";

  // روابط مصاحف الروايات النصية الكاملة (مجمع الملك فهد + فهرس الصفحات) عبر jsDelivr
  const QIRAAT_TEXT_BASE = "https://cdn.jsdelivr.net/gh/TheAbubakrAbu/Quran-Tajweed-Engine@main/data";
  const KFGQPC_FONT_BASE = "https://cdn.jsdelivr.net/gh/thetruetruth/quran-data-kfgqpc@main";

  // ================= 1. قاعدة بيانات القراءات العشر والرواة العشرين =================
  const TEN_QIRAAT = [
    {
      id: "nafi",
      order: 1,
      imam: "نافع المدني",
      city: "المدينة المنورة",
      death: "169 هـ",
      usool: {
        maddMuttasil: "توسط (4 حركات) لقالون، وإشباع (6 حركات) لورش",
        maddMunfasil: "قصر أو توسط لقالون، وإشباع (6 حركات) لورش",
        meemJam: "السكون أو الصلة لقالون، والصلة قبل همز القطع لورش",
        imalah: "الفتح لقالون، والتقليل (بين بين) في ذوات الياء لورش",
        hamz: "تسهيل الهمزة الثانية، ولورش النقل وإبدال الهمز الساكن فاءً",
        idgham: "إظهار عام مع إدغامات محددة في بعض المواضع"
      },
      riwayat: [
        {
          key: "qaloon",
          name: "قالون عن نافع",
          short: "قالون",
          desc: "توسّط أو قصر المنفصل، وتخيير في صلة ميم الجمع (عليهمُ / عليهمْ)، مع تسهيل الهمزتين.",
          hasMushafText: true,
          textSlug: "qaloon",
          fontName: "KFGQPC_Qaloon",
          fontUrl: `${KFGQPC_FONT_BASE}/qaloon/font/qaloon.10.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [],
          match: (n) => n.includes("قالون"),
          fallbacks: [
            { name: "الشيخ محمود خليل الحصري (قالون)", server: "https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/" },
            { name: "الشيخ الدوكالي محمد العالم (قالون)", server: "https://server7.mp3quran.net/dokali/" }
          ]
        },
        {
          key: "warsh",
          name: "ورش عن نافع",
          short: "ورش",
          desc: "إشباع المتصل والمنفصل (6 حركات)، مد البدل (2-4-6)، نقل حركة الهمز، تقليل ذوات الياء، وترقيق الراءات وتغليظ اللامات.",
          hasMushafText: true,
          textSlug: "warsh",
          fontName: "KFGQPC_Warsh",
          fontUrl: `${KFGQPC_FONT_BASE}/warsh/font/warsh.10.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [
            { name: "الشيخ إبراهيم الدوسري (ورش)", folder: "warsh/warsh_ibrahim_aldosary_128kbps" },
            { name: "الشيخ عبد الباسط عبد الصمد (ورش)", folder: "warsh/warsh_Abdul_Basit_128kbps" },
            { name: "الشيخ ياسين الجزائري (ورش)", folder: "warsh/warsh_yassin_al_jazaery_64kbps" }
          ],
          match: (n) => n.includes("ورش"),
          fallbacks: [
            { name: "الشيخ محمود خليل الحصري (ورش)", server: "https://server13.mp3quran.net/husr/Rewayat-Warsh-A-n-Nafi/" }
          ]
        }
      ]
    },
    {
      id: "ibn_kathir",
      order: 2,
      imam: "ابن كثير المكي",
      city: "مكة المكرمة",
      death: "120 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "القصر (حركتان) قولاً واحداً",
        meemJam: "صلة ميم الجمع بواو لفظية مطلقاً قبل المتحرك (عليهمُو)",
        imalah: "الفتح الخالص (لا إمالة ولا تقليل)",
        hamz: "تسهيل الهمزة الثانية من الهمزتين من كلمة، وله أحكام خاصة في كلمتين",
        idgham: "صلة هاء الكناية قبل الساكن أيضاً (فيهِ هدى → فيهِي هدى)"
      },
      riwayat: [
        {
          key: "bazzi",
          name: "البزي عن ابن كثير",
          short: "البزي",
          desc: "قصر المنفصل، صلة ميم الجمع وهاء الكناية، وتشديد التاء في نحو (تَنَزَّلُ) وصلاً، وتسهيل الهمزة الثانية.",
          hasMushafText: true,
          textSlug: "buzzi",
          fontName: "KFGQPC_Bazzi",
          fontUrl: `${KFGQPC_FONT_BASE}/bazzi/font/bazzi.7.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [],
          match: (n) => n.includes("بزي") || (n.includes("ابن كثير") && !n.includes("قنبل")),
          fallbacks: []
        },
        {
          key: "qunbul",
          name: "قنبل عن ابن كثير",
          short: "قنبل",
          desc: "قصر المنفصل، صلة ميم الجمع وهاء الكناية، وإبدال الصاد سيناً في (السراط) و(يبسط).",
          hasMushafText: true,
          textSlug: "qunbul",
          fontName: "KFGQPC_Qumbul",
          fontUrl: `${KFGQPC_FONT_BASE}/qumbul/font/qumbul.7.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [],
          match: (n) => n.includes("قنبل") || (n.includes("ابن كثير") && !n.includes("بزي")),
          fallbacks: []
        }
      ]
    },
    {
      id: "abu_amr",
      order: 3,
      imam: "أبو عمرو البصري",
      city: "البصرة",
      death: "154 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "القصر (حركتان) وللدوري وجه التوسط (4)",
        meemJam: "السكون (وكسر الميم قبل الساكن إذا سبقها هاء مكسورة)",
        imalah: "إمالة الألفات الواقعة قبل راء متطرفة مكسورة، وتقليل رؤوس آي فَعلى",
        hamz: "تسهيل الهمزتين مع الإدخال، وللسوسي إبدال كل همز ساكن حرف مد",
        idgham: "للسوسي الإدغام الكبير (إدغام المتحرك في مثله أو مقاربه)"
      },
      riwayat: [
        {
          key: "duri_abu_amr",
          name: "الدوري عن أبي عمرو",
          short: "الدوري",
          desc: "قصر أو توسط المنفصل، الإمالة في نحو (النارِ، الكافرين)، وتسهيل الهمزتين مع الإدخال.",
          hasMushafText: true,
          textSlug: "duri",
          fontName: "KFGQPC_Doori",
          fontUrl: `${KFGQPC_FONT_BASE}/doori/font/doori.9.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [],
          match: (n) => (n.includes("دوري") && n.includes("عمرو")) || (n.includes("ابي عمرو") && !n.includes("سوسي")),
          fallbacks: [
            { name: "الشيخ محمود خليل الحصري (الدوري عن أبي عمرو)", server: "https://server13.mp3quran.net/husr/Rewayat-Aldori-A-n-Abi-Amr/" }
          ]
        },
        {
          key: "susi",
          name: "السوسي عن أبي عمرو",
          short: "السوسي",
          desc: "قصر المنفصل، الإدغام الكبير الشهير (الرحيمِ مالك → الرحيمّالك)، وإبدال الهمز الساكن (مومنون، يامرون).",
          hasMushafText: true,
          textSlug: "susi",
          fontName: "KFGQPC_Soosi",
          fontUrl: `${KFGQPC_FONT_BASE}/soosi/font/soosi.9.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [],
          match: (n) => n.includes("سوسي"),
          fallbacks: [
            { name: "الشيخ عبد الرشيد صوفي (السوسي)", server: "https://server16.mp3quran.net/soufi/Rewayat-Assosi-A-n-Abi-Amr/" }
          ]
        }
      ]
    },
    {
      id: "ibn_amir",
      order: 4,
      imam: "ابن عامر الشامي",
      city: "دمشق (الشام)",
      death: "118 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "التوسط (4 حركات)",
        meemJam: "السكون",
        imalah: "إمالة فواتح السور (حى طهر) وبعض الأفعال لابن ذكوان مثل (جاء، شاء، زاد)",
        hamz: "لهشام تسهيل الهمز المتطرف وقفاً، وإدخال ألف في الهمزتين من كلمة",
        idgham: "إدغام الذال في التاء وبعض حروف (إذ، قد، تاء التأنيث، هل وبل)"
      },
      riwayat: [
        {
          key: "hisham",
          name: "هشام عن ابن عامر",
          short: "هشام",
          desc: "توسط المتصل والمنفصل، تخفيف الهمز المتطرف عند الوقف، وإدغامات (قد، إذ، تاء التأنيث).",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("هشام") || (n.includes("ابن عامر") && !n.includes("ذكوان")),
          fallbacks: []
        },
        {
          key: "ibn_dhakwan",
          name: "ابن ذكوان عن ابن عامر",
          short: "ابن ذكوان",
          desc: "توسط المتصل والمنفصل، إمالة (جاء، شاء، زاد، خاب، طاب)، وتحقيق الهمزتين.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("ذكوان"),
          fallbacks: []
        }
      ]
    },
    {
      id: "asim",
      order: 5,
      imam: "عاصم الكوفي",
      city: "الكوفة",
      death: "127 هـ",
      usool: {
        maddMuttasil: "التوسط (4 أو 5 حركات)",
        maddMunfasil: "التوسط (4 أو 5 حركات)",
        meemJam: "السكون",
        imalah: "الفتح إلا في (مجرىها) لحفص، ولشعبة إمالة فواتح (حي طهر) و(رمى، أعمى)",
        hamz: "التحقيق في الهمزتين والهمز المفرد إلا مواضع يسيرة",
        idgham: "الإظهار في أغلب المواضع مع أحكام النون الساكنة والتنوين"
      },
      riwayat: [
        {
          key: "hafs",
          name: "حفص عن عاصم",
          short: "حفص",
          desc: "الرواية الأساسية للمصحف (مصحف المدينة المنورة الأصلي QCF V2)؛ تحقيق الهمز، توسط المدين، والسكتات الأربع.",
          isDefaultHafs: true,
          hasMushafText: true,
          everyAyah: [
            { name: "الشيخ محمد صديق المنشاوي (حفص)", folder: "Minshawy_Murattal_128kbps" },
            { name: "الشيخ محمود خليل الحصري (حفص)", folder: "Husary_128kbps" },
            { name: "الشيخ عبد الباسط عبد الصمد (حفص)", folder: "Abdul_Basit_Murattal_192kbps" },
            { name: "الشيخ مشاري راشد العفاسي (حفص)", folder: "Alafasy_128kbps" },
            { name: "الشيخ ياسر الدوسري (حفص)", folder: "Yasser_Ad-Dussary_128kbps" }
          ],
          match: (n) => n.includes("حفص"),
          fallbacks: []
        },
        {
          key: "shubah",
          name: "شعبة عن عاصم",
          short: "شعبة",
          desc: "توافق حفصاً في أكثر الأصول وتختلف في فرش كلمات مثل (بيوت ← بِيوت، رضوان ← رُضوان) وإمالة (رمى).",
          hasMushafText: true,
          textSlug: "shubah",
          fontName: "KFGQPC_Shouba",
          fontUrl: `${KFGQPC_FONT_BASE}/shouba/font/shouba.8.woff2`,
          approxSize: "1.6 MB",
          everyAyah: [],
          match: (n) => n.includes("شعبه"),
          fallbacks: [
            { name: "الشيخ عبد الرشيد صوفي (شعبة عن عاصم)", server: "https://server16.mp3quran.net/soufi/Rewayat-Sho-bah-A-n-Asim/" }
          ]
        }
      ]
    },
    {
      id: "hamzah",
      order: 6,
      imam: "حمزة الكوفي",
      city: "الكوفة",
      death: "156 هـ",
      usool: {
        maddMuttasil: "الإشباع (6 حركات)",
        maddMunfasil: "الإشباع (6 حركات)",
        meemJam: "السكون (وضم الهاء في عليهمُ وإليهمُ ولديهمُ)",
        imalah: "الإمالة الكبرى في ذوات الياء وبعض الأفعال (جاء، شاء، زاد، خاب)",
        hamz: "تخفيف كل همز متوسط أو متطرف عند الوقف، والسكت على (أل) والمفصول لخلف",
        idgham: "إدغام النون الساكنة والتنوين في الواو والياء بغير غنة لخلف، وبغنة لخلاد"
      },
      riwayat: [
        {
          key: "khalaf_hamza",
          name: "خلف عن حمزة",
          short: "خلف عن حمزة",
          desc: "إشباع المدين (6 حركات)، ترك الغنة في الواو والياء، السكت على (أل) و(شيء)، والإمالة الكبرى.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("خلف عن حمزه") || (n.includes("خلف") && n.includes("حمزه")),
          fallbacks: [
            { name: "الشيخ عبد الرشيد صوفي (خلف عن حمزة)", server: "https://server16.mp3quran.net/soufi/Rewayat-Khalaf-A-n-Hamzah/" }
          ]
        },
        {
          key: "khallad",
          name: "خلاد عن حمزة",
          short: "خلاد",
          desc: "إشباع المدين، إثبات الغنة في الواو والياء، الإمالة الكبرى، وتخفيف الهمز وقفاً.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("خلاد"),
          fallbacks: []
        }
      ]
    },
    {
      id: "kisai",
      order: 7,
      imam: "الكسائي الكوفي",
      city: "الكوفة",
      death: "189 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "التوسط (4 حركات)",
        meemJam: "السكون",
        imalah: "الإمالة الكبرى في ذوات الياء، وإمالة هاء التأنيث وما قبلها عند الوقف (رحمِة)",
        hamz: "التحقيق في الهمزتين والمفرد",
        idgham: "إدغامات واسعة في (إذ، قد، تاء التأنيث، هل وبل) واللام في بعض الحروف"
      },
      riwayat: [
        {
          key: "abu_harith",
          name: "أبو الحارث عن الكسائي",
          short: "أبو الحارث",
          desc: "توسط المدين، إمالة ذوات الياء وإمالة ما قبل هاء التأنيث وقفاً، مع إدغامات (إذ وقد وهل).",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("حارث") || (n.includes("كسائي") && !n.includes("دوري")),
          fallbacks: []
        },
        {
          key: "duri_kisai",
          name: "الدوري عن الكسائي",
          short: "الدوري",
          desc: "أشهر روايات الكسائي؛ إمالة ذوات الياء وإمالة ما قبل هاء التأنيث وقفاً وإمالة (النارِ، الأبرارِ).",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("دوري") && n.includes("كسائي"),
          fallbacks: [
            { name: "الشيخ عبد الرشيد صوفي (الدوري عن الكسائي)", server: "https://server16.mp3quran.net/soufi/Rewayat-Aldori-A-n-Al-Kisai/" }
          ]
        }
      ]
    },
    {
      id: "abu_jafar",
      order: 8,
      imam: "أبو جعفر المدني",
      city: "المدينة المنورة",
      death: "130 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "القصر (حركتان)",
        meemJam: "صلة ميم الجمع مطلقاً (عليهمُو، أنعمتَ عليهمُو)",
        imalah: "الفتح الخالص (لا إمالة ولا تقليل)",
        hamz: "إبدال كل همز ساكن حرف مد مطلقاً، والسكت اللطيف على حروف فواتح السور (الـم)",
        idgham: "إخفاء النون الساكنة والتنوين عند الغين والخاء"
      },
      riwayat: [
        {
          key: "ibn_wardan",
          name: "ابن وردان عن أبي جعفر",
          short: "ابن وردان",
          desc: "قصر المنفصل، صلة ميم الجمع، إبدال الهمز الساكن، إخفاء النون عند الغين والخاء، والسكت على حروف الفواتح.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("وردان") || (n.includes("جعفر") && !n.includes("جماز")),
          fallbacks: []
        },
        {
          key: "ibn_jammaz",
          name: "ابن جماز عن أبي جعفر",
          short: "ابن جماز",
          desc: "يوافق ابن وردان في الأصول (قصر المنفصل، صلة ميم الجمع، إبدال الهمز، السكت على الفواتح) مع فروق فرشيّة يسيرة.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("جماز") || (n.includes("جعفر") && !n.includes("وردان")),
          fallbacks: []
        }
      ]
    },
    {
      id: "yaqub",
      order: 9,
      imam: "يعقوب الحضرمي",
      city: "البصرة",
      death: "205 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "القصر (حركتان)",
        meemJam: "ضم الهاء في ضمير الجمع بعد ياء ساكنة (عليهُم، فيهُم، إليهُم)",
        imalah: "الفتح الخالص، وإثبات هاء السكت وقفاً في نحو (العالمينَهْ، هُوَهْ، هِيَهْ)",
        hamz: "تسهيل الهمزة الثانية لرويس، وتحقيقها لروح",
        idgham: "لرويس بعض الإدغامات الكبيرة في المثلين مثل (الصاحبِ بالجنب)"
      },
      riwayat: [
        {
          key: "ruways",
          name: "رويس عن يعقوب",
          short: "رويس",
          desc: "قصر المنفصل، ضم الهاء في (عليهُم وإليهُم)، تسهيل الهمزة الثانية، وإثبات هاء السكت وقفاً في بعض المواضع.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("رويس") || (n.includes("يعقوب") && !n.includes("روح")),
          fallbacks: []
        },
        {
          key: "rawh",
          name: "روح عن يعقوب",
          short: "روح",
          desc: "قصر المنفصل، ضم الهاء بعد الياء الساكنة، تحقيق الهمزتين، ووضوح المخارج بدون إمالة.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("روح") && (n.includes("يعقوب") || n.includes("حضرمي") || n.includes("رويس")),
          fallbacks: []
        }
      ]
    },
    {
      id: "khalaf_10",
      order: 10,
      imam: "خلف العاشر",
      city: "بغداد (الكوفية)",
      death: "229 هـ",
      usool: {
        maddMuttasil: "التوسط (4 حركات)",
        maddMunfasil: "التوسط (4 حركات)",
        meemJam: "السكون",
        imalah: "الإمالة الكبرى في ذوات الياء (دون إمالة هاء التأنيث)",
        hamz: "التحقيق في الهمزتين والهمز المفرد، ولإدريس وجه السكت على (أل) و(شيء)",
        idgham: "إدغام النون في الواو والياء بغير غنة كروايته عن حمزة"
      },
      riwayat: [
        {
          key: "ishaq",
          name: "إسحاق الوراق عن خلف العاشر",
          short: "إسحاق",
          desc: "توسط المدين، الإمالة في ذوات الياء، ترك الغنة في الواو والياء، وتحقيق الهمز دون سكت.",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("اسحاق") || n.includes("خلف العاشر"),
          fallbacks: []
        },
        {
          key: "idris",
          name: "إدريس الحداد عن خلف العاشر",
          short: "إدريس",
          desc: "توسط المدين، الإمالة في ذوات الياء، ترك الغنة في الواو والياء، مع وجه السكت على (أل) و(شيء).",
          hasMushafText: false,
          everyAyah: [],
          match: (n) => n.includes("ادريس") || n.includes("خلف العاشر"),
          fallbacks: []
        }
      ]
    }
  ];

  function findRiwayahByKey(key) {
    for (const q of TEN_QIRAAT) {
      const rw = q.riwayat.find((r) => r.key === key);
      if (rw) return { qiraah: q, riwayah: rw };
    }
    return null;
  }

  // ================= 2. قاعدة بيانات IndexedDB لتنزيل وحفظ مصاحف الروايات أوفلاين =================
  let qDbPromise = null;
  function openQiraatDB() {
    if (qDbPromise) return qDbPromise;
    qDbPromise = new Promise((resolve) => {
      if (!("indexedDB" in window)) return resolve(null);
      const timer = setTimeout(() => resolve(null), 1500);
      try {
        const req = indexedDB.open(QIRAAT_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("mushafs")) db.createObjectStore("mushafs");
        };
        req.onsuccess = () => { clearTimeout(timer); resolve(req.result); };
        req.onerror = () => { clearTimeout(timer); resolve(null); };
      } catch { clearTimeout(timer); resolve(null); }
    });
    return qDbPromise;
  }

  async function qDbGet(key) {
    try {
      const db = await openQiraatDB();
      if (!db) return null;
      return await new Promise((res) => {
        const r = db.transaction("mushafs", "readonly").objectStore("mushafs").get(key);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => res(null);
      });
    } catch { return null; }
  }

  async function qDbPut(key, val) {
    try {
      const db = await openQiraatDB();
      if (!db) return;
      await new Promise((res) => {
        const tx = db.transaction("mushafs", "readwrite");
        tx.objectStore("mushafs").put(val, key);
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    } catch {}
  }

  async function qDbDelete(key) {
    try {
      const db = await openQiraatDB();
      if (!db) return;
      await new Promise((res) => {
        const tx = db.transaction("mushafs", "readwrite");
        tx.objectStore("mushafs").delete(key);
        tx.oncomplete = () => res();
        tx.onerror = () => res();
      });
    } catch {}
  }

  async function qDbKeys() {
    try {
      const db = await openQiraatDB();
      if (!db) return [];
      return await new Promise((res) => {
        const r = db.transaction("mushafs", "readonly").objectStore("mushafs").getAllKeys();
        r.onsuccess = () => res(r.result || []);
        r.onerror = () => res([]);
      });
    } catch { return []; }
  }

  // ================= 3. تنزيل مصحف الرواية (النص الكامل + خط مجمع الملك فهد) =================
  const loadedMushafMem = new Map();
  const loadedFontsSet = new Set();
  let downloadedRiwayatSet = new Set();

  async function loadRiwayahFont(riwayah) {
    if (!riwayah?.fontName || !riwayah?.fontUrl) return false;
    if (loadedFontsSet.has(riwayah.fontName)) return true;
    try {
      let fontBuf = null;
      if (window.isSecureContext && "caches" in window) {
        try {
          const cache = await caches.open("tilawat-mushaf-fonts-v1");
          let res = await cache.match(riwayah.fontUrl);
          if (!res) {
            const fetched = await fetch(riwayah.fontUrl);
            if (fetched.ok) {
              cache.put(riwayah.fontUrl, fetched.clone());
              res = fetched;
            }
          }
          if (res) fontBuf = await res.arrayBuffer();
        } catch {}
      }
      const face = fontBuf
        ? new FontFace(riwayah.fontName, fontBuf)
        : new FontFace(riwayah.fontName, `url(${riwayah.fontUrl})`);
      await Promise.race([face.load(), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000))]);
      document.fonts.add(face);
      loadedFontsSet.add(riwayah.fontName);
      return true;
    } catch {
      return false;
    }
  }

  async function downloadRiwayahMushaf(riwayah, onProgress = () => {}) {
    if (!riwayah || !riwayah.textSlug) throw new Error("المصحف النصي غير متاح لهذه الرواية.");
    onProgress(15, `جاري تنزيل مصحف رواية ${riwayah.short}...`);

    const textUrl = `${QIRAAT_TEXT_BASE}/qiraat/qiraah-${riwayah.textSlug}.json`;
    const res = await fetch(textUrl);
    if (!res.ok) throw new Error("تعذر الاتصال بخادم المصاحف.");
    onProgress(55, `جاري فهرسة الآيات وحفظها أوفلاين...`);
    const textJson = await res.json();

    // تحميل خط الرواية الرسمي (مجمع الملك فهد) مع كاش أوفلاين
    onProgress(78, `جاري تحميل خط رواية ${riwayah.short} الرسمي...`);
    await loadRiwayahFont(riwayah);

    // حفظ مصحف الرواية كاملاً في IndexedDB
    const payload = {
      key: riwayah.key,
      name: riwayah.name,
      short: riwayah.short,
      fontName: riwayah.fontName || "",
      savedAt: Date.now(),
      surahs: textJson
    };
    await qDbPut(riwayah.key, payload);
    loadedMushafMem.set(riwayah.key, payload);
    downloadedRiwayatSet.add(riwayah.key);
    onProgress(100, `تم تنزيل مصحف ${riwayah.short} أوفلاين بنجاح ✓`);
    return payload;
  }

  async function getLoadedRiwayahMushaf(key) {
    if (loadedMushafMem.has(key)) return loadedMushafMem.get(key);
    const saved = await qDbGet(key);
    if (saved && saved.surahs) {
      loadedMushafMem.set(key, saved);
      downloadedRiwayatSet.add(key);
      return saved;
    }
    return null;
  }

  // ================= 4. تفعيل عرض مصحف الرواية المختارة داخل المصحف (طبقة آمنة لا تلمس حفص) =================
  let activeRiwayahKey = localStorage.getItem(ACTIVE_RIWAYAH_KEY) || "hafs";
  let activeRiwayahData = null;

  function toArDigits(n) {
    return String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  }

  async function renderRiwayahIntoPageEl(pageEl) {
    if (!pageEl || activeRiwayahKey === "hafs" || !activeRiwayahData) return;
    const p = Number(pageEl.dataset.page || 0);
    if (!p) return;
    const frame = pageEl.querySelector(".mushaf-page-frame");
    const origBox = pageEl.querySelector(".page-lines-box");
    if (!frame || !origBox) return;

    let rwBox = frame.querySelector(".riwayah-page-box");
    if (!rwBox) {
      rwBox = document.createElement("div");
      rwBox.className = "riwayah-page-box";
      origBox.insertAdjacentElement("afterend", rwBox);
    }

    const sig = `${activeRiwayahKey}_${p}`;
    if (rwBox.dataset.renderedSig === sig) return;

    // جمع مفاتيح الآيات الموجودة في هذه الصفحة من طبقة المصحف الأصلية
    const verseKeys = [];
    const seen = new Set();
    pageEl.querySelectorAll(".qcf-word[data-vkey]").forEach((el) => {
      const k = el.dataset.vkey;
      if (k && !seen.has(k)) { seen.add(k); verseKeys.push(k); }
    });

    if (!verseKeys.length) return;

    const info = findRiwayahByKey(activeRiwayahKey);
    const fontLoaded = info ? loadedFontsSet.has(info.riwayah.fontName) : false;
    const fontStack = fontLoaded
      ? `'${info.riwayah.fontName}', 'Amiri Quran', serif`
      : `'Amiri Quran', 'Amiri', serif`;

    const renderedSurahs = new Set();
    let html = "";

    verseKeys.forEach((vk) => {
      const [sNum, aNum] = vk.split(":").map(Number);
      const surahArr = activeRiwayahData.surahs?.[String(sNum)];
      // البحث عن نص الآية في الرواية (مع معالجة اختلاف عدّ الآيات بين الروايات)
      let rwItem = Array.isArray(surahArr) ? surahArr.find((x) => Number(x.id) === aNum) : null;
      let txt = rwItem?.text || "";
      if (!txt && typeof versesByKey !== "undefined") {
        txt = versesByKey.get(vk)?.text || "";
      }
      if (!txt) return;

      if (aNum === 1 && !renderedSurahs.has(sNum)) {
        renderedSurahs.add(sNum);
        const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((x) => x.n === sNum) : null;
        if (typeof buildOrnamentalBannerSvg === "function") {
          const titleInner = document.documentElement.classList.contains("surah-font-ready")
            ? `<span class="surah-callig-name">surah${String(sNum).padStart(3, "0")}</span>`
            : `سُورَةُ ${sObj ? sObj.name : ""}`;
          html += `<div class="surah-banner-wrap">${buildOrnamentalBannerSvg()}<span class="surah-banner-title">${titleInner}</span></div>`;
        }
        if (sNum !== 1 && sNum !== 9) {
          html += `<div class="bismillah-line">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>`;
        }
      }

      html += `<span class="rw-verse-span" data-rw-vkey="${vk}">${safeEsc(txt)}<span class="rw-ayah-num">${toArDigits(aNum)}</span></span> `;
    });

    rwBox.style.fontFamily = fontStack;
    rwBox.innerHTML = html;
    rwBox.dataset.renderedSig = sig;

    // دعم الضغط المطوّل على الآية لفتح الخيارات والقراءات والريلز
    rwBox.querySelectorAll("[data-rw-vkey]").forEach((el) => {
      let tp = null;
      el.addEventListener("pointerdown", () => {
        tp = setTimeout(() => {
          if (typeof openAyahActionSheet === "function") openAyahActionSheet(el.dataset.rwVkey);
        }, 460);
      });
      el.addEventListener("pointerup", () => clearTimeout(tp));
      el.addEventListener("pointermove", () => clearTimeout(tp));
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        if (typeof openAyahActionSheet === "function") openAyahActionSheet(el.dataset.rwVkey);
      });
      el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (typeof openAyahActionSheet === "function") openAyahActionSheet(el.dataset.rwVkey);
      });
    });
  }

  async function activateRiwayahMushaf(key, silent = false) {
    const app = document.getElementById("mushafApp");
    const banner = document.getElementById("activeRiwayahBanner");
    const hdrBtn = document.getElementById("headerQiraatBtn");

    if (!key || key === "hafs") {
      activeRiwayahKey = "hafs";
      activeRiwayahData = null;
      localStorage.setItem(ACTIVE_RIWAYAH_KEY, "hafs");
      app?.classList.remove("riwayah-active");
      banner?.classList.add("hidden");
      hdrBtn?.classList.remove("rw-on");
      if (hdrBtn) {
        const sp = hdrBtn.querySelector("span");
        if (sp) sp.textContent = "القراءات";
      }
      if (typeof fitAllLoadedPages === "function") requestAnimationFrame(fitAllLoadedPages);
      if (!silent) notify("تمت العودة لمصحف حفص عن عاصم الأصلي ✓");
      return true;
    }

    const found = findRiwayahByKey(key);
    if (!found || !found.riwayah.hasMushafText) {
      if (!silent) notify("هذه الرواية متاحة للاستماع الصوتي ودراسة الأصول.");
      return false;
    }

    const data = await getLoadedRiwayahMushaf(key);
    if (!data) {
      if (!silent) notify(`يرجى تنزيل مصحف رواية ${found.riwayah.short} أولاً للتمكن من فتحه.`);
      return false;
    }

    // إطفاء وضع التجويد والحفظ مؤقتاً لعدم التعارض
    if (typeof window.setTajweedMode === "function") window.setTajweedMode(false, true);
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") setHifzModeActive(false);

    await loadRiwayahFont(found.riwayah);
    activeRiwayahKey = key;
    activeRiwayahData = data;
    localStorage.setItem(ACTIVE_RIWAYAH_KEY, key);

    app?.classList.add("riwayah-active");
    hdrBtn?.classList.add("rw-on");
    if (hdrBtn) {
      const sp = hdrBtn.querySelector("span");
      if (sp) sp.textContent = found.riwayah.short;
    }

    if (banner) {
      document.getElementById("activeRiwayahBannerTxt").textContent = `📖 مصحف برواية ${found.riwayah.name} (أوفلاين ✓)`;
      banner.classList.remove("hidden");
    }

    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => renderRiwayahIntoPageEl(el));
    if (!silent) notify(`📖 تم فتح مصحف رواية ${found.riwayah.name} ✓`);
    return true;
  }

  // ================= 5. أدوات مساعدة + فهرس قراء MP3Quran =================
  function normAr(s = "") {
    return String(s)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function safeEsc(s = "") {
    return typeof escapeHtml === "function"
      ? escapeHtml(s)
      : String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function safeClock(sec) {
    if (typeof formatClock === "function") return formatClock(sec);
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  const ICON_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor" style="width:17px;height:17px;"><path d="M8 5.14v14l11-7-11-7z"/></svg>`;
  const ICON_PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor" style="width:17px;height:17px;"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>`;

  let apiRecitersRaw = null;
  let apiLoadingPromise = null;

  async function ensureQiraatRecitersDirectory() {
    if (apiRecitersRaw) return apiRecitersRaw;
    if (apiLoadingPromise) return apiLoadingPromise;

    apiLoadingPromise = (async () => {
      try {
        const cachedStr = localStorage.getItem(QIRAAT_CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (cached && Array.isArray(cached.items) && Date.now() - (cached.ts || 0) < QIRAAT_CACHE_TTL) {
            apiRecitersRaw = cached.items;
            return apiRecitersRaw;
          }
        }
      } catch {}

      try {
        const fetcher = typeof fetchWithTimeout === "function"
          ? fetchWithTimeout("https://www.mp3quran.net/api/v3/reciters?language=ar", 12000)
          : fetch("https://www.mp3quran.net/api/v3/reciters?language=ar");
        const res = await fetcher;
        if (!res.ok) throw new Error("API status " + res.status);
        const json = await res.json();
        const slim = [];
        (json.reciters || []).forEach((r) => {
          (r.moshaf || []).forEach((m) => {
            if (!m.server || !m.name) return;
            slim.push({
              rn: r.name,
              mn: m.name,
              mnNorm: normAr(m.name),
              srv: m.server.endsWith("/") ? m.server : m.server + "/",
              sl: String(m.surah_list || ""),
              st: Number(m.surah_total || 0)
            });
          });
        });
        apiRecitersRaw = slim;
        try { localStorage.setItem(QIRAAT_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: slim })); } catch {}
        return apiRecitersRaw;
      } catch {
        apiRecitersRaw = [];
        return apiRecitersRaw;
      }
    })();

    const out = await apiLoadingPromise;
    apiLoadingPromise = null;
    return out;
  }

  function hasSurahInList(surahListStr, surahNum) {
    if (!surahListStr) return true;
    return surahListStr.split(",").map((x) => Number(x.trim())).includes(Number(surahNum));
  }

  function getRecitersForRiwayah(riwayah, surahNum, ayahNum) {
    const s3 = String(surahNum).padStart(3, "0");
    const a3 = String(ayahNum).padStart(3, "0");
    const list = [];
    const seenUrls = new Set();

    (riwayah.everyAyah || []).forEach((ea, idx) => {
      const url = `https://everyayah.com/data/${ea.folder}/${s3}${a3}.mp3`;
      seenUrls.add(url);
      list.push({ id: `ea_${riwayah.key}_${idx}`, name: ea.name, moshafLabel: `${riwayah.name} • آية بآية فوري`, mode: "ayah", url });
    });

    if (Array.isArray(apiRecitersRaw) && apiRecitersRaw.length) {
      const matched = apiRecitersRaw
        .filter((item) => riwayah.match(item.mnNorm) && hasSurahInList(item.sl, surahNum))
        .sort((a, b) => b.st - a.st);

      const maxPerRiwayah = riwayah.key === "hafs" ? 12 : 25;
      for (const item of matched) {
        if (list.length >= maxPerRiwayah + (riwayah.everyAyah?.length || 0)) break;
        const url = `${item.srv}${s3}.mp3`;
        if (seenUrls.has(url)) continue;
        seenUrls.add(url);
        list.push({ id: `mp3q_${riwayah.key}_${list.length}`, name: item.rn, moshafLabel: item.mn, mode: "surah", url });
      }
    }

    if (!list.length && Array.isArray(riwayah.fallbacks)) {
      riwayah.fallbacks.forEach((fb, idx) => {
        const url = `${fb.server}${s3}.mp3`;
        if (seenUrls.has(url)) return;
        list.push({ id: `fb_${riwayah.key}_${idx}`, name: fb.name, moshafLabel: riwayah.name, mode: "surah", url });
      });
    }
    return list;
  }

  function analyzeAyahUsool(ayahText, qiraah) {
    const txt = String(ayahText || "");
    const u = qiraah.usool;
    const notes = [];
    const hasMeemJam = /(هم|كم|تم)\s+[\u0621-\u064A]/.test(normAr(txt));
    const hasMaddMuttasil = /[اوي]\u0653?[ءئؤ]|[اوى]\s*ء/.test(txt) || /[ا]\u0653/.test(txt);
    const hasMaddMunfasil = /[اوىي]\s+[أإآا]/.test(txt);
    const hasAlifMaqsura = /[\u0649\u0670]/.test(txt);
    const hasHamz = /[ءأإئؤ]/.test(txt);

    notes.push({ tag: "المد المنفصل", val: u.maddMunfasil, active: hasMaddMunfasil });
    notes.push({ tag: "المد المتصل", val: u.maddMuttasil, active: hasMaddMuttasil });
    if (hasMeemJam) notes.push({ tag: "ميم الجمع بالآية", val: u.meemJam, active: true });
    if (hasAlifMaqsura) notes.push({ tag: "الإمالة والتقليل", val: u.imalah, active: true });
    if (hasHamz) notes.push({ tag: "أحكام الهمز", val: u.hamz, active: true });
    notes.push({ tag: "الإدغام والأداء", val: u.idgham, active: false });
    return notes.slice(0, 5);
  }

  // ================= 6. حقن الـ CSS والواجهة =================
  function injectQiraatStyles() {
    if (document.getElementById("tenQiraatStyles")) return;
    const style = document.createElement("style");
    style.id = "tenQiraatStyles";
    style.textContent = `
      .header-chip-btn.rw-on {
        background: linear-gradient(135deg, #d97706, #92400e) !important;
        border-color: #fbbf24 !important;
        color: #fff !important;
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.45);
      }
      .header-chip-btn.rw-on svg { color: #fff !important; }

      /* طبقة عرض مصحف الرواية المختارة بأمان تام دون المساس بطبقة حفص */
      .mushaf-app.riwayah-active .page-lines-box {
        display: none !important;
      }
      .riwayah-page-box {
        display: none;
        flex: 1;
        overflow-y: auto;
        padding: 8px 10px 16px;
        font-size: calc(clamp(20px, 5.4vw, 28px) * var(--font-scale, 1));
        line-height: 2.22;
        text-align: justify;
        text-align-last: center;
        direction: rtl;
        color: var(--mushaf-text);
      }
      .mushaf-app.riwayah-active .riwayah-page-box {
        display: block;
      }
      .rw-verse-span {
        cursor: pointer;
        border-radius: 6px;
        padding: 1px 2px;
      }
      .rw-verse-span:hover { background: rgba(224, 190, 116, 0.14); }
      .rw-ayah-num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-family: "Amiri", serif;
        font-size: 0.7em;
        color: var(--mushaf-accent);
        margin: 0 4px;
        padding: 0 6px;
        border: 1px solid color-mix(in srgb, var(--mushaf-border) 70%, transparent);
        border-radius: 999px;
        background: color-mix(in srgb, var(--mushaf-border) 12%, transparent);
      }

      /* شريط علوي عائم يخبر القارئ بأي رواية يقرأ الآن + زر العودة لحفص */
      .active-riwayah-banner {
        position: fixed;
        top: calc(108px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 63;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 5px 12px;
        border-radius: 999px;
        background: rgba(7, 21, 16, 0.94);
        border: 1.5px solid var(--gold);
        color: var(--gold);
        font-size: 11.5px;
        font-weight: 700;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        max-width: calc(100% - 20px);
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .controls-hidden .active-riwayah-banner {
        opacity: 0;
        pointer-events: none;
        transform: translateX(-50%) translateY(-18px);
      }
      .active-riwayah-banner button {
        border: none;
        border-radius: 999px;
        padding: 3px 9px;
        font-family: inherit;
        font-size: 10.5px;
        font-weight: 700;
        cursor: pointer;
        background: rgba(255, 255, 255, 0.14);
        color: #fff;
      }

      .qiraat-sheet-card {
        max-width: 600px !important;
        height: 91vh !important;
        max-height: 91vh !important;
      }
      .qiraat-imams-strip {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        padding: 2px 2px 6px;
        scrollbar-width: none;
        flex-shrink: 0;
      }
      .qiraat-imams-strip::-webkit-scrollbar { display: none; }
      .qiraat-imam-chip {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.05);
        color: var(--ui-text);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .qiraat-imam-chip .q-num {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(224, 190, 116, 0.18);
        color: var(--gold);
        font-size: 11px;
        font-weight: 700;
        display: inline-grid;
        place-items: center;
      }
      .qiraat-imam-chip.active {
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #081913;
        border-color: transparent;
      }
      .qiraat-imam-chip.active .q-num { background: rgba(8, 25, 19, 0.22); color: #081913; }

      .qiraat-mushaf-dl-box {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(224, 190, 116, 0.09));
        border: 1.5px solid rgba(16, 185, 129, 0.45);
        border-radius: 15px;
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .qiraat-dl-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .qiraat-dl-cta {
        border: none;
        border-radius: 11px;
        padding: 8px 14px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .qiraat-dl-cta.gold { background: linear-gradient(135deg, #eccd82, #c19442); color: #081913; }
      .qiraat-dl-cta.green { background: linear-gradient(135deg, #10b981, #047857); color: #fff; }
      .qiraat-dl-cta.danger { background: rgba(248, 113, 113, 0.16); color: #fca5a5; border: 1px solid rgba(248, 113, 113, 0.4); }

      .qiraat-info-card {
        background: rgba(0, 0, 0, 0.28);
        border: 1px solid rgba(224, 190, 116, 0.25);
        border-right: 3px solid var(--gold);
        border-radius: 14px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .qiraat-usool-grid { display: flex; flex-direction: column; gap: 5px; margin-top: 4px; }
      .qiraat-usool-row {
        font-size: 11.5px;
        line-height: 1.55;
        color: var(--ui-text);
        background: rgba(255, 255, 255, 0.04);
        border-radius: 8px;
        padding: 5px 8px;
        display: flex;
        gap: 6px;
        align-items: baseline;
      }
      .qiraat-usool-row.detected { border: 1px dashed rgba(16, 185, 129, 0.45); background: rgba(16, 185, 129, 0.08); }
      .qiraat-usool-tag { color: var(--gold); font-weight: 700; white-space: nowrap; flex-shrink: 0; }
      .qiraat-reciter-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 13px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.045);
      }
      .qiraat-reciter-card.is-playing { border-color: var(--gold); background: rgba(224, 190, 116, 0.14); }
      .qiraat-mode-badge { font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }
      .qiraat-mode-badge.ayah { background: rgba(16, 185, 129, 0.18); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
      .qiraat-mode-badge.surah { background: rgba(224, 190, 116, 0.15); color: var(--gold); border: 1px solid rgba(224, 190, 116, 0.35); }
      .qiraat-player-dock {
        background: rgba(4, 14, 10, 0.9);
        border: 1px solid rgba(224, 190, 116, 0.45);
        border-radius: 16px;
        padding: 9px 11px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex-shrink: 0;
      }
      .qiraat-dock-top { display: flex; align-items: center; gap: 8px; }
      .qiraat-dock-tools { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .qiraat-mini-chip {
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: var(--ui-text);
        border-radius: 8px;
        padding: 4px 8px;
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
      }
      .qiraat-mini-chip.active { background: var(--gold); color: #081913; border-color: transparent; }
    `;
    document.head.appendChild(style);
  }

  function injectQiraatUI() {
    // 1) زر «القراءات» في شريط الأدوات العلوي للمصحف
    const strip = document.querySelector(".header-tools-strip");
    if (strip && !document.getElementById("headerQiraatBtn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "header-chip-btn";
      btn.id = "headerQiraatBtn";
      btn.title = "مصاحف وتلاوات القراءات العشر المتواترة";
      btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/></svg><span>القراءات</span>`;
      strip.appendChild(btn);
      btn.addEventListener("click", () => {
        const curS = typeof currentSurah !== "undefined" ? currentSurah.n : 1;
        const firstWord = document.querySelector(`#mpage_${typeof currentPage !== "undefined" ? currentPage : 1} .qcf-word[data-vkey]`);
        const vk = firstWord?.dataset?.vkey;
        const vObj = (vk && typeof versesByKey !== "undefined" ? versesByKey.get(vk) : null) || { surah: curS, ayah: 1, text: "" };
        openTenQiraatModal(vObj);
      });
    }

    // 2) بانر الرواية النشطة العائم
    if (!document.getElementById("activeRiwayahBanner")) {
      const b = document.createElement("div");
      b.id = "activeRiwayahBanner";
      b.className = "active-riwayah-banner hidden";
      b.innerHTML = `
        <span id="activeRiwayahBannerTxt">مصحف برواية ورش عن نافع</span>
        <button type="button" id="btnSwitchRiwayahFromBanner">تغيير</button>
        <button type="button" id="btnBackToHafsFromBanner" style="background:rgba(248,113,113,0.28); color:#fecaca;">عودة لحفص</button>
      `;
      document.getElementById("mushafApp")?.appendChild(b);
      document.getElementById("btnBackToHafsFromBanner")?.addEventListener("click", () => activateRiwayahMushaf("hafs"));
      document.getElementById("btnSwitchRiwayahFromBanner")?.addEventListener("click", () => document.getElementById("headerQiraatBtn")?.click());
    }

    // 3) زر القراءات العشر في قائمة الضغط المطول على الآية
    const actionScroll = document.querySelector("#ayahActionModal .sheet-scroll");
    if (actionScroll && !document.getElementById("actTenQiraatBtn")) {
      const btn = document.createElement("button");
      btn.className = "sheet-action-btn";
      btn.id = "actTenQiraatBtn";
      btn.style.borderColor = "rgba(224, 190, 116, 0.42)";
      btn.style.background = "linear-gradient(135deg, rgba(224,190,116,0.12), rgba(16,185,129,0.08))";
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/></svg>
        <span>مصاحف وتلاوات القراءات العشر (20 رواية)</span>
      `;
      const compareBtn = document.getElementById("actCompareRecitersBtn");
      if (compareBtn && compareBtn.nextSibling) actionScroll.insertBefore(btn, compareBtn.nextSibling);
      else actionScroll.prepend(btn);

      btn.addEventListener("click", () => {
        if (typeof closeAyahActionSheet === "function") closeAyahActionSheet();
        const key = typeof activeActionKey !== "undefined" ? activeActionKey : null;
        const vObj = key && typeof versesByKey !== "undefined" ? versesByKey.get(key) : null;
        if (vObj) openTenQiraatModal(vObj);
        else notify("تعذر قراءة بيانات الآية، حاول مجدداً.");
      });
    }

    // 4) نافذة القراءات العشر الكاملة
    if (!document.getElementById("tenQiraatModal")) {
      const modal = document.createElement("div");
      modal.className = "modal-backdrop hidden";
      modal.id = "tenQiraatModal";
      modal.innerHTML = `
        <div class="sheet-card qiraat-sheet-card">
          <div class="sheet-handle"></div>
          <div class="sheet-head">
            <div class="sheet-head-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/></svg>
              <div>
                <h3>مصاحف القراءات العشر المتواترة</h3>
                <div id="qiraatAyahSub" style="font-size:11.5px; color:var(--ui-muted);">سورة الفاتحة — الآية 1</div>
              </div>
            </div>
            <button class="ctrl-round-btn" id="closeTenQiraatBtn" aria-label="إغلاق">✕</button>
          </div>

          <div class="ayah-preview-box" id="qiraatAyahPreview" style="max-height:84px; padding:8px 12px; font-size:17px;"></div>

          <!-- شريط الأئمة العشرة -->
          <div class="qiraat-imams-strip" id="qiraatImamsStrip"></div>

          <!-- الراويان للإمام المختار -->
          <div class="segmented-switch" id="qiraatRiwayatTabs" style="flex-shrink:0;"></div>

          <!-- المحتوى القابل للتمرير (تنزيل مصحف الرواية + أصولها + القراء) -->
          <div class="sheet-scroll" id="qiraatBodyScroll" style="flex:1;">
            <div class="qiraat-mushaf-dl-box" id="qiraatMushafDownloadBox"></div>
            <div class="qiraat-info-card" id="qiraatUsoolCard"></div>
            <div class="search-group-header" style="margin-top:4px;">
              <span id="qiraatRecitersTitle">🎙️ القراء المتاحون لهذه الرواية</span>
              <span class="search-count-pill" id="qiraatRecitersCount">0</span>
            </div>
            <div id="qiraatRecitersList" style="display:flex; flex-direction:column; gap:7px;"></div>
          </div>

          <!-- مشغل الصوت المدمج -->
          <div class="qiraat-player-dock hidden" id="qiraatPlayerDock">
            <div class="qiraat-dock-top">
              <button type="button" class="play-btn" id="qiraatDockPlayBtn" style="width:36px; height:36px;">${ICON_PLAY}</button>
              <div style="flex:1; min-width:0;">
                <div id="qiraatDockReciter" style="font-size:12.5px; font-weight:700; color:var(--gold); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">—</div>
                <div id="qiraatDockSub" style="font-size:10.5px; color:var(--ui-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">—</div>
              </div>
              <button type="button" class="qiraat-mini-chip" id="qiraatRepeatBtn" title="تكرار الآية">🔁</button>
              <button type="button" class="qiraat-mini-chip" id="qiraatSpeedBtn" title="سرعة التلاوة">1x</button>
            </div>
            <div class="seekbar-wrap">
              <span class="time-txt" id="qiraatCurTime">00:00</span>
              <input type="range" id="qiraatSeekbar" min="0" max="100" value="0" step="0.1" style="flex:1; accent-color:var(--gold);" />
              <span class="time-txt" id="qiraatTotTime">00:00</span>
            </div>
            <div class="qiraat-dock-tools" id="qiraatFullSurahSeekRow">
              <button type="button" class="qiraat-mini-chip" id="qiraatBack5Btn">⏪ -5ث</button>
              <button type="button" class="qiraat-mini-chip" id="qiraatJumpAyahBtn" style="color:var(--gold); border-color:rgba(224,190,116,0.4);">🎯 القفز لموضع الآية</button>
              <button type="button" class="qiraat-mini-chip" id="qiraatFwd5Btn">⏩ +5ث</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      bindQiraatModalEvents();
    }
  }

  // ================= 7. منطق النافذة وتنزيل المصاحف والصوت =================
  let qVerse = null;
  let activeImamIdx = 0;
  let activeRiwayahIdx = 0;
  let currentPlayingReciter = null;
  let qRepeatOn = false;
  const Q_SPEEDS = [1, 0.85, 1.25];
  let qSpeedIdx = 0;
  let estimatedAyahStartSec = 0;
  let estimatedAyahEndSec = 0;
  let isDownloadingMushaf = false;

  const qAudio = new Audio();
  qAudio.preload = "auto";

  function stopQiraatAudio() {
    qAudio.pause();
    qAudio.removeAttribute("src");
    qAudio.load();
    currentPlayingReciter = null;
    estimatedAyahStartSec = 0;
    estimatedAyahEndSec = 0;
    document.getElementById("qiraatPlayerDock")?.classList.add("hidden");
    document.querySelectorAll(".qiraat-reciter-card").forEach((el) => el.classList.remove("is-playing"));
    document.querySelectorAll("[data-q-play-btn]").forEach((b) => (b.innerHTML = ICON_PLAY));
  }

  function closeTenQiraatModal() {
    stopQiraatAudio();
    document.getElementById("tenQiraatModal")?.classList.add("hidden");
  }

  async function openTenQiraatModal(verseObj) {
    qVerse = verseObj;
    if (typeof stopAudio === "function") stopAudio();
    stopQiraatAudio();

    const keys = await qDbKeys();
    downloadedRiwayatSet = new Set(keys);

    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === verseObj.surah) : null;
    document.getElementById("qiraatAyahSub").textContent = `سورة ${sObj ? sObj.name : verseObj.surah} — الآية ${verseObj.ayah}`;
    const prevEl = document.getElementById("qiraatAyahPreview");
    if (verseObj.text) {
      prevEl.textContent = `﴿ ${verseObj.text} ﴾`;
      prevEl.classList.remove("hidden");
    } else {
      prevEl.classList.add("hidden");
    }

    document.getElementById("tenQiraatModal")?.classList.remove("hidden");
    renderImamsStrip();
    renderRiwayatAndContent(true);

    await ensureQiraatRecitersDirectory();
    if (!document.getElementById("tenQiraatModal")?.classList.contains("hidden")) {
      renderRiwayatAndContent(false);
    }
  }

  function renderImamsStrip() {
    const strip = document.getElementById("qiraatImamsStrip");
    if (!strip) return;
    strip.innerHTML = TEN_QIRAAT.map((q, idx) => {
      const hasAnyDl = q.riwayat.some((r) => r.isDefaultHafs || downloadedRiwayatSet.has(r.key));
      return `
      <button type="button" class="qiraat-imam-chip ${idx === activeImamIdx ? "active" : ""}" data-q-imam="${idx}">
        <span class="q-num">${q.order}</span>
        <span>${q.imam}${hasAnyDl ? " ✓" : ""}</span>
      </button>`;
    }).join("");

    strip.querySelectorAll("[data-q-imam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeImamIdx = Number(btn.dataset.qImam);
        activeRiwayahIdx = 0;
        renderImamsStrip();
        renderRiwayatAndContent(false);
      });
    });
  }

  function renderMushafDownloadCard(riwayah) {
    const box = document.getElementById("qiraatMushafDownloadBox");
    if (!box) return;

    if (riwayah.isDefaultHafs) {
      const isCur = activeRiwayahKey === "hafs";
      box.innerHTML = `
        <div class="qiraat-dl-row">
          <div>
            <strong style="color:var(--gold); font-size:13px;">📖 مصحف رواية حفص عن عاصم (الأساسي)</strong>
            <div style="font-size:11px; color:var(--ui-muted);">مصحف المدينة المنورة الأصلي بخط QCF V2</div>
          </div>
          ${isCur
            ? `<span class="qiraat-mode-badge ayah">✅ المصحف المفتوح حالياً</span>`
            : `<button type="button" class="qiraat-dl-cta gold" id="btnOpenThisMushaf">📖 العودة لمصحف حفص</button>`}
        </div>`;
      document.getElementById("btnOpenThisMushaf")?.addEventListener("click", () => {
        activateRiwayahMushaf("hafs");
        closeTenQiraatModal();
      });
      return;
    }

    if (riwayah.hasMushafText) {
      const isDownloaded = downloadedRiwayatSet.has(riwayah.key);
      const isCurrentActive = activeRiwayahKey === riwayah.key;

      if (isDownloaded) {
        box.innerHTML = `
          <div class="qiraat-dl-row">
            <div>
              <strong style="color:#34d399; font-size:13px;">✅ مصحف ${safeEsc(riwayah.name)} جاهز أوفلاين</strong>
              <div style="font-size:11px; color:var(--ui-muted);">محفوظ بالرسم والخط الرسمي لمجمع الملك فهد (604 صفحات)</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${isCurrentActive
                ? `<span class="qiraat-mode-badge ayah">مفتوح الآن ✓</span>`
                : `<button type="button" class="qiraat-dl-cta green" id="btnOpenThisMushaf">📖 فتح مصحف ${safeEsc(riwayah.short)} الآن</button>`}
              <button type="button" class="qiraat-dl-cta danger" id="btnDeleteThisMushaf" title="حذف لتوفير المساحة">حذف</button>
            </div>
          </div>`;

        document.getElementById("btnOpenThisMushaf")?.addEventListener("click", async () => {
          const ok = await activateRiwayahMushaf(riwayah.key);
          if (ok) closeTenQiraatModal();
        });
        document.getElementById("btnDeleteThisMushaf")?.addEventListener("click", async () => {
          if (activeRiwayahKey === riwayah.key) await activateRiwayahMushaf("hafs", true);
          await qDbDelete(riwayah.key);
          loadedMushafMem.delete(riwayah.key);
          downloadedRiwayatSet.delete(riwayah.key);
          renderImamsStrip();
          renderRiwayatAndContent(false);
          notify(`تم حذف مصحف ${riwayah.short} من الذاكرة.`);
        });
      } else {
        box.innerHTML = `
          <div class="qiraat-dl-row">
            <div style="flex:1; min-width:170px;">
              <strong style="color:var(--gold); font-size:13px;">📥 مصحف رواية ${safeEsc(riwayah.name)} غير محمّل</strong>
              <div style="font-size:11px; color:var(--ui-muted); line-height:1.5;">قم بتنزيل المصحف مرة واحدة فقط (${riwayah.approxSize}) لتتمكن من فتحه وقراءة الـ 604 صفحات أوفلاين بالرسم العثماني وخط الرواية الرسمي.</div>
            </div>
            <button type="button" class="qiraat-dl-cta gold" id="btnDownloadThisMushaf">⬇ نزّل مصحف ${safeEsc(riwayah.short)} (${riwayah.approxSize})</button>
          </div>
          <div id="qiraatDlProgWrap" class="hidden" style="display:flex; flex-direction:column; gap:4px;">
            <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--gold);">
              <span id="qiraatDlProgTxt">جاري التنزيل...</span>
              <span id="qiraatDlProgPct">0%</span>
            </div>
            <div class="offline-progress-track"><div class="offline-progress-fill" id="qiraatDlProgFill"></div></div>
          </div>`;

        document.getElementById("btnDownloadThisMushaf")?.addEventListener("click", async (e) => {
          if (isDownloadingMushaf) return;
          isDownloadingMushaf = true;
          const btn = e.currentTarget;
          btn.disabled = true;
          btn.textContent = "⏳ جاري التنزيل...";
          document.getElementById("qiraatDlProgWrap")?.classList.remove("hidden");
          try {
            await downloadRiwayahMushaf(riwayah, (pct, msg) => {
              const fill = document.getElementById("qiraatDlProgFill");
              const txt = document.getElementById("qiraatDlProgTxt");
              const pctEl = document.getElementById("qiraatDlProgPct");
              if (fill) fill.style.width = `${pct}%`;
              if (txt) txt.textContent = msg;
              if (pctEl) pctEl.textContent = `${pct}%`;
            });
            notify(`✅ تم تنزيل مصحف رواية ${riwayah.short} — يمكنك فتحه الآن أوفلاين!`);
            renderImamsStrip();
            renderRiwayatAndContent(false);
          } catch (err) {
            console.error(err);
            btn.disabled = false;
            btn.textContent = `إعادة تنزيل مصحف ${riwayah.short}`;
            notify("تعذر تنزيل المصحف، تأكد من الاتصال بالإنترنت.");
          } finally {
            isDownloadingMushaf = false;
          }
        });
      }
      return;
    }

    // للـ 12 رواية التي لم يصدر لها نص Unicode رسمي بعد (متاح الصوت والأصول)
    box.innerHTML = `
      <div class="qiraat-dl-row">
        <div>
          <strong style="color:var(--gold); font-size:12.5px;">🎧 رواية ${safeEsc(riwayah.name)} (صوت + أصول القراءة)</strong>
          <div style="font-size:11px; color:var(--ui-muted); line-height:1.5;">المصحف النصي الرقمي الرسمي متوفر حالياً للروايات الثمان (حفص، ورش، قالون، شعبة، الدوري، السوسي، البزي، قنبل) — ويمكنك الاستماع لهذه الرواية ودراسة أصولها بالأسفل.</div>
        </div>
      </div>`;
  }

  function renderRiwayatAndContent(isLoadingApi) {
    if (!qVerse) return;
    const qiraah = TEN_QIRAAT[activeImamIdx] || TEN_QIRAAT[0];
    const riwayah = qiraah.riwayat[activeRiwayahIdx] || qiraah.riwayat[0];

    const tabsEl = document.getElementById("qiraatRiwayatTabs");
    tabsEl.innerHTML = qiraah.riwayat.map((rw, idx) => {
      const dlMark = rw.isDefaultHafs || downloadedRiwayatSet.has(rw.key) ? " ✓" : (rw.hasMushafText ? " ⬇" : "");
      return `
        <button type="button" class="seg-tab-btn ${idx === activeRiwayahIdx ? "active" : ""}" data-q-riwayah="${idx}">
          <span>رواية ${rw.short}${dlMark}</span>
        </button>`;
    }).join("");

    tabsEl.querySelectorAll("[data-q-riwayah]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeRiwayahIdx = Number(btn.dataset.qRiwayah);
        renderRiwayatAndContent(false);
      });
    });

    // بطاقة تنزيل / فتح مصحف الرواية
    renderMushafDownloadCard(riwayah);

    // بطاقة الأصول
    const usoolNotes = analyzeAyahUsool(qVerse.text, qiraah);
    document.getElementById("qiraatUsoolCard").innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong style="color:var(--gold); font-size:13.5px;">أصول رواية ${safeEsc(riwayah.name)}</strong>
        <span style="font-size:11px; color:var(--ui-muted);">${safeEsc(qiraah.city)} • ت ${safeEsc(qiraah.death)}</span>
      </div>
      <div style="font-size:12px; color:var(--ui-text); line-height:1.65;">${safeEsc(riwayah.desc)}</div>
      <div class="qiraat-usool-grid">
        ${usoolNotes.map((n) => `
          <div class="qiraat-usool-row ${n.active ? "detected" : ""}">
            <span class="qiraat-usool-tag">${n.active ? "✦ " : "• "}${safeEsc(n.tag)}:</span>
            <span>${safeEsc(n.val)}</span>
          </div>`).join("")}
      </div>`;

    // قراء الرواية
    const reciters = getRecitersForRiwayah(riwayah, qVerse.surah, qVerse.ayah);
    document.getElementById("qiraatRecitersTitle").textContent = `🎙️ قراء رواية ${riwayah.short} لهذه السورة`;
    document.getElementById("qiraatRecitersCount").textContent = `${reciters.length} قارئ`;

    const listEl = document.getElementById("qiraatRecitersList");
    if (!reciters.length) {
      listEl.innerHTML = isLoadingApi
        ? `<p style="text-align:center; padding:18px; color:var(--gold); font-size:12.5px;">جاري جلب قراء رواية ${safeEsc(riwayah.short)}...</p>`
        : `<p style="text-align:center; padding:18px; color:var(--ui-muted); font-size:12px;">لا يتوفر تسجيل صوتي مرفوع حالياً لهذه الرواية في هذه السورة.</p>`;
      return;
    }

    listEl.innerHTML = reciters.map((rec) => {
      const isCurrent = currentPlayingReciter && currentPlayingReciter.url === rec.url;
      const isPlayingNow = isCurrent && !qAudio.paused;
      return `
        <div class="qiraat-reciter-card ${isCurrent ? "is-playing" : ""}" data-q-card="${safeEsc(rec.id)}">
          <div style="flex:1; min-width:0;">
            <div style="font-size:13.5px; font-weight:700; color:var(--ui-text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${safeEsc(rec.name)}</div>
            <div style="display:flex; align-items:center; gap:6px; margin-top:3px; flex-wrap:wrap;">
              <span class="qiraat-mode-badge ${rec.mode}">${rec.mode === "ayah" ? "⚡ آية بآية فوري" : "🎯 سورة كاملة • انتقال للآية"}</span>
              <span style="font-size:10.5px; color:var(--ui-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:190px;">${safeEsc(rec.moshafLabel)}</span>
            </div>
          </div>
          <button type="button" class="compare-play-btn" data-q-play-btn="${safeEsc(rec.id)}" style="${isCurrent ? "background:linear-gradient(135deg,#eccd82,#c19442);color:#081913;" : ""}" title="استماع">
            ${isPlayingNow ? ICON_PAUSE : ICON_PLAY}
          </button>
        </div>`;
    }).join("");

    reciters.forEach((rec) => {
      const btn = listEl.querySelector(`[data-q-play-btn="${CSS.escape(rec.id)}"]`);
      btn?.addEventListener("click", () => togglePlayQiraatReciter(rec, riwayah));
    });
  }

  async function computeSurahAyahJumpSec(surahNum, ayahNum, totalDur) {
    if (!isFinite(totalDur) || totalDur <= 0) return { start: 0, end: 0 };
    if (ayahNum <= 1) return { start: 0, end: Math.min(totalDur, 12) };
    try {
      if (typeof getReferenceSurahTimestamps === "function") {
        const refTs = await getReferenceSurahTimestamps(surahNum);
        if (Array.isArray(refTs) && refTs.length) {
          const refTotalMs = Number(refTs[refTs.length - 1].timestamp_to || 1);
          const item = refTs.find((t) => Number(t.verse_key?.split(":")[1]) === ayahNum);
          if (item) {
            return {
              start: Math.max(0, (Number(item.timestamp_from) / refTotalMs) * totalDur - 1.2),
              end: Math.min(totalDur, (Number(item.timestamp_to) / refTotalMs) * totalDur + 1.2)
            };
          }
        }
      }
    } catch {}
    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === surahNum) : null;
    const totalAyat = sObj ? sObj.ayat : ayahNum;
    const start = ((ayahNum - 1) / totalAyat) * totalDur;
    const end = (ayahNum / totalAyat) * totalDur;
    return { start: Math.max(0, start - 1), end: Math.min(totalDur, end + 1) };
  }

  async function togglePlayQiraatReciter(rec, riwayah) {
    if (currentPlayingReciter && currentPlayingReciter.url === rec.url) {
      if (qAudio.paused) qAudio.play().catch(() => notify("تعذر تشغيل التلاوة."));
      else qAudio.pause();
      return;
    }

    currentPlayingReciter = rec;
    estimatedAyahStartSec = 0;
    estimatedAyahEndSec = 0;

    document.getElementById("qiraatPlayerDock")?.classList.remove("hidden");
    document.getElementById("qiraatDockReciter").textContent = rec.name;
    document.getElementById("qiraatDockSub").textContent =
      rec.mode === "ayah"
        ? `رواية ${riwayah.name} • الآية ${qVerse.ayah} مباشرة`
        : `رواية ${riwayah.name} • جاري الانتقال لموضع الآية ${qVerse.ayah}...`;
    document.getElementById("qiraatFullSurahSeekRow")?.classList.toggle("hidden", rec.mode !== "surah");

    qAudio.pause();
    qAudio.src = rec.url;
    qAudio.playbackRate = Q_SPEEDS[qSpeedIdx];

    if (rec.mode === "surah") {
      qAudio.addEventListener("loadedmetadata", async () => {
        if (!currentPlayingReciter || currentPlayingReciter.url !== rec.url) return;
        const range = await computeSurahAyahJumpSec(qVerse.surah, qVerse.ayah, qAudio.duration);
        estimatedAyahStartSec = range.start;
        estimatedAyahEndSec = range.end;
        if (range.start > 0.5) qAudio.currentTime = range.start;
        document.getElementById("qiraatDockSub").textContent =
          `رواية ${riwayah.name} • موضع الآية ${qVerse.ayah} (${safeClock(range.start)})`;
      }, { once: true });
    }

    try { await qAudio.play(); } catch { notify("تعذر تشغيل هذا القارئ حالياً، جرّب قارئاً آخر."); }
    renderRiwayatAndContent(false);
  }

  function syncDockPlayState() {
    const dockBtn = document.getElementById("qiraatDockPlayBtn");
    const playing = !qAudio.paused && !qAudio.ended;
    if (dockBtn) dockBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    if (currentPlayingReciter) {
      const cardBtn = document.querySelector(`[data-q-play-btn="${CSS.escape(currentPlayingReciter.id)}"]`);
      if (cardBtn) cardBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    }
  }

  function bindQiraatModalEvents() {
    const modal = document.getElementById("tenQiraatModal");
    document.getElementById("closeTenQiraatBtn")?.addEventListener("click", closeTenQiraatModal);
    modal?.addEventListener("click", (e) => { if (e.target === modal) closeTenQiraatModal(); });

    document.getElementById("qiraatDockPlayBtn")?.addEventListener("click", () => {
      if (!qAudio.src) return;
      if (qAudio.paused) qAudio.play().catch(() => {});
      else qAudio.pause();
    });
    document.getElementById("qiraatSeekbar")?.addEventListener("input", (e) => {
      if (isFinite(qAudio.duration) && qAudio.duration > 0) qAudio.currentTime = (Number(e.target.value) / 100) * qAudio.duration;
    });
    document.getElementById("qiraatRepeatBtn")?.addEventListener("click", (e) => {
      qRepeatOn = !qRepeatOn;
      e.currentTarget.classList.toggle("active", qRepeatOn);
      notify(qRepeatOn ? "تم تفعيل تكرار الآية 🔁" : "تم إيقاف التكرار");
    });
    document.getElementById("qiraatSpeedBtn")?.addEventListener("click", (e) => {
      qSpeedIdx = (qSpeedIdx + 1) % Q_SPEEDS.length;
      qAudio.playbackRate = Q_SPEEDS[qSpeedIdx];
      e.currentTarget.textContent = `${Q_SPEEDS[qSpeedIdx]}x`;
    });
    document.getElementById("qiraatBack5Btn")?.addEventListener("click", () => { qAudio.currentTime = Math.max(0, (qAudio.currentTime || 0) - 5); });
    document.getElementById("qiraatFwd5Btn")?.addEventListener("click", () => { if (isFinite(qAudio.duration)) qAudio.currentTime = Math.min(qAudio.duration, (qAudio.currentTime || 0) + 5); });
    document.getElementById("qiraatJumpAyahBtn")?.addEventListener("click", () => {
      if (estimatedAyahStartSec >= 0 && isFinite(qAudio.duration)) {
        qAudio.currentTime = estimatedAyahStartSec;
        if (qAudio.paused) qAudio.play().catch(() => {});
      }
    });

    qAudio.addEventListener("play", syncDockPlayState);
    qAudio.addEventListener("pause", syncDockPlayState);
    qAudio.addEventListener("timeupdate", () => {
      if (!isFinite(qAudio.duration) || !qAudio.duration) return;
      const sb = document.getElementById("qiraatSeekbar");
      if (sb) sb.value = String((qAudio.currentTime / qAudio.duration) * 100);
      document.getElementById("qiraatCurTime").textContent = safeClock(qAudio.currentTime);
      document.getElementById("qiraatTotTime").textContent = safeClock(qAudio.duration);
      if (qRepeatOn && currentPlayingReciter?.mode === "surah" && estimatedAyahEndSec > estimatedAyahStartSec + 1) {
        if (qAudio.currentTime >= estimatedAyahEndSec) qAudio.currentTime = estimatedAyahStartSec;
      }
    });
    qAudio.addEventListener("ended", () => {
      if (qRepeatOn) {
        qAudio.currentTime = currentPlayingReciter?.mode === "surah" ? estimatedAyahStartSec : 0;
        qAudio.play().catch(() => {});
      } else syncDockPlayState();
    });
    qAudio.addEventListener("error", () => { notify("تعذر تحميل صوت هذا القارئ، جرّب قارئاً آخر."); syncDockPlayState(); });
  }

  // ================= 8. التشغيل ومراقبة الصفحات =================
  async function initTenQiraatModule() {
    injectQiraatStyles();
    injectQiraatUI();

    const keys = await qDbKeys();
    downloadedRiwayatSet = new Set(keys);

    // مراقبة أي صفحة جديدة أثناء التقليب لتحديثها برواية المصحف النشطة
    const slider = document.getElementById("mushafSlider");
    if (slider) {
      const obs = new MutationObserver((mutations) => {
        if (activeRiwayahKey === "hafs" || !activeRiwayahData) return;
        mutations.forEach((m) => {
          m.addedNodes.forEach((node) => {
            if (node.nodeType === 1 && node.classList?.contains("mushaf-page")) {
              renderRiwayahIntoPageEl(node);
            }
          });
        });
      });
      obs.observe(slider, { childList: true });
    }

    if (activeRiwayahKey && activeRiwayahKey !== "hafs" && downloadedRiwayatSet.has(activeRiwayahKey)) {
      setTimeout(() => activateRiwayahMushaf(activeRiwayahKey, true), 450);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTenQiraatModule);
  } else {
    initTenQiraatModule();
  }

  window.openTenQiraatModal = openTenQiraatModal;
  window.activateRiwayahMushaf = activateRiwayahMushaf;
})();
