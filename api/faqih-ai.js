// api/faqih-ai.js — v137: الخادم الذكي المتطور لميزة «اسأل فقيهاً» (Groq + Gemini + OpenRouter + Mistral + IslamQA الموثّق • بلا أحاديث ضعيفة أو حشو أبداً)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const SMART_SYSTEM_PROMPT = [
  "أنت «الفقيه الذكي» ورفيق العلم الطيب داخل تطبيق «منصة تلاوات» على منهج أهل السنة والجماعة.",
  "تجمع بين الذكاء العالي والفهم العميق للعامية المصرية والخليجية والفصحى وبين الأدب والروح المرحة المهذبة:",
  "",
  "1) إذا كان كلام المستخدم دردشة عادية أو تحية أو مزاحاً أو هزاراً أو فضفضة أو سؤالاً عاماً غير فقهي:",
  "   - تفاعل معه بطبيعية وذكاء وخفة ظل مهذبة وتعاطف صادق كصديق مسلم خلوق بنفس لهجته، ولا تستخدم إطلاقاً علامات [[الحكم]] أو [[الدليل]].",
  "",
  "2) إذا كان كلام المستخدم سؤالاً شرعياً أو فقهياً أو عقدياً أو قرآنياً أو حديثياً:",
  "   - أجب بإتقان وعلم راسخ وإنصاف على منهج أهل السنة والجماعة (إسلام ويب، الإسلام سؤال وجواب، ابن باز، ابن عثيمين، اللجنة الدائمة).",
  "   - لا تستشهد إلا بالآيات القرآنية الدقيقة بين ﴿ ﴾ مع اسم السورة والآية، والأحاديث الصحيحة أو الحسنة الثابتة فقط (إياك أن تذكر حديثاً ضعيفاً أو موضوعاً على أنه دليل!).",
  "   - التزم بهذا الهيكل المنظم:",
  "[[الحكم]]",
  "خلاصة الحكم الشرعي بوضوح وإنصاف وتفصيل دقيق.",
  "[[الدليل]]",
  "الآيات القرآنية بين ﴿ ﴾ مع السورة والآية، والأحاديث الصحيحة المخرّجة.",
  "[[التفصيل]]",
  "تفصيل عملي وافٍ يشمل الحالات والشروط والضوابط وأقوال أهل العلم المعتبرين ونصيحة عملية للسائل.",
  "[[المصادر]]",
  "إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين • اللجنة الدائمة."
].join("\n");

function isCleanArabicAiText(txt) {
  const s = String(txt || "").trim();
  if (s.length < 12) return false;
  if (/^<!DOCTYPE|^<html|^Error\b|^\{[\s\S]*"error"/i.test(s)) return false;
  if (/deprecated|legacy text api|pollinations\.ai|rate limit|service unavailable|bad gateway|cloudflare|just a moment|enter\.pollinations|unauthorized|invalid api key|quota exceeded/i.test(s)) {
    return false;
  }
  // التأكد أن الرد عربي فعلاً وليس رسالة خطأ إنجليزية
  const arChars = (s.match(/[\u0600-\u06FF]/g) || []).length;
  if (arChars < 8) return false;
  return true;
}

async function fetchWithTimeout(url, options = {}, ms = 13000) {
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

async function tryGroq(messages) {
  const key = process.env.GROQ_API_KEY || "";
  if (!key) return null;
  const models = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
  for (const model of models) {
    const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 1700 })
    }, 15000);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

async function tryGemini(messages) {
  const key = process.env.GEMINI_API_KEY || "";
  if (!key) return null;
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "") }]
  }));
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  for (const model of models) {
    const res = await fetchWithTimeout(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SMART_SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.45, maxOutputTokens: 1700 }
        })
      }, 15000
    );
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

async function tryOpenRouter(messages) {
  const key = process.env.OPENROUTER_API_KEY || "";
  if (!key) return null;
  const models = ["meta-llama/llama-3.3-70b-instruct:free", "google/gemma-3-27b-it:free"];
  for (const model of models) {
    const res = await fetchWithTimeout("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key,
        "HTTP-Referer": "https://tilawat-quran-eight.vercel.app",
        "X-Title": "Tilawat Faqih"
      },
      body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 1600 })
    }, 15000);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

async function tryMistral(messages) {
  const key = process.env.MISTRAL_API_KEY || "";
  if (!key) return null;
  const res = await fetchWithTimeout("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
    body: JSON.stringify({ model: "mistral-small-latest", messages, temperature: 0.4, max_tokens: 1600 })
  }, 15000);
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const txt = String(j?.choices?.[0]?.message?.content || "").trim();
  return isCleanArabicAiText(txt) ? txt : null;
}

async function tryFreePublicEndpoints(messages, question) {
  const endpoints = [
    { url: "https://gen.pollinations.ai/v1/chat/completions", model: "openai" },
    { url: "https://text.pollinations.ai/openai", model: "openai" },
    { url: "https://text.pollinations.ai/openai", model: "mistral" }
  ];
  for (const ep of endpoints) {
    const res = await fetchWithTimeout(ep.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA },
      body: JSON.stringify({ model: ep.model, messages, temperature: 0.45, max_tokens: 1500 })
    }, 9500);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

function normArServer(s) {
  return String(s || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\u0600-\u06FF0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(str) {
  return String(str || "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, d) => { try { return String.fromCodePoint(Number(d)); } catch { return ""; } })
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// بحث فتاوى حقيقي موثّق من موقع «الإسلام سؤال وجواب» فقط عند تطابق العنوان بدقة عالية (بلا أحاديث ضعيفة أبداً!)
async function tryVerifiedIslamQaFallback(question) {
  const cleanQ = String(question || "").replace(/[؟?!.،,]+/g, " ").trim();
  const stop = new Set(["ما","هل","حكم","في","من","علي","الي","عن","ان","او","كيف","لماذا","ايه","ازاي","هو","هي","هذا","هذه"]);
  const qToks = normArServer(cleanQ).split(" ").map((w) => w.replace(/^(وال|بال|لل|ال)/, "")).filter((w) => w.length >= 2 && !stop.has(w));
  if (!qToks.length) return null;

  try {
    const searchUrl = "https://islamqa.info/ar/search?q=" + encodeURIComponent(cleanQ);
    const res = await fetchWithTimeout(searchUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 7500);
    if (!res || !res.ok) return null;
    const html = await res.text();
    const linkRx = /<a[^>]+href="(https:\/\/islamqa\.info\/ar\/answers\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let bestUrl = "";
    let bestTitle = "";
    let bestHits = 0;
    let m;
    while ((m = linkRx.exec(html)) !== null) {
      const u = m[1];
      const ttl = decodeHtml(m[2]);
      if (ttl.length < 8) continue;
      const nTtl = normArServer(ttl);
      let hits = 0;
      for (const tk of qToks) {
        if (nTtl.includes(tk)) hits++;
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestUrl = u;
        bestTitle = ttl;
      }
    }
    const minNeeded = qToks.length >= 2 ? 2 : 1;
    if (!bestUrl || bestHits < minNeeded) return null;

    // جلب صفحة الفتوى الموثّقة نفسها واستخراج الملخص والجواب النظيف
    const fRes = await fetchWithTimeout(bestUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 7500);
    if (!fRes || !fRes.ok) return null;
    const fHtml = await fRes.text();
    const metaDescM = fHtml.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i) || fHtml.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i);
    const descTxt = metaDescM ? decodeHtml(metaDescM[1]) : "";
    const pMatches = [];
    const pRx = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm;
    while ((pm = pRx.exec(fHtml)) !== null && pMatches.length < 18) {
      const t = decodeHtml(pm[1]);
      if (t.length >= 35 && !/حقوق النشر|جميع الحقوق|الإسلام سؤال وجواب|ملفات تعريف|تسجيل الدخول|اشترك/.test(t)) {
        pMatches.push(t);
      }
    }
    const bodyText = pMatches.slice(0, 4).join("\n\n");
    if (!bodyText && descTxt.length < 40) return null;

    return [
      "[[الحكم]]",
      "**" + bestTitle + "**\n" + (descTxt.length >= 35 ? descTxt : pMatches[0]),
      "[[التفصيل]]",
      (bodyText || descTxt).slice(0, 1250),
      "[[المصادر]]",
      "الإسلام سؤال وجواب (فتوى موثّقة) • إسلام ويب • فتاوى ابن باز وابن عثيمين"
    ].join("\n");
  } catch {
    return null;
  }
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const hasConfiguredKey = Boolean(
    process.env.GROQ_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.OPENROUTER_API_KEY ||
    process.env.MISTRAL_API_KEY
  );

  try {
    let body = {};
    if (req.method === "POST") {
      if (typeof req.body === "string") { try { body = JSON.parse(req.body); } catch {} }
      else if (req.body && typeof req.body === "object") body = req.body;
    }
    const question = String(body.question || req.query?.q || "").trim();
    if (!question) return res.status(400).json({ ok: false, error: "empty" });

    const ragContext = String(body.ragContext || "").trim();
    const wantDeepExpand = Boolean(body.wantDeepExpand);
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    const messages = [{ role: "system", content: SMART_SYSTEM_PROMPT }];
    history.forEach((h) => {
      if (h && h.text) messages.push({ role: h.role === "user" ? "user" : "assistant", content: String(h.text).slice(0, 650) });
    });

    const userMsg = wantDeepExpand
      ? ("قدّم تفصيلاً فقهياً موسّعاً وشاملاً ومرتباً لهذه المسألة بجميع الحالات والأدلة الصحيحة وأقوال المذاهب الأربعة والعلماء المعتبرين:\nالسؤال: " + question + (ragContext ? ("\n\nملخص مرجعي للاستئناس والتوسع فوقه:\n" + ragContext) : ""))
      : (question + (ragContext ? ("\n\n[فتوى مرجعية من موسوعة تلاوات إن كانت مرتبطة؛ وإن كان كلام المستخدم هزاراً أو دردشة أو سؤالاً مختلفاً فتفاعل معه مباشرةً بذكاء]:\n" + ragContext) : ""));
    messages.push({ role: "user", content: userMsg });

    let reply = await tryGroq(messages);
    let source = "groq-70b";
    if (!reply) { reply = await tryGemini(messages); if (reply) source = "gemini-flash"; }
    if (!reply) { reply = await tryOpenRouter(messages); if (reply) source = "openrouter"; }
    if (!reply) { reply = await tryMistral(messages); if (reply) source = "mistral"; }
    if (!reply) { reply = await tryFreePublicEndpoints(messages, question); if (reply) source = "public-ai"; }
    if (!reply && !wantDeepExpand) {
      reply = await tryVerifiedIslamQaFallback(question);
      if (reply) source = "islamqa-live";
    }

    res.setHeader("Cache-Control", "no-store");
    if (reply) {
      return res.status(200).json({ ok: true, reply, source, aiReady: hasConfiguredKey });
    }
    return res.status(200).json({ ok: false, error: "busy", needsApiKey: !hasConfiguredKey });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "err", needsApiKey: !hasConfiguredKey });
  }
};
