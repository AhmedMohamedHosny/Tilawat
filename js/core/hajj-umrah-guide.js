// js/core/hajj-umrah-guide.js — v156: دليل العمرة والحج الكامل (أوفلاين 100% • عدّاد طواف وسعي تفاعلي بالاهتزاز • مناسك العمرة والحج • المواقيت • المحظورات • أدعية المشاعر)
(function () {
  "use strict";
  if (window.__TILAWAT_HAJJ_UMRAH_V156__) return;
  window.__TILAWAT_HAJJ_UMRAH_V156__ = true;

  const STATE_KEY = "tilawat_hajj_umrah_state_v1";

  const UMRAH_STEPS = [
    {
      id: "u1",
      num: 1,
      title: "الاستعداد والإحرام من الميقات",
      tag: "ركن",
      desc: "يُسن الاغتسال والتطيّب في البدن (لا الثياب) قبل الإحرام، ثم يلبس الرجل الإزار والرداء الأبيضين وتلبس المرأة ثيابها الشرعية الساترة دون نقاب أو قفازين. وعند الميقات ينوي الدخول في النسك ويقول: «لَبَّيْكَ اللَّهُمَّ عُمْرَةً».",
      dua: "لَبَّيْكَ اللَّهُمَّ لَبَّيْك، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْك، إِنَّ الحَمْدَ وَالنِّعْمَةَ لَكَ وَالمُلْك، لَا شَرِيكَ لَك.",
      tip: "تستمر التلبية للرجال برفع الصوت وللنساء خافتةً حتى الشروع في الطواف عند الكعبة."
    },
    {
      id: "u2",
      num: 2,
      title: "دخول المسجد الحرام ورؤية الكعبة",
      tag: "سنة",
      desc: "يُستحب دخول المسجد الحرام بالقدم اليمنى بسكينة وخشوع، وقول دعاء دخول المسجد، ثم التوجّه مباشرةً إلى المطاف والبدء من محاذاة الحجر الأسود.",
      dua: "بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.",
      tip: "تُقطع التلبية عند البدء في الطواف."
    },
    {
      id: "u3",
      num: 3,
      title: "الطواف حول الكعبة (7 أشواط)",
      tag: "ركن",
      desc: "يضطبع الرجل (يكشف كتفه الأيمن) في طواف العمرة كله، ويرمل (يسرع المشي مع تقارب الخطى) في الأشواط الثلاثة الأولى إن تيسّر. يبدأ من الحجر الأسود فيستلمه أو يشير إليه قائلاً «الله أكبر»، ويجعل الكعبة عن يساره ويطوف 7 أشواط كاملة، ويشير أو يستلم الركن اليماني دون تقبيل.",
      dua: "بين الركن اليماني والحجر الأسود: ﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾.",
      tip: "لا يوجد دعاء مخصص لكل شوط؛ ادعُ الله بما شئت من القرآن والأدعية الجامعة، واستخدم عدّاد الطواف في التبويب الأول."
    },
    {
      id: "u4",
      num: 4,
      title: "ركعتا الطواف وشرب ماء زمزم",
      tag: "سنة",
      desc: "بعد إتمام الشوط السابع يغطي الرجل كتفه الأيمن، ويصلي ركعتين خلف مقام إبراهيم عليه السلام أو في أي مكان بالمسجد الحرام (يقرأ في الأولى الكافرون وفي الثانية الإخلاص)، ثم يشرب من ماء زمزم ويتضلّع منه ويدعو الله.",
      dua: "﴿وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى﴾ — وعند زمزم: «اللهم إني أسألك علماً نافعاً ورزقاً واسعاً وشفاءً من كل داء».",
      tip: "لا تزاحم عند المقام؛ الصلاة تصح في أي موضع داخل المسجد الحرام."
    },
    {
      id: "u5",
      num: 5,
      title: "السعي بين الصفا والمروة (7 أشواط)",
      tag: "ركن",
      desc: "يتجه إلى الصفا، وعند دنوّه يقرأ: ﴿إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ﴾ ويقول: «أبدأ بما بدأ الله به». يرقى على الصفا ويستقبل القبلة ويكبر ثلاثاً ويدعو ثلاثاً. ثم يمشي نحو المروة (ويُسرع الرجل بين العلمين الأخضرين) فهذا شوط، ثم يعود للصفا فهذا شوط ثانٍ، حتى يُتم 7 أشواط تنتهي عند المروة.",
      dua: "«لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الأَحْزَابَ وَحْدَهُ» (تُقال 3 مرات على الصفا والمروة ويدعو بينها).",
      tip: "لا يُشترط الوضوء لصحة السعي وإن كان الأفضل، فالمرأة لو حاضت بعد الطواف تسعى وتتم عمرتها."
    },
    {
      id: "u6",
      num: 6,
      title: "الحلق أو التقصير والتحلل الكامل",
      tag: "واجب",
      desc: "يحلق الرجل شعر رأسه بالكامل (وهو الأفضل؛ فقد دعا النبي ﷺ للمحلقين ثلاثاً وللمقصرين مرة) أو يقصّر من جميع أنحاء رأسه. أما المرأة فتجمع شعرها وتقصّر من أطرافه قدر أُنملة (نحو 1–2 سم). وبذلك تتم العمرة ويحل كل ما حُرّم بالإحرام.",
      dua: "الحمد لله الذي بنعمته تتم الصالحات، اللهم تقبّل منا عمرتنا واغفر لنا ذنوبنا.",
      tip: "تأكد من تعميم التقصير على كامل الرأس للرجل لا من جانب واحد فقط."
    }
  ];

  const HAJJ_TYPES = [
    {
      name: "حج التمتع (الأفضل للآفاقي)",
      badge: "الأكثر شيوعاً",
      desc: "يُحرم بالعمرة في أشهر الحج، فيؤديها ويتحلل تحللاً كاملاً ويتمتع بكل المباحات حتى يوم 8 ذي الحجة، ثم يُحرم بالحج من مكانه بمكة. وعليه هدي (ذبيحة) فإن لم يجد صام 3 أيام في الحج و7 إذا رجع."
    },
    {
      name: "حج القِران",
      badge: "عمرة + حج معاً",
      desc: "يُحرم بالعمرة والحج معاً من الميقات («لبيك اللهم عمرة وحجاً»)، ويبقى على إحرامه حتى يتحلل يوم النحر (10 ذي الحجة)، وعليه هدي كالمتمتع."
    },
    {
      name: "حج الإفراد",
      badge: "حج فقط",
      desc: "يُحرم بالحج وحده من الميقات («لبيك اللهم حجاً»)، ويبقى على إحرامه حتى يوم النحر، وليس عليه هدي."
    }
  ];

  const HAJJ_DAYS = [
    {
      day: "8 ذي الحجة • يوم التروية",
      place: "مكة ← منى",
      summary: "يُحرم المتمتع بالحج من سكنه بمكة قبل الظهر، ويتوجه الحجاج إلى منى فيصلّون الظهر والعصر والمغرب والعشاء والفجر قصراً للرباعية بلا جمع، ويبيتون بها اقتداءً بالنبي ﷺ."
    },
    {
      day: "9 ذي الحجة • يوم عرفة (الركن الأعظم)",
      place: "منى ← عرفة ← مزدلفة",
      summary: "بعد طلوع الشمس يسير الحجاج إلى عرفة. يُصلى الظهر والعصر جمع تقديم وقصراً بأذان وإقامتين، ثم التفرغ الكامل للذكر والدعاء والتضرع مستقبلاً القبلة حتى غروب الشمس. بعد الغروب ينفرون بسكينة إلى مزدلفة فيصلّون المغرب والعشاء جمع تأخير ويبيتون فيها حتى الفجر."
    },
    {
      day: "10 ذي الحجة • يوم النحر (عيد الأضحى)",
      place: "مزدلفة ← منى ← مكة",
      summary: "أعماله الأربع بالترتيب الأفضل (ولو قدّم أو أخّر فلا حرج): (1) رمي جمرة العقبة الكبرى بـ 7 حصيات مكبّراً مع كل حصاة وتُقطع التلبية (2) ذبح الهدي للمتمتع والقارن (3) الحلق أو التقصير — وبفعل اثنين من ثلاثة يحصل التحلل الأصغر (4) طواف الإفاضة وسعي الحج — وبه يحصل التحلل الأكبر."
    },
    {
      day: "11 و 12 و 13 ذي الحجة • أيام التشريق",
      place: "منى",
      summary: "المبيت بمنى ليالي التشريق، ورمي الجمرات الثلاث كل يوم بعد الزوال (الظهر): الصغرى (7 حصيات ثم يدعو طويلاً)، ثم الوسطى (7 حصيات ثم يدعو)، ثم الكبرى (7 حصيات ولا يقف عندها). يجوز التعجل يوم 12 قبل غروب الشمس لمن أراد."
    },
    {
      day: "ختام الحج • طواف الوداع",
      place: "المسجد الحرام",
      summary: "عند إرادة السفر يطوف الحاج 7 أشواط ليكون آخر عهده بالبيت (ويسقط طواف الوداع عن الحائض والنفساء تخفيفاً من الله)."
    }
  ];

  const MAWAQIT = [
    { name: "ذو الحليفة (أبيار علي)", forWhom: "أهل المدينة المنورة ومن مرّ بها", dist: "~420 كم عن مكة", note: "أبعد المواقيت؛ وفيه مسجد الميقات المجهز للغسل والإحرام." },
    { name: "الجحفة (رابغ)", forWhom: "أهل مصر والشام والمغرب وشمال أفريقيا وأوروبا", dist: "~183 كم عن مكة", note: "ميقات المعتمرين والحجاج القادمين من مصر والشام؛ ويُحرم المسافر بالطائرة عند محاذاتها قبل الهبوط بنحو 30–40 دقيقة." },
    { name: "قرن المنازل (السيل الكبير / وادي محرم)", forWhom: "أهل نجد والطائف والخليج والرياض", dist: "~75 كم عن مكة", note: "يخدم القادمين من شرق المملكة ودول الخليج العربي." },
    { name: "يلملم (السعدية)", forWhom: "أهل اليمن وجنوب الجزيرة ومن مرّ بها", dist: "~92 كم عن مكة", note: "ميقات أهل اليمن والقادمين من جهة الجنوب." },
    { name: "ذات عرق", forWhom: "أهل العراق والمشرق ومن مرّ بها", dist: "~94 كم عن مكة", note: "ميقات أهل العراق وشمال شرق الجزيرة." }
  ];

  const PROHIBITIONS = [
    { title: "قص الشعر أو تقليم الأظفار", who: "للرجل والمرأة", rule: "يحرم إزالة شيء من شعر الرأس أو البدن أو الأظفار عمداً؛ فإن سقط شعرٌ دون قصد أثناء الوضوء أو التمشيط الخفيف فلا شيء عليه." },
    { title: "استعمال الطيب والعطور", who: "للرجل والمرأة", rule: "يحرم التطيب في البدن أو الثياب بعد عقد نية الإحرام (ويجوز التطيب في البدن قبل النية). يُفضل استخدام صابون بدون عطر." },
    { title: "لبس المخيط (المفصّل على البدن)", who: "للرجل فقط", rule: "يحرم على الرجل لبس القميص والسراويل والعمامة والخفين، ويلبس الإزار والرداء ونعلين يظهران الكعبين. (يجوز الحزام والساعة والنظارة والحقيبة)." },
    { title: "تغطية الرأس بملاصق", who: "للرجل فقط", rule: "يحرم على الرجل تغطية رأسه بطاقية أو غترة أو نحوها؛ لكن يجوز الاستظلال بالشمسية أو سقف السيارة أو الخيمة." },
    { title: "النقاب والقفازان", who: "للمرأة فقط", rule: "لا تنتقب المحرمة ولا تلبس القفازين، وإذا مرّ بها رجال أجانب تسدل خمارها من فوق رأسها على وجهها." },
    { title: "عقد النكاح والرفث والجماع", who: "للرجل والمرأة", rule: "يحرم الجماع ومقدماته وعقد النكاح أو الخطبة حال الإحرام." },
    { title: "صيد البر وقتله أو الإعانة عليه", who: "للرجل والمرأة", rule: "يحرم صيد حيوان البر المأكول أو تنفيره؛ ويُستثنى الفواسق المؤذية كالعقرب والحية والبعوض المؤذي." }
  ];

  const ALLOWED_ITEMS = [
    "الاغتسال بالماء وتبديل ملابس الإحرام بأخرى نظيفة.",
    "لبس الساعة، النظارة الطبية أو الشمسية، الحزام لحفظ المال والهاتف، وحمل الحقيبة.",
    "الاستظلال بالشمسية أو سقف السيارة أو المباني.",
    "وضع الضمادة أو اللاصق الطبي على الجرح وتناول الأدوية.",
    "غسل اليدين بصابون غير معطّر (وإن استعمل صابوناً عادياً للتنظيف لا للتطيب فرخّص فيه كثير من العلماء والأحوط غير المعطّر)."
  ];

  const HARAM_DUAS = [
    { place: "التلبية النبوية", text: "لَبَّيْكَ اللَّهُمَّ لَبَّيْك، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْك، إِنَّ الحَمْدَ وَالنِّعْمَةَ لَكَ وَالمُلْك، لَا شَرِيكَ لَك." },
    { place: "عند استلام الحجر الأسود أو الإشارة إليه", text: "بِسْمِ اللَّهِ، وَاللَّهُ أَكْبَرُ." },
    { place: "بين الركن اليماني والحجر الأسود", text: "﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾" },
    { place: "عند الصعود على الصفا والمروة", text: "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الأَحْزَابَ وَحْدَهُ." },
    { place: "خير دعاء يوم عرفة", text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ." },
    { place: "دعاء شرب ماء زمزم", text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نَافِعاً، وَرِزْقاً وَاسِعاً، وَعَمَلاً مُتَقَبَّلاً، وَشِفَاءً مِنْ كُلِّ دَاءٍ." },
    { place: "دعاء جامع في الطواف والسعي", text: "اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِأَهْلِي وَلِلْمُسْلِمِينَ، اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي، اللَّهُمَّ آتِ نَفْسِي تَقْوَاهَا وَزَكِّهَا أَنْتَ خَيْرُ مَنْ زَكَّاهَا." }
  ];

  let state = {
    subTab: "counter", // counter | umrah | hajj | mawaqit | rules | duas
    counterMode: "tawaf", // tawaf | sai
    tawafRound: 0,
    saiRound: 0,
    umrahDone: {}
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY) || "null");
    if (saved && typeof saved === "object") {
      state = { ...state, ...saved, umrahDone: (saved.umrahDone && typeof saved.umrahDone === "object") ? saved.umrahDone : {} };
    }
  } catch {}

  function saveState() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch {}
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }

  function injectStyles() {
    if (document.getElementById("tilawatHajjUmrahCss")) return;
    const css = [
      ".hu-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 54px; max-width: 960px; margin: 0 auto; }",
      ".hu-hero { padding: 20px 18px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 56%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border)); display: flex; flex-direction: column; gap: 10px; }",
      ".hu-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.5rem, 4vw, 2.05rem); color: var(--gold, #e0be74); }",
      ".hu-hero p { margin: 2px 0 0; font-size: 0.83rem; color: var(--muted); line-height: 1.65; }",
      ".hu-tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 3px; scrollbar-width: none; }",
      ".hu-tabs::-webkit-scrollbar { display: none; }",
      ".hu-tab { flex-shrink: 0; padding: 8px 13px; border-radius: 12px; font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); transition: all 0.15s ease; }",
      ".hu-tab.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".hu-card { padding: 17px 16px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 12px; }",
      ".hu-mode-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 5px; border-radius: 15px; background: color-mix(in srgb, var(--bg) 60%, var(--surface)); border: 1px solid var(--border); }",
      ".hu-mode-btn { padding: 10px 8px; border-radius: 11px; border: none; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.86rem; font-weight: 800; cursor: pointer; }",
      ".hu-mode-btn.active { background: linear-gradient(135deg, #10b981, #047857); color: #fff; box-shadow: 0 5px 16px rgba(16,185,129,0.28); }",
      ".hu-counter-stage { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 18px 12px; border-radius: 20px; background: color-mix(in srgb, var(--bg) 55%, var(--surface)); border: 1px solid var(--border); }",
      ".hu-ring-btn { position: relative; width: 206px; height: 206px; border-radius: 50%; border: none; background: radial-gradient(circle at 32% 28%, rgba(16,185,129,0.28), rgba(6,27,20,0.94)); cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; box-shadow: 0 16px 38px rgba(0,0,0,0.42); transition: transform 0.1s ease; user-select: none; }",
      ".hu-ring-btn:active { transform: scale(0.94); }",
      ".hu-ring-svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); pointer-events: none; }",
      ".hu-ring-num { font-size: 3.1rem; font-weight: 900; color: #f6df9d; line-height: 1; font-variant-numeric: tabular-nums; }",
      ".hu-ring-sub { font-size: 0.8rem; color: #a7f3d0; font-weight: 800; }",
      ".hu-dots-7 { display: flex; gap: 7px; justify-content: center; flex-wrap: wrap; }",
      ".hu-dot { width: 32px; height: 32px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); color: var(--muted); font-size: 0.78rem; font-weight: 900; display: grid; place-items: center; }",
      ".hu-dot.done { background: #10b981; color: #fff; border-color: transparent; }",
      ".hu-dot.cur { border-color: var(--gold, #e0be74); color: var(--gold, #e0be74); box-shadow: 0 0 0 3px rgba(224,190,116,0.2); }",
      ".hu-dua-box { width: 100%; padding: 14px 15px; border-radius: 16px; background: linear-gradient(145deg, rgba(224,190,116,0.12), rgba(16,185,129,0.08)); border: 1px solid rgba(224,190,116,0.42); display: flex; flex-direction: column; gap: 6px; }",
      ".hu-dua-txt { font-family: 'Amiri', serif; font-size: 1.18rem; line-height: 1.9; color: var(--text); }",
      ".hu-btn { padding: 8px 13px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }",
      ".hu-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".hu-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".hu-btn.danger { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.42); color: #fca5a5; }",
      ".hu-step-card { padding: 15px; border-radius: 17px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }",
      ".hu-step-card.is-done { border-color: rgba(16,185,129,0.55); background: rgba(16,185,129,0.08); }",
      ".hu-grid-2 { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; }",
      ".hu-pill { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: 999px; font-size: 0.7rem; font-weight: 800; background: rgba(224,190,116,0.18); color: var(--gold, #e0be74); }",
      ".hu-pill.em { background: rgba(16,185,129,0.18); color: #6ee7b7; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatHajjUmrahCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function getSaiDirectionText(completedCount) {
    if (completedCount >= 7) return "✅ أتممت السعي (7 أشواط) عند المروة — تقبّل الله منك!";
    const nextRound = completedCount + 1;
    const odd = nextRound % 2 === 1;
    return "الشوط " + nextRound + " من 7: " + (odd ? "من الصفا ⬅️ إلى المروة" : "من المروة ➡️ إلى الصفا");
  }

  function getTawafHintText(completedCount) {
    if (completedCount >= 7) return "✅ أتممت الطواف (7 أشواط) — توجه لركعتي الطواف وشرب ماء زمزم!";
    const nextRound = completedCount + 1;
    const raml = nextRound <= 3 ? " • (يُسن الرمل للرجال في هذا الشوط)" : "";
    return "الشوط " + nextRound + " من 7: من الحجر الأسود إلى الحجر الأسود" + raml;
  }

  function renderCounterTab() {
    const isTawaf = state.counterMode === "tawaf";
    const cur = isTawaf ? state.tawafRound : state.saiRound;
    const r = 92;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - Math.min(7, cur) / 7);
    const guideLine = isTawaf ? getTawafHintText(cur) : getSaiDirectionText(cur);
    const activeDuaTitle = isTawaf ? "الدعاء الثابت بين الركن اليماني والحجر الأسود:" : "الذكر الثابت عند الصفا والمروة (يُكرر 3 مرات مع الدعاء بينها):";
    const activeDuaBody = isTawaf
      ? "﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾ — وعند الحجر الأسود: «بِسْمِ اللَّهِ، وَاللَّهُ أَكْبَرُ»."
      : "اللَّهُ أَكْبَرُ (3 مرات) • لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ المُلْكُ وَلَهُ الحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الأَحْزَابَ وَحْدَهُ.";

    return [
      '<div class="hu-card">',
      '  <div class="hu-mode-switch">',
      '    <button type="button" class="hu-mode-btn ' + (isTawaf ? "active" : "") + '" data-hu-cmode="tawaf">🕋 عدّاد الطواف (' + state.tawafRound + '/7)</button>',
      '    <button type="button" class="hu-mode-btn ' + (!isTawaf ? "active" : "") + '" data-hu-cmode="sai">⛰️ عدّاد السعي (' + state.saiRound + '/7)</button>',
      '  </div>',
      '  <div class="hu-counter-stage">',
      '    <div style="font-size:0.9rem;font-weight:800;color:var(--gold);text-align:center;">' + esc(guideLine) + '</div>',
      '    <button type="button" class="hu-ring-btn" id="huCountTapBtn">',
      '      <svg class="hu-ring-svg" viewBox="0 0 206 206">',
      '        <circle cx="103" cy="103" r="' + r + '" fill="none" stroke="rgba(224,190,116,0.2)" stroke-width="9"/>',
      '        <circle cx="103" cy="103" r="' + r + '" fill="none" stroke="' + (cur >= 7 ? "#10b981" : "#e6c67c") + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>',
      '      </svg>',
      '      <span class="hu-ring-num">' + cur + ' / 7</span>',
      '      <span class="hu-ring-sub">' + (cur >= 7 ? "تقبّل الله منك ✓" : "اضغط عند إتمام الشوط (+1)") + '</span>',
      '    </button>',
      '    <div class="hu-dots-7">' +
            Array.from({ length: 7 }, (_, i) => {
              const n = i + 1;
              const cls = n <= cur ? "done" : (n === cur + 1 ? "cur" : "");
              return '<span class="hu-dot ' + cls + '">' + (n <= cur ? "✓" : n) + '</span>';
            }).join("") +
      '    </div>',
      '    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">',
      '      <button type="button" class="hu-btn" id="huCountDecBtn" ' + (cur <= 0 ? "disabled" : "") + '>↩️ تراجع (-1)</button>',
      '      <button type="button" class="hu-btn danger" id="huCountResetBtn">🔄 تصفير العدّاد</button>',
      (isTawaf && cur >= 7 ? '<button type="button" class="hu-btn emerald" id="huSwitchToSaiBtn">انتقل لعدّاد السعي ⛰️ ←</button>' : ''),
      '    </div>',
      '    <div class="hu-dua-box">',
      '      <strong style="font-size:0.8rem;color:var(--gold);">' + esc(activeDuaTitle) + '</strong>',
      '      <div class="hu-dua-txt">' + esc(activeDuaBody) + '</div>',
      '      <small style="font-size:0.73rem;color:var(--muted);">💡 تنبيه سنّي مهم: لم يثبت عن النبي ﷺ دعاء خاص لكل شوط بعينه؛ فادعُ بما فتح الله به عليك من خيري الدنيا والآخرة واقرأ ما تيسّر من القرآن.</small>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderUmrahTab() {
    const doneCnt = UMRAH_STEPS.filter((s) => state.umrahDone[s.id]).length;
    return [
      '<div class="hu-card">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
      '    <strong style="font-family:\'Amiri\',serif;font-size:1.3rem;color:var(--gold);">🕋 مناسك العمرة خطوة بخطوة (' + doneCnt + ' / ' + UMRAH_STEPS.length + ')</strong>',
      (doneCnt > 0 ? '<button type="button" class="hu-btn danger" id="huResetUmrahStepsBtn">🔄 تصفير القائمة</button>' : ''),
      '  </div>',
      UMRAH_STEPS.map((s) => {
        const done = Boolean(state.umrahDone[s.id]);
        return '<article class="hu-step-card ' + (done ? "is-done" : "") + '">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<div style="display:flex;align-items:center;gap:8px;">' +
              '<span class="hu-dot ' + (done ? "done" : "cur") + '">' + (done ? "✓" : s.num) + '</span>' +
              '<strong style="font-size:0.96rem;color:var(--gold);">' + esc(s.title) + '</strong>' +
              '<span class="hu-pill ' + (s.tag === "ركن" ? "em" : "") + '">' + esc(s.tag) + '</span>' +
            '</div>' +
            '<button type="button" class="hu-btn ' + (done ? "emerald" : "") + '" data-hu-ustep="' + s.id + '">' + (done ? "✓ أتممتها" : "☐ علّم كمكتمل") + '</button>' +
          '</div>' +
          '<p style="margin:0;font-size:0.84rem;line-height:1.8;color:var(--text);">' + esc(s.desc) + '</p>' +
          '<div class="hu-dua-box" style="padding:10px 12px;"><div class="hu-dua-txt" style="font-size:1.05rem;">' + esc(s.dua) + '</div></div>' +
          '<div style="font-size:0.75rem;color:var(--muted);">💡 ' + esc(s.tip) + '</div>' +
        '</article>';
      }).join("\n"),
      '</div>'
    ].join("\n");
  }

  function renderHajjTab() {
    return [
      '<div class="hu-card">',
      '  <strong style="font-family:\'Amiri\',serif;font-size:1.3rem;color:var(--gold);">🧭 أنواع أنساك الحج الثلاثة</strong>',
      '  <div class="hu-grid-2">' +
          HAJJ_TYPES.map((t) =>
            '<div class="hu-step-card">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
                '<strong style="color:var(--gold);font-size:0.94rem;">' + esc(t.name) + '</strong>' +
                '<span class="hu-pill em">' + esc(t.badge) + '</span>' +
              '</div>' +
              '<p style="margin:0;font-size:0.81rem;line-height:1.75;color:var(--muted);">' + esc(t.desc) + '</p>' +
            '</div>'
          ).join("") +
      '  </div>',
      '</div>',
      '<div class="hu-card">',
      '  <strong style="font-family:\'Amiri\',serif;font-size:1.3rem;color:var(--gold);">📅 أعمال الحج يوماً بيوم (8 إلى 13 ذي الحجة)</strong>',
      HAJJ_DAYS.map((d, idx) =>
        '<div class="hu-step-card">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong style="color:var(--gold);font-size:0.95rem;">' + (idx + 1) + '. ' + esc(d.day) + '</strong>' +
            '<span class="hu-pill">📍 ' + esc(d.place) + '</span>' +
          '</div>' +
          '<p style="margin:0;font-size:0.84rem;line-height:1.82;color:var(--text);">' + esc(d.summary) + '</p>' +
        '</div>'
      ).join("\n"),
      '</div>'
    ].join("\n");
  }

  function renderMawaqitTab() {
    return [
      '<div class="hu-card">',
      '  <strong style="font-family:\'Amiri\',serif;font-size:1.3rem;color:var(--gold);">📍 المواقيت المكانية الخمسة للإحرام</strong>',
      '  <p style="margin:0;font-size:0.82rem;color:var(--muted);line-height:1.7;">لا يجوز لمن أراد الحج أو العمرة أن يتجاوز ميقاته دون إحرام؛ ومن كان في الطائرة يغتسل ويلبس إحرامه في البيت أو المطار ثم يعقد النية ويلبّي عند إعلان الطيّار محاذاة الميقات.</p>',
      '  <div class="hu-grid-2">' +
          MAWAQIT.map((m) =>
            '<div class="hu-step-card">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
                '<strong style="color:var(--gold);font-size:0.96rem;">📍 ' + esc(m.name) + '</strong>' +
                '<span class="hu-pill">' + esc(m.dist) + '</span>' +
              '</div>' +
              '<div style="font-size:0.81rem;color:#6ee7b7;font-weight:700;">👥 ' + esc(m.forWhom) + '</div>' +
              '<p style="margin:0;font-size:0.8rem;color:var(--muted);line-height:1.68;">' + esc(m.note) + '</p>' +
            '</div>'
          ).join("") +
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderRulesTab() {
    return [
      '<div class="hu-card">',
      '  <strong style="font-family:\'Amiri\',serif;font-size:1.3rem;color:#fca5a5;">⚠️ محظورات الإحرام (ما يُمنع بعد عقد النية)</strong>',
      '  <div class="hu-grid-2">' +
          PROHIBITIONS.map((p) =>
            '<div class="hu-step-card" style="border-color:rgba(239,68,68,0.34);">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
                '<strong style="color:#fca5a5;font-size:0.9rem;">🚫 ' + esc(p.title) + '</strong>' +
                '<span class="hu-pill">' + esc(p.who) + '</span>' +
              '</div>' +
              '<p style="margin:0;font-size:0.8rem;line-height:1.72;color:var(--text);">' + esc(p.rule) + '</p>' +
            '</div>'
          ).join("") +
      '  </div>',
      '  <div style="padding:12px 14px;border-radius:14px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.38);font-size:0.81rem;line-height:1.75;">',
      '    <strong>⚖️ حكم من ارتكب محظوراً ناسياً أو جاهلاً:</strong> لا إثم عليه ولا فدية (بإجماع كثير من المحققين على رحمة الشريعة)، وعليه إزالة المحظور فور تذكّره. ومن احتاج لفعل محظور لعذر (كحلق الرأس لمرض) فعليه فدية أذى: صيام 3 أيام أو إطعام 6 مساكين أو ذبح شاة.',
      '  </div>',
      '</div>',
      '<div class="hu-card">',
      '  <strong style="font-family:\'Amiri\',serif;font-size:1.28rem;color:#6ee7b7;">✅ أمور مباحة للمُحرم (لا حرج فيها)</strong>',
      '  <ul style="margin:0;padding:0 20px 0 0;display:flex;flex-direction:column;gap:7px;font-size:0.83rem;line-height:1.75;">' +
          ALLOWED_ITEMS.map((a) => '<li>' + esc(a) + '</li>').join("") +
      '  </ul>',
      '</div>'
    ].join("\n");
  }

  function renderDuasTab() {
    return [
      '<div class="hu-card">',
      '  <strong style="font-family:\'Amiri\',serif;font-size:1.3rem;color:var(--gold);">🤲 أدعية الحرمين والمشاعر المأثورة (أوفلاين)</strong>',
      HARAM_DUAS.map((d, idx) =>
        '<div class="hu-dua-box">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<strong style="font-size:0.84rem;color:var(--gold);">🕋 ' + esc(d.place) + '</strong>' +
            '<button type="button" class="hu-btn" data-hu-copy-dua="' + idx + '" style="padding:4px 9px;font-size:0.74rem;">📋 نسخ</button>' +
          '</div>' +
          '<div class="hu-dua-txt">' + esc(d.text) + '</div>' +
        '</div>'
      ).join("\n"),
      '</div>'
    ].join("\n");
  }

  function render() {
    const root = document.getElementById("hajjUmrahRoot");
    if (!root) return;

    let paneHtml = "";
    if (state.subTab === "counter") paneHtml = renderCounterTab();
    else if (state.subTab === "umrah") paneHtml = renderUmrahTab();
    else if (state.subTab === "hajj") paneHtml = renderHajjTab();
    else if (state.subTab === "mawaqit") paneHtml = renderMawaqitTab();
    else if (state.subTab === "rules") paneHtml = renderRulesTab();
    else paneHtml = renderDuasTab();

    root.innerHTML = [
      '<div class="hu-hero">',
      '  <div>',
      '    <h2>دليل العمرة والحج الكامل 🕋</h2>',
      '    <p>رفيقك العملي داخل الحرمين الشريفين <strong>بدون إنترنت (أوفلاين 100%)</strong> — عدّاد تفاعلي لأشواط الطواف والسعي السبعة، شرح المناسك خطوة بخطوة، المواقيت، المحظورات، والأدعية الثابتة.</p>',
      '  </div>',
      '  <div class="hu-tabs">',
      '    <button type="button" class="hu-tab ' + (state.subTab === "counter" ? "active" : "") + '" data-hu-tab="counter">📿 عدّاد الطواف والسعي</button>',
      '    <button type="button" class="hu-tab ' + (state.subTab === "umrah" ? "active" : "") + '" data-hu-tab="umrah">🕋 مناسك العمرة</button>',
      '    <button type="button" class="hu-tab ' + (state.subTab === "hajj" ? "active" : "") + '" data-hu-tab="hajj">⛰️ مناسك الحج</button>',
      '    <button type="button" class="hu-tab ' + (state.subTab === "mawaqit" ? "active" : "") + '" data-hu-tab="mawaqit">📍 المواقيت الـ 5</button>',
      '    <button type="button" class="hu-tab ' + (state.subTab === "rules" ? "active" : "") + '" data-hu-tab="rules">⚠️ المحظورات والمباحات</button>',
      '    <button type="button" class="hu-tab ' + (state.subTab === "duas" ? "active" : "") + '" data-hu-tab="duas">🤲 أدعية المشاعر</button>',
      '  </div>',
      '</div>',
      paneHtml
    ].join("\n");

    root.querySelectorAll("[data-hu-tab]").forEach((b) => {
      b.onclick = () => { state.subTab = b.dataset.huTab; saveState(); render(); };
    });

    root.querySelectorAll("[data-hu-cmode]").forEach((b) => {
      b.onclick = () => { state.counterMode = b.dataset.huCmode; saveState(); render(); };
    });

    document.getElementById("huCountTapBtn")?.addEventListener("click", () => {
      const k = state.counterMode === "tawaf" ? "tawafRound" : "saiRound";
      if (state[k] >= 7) {
        toast("تقبّل الله منك! لقد أتممت الـ 7 أشواط ✓ — اضغط تصفير لبدء نسك جديد.");
        return;
      }
      state[k] += 1;
      if (navigator.vibrate) { try { navigator.vibrate(state[k] === 7 ? [45, 50, 80] : 22); } catch {} }
      saveState();
      if (state[k] === 7) toast("🎉 ما شاء الله! أتممت الـ 7 أشواط كاملة — تقبّل الله منك ✓");
      render();
    });

    document.getElementById("huCountDecBtn")?.addEventListener("click", () => {
      const k = state.counterMode === "tawaf" ? "tawafRound" : "saiRound";
      if (state[k] > 0) { state[k] -= 1; saveState(); render(); }
    });

    document.getElementById("huCountResetBtn")?.addEventListener("click", () => {
      const k = state.counterMode === "tawaf" ? "tawafRound" : "saiRound";
      if (state[k] === 0 || confirm("تصفير العدّاد والبدء من الصفر؟")) {
        state[k] = 0; saveState(); render();
      }
    });

    document.getElementById("huSwitchToSaiBtn")?.addEventListener("click", () => {
      state.counterMode = "sai"; saveState(); render();
    });

    root.querySelectorAll("[data-hu-ustep]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.huUstep;
        state.umrahDone[id] = !state.umrahDone[id];
        saveState();
        render();
      };
    });

    document.getElementById("huResetUmrahStepsBtn")?.addEventListener("click", () => {
      state.umrahDone = {}; saveState(); render();
    });

    root.querySelectorAll("[data-hu-copy-dua]").forEach((b) => {
      b.onclick = () => {
        const d = HARAM_DUAS[Number(b.dataset.huCopyDua)];
        if (d) navigator.clipboard?.writeText(d.place + ":\n" + d.text).then(() => toast("✅ تم نسخ الدعاء ✓")).catch(() => {});
      };
    });
  }

  function mount() {
    injectStyles();
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-hajj="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-hajj="1">' +
          '<span class="qh-ico">🕋</span>' +
          '<strong>العمرة والحج</strong><small>دليل أوفلاين + عدّاد طواف</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-hajj="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="hajj"]')?.click();
      };
    }
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mount, 160));
  } else {
    setTimeout(mount, 160);
  }
})();
