// mushaf-qiraat.js — محرك القراءات العشر المتواترة (10 أئمة • 20 رواية • صوت وتحليل أصول)
(function () {
  "use strict";

  const QIRAAT_CACHE_KEY = "tilawat_mp3quran_qiraat_v3";
  const QIRAAT_CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 أيام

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
          everyAyah: [],
          match: (n) => n.includes("بزي") || (n.includes("ابن كثير") && !n.includes("قنبل")),
          fallbacks: []
        },
        {
          key: "qunbul",
          name: "قنبل عن ابن كثير",
          short: "قنبل",
          desc: "قصر المنفصل، صلة ميم الجمع وهاء الكناية، وإبدال الصاد سيناً في (السراط) و(يبسط).",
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
          everyAyah: [],
          match: (n) => n.includes("هشام") || (n.includes("ابن عامر") && !n.includes("ذكوان")),
          fallbacks: []
        },
        {
          key: "ibn_dhakwan",
          name: "ابن ذكوان عن ابن عامر",
          short: "ابن ذكوان",
          desc: "توسط المتصل والمنفصل، إمالة (جاء، شاء، زاد، خاب، طاب)، وتحقيق الهمزتين.",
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
          desc: "الرواية الأشهر في العالم الإسلامي؛ تحقيق الهمز، توسط المدين، والسكتات الأربع الواجبة.",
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
          everyAyah: [],
          match: (n) => n.includes("حارث") || (n.includes("كسائي") && !n.includes("دوري")),
          fallbacks: []
        },
        {
          key: "duri_kisai",
          name: "الدوري عن الكسائي",
          short: "الدوري",
          desc: "أشهر روايات الكسائي؛ إمالة ذوات الياء وإمالة ما قبل هاء التأنيث وقفاً وإمالة (النارِ، الأبرارِ).",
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
          everyAyah: [],
          match: (n) => n.includes("وردان") || (n.includes("جعفر") && !n.includes("جماز")),
          fallbacks: []
        },
        {
          key: "ibn_jammaz",
          name: "ابن جماز عن أبي جعفر",
          short: "ابن جماز",
          desc: "يوافق ابن وردان في الأصول (قصر المنفصل، صلة ميم الجمع، إبدال الهمز، السكت على الفواتح) مع فروق فرشيّة يسيرة.",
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
          everyAyah: [],
          match: (n) => n.includes("رويس") || (n.includes("يعقوب") && !n.includes("روح")),
          fallbacks: []
        },
        {
          key: "rawh",
          name: "روح عن يعقوب",
          short: "روح",
          desc: "قصر المنفصل، ضم الهاء بعد الياء الساكنة، تحقيق الهمزتين، ووضوح المخارج بدون إمالة.",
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
          everyAyah: [],
          match: (n) => n.includes("اسحاق") || n.includes("خلف العاشر"),
          fallbacks: []
        },
        {
          key: "idris",
          name: "إدريس الحداد عن خلف العاشر",
          short: "إدريس",
          desc: "توسط المدين، الإمالة في ذوات الياء، ترك الغنة في الواو والياء، مع وجه السكت على (أل) و(شيء).",
          everyAyah: [],
          match: (n) => n.includes("ادريس") || n.includes("خلف العاشر"),
          fallbacks: []
        }
      ]
    }
  ];

  // ================= 2. أدوات مساعدة آمنة =================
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

  // ================= 3. جلب وفهرسة قراء الـ 20 رواية من MP3Quran v3 =================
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
        try {
          localStorage.setItem(QIRAAT_CACHE_KEY, JSON.stringify({ ts: Date.now(), items: slim }));
        } catch {}
        return apiRecitersRaw;
      } catch (e) {
        console.warn("Qiraat MP3Quran API fallback:", e);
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
    const set = surahListStr.split(",").map((x) => Number(x.trim()));
    return set.includes(Number(surahNum));
  }

  function getRecitersForRiwayah(riwayah, surahNum, ayahNum) {
    const s3 = String(surahNum).padStart(3, "0");
    const a3 = String(ayahNum).padStart(3, "0");
    const list = [];
    const seenUrls = new Set();

    // 1) القراء الفوريون آية بآية (EveryAyah)
    (riwayah.everyAyah || []).forEach((ea, idx) => {
      const url = `https://everyayah.com/data/${ea.folder}/${s3}${a3}.mp3`;
      seenUrls.add(url);
      list.push({
        id: `ea_${riwayah.key}_${idx}`,
        name: ea.name,
        moshafLabel: `${riwayah.name} • آية بآية فوري`,
        mode: "ayah",
        url
      });
    });

    // 2) القراء المعتمدون من MP3Quran v3 لهذه الرواية وهذه السورة تحديداً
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
        list.push({
          id: `mp3q_${riwayah.key}_${list.length}`,
          name: item.rn,
          moshafLabel: item.mn,
          mode: "surah",
          url
        });
      }
    }

    // 3) قراء احتياطيون في حال عدم تحميل الفهرس بعد
    if (!list.length && Array.isArray(riwayah.fallbacks)) {
      riwayah.fallbacks.forEach((fb, idx) => {
        const url = `${fb.server}${s3}.mp3`;
        if (seenUrls.has(url)) return;
        list.push({
          id: `fb_${riwayah.key}_${idx}`,
          name: fb.name,
          moshafLabel: riwayah.name,
          mode: "surah",
          url
        });
      });
    }

    return list;
  }

  // ================= 4. محلل أصول القراءة المطبقة على الآية الحالية =================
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

  // ================= 5. حقن التصميم (CSS) والنافذة (HTML) والزرار =================
  function injectQiraatStyles() {
    if (document.getElementById("tenQiraatStyles")) return;
    const style = document.createElement("style");
    style.id = "tenQiraatStyles";
    style.textContent = `
      .qiraat-sheet-card {
        max-width: 600px !important;
        height: 90vh !important;
        max-height: 90vh !important;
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
        box-shadow: 0 4px 14px rgba(224, 190, 116, 0.3);
      }
      .qiraat-imam-chip.active .q-num {
        background: rgba(8, 25, 19, 0.22);
        color: #081913;
      }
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
      .qiraat-usool-grid {
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-top: 4px;
      }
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
      .qiraat-usool-row.detected {
        border: 1px dashed rgba(16, 185, 129, 0.45);
        background: rgba(16, 185, 129, 0.08);
      }
      .qiraat-usool-tag {
        color: var(--gold);
        font-weight: 700;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .qiraat-reciter-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 13px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.045);
        transition: all 0.16s ease;
      }
      .qiraat-reciter-card.is-playing {
        border-color: var(--gold);
        background: rgba(224, 190, 116, 0.14);
        box-shadow: 0 4px 16px rgba(224, 190, 116, 0.18);
      }
      .qiraat-mode-badge {
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .qiraat-mode-badge.ayah {
        background: rgba(16, 185, 129, 0.18);
        color: #34d399;
        border: 1px solid rgba(16, 185, 129, 0.4);
      }
      .qiraat-mode-badge.surah {
        background: rgba(224, 190, 116, 0.15);
        color: var(--gold);
        border: 1px solid rgba(224, 190, 116, 0.35);
      }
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
      .qiraat-dock-top {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .qiraat-dock-tools {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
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
      .qiraat-mini-chip.active {
        background: var(--gold);
        color: #081913;
        border-color: transparent;
      }
    `;
    document.head.appendChild(style);
  }

  function injectQiraatModalAndButton() {
    // 1) زر القراءات العشر في قائمة الضغط المطول على الآية
    const actionScroll = document.querySelector("#ayahActionModal .sheet-scroll");
    if (actionScroll && !document.getElementById("actTenQiraatBtn")) {
      const btn = document.createElement("button");
      btn.className = "sheet-action-btn";
      btn.id = "actTenQiraatBtn";
      btn.style.borderColor = "rgba(224, 190, 116, 0.42)";
      btn.style.background = "linear-gradient(135deg, rgba(224,190,116,0.12), rgba(16,185,129,0.08))";
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/>
        </svg>
        <span>القراءات العشر المتواترة (20 رواية + استماع)</span>
      `;
      const compareBtn = document.getElementById("actCompareRecitersBtn");
      if (compareBtn && compareBtn.nextSibling) {
        actionScroll.insertBefore(btn, compareBtn.nextSibling);
      } else {
        actionScroll.prepend(btn);
      }
      btn.addEventListener("click", () => {
        if (typeof closeAyahActionSheet === "function") closeAyahActionSheet();
        const key = typeof activeActionKey !== "undefined" ? activeActionKey : null;
        const vObj = key && typeof versesByKey !== "undefined" ? versesByKey.get(key) : null;
        if (vObj) openTenQiraatModal(vObj);
        else notify("تعذر قراءة بيانات الآية، حاول مجدداً.");
      });
    }

    // 2) نافذة القراءات العشر الكاملة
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
                <h3>القراءات العشر المتواترة</h3>
                <div id="qiraatAyahSub" style="font-size:11.5px; color:var(--ui-muted);">سورة الفاتحة — الآية 1</div>
              </div>
            </div>
            <button class="ctrl-round-btn" id="closeTenQiraatBtn" aria-label="إغلاق">✕</button>
          </div>

          <div class="ayah-preview-box" id="qiraatAyahPreview" style="max-height:92px; padding:9px 12px; font-size:17.5px;"></div>

          <!-- شريط الأئمة العشرة -->
          <div class="qiraat-imams-strip" id="qiraatImamsStrip"></div>

          <!-- الراويان للإمام المختار -->
          <div class="segmented-switch" id="qiraatRiwayatTabs" style="flex-shrink:0;"></div>

          <!-- المحتوى القابل للتمرير (أصول الرواية + قراء الرواية) -->
          <div class="sheet-scroll" id="qiraatBodyScroll" style="flex:1;">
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

  // ================= 6. حالة النافذة ومشغل الصوت =================
  let qVerse = null;
  let activeImamIdx = 0; // يبدأ بالإمام نافع أو حسب آخر اختيار
  let activeRiwayahIdx = 0;
  let currentPlayingReciter = null;
  let qRepeatOn = false;
  const Q_SPEEDS = [1, 0.85, 1.25];
  let qSpeedIdx = 0;
  let estimatedAyahStartSec = 0;
  let estimatedAyahEndSec = 0;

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

    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === verseObj.surah) : null;
    document.getElementById("qiraatAyahSub").textContent = `سورة ${sObj ? sObj.name : verseObj.surah} — الآية ${verseObj.ayah}`;
    document.getElementById("qiraatAyahPreview").textContent = `﴿ ${verseObj.text} ﴾`;

    document.getElementById("tenQiraatModal")?.classList.remove("hidden");
    renderImamsStrip();
    renderRiwayatAndContent(true);

    // جلب فهرس قراء الـ 20 رواية في الخلفية ثم تحديث القائمة فوراً
    await ensureQiraatRecitersDirectory();
    if (!document.getElementById("tenQiraatModal")?.classList.contains("hidden")) {
      renderRiwayatAndContent(false);
    }
  }

  function renderImamsStrip() {
    const strip = document.getElementById("qiraatImamsStrip");
    if (!strip) return;
    strip.innerHTML = TEN_QIRAAT.map(
      (q, idx) => `
      <button type="button" class="qiraat-imam-chip ${idx === activeImamIdx ? "active" : ""}" data-q-imam="${idx}">
        <span class="q-num">${q.order}</span>
        <span>${q.imam}</span>
      </button>`
    ).join("");

    strip.querySelectorAll("[data-q-imam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeImamIdx = Number(btn.dataset.qImam);
        activeRiwayahIdx = 0;
        renderImamsStrip();
        renderRiwayatAndContent(false);
      });
    });
  }

  function renderRiwayatAndContent(isLoadingApi) {
    if (!qVerse) return;
    const qiraah = TEN_QIRAAT[activeImamIdx] || TEN_QIRAAT[0];
    const riwayah = qiraah.riwayat[activeRiwayahIdx] || qiraah.riwayat[0];

    // 1) تبويب الراويين
    const tabsEl = document.getElementById("qiraatRiwayatTabs");
    tabsEl.innerHTML = qiraah.riwayat
      .map(
        (rw, idx) => `
        <button type="button" class="seg-tab-btn ${idx === activeRiwayahIdx ? "active" : ""}" data-q-riwayah="${idx}">
          <span>رواية ${rw.short}</span>
        </button>`
      )
      .join("");

    tabsEl.querySelectorAll("[data-q-riwayah]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeRiwayahIdx = Number(btn.dataset.qRiwayah);
        renderRiwayatAndContent(false);
      });
    });

    // 2) بطاقة أصول القراءة المطبقة على الآية
    const usoolNotes = analyzeAyahUsool(qVerse.text, qiraah);
    document.getElementById("qiraatUsoolCard").innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <strong style="color:var(--gold); font-size:13.5px;">رواية ${safeEsc(riwayah.name)}</strong>
        <span style="font-size:11px; color:var(--ui-muted);">${safeEsc(qiraah.city)} • ت ${safeEsc(qiraah.death)}</span>
      </div>
      <div style="font-size:12px; color:var(--ui-text); line-height:1.65;">${safeEsc(riwayah.desc)}</div>
      <div class="qiraat-usool-grid">
        ${usoolNotes
          .map(
            (n) => `
          <div class="qiraat-usool-row ${n.active ? "detected" : ""}">
            <span class="qiraat-usool-tag">${n.active ? "✦ " : "• "}${safeEsc(n.tag)}:</span>
            <span>${safeEsc(n.val)}</span>
          </div>`
          )
          .join("")}
      </div>
    `;

    // 3) قائمة القراء المتاحين لهذه الرواية وهذه السورة
    const reciters = getRecitersForRiwayah(riwayah, qVerse.surah, qVerse.ayah);
    document.getElementById("qiraatRecitersTitle").textContent = `🎙️ قراء رواية ${riwayah.short} لهذه السورة`;
    document.getElementById("qiraatRecitersCount").textContent = `${reciters.length} قارئ`;

    const listEl = document.getElementById("qiraatRecitersList");
    if (!reciters.length) {
      listEl.innerHTML = isLoadingApi
        ? `<p style="text-align:center; padding:22px; color:var(--gold); font-size:12.5px;">جاري جلب قراء رواية ${safeEsc(riwayah.short)} من الخادم...</p>`
        : `<p style="text-align:center; padding:20px; color:var(--ui-muted); font-size:12.5px; line-height:1.7;">لا يتوفر تسجيل صوتي مرفوع حالياً لرواية <b>${safeEsc(riwayah.name)}</b> لهذه السورة على السيرفر.<br>جرّب الراوي الثاني أو قراءة أخرى من الشريط بالأعلى.</p>`;
      return;
    }

    listEl.innerHTML = reciters
      .map((rec) => {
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
      })
      .join("");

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
      if (qAudio.paused) {
        qAudio.play().catch(() => notify("تعذر تشغيل التلاوة."));
      } else {
        qAudio.pause();
      }
      return;
    }

    currentPlayingReciter = rec;
    estimatedAyahStartSec = 0;
    estimatedAyahEndSec = 0;

    const dock = document.getElementById("qiraatPlayerDock");
    dock?.classList.remove("hidden");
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
      qAudio.addEventListener(
        "loadedmetadata",
        async () => {
          if (!currentPlayingReciter || currentPlayingReciter.url !== rec.url) return;
          const range = await computeSurahAyahJumpSec(qVerse.surah, qVerse.ayah, qAudio.duration);
          estimatedAyahStartSec = range.start;
          estimatedAyahEndSec = range.end;
          if (range.start > 0.5) qAudio.currentTime = range.start;
          document.getElementById("qiraatDockSub").textContent =
            `رواية ${riwayah.name} • موضع الآية ${qVerse.ayah} (${safeClock(range.start)}) — استخدم -5ث / +5ث للتدقيق`;
        },
        { once: true }
      );
    }

    try {
      await qAudio.play();
    } catch {
      notify("تعذر تشغيل هذا القارئ حالياً، جرّب قارئاً آخر.");
    }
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
      if (isFinite(qAudio.duration) && qAudio.duration > 0) {
        qAudio.currentTime = (Number(e.target.value) / 100) * qAudio.duration;
      }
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

    document.getElementById("qiraatBack5Btn")?.addEventListener("click", () => {
      qAudio.currentTime = Math.max(0, (qAudio.currentTime || 0) - 5);
    });
    document.getElementById("qiraatFwd5Btn")?.addEventListener("click", () => {
      if (isFinite(qAudio.duration)) qAudio.currentTime = Math.min(qAudio.duration, (qAudio.currentTime || 0) + 5);
    });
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
      const pct = (qAudio.currentTime / qAudio.duration) * 100;
      const sb = document.getElementById("qiraatSeekbar");
      if (sb) sb.value = String(pct);
      document.getElementById("qiraatCurTime").textContent = safeClock(qAudio.currentTime);
      document.getElementById("qiraatTotTime").textContent = safeClock(qAudio.duration);

      // تكرار موضع الآية تلقائياً في حالة السورة الكاملة
      if (qRepeatOn && currentPlayingReciter?.mode === "surah" && estimatedAyahEndSec > estimatedAyahStartSec + 1) {
        if (qAudio.currentTime >= estimatedAyahEndSec) {
          qAudio.currentTime = estimatedAyahStartSec;
        }
      }
    });
    qAudio.addEventListener("ended", () => {
      if (qRepeatOn) {
        qAudio.currentTime = currentPlayingReciter?.mode === "surah" ? estimatedAyahStartSec : 0;
        qAudio.play().catch(() => {});
      } else {
        syncDockPlayState();
      }
    });
    qAudio.addEventListener("error", () => {
      notify("تعذر تحميل صوت هذا القارئ، جرّب قارئاً آخر.");
      syncDockPlayState();
    });
  }

  // ================= 7. التشغيل التلقائي عند جاهزية الصفحة =================
  function initTenQiraatModule() {
    injectQiraatStyles();
    injectQiraatModalAndButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTenQiraatModule);
  } else {
    initTenQiraatModule();
  }

  window.openTenQiraatModal = openTenQiraatModal;
})();