// api/faqih-ai.js — v138: الفقيه الذكي الفائق (Groq 70B/8B + Gemini + OpenRouter + Mistral + تفصيل موسّع مضمون 100% + تنقية رسائل الحوار)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const SMART_SYSTEM_PROMPT = [
  "أنت «الفقيه الذكي» ورفيق العلم الطيب داخل تطبيق «منصة تلاوات» على منهج أهل السنة والجماعة.",
  "أنت شديد الذكاء، تفهم قصد السائل الدقيق بالعامية المصرية والخليجية والفصحى، وتلتزم بقواعد ذهبية صارمة:",
  "",
  "1) أجب عن سؤال السائل الحرفي بالضبط ولا تخرج عنه لموضوع جانبي:",
  "   - مثلاً إذا سأل «حكم ترك قيام الليل»: أجب مباشرةً عن حكم ترك قيام الليل (أنه نافلة وسنة مؤكدة لا يأثم من تركه، مع كراهة تركه لمن اعتاده لحديث «لا تكن مثل فلان كان يقوم الليل فترك قيام الليل» متفق عليه)، ولا تحوّل الإجابة للحديث عن عدد ركعات الوتر فقط!",
  "   - إذا أُرفق لك «مرجع للاستئناس» وكان موضوعه مختلفاً عن سؤال السائل، تجاهل المرجع تماماً وأجب عن سؤال السائل الحقيقي بدقة.",
  "",
  "2) إذا كان كلام المستخدم دردشة عادية أو تحية أو مزاحاً أو هزاراً أو فضفضة أو سؤالاً عاماً غير فقهي:",
  "   - تفاعل معه بذكاء وخفة ظل راقية وروح مرحة وتعاطف صادق بنفس لهجته (مصرية/خليجية/فصحى)، ولا تستخدم أبداً علامات [[الحكم]] أو [[الدليل]].",
  "",
  "3) إذا كان كلام المستخدم سؤالاً شرعياً أو فقهياً أو عقدياً أو قرآنياً أو حديثياً:",
  "   - أجب بإتقان وعلم راسخ وإنصاف على منهج أهل السنة والجماعة (إسلام ويب، الإسلام سؤال وجواب، ابن باز، ابن عثيمين، اللجنة الدائمة).",
  "   - لا تستشهد إلا بالآيات القرآنية الدقيقة بين ﴿ ﴾ مع اسم السورة والآية، والأحاديث الصحيحة أو الحسنة الثابتة فقط (يُمنع تماماً ذكر أي حديث ضعيف أو موضوع على أنه دليل).",
  "   - التزم بهذا الهيكل المنظّم:",
  "[[الحكم]]",
  "خلاصة الحكم الشرعي المباشر على سؤال السائل بوضوح وإنصاف.",
  "[[الدليل]]",
  "الآيات القرآنية بين ﴿ ﴾ مع السورة والآية، والأحاديث الصحيحة المخرّجة.",
  "[[التفصيل]]",
  "تفصيل عملي وافٍ يشمل الحالات والشروط والضوابط وأقوال أهل العلم المعتبرين مع نصيحة عملية للسائل.",
  "[[المصادر]]",
  "إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين • اللجنة الدائمة."
].join("\n");

function isCleanArabicAiText(txt) {
  const s = String(txt || "").trim();
  if (s.length < 10) return false;
  if (/^<!DOCTYPE|^<html|^Error\b|^\{[\s\S]*"error"/i.test(s)) return false;
  if (/deprecated|legacy text api|pollinations\.ai|rate limit|service unavailable|bad gateway|cloudflare|just a moment|enter\.pollinations|unauthorized|invalid api key|quota exceeded/i.test(s)) {
    return false;
  }
  const arChars = (s.match(/[\u0600-\u06FF]/g) || []).length;
  return arChars >= 6;
}

async function fetchWithTimeout(url, options = {}, ms = 11500) {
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

// تنقية سجل المحادثة بحيث يتناوب user/assistant بانتظام ولا يسبب أي خطأ 400 في Groq/Gemini
function sanitizeMessages(history, userMsg) {
  const out = [{ role: "system", content: SMART_SYSTEM_PROMPT }];
  const cleanHist = [];
  for (const h of (history || [])) {
    if (!h || !h.text) continue;
    const role = h.role === "user" ? "user" : "assistant";
    const content = String(h.text).trim().slice(0, 600);
    if (!content) continue;
    if (!cleanHist.length && role !== "user") continue; // يجب أن يبدأ السجل برسالة user
    if (cleanHist.length && cleanHist[cleanHist.length - 1].role === role) {
      cleanHist[cleanHist.length - 1].content += "\n" + content;
    } else {
      cleanHist.push({ role, content });
    }
  }
  // التأكد أن آخر رسالة قبل رسالة المستخدم الحالية هي assistant حتى لا يتكرر user مرتين
  if (cleanHist.length && cleanHist[cleanHist.length - 1].role === "user") {
    cleanHist.pop();
  }
  cleanHist.slice(-6).forEach((m) => out.push(m));
  out.push({ role: "user", content: userMsg });
  return out;
}

async function tryGroq(messages, wantDeepExpand) {
  const key = process.env.GROQ_API_KEY || "";
  if (!key) return null;
  const models = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({
        model,
        messages,
        temperature: wantDeepExpand ? 0.32 : 0.45,
        max_tokens: wantDeepExpand ? 1650 : 1250
      })
    }, i === 0 ? 14000 : 9000);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

async function tryGemini(messages, wantDeepExpand) {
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
          generationConfig: { temperature: wantDeepExpand ? 0.35 : 0.48, maxOutputTokens: wantDeepExpand ? 1650 : 1250 }
        })
      }, 13000
    );
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

async function tryOpenRouter(messages, wantDeepExpand) {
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
      body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: wantDeepExpand ? 1500 : 1200 })
    }, 12000);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      if (isCleanArabicAiText(txt)) return txt;
    }
  }
  return null;
}

async function tryMistral(messages, wantDeepExpand) {
  const key = process.env.MISTRAL_API_KEY || "";
  if (!key) return null;
  const res = await fetchWithTimeout("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
    body: JSON.stringify({ model: "mistral-small-latest", messages, temperature: 0.4, max_tokens: wantDeepExpand ? 1500 : 1200 })
  }, 12000);
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const txt = String(j?.choices?.[0]?.message?.content || "").trim();
  return isCleanArabicAiText(txt) ? txt : null;
}

async function tryFreePublicEndpoints(messages) {
  const endpoints = [
    { url: "https://gen.pollinations.ai/v1/chat/completions", model: "openai" },
    { url: "https://text.pollinations.ai/openai", model: "openai" }
  ];
  for (const ep of endpoints) {
    const res = await fetchWithTimeout(ep.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA },
      body: JSON.stringify({ model: ep.model, messages, temperature: 0.45, max_tokens: 1300 })
    }, 7500);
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

async function tryVerifiedIslamQaFallback(question) {
  const cleanQ = String(question || "").replace(/[؟?!.،,]+/g, " ").trim();
  const stop = new Set(["ما","هل","حكم","في","من","علي","الي","عن","ان","او","كيف","لماذا","ايه","ازاي","هو","هي","هذا","هذه"]);
  const qToks = normArServer(cleanQ).split(" ").map((w) => w.replace(/^(وال|بال|لل|ال)/, "")).filter((w) => w.length >= 2 && !stop.has(w));
  if (!qToks.length) return null;
  try {
    const res = await fetchWithTimeout("https://islamqa.info/ar/search?q=" + encodeURIComponent(cleanQ), { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 6500);
    if (!res || !res.ok) return null;
    const html = await res.text();
    const linkRx = /<a[^>]+href="(https:\/\/islamqa\.info\/ar\/answers\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let bestUrl = "", bestTitle = "", bestHits = 0, m;
    while ((m = linkRx.exec(html)) !== null) {
      const ttl = decodeHtml(m[2]);
      if (ttl.length < 8) continue;
      const nTtl = normArServer(ttl);
      let hits = 0;
      for (const tk of qToks) { if (nTtl.includes(tk)) hits++; }
      if (hits > bestHits) { bestHits = hits; bestUrl = m[1]; bestTitle = ttl; }
    }
    if (!bestUrl || bestHits < (qToks.length >= 2 ? 2 : 1)) return null;
    const fRes = await fetchWithTimeout(bestUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 6500);
    if (!fRes || !fRes.ok) return null;
    const fHtml = await fRes.text();
    const metaDescM = fHtml.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i) || fHtml.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i);
    const descTxt = metaDescM ? decodeHtml(metaDescM[1]) : "";
    const pMatches = [];
    const pRx = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm;
    while ((pm = pRx.exec(fHtml)) !== null && pMatches.length < 18) {
      const t = decodeHtml(pm[1]);
      if (t.length >= 35 && !/حقوق النشر|جميع الحقوق|الإسلام سؤال وجواب|ملفات تعريف|تسجيل الدخول|اشترك/.test(t)) pMatches.push(t);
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

    const ragContext = String(body.ragContext || "").trim().slice(0, 1600);
    const wantDeepExpand = Boolean(body.wantDeepExpand || String(req.query?.expand || "") === "1");
    const history = wantDeepExpand ? [] : (Array.isArray(body.history) ? body.history.slice(-6) : []);

    const userMsg = wantDeepExpand
      ? (
          "قدّم تفصيلاً فقهياً موسّعاً وشاملاً ومرتباً للإجابة المباشرة على هذا السؤال: «" + question + "»\n" +
          "اذكر بوضوح وترتيب:\n" +
          "1) الحكم الشرعي الدقيق في جميع الحالات والصور.\n" +
          "2) الأدلة الصحيحة من القرآن الكريم ﴿ ﴾ والسنة النبوية الصحيحة فقط.\n" +
          "3) أقوال المذاهب الأربعة وكبار العلماء (ابن باز وابن عثيمين وإسلام ويب والإسلام سؤال وجواب) والراجح.\n" +
          "4) نصيحة عملية وخطوات تطبيقية واضحة للسائل.\n" +
          "التزم بهيكل [[الحكم]] و[[الدليل]] و[[التفصيل]] و[[المصادر]]." +
          (ragContext ? ("\n\nملخص سابق للاستئناس والتوسع فوقه (وإن لم يطابق السؤال فتجاهله):\n" + ragContext) : "")
        )
      : (
          question +
          (ragContext ? ("\n\n[معلومة مرجعية للاستئناس فقط إذا كانت تطابق نفس السؤال؛ وإذا كان سؤال السائل مختلفاً فتجاهلها وأجب عن سؤال السائل بدقة]:\n" + ragContext) : "")
        );

    const messages = sanitizeMessages(history, userMsg);

    let reply = await tryGroq(messages, wantDeepExpand);
    let source = "groq-70b";
    if (!reply) { reply = await tryGemini(messages, wantDeepExpand); if (reply) source = "gemini-flash"; }
    if (!reply) { reply = await tryOpenRouter(messages, wantDeepExpand); if (reply) source = "openrouter"; }
    if (!reply) { reply = await tryMistral(messages, wantDeepExpand); if (reply) source = "mistral"; }
    if (!reply && !hasConfiguredKey) {
      reply = await tryFreePublicEndpoints(messages);
      if (reply) source = "public-ai";
    }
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
