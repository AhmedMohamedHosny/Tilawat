const fs = require("fs");
const path = require("path");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إنشاء وحدة الفتاوى الشرعية بالذكاء الاصطناعي (js/core/ai-fatwa-pro.js)
// ============================================================================
const AI_FATWA_JS = String.raw`// js/core/ai-fatwa-pro.js — مساعد الفتاوى الشرعية بالذكاء الاصطناعي (v83)
(function () {
  "use strict";
  if (window.__TILAWAT_AI_FATWA_LOADED__) return;
  window.__TILAWAT_AI_FATWA_LOADED__ = true;

  const HIST_KEY = "tilawat_ai_fatwa_history_v1";
  const GEMINI_KEY_LS = "tilawat_fatwa_gemini_key_v1";
  const MADHAB_KEY_LS = "tilawat_fatwa_madhab_v1";

  const SYSTEM_PROMPT = [
    "أنت باحث شرعي متخصص في الفقه الإسلامي وأصوله تعمل داخل تطبيق «تلاوات» الإسلامي.",
    "أجب عن السؤال الشرعي باللغة العربية الفصحى الواضحة والميسّرة وفق منهج أهل السنة والجماعة والمجامع الفقهية المعتبرة.",
    "التزم دائماً بهذا الهيكل الواضح:",
    "1) **📌 الحكم الشرعي المختصر:** خلاصة واضحة ومباشرة في سطرين.",
    "2) **📖 الدليل من القرآن والسنة:** اذكر الآية باسم السورة ورقمها، والحديث الصحيح مع تخريجه (البخاري/مسلم/أبو داود...).",
    "3) **⚖️ أقوال العلماء والمذاهب:** اذكر قول الجمهور بإيجاز، وإذا كان هناك خلاف معتبر بين المذاهب الأربعة فأشر إليه بأدب وإنصاف.",
    "4) **📚 المصادر والمراجع:** اذكر المصادر المعتبرة (مثل: دار الإفتاء المصرية، إسلام ويب، الإسلام سؤال وجواب، المغني لابن قدامة، المجموع للنووي).",
    "مهم: لا تختلق آيات أو أحاديث أبداً. وفي مسائل الطلاق والمواريث والقضاء الخاص نبّه السائل على مراجعة دار الإفتاء أو عالم مختص مشافهةً."
  ].join("\n");

  const QUICK_QUESTIONS = [
    "ما كيفية سجود السهو ومتى يكون قبل السلام أو بعده؟",
    "ما حكم قراءة القرآن للحائض من الهاتف؟",
    "ما نصاب زكاة المال وكيف أحسبها؟",
    "ما حكم الجمع بين الظهر والعصر في السفر؟",
    "ما أقل وأفضل عدد لركعات صلاة الوتر؟",
    "ما حكم من نسي وأكل أو شرب في نهار رمضان؟"
  ];

  // بنك فتاوى موثّق يعمل أوفلاين كمرجع فوري عند انقطاع الإنترنت
  const OFFLINE_FATWAS = [
    {
      keys: ["سجود السهو", "السهو", "نسيت ركعة", "شككت في الصلاة"],
      title: "أحكام سجود السهو في الصلاة",
      body: "**📌 الحكم الشرعي المختصر:**\nسجود السهو سجدتان يسجدهما المصلي لجبر خلل وقع في صلاته بزيادة أو نقص أو شك، ويكون **قبل السلام** عند النقص أو الشك مع البناء على اليقين، و**بعد السلام** عند الزيادة.\n\n**📖 الدليل من القرآن والسنة:**\nحديث أبي سعيد الخدري رضي الله عنه قال: قال رسول الله ﷺ: «إذا شك أحدكم في صلاته فلم يدر كم صلى ثلاثاً أم أربعاً، فليطرح الشك وليبن على ما استيقن، ثم يسجد سجدتين قبل أن يسلم» (رواه مسلم).\n\n**⚖️ أقوال المذاهب:**\nاتفق الفقهاء على مشروعية سجود السهو؛ ورجّح الحنابلة والمالكية التفصيل (قبل السلام للنقص وبعده للزيادة)، ورأى الشافعية أنه قبل السلام مطلقاً، والحنفية بعده مطلقاً، والأمر في ذلك واسع.\n\n**📚 المصادر:**\nصحيح مسلم • دار الإفتاء المصرية • إسلام ويب."
    },
    {
      keys: ["الحائض", "الحيض", "قراءة القرآن من الهاتف", "قراءة القران للحائض"],
      title: "حكم قراءة القرآن للحائض من الهاتف",
      body: "**📌 الحكم الشرعي المختصر:**\nيجوز للحائض قراءة القرآن من شاشة الهاتف (المصحف الإلكتروني) دون مسّ المصحف الورقي على الراجح من أقوال أهل العلم، خاصة للحفظ والمراجعة والتعليم.\n\n**📖 الدليل من القرآن والسنة:**\nقوله تعالى: ﴿لَا يَمَسُّهُ إِلَّا الْمُطَهَّرُونَ﴾ [الواقعة: 79]، وحديث عائشة رضي الله عنها أن النبي ﷺ قال لها لما حاضت في الحج: «افعلي ما يفعل الحاج غير أن لا تطوفي بالبيت حتى تطهري» (متفق عليه)، ولم يمنعها من الذكر.\n\n**⚖️ أقوال المذاهب:**\nمذهب المالكية واختيار ابن تيمية ودار الإفتاء المصرية جواز قراءة الحائض دون مسّ المصحف الورقي؛ لأن شاشة الجوال ليست مصحفاً ورقياً.\n\n**📚 المصادر:**\nدار الإفتاء المصرية • فتاوى إسلام ويب • الإسلام سؤال وجواب."
    },
    {
      keys: ["زكاة المال", "نصاب الزكاة", "احسب الزكاة", "الزكاة"],
      title: "نصاب زكاة المال وكيفية حسابها",
      body: "**📌 الحكم الشرعي المختصر:**\nتجب زكاة المال إذا بلغ المدّخر **نصاباً** (ما يعادل قيمة **85 جراماً من الذهب عيار 21**) وحال عليه **حول هجري كامل**، ومقدارها **2.5%** (ربع العشر، أي اقسم المبلغ على 40).\n\n**📖 الدليل من القرآن والسنة:**\nقوله تعالى: ﴿وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ﴾ [البقرة: 43]، وحديث علي رضي الله عنه مرفوعاً: «فإذا كانت لك مائتا درهم وحال عليها الحول ففيها خمسة دراهم، وليس عليك شيء حتى يكون لك عشرون ديناراً» (رواه أبو داود وصححه الألباني).\n\n**⚖️ أقوال المذاهب:**\nاتفق الأئمة الأربعة على أن الواجب في النقود ربع العشر (2.5%) بعد بلوغ النصاب ومرور الحول الهجري.\n\n**📚 المصادر:**\nدار الإفتاء المصرية • المجموع للنووي • المغني لابن قدامة."
    },
    {
      keys: ["الوتر", "صلاة الوتر", "ركعات الوتر"],
      title: "عدد ركعات صلاة الوتر ووقتها",
      body: "**📌 الحكم الشرعي المختصر:**\nصلاة الوتر سنة مؤكدة يبدأ وقتها من بعد صلاة العشاء وحتى طلوع الفجر الصادق، وأقلها **ركعة واحدة**، وأدنى الكمال **ثلاث ركعات**، وأكثرها إحدى عشرة أو ثلاث عشرة ركعة.\n\n**📖 الدليل من القرآن والسنة:**\nحديث ابن عمر رضي الله عنهما أن النبي ﷺ قال: «صلاة الليل مثنى مثنى، فإذا خشي أحدكم الصبح صلى ركعة واحدة توتر له ما قد صلى» (متفق عليه).\n\n**⚖️ أقوال المذاهب:**\nذهب الجمهور (المالكية والشافعية والحنابلة) إلى أن الوتر سنة مؤكدة وأقله ركعة، وذهب الحنفية إلى وجوبه وأقله ثلاث ركعات بتشهد واحد.\n\n**📚 المصادر:**\nصحيح البخاري • صحيح مسلم • دار الإفتاء المصرية."
    },
    {
      keys: ["الجمع", "القصر", "السفر", "الظهر والعصر"],
      title: "الجمع والقصر في السفر",
      body: "**📌 الحكم الشرعي المختصر:**\nيُشرع للمسافر سفرَ طاعةٍ أو مباحٍ بمسافة تقارب **83 كم فأكثر** قصر الصلاة الرباعية (الظهر والعصر والعشاء) إلى ركعتين، ويجوز له الجمع بين الظهر والعصر، وبين المغرب والعشاء تقديماً أو تأخيراً.\n\n**📖 الدليل من القرآن والسنة:**\nقوله تعالى: ﴿وَإِذَا ضَرَبْتُمْ فِي الْأَرْضِ فَلَيْسَ عَلَيْكُمْ جُنَاحٌ أَن تَقْصُرُوا مِنَ الصَّلَاةِ﴾ [النساء: 101]، وحديث أنس رضي الله عنه: «كان رسول الله ﷺ إذا ارتحل قبل أن تزيغ الشمس أخر الظهر إلى وقت العصر ثم نزل فجمع بينهما» (متفق عليه).\n\n**⚖️ أقوال المذاهب:**\nأجاز الجمهور (المالكية والشافعية والحنابلة) الجمع والقصر للمسافر، وقصر الحنفية الجمع على عرفة ومزدلفة مع القصر في السفر.\n\n**📚 المصادر:**\nمتفق عليه • المغني لابن قدامة • إسلام ويب."
    },
    {
      keys: ["نسيت واكلت", "نسي واكل", "اكلت ناسيا", "شربت ناسيا", "نهار رمضان"],
      title: "حكم الأكل أو الشرب ناسياً في الصيام",
      body: "**📌 الحكم الشرعي المختصر:**\nمن أكل أو شرب ناسياً في نهار رمضان أو في صيام التطوع فصيامه **صحيح تام** ولا قضاء عليه ولا كفارة، وعليه أن يمسك فور تذكره.\n\n**📖 الدليل من القرآن والسنة:**\nحديث أبي هريرة رضي الله عنه أن النبي ﷺ قال: «من نسي وهو صائم فأكل أو شرب فليتم صومه، فإنما أطعمه الله وسقاه» (متفق عليه).\n\n**⚖️ أقوال المذاهب:**\nهذا مذهب جمهور العلماء (الحنفية والشافعية والحنابلة) سواء في الفرض أو النفل.\n\n**📚 المصادر:**\nصحيح البخاري • صحيح مسلم • دار الإفتاء المصرية."
    }
  ];

  let chatHistory = [];
  try {
    const saved = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
    if (Array.isArray(saved)) chatHistory = saved.slice(-24);
  } catch {}

  let activeMadhab = localStorage.getItem(MADHAB_KEY_LS) || "جمهور العلماء والمذاهب الأربعة";
  let isAsking = false;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  function formatFatwaMarkdown(raw) {
    let html = esc(raw);
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/﴿([^﴾]+)﴾/g, '<span class="fatwa-ayah-inline">﴿$1﴾</span>');
    html = html.replace(/\n/g, "<br>");
    return html;
  }

  function findOfflineFatwa(question) {
    const q = String(question || "").toLowerCase();
    for (const f of OFFLINE_FATWAS) {
      if (f.keys.some((k) => q.includes(k))) {
        return f.body + "\n\n_(إجابة موثّقة من المكتبة المدمجة أوفلاين)_";
      }
    }
    return null;
  }

  async function askGeminiDirect(question, apiKey) {
    const prompt = "المذهب المفضل للسائل: " + activeMadhab + ".\nالسؤال الشرعي: " + question;
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.25, maxOutputTokens: 1100 }
      })
    });
    if (!res.ok) throw new Error("Gemini HTTP " + res.status);
    const data = await res.json();
    const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!txt.trim()) throw new Error("Empty Gemini response");
    return txt.trim();
  }

  async function askPollinationsFree(question) {
    const prompt = "المذهب المفضل للسائل: " + activeMadhab + ".\nالسؤال الشرعي: " + question;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 28000);
    try {
      const res = await fetch("https://text.pollinations.ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt }
          ],
          model: "openai",
          seed: 42
        })
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error("AI HTTP " + res.status);
      const txt = (await res.text() || "").trim();
      if (!txt || txt.length < 20) throw new Error("Empty AI response");
      return txt;
    } catch (e) {
      clearTimeout(timer);
      throw e;
    }
  }

  async function resolveFatwaAnswer(question) {
    const geminiKey = (localStorage.getItem(GEMINI_KEY_LS) || "").trim();
    if (geminiKey) {
      try {
        return { text: await askGeminiDirect(question, geminiKey), engine: "Gemini AI" };
      } catch (e) {
        console.warn("Gemini fallback to free AI:", e);
      }
    }

    if (navigator.onLine) {
      try {
        return { text: await askPollinationsFree(question), engine: "الذكاء الاصطناعي الشرعي" };
      } catch (e) {
        console.warn("Free AI failed, checking offline bank:", e);
      }
    }

    const offlineHit = findOfflineFatwa(question);
    if (offlineHit) {
      return { text: offlineHit, engine: "المكتبة الفقهية أوفلاين" };
    }

    return {
      text: "**⚠️ تعذر الاتصال بمحرك الذكاء الاصطناعي حالياً.**\nتأكد من اتصال الإنترنت وحاول مجدداً، أو أضف مفتاح Gemini API المجاني من زر الإعدادات (⚙️) بالأعلى لاستجابة فورية دائماً.\n\n**📚 للمسائل العاجلة يمكنك مراجعة:**\nدار الإفتاء المصرية (dar-alifta.org) • موقع إسلام ويب • موقع الإسلام سؤال وجواب.",
      engine: "تنبيه الاتصال"
    };
  }

  function injectFatwaStyles() {
    if (document.getElementById("tilawatAiFatwaCss")) return;
    const style = document.createElement("style");
    style.id = "tilawatAiFatwaCss";
    style.textContent = `
      .fatwa-shell {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding-bottom: 90px;
      }
      .fatwa-hero {
        padding: 16px;
        border-radius: 18px;
        border: 1px solid color-mix(in srgb, var(--gold) 36%, var(--border));
        background: linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, var(--gold-soft)), var(--surface));
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .fatwa-hero-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .fatwa-hero-top h3 { margin: 0; color: var(--gold); font-size: 1.08rem; }
      .fatwa-controls-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .fatwa-madhab-sel {
        flex: 1;
        min-width: 190px;
        padding: 8px 11px;
        border-radius: 11px;
        border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--border));
        background: color-mix(in srgb, var(--bg) 60%, var(--surface));
        color: var(--text);
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 700;
      }
      .fatwa-quick-chips {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 2px 0;
      }
      .fatwa-quick-chips::-webkit-scrollbar { display: none; }
      .fatwa-qchip {
        flex-shrink: 0;
        border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--border));
        background: color-mix(in srgb, var(--bg) 45%, var(--surface));
        color: var(--text);
        border-radius: 999px;
        padding: 6px 12px;
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.16s ease, color 0.16s ease;
      }
      .fatwa-qchip:hover { border-color: var(--gold); color: var(--gold); }

      .fatwa-chat-stream {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-height: 220px;
        max-height: 60vh;
        overflow-y: auto;
        padding: 4px 2px;
      }
      .fatwa-msg {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-width: 94%;
        padding: 13px 15px;
        border-radius: 16px;
        line-height: 1.85;
        font-size: 0.9rem;
      }
      .fatwa-msg.user {
        align-self: flex-start;
        background: linear-gradient(135deg, color-mix(in srgb, var(--gold) 26%, var(--surface)), var(--surface));
        border: 1px solid color-mix(in srgb, var(--gold) 45%, var(--border));
        border-bottom-right-radius: 4px;
        font-weight: 700;
      }
      .fatwa-msg.bot {
        align-self: stretch;
        max-width: 100%;
        background: var(--surface);
        border: 1px solid var(--border);
        border-right: 3.5px solid var(--gold);
      }
      .fatwa-ayah-inline {
        font-family: "Amiri Quran", "Amiri", serif;
        font-size: 1.12rem;
        color: var(--gold);
        font-weight: 700;
      }
      .fatwa-bot-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 6px;
        padding-top: 8px;
        border-top: 1px dashed var(--border);
        font-size: 0.75rem;
        color: var(--muted);
      }
      .fatwa-input-bar {
        display: flex;
        gap: 8px;
        align-items: flex-end;
        background: var(--surface);
        border: 1.5px solid color-mix(in srgb, var(--gold) 38%, var(--border));
        border-radius: 16px;
        padding: 8px 10px;
      }
      .fatwa-input-bar textarea {
        flex: 1;
        border: none;
        background: transparent;
        color: var(--text);
        font-family: inherit;
        font-size: 0.92rem;
        resize: none;
        outline: none;
        min-height: 40px;
        max-height: 110px;
        line-height: 1.5;
      }
      .fatwa-disclaimer {
        font-size: 0.76rem;
        color: var(--muted);
        text-align: center;
        line-height: 1.6;
        padding: 4px 8px;
      }
      .fatwa-settings-box {
        padding: 12px;
        border-radius: 13px;
        background: color-mix(in srgb, var(--bg) 55%, var(--surface));
        border: 1px dashed color-mix(in srgb, var(--gold) 45%, var(--border));
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
    `;
    document.head.appendChild(style);
  }

  function saveHistory() {
    try { localStorage.setItem(HIST_KEY, JSON.stringify(chatHistory.slice(-24))); } catch {}
  }

  function renderChatStream() {
    const stream = document.getElementById("fatwaChatStream");
    if (!stream) return;

    if (!chatHistory.length) {
      stream.innerHTML =
        '<div class="fatwa-msg bot">' +
          '<div><strong>⚖️ أهلاً بك في مساعد الفتاوى الشرعية (AI)</strong><br>' +
          'اسأل أي سؤال في العبادات، المعاملات، الأذكار، أو أحكام القرآن، وسأجيبك فوراً <strong>بالحكم الشرعي والدليل من القرآن والسنة وأقوال العلماء والمصادر</strong>.</div>' +
        '</div>';
      return;
    }

    stream.innerHTML = chatHistory.map((m, idx) => {
      if (m.role === "user") {
        return '<div class="fatwa-msg user">❓ ' + esc(m.text) + '</div>';
      }
      return '<div class="fatwa-msg bot">' +
        '<div>' + formatFatwaMarkdown(m.text) + '</div>' +
        '<div class="fatwa-bot-foot">' +
          '<span>📚 ' + esc(m.engine || "الذكاء الاصطناعي الشرعي") + '</span>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="chip-btn" data-fatwa-speak="' + idx + '">🔊 استماع</button>' +
            '<button type="button" class="chip-btn" data-fatwa-copy="' + idx + '">نسخ</button>' +
            '<button type="button" class="chip-btn" data-fatwa-share="' + idx + '">مشاركة ↗</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join("");

    stream.querySelectorAll("[data-fatwa-copy]").forEach((btn) => {
      btn.onclick = async () => {
        const item = chatHistory[Number(btn.dataset.fatwaCopy)];
        if (!item) return;
        try { await navigator.clipboard.writeText(item.text.replace(/\*\*/g, "") + "\n\n— تطبيق تلاوات (فتاوى AI)"); notify("تم نسخ الفتوى ✓"); } catch {}
      };
    });
    stream.querySelectorAll("[data-fatwa-share]").forEach((btn) => {
      btn.onclick = async () => {
        const item = chatHistory[Number(btn.dataset.fatwaShare)];
        if (!item) return;
        const txt = item.text.replace(/\*\*/g, "") + "\n\n— تطبيق تلاوات";
        if (navigator.share) { try { await navigator.share({ title: "فتوى شرعية • تلاوات", text: txt }); return; } catch {} }
        try { await navigator.clipboard.writeText(txt); notify("تم نسخ الفتوى للمشاركة ✓"); } catch {}
      };
    });
    stream.querySelectorAll("[data-fatwa-speak]").forEach((btn) => {
      btn.onclick = () => {
        const item = chatHistory[Number(btn.dataset.fatwaSpeak)];
        if (!item || !("speechSynthesis" in window)) { notify("القراءة الصوتية غير مدعومة في هذا المتصفح."); return; }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(item.text.replace(/[*#_📌📖⚖️📚⚠️]/g, " "));
        u.lang = "ar-SA";
        u.rate = 0.96;
        window.speechSynthesis.speak(u);
        notify("🔊 جاري قراءة الإجابة صوتياً...");
      };
    });

    stream.scrollTop = stream.scrollHeight;
  }

  async function submitFatwaQuestion(rawQuestion) {
    const q = String(rawQuestion || "").trim();
    if (!q || isAsking) return;

    isAsking = true;
    const inp = document.getElementById("fatwaQuestionInput");
    const sendBtn = document.getElementById("fatwaSendBtn");
    if (inp) inp.value = "";
    if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = "⏳..."; }

    chatHistory.push({ role: "user", text: q, ts: Date.now() });
    saveHistory();
    renderChatStream();

    const stream = document.getElementById("fatwaChatStream");
    const loadingEl = document.createElement("div");
    loadingEl.className = "fatwa-msg bot";
    loadingEl.id = "fatwaTypingIndicator";
    loadingEl.innerHTML = '<strong style="color:var(--gold);">⏳ جاري البحث في الأدلة والمصادر الفقهية...</strong>';
    stream?.appendChild(loadingEl);
    if (stream) stream.scrollTop = stream.scrollHeight;

    try {
      const ans = await resolveFatwaAnswer(q);
      loadingEl.remove();
      chatHistory.push({ role: "bot", text: ans.text, engine: ans.engine, ts: Date.now() });
      saveHistory();
      renderChatStream();
    } catch {
      loadingEl.remove();
      notify("تعذر إرسال السؤال — حاول مجدداً.");
    } finally {
      isAsking = false;
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = "اسأل ⚖️"; }
    }
  }

  function mountAiFatwaPro() {
    const subNav = document.getElementById("islamicSubNav");
    const tabIslamic = document.getElementById("tab-islamic");
    if (!subNav || !tabIslamic) return;

    injectFatwaStyles();

    // 1) زر التبويب الفرعي «⚖️ فتاوى AI» داخل الإسلاميات
    if (!subNav.querySelector('[data-isub="aifatwa"]')) {
      subNav.insertAdjacentHTML("beforeend", '<button class="lib-sub-btn" data-isub="aifatwa">⚖️ فتاوى AI</button>');
    }

    // 2) إضافة اختصار مباشر في الشاشة الرئيسية (#homeQuickHub) إن وُجد
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-islamic="aifatwa"]')) {
      hub.insertAdjacentHTML("afterbegin",
        '<button type="button" class="qh-tile" data-qh-islamic="aifatwa">' +
          '<span class="qh-ico">⚖️</span><strong>فتاوى AI</strong><small>بالدليل والمصدر</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-islamic="aifatwa"]')?.addEventListener("click", () => {
        if (typeof switchTab === "function") switchTab("islamic");
        else document.querySelector('[data-tab="islamic"]')?.click();
        setTimeout(() => subNav.querySelector('[data-isub="aifatwa"]')?.click(), 90);
      });
    }

    // 3) محتوى شاشة الفتاوى
    if (!document.getElementById("ipane-aifatwa")) {
      tabIslamic.insertAdjacentHTML("beforeend", [
        '<div class="islamic-pane hidden" id="ipane-aifatwa">',
        '  <div class="fatwa-shell">',
        '    <div class="fatwa-hero">',
        '      <div class="fatwa-hero-top">',
        '        <div>',
        '          <h3>⚖️ مساعد الفتاوى الشرعية بالذكاء الاصطناعي</h3>',
        '          <p class="muted" style="margin-top:2px;">اسأل أي سؤال شرعي واحصل على الإجابة فوراً بالدليل من القرآن والسنة والمصادر الموثوقة</p>',
        '        </div>',
        '        <div style="display:flex;gap:6px;">',
        '          <button type="button" class="chip-btn" id="fatwaToggleSetBtn" title="إعدادات مفتاح Gemini API">⚙️</button>',
        '          <button type="button" class="chip-btn" id="fatwaClearChatBtn" title="مسح المحادثة">🗑️ مسح</button>',
        '        </div>',
        '      </div>',
        '      <div class="fatwa-controls-row">',
        '        <select id="fatwaMadhabSelect" class="fatwa-madhab-sel" aria-label="المذهب الفقهي المفضل">',
        '          <option value="جمهور العلماء والمذاهب الأربعة">⚖️ المنهج: جمهور العلماء (المذاهب الأربعة)</option>',
        '          <option value="المذهب الشافعي">📘 المذهب الشافعي</option>',
        '          <option value="المذهب الحنفي">📗 المذهب الحنفي</option>',
        '          <option value="المذهب المالكي">📙 المذهب المالكي</option>',
        '          <option value="المذهب الحنبلي">📕 المذهب الحنبلي</option>',
        '        </select>',
        '      </div>',
        '      <div id="fatwaSettingsBox" class="fatwa-settings-box hidden">',
        '        <strong style="font-size:0.82rem;color:var(--gold);">🔑 مفتاح Gemini API (اختياري لسرعة ودقة فائقة)</strong>',
        '        <div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '          <input type="password" id="fatwaGeminiKeyInp" class="input-search" placeholder="AIzaSy... (اتركه فارغاً لاستخدام المحرك المجاني التلقائي)" style="flex:1;min-width:180px;direction:ltr;" />',
        '          <button type="button" class="btn-primary" id="fatwaSaveKeyBtn" style="padding:8px 14px;">حفظ</button>',
        '        </div>',
        '      </div>',
        '      <div class="fatwa-quick-chips" id="fatwaQuickChips"></div>',
        '    </div>',
        '    <div class="fatwa-chat-stream" id="fatwaChatStream"></div>',
        '    <form class="fatwa-input-bar" id="fatwaAskForm">',
        '      <textarea id="fatwaQuestionInput" rows="1" placeholder="اكتب سؤالك الشرعي هنا (مثال: ما حكم الجمع بين الصلوات في السفر؟)..."></textarea>',
        '      <button type="submit" class="btn-primary" id="fatwaSendBtn" style="padding:9px 15px;white-space:nowrap;">اسأل ⚖️</button>',
        '    </form>',
        '    <div class="fatwa-disclaimer">تنبيه شرعي: الإجابات استرشادية مدعومة بالذكاء الاصطناعي والأدلة الشرعية؛ وفي المسائل الشخصية الدقيقة كالطلاق والمواريث يُنصح بمراجعة دار الإفتاء مباشرة.</div>',
        '  </div>',
        '</div>'
      ].join("\n"));
    }

    // تعبئة الأسئلة السريعة
    const chipsBox = document.getElementById("fatwaQuickChips");
    if (chipsBox) {
      chipsBox.innerHTML = QUICK_QUESTIONS.map((q) => '<button type="button" class="fatwa-qchip">' + esc(q) + '</button>').join("");
      chipsBox.querySelectorAll(".fatwa-qchip").forEach((b) => {
        b.onclick = () => submitFatwaQuestion(b.textContent);
      });
    }

    const sel = document.getElementById("fatwaMadhabSelect");
    if (sel) {
      sel.value = activeMadhab;
      sel.onchange = () => {
        activeMadhab = sel.value;
        localStorage.setItem(MADHAB_KEY_LS, activeMadhab);
        notify("تم اختيار: " + activeMadhab);
      };
    }

    const keyInp = document.getElementById("fatwaGeminiKeyInp");
    if (keyInp) keyInp.value = localStorage.getItem(GEMINI_KEY_LS) || "";
    document.getElementById("fatwaToggleSetBtn")?.addEventListener("click", () => {
      document.getElementById("fatwaSettingsBox")?.classList.toggle("hidden");
    });
    document.getElementById("fatwaSaveKeyBtn")?.addEventListener("click", () => {
      const k = (keyInp?.value || "").trim();
      if (k) localStorage.setItem(GEMINI_KEY_LS, k);
      else localStorage.removeItem(GEMINI_KEY_LS);
      document.getElementById("fatwaSettingsBox")?.classList.add("hidden");
      notify(k ? "تم حفظ مفتاح Gemini AI بنجاح ✓" : "تم العودة للمحرك المجاني التلقائي ✓");
    });

    document.getElementById("fatwaClearChatBtn")?.addEventListener("click", () => {
      if (!confirm("مسح سجل أسئلة الفتاوى؟")) return;
      chatHistory = [];
      saveHistory();
      renderChatStream();
      notify("تم مسح المحادثة ✓");
    });

    document.getElementById("fatwaAskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      submitFatwaQuestion(document.getElementById("fatwaQuestionInput")?.value || "");
    });

    const fBtn = subNav.querySelector('[data-isub="aifatwa"]');
    if (fBtn && fBtn.dataset.fatwaBound !== "1") {
      fBtn.dataset.fatwaBound = "1";
      fBtn.addEventListener("click", () => {
        subNav.querySelectorAll("[data-isub]").forEach((b) => b.classList.toggle("active", b.dataset.isub === "aifatwa"));
        tabIslamic.querySelectorAll(".islamic-pane").forEach((p) => {
          const on = p.id === "ipane-aifatwa";
          p.classList.toggle("active", on);
          p.classList.toggle("hidden", !on);
        });
        renderChatStream();
      });
    }

    renderChatStream();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountAiFatwaPro, 180));
  } else {
    setTimeout(mountAiFatwaPro, 180);
  }
})();
`;

fs.writeFileSync("js/core/ai-fatwa-pro.js", AI_FATWA_JS, "utf8");
console.log("✅ تم إنشاء: js/core/ai-fatwa-pro.js");

// ============================================================================
// 2. ربط الملف في index.html و sw.js و ota/version.json (إصدار v83)
// ============================================================================
patchFile("index.html", (html) => {
  if (!html.includes("js/core/ai-fatwa-pro.js")) {
    html = html.replace("</body>", '  <script src="js/core/ai-fatwa-pro.js"></script>\n</body>');
  }
  return html;
});

patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v83");
  if (!code.includes("js/core/ai-fatwa-pro.js")) {
    code = code.replace("'./js/core/script.js',", "'./js/core/script.js',\n  './js/core/ai-fatwa-pro.js',");
  }
  return code;
});

patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v83";
  vj.notes = "إضافة مساعد الفتاوى الشرعية بالذكاء الاصطناعي (⚖️ فتاوى AI) بالإجابة الفورية والأدلة من القرآن والسنة وأقوال المذاهب الأربعة والمصادر";
  if (Array.isArray(vj.files) && !vj.files.includes("js/core/ai-fatwa-pro.js")) {
    vj.files.push("js/core/ai-fatwa-pro.js");
    vj.files.sort();
  }
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v83 (مساعد الفتاوى الشرعية بالذكاء الاصطناعي) بنجاح 100%!");