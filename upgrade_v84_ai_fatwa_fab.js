const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. استبدال js/core/ai-fatwa-pro.js بالنسخة الاحترافية الكاملة (v84)
//    (زر عائم سفلي يمين + نافذة محادثة زجاجية + ذاكرة حوار + صوت + صورة PNG + حفظ أوفلاين)
// ============================================================================
const AI_FATWA_V84 = String.raw`// js/core/ai-fatwa-pro.js — مساعد الفتاوى الشرعية بالذكاء الاصطناعي الاحترافي + زر عائم سفلي يمين (v84)
(function () {
  "use strict";
  if (window.__TILAWAT_AI_FATWA_V84__) return;
  window.__TILAWAT_AI_FATWA_V84__ = true;

  const HIST_KEY = "tilawat_ai_fatwa_history_v2";
  const SAVED_KEY = "tilawat_ai_fatwa_saved_v1";
  const GEMINI_KEY_LS = "tilawat_fatwa_gemini_key_v1";
  const GROQ_KEY_LS = "tilawat_fatwa_groq_key_v1";
  const MADHAB_KEY_LS = "tilawat_fatwa_madhab_v1";

  const SYSTEM_PROMPT = [
    "أنت باحث وفقيه شرعي متخصص تعمل داخل تطبيق «تلاوات» الإسلامي.",
    "أجب عن أي سؤال شرعي أو إسلامي (عبادات، معاملات، طهارة، صيام، زكاة، تفسير آية، شرح حديث، سيرة نبوية، أذكار، أخلاق، أسرة) باللغة العربية الفصحى الواضحة الميسّرة وفق منهج أهل السنة والجماعة والمجامع الفقهية المعتبرة.",
    "إذا سألك المستخدم سؤال متابعة مرتبط بسؤاله السابق، افهم السياق وأجب بدقة متكاملة.",
    "التزم دائماً بهذا الهيكل الواضح:",
    "**📌 الحكم الشرعي المختصر:** خلاصة دقيقة وواضحة في سطرين.",
    "**📖 الدليل من القرآن والسنة:** اذكر الآية بين ﴿ ﴾ مع اسم السورة ورقم الآية، والحديث الصحيح مع تخريجه.",
    "**⚖️ أقوال العلماء والمذاهب:** اذكر قول الجمهور بإيجاز، وإذا وُجد خلاف معتبر بين المذاهب الأربعة فاذكره بأدب وإنصاف.",
    "**📚 المصادر والمراجع:** اذكر المصادر المعتبرة (دار الإفتاء المصرية، إسلام ويب، الإسلام سؤال وجواب، المغني، المجموع...).",
    "قواعد أمان شرعية: لا تختلق آيات أو أحاديث أبداً. وفي قضايا الطلاق الخاصة والمواريث التفصيلية والقضاء نبّه السائل برفق على مراجعة دار الإفتاء أو عالم مختص مشافهةً."
  ].join("\n");

  const CATEGORIES = {
    salah: {
      label: "🕌 الصلاة",
      questions: [
        "ما كيفية سجود السهو ومتى يكون قبل السلام أو بعده؟",
        "ما حكم الجمع والقصر في السفر وما المسافة المعتبرة؟",
        "ما أقل وأفضل عدد لركعات صلاة الوتر ووقتها؟",
        "ماذا أفعل إذا أدركت الإمام راكعاً في صلاة الجماعة؟"
      ]
    },
    tahara: {
      label: "💧 الطهارة",
      questions: [
        "ما حكم قراءة القرآن للحائض من الهاتف؟",
        "ما هي شروط المسح على الجوربين (الشراب) ومدته؟",
        "ما نواقض الوضوء المتفق عليها بين العلماء؟"
      ]
    },
    siyam: {
      label: "🌙 الصيام",
      questions: [
        "ما حكم من نسي وأكل أو شرب في نهار رمضان؟",
        "ما حكم استخدام قطرة العين أو البخاخة في نهار رمضان؟",
        "هل يجوز صيام الست من شوال قبل قضاء ما عليّ من رمضان؟"
      ]
    },
    zakah: {
      label: "💰 الزكاة",
      questions: [
        "ما نصاب زكاة المال وكيف أحسبها بدقة؟",
        "هل تجب الزكاة على الذهب الملبوس للزينة؟",
        "لمن تُعطى زكاة المال وهل تجوز للأقارب؟"
      ]
    },
    quran: {
      label: "📖 القرآن والحديث",
      questions: [
        "ما فضل قراءة سورة الكهف يوم الجمعة؟",
        "ما معنى قوله تعالى: ﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾؟",
        "ما أفضل أوقات الدعاء المستجاب في اليوم والليلة؟"
      ]
    },
    muamalat: {
      label: "🤝 المعاملات والأسرة",
      questions: [
        "ما ضوابط البيع بالتقسيط في الشريعة الإسلامية؟",
        "ما حكم التهنئة بالأعياد والمناسبات الاجتماعية؟",
        "كيف أبرّ والديّ بعد وفاتهما؟"
      ]
    }
  };

  const OFFLINE_FATWAS = [
    {
      keys: ["سجود السهو", "السهو", "نسيت ركعة", "شككت في الصلاة"],
      body: "**📌 الحكم الشرعي المختصر:**\nسجود السهو سجدتان يجبر بهما المصلي الخلل في صلاته؛ يكون **قبل السلام** في النقص أو الشك مع البناء على اليقين، و**بعد السلام** في الزيادة.\n\n**📖 الدليل من القرآن والسنة:**\nحديث أبي سعيد الخدري رضي الله عنه: «إذا شك أحدكم في صلاته فلم يدر كم صلى ثلاثاً أم أربعاً، فليطرح الشك وليبن على ما استيقن، ثم يسجد سجدتين قبل أن يسلم» (رواه مسلم).\n\n**⚖️ أقوال العلماء والمذاهب:**\nرجّح الحنابلة والمالكية التفصيل (قبل السلام للنقص وبعده للزيادة)، وقال الشافعية قبل السلام مطلقاً، والحنفية بعده مطلقاً، والكل جائز والأمر واسع.\n\n**📚 المصادر والمراجع:**\nصحيح مسلم • دار الإفتاء المصرية • إسلام ويب."
    },
    {
      keys: ["الحائض", "الحيض", "قراءة القرآن من الهاتف", "قراءة القران للحائض"],
      body: "**📌 الحكم الشرعي المختصر:**\nيجوز للحائض قراءة القرآن من شاشة الهاتف (المصحف الإلكتروني) دون مسّ المصحف الورقي على الراجح، خاصة للحفظ والمراجعة والتعلم.\n\n**📖 الدليل من القرآن والسنة:**\nقوله تعالى: ﴿لَا يَمَسُّهُ إِلَّا الْمُطَهَّرُونَ﴾ [الواقعة: 79]، وحديث عائشة رضي الله عنها أن النبي ﷺ قال لها: «افعلي ما يفعل الحاج غير أن لا تطوفي بالبيت حتى تطهري» (متفق عليه).\n\n**⚖️ أقوال العلماء والمذاهب:**\nذهب المالكية واختيار شيخ الإسلام ابن تيمية ودار الإفتاء المصرية إلى جواز القراءة للحائض دون مسّ المصحف الورقي؛ لأن شاشة الجوال ليست مصحفاً ورقياً.\n\n**📚 المصادر والمراجع:**\nدار الإفتاء المصرية • فتاوى إسلام ويب • الإسلام سؤال وجواب."
    },
    {
      keys: ["زكاة المال", "نصاب الزكاة", "احسب الزكاة", "الزكاة"],
      body: "**📌 الحكم الشرعي المختصر:**\nتجب زكاة المال إذا بلغ المدّخر قيمة **85 جراماً من الذهب عيار 21** وحال عليه **حول هجري كامل**، ومقدارها **2.5%** (اقسم المبلغ على 40).\n\n**📖 الدليل من القرآن والسنة:**\nقوله تعالى: ﴿وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ﴾ [البقرة: 43]، وحديث علي رضي الله عنه مرفوعاً في نصاب الذهب والفضة (رواه أبو داود وصححه الألباني).\n\n**⚖️ أقوال العلماء والمذاهب:**\nاتفق الأئمة الأربعة على أن الواجب في النقود ربع العشر (2.5%) بعد بلوغ النصاب ومرور الحول.\n\n**📚 المصادر والمراجع:**\nدار الإفتاء المصرية • المجموع للنووي • المغني لابن قدامة."
    },
    {
      keys: ["الوتر", "صلاة الوتر", "ركعات الوتر"],
      body: "**📌 الحكم الشرعي المختصر:**\nصلاة الوتر سنة مؤكدة وقتها من بعد صلاة العشاء إلى طلوع الفجر، أقلها **ركعة واحدة**، وأدنى الكمال **ثلاث ركعات**، وأكثرها إحدى عشرة أو ثلاث عشرة ركعة.\n\n**📖 الدليل من القرآن والسنة:**\nحديث ابن عمر رضي الله عنهما: «صلاة الليل مثنى مثنى، فإذا خشي أحدكم الصبح صلى ركعة واحدة توتر له ما قد صلى» (متفق عليه).\n\n**⚖️ أقوال العلماء والمذاهب:**\nالجمهور (المالكية والشافعية والحنابلة) على أنها سنة مؤكدة أقلها ركعة، والحنفية على وجوبها وأقلها ثلاث ركعات.\n\n**📚 المصادر والمراجع:**\nصحيح البخاري • صحيح مسلم • دار الإفتاء المصرية."
    },
    {
      keys: ["الجمع", "القصر", "السفر", "الظهر والعصر"],
      body: "**📌 الحكم الشرعي المختصر:**\nيُشرع للمسافر مسافة **83 كم فأكثر** قصر الصلاة الرباعية إلى ركعتين، ويجوز الجمع بين الظهر والعصر، وبين المغرب والعشاء تقديماً أو تأخيراً.\n\n**📖 الدليل من القرآن والسنة:**\nقوله تعالى: ﴿وَإِذَا ضَرَبْتُمْ فِي الْأَرْضِ فَلَيْسَ عَلَيْكُمْ جُنَاحٌ أَن تَقْصُرُوا مِنَ الصَّلَاةِ﴾ [النساء: 101]، وحديث أنس رضي الله عنه في جمع النبي ﷺ في السفر (متفق عليه).\n\n**⚖️ أقوال العلماء والمذاهب:**\nأجاز الجمهور الجمع والقصر في السفر، وقصر الحنفية الجمع على عرفة ومزدلفة مع القصر في السفر.\n\n**📚 المصادر والمراجع:**\nمتفق عليه • المغني لابن قدامة • إسلام ويب."
    },
    {
      keys: ["نسيت واكلت", "نسي واكل", "اكلت ناسيا", "شربت ناسيا", "نهار رمضان"],
      body: "**📌 الحكم الشرعي المختصر:**\nمن أكل أو شرب ناسياً في رمضان أو التطوع فصيامه **صحيح تام** ولا قضاء عليه ولا كفارة، ويمسك فور تذكره.\n\n**📖 الدليل من القرآن والسنة:**\nحديث أبي هريرة رضي الله عنه: «من نسي وهو صائم فأكل أو شرب فليتم صومه، فإنما أطعمه الله وسقاه» (متفق عليه).\n\n**⚖️ أقوال العلماء والمذاهب:**\nهذا مذهب جمهور العلماء (الحنفية والشافعية والحنابلة) في الفرض والنفل.\n\n**📚 المصادر والمراجع:**\nصحيح البخاري • صحيح مسلم • دار الإفتاء المصرية."
    },
    {
      keys: ["المسح على الجوربين", "الشراب", "الخفين"],
      body: "**📌 الحكم الشرعي المختصر:**\nيجوز المسح على الجوربين (الشراب) الساترين لمحل الفرض بشرط لبسهما على **طهارة كاملة**، لمدة **يوم وليلة (24 ساعة)** للمقيم، و**ثلاثة أيام بلياليها** للمسافر، وتبدأ المدة من أول مسح بعد الحدث.\n\n**📖 الدليل من القرآن والسنة:**\nحديث المغيرة بن شعبة رضي الله عنه: «أن النبي ﷺ توضأ ومسح على الجوربين والنعلين» (رواه الترمذي وقال حسن صحيح).\n\n**⚖️ أقوال العلماء والمذاهب:**\nأجاز الحنابلة وكثير من المحققين ودار الإفتاء المصرية المسح على الجورب الثخين والسميك الساتر للقدم.\n\n**📚 المصادر والمراجع:**\nسنن الترمذي • دار الإفتاء المصرية • فتاوى إسلام ويب."
    },
    {
      keys: ["سورة الكهف", "يوم الجمعة"],
      body: "**📌 الحكم الشرعي المختصر:**\nتُستحب قراءة سورة الكهف يوم الجمعة أو ليلتها (من غروب شمس الخميس حتى غروب شمس الجمعة)، ولها فضل عظيم بأنها نور لقارئها بين الجمعتين.\n\n**📖 الدليل من القرآن والسنة:**\nحديث أبي سعيد الخدري رضي الله عنه أن النبي ﷺ قال: «من قرأ سورة الكهف في يوم الجمعة أضاء له من النور ما بين الجمعتين» (رواه الحاكم والبيهقي وصححه الألباني).\n\n**⚖️ أقوال العلماء والمذاهب:**\nاتفق جمهور الفقهاء (الشافعية والحنابلة والحنفية) على استحباب قراءتها يوم الجمعة وليلتها.\n\n**📚 المصادر والمراجع:**\nالمستدرك للحاكم • صحيح الجامع • دار الإفتاء المصرية."
    }
  ];

  let chatHistory = [];
  let savedFatwas = [];
  try {
    const sh = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
    if (Array.isArray(sh)) chatHistory = sh.slice(-30);
  } catch {}
  try {
    const sf = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    if (Array.isArray(sf)) savedFatwas = sf.slice(0, 50);
  } catch {}

  let activeMadhab = localStorage.getItem(MADHAB_KEY_LS) || "جمهور العلماء والمذاهب الأربعة";
  let activeCategory = "salah";
  let activeDrawerView = "chat";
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
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedFatwas.slice(0, 50))); } catch {}
  }

  function formatFatwaHtml(raw) {
    let html = esc(raw);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="fpro-hl">$1</strong>');
    html = html.replace(/﴿([^﴾]+)﴾/g, '<span class="fpro-ayah">﴿$1﴾</span>');
    html = html.replace(/\n\n+/g, '</p><p class="fpro-p">');
    html = html.replace(/\n/g, "<br>");
    return '<p class="fpro-p">' + html + "</p>";
  }

  function findOfflineFatwa(question) {
    const q = String(question || "").toLowerCase();
    for (const f of OFFLINE_FATWAS) {
      if (f.keys.some((k) => q.includes(k))) return f.body;
    }
    return null;
  }

  function buildRecentContextMessages(newQuestion) {
    const msgs = [{ role: "system", content: SYSTEM_PROMPT + "\nالمذهب المفضل للسائل: " + activeMadhab }];
    const recent = chatHistory.slice(-6);
    for (const m of recent) {
      if (m.role === "user") msgs.push({ role: "user", content: m.text });
      else if (m.role === "bot" && !m.isError) msgs.push({ role: "assistant", content: m.text.slice(0, 900) });
    }
    msgs.push({ role: "user", content: newQuestion });
    return msgs;
  }

  async function askGemini(question, apiKey) {
    const contents = [];
    const recent = chatHistory.slice(-6);
    for (const m of recent) {
      if (m.role === "user") contents.push({ role: "user", parts: [{ text: m.text }] });
      else if (m.role === "bot" && !m.isError) contents.push({ role: "model", parts: [{ text: m.text.slice(0, 900) }] });
    }
    contents.push({ role: "user", parts: [{ text: "المذهب المفضل: " + activeMadhab + "\nالسؤال: " + question }] });

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.25, maxOutputTokens: 1300 }
      })
    });
    if (!res.ok) throw new Error("Gemini HTTP " + res.status);
    const data = await res.json();
    const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!txt.trim()) throw new Error("Empty Gemini");
    return txt.trim();
  }

  async function askGroq(question, apiKey) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: buildRecentContextMessages(question),
        temperature: 0.25,
        max_tokens: 1300
      })
    });
    if (!res.ok) throw new Error("Groq HTTP " + res.status);
    const data = await res.json();
    const txt = data?.choices?.[0]?.message?.content || "";
    if (!txt.trim()) throw new Error("Empty Groq");
    return txt.trim();
  }

  async function askPollinationsCascade(question) {
    const messages = buildRecentContextMessages(question);
    const models = ["openai", "openai-fast", "mistral"];
    for (const model of models) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 22000);
      try {
        const res = await fetch("https://text.pollinations.ai/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({ messages, model, seed: 42 })
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const txt = (await res.text() || "").trim();
        if (txt && txt.length >= 25 && !txt.startsWith("<!DOCTYPE") && !txt.startsWith("<html")) {
          return { text: txt, engine: "الذكاء الاصطناعي الشرعي (" + model + ")" };
        }
      } catch {
        clearTimeout(timer);
      }
    }
    throw new Error("All free endpoints busy");
  }

  async function resolveFatwa(question) {
    const geminiKey = (localStorage.getItem(GEMINI_KEY_LS) || "").trim();
    if (geminiKey) {
      try { return { text: await askGemini(question, geminiKey), engine: "Gemini 2.5 AI ✓" }; } catch {}
    }
    const groqKey = (localStorage.getItem(GROQ_KEY_LS) || "").trim();
    if (groqKey) {
      try { return { text: await askGroq(question, groqKey), engine: "Groq Llama AI ✓" }; } catch {}
    }
    if (navigator.onLine) {
      try { return await askPollinationsCascade(question); } catch {}
    }
    const offline = findOfflineFatwa(question);
    if (offline) return { text: offline, engine: "المكتبة الفقهية أوفلاين ✓" };

    return {
      text: "**⚠️ تعذر الاتصال بمحرك الذكاء الاصطناعي لحظياً.**\nتأكد من الإنترنت واضغط زر **«🔄»** لإعادة المحاولة، أو أضف مفتاح Gemini المجاني من زر (⚙️) بالأعلى لاستجابة فورية دائماً.\n\n**📚 مراجع سريعة:** دار الإفتاء المصرية (dar-alifta.org) • إسلام ويب • الإسلام سؤال وجواب.",
      engine: "تنبيه اتصال",
      isError: true
    };
  }

  function exportFatwaAsImage(question, answer) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, "#0b281f");
      grad.addColorStop(1, "#05120e");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.strokeStyle = "rgba(224,190,116,0.55)";
      ctx.lineWidth = 4;
      ctx.strokeRect(42, 42, 996, 1266);

      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e0be74";
      ctx.font = "800 38px Cairo, sans-serif";
      ctx.fillText("⚖️ فائدة وفتوى شرعية • منصة تلاوات", 540, 118);

      const wrapText = (txt, maxW, maxLines) => {
        const words = String(txt || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim().split(" ");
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

      ctx.fillStyle = "rgba(224,190,116,0.14)";
      ctx.fillRect(82, 165, 916, 175);
      ctx.fillStyle = "#f4d88c";
      ctx.font = "700 34px Cairo, sans-serif";
      const qLines = wrapText("❓ " + (question || "سؤال شرعي"), 860, 3);
      let y = 222;
      for (const l of qLines) { ctx.fillText(l, 540, y); y += 48; }

      ctx.textAlign = "right";
      ctx.fillStyle = "#f7f3e8";
      ctx.font = "600 31px Cairo, sans-serif";
      const aLines = wrapText(answer, 880, 16);
      let ay = 408;
      for (const l of aLines) { ctx.fillText(l, 980, ay); ay += 50; }

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(224,190,116,0.75)";
      ctx.font = "700 28px Cairo, sans-serif";
      ctx.fillText("تطبيق تلاوات للقرآن والعبادات • استشر أهل العلم في المسائل الخاصة", 540, 1268);

      const link = document.createElement("a");
      link.download = "tilawat-fatwa-" + Date.now() + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      notify("🖼️ تم حفظ بطاقة الفتوى كصورة بنجاح ✓");
    } catch {
      notify("تعذر إنشاء الصورة على هذا المتصفح.");
    }
  }

  function injectStyles() {
    if (document.getElementById("tilawatAiFatwaProCss")) return;
    const css = [
      ".fpro-fab {",
      "  position: fixed;",
      "  right: 14px;",
      "  bottom: calc(22px + env(safe-area-inset-bottom, 0px));",
      "  z-index: 84;",
      "  display: inline-flex;",
      "  align-items: center;",
      "  gap: 8px;",
      "  height: 48px;",
      "  padding: 0 15px 0 12px;",
      "  border-radius: 999px;",
      "  border: 1.5px solid rgba(224, 190, 116, 0.72);",
      "  background: linear-gradient(135deg, #0f3d2e 0%, #071e16 100%);",
      "  color: #f7e6b5;",
      "  font-family: inherit;",
      "  font-size: 0.84rem;",
      "  font-weight: 800;",
      "  cursor: pointer;",
      "  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);",
      "  transition: transform 0.18s ease, bottom 0.25s ease, box-shadow 0.2s ease;",
      "  animation: fproPulse 3.4s ease-in-out infinite;",
      "}",
      ".fpro-fab:hover { transform: translateY(-2px) scale(1.03); border-color: #f4d88c; }",
      ".fpro-fab:active { transform: scale(0.94); }",
      ".fpro-fab-ico {",
      "  width: 28px; height: 28px; border-radius: 50%;",
      "  background: linear-gradient(135deg, #eccd82, #c19442);",
      "  color: #071b14; display: grid; place-items: center; font-size: 15px; flex-shrink: 0;",
      "}",
      ".fpro-fab-dot {",
      "  width: 8px; height: 8px; border-radius: 50%; background: #34d399;",
      "  box-shadow: 0 0 8px #34d399; position: absolute; top: 3px; right: 3px;",
      "}",
      "@keyframes fproPulse {",
      "  0%, 100% { box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45), 0 0 0 0 rgba(224, 190, 116, 0.4); }",
      "  50% { box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45), 0 0 0 7px rgba(224, 190, 116, 0); }",
      "}",
      "body.fpro-has-player .fpro-fab { bottom: calc(108px + env(safe-area-inset-bottom, 0px)); }",
      "@media (max-width: 768px) {",
      "  .fpro-fab { bottom: calc(76px + env(safe-area-inset-bottom, 0px)); height: 46px; padding: 0 12px 0 10px; font-size: 0.78rem; }",
      "  body.fpro-has-player .fpro-fab { bottom: calc(152px + env(safe-area-inset-bottom, 0px)); }",
      "}",
      ".fpro-backdrop {",
      "  position: fixed; inset: 0; z-index: 160;",
      "  background: rgba(3, 12, 9, 0.72);",
      "  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);",
      "  display: flex; align-items: flex-end; justify-content: center; padding: 0;",
      "}",
      "@media (min-width: 680px) { .fpro-backdrop { align-items: center; justify-content: flex-end; padding: 18px; } }",
      ".fpro-backdrop.hidden { display: none !important; }",
      ".fpro-drawer {",
      "  width: 100%; max-width: 540px; height: min(90vh, 760px);",
      "  background: var(--surface, #0d1d17); color: var(--text, #f3efe6);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 45%, var(--border, #1e3b30));",
      "  border-radius: 24px 24px 0 0; display: flex; flex-direction: column; overflow: hidden;",
      "  box-shadow: 0 -10px 44px rgba(0, 0, 0, 0.55); animation: fproSlideUp 0.25s cubic-bezier(0.2, 0.85, 0.25, 1); direction: rtl;",
      "}",
      "@media (min-width: 680px) { .fpro-drawer { border-radius: 24px; height: min(86vh, 720px); } }",
      "@keyframes fproSlideUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }",
      ".fpro-head {",
      "  padding: 13px 15px 10px;",
      "  background: linear-gradient(135deg, color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.16)) 80%, var(--surface, #0d1d17)), var(--surface, #0d1d17));",
      "  border-bottom: 1px solid var(--border, rgba(255,255,255,0.1)); display: flex; flex-direction: column; gap: 9px;",
      "}",
      ".fpro-head-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".fpro-brand { display: flex; align-items: center; gap: 9px; }",
      ".fpro-brand-orb { width: 36px; height: 36px; border-radius: 12px; background: linear-gradient(135deg, #eccd82, #c19442); color: #071b14; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }",
      ".fpro-brand strong { display: block; font-size: 0.98rem; color: var(--gold, #e0be74); line-height: 1.2; }",
      ".fpro-brand small { font-size: 0.72rem; color: var(--muted, #8fa69b); }",
      ".fpro-head-btns { display: flex; align-items: center; gap: 5px; }",
      ".fpro-icbtn {",
      "  height: 32px; padding: 0 9px; border-radius: 10px;",
      "  border: 1px solid var(--border, rgba(255,255,255,0.12));",
      "  background: color-mix(in srgb, var(--bg, #07120e) 50%, var(--surface, #0d1d17));",
      "  color: var(--text, #f3efe6); font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer;",
      "}",
      ".fpro-icbtn.active { background: var(--gold, #d4af64); color: #071510; border-color: transparent; }",
      ".fpro-subbar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }",
      ".fpro-madhab {",
      "  flex: 1; min-width: 165px; padding: 6px 10px; border-radius: 10px;",
      "  border: 1px solid var(--border, rgba(255,255,255,0.14));",
      "  background: color-mix(in srgb, var(--bg, #07120e) 65%, var(--surface, #0d1d17));",
      "  color: var(--text, #f3efe6); font-family: inherit; font-size: 0.78rem; font-weight: 700;",
      "}",
      ".fpro-cats { display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; padding: 2px 0; }",
      ".fpro-cats::-webkit-scrollbar { display: none; }",
      ".fpro-cat-pill {",
      "  flex-shrink: 0; border-radius: 999px; padding: 4px 11px; font-family: inherit; font-size: 0.75rem; font-weight: 700;",
      "  border: 1px solid var(--border, rgba(255,255,255,0.12));",
      "  background: color-mix(in srgb, var(--bg, #07120e) 45%, var(--surface, #0d1d17));",
      "  color: var(--text, #f3efe6); cursor: pointer;",
      "}",
      ".fpro-cat-pill.active { background: var(--gold, #d4af64); color: #071510; border-color: transparent; }",
      ".fpro-settings-drawer {",
      "  padding: 10px 14px; background: color-mix(in srgb, var(--bg, #07120e) 70%, var(--surface, #0d1d17));",
      "  border-bottom: 1px solid var(--border, rgba(255,255,255,0.1)); display: flex; flex-direction: column; gap: 7px; font-size: 0.78rem;",
      "}",
      ".fpro-settings-drawer input {",
      "  width: 100%; padding: 7px 10px; border-radius: 9px; border: 1px solid var(--border);",
      "  background: var(--surface); color: var(--text); font-family: monospace; font-size: 0.76rem; direction: ltr;",
      "}",
      ".fpro-body { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 11px; }",
      ".fpro-quick-list { display: flex; flex-direction: column; gap: 6px; }",
      ".fpro-qbtn {",
      "  text-align: right; padding: 9px 12px; border-radius: 12px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 24%, var(--border, rgba(255,255,255,0.1)));",
      "  background: color-mix(in srgb, var(--bg, #07120e) 40%, var(--surface, #0d1d17));",
      "  color: var(--text, #f3efe6); font-family: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer;",
      "  display: flex; align-items: center; justify-content: space-between; gap: 8px;",
      "}",
      ".fpro-qbtn:hover { border-color: var(--gold, #d4af64); }",
      ".fpro-msg { border-radius: 16px; padding: 12px 14px; line-height: 1.85; font-size: 0.88rem; }",
      ".fpro-msg.user {",
      "  align-self: flex-start; max-width: 90%;",
      "  background: linear-gradient(135deg, color-mix(in srgb, var(--gold, #d4af64) 26%, var(--surface, #0d1d17)), var(--surface, #0d1d17));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 45%, var(--border));",
      "  border-bottom-right-radius: 4px; font-weight: 700;",
      "}",
      ".fpro-msg.bot {",
      "  background: color-mix(in srgb, var(--bg, #07120e) 42%, var(--surface, #0d1d17));",
      "  border: 1px solid var(--border, rgba(255,255,255,0.1));",
      "  border-right: 3.5px solid var(--gold, #d4af64);",
      "}",
      ".fpro-p { margin: 0 0 8px; } .fpro-p:last-child { margin-bottom: 0; }",
      ".fpro-hl { color: var(--gold, #e0be74); }",
      ".fpro-ayah { font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.15rem; color: var(--gold, #e0be74); font-weight: 700; }",
      ".fpro-actions {",
      "  display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;",
      "  margin-top: 9px; padding-top: 8px; border-top: 1px dashed var(--border, rgba(255,255,255,0.12));",
      "}",
      ".fpro-act-group { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-mini {",
      "  padding: 4px 9px; border-radius: 8px; font-family: inherit; font-size: 0.72rem; font-weight: 700; cursor: pointer;",
      "  border: 1px solid var(--border, rgba(255,255,255,0.12));",
      "  background: var(--surface, #0d1d17); color: var(--text, #f3efe6);",
      "}",
      ".fpro-mini:hover { border-color: var(--gold, #d4af64); color: var(--gold, #d4af64); }",
      ".fpro-followups { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 8px; }",
      ".fpro-fup-chip {",
      "  border-radius: 999px; padding: 4px 10px; font-family: inherit; font-size: 0.72rem; font-weight: 700; cursor: pointer;",
      "  border: 1px solid rgba(16, 185, 129, 0.38); background: rgba(16, 185, 129, 0.1); color: #34d399;",
      "}",
      "[data-theme='light'] .fpro-fup-chip { color: #047857; }",
      ".fpro-typing { display: inline-flex; align-items: center; gap: 6px; color: var(--gold); font-weight: 700; font-size: 0.85rem; }",
      ".fpro-dots span { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--gold); animation: fproDot 1.1s infinite ease-in-out; margin: 0 1px; }",
      ".fpro-dots span:nth-child(2) { animation-delay: 0.18s; } .fpro-dots span:nth-child(3) { animation-delay: 0.36s; }",
      "@keyframes fproDot { 0%,80%,100% { transform: scale(0.5); opacity: 0.4; } 40% { transform: scale(1.1); opacity: 1; } }",
      ".fpro-foot {",
      "  padding: 10px 12px calc(10px + env(safe-area-inset-bottom, 0px));",
      "  border-top: 1px solid var(--border, rgba(255,255,255,0.1));",
      "  background: var(--surface, #0d1d17); display: flex; flex-direction: column; gap: 6px;",
      "}",
      ".fpro-input-row {",
      "  display: flex; align-items: flex-end; gap: 7px;",
      "  background: color-mix(in srgb, var(--bg, #07120e) 65%, var(--surface, #0d1d17));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  border-radius: 15px; padding: 6px 8px;",
      "}",
      ".fpro-input-row textarea {",
      "  flex: 1; border: none; background: transparent; color: var(--text); font-family: inherit;",
      "  font-size: 0.9rem; resize: none; outline: none; min-height: 36px; max-height: 96px; line-height: 1.5;",
      "}",
      ".fpro-mic-btn {",
      "  width: 36px; height: 36px; border-radius: 11px; border: 1px solid var(--border);",
      "  background: var(--surface); color: var(--gold); font-size: 16px; cursor: pointer; flex-shrink: 0;",
      "}",
      ".fpro-mic-btn.rec { background: #dc2626; color: #fff; border-color: transparent; }",
      ".fpro-send-btn {",
      "  height: 36px; padding: 0 14px; border-radius: 11px; border: none;",
      "  background: linear-gradient(135deg, #eccd82, #c19442); color: #071b14;",
      "  font-family: inherit; font-size: 0.84rem; font-weight: 800; cursor: pointer; flex-shrink: 0;",
      "}",
      ".fpro-disclaimer { font-size: 0.7rem; color: var(--muted); text-align: center; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatAiFatwaProCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function renderDrawerBody() {
    const body = document.getElementById("fproBody");
    if (!body) return;

    if (activeDrawerView === "saved") {
      if (!savedFatwas.length) {
        body.innerHTML = '<div class="fpro-msg bot" style="text-align:center;">لا توجد فتاوى محفوظة بعد — اضغط <strong>«🔖 حفظ»</strong> أسفل أي فتوى للرجوع إليها أوفلاين في أي وقت.</div>';
        return;
      }
      body.innerHTML = savedFatwas.map((item, idx) =>
        '<div class="fpro-msg bot">' +
          '<div style="font-weight:800;color:var(--gold);margin-bottom:6px;">❓ ' + esc(item.question) + '</div>' +
          formatFatwaHtml(item.answer) +
          '<div class="fpro-actions">' +
            '<span style="font-size:0.72rem;color:var(--muted);">🔖 محفوظة أوفلاين</span>' +
            '<div class="fpro-act-group">' +
              '<button type="button" class="fpro-mini" data-fsav-img="' + idx + '">🖼️ صورة</button>' +
              '<button type="button" class="fpro-mini" data-fsav-copy="' + idx + '">نسخ</button>' +
              '<button type="button" class="fpro-mini" data-fsav-del="' + idx + '" style="color:#fca5a5;">حذف</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      ).join("");

      body.querySelectorAll("[data-fsav-img]").forEach((b) => {
        b.onclick = () => { const it = savedFatwas[Number(b.dataset.fsavImg)]; if (it) exportFatwaAsImage(it.question, it.answer); };
      });
      body.querySelectorAll("[data-fsav-copy]").forEach((b) => {
        b.onclick = async () => {
          const it = savedFatwas[Number(b.dataset.fsavCopy)];
          if (!it) return;
          try { await navigator.clipboard.writeText("❓ " + it.question + "\n\n" + it.answer.replace(/\*\*/g, "") + "\n— منصة تلاوات"); notify("تم النسخ ✓"); } catch {}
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
      const cat = CATEGORIES[activeCategory] || CATEGORIES.salah;
      body.innerHTML =
        '<div class="fpro-msg bot">' +
          '<strong>⚖️ أهلاً بك في المساعد الفقهي الذكي (تلاوات AI)</strong><br>' +
          'اسأل أي سؤال شرعي بالكتابة أو <strong>بالصوت 🎙️</strong> وسأجيبك فوراً <strong>بالحكم المختصر والدليل من القرآن والسنة وأقوال المذاهب والمصادر</strong>، مع ذاكرة لأسئلة المتابعة.' +
        '</div>' +
        '<div class="fpro-quick-list">' +
          cat.questions.map((q) => '<button type="button" class="fpro-qbtn"><span>' + esc(q) + '</span><span>←</span></button>').join("") +
        '</div>';
      body.querySelectorAll(".fpro-qbtn").forEach((b) => {
        b.onclick = () => askQuestion(b.querySelector("span").textContent);
      });
      return;
    }

    body.innerHTML = chatHistory.map((m, idx) => {
      if (m.role === "user") return '<div class="fpro-msg user">❓ ' + esc(m.text) + '</div>';
      const isLast = idx === chatHistory.length - 1;
      return '<div class="fpro-msg bot">' +
        formatFatwaHtml(m.text) +
        '<div class="fpro-actions">' +
          '<span style="font-size:0.71rem;color:var(--muted);">📚 ' + esc(m.engine || "تلاوات AI") + '</span>' +
          '<div class="fpro-act-group">' +
            '<button type="button" class="fpro-mini" data-f-save="' + idx + '">🔖 حفظ</button>' +
            '<button type="button" class="fpro-mini" data-f-img="' + idx + '">🖼️ صورة</button>' +
            '<button type="button" class="fpro-mini" data-f-speak="' + idx + '">🔊 استماع</button>' +
            '<button type="button" class="fpro-mini" data-f-copy="' + idx + '">نسخ</button>' +
            '<button type="button" class="fpro-mini" data-f-retry="' + idx + '">🔄</button>' +
          '</div>' +
        '</div>' +
        (isLast && !m.isError ? (
          '<div class="fpro-followups">' +
            '<button type="button" class="fpro-fup-chip" data-fup="اذكر تفصيل آراء المذاهب الأربعة في هذه المسألة">⚖️ تفصيل المذاهب الأربعة</button>' +
            '<button type="button" class="fpro-fup-chip" data-fup="ما الحالات المستثناة أو التنبيهات المهمة في هذه المسألة؟">💡 الحالات المستثناة</button>' +
            '<button type="button" class="fpro-fup-chip" data-fup="اذكر الدليل وتخريج الحديث بشرح مبسّط">📖 شرح الدليل</button>' +
          '</div>'
        ) : '') +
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
        notify("🔖 تم حفظ الفتوى في مفضلتك (تعمل أوفلاين) ✓");
      };
    });
    body.querySelectorAll("[data-f-img]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.fImg);
        const ans = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "فتوى شرعية";
        if (ans) exportFatwaAsImage(q, ans.text);
      };
    });
    body.querySelectorAll("[data-f-copy]").forEach((b) => {
      b.onclick = async () => {
        const it = chatHistory[Number(b.dataset.fCopy)];
        if (!it) return;
        try { await navigator.clipboard.writeText(it.text.replace(/\*\*/g, "") + "\n\n— تطبيق تلاوات (فتاوى AI)"); notify("تم نسخ الفتوى ✓"); } catch {}
      };
    });
    body.querySelectorAll("[data-f-speak]").forEach((b) => {
      b.onclick = () => {
        const it = chatHistory[Number(b.dataset.fSpeak)];
        if (!it || !("speechSynthesis" in window)) { notify("القراءة الصوتية غير مدعومة هنا."); return; }
        if (isSpeaking) { window.speechSynthesis.cancel(); isSpeaking = false; notify("⏹ تم إيقاف القراءة"); return; }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(it.text.replace(/[*#_📌📖⚖️📚⚠️]/g, " "));
        u.lang = "ar-SA"; u.rate = 0.96; u.onend = () => { isSpeaking = false; };
        isSpeaking = true;
        window.speechSynthesis.speak(u);
        notify("🔊 جاري قراءة الفتوى صوتياً (اضغط مجدداً للإيقاف)");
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

    activeDrawerView = "chat";
    document.getElementById("fproSavedTabBtn")?.classList.remove("active");
    isAsking = true;

    const inp = document.getElementById("fproInput");
    const sendBtn = document.getElementById("fproSendBtn");
    if (inp) inp.value = "";
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = "⏳"; }

    chatHistory.push({ role: "user", text: q, ts: Date.now() });
    saveHistory();
    renderDrawerBody();

    const body = document.getElementById("fproBody");
    const typing = document.createElement("div");
    typing.className = "fpro-msg bot";
    typing.innerHTML = '<div class="fpro-typing"><span>⏳ جاري البحث في الأدلة والمصادر الفقهية</span><span class="fpro-dots"><span></span><span></span><span></span></span></div>';
    body?.appendChild(typing);
    if (body) body.scrollTop = body.scrollHeight;

    try {
      const res = await resolveFatwa(q);
      typing.remove();
      chatHistory.push({ role: "bot", text: res.text, engine: res.engine, isError: Boolean(res.isError), ts: Date.now() });
      saveHistory();
      renderDrawerBody();
    } catch {
      typing.remove();
      notify("حدث خطأ غير متوقع — حاول مجدداً.");
    } finally {
      isAsking = false;
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = "إرسال"; }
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

  function startVoiceQuestion() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { notify("الكتابة بالصوت غير مدعومة في هذا المتصفح."); return; }
    const micBtn = document.getElementById("fproMicBtn");
    if (voiceRec) { try { voiceRec.stop(); } catch {} voiceRec = null; micBtn?.classList.remove("rec"); return; }
    const rec = new SR();
    rec.lang = "ar-EG";
    rec.interimResults = false;
    voiceRec = rec;
    micBtn?.classList.add("rec");
    notify("🎙️ تكلّم بسؤالك الشرعي الآن...");
    rec.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript || "";
      const inp = document.getElementById("fproInput");
      if (inp && txt.trim()) { inp.value = txt.trim(); askQuestion(txt.trim()); }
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

  function mountAiFatwaWidget() {
    injectStyles();

    if (!document.getElementById("fproFabBtn")) {
      const fab = document.createElement("button");
      fab.type = "button";
      fab.id = "fproFabBtn";
      fab.className = "fpro-fab";
      fab.title = "اسأل مساعد الفتاوى الشرعية بالذكاء الاصطناعي";
      fab.innerHTML = '<span class="fpro-fab-dot"></span><span class="fpro-fab-ico">⚖️</span><span>فتاوى AI</span>';
      document.body.appendChild(fab);
      fab.onclick = openFatwaDrawer;
    }

    if (!document.getElementById("fproBackdrop")) {
      const modalHtml = [
        '<div class="fpro-backdrop hidden" id="fproBackdrop">',
        '  <div class="fpro-drawer" role="dialog" aria-label="مساعد الفتاوى الشرعية">',
        '    <div class="fpro-head">',
        '      <div class="fpro-head-top">',
        '        <div class="fpro-brand">',
        '          <span class="fpro-brand-orb">⚖️</span>',
        '          <div>',
        '            <strong>المساعد الفقهي الذكي • تلاوات</strong>',
        '            <small>إجابات بالأدلة من القرآن والسنة والمذاهب الأربعة</small>',
        '          </div>',
        '        </div>',
        '        <div class="fpro-head-btns">',
        '          <button type="button" class="fpro-icbtn" id="fproSavedTabBtn" title="الفتاوى المحفوظة">🔖</button>',
        '          <button type="button" class="fpro-icbtn" id="fproNewChatBtn" title="محادثة جديدة">✨ جديد</button>',
        '          <button type="button" class="fpro-icbtn" id="fproSetBtn" title="إعدادات مفاتيح AI">⚙️</button>',
        '          <button type="button" class="fpro-icbtn" id="fproCloseBtn" title="إغلاق">✕</button>',
        '        </div>',
        '      </div>',
        '      <div class="fpro-subbar">',
        '        <select id="fproMadhabSel" class="fpro-madhab">',
        '          <option value="جمهور العلماء والمذاهب الأربعة">⚖️ المنهج: جمهور العلماء والمذاهب الأربعة</option>',
        '          <option value="المذهب الشافعي">📘 المذهب الشافعي</option>',
        '          <option value="المذهب الحنفي">📗 المذهب الحنفي</option>',
        '          <option value="المذهب المالكي">📙 المذهب المالكي</option>',
        '          <option value="المذهب الحنبلي">📕 المذهب الحنبلي</option>',
        '        </select>',
        '      </div>',
        '      <div class="fpro-cats" id="fproCatsRow"></div>',
        '    </div>',
        '    <div class="fpro-settings-drawer hidden" id="fproSettingsBox">',
        '      <strong style="color:var(--gold);">🔑 مفاتيح AI اختيارية (مجانية من Google AI Studio أو Groq — لسرعة خارقة)</strong>',
        '      <input type="password" id="fproGeminiInp" placeholder="Gemini API Key (AIzaSy...) — اختياري" />',
        '      <input type="password" id="fproGroqInp" placeholder="Groq API Key (gsk_...) — اختياري" />',
        '      <div style="display:flex;gap:6px;">',
        '        <button type="button" class="fpro-send-btn" id="fproSaveKeysBtn" style="flex:1;">حفظ المفاتيح ✓</button>',
        '        <button type="button" class="fpro-icbtn" id="fproClearKeysBtn">افتراضي مجاني</button>',
        '      </div>',
        '    </div>',
        '    <div class="fpro-body" id="fproBody"></div>',
        '    <div class="fpro-foot">',
        '      <form class="fpro-input-row" id="fproForm">',
        '        <button type="button" class="fpro-mic-btn" id="fproMicBtn" title="اسأل بصوتك">🎙️</button>',
        '        <textarea id="fproInput" rows="1" placeholder="اكتب أي سؤال شرعي هنا..."></textarea>',
        '        <button type="submit" class="fpro-send-btn" id="fproSendBtn">إرسال</button>',
        '      </form>',
        '      <div class="fpro-disclaimer">إجابات استرشادية مدعومة بالذكاء الاصطناعي والأدلة؛ وفي قضايا الطلاق والمواريث راجع دار الإفتاء.</div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n");
      document.body.insertAdjacentHTML("beforeend", modalHtml);

      const catsRow = document.getElementById("fproCatsRow");
      catsRow.innerHTML = Object.entries(CATEGORIES).map(([k, c]) =>
        '<button type="button" class="fpro-cat-pill ' + (k === activeCategory ? "active" : "") + '" data-fcat="' + k + '">' + c.label + '</button>'
      ).join("");
      catsRow.querySelectorAll("[data-fcat]").forEach((btn) => {
        btn.onclick = () => {
          activeCategory = btn.dataset.fcat;
          activeDrawerView = "chat";
          document.getElementById("fproSavedTabBtn")?.classList.remove("active");
          catsRow.querySelectorAll("[data-fcat]").forEach((b) => b.classList.toggle("active", b === btn));
          if (chatHistory.length > 0) { chatHistory = []; saveHistory(); }
          renderDrawerBody();
        };
      });

      const mSel = document.getElementById("fproMadhabSel");
      mSel.value = activeMadhab;
      mSel.onchange = () => {
        activeMadhab = mSel.value;
        localStorage.setItem(MADHAB_KEY_LS, activeMadhab);
        notify("تم ضبط المنهج: " + activeMadhab);
      };

      document.getElementById("fproCloseBtn").onclick = closeFatwaDrawer;
      document.getElementById("fproBackdrop").addEventListener("click", (e) => {
        if (e.target.id === "fproBackdrop") closeFatwaDrawer();
      });
      document.getElementById("fproSavedTabBtn").onclick = (e) => {
        activeDrawerView = activeDrawerView === "saved" ? "chat" : "saved";
        e.currentTarget.classList.toggle("active", activeDrawerView === "saved");
        renderDrawerBody();
      };
      document.getElementById("fproNewChatBtn").onclick = () => {
        activeDrawerView = "chat";
        document.getElementById("fproSavedTabBtn")?.classList.remove("active");
        chatHistory = [];
        saveHistory();
        renderDrawerBody();
        notify("✨ محادثة فقهية جديدة جاهزة");
      };

      const setBox = document.getElementById("fproSettingsBox");
      document.getElementById("fproGeminiInp").value = localStorage.getItem(GEMINI_KEY_LS) || "";
      document.getElementById("fproGroqInp").value = localStorage.getItem(GROQ_KEY_LS) || "";
      document.getElementById("fproSetBtn").onclick = () => setBox.classList.toggle("hidden");
      document.getElementById("fproSaveKeysBtn").onclick = () => {
        const gk = document.getElementById("fproGeminiInp").value.trim();
        const qk = document.getElementById("fproGroqInp").value.trim();
        if (gk) localStorage.setItem(GEMINI_KEY_LS, gk); else localStorage.removeItem(GEMINI_KEY_LS);
        if (qk) localStorage.setItem(GROQ_KEY_LS, qk); else localStorage.removeItem(GROQ_KEY_LS);
        setBox.classList.add("hidden");
        notify("تم حفظ إعدادات محرك AI بنجاح ✓");
      };
      document.getElementById("fproClearKeysBtn").onclick = () => {
        localStorage.removeItem(GEMINI_KEY_LS);
        localStorage.removeItem(GROQ_KEY_LS);
        document.getElementById("fproGeminiInp").value = "";
        document.getElementById("fproGroqInp").value = "";
        setBox.classList.add("hidden");
        notify("تم التبديل للمحرك المجاني التلقائي ✓");
      };

      document.getElementById("fproMicBtn").onclick = startVoiceQuestion;
      document.getElementById("fproForm").onsubmit = (e) => {
        e.preventDefault();
        askQuestion(document.getElementById("fproInput").value);
      };
      document.getElementById("fproInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          askQuestion(e.currentTarget.value);
        }
      });
    }

    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-open-fatwa="1"]')) {
      hub.querySelector('[data-qh-islamic="aifatwa"]')?.remove();
      hub.insertAdjacentHTML("afterbegin",
        '<button type="button" class="qh-tile" data-qh-open-fatwa="1">' +
          '<span class="qh-ico">⚖️</span><strong>فتاوى AI</strong><small>بالدليل والمصدر</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-open-fatwa="1"]').onclick = openFatwaDrawer;
    }

    const subNav = document.getElementById("islamicSubNav");
    if (subNav && !subNav.querySelector('[data-isub-fatwa-modal="1"]')) {
      subNav.querySelector('[data-isub="aifatwa"]')?.remove();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lib-sub-btn";
      btn.dataset.isubFatwaModal = "1";
      btn.textContent = "⚖️ فتاوى AI";
      btn.onclick = openFatwaDrawer;
      subNav.appendChild(btn);
    }

    watchAudioPlayerForFabOffset();
    window.openTilawatAiFatwa = openFatwaDrawer;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountAiFatwaWidget, 140));
  } else {
    setTimeout(mountAiFatwaWidget, 140);
  }
})();
`;

fs.writeFileSync("js/core/ai-fatwa-pro.js", AI_FATWA_V84, "utf8");
console.log("✅ تم تحديث: js/core/ai-fatwa-pro.js (v84)");

// ============================================================================
// 2. إضافته في index.html و hadith.html لظهور الزر العائم أسفل اليمين في المكتبة أيضاً
// ============================================================================
["index.html", "hadith.html"].forEach((page) => {
  if (fs.existsSync(page)) {
    patchFile(page, (html) => {
      if (!html.includes("js/core/ai-fatwa-pro.js")) {
        html = html.replace("</body>", '  <script src="js/core/ai-fatwa-pro.js"></script>\n</body>');
      }
      return html;
    });
  }
});

// ============================================================================
// 3. رفع الإصدار إلى v84 في sw.js و ota/version.json (يصل تلقائياً عبر OTA)
// ============================================================================
patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v84");
  if (!code.includes("js/core/ai-fatwa-pro.js")) {
    code = code.replace("'./js/core/script.js',", "'./js/core/script.js',\n  './js/core/ai-fatwa-pro.js',");
  }
  return code;
});

patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v84";
  vj.notes = "تطوير مساعد الفتاوى الشرعية (AI Fatwa Pro): علامة عائمة فخمة أسفل اليمين + نافذة محادثة زجاجية بذاكرة سياق + سؤال بالصوت + حفظ الفتاوى أوفلاين + تصدير كبطاقة صورة PNG + 4 طبقات ذكاء اصطناعي";
  if (Array.isArray(vj.files) && !vj.files.includes("js/core/ai-fatwa-pro.js")) {
    vj.files.push("js/core/ai-fatwa-pro.js");
    vj.files.sort();
  }
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث الاحترافي v84 (علامة فتاوى AI العائمة أسفل اليمين) بنجاح 100%!");