// mushaf-qiraat.js — محرك مصاحف القراءات العشر بالمحافظة على الـ 15 سطراً + تلوين الاختلافات عن حفص + دليل الرواية والصفحة
(function () {
  "use strict";

  const QIRAAT_CACHE_KEY = "tilawat_mp3quran_qiraat_v3";
  const QIRAAT_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
  const ACTIVE_RIWAYAH_KEY = "tilawat_active_riwayah_v1";
  const QIRAAT_DB_NAME = "TilawatQiraatMushafsDB";

  const QIRAAT_TEXT_BASE = "https://cdn.jsdelivr.net/gh/TheAbubakrAbu/Quran-Tajweed-Engine@main/data";
  const KFGQPC_FONT_BASE = "https://cdn.jsdelivr.net/gh/thetruetruth/quran-data-kfgqpc@main";

  // ================= 1. دليل ألوان اختلاف الروايات عن حفص عن عاصم =================
  const DIFF_LEGEND = [
    {
      cls: "rw-diff-farsh",
      colorLight: "#e11d8a",
      colorDark: "#f472b6",
      label: "الحرف المخالف لحفص",
      desc: "اختلاف الحروف أو النقل أو الإبدال أو الصيغة عن حفص (مثل: الَاوَّلِينَ، مُومِنِينَ، كَسْفًا، نَزَّلَ، أَجْرِيَ)."
    },
    {
      cls: "rw-diff-silah",
      colorLight: "#b45309",
      colorDark: "#fbbf24",
      label: "صلة ميم الجمع / هاء الكناية",
      desc: "صلة ميم الجمع بواو لفظية (لَهُمُو، عَلَيْهِمُو) عند ورش قبل همز القطع وعند قالون وابن كثير."
    },
    {
      cls: "rw-diff-badal",
      colorLight: "#0891b2",
      colorDark: "#22d3ee",
      label: "مد البدل",
      desc: "كل همز ممدود (ءَامَنُوا، ءَامِنِينَ، لَآيَةً، بِئَايَةٍ) يُمد عند ورش 2 أو 4 أو 6 حركات."
    },
    {
      cls: "rw-diff-imalah",
      colorLight: "#dc2626",
      colorDark: "#f87171",
      label: "التقليل / الإمالة",
      desc: "مواضع التقليل (بين بين) في ذوات الياء عند ورش، والإمالة الكبرى عند الدوري والسوسي وشعبة."
    },
    {
      cls: "rw-diff-idgham",
      colorLight: "#1d4ed8",
      colorDark: "#60a5fa",
      label: "الإدغام",
      desc: "مواضع الإدغام الكبير عند السوسي وإدغامات القراءات (إذ، قد، تاء التأنيث، هل وبل وغيرها)."
    },
    {
      cls: "rw-diff-ra",
      colorLight: "#16a34a",
      colorDark: "#4ade80",
      label: "الراءات المرققة",
      desc: "ترقيق الراء المفتوحة أو المضمومة المسبوقة بكسرة لازمة أو ياء ساكنة في رواية ورش."
    },
    {
      cls: "rw-diff-lam",
      colorLight: "#2563eb",
      colorDark: "#818cf8",
      label: "اللامات المغلظة",
      desc: "تغليظ اللام المفتوحة إذا سبقها صاد أو طاء أو ظاء مفتوحة أو ساكنة في رواية ورش."
    },
    {
      cls: "rw-diff-leen",
      colorLight: "#65a30d",
      colorDark: "#a3e635",
      label: "مد اللين المهموز",
      desc: "الواو أو الياء الساكنة المفتوح ما قبلها وبعدها همزة في كلمة واحدة (شَيْءٍ، سَوْءٍ) لورش 4 أو 6 حركات."
    }
  ];

  // خريطة عناصر شريط دليل الألوان السفلي لكل رواية (مطابقة للصور)
  function getLegendItemsForRiwayah(rwKey) {
    if (rwKey === "warsh") {
      return [
        { cls: "rw-diff-farsh", label: "الحرف المخالف" },
        { cls: "rw-diff-idgham", label: "الإدغام" },
        { cls: "rw-diff-imalah", label: "التقليل" },
        { cls: "rw-diff-badal", label: "مد البدل" },
        { cls: "rw-diff-silah", label: "صلة ميم الجمع" },
        { cls: "rw-diff-leen", label: "مد اللين" },
        { cls: "rw-diff-ra", label: "الراءات المرققة" },
        { cls: "rw-diff-lam", label: "اللامات المغلظة" }
      ];
    }
    if (rwKey === "shubah") {
      return [
        { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" },
        { cls: "rw-diff-idgham", label: "الإدغام" },
        { cls: "rw-diff-imalah", label: "الإمالة" }
      ];
    }
    if (rwKey === "susi" || rwKey === "duri_abu_amr") {
      return [
        { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" },
        { cls: "rw-diff-imalah", label: "الإمالة" },
        { cls: "rw-diff-idgham", label: "الإدغام" },
        { cls: "rw-diff-silah", label: "الصلة / الهمز" }
      ];
    }
    return [
      { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" },
      { cls: "rw-diff-silah", label: "صلة ميم الجمع" },
      { cls: "rw-diff-idgham", label: "الإدغام" },
      { cls: "rw-diff-imalah", label: "التقليل / الإمالة" }
    ];
  }

  // ================= 2. قاعدة بيانات القراءات العشر والرواة العشرين =================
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
          fallbacks: [{ name: "الشيخ عكاشة كميني (البزي عن ابن كثير)", server: "https://server16.mp3quran.net/okasha/Rewayat-Albazzi-A-n-Ibn-Katheer/" }]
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
        { key: "hisham", name: "هشام عن ابن عامر", short: "هشام", desc: "توسط المتصل والمنفصل، تخفيف الهمز المتطرف عند الوقف، وإدغامات (قد، إذ، تاء التأنيث).", hasMushafText: false, everyAyah: [], match: (n) => n.includes("هشام") || (n.includes("ابن عامر") && !n.includes("ذكوان")), fallbacks: [] },
        { key: "ibn_dhakwan", name: "ابن ذكوان عن ابن عامر", short: "ابن ذكوان", desc: "توسط المتصل والمنفصل، إمالة (جاء، شاء، زاد، خاب، طاب)، وتحقيق الهمزتين.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("ذكوان"), fallbacks: [] }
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
        { key: "khalaf_hamza", name: "خلف عن حمزة", short: "خلف عن حمزة", desc: "إشباع المدين (6 حركات)، ترك الغنة في الواو والياء، السكت على (أل) و(شيء)، والإمالة الكبرى.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("خلف عن حمزه") || (n.includes("خلف") && n.includes("حمزه")), fallbacks: [{ name: "الشيخ عبد الرشيد صوفي (خلف عن حمزة)", server: "https://server16.mp3quran.net/soufi/Rewayat-Khalaf-A-n-Hamzah/" }] },
        { key: "khallad", name: "خلاد عن حمزة", short: "خلاد", desc: "إشباع المدين، إثبات الغنة في الواو والياء، الإمالة الكبرى، وتخفيف الهمز وقفاً.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("خلاد"), fallbacks: [] }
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
        { key: "abu_harith", name: "أبو الحارث عن الكسائي", short: "أبو الحارث", desc: "توسط المدين، إمالة ذوات الياء وإمالة ما قبل هاء التأنيث وقفاً، مع إدغامات (إذ وقد وهل).", hasMushafText: false, everyAyah: [], match: (n) => n.includes("حارث") || (n.includes("كسائي") && !n.includes("دوري")), fallbacks: [] },
        { key: "duri_kisai", name: "الدوري عن الكسائي", short: "الدوري", desc: "أشهر روايات الكسائي؛ إمالة ذوات الياء وإمالة ما قبل هاء التأنيث وقفاً وإمالة (النارِ، الأبرارِ).", hasMushafText: false, everyAyah: [], match: (n) => n.includes("دوري") && n.includes("كسائي"), fallbacks: [{ name: "الشيخ عبد الرشيد صوفي (الدوري عن الكسائي)", server: "https://server16.mp3quran.net/soufi/Rewayat-Aldori-A-n-Al-Kisai/" }] }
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
        { key: "ibn_wardan", name: "ابن وردان عن أبي جعفر", short: "ابن وردان", desc: "قصر المنفصل، صلة ميم الجمع، إبدال الهمز الساكن، إخفاء النون عند الغين والخاء، والسكت على حروف الفواتح.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("وردان") || (n.includes("جعفر") && !n.includes("جماز")), fallbacks: [] },
        { key: "ibn_jammaz", name: "ابن جماز عن أبي جعفر", short: "ابن جماز", desc: "يوافق ابن وردان في الأصول (قصر المنفصل، صلة ميم الجمع، إبدال الهمز، السكت على الفواتح) مع فروق فرشيّة يسيرة.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("جماز") || (n.includes("جعفر") && !n.includes("وردان")), fallbacks: [] }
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
        { key: "ruways", name: "رويس عن يعقوب", short: "رويس", desc: "قصر المنفصل، ضم الهاء في (عليهُم وإليهُم)، تسهيل الهمزة الثانية، وإثبات هاء السكت وقفاً في بعض المواضع.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("رويس") || (n.includes("يعقوب") && !n.includes("روح")), fallbacks: [] },
        { key: "rawh", name: "روح عن يعقوب", short: "روح", desc: "قصر المنفصل، ضم الهاء بعد الياء الساكنة، تحقيق الهمزتين، ووضوح المخارج بدون إمالة.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("روح") && (n.includes("يعقوب") || n.includes("حضرمي") || n.includes("رويس")), fallbacks: [] }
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
        { key: "ishaq", name: "إسحاق الوراق عن خلف العاشر", short: "إسحاق", desc: "توسط المدين، الإمالة في ذوات الياء، ترك الغنة في الواو والياء، وتحقيق الهمز دون سكت.", hasMushafText: false, everyAyah: [], match: (n) => n.includes("اسحاق") || n.includes("خلف العاشر"), fallbacks: [] },
        { key: "idris", name: "إدريس الحداد عن خلف العاشر", short: "إدريس", desc: "توسط المدين، الإمالة في ذوات الياء، ترك الغنة في الواو والياء، مع وجه السكت على (أل) و(شيء).", hasMushafText: false, everyAyah: [], match: (n) => n.includes("ادريس") || n.includes("خلف العاشر"), fallbacks: [] }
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

  // ================= 3. IndexedDB لتنزيل وحفظ مصاحف الروايات أوفلاين =================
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

  // ================= 4. تنزيل مصحف الرواية وخط مجمع الملك فهد =================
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

    onProgress(78, `جاري تحميل خط رواية ${riwayah.short} الرسمي...`);
    await loadRiwayahFont(riwayah);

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

  // ================= 5. مقارنة ذكية بين كلمة الرواية وكلمة حفص وتلوين الاختلافات =================
  let activeRiwayahKey = localStorage.getItem(ACTIVE_RIWAYAH_KEY) || "hafs";
  let activeRiwayahData = null;
  const pageDiffsRegistry = new Map(); // pageNum -> [{ rwWord, hafsWord, cls, label, vk }]

  function cleanCompareHaraka(w) {
    // إزالة علامات الوقف وزخارف المصحف الإضافية مع إبقاء الحركات الأساسية للمقارنة الدقيقة
    return String(w || "")
      .replace(/[\u06D6-\u06DC\u06DE-\u06E4\u06E7-\u06ED\u0640\u200C\u200D]/g, "")
      .replace(/ٱ/g, "ا")
      .replace(/\u0670/g, "ا")
      .replace(/[\u064E\u064F\u0650\u0651\u0652\u064B\u064C\u064D\u0653\u0654\u0655]+/g, (m) => {
        // توحيد ترتيب الشدة والحركة
        return m.split("").sort().join("");
      })
      .trim();
  }

  function skeletonLetters(w) {
    return String(w || "")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06E5\u06E6\u200C\u200D]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .trim();
  }

  function classifyWordDiffVsHafs(rwWord, hafsWord, rwKey, nextRwWord = "") {
    if (!rwWord || !hafsWord) return null;

    // 1) التقليل / الإمالة (علامة الإمالة/التقليل ۪ أو ٜ أو ألف مقصورة ممالة)
    if (/[\u06EA\u06EC\u065C]/.test(rwWord)) {
      return { cls: "rw-diff-imalah", label: rwKey === "warsh" ? "التقليل (بين بين)" : "الإمالة" };
    }

    // 2) صلة ميم الجمع أو هاء الكناية
    const hasSilahMark = /[\u06E5\u06E6]/.test(rwWord) && !/[\u06E5\u06E6]/.test(hafsWord);
    const isMeemJam = /(هُمُ|كُمُ|تُمُ|هُمُو|كُمُو|تُمُو)[\u0640\u06E5\u0653]?$/.test(rwWord);
    const nextStartsHamza = /^[أإآءئؤ]/.test(String(nextRwWord || "").trim());
    if (
      hasSilahMark ||
      (rwKey === "warsh" && isMeemJam && nextStartsHamza) ||
      ((rwKey === "qaloon" || rwKey === "bazzi" || rwKey === "qunbul") && isMeemJam && !/(هُمُ|كُمُ|تُمُ)$/.test(hafsWord))
    ) {
      return { cls: "rw-diff-silah", label: "صلة ميم الجمع / هاء الكناية" };
    }

    // 3) قواعد ورش الخاصة (مد البدل، مد اللين المهموز، اللامات المغلظة، الراءات المرققة)
    if (rwKey === "warsh") {
      // مد البدل (همز ممدود: ءامنين، لآية، بئاية، ءامنوا، أوتوا، إيمانا)
      if (/([ءأإآ]\u064E?[\u0627\u0670\u0653]|بِئَا|لَآيَ|ءَا|ءُو|ءِي)/.test(rwWord)) {
        return { cls: "rw-diff-badal", label: "مد البدل (2 / 4 / 6 حركات)" };
      }
      // مد اللين المهموز (واو أو ياء ساكنة مفتوح ما قبلها وبعدها همز في نفس الكلمة)
      if (/[\u064E][وي][\u0652\u06E1]?[ءأإؤئ]/.test(rwWord)) {
        return { cls: "rw-diff-leen", label: "مد اللين المهموز (4 / 6 حركات)" };
      }
      // اللامات المغلظة (ص/ط/ظ مفتوحة أو ساكنة تليها لام مفتوحة)
      if (/[صطظ][\u064E\u0652\u06E1]ل\u064E/.test(rwWord)) {
        return { cls: "rw-diff-lam", label: "اللام المغلظة عند ورش" };
      }
    }

    const rwClean = cleanCompareHaraka(rwWord);
    const hfClean = cleanCompareHaraka(hafsWord);

    // 4) الاختلافات الفعلية عن حفص (الحرف المخالف / النقل / الإبدال / الفرش / الإدغام)
    if (rwClean !== hfClean) {
      const rwSkel = skeletonLetters(rwWord);
      const hfSkel = skeletonLetters(hafsWord);

      // الإدغام (تشديد غير موجود في حفص على أول حرف أو عند التقاء حرفين)
      if (rwSkel === hfSkel && rwWord.includes("\u0651") && !hafsWord.includes("\u0651")) {
        return { cls: "rw-diff-idgham", label: "إدغام" };
      }

      if (rwSkel === hfSkel) {
        const stripSukun = (x) => x.replace(/[\u0652\u06E1\u0653\u0654\u0655]/g, "");
        if (stripSukun(rwClean) === stripSukun(hfClean)) {
          // لو الكلمة متطابقة مع حفص في اللفظ: نفحص الراء المرققة لورش فقط
          if (rwKey === "warsh" && /[\u0650ي][\u0652\u06E1]?ر[\u064E\u064F]/.test(rwWord) && !/[صضطظقغخ]/.test(rwWord)) {
            return { cls: "rw-diff-ra", label: "الراء المرققة عند ورش" };
          }
          return null;
        }
        return { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص (حركة / نقل)" };
      }

      return { cls: "rw-diff-farsh", label: "الحرف المخالف لحفص" };
    }

    // 5) الراءات المرققة عند ورش حتى لو وافق الرسم حفصاً
    if (rwKey === "warsh" && /([\u0650]|ي[\u0652\u06E1])ر[\u064E\u064F]/.test(rwWord) && !/[صضطظقغخ]/.test(rwWord)) {
      return { cls: "rw-diff-ra", label: "الراء المرققة عند ورش" };
    }

    return null;
  }

  // موازنة أسطر طبقة الرواية لتبقى 15 سطراً داخل الإطار بدون أي قص أو سكرول
  function fitRiwayahBoxLines(rwBox) {
    if (!rwBox) return;
    rwBox.style.removeProperty("--page-font-size");
    const rows = Array.from(rwBox.querySelectorAll(".qcf-line-row"));
    if (!rows.length) return;
    rows.forEach((r) => r.style.removeProperty("font-size"));

    const availW = rwBox.clientWidth - 2;
    const availH = rwBox.clientHeight;
    if (availW <= 40 || availH <= 40) return;

    const scale = typeof mushafFontScale !== "undefined" ? (mushafFontScale || 1) : 1;
    let curPx = parseFloat(getComputedStyle(rows[0]).fontSize) || 21;

    let maxRatioW = 1;
    rows.forEach((row) => {
      if (row.scrollWidth > availW) {
        const r = row.scrollWidth / availW;
        if (r > maxRatioW) maxRatioW = r;
      }
    });
    if (maxRatioW > 1.005) {
      curPx = Math.max(11, (curPx / maxRatioW) * 0.985);
      rwBox.style.setProperty("--page-font-size", `${(curPx / scale).toFixed(2)}px`);
    }

    const slider = document.getElementById("mushafSlider");
    if (!slider?.classList.contains("vscroll-mode") && rwBox.scrollHeight > availH + 2) {
      const ratioH = rwBox.scrollHeight / availH;
      curPx = Math.max(10.5, (curPx / ratioH) * 0.98);
      rwBox.style.setProperty("--page-font-size", `${(curPx / scale).toFixed(2)}px`);
    }

    rows.forEach((row) => {
      if (row.scrollWidth > availW) {
        const rowPx = parseFloat(getComputedStyle(row).fontSize) || curPx;
        const fitted = Math.max(10, (rowPx * (availW / row.scrollWidth)) * 0.985);
        row.style.fontSize = `${fitted.toFixed(2)}px`;
      }
    });
  }

  function tokenizeRiwayahVerseText(txt) {
    return String(txt || "")
      .replace(/[﴿﴾0-9٠-٩]+/g, " ")
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t && !/^[ۖۗۘۙۚۛۜ۞۩]+$/.test(t));
  }

  // ================= 6. بناء صفحة الرواية بنفس الـ 15 سطراً الأصلية + تلوين الفروق عن حفص =================
  async function renderRiwayahIntoPageEl(pageEl) {
    if (!pageEl || activeRiwayahKey === "hafs" || !activeRiwayahData) return;
    const p = Number(pageEl.dataset.page || 0);
    if (!p) return;
    const frame = pageEl.querySelector(".mushaf-page-frame");
    const origBox = pageEl.querySelector(".page-lines-box:not(.tajweed-lines-box):not(.riwayah-lines-box)");
    if (!frame || !origBox) return;

    const sig = `${activeRiwayahKey}_${p}`;
    let rwBox = frame.querySelector(".riwayah-lines-box");
    if (rwBox && rwBox.dataset.renderedSig === sig) {
      requestAnimationFrame(() => fitRiwayahBoxLines(rwBox));
      return;
    }

    const info = findRiwayahByKey(activeRiwayahKey);
    const fontLoaded = info ? loadedFontsSet.has(info.riwayah.fontName) : false;
    const fontStack = fontLoaded
      ? `'${info.riwayah.fontName}', 'Amiri Quran', serif`
      : `'Amiri Quran', 'Amiri', serif`;

    // استنساخ هيكل الـ 15 سطراً الأصلي بالكامل (البانرات + البسملة + الـ 15 صف)
    const cloned = origBox.cloneNode(true);
    cloned.classList.add("riwayah-lines-box");
    cloned.style.fontFamily = fontStack;
    cloned.dataset.renderedSig = sig;

    // تجهيز مصفوفة كلمات كل آية في الرواية
    const verseTokensMap = new Map();
    const verseCursors = new Map();
    const pageDiffs = [];

    cloned.querySelectorAll(".qcf-word[data-vkey]").forEach((wordEl) => {
      const vk = wordEl.dataset.vkey;
      if (!vk || verseTokensMap.has(vk)) return;
      const [sNum, aNum] = vk.split(":").map(Number);
      const surahArr = activeRiwayahData.surahs?.[String(sNum)];
      const rwItem = Array.isArray(surahArr) ? surahArr.find((x) => Number(x.id) === aNum) : null;
      verseTokensMap.set(vk, rwItem?.text ? tokenizeRiwayahVerseText(rwItem.text) : []);
    });

    cloned.querySelectorAll(".qcf-word").forEach((wordEl) => {
      const vk = wordEl.dataset.vkey;
      const hafsText = (wordEl.dataset.wtext || "").trim();
      const isPause = wordEl.classList.contains("is-pause-mark");
      const isEnd = wordEl.dataset.wend === "1" && !isPause;

      if (isEnd) {
        wordEl.classList.add("rw-end-qcf");
        wordEl.style.fontFamily = origBox.style.fontFamily;
        return;
      }

      if (isPause) {
        wordEl.textContent = hafsText;
        wordEl.style.color = "var(--mushaf-accent)";
        return;
      }

      const rwTokens = verseTokensMap.get(vk) || [];
      let rwWord = hafsText;

      if (rwTokens.length) {
        let cursor = verseCursors.get(vk) || 0;
        const wIdxNum = Number(wordEl.dataset.widx || 0);
        if (cursor === 0 && wIdxNum > 0 && wIdxNum < rwTokens.length) cursor = wIdxNum;

        const hfSkel = skeletonLetters(hafsText);
        let pickedIdx = -1;
        // مطابقة ذكية للكلمة المقابلة في الرواية
        for (let off = 0; off <= 2; off++) {
          if (cursor + off < rwTokens.length) {
            const candSkel = skeletonLetters(rwTokens[cursor + off]);
            if (candSkel === hfSkel || (candSkel.length >= 2 && hfSkel.length >= 2 && (candSkel.includes(hfSkel) || hfSkel.includes(candSkel)))) {
              pickedIdx = cursor + off;
              break;
            }
          }
        }
        if (pickedIdx === -1 && cursor < rwTokens.length) pickedIdx = cursor;

        if (pickedIdx >= 0 && rwTokens[pickedIdx]) {
          rwWord = rwTokens[pickedIdx];
          verseCursors.set(vk, pickedIdx + 1);
        }
      }

      wordEl.textContent = rwWord;
      wordEl.style.fontFamily = fontStack;

      // فحص وتلوين الاختلاف عن رواية حفص عن عاصم
      const nextCur = verseCursors.get(vk) || 0;
      const nextRwWord = (rwTokens.length && nextCur < rwTokens.length) ? rwTokens[nextCur] : "";
      const diff = classifyWordDiffVsHafs(rwWord, hafsText, activeRiwayahKey, nextRwWord);
      if (diff) {
        wordEl.classList.add("rw-diff-word", diff.cls);
        wordEl.dataset.diffLabel = diff.label;
        wordEl.dataset.hafsOrig = hafsText;
        wordEl.dataset.rwWord = rwWord;
        pageDiffs.push({ vk, rwWord, hafsWord: hafsText, cls: diff.cls, label: diff.label });
      }
    });

    pageDiffsRegistry.set(p, pageDiffs);

    // عند لمس أي كلمة ملونة: إظهار مقارنة فورية بين الرواية وحفص
    cloned.addEventListener("click", (e) => {
      const diffEl = e.target.closest(".rw-diff-word");
      if (diffEl) {
        e.stopPropagation();
        const rwShort = info?.riwayah?.short || "الرواية";
        notify(`📖 ${rwShort}: «${diffEl.dataset.rwWord}»  ⇄  حفص: «${diffEl.dataset.hafsOrig}» • (${diffEl.dataset.diffLabel})`);
      }
    });

    if (rwBox) rwBox.replaceWith(cloned);
    else origBox.insertAdjacentElement("afterend", cloned);

    requestAnimationFrame(() => fitRiwayahBoxLines(cloned));
  }

  function syncDarkFlagForQiraat() {
    const cur = localStorage.getItem("tilawat_mushaf_theme") || "cream";
    const isDark = ["night", "midnight", "amoled"].includes(cur);
    document.getElementById("mushafApp")?.setAttribute("data-dark-paper", isDark ? "1" : "0");
  }

  // جلب نص الرواية للعرض الأونلاين الفوري بدون إجبار على التنزيل الأوفلاين
  async function loadRiwayahOnlineForBrowse(riwayah) {
    const existing = await getLoadedRiwayahMushaf(riwayah.key);
    if (existing) return existing;
    if (!riwayah || !riwayah.textSlug) return null;
    notify("⏳ جاري فتح مصحف رواية " + riwayah.short + " أونلاين...");
    const textUrl = QIRAAT_TEXT_BASE + "/qiraat/qiraah-" + riwayah.textSlug + ".json";
    const res = await fetch(textUrl);
    if (!res.ok) throw new Error("تعذر الاتصال بخادم المصاحف.");
    const textJson = await res.json();
    await loadRiwayahFont(riwayah);
    const payload = {
      key: riwayah.key,
      name: riwayah.name,
      short: riwayah.short,
      fontName: riwayah.fontName || "",
      onlineOnly: true,
      surahs: textJson
    };
    loadedMushafMem.set(riwayah.key, payload);
    return payload;
  }

  // ربط قراء الرواية النشطة مباشرة في شريط القراء الرئيسي داخل المصحف (#reciterSelect)
  let savedHafsReciterKey = null;

  async function syncRiwayahRecitersToMainBar(riwayah) {
    const sel = document.getElementById("reciterSelect");
    if (!sel || typeof MUSHAF_RECITERS === "undefined") return;

    const oldGroup = document.getElementById("riwayahRecitersOptGroup");
    if (oldGroup) oldGroup.remove();

    if (!riwayah || riwayah.key === "hafs") {
      if (savedHafsReciterKey && MUSHAF_RECITERS[savedHafsReciterKey]) {
        sel.value = savedHafsReciterKey;
        sel.dispatchEvent(new Event("change"));
      }
      return;
    }

    if (!savedHafsReciterKey && !String(sel.value || "").startsWith("rw_")) {
      savedHafsReciterKey = sel.value || "minsh";
    }

    // جلب قائمة mp3quran.net في الخلفية لملء أكبر عدد من قراء الرواية
    try { await ensureQiraatRecitersDirectory(); } catch {}
    const recs = getRecitersForRiwayah(riwayah, 1, 1);
    if (!recs.length) return;

    const grp = document.createElement("optgroup");
    grp.id = "riwayahRecitersOptGroup";
    grp.label = "🎙️ قراء رواية " + riwayah.name;

    let firstKey = "";
    recs.slice(0, 12).forEach((rec, idx) => {
      const k = "rw_" + riwayah.key + "_" + idx;
      if (!firstKey) firstKey = k;
      if (rec.mode === "ayah") {
        // استخراج مجلد everyayah من الرابط
        const mFolder = String(rec.url || "").match(/everyayah\.com\/data\/(.+)\/\d{6}\.mp3$/);
        const folder = mFolder ? mFolder[1] : null;
        MUSHAF_RECITERS[k] = {
          name: rec.name,
          initials: riwayah.short.slice(0, 2),
          avatar: "",
          everyAyah: folder,
          fullUrl: (n3) => folder ? ("https://everyayah.com/data/" + folder + "/" + n3 + "001.mp3") : rec.url,
          fullSurahOnly: false
        };
      } else {
        const baseServer = String(rec.url || "").replace(/\d{3}\.mp3$/, "");
        MUSHAF_RECITERS[k] = {
          name: rec.name,
          initials: riwayah.short.slice(0, 2),
          avatar: "",
          everyAyah: null,
          fullUrl: (n3) => baseServer + n3 + ".mp3",
          fullSurahOnly: true
        };
      }
      const opt = document.createElement("option");
      opt.value = k;
      opt.textContent = "⭐ " + rec.name + (rec.mode === "ayah" ? " (آية بآية)" : " (سورة كاملة)");
      grp.appendChild(opt);
    });

    sel.insertBefore(grp, sel.firstChild);
    if (firstKey) {
      sel.value = firstKey;
      sel.dispatchEvent(new Event("change"));
    }
  }

  function renderBottomLegendBarForRiwayah(riwayah) {
    let bar = document.getElementById("riwayahColorLegendBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "riwayahColorLegendBar";
      bar.className = "rw-bottom-legend-bar hidden";
      bar.innerHTML =
        '<div class="rw-legend-inner">' +
          '<div class="rw-legend-grid" id="rwLegendGrid"></div>' +
          '<span class="rw-legend-mini-lbl" id="rwLegendMiniLbl">🎨 دليل الألوان</span>' +
          '<button type="button" class="rw-legend-toggle-btn" id="rwLegendToggleBtn" title="طي / فتح دليل الألوان">⌄</button>' +
        '</div>';
      document.getElementById("mushafApp")?.appendChild(bar);
      document.getElementById("rwLegendToggleBtn")?.addEventListener("click", () => {
        const col = bar.classList.toggle("collapsed");
        document.getElementById("rwLegendToggleBtn").textContent = col ? "⌃" : "⌄";
      });
    }

    if (!riwayah || riwayah.key === "hafs") {
      bar.classList.add("hidden");
      return;
    }

    const items = getLegendItemsForRiwayah(riwayah.key);
    const grid = document.getElementById("rwLegendGrid");
    const mini = document.getElementById("rwLegendMiniLbl");
    if (mini) mini.textContent = "🎨 ألوان " + riwayah.short;
    if (grid) {
      grid.className = "rw-legend-grid" + (items.length <= 3 ? " cols-3" : "");
      grid.innerHTML = items.map((it) => {
        const def = DIFF_LEGEND.find((d) => d.cls === it.cls) || DIFF_LEGEND[0];
        return '<span class="rw-legend-chip"><span class="rw-legend-dot" style="background:' + def.colorLight + ';"></span><span>' + it.label + '</span></span>';
      }).join("");
    }
    bar.classList.remove("hidden");
  }

  async function activateRiwayahMushaf(key, silent = false, allowOnline = true) {
    const app = document.getElementById("mushafApp");
    const banner = document.getElementById("activeRiwayahBanner");
    const hdrBtn = document.getElementById("headerQiraatBtn");
    syncDarkFlagForQiraat();

    if (!key || key === "hafs") {
      activeRiwayahKey = "hafs";
      activeRiwayahData = null;
      localStorage.setItem(ACTIVE_RIWAYAH_KEY, "hafs");
      app?.classList.remove("riwayah-active");
      banner?.classList.add("hidden");
      renderBottomLegendBarForRiwayah(null);
      syncRiwayahRecitersToMainBar(null);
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

    let data = await getLoadedRiwayahMushaf(key);
    if (!data) {
      if (!allowOnline) return false;
      try {
        data = await loadRiwayahOnlineForBrowse(found.riwayah);
      } catch {
        if (!silent) notify("تعذر فتح المصحف أونلاين — تأكد من الإنترنت أو نزّله أوفلاين.");
        return false;
      }
    }
    if (!data) return false;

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
      const offlineBadge = downloadedRiwayatSet.has(key) ? " (أوفلاين ✓)" : " (أونلاين 🌐)";
      document.getElementById("activeRiwayahBannerTxt").textContent = "📖 مصحف " + found.riwayah.name + offlineBadge;
      banner.classList.remove("hidden");
    }

    renderBottomLegendBarForRiwayah(found.riwayah);
    syncRiwayahRecitersToMainBar(found.riwayah);

    document.querySelectorAll(".mushaf-page[data-page]").forEach((el) => renderRiwayahIntoPageEl(el));
    if (!silent) notify("📖 تم فتح مصحف " + found.riwayah.name + " مع تلوين الاختلافات وتبديل قراء الرواية ✓");
    return true;
  }

  // ================= 7. نافذة «دليل الرواية والاختلافات عن حفص في الصفحة الحالية» =================
  function openActiveRiwayahGuideModal() {
    const found = findRiwayahByKey(activeRiwayahKey);
    if (!found) return;
    let modal = document.getElementById("riwayahGuideModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "riwayahGuideModal";
      modal.className = "modal-backdrop hidden";
      modal.innerHTML = `
        <div class="sheet-card" style="max-height:88vh;">
          <div class="sheet-handle"></div>
          <div class="sheet-head">
            <div class="sheet-head-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/></svg>
              <div>
                <h3 id="rwGuideTitle">دليل الرواية</h3>
                <div id="rwGuideSub" style="font-size:11px; color:var(--ui-muted);">مفتاح الألوان + أصول القراءة + اختلافات الصفحة</div>
              </div>
            </div>
            <button class="ctrl-round-btn" id="closeRwGuideBtn">✕</button>
          </div>
          <div class="sheet-scroll" id="rwGuideBody" style="flex:1;"></div>
        </div>`;
      document.body.appendChild(modal);
      document.getElementById("closeRwGuideBtn")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
    }

    const { qiraah, riwayah } = found;
    const isDark = document.getElementById("mushafApp")?.getAttribute("data-dark-paper") === "1";
    const curPg = typeof currentPage !== "undefined" ? currentPage : 1;
    const diffs = pageDiffsRegistry.get(curPg) || [];

    document.getElementById("rwGuideTitle").textContent = `دليل رواية ${riwayah.name}`;
    document.getElementById("rwGuideSub").textContent = `صفحة ${curPg} • ${diffs.length} موضع اختلاف ملوّن مقارنةً برواية حفص`;

    const legendHtml = DIFF_LEGEND.map((d) => {
      const col = isDark ? d.colorDark : d.colorLight;
      return `
        <div style="display:flex; align-items:flex-start; gap:10px; padding:9px 11px; border-radius:12px; background:rgba(255,255,255,0.045); border:1px solid rgba(255,255,255,0.08);">
          <span style="width:14px; height:14px; border-radius:50%; background:${col}; flex-shrink:0; margin-top:4px; box-shadow:0 0 8px ${col};"></span>
          <div style="flex:1;">
            <div style="font-size:12.5px; font-weight:700; color:${col};">${d.label}</div>
            <div style="font-size:11.5px; color:var(--ui-muted); line-height:1.6;">${d.desc}</div>
          </div>
        </div>`;
    }).join("");

    const usoolHtml = `
      <div class="qiraat-info-card">
        <strong style="color:var(--gold); font-size:13px;">📘 أصول قراءة الإمام ${safeEsc(qiraah.imam)} (${safeEsc(riwayah.short)})</strong>
        <div style="font-size:12px; color:var(--ui-text); line-height:1.65;">${safeEsc(riwayah.desc)}</div>
        <div class="qiraat-usool-grid">
          <div class="qiraat-usool-row"><span class="qiraat-usool-tag">• المد المتصل:</span><span>${safeEsc(qiraah.usool.maddMuttasil)}</span></div>
          <div class="qiraat-usool-row"><span class="qiraat-usool-tag">• المد المنفصل:</span><span>${safeEsc(qiraah.usool.maddMunfasil)}</span></div>
          <div class="qiraat-usool-row"><span class="qiraat-usool-tag">• ميم الجمع:</span><span>${safeEsc(qiraah.usool.meemJam)}</span></div>
          <div class="qiraat-usool-row"><span class="qiraat-usool-tag">• الإمالة والتقليل:</span><span>${safeEsc(qiraah.usool.imalah)}</span></div>
          <div class="qiraat-usool-row"><span class="qiraat-usool-tag">• أحكام الهمز:</span><span>${safeEsc(qiraah.usool.hamz)}</span></div>
          <div class="qiraat-usool-row"><span class="qiraat-usool-tag">• الإدغام:</span><span>${safeEsc(qiraah.usool.idgham)}</span></div>
        </div>
      </div>`;

    const diffsHtml = diffs.length
      ? diffs.map((item) => {
          const meta = DIFF_LEGEND.find((x) => x.cls === item.cls) || DIFF_LEGEND[0];
          const col = isDark ? meta.colorDark : meta.colorLight;
          return `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 11px; border-radius:11px; background:rgba(255,255,255,0.04); border-right:3px solid ${col};">
              <div style="font-family:'Amiri Quran','Amiri',serif; font-size:19px;">
                <span style="color:${col}; font-weight:700;">${safeEsc(item.rwWord)}</span>
                <span style="font-size:13px; color:var(--ui-muted); margin:0 6px;">⇄ حفص:</span>
                <span style="color:var(--ui-text);">${safeEsc(item.hafsWord)}</span>
              </div>
              <span style="font-size:10.5px; color:${col}; white-space:nowrap;">${safeEsc(item.label)}</span>
            </div>`;
        }).join("")
      : `<p style="font-size:12px; color:var(--ui-muted); text-align:center; padding:12px;">هذه الصفحة موافقة لرواية حفص عن عاصم في رسم الكلمات، مع تطبيق أصول الرواية في المدود والأداء.</p>`;

    document.getElementById("rwGuideBody").innerHTML = `
      <div class="search-group-header"><span>🎨 دليل ألوان الاختلاف عن حفص</span></div>
      ${legendHtml}
      <div class="search-group-header" style="margin-top:6px;"><span>🔍 كلمات الصفحة (${curPg}) المختلفة عن حفص</span><span class="search-count-pill">${diffs.length}</span></div>
      ${diffsHtml}
      <div class="search-group-header" style="margin-top:6px;"><span>📜 أصول القراءة والرواية</span></div>
      ${usoolHtml}
    `;

    modal.classList.remove("hidden");
  }

  // ================= 8. أدوات مساعدة + فهرس قراء MP3Quran =================
  function normAr(s = "") {
    return String(s).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();
  }
  function safeEsc(s = "") {
    return typeof escapeHtml === "function" ? escapeHtml(s) : String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function safeClock(sec) {
    if (typeof formatClock === "function") return formatClock(sec);
    if (!isFinite(sec) || sec < 0) return "00:00";
    return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
  }
  function notify(msg) { if (typeof showToast === "function") showToast(msg); }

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
              rn: r.name, mn: m.name, mnNorm: normAr(m.name),
              srv: m.server.endsWith("/") ? m.server : m.server + "/",
              sl: String(m.surah_list || ""), st: Number(m.surah_total || 0)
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
      const matched = apiRecitersRaw.filter((item) => riwayah.match(item.mnNorm) && hasSurahInList(item.sl, surahNum)).sort((a, b) => b.st - a.st);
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

  // ================= 9. حقن الـ CSS والواجهة =================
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

      /* الحفاظ التام على تنسيق الـ 15 سطراً في مصحف الروايات */
      .mushaf-app.riwayah-active .page-lines-box:not(.riwayah-lines-box) {
        display: none !important;
      }
      .riwayah-lines-box { display: none !important; }
      .mushaf-app.riwayah-active .riwayah-lines-box {
        display: flex !important;
        flex-direction: column;
        justify-content: space-between;
        flex: 1;
        width: 100%;
        overflow: hidden;
        padding: 2px 2px 4px;
      }
      .mushaf-app.riwayah-active .riwayah-lines-box.special-center {
        justify-content: center;
        gap: 10px;
      }
      .riwayah-lines-box .qcf-word { line-height: 1.45; }
      .riwayah-lines-box .qcf-word.rw-end-qcf { font-size: 0.94em; color: var(--mushaf-accent); }

      /* ألوان تلوين الاختلافات عن رواية حفص (نهاري — مطابقة لمصاحف القراءات الملونة) */
      .riwayah-lines-box .rw-diff-word {
        border-radius: 4px;
        padding: 0 1px;
        cursor: pointer;
        transition: opacity 0.15s ease;
      }
      .riwayah-lines-box .rw-diff-word:active { opacity: 0.7; }
      .riwayah-lines-box .rw-diff-farsh,
      .riwayah-lines-box .rw-diff-haraka { color: #e11d8a !important; }
      .riwayah-lines-box .rw-diff-silah  { color: #b45309 !important; }
      .riwayah-lines-box .rw-diff-badal  { color: #0891b2 !important; }
      .riwayah-lines-box .rw-diff-imalah { color: #dc2626 !important; }
      .riwayah-lines-box .rw-diff-idgham { color: #1d4ed8 !important; }
      .riwayah-lines-box .rw-diff-ra     { color: #16a34a !important; }
      .riwayah-lines-box .rw-diff-lam    { color: #2563eb !important; }
      .riwayah-lines-box .rw-diff-leen   { color: #65a30d !important; }

      /* ألوان تلوين الاختلافات في الوضع الليلي */
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-farsh,
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-haraka { color: #f472b6 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-silah  { color: #fbbf24 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-badal  { color: #22d3ee !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-imalah { color: #f87171 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-idgham { color: #60a5fa !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-ra     { color: #4ade80 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-lam    { color: #818cf8 !important; }
      [data-dark-paper="1"] .riwayah-lines-box .rw-diff-leen   { color: #a3e635 !important; }

      /* شريط دليل ألوان الرواية السفلي القابل للطي (مطابق لمصحف ورش وشعبة) */
      .rw-bottom-legend-bar {
        position: fixed;
        bottom: calc(6px + env(safe-area-inset-bottom, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 64;
        width: min(560px, calc(100% - 14px));
        background: rgba(255, 255, 255, 0.96);
        color: #1f2937;
        border: 1px solid rgba(15, 23, 42, 0.14);
        border-radius: 16px;
        box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.16);
        padding: 8px 12px;
        direction: rtl;
        transition: all 0.22s ease;
      }
      [data-dark-paper="1"] .rw-bottom-legend-bar {
        background: rgba(8, 24, 18, 0.95);
        color: #f3efe6;
        border-color: rgba(224, 190, 116, 0.35);
        box-shadow: 0 -6px 26px rgba(0, 0, 0, 0.55);
      }
      .rw-bottom-legend-bar.hidden { display: none !important; }
      .rw-legend-inner {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .rw-legend-grid {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 6px 8px;
        align-items: center;
      }
      .rw-legend-grid.cols-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .rw-legend-chip {
        display: inline-flex;
        align-items: center;
        justify-content: flex-start;
        gap: 5px;
        font-size: 10.5px;
        font-weight: 700;
        line-height: 1.25;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rw-legend-dot {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        flex-shrink: 0;
        display: inline-block;
      }
      .rw-legend-toggle-btn {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1px solid rgba(128, 128, 128, 0.25);
        background: transparent;
        color: inherit;
        font-size: 13px;
        font-weight: 900;
        cursor: pointer;
        flex-shrink: 0;
        display: grid;
        place-items: center;
      }
      .rw-bottom-legend-bar.collapsed {
        width: auto;
        padding: 4px 12px;
        border-radius: 999px;
      }
      .rw-bottom-legend-bar.collapsed .rw-legend-grid { display: none; }
      .rw-legend-mini-lbl { display: none; font-size: 11px; font-weight: 800; }
      .rw-bottom-legend-bar.collapsed .rw-legend-mini-lbl { display: inline; }

      /* الشريط العائم للرواية النشطة + زر الدليل */
      .active-riwayah-banner {
        position: fixed;
        top: calc(114px + env(safe-area-inset-top, 0px));
        left: 50%;
        transform: translateX(-50%);
        z-index: 63;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 999px;
        background: rgba(7, 21, 16, 0.95);
        border: 1.5px solid var(--gold);
        color: var(--gold);
        font-size: 11px;
        font-weight: 700;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.48);
        max-width: calc(100% - 16px);
        overflow-x: auto;
        scrollbar-width: none;
        white-space: nowrap;
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .active-riwayah-banner::-webkit-scrollbar { display: none; }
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
        flex-shrink: 0;
      }

      .qiraat-sheet-card { max-width: 600px !important; height: 91vh !important; max-height: 91vh !important; }
      .qiraat-imams-strip { display: flex; gap: 6px; overflow-x: auto; padding: 2px 2px 6px; scrollbar-width: none; flex-shrink: 0; }
      .qiraat-imams-strip::-webkit-scrollbar { display: none; }
      .qiraat-imam-chip {
        flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px;
        border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(255, 255, 255, 0.05);
        color: var(--ui-text); font-family: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
      }
      .qiraat-imam-chip .q-num {
        width: 20px; height: 20px; border-radius: 50%; background: rgba(224, 190, 116, 0.18);
        color: var(--gold); font-size: 11px; font-weight: 700; display: inline-grid; place-items: center;
      }
      .qiraat-imam-chip.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #081913; border-color: transparent; }
      .qiraat-imam-chip.active .q-num { background: rgba(8, 25, 19, 0.22); color: #081913; }

      .qiraat-mushaf-dl-box {
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(224, 190, 116, 0.09));
        border: 1.5px solid rgba(16, 185, 129, 0.45); border-radius: 15px; padding: 11px 12px;
        display: flex; flex-direction: column; gap: 8px;
      }
      .qiraat-dl-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .qiraat-dl-cta {
        border: none; border-radius: 11px; padding: 8px 14px; font-family: inherit; font-size: 12px;
        font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      }
      .qiraat-dl-cta.gold { background: linear-gradient(135deg, #eccd82, #c19442); color: #081913; }
      .qiraat-dl-cta.green { background: linear-gradient(135deg, #10b981, #047857); color: #fff; }
      .qiraat-dl-cta.danger { background: rgba(248, 113, 113, 0.16); color: #fca5a5; border: 1px solid rgba(248, 113, 113, 0.4); }

      .qiraat-info-card {
        background: rgba(0, 0, 0, 0.28); border: 1px solid rgba(224, 190, 116, 0.25);
        border-right: 3px solid var(--gold); border-radius: 14px; padding: 10px 12px;
        display: flex; flex-direction: column; gap: 6px;
      }
      .qiraat-usool-grid { display: flex; flex-direction: column; gap: 5px; margin-top: 4px; }
      .qiraat-usool-row {
        font-size: 11.5px; line-height: 1.55; color: var(--ui-text); background: rgba(255, 255, 255, 0.04);
        border-radius: 8px; padding: 5px 8px; display: flex; gap: 6px; align-items: baseline;
      }
      .qiraat-usool-row.detected { border: 1px dashed rgba(16, 185, 129, 0.45); background: rgba(16, 185, 129, 0.08); }
      .qiraat-usool-tag { color: var(--gold); font-weight: 700; white-space: nowrap; flex-shrink: 0; }
      .qiraat-reciter-card {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px;
        border-radius: 13px; border: 1px solid rgba(255, 255, 255, 0.08); background: rgba(255, 255, 255, 0.045);
      }
      .qiraat-reciter-card.is-playing { border-color: var(--gold); background: rgba(224, 190, 116, 0.14); }
      .qiraat-mode-badge { font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 999px; white-space: nowrap; }
      .qiraat-mode-badge.ayah { background: rgba(16, 185, 129, 0.18); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
      .qiraat-mode-badge.surah { background: rgba(224, 190, 116, 0.15); color: var(--gold); border: 1px solid rgba(224, 190, 116, 0.35); }
      .qiraat-player-dock {
        background: rgba(4, 14, 10, 0.9); border: 1px solid rgba(224, 190, 116, 0.45); border-radius: 16px;
        padding: 9px 11px; display: flex; flex-direction: column; gap: 6px; flex-shrink: 0;
      }
      .qiraat-dock-top { display: flex; align-items: center; gap: 8px; }
      .qiraat-dock-tools { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .qiraat-mini-chip {
        border: 1px solid rgba(255, 255, 255, 0.14); background: rgba(255, 255, 255, 0.06); color: var(--ui-text);
        border-radius: 8px; padding: 4px 8px; font-family: inherit; font-size: 11px; font-weight: 600; cursor: pointer;
      }
      .qiraat-mini-chip.active { background: var(--gold); color: #081913; border-color: transparent; }
    `;
    document.head.appendChild(style);
  }

  function injectQiraatUI() {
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

    if (!document.getElementById("activeRiwayahBanner")) {
      const b = document.createElement("div");
      b.id = "activeRiwayahBanner";
      b.className = "active-riwayah-banner hidden";
      b.innerHTML = `
        <span id="activeRiwayahBannerTxt">📖 برواية ورش</span>
        <button type="button" id="btnOpenActiveRwGuide" style="background:linear-gradient(135deg,#eccd82,#c19442); color:#081913;">📘 دليل الرواية والاختلافات</button>
        <button type="button" id="btnSwitchRiwayahFromBanner">تغيير</button>
        <button type="button" id="btnBackToHafsFromBanner" style="background:rgba(248,113,113,0.28); color:#fecaca;">عودة لحفص</button>
      `;
      document.getElementById("mushafApp")?.appendChild(b);
      document.getElementById("btnOpenActiveRwGuide")?.addEventListener("click", openActiveRiwayahGuideModal);
      document.getElementById("btnBackToHafsFromBanner")?.addEventListener("click", () => activateRiwayahMushaf("hafs"));
      document.getElementById("btnSwitchRiwayahFromBanner")?.addEventListener("click", () => document.getElementById("headerQiraatBtn")?.click());
    }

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
          <div class="qiraat-imams-strip" id="qiraatImamsStrip"></div>
          <div class="segmented-switch" id="qiraatRiwayatTabs" style="flex-shrink:0;"></div>
          <div class="sheet-scroll" id="qiraatBodyScroll" style="flex:1;">
            <div class="qiraat-mushaf-dl-box" id="qiraatMushafDownloadBox"></div>
            <div class="qiraat-info-card" id="qiraatUsoolCard"></div>
            <div class="search-group-header" style="margin-top:4px;">
              <span id="qiraatRecitersTitle">🎙️ القراء المتاحون لهذه الرواية</span>
              <span class="search-count-pill" id="qiraatRecitersCount">0</span>
            </div>
            <div id="qiraatRecitersList" style="display:flex; flex-direction:column; gap:7px;"></div>
          </div>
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
        </div>`;
      document.body.appendChild(modal);
      bindQiraatModalEvents();
    }
  }

  // ================= 10. منطق النافذة وتنزيل المصاحف والصوت =================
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
      box.innerHTML =
        '<div class="qiraat-dl-row">' +
          '<div>' +
            '<strong style="color:var(--gold); font-size:13px;">📖 مصحف رواية حفص عن عاصم (الأساسي)</strong>' +
            '<div style="font-size:11px; color:var(--ui-muted);">مصحف المدينة المنورة الأصلي بخط QCF V2 (15 سطراً)</div>' +
          '</div>' +
          (isCur
            ? '<span class="qiraat-mode-badge ayah">✅ المفتوح حالياً</span>'
            : '<button type="button" class="qiraat-dl-cta gold" id="btnOpenThisMushaf">📖 العودة لمصحف حفص</button>') +
        '</div>';
      document.getElementById("btnOpenThisMushaf")?.addEventListener("click", () => { activateRiwayahMushaf("hafs"); closeTenQiraatModal(); });
      return;
    }

    if (riwayah.hasMushafText) {
      const isDownloaded = downloadedRiwayatSet.has(riwayah.key);
      const isCurrentActive = activeRiwayahKey === riwayah.key;

      if (isDownloaded) {
        box.innerHTML =
          '<div class="qiraat-dl-row">' +
            '<div>' +
              '<strong style="color:#34d399; font-size:13px;">✅ مصحف ' + safeEsc(riwayah.name) + ' محفوظ أوفلاين</strong>' +
              '<div style="font-size:11px; color:var(--ui-muted);">15 سطراً + تلوين الاختلافات عن حفص + قراء الرواية في المشغل</div>' +
            '</div>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
              (isCurrentActive
                ? '<span class="qiraat-mode-badge ayah">مفتوح الآن ✓</span>'
                : '<button type="button" class="qiraat-dl-cta green" id="btnOpenThisMushaf">📖 فتح مصحف ' + safeEsc(riwayah.short) + '</button>') +
              '<button type="button" class="qiraat-dl-cta danger" id="btnDeleteThisMushaf">حذف</button>' +
            '</div>' +
          '</div>';

        document.getElementById("btnOpenThisMushaf")?.addEventListener("click", async () => {
          const ok = await activateRiwayahMushaf(riwayah.key, false, true);
          if (ok) closeTenQiraatModal();
        });
        document.getElementById("btnDeleteThisMushaf")?.addEventListener("click", async () => {
          if (activeRiwayahKey === riwayah.key) await activateRiwayahMushaf("hafs", true);
          await qDbDelete(riwayah.key);
          loadedMushafMem.delete(riwayah.key);
          downloadedRiwayatSet.delete(riwayah.key);
          renderImamsStrip();
          renderRiwayatAndContent(false);
          notify("تم حذف مصحف " + riwayah.short + " من الذاكرة.");
        });
      } else {
        box.innerHTML =
          '<div class="qiraat-dl-row">' +
            '<div style="flex:1; min-width:170px;">' +
              '<strong style="color:var(--gold); font-size:13px;">📖 مصحف رواية ' + safeEsc(riwayah.name) + ' الملون</strong>' +
              '<div style="font-size:11px; color:var(--ui-muted); line-height:1.5;">تصفحه الآن مباشرة بالإنترنت أو نزّله مرة واحدة (' + riwayah.approxSize + ') ليعمل معك أوفلاين بالكامل.</div>' +
            '</div>' +
            '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
              (isCurrentActive
                ? '<span class="qiraat-mode-badge ayah">مفتوح أونلاين ✓</span>'
                : '<button type="button" class="qiraat-dl-cta green" id="btnBrowseOnlineMushaf">🌐 تصفح الآن (أونلاين)</button>') +
              '<button type="button" class="qiraat-dl-cta gold" id="btnDownloadThisMushaf">⬇ تنزيل أوفلاين (' + riwayah.approxSize + ')</button>' +
            '</div>' +
          '</div>' +
          '<div id="qiraatDlProgWrap" class="hidden" style="display:flex; flex-direction:column; gap:4px;">' +
            '<div style="display:flex; justify-content:space-between; font-size:11px; color:var(--gold);">' +
              '<span id="qiraatDlProgTxt">جاري التنزيل...</span>' +
              '<span id="qiraatDlProgPct">0%</span>' +
            '</div>' +
            '<div class="offline-progress-track"><div class="offline-progress-fill" id="qiraatDlProgFill"></div></div>' +
          '</div>';

        document.getElementById("btnBrowseOnlineMushaf")?.addEventListener("click", async (e) => {
          const btn = e.currentTarget;
          btn.disabled = true;
          btn.textContent = "⏳ جاري الفتح...";
          const ok = await activateRiwayahMushaf(riwayah.key, false, true);
          if (ok) closeTenQiraatModal();
          else { btn.disabled = false; btn.textContent = "🌐 تصفح الآن (أونلاين)"; }
        });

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
              if (fill) fill.style.width = pct + "%";
              if (txt) txt.textContent = msg;
              if (pctEl) pctEl.textContent = pct + "%";
            });
            notify("✅ تم حفظ مصحف " + riwayah.short + " أوفلاين بنجاح — جاري فتحه...");
            renderImamsStrip();
            renderRiwayatAndContent(false);
            const ok = await activateRiwayahMushaf(riwayah.key, true, true);
            if (ok) closeTenQiraatModal();
          } catch (err) {
            console.error(err);
            btn.disabled = false;
            btn.textContent = "إعادة التنزيل أوفلاين";
            notify("تعذر تنزيل المصحف، تأكد من الاتصال بالإنترنت.");
          } finally {
            isDownloadingMushaf = false;
          }
        });
      }
      return;
    }

    box.innerHTML =
      '<div class="qiraat-dl-row">' +
        '<div>' +
          '<strong style="color:var(--gold); font-size:12.5px;">🎧 رواية ' + safeEsc(riwayah.name) + ' (صوت + أصول القراءة)</strong>' +
          '<div style="font-size:11px; color:var(--ui-muted); line-height:1.5;">المصحف النصي الرقمي الملون متاح للروايات الثمان (حفص، ورش، قالون، شعبة، الدوري، السوسي، البزي، قنبل) — ويمكنك هنا الاستماع لقراء هذه الرواية ودراسة أصولها.</div>' +
        '</div>' +
      '</div>';
  }

  function renderRiwayatAndContent(isLoadingApi) {
    if (!qVerse) return;
    const qiraah = TEN_QIRAAT[activeImamIdx] || TEN_QIRAAT[0];
    const riwayah = qiraah.riwayat[activeRiwayahIdx] || qiraah.riwayat[0];

    const tabsEl = document.getElementById("qiraatRiwayatTabs");
    tabsEl.innerHTML = qiraah.riwayat.map((rw, idx) => {
      const dlMark = rw.isDefaultHafs || downloadedRiwayatSet.has(rw.key) ? " ✓" : (rw.hasMushafText ? " ⬇" : "");
      return `<button type="button" class="seg-tab-btn ${idx === activeRiwayahIdx ? "active" : ""}" data-q-riwayah="${idx}"><span>رواية ${rw.short}${dlMark}</span></button>`;
    }).join("");

    tabsEl.querySelectorAll("[data-q-riwayah]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeRiwayahIdx = Number(btn.dataset.qRiwayah);
        renderRiwayatAndContent(false);
      });
    });

    renderMushafDownloadCard(riwayah);

    const usoolNotes = analyzeAyahUsool(qVerse.text, qiraah);
    document.getElementById("qiraatUsoolCard").innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong style="color:var(--gold); font-size:13.5px;">أصول رواية ${safeEsc(riwayah.name)}</strong>
        <span style="font-size:11px; color:var(--ui-muted);">${safeEsc(qiraah.city)} • ت ${safeEsc(qiraah.death)}</span>
      </div>
      <div style="font-size:12px; color:var(--ui-text); line-height:1.65;">${safeEsc(riwayah.desc)}</div>
      <div class="qiraat-usool-grid">
        ${usoolNotes.map((n) => `<div class="qiraat-usool-row ${n.active ? "detected" : ""}"><span class="qiraat-usool-tag">${n.active ? "✦ " : "• "}${safeEsc(n.tag)}:</span><span>${safeEsc(n.val)}</span></div>`).join("")}
      </div>`;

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
          if (item) return { start: Math.max(0, (Number(item.timestamp_from) / refTotalMs) * totalDur - 1.2), end: Math.min(totalDur, (Number(item.timestamp_to) / refTotalMs) * totalDur + 1.2) };
        }
      }
    } catch {}
    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === surahNum) : null;
    const totalAyat = sObj ? sObj.ayat : ayahNum;
    return { start: Math.max(0, ((ayahNum - 1) / totalAyat) * totalDur - 1), end: Math.min(totalDur, (ayahNum / totalAyat) * totalDur + 1) };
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
    document.getElementById("qiraatDockSub").textContent = rec.mode === "ayah" ? `رواية ${riwayah.name} • الآية ${qVerse.ayah} مباشرة` : `رواية ${riwayah.name} • جاري الانتقال لموضع الآية ${qVerse.ayah}...`;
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
        document.getElementById("qiraatDockSub").textContent = `رواية ${riwayah.name} • موضع الآية ${qVerse.ayah} (${safeClock(range.start)})`;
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
      if (estimatedAyahStartSec >= 0 && isFinite(qAudio.duration)) { qAudio.currentTime = estimatedAyahStartSec; if (qAudio.paused) qAudio.play().catch(() => {}); }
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
      if (qRepeatOn) { qAudio.currentTime = currentPlayingReciter?.mode === "surah" ? estimatedAyahStartSec : 0; qAudio.play().catch(() => {}); }
      else syncDockPlayState();
    });
    qAudio.addEventListener("error", () => { notify("تعذر تحميل صوت هذا القارئ، جرّب قارئاً آخر."); syncDockPlayState(); });
  }

  // ================= 11. التشغيل ومراقبة التقليب =================
  async function initTenQiraatModule() {
    injectQiraatStyles();
    injectQiraatUI();
    syncDarkFlagForQiraat();

    const keys = await qDbKeys();
    downloadedRiwayatSet = new Set(keys);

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

    window.addEventListener("resize", () => {
      if (activeRiwayahKey === "hafs") return;
      clearTimeout(window._rwFitT);
      window._rwFitT = setTimeout(() => {
        document.querySelectorAll(".riwayah-lines-box").forEach(fitRiwayahBoxLines);
      }, 120);
    });
    document.getElementById("mushafScaleSlider")?.addEventListener("input", () => {
      if (activeRiwayahKey === "hafs") return;
      requestAnimationFrame(() => document.querySelectorAll(".riwayah-lines-box").forEach(fitRiwayahBoxLines));
    });
    document.getElementById("quickNightBtn")?.addEventListener("click", () => setTimeout(syncDarkFlagForQiraat, 50));
    document.getElementById("mushafThemesList")?.addEventListener("click", () => setTimeout(syncDarkFlagForQiraat, 50));

    if (activeRiwayahKey && activeRiwayahKey !== "hafs") {
      const canAuto = downloadedRiwayatSet.has(activeRiwayahKey) || navigator.onLine !== false;
      if (canAuto) setTimeout(() => activateRiwayahMushaf(activeRiwayahKey, true, navigator.onLine !== false), 450);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTenQiraatModule);
  } else {
    initTenQiraatModule();
  }

  window.openTenQiraatModal = openTenQiraatModal;
  window.activateRiwayahMushaf = activateRiwayahMushaf;
  window.openActiveRiwayahGuideModal = openActiveRiwayahGuideModal;
})();
