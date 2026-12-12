// api/quiz-ai.js — v141: محرك توليد أسئلة العلوم الشرعية اللانهائي على منهج أهل السنة والجماعة (Groq 70B + Gemini + OpenRouter)
const CAT_DESCRIPTIONS = {
  quran_hifz: "القرآن الكريم — الحفظ وإكمال الآيات وتحديد السور",
  quran_tafsir: "القرآن الكريم — معاني الكلمات القرآنية والتفسير الميسّر (ابن كثير والسعدي)",
  quran_asbab: "القرآن الكريم — أسباب النزول الصحيحة وعلوم القرآن والمكي والمدني",
  seerah: "السيرة النبوية الشريفة والغزوات والشمائل المحمدية",
  fiqh: "الفقه الإسلامي (الطهارة، الصلاة، الصيام، الزكاة، الحج، المعاملات)",
  tawheed: "التوحيد والعقيدة الإسلامية الصحيحة (أركان الإيمان، أسماء الله الحسنى، أنواع التوحيد، اليوم الآخر)",
  hadith: "الحديث النبوي الصحيح ومصطلح الحديث وكتب السنة",
  prophets_sahaba: "قصص الأنبياء والصحابة والتابعين والتاريخ الإسلامي الموثّق",
  adab_culture: "الآداب والأخلاق الإسلامية والأذكار والثقافة الإسلامية العامة"
};

const DIFF_LABELS = {
  easy: "سهل ومباشر ومناسب للجميع",
  medium: "متوسط يحتاج تفكيراً ومعرفة شرعية جيدة",
  hard: "صعب ودقيق لطلبة العلم والمتقنين (دقائق علمية وتفاصيل متقدمة)",
  mixed: "متدرج الصعوبة (مزيج من السهل والمتوسط والصعب)"
};

async function fetchWithTimeout(url, options = {}, ms = 18000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    clearTimeout(t);
    return res;
  } catch {
    clearTimeout(t);
    return null;
  }
}

function extractJsonArray(rawText) {
  const s = String(rawText || "").trim();
  if (!s) return null;
  const fenced = s.replace(/^\x60{3}(?:json)?/i, "").replace(/\x60{3}$/i, "").trim();
  const tryParse = (txt) => {
    try {
      const parsed = JSON.parse(txt);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && Array.isArray(parsed.questions)) return parsed.questions;
      if (parsed && Array.isArray(parsed.items)) return parsed.items;
    } catch {}
    return null;
  };
  let arr = tryParse(fenced);
  if (arr) return arr;
  const start = fenced.indexOf("[");
  const end = fenced.lastIndexOf("]");
  if (start !== -1 && end > start) {
    arr = tryParse(fenced.slice(start, end + 1));
    if (arr) return arr;
  }
  return null;
}

function sanitizeQuestions(rawArr, allowedCats, defaultDiff) {
  if (!Array.isArray(rawArr)) return [];
  const validCatSet = new Set(Object.keys(CAT_DESCRIPTIONS));
  const fallbackCat = allowedCats[0] || "tawheed";
  const out = [];
  const seenQ = new Set();

  for (const item of rawArr) {
    if (!item || typeof item !== "object") continue;
    const q = String(item.q || item.question || "").trim();
    const opts = Array.isArray(item.options) ? item.options.map((x) => String(x || "").trim()).filter(Boolean) : [];
    const ans = Number(item.ans ?? item.answer ?? -1);
    const exp = String(item.exp || item.explanation || "").trim();
    if (q.length < 10 || opts.length !== 4) continue;
    if (!Number.isInteger(ans) || ans < 0 || ans > 3) continue;
    if (new Set(opts).size < 4) continue;
    if ((q.match(/[\u0600-\u06FF]/g) || []).length < 8) continue;
    const key = q.slice(0, 50);
    if (seenQ.has(key)) continue;
    seenQ.add(key);

    let cat = String(item.cat || fallbackCat).trim();
    if (!validCatSet.has(cat)) cat = fallbackCat;
    let diff = String(item.diff || defaultDiff || "medium").trim().toLowerCase();
    if (!["easy", "medium", "hard"].includes(diff)) {
      diff = defaultDiff === "mixed" ? "medium" : (defaultDiff || "medium");
    }

    out.push({
      id: "ai_" + Date.now().toString(36) + "_" + out.length + "_" + Math.floor(Math.random() * 999),
      cat,
      diff,
      q,
      options: opts,
      ans,
      exp: exp || "إجابة موثّقة على منهج أهل السنة والجماعة.",
      ai: true
    });
  }
  return out;
}

async function callGroqQuiz(systemPrompt, userPrompt) {
  const key = process.env.GROQ_API_KEY || "";
  if (!key) return null;
  const models = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
  for (const model of models) {
    const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.72,
        max_tokens: 2600
      })
    }, 20000);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      const arr = extractJsonArray(txt);
      if (arr && arr.length) return arr;
    }
  }
  return null;
}

async function callGeminiQuiz(systemPrompt, userPrompt) {
  const key = process.env.GEMINI_API_KEY || "";
  if (!key) return null;
  const res = await fetchWithTimeout(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.72, maxOutputTokens: 2600, responseMimeType: "application/json" }
      })
    }, 18000
  );
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const txt = String(j?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
  return extractJsonArray(txt);
}

async function callOpenRouterQuiz(systemPrompt, userPrompt) {
  const key = process.env.OPENROUTER_API_KEY || "";
  if (!key) return null;
  const res = await fetchWithTimeout("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + key,
      "HTTP-Referer": "https://tilawat-quran-eight.vercel.app",
      "X-Title": "Tilawat Quiz"
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.3-70b-instruct:free",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 2400
    })
  }, 18000);
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const txt = String(j?.choices?.[0]?.message?.content || "").trim();
  return extractJsonArray(txt);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    let body = {};
    if (req.method === "POST") {
      if (typeof req.body === "string") { try { body = JSON.parse(req.body); } catch {} }
      else if (req.body && typeof req.body === "object") body = req.body;
    } else {
      body = req.query || {};
    }

    const rawCats = Array.isArray(body.categories)
      ? body.categories
      : String(body.categories || "tawheed").split(",").map((s) => s.trim()).filter(Boolean);
    const categories = rawCats.filter((c) => CAT_DESCRIPTIONS[c]);
    if (!categories.length) categories.push("tawheed");

    const count = Math.max(3, Math.min(15, Number(body.count) || 10));
    const difficulty = ["easy", "medium", "hard", "mixed"].includes(String(body.difficulty || ""))
      ? String(body.difficulty)
      : "medium";
    const avoid = Array.isArray(body.avoid) ? body.avoid.slice(-18).map((s) => String(s || "").slice(0, 70)) : [];
    const seed = Number(body.seed) || Math.floor(Math.random() * 999999);

    const catPromptLines = categories.map((c) => "- " + c + ": " + CAT_DESCRIPTIONS[c]).join("\n");

    const systemPrompt = [
      "أنت أستاذ متخصص في العلوم الشرعية الإسلامية على منهج أهل السنة والجماعة ومصمم اختبارات دقيقة لتطبيق «منصة تلاوات».",
      "مهمتك توليد أسئلة اختيار من متعدد (4 خيارات فقط) دقيقة علمياً 100%، واضحة، لا لبس فيها، ولا تعتمد أبداً على أحاديث ضعيفة أو موضوعة أو معلومات مغلوطة.",
      "الآيات القرآنية تُكتب بدقة تامة بدون تحريف، وإجابة كل سؤال يجب أن تكون واحدة صحيحة قطعاً مع 3 خيارات خاطئة معقولة.",
      "أرجِع مصفوفة JSON صالحة فقط بدون أي نص قبلها أو بعدها، بهذا الشكل الدقيق:",
      "[{\"cat\":\"category_id\",\"diff\":\"easy|medium|hard\",\"q\":\"نص السؤال؟\",\"options\":[\"خيار1\",\"خيار2\",\"خيار3\",\"خيار4\"],\"ans\":0,\"exp\":\"شرح مختصر موثّق بالدليل في سطر واحد\"}]"
    ].join("\n");

    const userPrompt = [
      "أنشئ بالضبط " + count + " سؤال اختيار من متعدد جديد ومتنوع تماماً (بذرة تنويع رقم " + seed + ").",
      "الأقسام المطلوبة (وزّع الأسئلة بينها بعدل واستخدم معرف القسم نفسه في الحقل cat):",
      catPromptLines,
      "مستوى الصعوبة المطلوب: " + DIFF_LABELS[difficulty] + ".",
      "شروط إلزامية:",
      "1) نوّع موضع الإجابة الصحيحة ans عشوائياً بين 0 و 1 و 2 و 3.",
      "2) تجنب تكرار أي فكرة أو سؤال من هذه القائمة السابقة: " + (avoid.length ? avoid.join(" | ") : "لا يوجد"),
      "3) أخرج JSON Array صالحة فقط بدون أي كلام إضافي."
    ].join("\n");

    let rawArr = await callGroqQuiz(systemPrompt, userPrompt);
    if (!rawArr) rawArr = await callGeminiQuiz(systemPrompt, userPrompt);
    if (!rawArr) rawArr = await callOpenRouterQuiz(systemPrompt, userPrompt);

    const questions = sanitizeQuestions(rawArr, categories, difficulty);
    res.setHeader("Cache-Control", "no-store");
    if (questions.length) {
      return res.status(200).json({ ok: true, questions, count: questions.length });
    }
    return res.status(200).json({ ok: false, questions: [] });
  } catch (err) {
    return res.status(200).json({ ok: false, questions: [], error: err?.message || "err" });
  }
};
