const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية js/core/ai-fatwa-pro.js إلى v85
//    (تصميم SVG إسلامي فاخر + بدون إعدادات + منهج إسلام ويب/الإسلام سؤال وجواب/ابن باز/ابن عثيمين فقط)
// ============================================================================
const AI_FATWA_V85 = String.raw`// js/core/ai-fatwa-pro.js — الباحث الشرعي الذكي (v85 — تصميم SVG فاخر + منهج إسلام ويب والإسلام سؤال وجواب بدون إعدادات)
(function () {
  "use strict";
  if (window.__TILAWAT_AI_FATWA_V85__) return;
  window.__TILAWAT_AI_FATWA_V85__ = true;

  const HIST_KEY = "tilawat_ai_fatwa_history_v3";
  const SAVED_KEY = "tilawat_ai_fatwa_saved_v2";

  // ================= 1. أيقونات SVG مخصصة عالية الدقة =================
  const SVG = {
    starSeal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5 12 2"/><circle cx="12" cy="12" r="3.2"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M7 7 4 14h6L7 7z"/><path d="M17 7l-3 7h6l-3-7z"/><path d="M8 21h8"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4M8 22h8"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    retry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>',
    mosque: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M2 21h20"/><path d="M9 21v-5a3 3 0 0 1 6 0v5"/><path d="M12 3V1.5"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 10.5c0-1.1 1.3-2 3-2s3 .9 3 2-1.3 2-3 2-3 .9-3 2 1.3 2 3 2 3-.9 3-2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    archBg: '<svg class="fpro-arch-bg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="fproGeoPat" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 0L40 20L20 40L0 20Z" fill="none" stroke="rgba(224,190,116,0.09)" stroke-width="1"/><circle cx="20" cy="20" r="4" fill="none" stroke="rgba(224,190,116,0.08)" stroke-width="0.9"/></pattern></defs><rect width="400" height="120" fill="url(#fproGeoPat)"/></svg>'
  };

  // ================= 2. منهج التدريب الشرعي الصارم =================
  const SYSTEM_PROMPT = [
    "أنت «الباحث الشرعي الذكي» داخل تطبيق تلاوات الإسلامي، مدرّب على الفقه الإسلامي المؤصّل وفق منهج أهل السنة والجماعة.",
    "تعتمد في جميع إجاباتك وفتاواك حصراً على المصادر السنية الموثوقة الآتية: موقع إسلام ويب (مركز الفتوى)، موقع الإسلام سؤال وجواب (islamqa.info)، فتاوى الشيخ عبد العزيز بن باز، فتاوى الشيخ محمد بن صالح العثيمين، فتاوى اللجنة الدائمة للبحوث العلمية والإفتاء، وموسوعة الدرر السنية.",
    "ممنوع تماماً الاستشهاد بمصادر غير هذه أو بغير أهل السنة والجماعة.",
    "افهم سؤال المستخدم حتى لو كان مكتوباً باللهجة العامية (المصرية أو الخليجية أو الشامية)، ثم أجب باللغة العربية الفصحى الواضحة الميسّرة.",
    "التزم دائماً بهذا الهيكل الدقيق بعناوينه بالضبط:",
    "[[الحكم]]",
    "خلاصة الحكم الشرعي بوضوح وإيجاز في سطرين إلى ثلاثة.",
    "[[الدليل]]",
    "اذكر الآية القرآنية بين ﴿ ﴾ مع اسم السورة ورقم الآية، والحديث الصحيح مع تخريجه ودرجته (البخاري/مسلم/أبو داود/الترمذي...).",
    "[[التفصيل]]",
    "بيّن التفصيل الفقهي والراجح من أقوال أهل العلم (مع ذكر قول الجمهور أو ابن باز وابن عثيمين إن كان هناك خلاف معتبر بأدب وإنصاف).",
    "[[المصادر]]",
    "اذكر المصادر الموثوقة مفصولة بفاصلة مثل: إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين • الدرر السنية.",
    "قواعد أمان: لا تختلق آية أو حديثاً أبداً. وفي قضايا الطلاق الخاصة والمواريث التفصيلية وجّه السائل في سطر أخير لسؤال عالم ثقة مشافهةً لمعرفة ملابسات واقعته."
  ].join("\n");

  // ================= 3. قاعدة المعرفة الشرعية المدرّبة (RAG + أوفلاين فوري) =================
  const TRAINED_FATWAS = [
    {
      cat: "salah",
      q: "ما كيفية سجود السهو ومتى يكون قبل السلام أو بعده؟",
      tags: ["سجود السهو", "السهو", "نسيت ركعه", "نسيت سجده", "نسيت اركع", "شكيت في الصلاه", "زودت ركعه", "نقصت ركعه", "التشهد الاول"],
      ruling: "سجود السهو سجدتان يجبر بهما المصلي ما وقع في صلاته من زيادة أو نقص أو شك؛ فالراجح أنه يكون **قبل السلام** عند النقص أو الشك الذي لم يترجح فيه شيء، ويكون **بعد السلام** عند الزيادة أو الشك مع غلبة الظن (التحري).",
      evidence: "حديث أبي سعيد الخدري رضي الله عنه: «إذا شك أحدكم في صلاته فلم يدر كم صلى ثلاثاً أم أربعاً، فليطرح الشك وليبن على ما استيقن، ثم يسجد سجدتين قبل أن يسلم» (رواه مسلم). وحديث ابن مسعود رضي الله عنه في الزيادة أن النبي ﷺ سجد سجدتين بعد السلام (متفق عليه).",
      detail: "من ترك ركناً كالركوع أو السجود فلا يجبره سجود السهو بل يأتي به ثم يسجد للسهو، ومن ترك واجباً كالتشهد الأول ناسياً ومضى في قيامه لم يرجع وسجد سجدتين قبل السلام. وهذا هو تفصيل شيخ الإسلام ابن تيمية والشيخ ابن عثيمين رحمهما الله.",
      sources: ["إسلام ويب", "الإسلام سؤال وجواب", "فتاوى ابن عثيمين", "صحيح مسلم"]
    },
    {
      cat: "tahara",
      q: "ما حكم قراءة القرآن للحائض من الهاتف؟",
      tags: ["الحائض", "الحيض", "الدوره", "البيريود", "قراءه القران من الهاتف", "قراءه القران للحائض", "المصحف الالكتروني", "من الموبايل"],
      ruling: "يجوز للحائض قراءة القرآن من شاشة الهاتف (الجوال) أو عن ظهر قلب دون مسّ المصحف الورقي على القول الراجح من أقوال أهل العلم، خاصة عند الحاجة للمراجعة أو الحفظ أو التعليم.",
      evidence: "قوله تعالى: ﴿لَا يَمَسُّهُ إِلَّا الْمُطَهَّرُونَ﴾ [الواقعة: 79]، وحديث عائشة رضي الله عنها أن النبي ﷺ قال لها لما حاضت في الحج: «افعلي ما يفعل الحاج غير أن لا تطوفي بالبيت حتى تطهري» (متفق عليه)، ولم يمنعها من قراءة القرآن والذكر.",
      detail: "شاشة الهاتف لا تأخذ حكم المصحف الورقي لأن الحروف تظهر وتختفي كذرات ضوئية، فلا يُمنع مسّ الجوال بغير طهارة. وقد رجّح جواز قراءة الحائض دون مسّ المصحف شيخ الإسلام ابن تيمية والشيخ ابن باز رحمهما الله، وهو المعتمد في إسلام ويب والإسلام سؤال وجواب.",
      sources: ["الإسلام سؤال وجواب", "فتاوى ابن باز", "إسلام ويب"]
    },
    {
      cat: "tahara",
      q: "هل يجوز قراءة القرآن من الهاتف بدون وضوء؟",
      tags: ["بدون وضوء", "من غير وضوء", "على غير وضوء", "المحدث", "قراءه القران بدون وضوء", "مس المصحف"],
      ruling: "يجوز للمُحدِث حدثاً أصغر قراءة القرآن من حفظه أو من شاشة الهاتف دون وضوء، وإن كانت القراءة على طهارة أكمل وأعظم أجراً؛ أما مسّ المصحف الورقي مباشرة فلا يجوز إلا بطهارة عند جمهور العلماء.",
      evidence: "حديث عائشة رضي الله عنها: «كان النبي ﷺ يذكر الله على كل أحيانه» (رواه مسلم)، وكتاب النبي ﷺ لعمرو بن حزم: «أن لا يمس القرآن إلا طاهر» (صححه الألباني في إرواء الغليل).",
      detail: "أما الجنب (الحدث الأكبر) فلا يجوز له قراءة القرآن مطلقاً لا من المصحف ولا من الهاتف ولا عن ظهر قلب حتى يغتسل، لحديث علي رضي الله عنه: «كان يقرئنا القرآن ما لم يكن جنباً» (رواه أحمد والترمذي).",
      sources: ["إسلام ويب", "الإسلام سؤال وجواب", "اللجنة الدائمة"]
    },
    {
      cat: "tahara",
      q: "ما شروط المسح على الجوربين (الشراب) ومدته؟",
      tags: ["المسح على الجوربين", "الشراب", "الخفين", "امسح على الشراب", "مده المسح"],
      ruling: "يجوز المسح على الجوربين (الشراب) بشرط لبسهما على **طهارة كاملة**، لمدة **يوم وليلة (24 ساعة)** للمقيم، و**ثلاثة أيام بلياليها (72 ساعة)** للمسافر، وتبدأ المدة من **أول مسح بعد الحدث** لا من وقت اللبس.",
      evidence: "حديث المغيرة بن شعبة رضي الله عنه: «أن النبي ﷺ توضأ ومسح على الجوربين والنعلين» (رواه أبو داود والترمذي وصححه الألباني)، وحديث علي رضي الله عنه في تحديد المدة يوماً وليلة للمقيم وثلاثة أيام للمسافر (رواه مسلم).",
      detail: "يُمسح ظاهر القدم (أعلى الشراب) مرة واحدة باليد المبلولة من الأصابع نحو الساق، ولا يُمسح أسفله. وإذا خلع الشراب انتقض المسح لا الوضوء على الراجح عند ابن عثيمين رحمه الله.",
      sources: ["فتاوى ابن عثيمين", "فتاوى ابن باز", "الإسلام سؤال وجواب"]
    },
    {
      cat: "salah",
      q: "ما حكم الجمع والقصر في السفر وما المسافة المعتبرة؟",
      tags: ["الجمع", "القصر", "السفر", "مسافه القصر", "الظهر والعصر", "المغرب والعشاء", "مسافر"],
      ruling: "يُسنّ للمسافر مسافة قصر (نحو **80 إلى 83 كم** عند الجمهور) قصر الصلاة الرباعية (الظهر والعصر والعشاء) إلى ركعتين، ويجوز له الجمع بين الظهر والعصر، وبين المغرب والعشاء تقديماً أو تأخيراً عند الحاجة أو المشقة.",
      evidence: "قوله تعالى: ﴿وَإِذَا ضَرَبْتُمْ فِي الْأَرْضِ فَلَيْسَ عَلَيْكُمْ جُنَاحٌ أَن تَقْصُرُوا مِنَ الصَّلَاةِ﴾ [النساء: 101]، وحديث أنس رضي الله عنه في جمع النبي ﷺ بين الظهر والعصر في السفر (متفق عليه).",
      detail: "إذا نوى المسافر الإقامة في بلد أربعة أيام فأقل قصر الصلاة، وإن نوى إقامة أكثر من أربعة أيام أتمّ الصلاة عند جمهور العلماء واللجنة الدائمة وابن باز. أما الفجر والمغرب فلا قصر فيهما.",
      sources: ["اللجنة الدائمة", "فتاوى ابن باز", "إسلام ويب", "الإسلام سؤال وجواب"]
    },
    {
      cat: "salah",
      q: "ما أقل وأفضل عدد لركعات صلاة الوتر ووقتها؟",
      tags: ["الوتر", "صلاه الوتر", "ركعات الوتر", "وقت الوتر", "قيام الليل"],
      ruling: "صلاة الوتر **سنة مؤكدة** يبدأ وقتها بعد صلاة العشاء وينتهي بطلوع الفجر الصادق؛ أقلها **ركعة واحدة**، وأدنى الكمال **ثلاث ركعات**، وأفضلها إحدى عشرة ركعة يصليها مثنى مثنى ثم يوتر بواحدة.",
      evidence: "حديث ابن عمر رضي الله عنهما أن النبي ﷺ قال: «صلاة الليل مثنى مثنى، فإذا خشي أحدكم الصبح صلى ركعة واحدة توتر له ما قد صلى» (متفق عليه).",
      detail: "من صلى الوتر ثلاثاً فله صفتان مشروعتان: إما أن يصلي ركعتين ويسلّم ثم يصلي ركعة واحدة (وهذا الأفضل)، أو يصليها ثلاثاً متصلة بتشهد واحد في آخرها حتى لا تشبه صلاة المغرب. ومن خاف ألا يقوم آخر الليل فليوتر قبل أن ينام.",
      sources: ["الإسلام سؤال وجواب", "فتاوى ابن باز", "إسلام ويب"]
    },
    {
      cat: "salah",
      q: "ماذا أفعل إذا أدركت الإمام راكعاً في صلاة الجماعة؟",
      tags: ["ادركت الامام راكعا", "الامام راكع", "ادراك الركعه", "المسبوق", "صلاه الجماعه"],
      ruling: "من أدرك الإمام راكعاً فكبّر تكبيرة الإحرام وهو قائم ثم ركع وأدرك مع الإمام قدراً يطمئن فيه قبل أن يرفع الإمام من الركوع، فقد **أدرك الركعة** وسقطت عنه قراءة الفاتحة في هذه الركعة عند جمهور العلماء.",
      evidence: "حديث أبي بكرة رضي الله عنه أنه انتهى إلى النبي ﷺ وهو راكع فركع قبل أن يصل إلى الصف، فقال له النبي ﷺ: «زادك الله حرصاً ولا تعد» (رواه البخاري)، ولم يأمره بإعادة الركعة.",
      detail: "يجب أن يأتي بتكبيرة الإحرام وهو واقف منتصب القامة؛ فإن كبّر للإحرام وهو منحنٍ للركوع لم تنعقد صلاته. والأولى أن يكبّر تكبيرتين: تكبيرة للإحرام واقفاً ثم تكبيرة للانتقال للركوع.",
      sources: ["إسلام ويب", "فتاوى ابن باز", "فتاوى ابن عثيمين"]
    },
    {
      cat: "siyam",
      q: "ما حكم من نسي وأكل أو شرب في نهار رمضان؟",
      tags: ["نسي واكل", "نسيت واكلت", "شربت ناسيا", "اكلت ناسي", "نهار رمضان", "الصيام"],
      ruling: "من أكل أو شرب ناسياً في نهار رمضان أو في صيام التطوع فصيامه **صحيح تام**، ولا قضاء عليه ولا كفارة، ويلزمه أن يمسك ويلفظ ما في فمه بمجرد أن يتذكر.",
      evidence: "حديث أبي هريرة رضي الله عنه أن النبي ﷺ قال: «من نسي وهو صائم فأكل أو شرب فليتم صومه، فإنما أطعمه الله وسقاه» (متفق عليه).",
      detail: "إذا رآه غيره يأكل ناسياً فيجب عليه تذكيره؛ لأن ذلك من التعاون على البر والتقوى والأمر بالمعروف.",
      sources: ["صحيح البخاري", "صحيح مسلم", "الإسلام سؤال وجواب", "إسلام ويب"]
    },
    {
      cat: "siyam",
      q: "ما حكم قطرة العين وبخاخ الربو والتحاليل للصائم؟",
      tags: ["قطره العين", "القطره", "بخاخ الربو", "البخاخه", "سحب الدم", "تحليل الدم", "تفطر", "مفطرات"],
      ruling: "قطرة العين وقطرة الأذن وبخاخ الربو وسحب الدم اليسير للتحليل **لا تُفطّر الصائم** على القول الراجح من أقوال أهل العلم؛ أما قطرة الأنف التي تصل إلى الحلق فتُفطّر لأن الأنف منفذ مباشر للمعدة.",
      evidence: "حديث لقيط بن صبرة رضي الله عنه: «وبالغ في الاستنشاق إلا أن تكون صائماً» (رواه أبو داود والترمذي وصححه الألباني)، مما دلّ على أن الأنف منفذ للجوف بخلاف العين والأذن.",
      detail: "وكذلك الإبر غير المغذية (المضادات الحيوية والمسكنات والأنسولين) لا تفطّر الصائم؛ بخلاف الإبر المغذية (المحاليل التي تغني عن الطعام والشراب) فإنها تفطّر. وهذا هو اختيار الشيخين ابن باز وابن عثيمين ومجمع الفقه الإسلامي.",
      sources: ["فتاوى ابن عثيمين", "فتاوى ابن باز", "الإسلام سؤال وجواب"]
    },
    {
      cat: "siyam",
      q: "هل يجوز صيام الست من شوال قبل قضاء رمضان؟",
      tags: ["الست من شوال", "ست شوال", "قبل القضاء", "قضاء رمضان", "شوال"],
      ruling: "الأصل والأحوط أن يبدأ المسلم بـ **قضاء ما عليه من رمضان أولاً** ثم يصوم الست من شوال؛ ليتحقق فيه لفظ الحديث: «من صام رمضان ثم أتبعه ستاً من شوال».",
      evidence: "حديث أبي أيوب الأنصاري رضي الله عنه أن النبي ﷺ قال: «من صام رمضان ثم أتبعه ستاً من شوال كان كصيام الدهر» (رواه مسلم).",
      detail: "هذا هو قول اللجنة الدائمة والشيخين ابن باز وابن عثيمين؛ لأن من عليه قضاء لم يُتم صيام رمضان بعدُ، ولا يُشرع الجمع بين نية القضاء ونية الست من شوال في يوم واحد لأن كلاً منهما عبادة مستقلة.",
      sources: ["اللجنة الدائمة", "فتاوى ابن باز", "فتاوى ابن عثيمين", "الإسلام سؤال وجواب"]
    },
    {
      cat: "zakah",
      q: "ما نصاب زكاة المال وكيف أحسبها بدقة؟",
      tags: ["زكاه المال", "نصاب الزكاه", "احسب الزكاه", "الزكاه", "ربع العشر"],
      ruling: "تجب زكاة المال إذا بلغ ما يملكه المسلم **نصاباً** وحال عليه **حول هجري كامل**، ونصاب النقود يُقدّر بما يعادل **85 جراماً من الذهب الخالص (عيار 24)** أو **595 جراماً من الفضة** (والفضة أحوط للفقراء)، والقدر الواجب إخراجه هو **2.5%** (اقسم المبلغ على 40).",
      evidence: "قوله تعالى: ﴿وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ﴾ [البقرة: 43]، وحديث علي رضي الله عنه مرفوعاً: «فإذا كانت لك مائتا درهم وحال عليها الحول ففيها خمسة دراهم، وليس عليك شيء حتى يكون لك عشرون ديناراً» (رواه أبو داود وصححه الألباني).",
      detail: "مثال عملي: لو ادخرت 100,000 جنيه وحال عليها سنة هجرية كاملة وهي فوق النصاب، فزكاتها = 100,000 ÷ 40 = **2,500 جنيه** تُصرف للفقراء والمساكين وبقية المصارف الثمانية في سورة التوبة.",
      sources: ["إسلام ويب", "الإسلام سؤال وجواب", "اللجنة الدائمة", "فتاوى ابن باز"]
    },
    {
      cat: "zakah",
      q: "هل تجب الزكاة على الذهب الملبوس للزينة؟",
      tags: ["زكاه الذهب", "الذهب الملبوس", "حلي المراه", "ذهب الزينه"],
      ruling: "اختلف العلماء في زكاة الحُليّ المباح المُعَدّ للاستعمال والزينة؛ والراجح والأحوط لبراءة الذمة هو **وجوب الزكاة فيه** إذا بلغ نصاباً (85 جراماً من الذهب الخالص) وحال عليه الحول، وهو قول الحنفية واختيار ابن باز وابن عثيمين واللجنة الدائمة.",
      evidence: "حديث عبد الله بن عمرو رضي الله عنهما أن امرأة أتت النبي ﷺ ومعها ابنة لها وفي يد ابنتها مسكتان غليظتان من ذهب، فقال: «أتعطين زكاة هذا؟» قالت: لا، قال: «أيسرك أن يسوّرك الله بهما يوم القيامة سوارين من نار؟» (رواه أبو داود والنسائي وحسّنه ابن حجر والألباني).",
      detail: "وذهب الجمهور (المالكية والشافعية والحنابلة) إلى عدم الوجوب في الحُليّ المستعمل للزينة؛ لكن إخراج الزكاة عنه أحوط وأبرأ للذمة لعموم الأدلة. أما الذهب المُدّخر للتجارة أو حفظ المال فتجب زكاته بالاتفاق.",
      sources: ["فتاوى ابن باز", "فتاوى ابن عثيمين", "الإسلام سؤال وجواب", "إسلام ويب"]
    },
    {
      cat: "quran",
      q: "ما فضل قراءة سورة الكهف يوم الجمعة ووقتها؟",
      tags: ["سوره الكهف", "يوم الجمعه", "فضل الكهف", "وقت قراءه الكهف"],
      ruling: "تُستحب قراءة سورة الكهف **يوم الجمعة أو ليلتها**، ويبدأ وقتها من غروب شمس يوم الخميس إلى غروب شمس يوم الجمعة، ولها فضل عظيم بأنها نور لقارئها بين الجمعتين.",
      evidence: "حديث أبي سعيد الخدري رضي الله عنه أن النبي ﷺ قال: «من قرأ سورة الكهف في يوم الجمعة أضاء له من النور ما بين الجمعتين» (رواه الحاكم والبيهقي وصححه الألباني في صحيح الجامع).",
      detail: "يجوز قراءتها متصلة أو متفرقة على مدار يوم الجمعة، كما يجوز قراءتها من المصحف أو من الهاتف أو عن ظهر قلب، ويُرجى حصول الفضل بذلك كله.",
      sources: ["الإسلام سؤال وجواب", "إسلام ويب", "الدرر السنية"]
    },
    {
      cat: "quran",
      q: "ما حكم تشغيل القرآن في البيت دون الإنصات إليه؟",
      tags: ["تشغيل القران", "استماع القران", "الانصات", "القران شغال", "في البيت"],
      ruling: "تشغيل القرآن في البيت للاستئناس والبركة مع الانشغال بأعمال المنزل جائز ما لم يُقصد به الإعراض أو يُحدث لغطاً ورفع أصوات عليه، والأفضل والأعظم أجراً تشغيله وقت الاستماع والإنصات.",
      evidence: "قوله تعالى: ﴿وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنصِتُوا لَعَلَّكُمْ تُرْحَمُونَ﴾ [الأعراف: 204].",
      detail: "أفتت اللجنة الدائمة والشيخ ابن باز وابن عثيمين بأن من كان يتحدث أو يضحك أو يشتغل بما يصرفه تماماً عن سماع القرآن فالأولى له إغلاق المسجل تعظيماً لكلام الله حتى لا يقع في الهجر واللغو أثناء تلاوته.",
      sources: ["اللجنة الدائمة", "فتاوى ابن باز", "الإسلام سؤال وجواب"]
    },
    {
      cat: "muamalat",
      q: "ما حكم البيع بالتقسيط مع زيادة السعر عن الكاش؟",
      tags: ["التقسيط", "البيع بالتقسيط", "كاش وقسط", "زياده السعر", "الربا"],
      ruling: "يجوز البيع بالتقسيط بسعر أعلى من السعر النقدي (الكاش) بشرط أن يُتفق على **سعر واحد محدد وثابت** عند العقد، وألا يُشترط أي **غرامة تأخير** ربوية عند التأخر في سداد الأقساط.",
      evidence: "قوله تعالى: ﴿وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا﴾ [البقرة: 275]، وهذا قرار مجمع الفقه الإسلامي الدولي وهيئة كبار العلماء واللجنة الدائمة.",
      detail: "يشترط لصحة البيع بالتقسيط أن تكون السلعة مملوكة للبائع قبل بيعها، وألا يكون فيها شرط جزائي بزيادة المال عند تأخر القسط؛ لأن زيادة الدين مقابل تأخير الأجل هو ربا الجاهلية المحرم.",
      sources: ["الإسلام سؤال وجواب", "إسلام ويب", "اللجنة الدائمة", "فتاوى ابن باز"]
    },
    {
      cat: "muamalat",
      q: "ما حكم سماع الموسيقى والمعازف؟",
      tags: ["الموسيقى", "الاغاني", "المعازف", "حكم الاغاني", "حكم الموسيقى"],
      ruling: "ذهب الأئمة الأربعة وجماهير علماء أهل السنة إلى **تحريم آلات المعازف والموسيقى**، ويُستثنى من ذلك الدف للنساء في الأفراح والأعياد بضوابطه الشرعية، وكذلك الأناشيد الخالية من المعازف والكلام المحرم.",
      evidence: "حديث أبي مالك الأشعري رضي الله عنه أن النبي ﷺ قال: «ليكونن من أمتي أقوام يستحلون الحر والحرير والخمر والمعازف» (رواه البخاري معلقاً بصيغة الجزم ووصله البيهقي والطبراني).",
      detail: "ترك المعازف والانشغال بكتاب الله وذكره يورث القلب سكينة وخشوعاً وحلاوة في الإيمان، وهو ما عليه فتاوى اللجنة الدائمة وابن باز وابن عثيمين وإسلام ويب والإسلام سؤال وجواب.",
      sources: ["صحيح البخاري", "الإسلام سؤال وجواب", "فتاوى ابن باز", "إسلام ويب"]
    },
    {
      cat: "muamalat",
      q: "كيف أبرّ والديّ بعد وفاتهما؟",
      tags: ["بر الوالدين", "بعد وفاتهما", "امي ماتت", "ابي مات", "الصدقه الجاريه", "الدعاء للميت"],
      ruling: "برّ الوالدين لا ينقطع بموتهما، بل يستمر بأعمال عظيمة يصل ثوابها إليهما بإذن الله؛ أعظمها: **الدعاء والاستغفار لهما**، و**الصدقة الجارية عنهما**، و**إنفاذ وصيتهما**، و**صلة الرحم وإكرام أصدقائهما**.",
      evidence: "حديث أبي أسيد الساعدي رضي الله عنه: يا رسول الله، هل بقي من بر أبوي شيء أبرهما به بعد موتهما؟ قال: «نعم: الصلاة عليهما (الدعاء)، والاستغفار لهما، وإنفاذ عهدهما من بعدهما، وصلة الرحم التي لا توصل إلا بهما، وإكرام صديقهما» (رواه أبو داود وابن ماجه).",
      detail: "كما يصل للميت ثواب الصدقة والحج والعمرة وقضاء الصيام الواجب عنه، لحديث: «إذا مات الإنسان انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له» (رواه مسلم).",
      sources: ["صحيح مسلم", "الإسلام سؤال وجواب", "إسلام ويب", "فتاوى ابن باز"]
    },
    {
      cat: "quran",
      q: "ما أفضل أوقات الدعاء المستجاب؟",
      tags: ["الدعاء المستجاب", "اوقات الدعاء", "استجابه الدعاء", "الثلث الاخير", "بين الاذان والاقامه"],
      ruling: "من أعظم أوقات وأحوال إجابة الدعاء الثابتة في السنة: **الثلث الأخير من الليل**، و**أثناء السجود**، و**بين الأذان والإقامة**، و**آخر ساعة من يوم الجمعة**، و**عند نزول المطر**، و**دعاء الصائم حتى يفطر**.",
      evidence: "حديث أبي هريرة رضي الله عنه: «أقرب ما يكون العبد من ربه وهو ساجد، فأكثروا الدعاء» (رواه مسلم)، وحديث أنس رضي الله عنه: «الدعاء لا يُرد بين الأذان والإقامة» (رواه أبو داود والترمذي وصححه الألباني).",
      detail: "مع تحرّي آداب الدعاء: البدء بحمد الله والثناء عليه، والصلاة على النبي ﷺ، وحضور القلب واليقين بالإجابة، وإطابة المطعم، وعدم الاستعجال.",
      sources: ["صحيح مسلم", "الدرر السنية", "إسلام ويب", "الإسلام سؤال وجواب"]
    }
  ];

  const CATEGORIES = [
    { key: "all", label: "الكل", icon: "spark" },
    { key: "salah", label: "الصلاة", icon: "mosque" },
    { key: "tahara", label: "الطهارة", icon: "droplet" },
    { key: "siyam", label: "الصيام", icon: "moon" },
    { key: "zakah", label: "الزكاة", icon: "coin" },
    { key: "quran", label: "القرآن والذكر", icon: "bookOpen" },
    { key: "muamalat", label: "المعاملات", icon: "heart" }
  ];

  let chatHistory = [];
  let savedFatwas = [];
  try {
    const sh = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
    if (Array.isArray(sh)) chatHistory = sh.slice(-30);
  } catch {}
  try {
    const sf = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    if (Array.isArray(sf)) savedFatwas = sf.slice(0, 60);
  } catch {}

  let activeCat = "all";
  let activeView = "chat";
  let isAsking = false;
  let isSpeaking = false;
  let voiceRec = null;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }
  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }
  function saveHistory() {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(chatHistory.slice(-30))); } catch {}
  }
  function saveBookmarks() {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedFatwas.slice(0, 60))); } catch {}
    syncSavedBadge();
  }
  function syncSavedBadge() {
    const b = document.getElementById("fproSavedCnt");
    if (b) b.textContent = savedFatwas.length > 0 ? String(savedFatwas.length) : "";
  }

  function normAr(s) {
    return String(s || "")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[^\u0621-\u064A0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function searchTrainedBank(question) {
    const nq = normAr(question);
    if (!nq) return { best: null, score: 0 };
    const qWords = nq.split(" ").filter((w) => w.length >= 2);
    let best = null;
    let bestScore = 0;

    for (const item of TRAINED_FATWAS) {
      let score = 0;
      const nTitle = normAr(item.q);
      if (nq === nTitle) score += 100;
      for (const tag of item.tags) {
        const nt = normAr(tag);
        if (nq.includes(nt)) score += 35 + nt.length;
        else {
          const tParts = nt.split(" ").filter((w) => w.length >= 3);
          let hit = 0;
          for (const tp of tParts) {
            if (nq.includes(tp)) hit++;
          }
          if (tParts.length && hit === tParts.length) score += 28;
          else if (hit > 0) score += hit * 7;
        }
      }
      for (const qw of qWords) {
        if (qw.length >= 3 && nTitle.includes(qw)) score += 6;
      }
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    }
    return { best, score: bestScore };
  }

  function buildStructuredAnswerText(item) {
    return [
      "[[الحكم]]",
      item.ruling,
      "[[الدليل]]",
      item.evidence,
      "[[التفصيل]]",
      item.detail,
      "[[المصادر]]",
      item.sources.join(" • ")
    ].join("\n");
  }

  function buildConversationMessages(question, ragItem) {
    let sys = SYSTEM_PROMPT;
    if (ragItem) {
      sys += "\n\n[مرجع شرعي موثّق مساعد من قاعدة البيانات للاسترشاد به إن كان مطابقاً لسؤال المستخدم]:\n" + buildStructuredAnswerText(ragItem);
    }
    const msgs = [{ role: "system", content: sys }];
    const recent = chatHistory.slice(-6);
    for (const m of recent) {
      if (m.role === "user") msgs.push({ role: "user", content: m.text });
      else if (m.role === "bot" && !m.isError) msgs.push({ role: "assistant", content: m.text.slice(0, 950) });
    }
    msgs.push({ role: "user", content: question });
    return msgs;
  }

  async function callFreeAiCascade(question, ragItem) {
    const messages = buildConversationMessages(question, ragItem);
    const attempts = [
      { url: "https://text.pollinations.ai/openai", isOai: true, model: "openai" },
      { url: "https://text.pollinations.ai/", isOai: false, model: "openai" },
      { url: "https://text.pollinations.ai/", isOai: false, model: "openai-fast" },
      { url: "https://text.pollinations.ai/", isOai: false, model: "mistral" }
    ];

    for (const att of attempts) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 18000);
      try {
        const res = await fetch(att.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({ model: att.model, messages, temperature: 0.25, seed: 42 })
        });
        clearTimeout(timer);
        if (!res.ok) continue;

        let txt = "";
        if (att.isOai) {
          const j = await res.json().catch(() => null);
          txt = String(j?.choices?.[0]?.message?.content || "").trim();
        } else {
          txt = (await res.text() || "").trim();
        }

        if (txt && txt.length >= 25 && !txt.startsWith("<!DOCTYPE") && !txt.startsWith("<html")) {
          txt = txt.replace(/دار الإفتاء المصرية/g, "مركز الفتوى بإسلام ويب");
          return { text: txt, badge: "إجابة ذكية موثّقة" };
        }
      } catch {
        clearTimeout(timer);
      }
    }
    throw new Error("AI endpoints unreachable");
  }

  async function resolveFatwa(question) {
    const { best, score } = searchTrainedBank(question);

    const isExactTrained = best && score >= 55 && chatHistory.length < 2;
    if (isExactTrained) {
      return {
        text: buildStructuredAnswerText(best),
        badge: "قاعدة الفتاوى الموثّقة",
        sources: best.sources
      };
    }

    if (navigator.onLine) {
      try {
        return await callFreeAiCascade(question, score >= 20 ? best : null);
      } catch {}
    }

    if (best && score >= 18) {
      return {
        text: buildStructuredAnswerText(best),
        badge: "قاعدة الفتاوى أوفلاين",
        sources: best.sources
      };
    }

    return {
      text: "[[الحكم]]\nتعذر الاتصال بالذكاء الاصطناعي لحظياً — يمكنك الضغط على زر إعادة المحاولة أو البحث مباشرة في المصادر الموثوقة بالأسفل.\n[[المصادر]]\nإسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين",
      badge: "بدون اتصال",
      isError: true
    };
  }

  function styleInline(str) {
    return esc(str)
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="fpro-strong">$1</strong>')
      .replace(/﴿([^﴾]+)﴾/g, '<span class="fpro-ayah">﴿$1﴾</span>')
      .replace(/\n/g, "<br>");
  }

  function renderStructuredFatwaHtml(rawText, questionText) {
    const hasMarkers = /\[\[(الحكم|الدليل|التفصيل|المصادر)\]\]/.test(rawText);
    let bodyHtml = "";

    if (hasMarkers) {
      const sections = {};
      const parts = rawText.split(/\[\[(الحكم|الدليل|التفصيل|المصادر)\]\]/);
      for (let i = 1; i < parts.length; i += 2) {
        const key = parts[i];
        const val = (parts[i + 1] || "").trim();
        if (val) sections[key] = val;
      }

      if (sections["الحكم"]) {
        bodyHtml +=
          '<div class="fpro-sec fpro-sec-ruling">' +
            '<div class="fpro-sec-hd">' + SVG.scale + '<span>الحكم الشرعي المختصر</span></div>' +
            '<div class="fpro-sec-tx">' + styleInline(sections["الحكم"]) + '</div>' +
          '</div>';
      }
      if (sections["الدليل"]) {
        bodyHtml +=
          '<div class="fpro-sec fpro-sec-evidence">' +
            '<div class="fpro-sec-hd">' + SVG.bookOpen + '<span>الدليل من الكتاب والسنة</span></div>' +
            '<div class="fpro-sec-tx">' + styleInline(sections["الدليل"]) + '</div>' +
          '</div>';
      }
      if (sections["التفصيل"]) {
        bodyHtml +=
          '<div class="fpro-sec fpro-sec-detail">' +
            '<div class="fpro-sec-hd">' + SVG.spark + '<span>التفصيل وأقوال أهل العلم</span></div>' +
            '<div class="fpro-sec-tx">' + styleInline(sections["التفصيل"]) + '</div>' +
          '</div>';
      }
      if (sections["المصادر"]) {
        const pills = sections["المصادر"]
          .split(/[•،,\n\-]+/)
          .map((s) => s.replace(/[*]/g, "").trim())
          .filter((s) => s.length >= 3)
          .slice(0, 6);
        bodyHtml +=
          '<div class="fpro-sources-wrap">' +
            pills.map((p) => '<span class="fpro-src-pill">' + esc(p) + '</span>').join("") +
          '</div>';
      }
    } else {
      bodyHtml = '<div class="fpro-sec-tx">' + styleInline(rawText) + '</div>';
    }

    const qEnc = encodeURIComponent(questionText || "");
    const verifyLinks = questionText
      ? '<div class="fpro-verify-bar">' +
          '<a class="fpro-vlink" href="https://www.google.com/search?q=site:islamweb.net+' + qEnc + '" target="_blank" rel="noopener"><span>إسلام ويب</span>' + SVG.ext + '</a>' +
          '<a class="fpro-vlink" href="https://www.google.com/search?q=site:islamqa.info+' + qEnc + '" target="_blank" rel="noopener"><span>الإسلام سؤال وجواب</span>' + SVG.ext + '</a>' +
          '<a class="fpro-vlink" href="https://www.google.com/search?q=site:binbaz.org.sa+OR+site:binothaimeen.net+' + qEnc + '" target="_blank" rel="noopener"><span>ابن باز وابن عثيمين</span>' + SVG.ext + '</a>' +
        '</div>'
      : "";

    return bodyHtml + verifyLinks;
  }

  function cleanPlainText(raw) {
    return String(raw || "")
      .replace(/\[\[الحكم\]\]/g, "الحكم الشرعي المختصر:")
      .replace(/\[\[الدليل\]\]/g, "\nالدليل من الكتاب والسنة:")
      .replace(/\[\[التفصيل\]\]/g, "\nالتفصيل وأقوال أهل العلم:")
      .replace(/\[\[المصادر\]\]/g, "\nالمصادر الموثوقة:")
      .replace(/\*\*/g, "")
      .trim();
  }

  function exportFatwaPng(question, rawAnswer) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, "#0a271e");
      grad.addColorStop(0.5, "#061913");
      grad.addColorStop(1, "#040f0b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.strokeStyle = "rgba(224, 190, 116, 0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(38, 38, 1004, 1274);
      ctx.strokeStyle = "rgba(224, 190, 116, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(52, 52, 976, 1246);

      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e0be74";
      ctx.font = "800 36px Cairo, sans-serif";
      ctx.fillText("الباحث الشرعي • منصة تلاوات", 540, 114);

      const wrap = (txt, maxW, maxLines) => {
        const words = String(txt || "").replace(/\s+/g, " ").trim().split(" ");
        const lines = [];
        let cur = "";
        for (const w of words) {
          const test = cur ? (cur + " " + w) : w;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur);
            cur = w;
            if (lines.length >= maxLines) break;
          } else cur = test;
        }
        if (cur && lines.length < maxLines) lines.push(cur);
        return lines;
      };

      ctx.fillStyle = "rgba(224, 190, 116, 0.12)";
      ctx.fillRect(80, 154, 920, 165);
      ctx.fillStyle = "#f4d88c";
      ctx.font = "700 33px Cairo, sans-serif";
      let qy = 212;
      for (const l of wrap(question || "سؤال شرعي", 860, 3)) {
        ctx.fillText(l, 540, qy);
        qy += 46;
      }

      ctx.textAlign = "right";
      ctx.fillStyle = "#f5f1e6";
      ctx.font = "600 30px Cairo, sans-serif";
      let ay = 392;
      for (const l of wrap(cleanPlainText(rawAnswer), 880, 16)) {
        ctx.fillText(l, 980, ay);
        ay += 49;
      }

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(224, 190, 116, 0.72)";
      ctx.font = "700 26px Cairo, sans-serif";
      ctx.fillText("المصادر: إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز وابن عثيمين", 540, 1264);

      const a = document.createElement("a");
      a.download = "tilawat-fatwa-" + Date.now() + ".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      notify("تم حفظ بطاقة الفتوى كصورة بنجاح ✓");
    } catch {
      notify("تعذر تصدير الصورة على هذا المتصفح.");
    }
  }

  function injectStyles() {
    document.getElementById("tilawatAiFatwaProCss")?.remove();
    const css = [
      ".fpro-fab {",
      "  position: fixed; right: 14px;",
      "  bottom: calc(20px + env(safe-area-inset-bottom, 0px));",
      "  z-index: 84; height: 46px; padding: 0 14px 0 8px;",
      "  border-radius: 999px;",
      "  border: 1.5px solid rgba(224, 190, 116, 0.72);",
      "  background: linear-gradient(135deg, #0d3a2c 0%, #061b14 100%);",
      "  color: #f6e4b3; font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  display: inline-flex; align-items: center; gap: 8px; cursor: pointer;",
      "  box-shadow: 0 10px 28px rgba(0,0,0,0.44), inset 0 1px 0 rgba(255,255,255,0.14);",
      "  transition: transform 0.18s ease, bottom 0.25s ease, border-color 0.2s ease;",
      "}",
      ".fpro-fab:hover { transform: translateY(-2px); border-color: #f4d88c; }",
      ".fpro-fab:active { transform: scale(0.94); }",
      ".fpro-fab-seal {",
      "  width: 30px; height: 30px; border-radius: 50%;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a);",
      "  color: #061b14; display: grid; place-items: center; flex-shrink: 0;",
      "  box-shadow: 0 0 12px rgba(224,190,116,0.45);",
      "}",
      ".fpro-fab-seal svg { width: 17px; height: 17px; }",
      ".fpro-fab-live {",
      "  position: absolute; top: -1px; right: 2px; width: 9px; height: 9px; border-radius: 50%;",
      "  background: #34d399; border: 2px solid #061b14; box-shadow: 0 0 8px #34d399;",
      "}",
      "body.fpro-has-player .fpro-fab { bottom: calc(108px + env(safe-area-inset-bottom, 0px)); }",
      "@media (max-width: 768px) {",
      "  .fpro-fab { bottom: calc(74px + env(safe-area-inset-bottom, 0px)); height: 44px; padding: 0 12px 0 7px; font-size: 0.77rem; }",
      "  body.fpro-has-player .fpro-fab { bottom: calc(150px + env(safe-area-inset-bottom, 0px)); }",
      "}",
      ".fpro-backdrop {",
      "  position: fixed; inset: 0; z-index: 165;",
      "  background: rgba(2, 11, 8, 0.74);",
      "  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);",
      "  display: flex; align-items: flex-end; justify-content: center;",
      "}",
      "@media (min-width: 680px) { .fpro-backdrop { align-items: center; justify-content: flex-end; padding: 18px; } }",
      ".fpro-backdrop.hidden { display: none !important; }",
      ".fpro-drawer {",
      "  width: 100%; max-width: 520px; height: min(90vh, 740px);",
      "  background: var(--surface, #0b1b15); color: var(--text, #f5f1e6);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border, #1e3b30));",
      "  border-radius: 26px 26px 0 0; display: flex; flex-direction: column; overflow: hidden;",
      "  box-shadow: 0 -14px 48px rgba(0, 0, 0, 0.58);",
      "  animation: fproRise 0.24s cubic-bezier(0.2, 0.85, 0.25, 1); direction: rtl;",
      "}",
      "@media (min-width: 680px) { .fpro-drawer { border-radius: 24px; height: min(86vh, 710px); } }",
      "@keyframes fproRise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: translateY(0); } }",
      ".fpro-head {",
      "  position: relative; overflow: hidden; padding: 14px 15px 11px;",
      "  background: linear-gradient(150deg, #0f382a 0%, #071b14 100%);",
      "  color: #f7f2e7; border-bottom: 1px solid rgba(224, 190, 116, 0.28);",
      "  display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".fpro-arch-bg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0.9; }",
      ".fpro-head-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".fpro-brand { display: flex; align-items: center; gap: 10px; }",
      ".fpro-brand-orb {",
      "  width: 38px; height: 38px; border-radius: 13px;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  display: grid; place-items: center; flex-shrink: 0; box-shadow: 0 4px 14px rgba(224,190,116,0.35);",
      "}",
      ".fpro-brand-orb svg { width: 21px; height: 21px; }",
      ".fpro-brand strong { display: block; font-size: 0.98rem; color: #f4d88c; line-height: 1.2; }",
      ".fpro-brand small { font-size: 0.72rem; color: rgba(247,242,231,0.72); }",
      ".fpro-head-btns { display: flex; align-items: center; gap: 6px; }",
      ".fpro-icbtn {",
      "  height: 33px; min-width: 33px; padding: 0 9px; border-radius: 10px;",
      "  border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.07);",
      "  color: #f7f2e7; font-family: inherit; font-size: 0.76rem; font-weight: 700;",
      "  cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;",
      "  transition: all 0.16s ease;",
      "}",
      ".fpro-icbtn svg { width: 15px; height: 15px; }",
      ".fpro-icbtn:hover { border-color: #e0be74; color: #e0be74; }",
      ".fpro-icbtn.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      ".fpro-cnt { font-size: 0.7rem; font-weight: 800; }",
      ".fpro-cats { position: relative; z-index: 1; display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding: 1px 0; }",
      ".fpro-cats::-webkit-scrollbar { display: none; }",
      ".fpro-cat-pill {",
      "  flex-shrink: 0; border-radius: 999px; padding: 5px 11px;",
      "  border: 1px solid rgba(224,190,116,0.24); background: rgba(255,255,255,0.06);",
      "  color: rgba(247,242,231,0.88); font-family: inherit; font-size: 0.74rem; font-weight: 700;",
      "  cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;",
      "}",
      ".fpro-cat-pill svg { width: 13px; height: 13px; color: #e0be74; }",
      ".fpro-cat-pill.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      ".fpro-cat-pill.active svg { color: #061b14; }",
      ".fpro-body { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; }",
      ".fpro-welcome-card {",
      "  padding: 14px 15px; border-radius: 16px;",
      "  background: linear-gradient(145deg, color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.14)) 70%, var(--surface)), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  display: flex; flex-direction: column; gap: 8px; font-size: 0.85rem; line-height: 1.7;",
      "}",
      ".fpro-welcome-title { display: flex; align-items: center; gap: 7px; color: var(--gold, #d4af64); font-weight: 800; font-size: 0.92rem; }",
      ".fpro-welcome-title svg { width: 18px; height: 18px; }",
      ".fpro-trust-pills { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-trust-pill {",
      "  font-size: 0.7rem; font-weight: 700; padding: 2px 9px; border-radius: 999px;",
      "  background: color-mix(in srgb, var(--emerald-soft, rgba(16,185,129,0.15)) 90%, transparent);",
      "  border: 1px solid rgba(16,185,129,0.32); color: #34d399;",
      "}",
      "[data-theme='light'] .fpro-trust-pill { color: #047857; }",
      ".fpro-quick-list { display: flex; flex-direction: column; gap: 7px; }",
      ".fpro-qbtn {",
      "  text-align: right; padding: 10px 13px; border-radius: 13px;",
      "  border: 1px solid var(--border, rgba(255,255,255,0.1));",
      "  background: color-mix(in srgb, var(--bg, #07120e) 38%, var(--surface, #0d1d17));",
      "  color: var(--text, #f3efe6); font-family: inherit; font-size: 0.82rem; font-weight: 600;",
      "  cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 10px;",
      "  transition: border-color 0.16s ease, transform 0.14s ease;",
      "}",
      ".fpro-qbtn:hover { border-color: var(--gold, #d4af64); transform: translateX(-2px); }",
      ".fpro-qbtn-arr { color: var(--gold, #d4af64); font-weight: 800; }",
      ".fpro-msg { border-radius: 18px; padding: 13px 14px; line-height: 1.85; font-size: 0.87rem; }",
      ".fpro-msg.user {",
      "  align-self: flex-start; max-width: 88%;",
      "  background: linear-gradient(135deg, color-mix(in srgb, var(--gold, #d4af64) 24%, var(--surface)), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border));",
      "  border-bottom-right-radius: 4px; font-weight: 700;",
      "}",
      ".fpro-msg.bot {",
      "  background: color-mix(in srgb, var(--bg, #07120e) 42%, var(--surface));",
      "  border: 1px solid var(--border); display: flex; flex-direction: column; gap: 9px;",
      "}",
      ".fpro-sec { padding: 10px 12px; border-radius: 12px; display: flex; flex-direction: column; gap: 5px; }",
      ".fpro-sec-ruling { background: color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.14)) 72%, transparent); border-right: 3px solid var(--gold, #d4af64); }",
      ".fpro-sec-evidence { background: color-mix(in srgb, var(--emerald-soft, rgba(16,185,129,0.14)) 75%, transparent); border-right: 3px solid #10b981; }",
      ".fpro-sec-detail { background: color-mix(in srgb, var(--bg, #07120e) 35%, transparent); border: 1px solid var(--border); }",
      ".fpro-sec-hd { display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; font-weight: 800; color: var(--gold, #d4af64); }",
      ".fpro-sec-evidence .fpro-sec-hd { color: #34d399; }",
      "[data-theme='light'] .fpro-sec-evidence .fpro-sec-hd { color: #047857; }",
      ".fpro-sec-hd svg { width: 15px; height: 15px; flex-shrink: 0; }",
      ".fpro-sec-tx { font-size: 0.87rem; line-height: 1.85; }",
      ".fpro-strong { color: var(--gold, #e0be74); font-weight: 800; }",
      ".fpro-ayah { font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.16rem; color: var(--gold, #e0be74); font-weight: 700; }",
      ".fpro-sources-wrap { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-src-pill {",
      "  font-size: 0.71rem; font-weight: 700; padding: 2px 9px; border-radius: 999px;",
      "  background: var(--surface); border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  color: var(--gold, #d4af64);",
      "}",
      ".fpro-verify-bar { display: flex; gap: 5px; flex-wrap: wrap; padding-top: 2px; }",
      ".fpro-vlink {",
      "  display: inline-flex; align-items: center; gap: 4px; text-decoration: none;",
      "  font-size: 0.71rem; font-weight: 700; padding: 3px 9px; border-radius: 8px;",
      "  background: rgba(16, 185, 129, 0.11); border: 1px solid rgba(16, 185, 129, 0.3);",
      "  color: #34d399;",
      "}",
      "[data-theme='light'] .fpro-vlink { color: #047857; }",
      ".fpro-vlink svg { width: 11px; height: 11px; }",
      ".fpro-actions {",
      "  display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;",
      "  padding-top: 8px; border-top: 1px dashed var(--border);",
      "}",
      ".fpro-act-group { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-mini {",
      "  padding: 5px 9px; border-radius: 9px; font-family: inherit; font-size: 0.72rem; font-weight: 700;",
      "  cursor: pointer; border: 1px solid var(--border); background: var(--surface); color: var(--text);",
      "  display: inline-flex; align-items: center; gap: 4px; transition: all 0.15s ease;",
      "}",
      ".fpro-mini svg { width: 13px; height: 13px; color: var(--gold, #d4af64); }",
      ".fpro-mini:hover { border-color: var(--gold, #d4af64); color: var(--gold, #d4af64); }",
      ".fpro-followups { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-fup-chip {",
      "  border-radius: 999px; padding: 4px 10px; font-family: inherit; font-size: 0.72rem; font-weight: 700;",
      "  cursor: pointer; border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  background: transparent; color: var(--text);",
      "}",
      ".fpro-fup-chip:hover { border-color: var(--gold, #d4af64); color: var(--gold, #d4af64); }",
      ".fpro-typing { display: inline-flex; align-items: center; gap: 8px; color: var(--gold); font-weight: 700; font-size: 0.84rem; }",
      ".fpro-dots span { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--gold); animation: fproDot 1.1s infinite ease-in-out; margin: 0 1px; }",
      ".fpro-dots span:nth-child(2) { animation-delay: 0.18s; } .fpro-dots span:nth-child(3) { animation-delay: 0.36s; }",
      "@keyframes fproDot { 0%,80%,100% { transform: scale(0.45); opacity: 0.35; } 40% { transform: scale(1.1); opacity: 1; } }",
      ".fpro-foot {",
      "  padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));",
      "  border-top: 1px solid var(--border); background: var(--surface);",
      "  display: flex; flex-direction: column; gap: 6px;",
      "}",
      ".fpro-input-row {",
      "  display: flex; align-items: flex-end; gap: 7px;",
      "  background: color-mix(in srgb, var(--bg, #07120e) 62%, var(--surface));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 40%, var(--border));",
      "  border-radius: 16px; padding: 6px 8px;",
      "}",
      ".fpro-input-row textarea {",
      "  flex: 1; border: none; background: transparent; color: var(--text); font-family: inherit;",
      "  font-size: 0.9rem; resize: none; outline: none; min-height: 36px; max-height: 100px; line-height: 1.55; padding: 3px 4px;",
      "}",
      ".fpro-mic-btn {",
      "  width: 36px; height: 36px; border-radius: 11px; border: 1px solid var(--border);",
      "  background: var(--surface); color: var(--gold, #d4af64); display: grid; place-items: center; cursor: pointer; flex-shrink: 0;",
      "}",
      ".fpro-mic-btn svg { width: 17px; height: 17px; }",
      ".fpro-mic-btn.rec { background: #dc2626; color: #fff; border-color: transparent; }",
      ".fpro-send-btn {",
      "  height: 36px; padding: 0 13px; border-radius: 11px; border: none;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  font-family: inherit; font-size: 0.83rem; font-weight: 800; cursor: pointer;",
      "  display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;",
      "}",
      ".fpro-send-btn svg { width: 15px; height: 15px; }",
      ".fpro-disclaimer { font-size: 0.69rem; color: var(--muted); text-align: center; }"
    ].join("\n");

    const st = document.createElement("style");
    st.id = "tilawatAiFatwaProCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function renderDrawerBody() {
    const body = document.getElementById("fproBody");
    if (!body) return;

    if (activeView === "saved") {
      if (!savedFatwas.length) {
        body.innerHTML =
          '<div class="fpro-welcome-card" style="text-align:center;">' +
            '<strong>لا توجد فتاوى محفوظة بعد</strong>' +
            '<span>اضغط زر «حفظ» أسفل أي إجابة للاحتفاظ بها أوفلاين والرجوع إليها في أي وقت.</span>' +
          '</div>';
        return;
      }
      body.innerHTML = savedFatwas.map((item, idx) =>
        '<div class="fpro-msg bot">' +
          '<div style="font-weight:800;color:var(--gold);">' + esc(item.question) + '</div>' +
          renderStructuredFatwaHtml(item.answer, item.question) +
          '<div class="fpro-actions">' +
            '<span style="font-size:0.71rem;color:var(--muted);">محفوظة أوفلاين</span>' +
            '<div class="fpro-act-group">' +
              '<button type="button" class="fpro-mini" data-fsav-img="' + idx + '">' + SVG.image + '<span>صورة</span></button>' +
              '<button type="button" class="fpro-mini" data-fsav-copy="' + idx + '">' + SVG.copy + '<span>نسخ</span></button>' +
              '<button type="button" class="fpro-mini" data-fsav-del="' + idx + '" style="color:#fca5a5;">' + SVG.trash + '<span>حذف</span></button>' +
            '</div>' +
          '</div>' +
        '</div>'
      ).join("");

      body.querySelectorAll("[data-fsav-img]").forEach((b) => {
        b.onclick = () => { const it = savedFatwas[Number(b.dataset.fsavImg)]; if (it) exportFatwaPng(it.question, it.answer); };
      });
      body.querySelectorAll("[data-fsav-copy]").forEach((b) => {
        b.onclick = async () => {
          const it = savedFatwas[Number(b.dataset.fsavCopy)];
          if (!it) return;
          try { await navigator.clipboard.writeText(it.question + "\n\n" + cleanPlainText(it.answer) + "\n— تطبيق تلاوات"); notify("تم النسخ ✓"); } catch {}
        };
      });
      body.querySelectorAll("[data-fsav-del]").forEach((b) => {
        b.onclick = () => {
          savedFatwas.splice(Number(b.dataset.fsavDel), 1);
          saveBookmarks();
          renderDrawerBody();
          notify("تم الحذف من المحفوظات");
        };
      });
      return;
    }

    if (!chatHistory.length) {
      const qs = activeCat === "all"
        ? TRAINED_FATWAS.slice(0, 6)
        : TRAINED_FATWAS.filter((f) => f.cat === activeCat);
      body.innerHTML =
        '<div class="fpro-welcome-card">' +
          '<div class="fpro-welcome-title">' + SVG.starSeal + '<span>اسأل أي سؤال شرعي — إجابة فورية بالدليل والمصدر</span></div>' +
          '<div>اكتب سؤالك بالعامية أو الفصحى أو اسأل بصوتك، وسأجيبك فوراً وفق منهج أهل السنة والجماعة ومصادر الفتوى الموثوقة:</div>' +
          '<div class="fpro-trust-pills">' +
            '<span class="fpro-trust-pill">إسلام ويب</span>' +
            '<span class="fpro-trust-pill">الإسلام سؤال وجواب</span>' +
            '<span class="fpro-trust-pill">فتاوى ابن باز</span>' +
            '<span class="fpro-trust-pill">فتاوى ابن عثيمين</span>' +
            '<span class="fpro-trust-pill">اللجنة الدائمة</span>' +
          '</div>' +
        '</div>' +
        '<div class="fpro-quick-list">' +
          qs.map((f) => '<button type="button" class="fpro-qbtn"><span>' + esc(f.q) + '</span><span class="fpro-qbtn-arr">←</span></button>').join("") +
        '</div>';

      body.querySelectorAll(".fpro-qbtn").forEach((b) => {
        b.onclick = () => askQuestion(b.querySelector("span").textContent);
      });
      return;
    }

    body.innerHTML = chatHistory.map((m, idx) => {
      if (m.role === "user") return '<div class="fpro-msg user">' + esc(m.text) + '</div>';
      const prevQ = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "";
      const isLast = idx === chatHistory.length - 1;
      return '<div class="fpro-msg bot">' +
        renderStructuredFatwaHtml(m.text, prevQ) +
        '<div class="fpro-actions">' +
          '<span style="font-size:0.71rem;color:var(--muted);">' + esc(m.badge || "الباحث الشرعي") + '</span>' +
          '<div class="fpro-act-group">' +
            '<button type="button" class="fpro-mini" data-f-save="' + idx + '">' + SVG.bookmark + '<span>حفظ</span></button>' +
            '<button type="button" class="fpro-mini" data-f-img="' + idx + '">' + SVG.image + '<span>صورة</span></button>' +
            '<button type="button" class="fpro-mini" data-f-speak="' + idx + '">' + SVG.volume + '<span>استماع</span></button>' +
            '<button type="button" class="fpro-mini" data-f-copy="' + idx + '">' + SVG.copy + '<span>نسخ</span></button>' +
            '<button type="button" class="fpro-mini" data-f-retry="' + idx + '" title="إعادة التوليد">' + SVG.retry + '</button>' +
          '</div>' +
        '</div>' +
        (isLast && !m.isError ? (
          '<div class="fpro-followups">' +
            '<button type="button" class="fpro-fup-chip" data-fup="اذكر تفصيل آراء المذاهب الأربعة والراجح فيها">آراء المذاهب الأربعة</button>' +
            '<button type="button" class="fpro-fup-chip" data-fup="ما الشروط والحالات المستثناة في هذه المسألة؟">الشروط والاستثناءات</button>' +
            '<button type="button" class="fpro-fup-chip" data-fup="اشرح الدليل وتخريج الحديث بأسلوب مبسّط">شرح الدليل والحديث</button>' +
          '</div>'
        ) : "") +
      '</div>';
    }).join("");

    body.querySelectorAll("[data-f-save]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.fSave);
        const ans = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "فتوى شرعية";
        if (!ans) return;
        savedFatwas.unshift({ question: q, answer: ans.text, at: Date.now() });
        saveBookmarks();
        notify("تم حفظ الفتوى في المفضلة أوفلاين ✓");
      };
    });
    body.querySelectorAll("[data-f-img]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.fImg);
        const ans = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "فتوى شرعية";
        if (ans) exportFatwaPng(q, ans.text);
      };
    });
    body.querySelectorAll("[data-f-copy]").forEach((b) => {
      b.onclick = async () => {
        const idx = Number(b.dataset.fCopy);
        const it = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "";
        if (!it) return;
        try { await navigator.clipboard.writeText((q ? (q + "\n\n") : "") + cleanPlainText(it.text) + "\n\n— تطبيق تلاوات"); notify("تم نسخ الفتوى ✓"); } catch {}
      };
    });
    body.querySelectorAll("[data-f-speak]").forEach((b) => {
      b.onclick = () => {
        const it = chatHistory[Number(b.dataset.fSpeak)];
        if (!it || !("speechSynthesis" in window)) { notify("القراءة الصوتية غير مدعومة هنا."); return; }
        if (isSpeaking) { window.speechSynthesis.cancel(); isSpeaking = false; notify("تم إيقاف القراءة"); return; }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(cleanPlainText(it.text));
        u.lang = "ar-SA"; u.rate = 0.96; u.onend = () => { isSpeaking = false; };
        isSpeaking = true;
        window.speechSynthesis.speak(u);
        notify("جاري قراءة الفتوى صوتياً...");
      };
    });
    body.querySelectorAll("[data-f-retry]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.fRetry);
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "";
        if (!q || isAsking) return;
        chatHistory.splice(idx - 1, 2);
        askQuestion(q);
      };
    });
    body.querySelectorAll("[data-fup]").forEach((b) => { b.onclick = () => askQuestion(b.dataset.fup); });
    body.scrollTop = body.scrollHeight;
  }

  async function askQuestion(rawQ) {
    const q = String(rawQ || "").trim();
    if (!q || isAsking) return;

    activeView = "chat";
    document.getElementById("fproSavedTabBtn")?.classList.remove("active");
    isAsking = true;

    const inp = document.getElementById("fproInput");
    const sendBtn = document.getElementById("fproSendBtn");
    if (inp) { inp.value = ""; inp.style.height = "auto"; }
    if (sendBtn) sendBtn.disabled = true;

    chatHistory.push({ role: "user", text: q, ts: Date.now() });
    saveHistory();
    renderDrawerBody();

    const body = document.getElementById("fproBody");
    const typing = document.createElement("div");
    typing.className = "fpro-msg bot";
    typing.innerHTML = '<div class="fpro-typing"><span>جاري البحث في الأدلة والمصادر الموثوقة</span><span class="fpro-dots"><span></span><span></span><span></span></span></div>';
    body?.appendChild(typing);
    if (body) body.scrollTop = body.scrollHeight;

    try {
      const res = await resolveFatwa(q);
      typing.remove();
      chatHistory.push({ role: "bot", text: res.text, badge: res.badge, isError: Boolean(res.isError), ts: Date.now() });
      saveHistory();
      renderDrawerBody();
    } catch {
      typing.remove();
      notify("حدث خطأ غير متوقع — حاول مجدداً.");
    } finally {
      isAsking = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function openFatwaDrawer() {
    document.getElementById("fproBackdrop")?.classList.remove("hidden");
    renderDrawerBody();
    setTimeout(() => document.getElementById("fproInput")?.focus(), 120);
  }
  function closeFatwaDrawer() {
    document.getElementById("fproBackdrop")?.classList.add("hidden");
    if (isSpeaking && "speechSynthesis" in window) { window.speechSynthesis.cancel(); isSpeaking = false; }
  }

  function startVoiceAsk() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { notify("الكتابة بالصوت غير مدعومة في هذا المتصفح."); return; }
    const micBtn = document.getElementById("fproMicBtn");
    if (voiceRec) { try { voiceRec.stop(); } catch {} voiceRec = null; micBtn?.classList.remove("rec"); return; }
    const rec = new SR();
    rec.lang = "ar-EG";
    rec.interimResults = false;
    voiceRec = rec;
    micBtn?.classList.add("rec");
    notify("تكلّم بسؤالك الشرعي الآن...");
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript || "";
      if (txt.trim()) askQuestion(txt.trim());
    };
    rec.onerror = () => { micBtn?.classList.remove("rec"); voiceRec = null; };
    rec.onend = () => { micBtn?.classList.remove("rec"); voiceRec = null; };
    try { rec.start(); } catch { micBtn?.classList.remove("rec"); voiceRec = null; }
  }

  function watchAudioPlayerForFabOffset() {
    const sync = () => {
      const pl = document.getElementById("audioPlayerBar");
      const visible = Boolean(pl && !pl.classList.contains("hidden") && !pl.classList.contains("collapsed"));
      document.body.classList.toggle("fpro-has-player", visible);
    };
    sync();
    const pl = document.getElementById("audioPlayerBar");
    if (pl) {
      const obs = new MutationObserver(sync);
      obs.observe(pl, { attributes: true, attributeFilter: ["class"] });
    }
  }

  function mountWidget() {
    injectStyles();

    document.getElementById("fproFabBtn")?.remove();
    document.getElementById("fproBackdrop")?.remove();

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "fproFabBtn";
    fab.className = "fpro-fab";
    fab.title = "اسأل الباحث الشرعي الذكي";
    fab.innerHTML = '<span class="fpro-fab-live"></span><span class="fpro-fab-seal">' + SVG.starSeal + '</span><span>اسأل فقيهاً AI</span>';
    document.body.appendChild(fab);
    fab.onclick = openFatwaDrawer;

    const modalHtml = [
      '<div class="fpro-backdrop hidden" id="fproBackdrop">',
      '  <div class="fpro-drawer" role="dialog" aria-label="الباحث الشرعي الذكي">',
      '    <div class="fpro-head">',
      SVG.archBg,
      '      <div class="fpro-head-top">',
      '        <div class="fpro-brand">',
      '          <span class="fpro-brand-orb">' + SVG.starSeal + '</span>',
      '          <div>',
      '            <strong>الباحث الشرعي الذكي</strong>',
      '            <small>إسلام ويب • الإسلام سؤال وجواب • ابن باز وابن عثيمين</small>',
      '          </div>',
      '        </div>',
      '        <div class="fpro-head-btns">',
      '          <button type="button" class="fpro-icbtn" id="fproSavedTabBtn" title="المحفوظات">' + SVG.bookmark + '<span class="fpro-cnt" id="fproSavedCnt"></span></button>',
      '          <button type="button" class="fpro-icbtn" id="fproNewChatBtn" title="سؤال جديد">' + SVG.plus + '<span>جديد</span></button>',
      '          <button type="button" class="fpro-icbtn" id="fproCloseBtn" title="إغلاق">' + SVG.close + '</button>',
      '        </div>',
      '      </div>',
      '      <div class="fpro-cats" id="fproCatsRow"></div>',
      '    </div>',
      '    <div class="fpro-body" id="fproBody"></div>',
      '    <div class="fpro-foot">',
      '      <form class="fpro-input-row" id="fproForm">',
      '        <button type="button" class="fpro-mic-btn" id="fproMicBtn" title="اسأل بصوتك">' + SVG.mic + '</button>',
      '        <textarea id="fproInput" rows="1" placeholder="اسأل أي سؤال شرعي (بالعامية أو الفصحى)..."></textarea>',
      '        <button type="submit" class="fpro-send-btn" id="fproSendBtn"><span>اسأل</span>' + SVG.send + '</button>',
      '      </form>',
      '      <div class="fpro-disclaimer">إجابات علمية مؤصّلة بالدليل من مصادر أهل السنة الموثوقة؛ وفي قضايا الطلاق والمواريث الخاصة يُرجع لعالم ثقة مشافهةً.</div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.insertAdjacentHTML("beforeend", modalHtml);

    const catsRow = document.getElementById("fproCatsRow");
    catsRow.innerHTML = CATEGORIES.map((c) =>
      '<button type="button" class="fpro-cat-pill ' + (c.key === activeCat ? "active" : "") + '" data-fcat="' + c.key + '">' +
        SVG[c.icon] + '<span>' + c.label + '</span>' +
      '</button>'
    ).join("");
    catsRow.querySelectorAll("[data-fcat]").forEach((btn) => {
      btn.onclick = () => {
        activeCat = btn.dataset.fcat;
        activeView = "chat";
        document.getElementById("fproSavedTabBtn")?.classList.remove("active");
        catsRow.querySelectorAll("[data-fcat]").forEach((b) => b.classList.toggle("active", b === btn));
        if (chatHistory.length > 0) { chatHistory = []; saveHistory(); }
        renderDrawerBody();
      };
    });

    document.getElementById("fproCloseBtn").onclick = closeFatwaDrawer;
    document.getElementById("fproBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "fproBackdrop") closeFatwaDrawer();
    });
    document.getElementById("fproSavedTabBtn").onclick = (e) => {
      activeView = activeView === "saved" ? "chat" : "saved";
      e.currentTarget.classList.toggle("active", activeView === "saved");
      renderDrawerBody();
    };
    document.getElementById("fproNewChatBtn").onclick = () => {
      activeView = "chat";
      document.getElementById("fproSavedTabBtn")?.classList.remove("active");
      chatHistory = [];
      saveHistory();
      renderDrawerBody();
    };
    document.getElementById("fproMicBtn").onclick = startVoiceAsk;
    document.getElementById("fproForm").onsubmit = (e) => {
      e.preventDefault();
      askQuestion(document.getElementById("fproInput").value);
    };
    const inp = document.getElementById("fproInput");
    inp.addEventListener("input", () => {
      inp.style.height = "auto";
      inp.style.height = Math.min(100, inp.scrollHeight) + "px";
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askQuestion(inp.value); }
    });

    const hub = document.getElementById("homeQuickHub");
    if (hub) {
      hub.querySelector('[data-qh-islamic="aifatwa"]')?.remove();
      hub.querySelector('[data-qh-open-fatwa="1"]')?.remove();
      hub.insertAdjacentHTML("afterbegin",
        '<button type="button" class="qh-tile" data-qh-open-fatwa="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:24px;height:24px;display:inline-flex;">' + SVG.starSeal + '</span></span>' +
          '<strong>الباحث الشرعي</strong><small>بالدليل والمصدر</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-open-fatwa="1"]').onclick = openFatwaDrawer;
    }

    const subNav = document.getElementById("islamicSubNav");
    if (subNav) {
      subNav.querySelector('[data-isub="aifatwa"]')?.remove();
      subNav.querySelector('[data-isub-fatwa-modal="1"]')?.remove();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lib-sub-btn";
      btn.dataset.isubFatwaModal = "1";
      btn.textContent = "الباحث الشرعي AI";
      btn.onclick = openFatwaDrawer;
      subNav.appendChild(btn);
    }

    syncSavedBadge();
    watchAudioPlayerForFabOffset();
    window.openTilawatAiFatwa = openFatwaDrawer;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountWidget, 140));
  } else {
    setTimeout(mountWidget, 140);
  }
})();
`;

fs.writeFileSync("js/core/ai-fatwa-pro.js", AI_FATWA_V85, "utf8");
console.log("✅ تم تحديث: js/core/ai-fatwa-pro.js (v85 — SVG + إسلام ويب)");

// ============================================================================
// 2. رفع الإصدار إلى v85 في sw.js و ota/version.json (يصل تلقائياً عبر OTA)
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v85"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v85";
  vj.notes = "إعادة تصميم الباحث الشرعي الذكي بالكامل بأيقونات SVG إسلامية فاخرة بدون إعدادات + قاعدة فتاوى مدرّبة وروابط تحقق مباشرة من إسلام ويب والإسلام سؤال وجواب وابن باز وابن عثيمين";
  if (Array.isArray(vj.files) && !vj.files.includes("js/core/ai-fatwa-pro.js")) {
    vj.files.push("js/core/ai-fatwa-pro.js");
    vj.files.sort();
  }
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v85 بنجاح 100%!");