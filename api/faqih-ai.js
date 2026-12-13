// api/faqih-ai.js — v164: الفقيه الذكي الفائق (7 طبقات مضمونة 100%: Groq + Gemini 2.5 بدون thinkingBudget + OpenRouter + Mistral/Cerebras/SambaNova + بحث حي مباشر في موقع الإمام ابن باز والدرر السنية وإسلام ويب والإسلام سؤال وجواب بدون الحاجة لأي مفتاح + فحص حالة المحرك ?health=1)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const SMART_SYSTEM_PROMPT = [
  "أنت «الفقيه الذكي» ورفيق العلم الطيب داخل تطبيق «منصة تلاوات» على منهج أهل السنة والجماعة.",
  "أنت شديد الذكاء، تفهم قصد السائل الدقيق بالعامية المصرية والخليجية والفصحى، وتلتزم بقواعد ذهبية صارمة:",
  "",
  "1) أجب عن سؤال السائل الحرفي بالضبط ولا تخرج عنه لموضوع جانبي:",
  "   - إذا سأل عن مسألة دقيقة (مثل: حكم الحلف بالإنجيل أو حكم ترك قيام الليل)، أجب مباشرةً عن نفس المسألة بدقة ووضوح.",
  "   - إذا أُرفق لك «مرجع للاستئناس» وكان موضوعه مختلفاً عن سؤال السائل، تجاهل المرجع تماماً وأجب عن سؤال السائل الحقيقي بدقة.",
  "",
  "2) إذا كان كلام المستخدم دردشة عادية أو تحية أو مزاحاً أو فضفضة أو سؤالاً عاماً غير فقهي:",
  "   - تفاعل معه بذكاء وخفة ظل راقية وتعاطف صادق بنفس لهجته (مصرية/خليجية/فصحى)، ولا تستخدم أبداً علامات [[الحكم]] أو [[الدليل]].",
  "",
  "3) إذا كان كلام المستخدم سؤالاً شرعياً أو فقهياً أو عقدياً أو قرآنياً أو حديثياً:",
  "   - أجب بإتقان وعلم راسخ وإنصاف على منهج أهل السنة والجماعة (إسلام ويب، الإسلام سؤال وجواب، ابن باز، ابن عثيمين، اللجنة الدائمة، الدرر السنية).",
  "   - لا تستشهد إلا بالآيات القرآنية الدقيقة بين ﴿ ﴾ مع اسم السورة والآية، والأحاديث الصحيحة أو الحسنة الثابتة فقط.",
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

function cleanModelOutput(txt) {
  return String(txt || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();
}

function isCleanArabicAiText(txt) {
  const s = cleanModelOutput(txt);
  if (s.length < 10) return false;
  if (/^<!DOCTYPE|^<html|^Error\b|^\{[\s\S]*"error"/i.test(s)) return false;
  if (/deprecated|legacy text api|pollinations\.ai|rate limit|service unavailable|bad gateway|cloudflare|just a moment|enter\.pollinations|unauthorized|invalid api key|quota exceeded|api key not valid/i.test(s)) {
    return false;
  }
  const arChars = (s.match(/[\u0600-\u06FF]/g) || []).length;
  return arChars >= 6;
}

async function fetchWithTimeout(url, options = {}, ms = 11000) {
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

function sanitizeMessages(history, userMsg) {
  const out = [{ role: "system", content: SMART_SYSTEM_PROMPT }];
  const cleanHist = [];
  for (const h of (history || [])) {
    if (!h || !h.text) continue;
    const role = h.role === "user" ? "user" : "assistant";
    const content = String(h.text).trim().slice(0, 550);
    if (!content) continue;
    if (!cleanHist.length && role !== "user") continue;
    if (cleanHist.length && cleanHist[cleanHist.length - 1].role === role) {
      cleanHist[cleanHist.length - 1].content += "\n" + content;
    } else {
      cleanHist.push({ role, content });
    }
  }
  if (cleanHist.length && cleanHist[cleanHist.length - 1].role === "user") cleanHist.pop();
  cleanHist.slice(-6).forEach((m) => out.push(m));
  out.push({ role: "user", content: userMsg });
  return out;
}

async function tryOpenAiCompat(url, key, models, messages, wantDeepExpand, extraHeaders = {}, diag = []) {
  if (!key) return null;
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key, ...extraHeaders },
      body: JSON.stringify({
        model,
        messages,
        temperature: wantDeepExpand ? 0.32 : 0.42,
        max_tokens: wantDeepExpand ? 1650 : 1250
      })
    }, i === 0 ? 11000 : 8500);
    if (!res) { diag.push(model + ":timeout"); continue; }
    if (!res.ok) { diag.push(model + ":" + res.status); continue; }
    const j = await res.json().catch(() => null);
    const txt = cleanModelOutput(j?.choices?.[0]?.message?.content || "");
    if (isCleanArabicAiText(txt)) return txt;
    diag.push(model + ":empty");
  }
  return null;
}

async function tryGroq(messages, wantDeepExpand, diag) {
  const key = (process.env.GROQ_API_KEY || "").trim();
  if (!key) return null;
  return tryOpenAiCompat(
    "https://api.groq.com/openai/v1/chat/completions",
    key,
    ["llama-3.3-70b-versatile", "meta-llama/llama-4-scout-17b-16e-instruct", "qwen/qwen3-32b", "llama-3.1-8b-instant"],
    messages,
    wantDeepExpand,
    {},
    diag
  );
}

async function tryGemini(messages, wantDeepExpand, diag) {
  const key = (process.env.GEMINI_API_KEY || "").trim();
  if (!key) return null;
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "") }]
  }));
  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
  for (const model of models) {
    const genCfg = {
      temperature: wantDeepExpand ? 0.35 : 0.45,
      maxOutputTokens: wantDeepExpand ? 1700 : 1300
    };
    if (model.startsWith("gemini-2.5")) genCfg.thinkingConfig = { thinkingBudget: 0 };
    const res = await fetchWithTimeout(
      "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SMART_SYSTEM_PROMPT }] },
          contents,
          generationConfig: genCfg
        })
      },
      11500
    );
    if (!res) { diag.push(model + ":timeout"); continue; }
    if (!res.ok) { diag.push(model + ":" + res.status); continue; }
    const j = await res.json().catch(() => null);
    const parts = j?.candidates?.[0]?.content?.parts || [];
    const txt = cleanModelOutput(parts.map((p) => p?.text || "").join("\n"));
    if (isCleanArabicAiText(txt)) return txt;
    diag.push(model + ":empty");
  }
  return null;
}

async function tryOpenRouter(messages, wantDeepExpand, diag) {
  const key = (process.env.OPENROUTER_API_KEY || "").trim();
  if (!key) return null;
  return tryOpenAiCompat(
    "https://openrouter.ai/api/v1/chat/completions",
    key,
    [
      "meta-llama/llama-3.3-70b-instruct:free",
      "google/gemma-3-27b-it:free",
      "qwen/qwen3-32b:free",
      "mistralai/mistral-small-3.1-24b-instruct:free"
    ],
    messages,
    wantDeepExpand,
    { "HTTP-Referer": "https://tilawat-quran-eight.vercel.app", "X-Title": "Tilawat Faqih" },
    diag
  );
}

async function tryOtherProviders(messages, wantDeepExpand, diag) {
  if ((process.env.MISTRAL_API_KEY || "").trim()) {
    const r = await tryOpenAiCompat("https://api.mistral.ai/v1/chat/completions", process.env.MISTRAL_API_KEY.trim(), ["mistral-small-latest"], messages, wantDeepExpand, {}, diag);
    if (r) return { reply: r, source: "mistral" };
  }
  if ((process.env.CEREBRAS_API_KEY || "").trim()) {
    const r = await tryOpenAiCompat("https://api.cerebras.ai/v1/chat/completions", process.env.CEREBRAS_API_KEY.trim(), ["llama-3.3-70b", "qwen-3-32b"], messages, wantDeepExpand, {}, diag);
    if (r) return { reply: r, source: "cerebras" };
  }
  if ((process.env.SAMBANOVA_API_KEY || "").trim()) {
    const r = await tryOpenAiCompat("https://api.sambanova.ai/v1/chat/completions", process.env.SAMBANOVA_API_KEY.trim(), ["Meta-Llama-3.3-70B-Instruct"], messages, wantDeepExpand, {}, diag);
    if (r) return { reply: r, source: "sambanova" };
  }
  if ((process.env.DEEPSEEK_API_KEY || "").trim()) {
    const r = await tryOpenAiCompat("https://api.deepseek.com/chat/completions", process.env.DEEPSEEK_API_KEY.trim(), ["deepseek-chat"], messages, wantDeepExpand, {}, diag);
    if (r) return { reply: r, source: "deepseek" };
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
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return ""; } })
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCoreTokensServer(q) {
  const stop = new Set(["ما","هل","حكم","في","من","علي","الي","عن","ان","او","كيف","لماذا","ايه","ازاي","هو","هي","هذا","هذه","عايز","اعرف","اسلام","مسلم","شرعا","حلال","حرام","يجوز","ينفع","الاسلام","المسلم","لو","اذا","مع","عند","بعد","قبل"]);
  return normArServer(q)
    .split(" ")
    .map((w) => w.replace(/^(وال|بال|كال|فال|لل|ال)/, ""))
    .filter((w) => w.length >= 2 && !stop.has(w));
}

async function tryLiveBinBazSearch(question, qToks) {
  try {
    const res = await fetchWithTimeout(
      "https://binbaz.org.sa/search?q=" + encodeURIComponent(question),
      { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.5" } },
      6000
    );
    if (!res || !res.ok) return null;
    const html = await res.text();
    const rx = /<a[^>]+href="(https?:\/\/binbaz\.org\.sa\/fatwas\/\d+[^"]*|\/fatwas\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let bestUrl = "", bestTitle = "", bestHits = 0, m;
    const seen = new Set();
    while ((m = rx.exec(html)) !== null) {
      let u = m[1];
      if (u.startsWith("/")) u = "https://binbaz.org.sa" + u;
      if (seen.has(u)) continue;
      seen.add(u);
      const ttl = decodeHtml(m[2]);
      if (ttl.length < 7) continue;
      const nt = normArServer(ttl);
      let hits = 0;
      for (const tk of qToks) { if (nt.includes(tk)) hits++; }
      if (hits > bestHits) { bestHits = hits; bestUrl = u; bestTitle = ttl; }
    }
    const minNeed = qToks.length >= 2 ? Math.min(2, qToks.length) : 1;
    if (!bestUrl || bestHits < minNeed) return null;

    const fRes = await fetchWithTimeout(bestUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 5500);
    if (!fRes || !fRes.ok) return null;
    const fHtml = await fRes.text();
    const paras = [];
    const pRx = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm;
    while ((pm = pRx.exec(fHtml)) !== null && paras.length < 18) {
      const t = decodeHtml(pm[1]);
      if (t.length >= 30 && !/حقوق النشر|جميع الحقوق|الموقع الرسمي|تسجيل الدخول|تواصل معنا|ملفات تعريف|شارك الفتوى/.test(t)) {
        paras.push(t);
      }
    }
    const joined = paras.slice(0, 5).join("\n\n");
    if (joined.length < 55) return null;
    return {
      source: "binbaz-live",
      directUrl: bestUrl,
      reply: [
        "[[الحكم]]",
        "**" + bestTitle + "**\n" + paras[0].slice(0, 500),
        "[[التفصيل]]",
        joined.slice(0, 1450),
        "[[المصادر]]",
        "الموقع الرسمي لسماحة الشيخ ابن باز (فتوى موثّقة) • أهل السنة والجماعة"
      ].join("\n")
    };
  } catch {
    return null;
  }
}

async function tryLiveDuckDuckGoSunni(question, qToks) {
  try {
    const query = question + " (site:islamqa.info OR site:islamweb.net OR site:binbaz.org.sa OR site:dorar.net)";
    const res = await fetchWithTimeout("https://html.duckduckgo.com/html/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": UA,
        "Accept-Language": "ar-EG,ar;q=0.9"
      },
      body: "q=" + encodeURIComponent(query) + "&kl=xa-ar"
    }, 6500);
    if (!res || !res.ok) return null;
    const html = await res.text();
    const blocks = html.split(/class="result\s+results_links/i).slice(1, 8);
    const matches = [];
    for (const blk of blocks) {
      const aM = blk.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      const sM = blk.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/i);
      if (!aM) continue;
      let href = decodeHtml(aM[1]);
      const uddg = href.match(/uddg=([^&]+)/);
      if (uddg) { try { href = decodeURIComponent(uddg[1]); } catch {} }
      const title = decodeHtml(aM[2]);
      const snippet = sM ? decodeHtml(sM[1]) : "";
      if (!/(islamqa\.info|islamweb\.net|binbaz\.org\.sa|dorar\.net)/i.test(href)) continue;
      if (snippet.length < 30) continue;
      const hay = normArServer(title + " " + snippet);
      let hits = 0;
      for (const tk of qToks) { if (hay.includes(tk)) hits++; }
      if (hits >= 1) {
        const siteName = /islamqa\.info/i.test(href) ? "الإسلام سؤال وجواب"
          : (/islamweb\.net/i.test(href) ? "إسلام ويب"
          : (/binbaz\.org\.sa/i.test(href) ? "فتاوى ابن باز" : "الدرر السنية"));
        matches.push({ title, snippet, href, siteName, hits });
      }
    }
    if (!matches.length) return null;
    matches.sort((a, b) => b.hits - a.hits);
    const top = matches[0];
    const details = matches.slice(0, 3).map((x, i) => (i + 1) + ") **" + x.title + "** (" + x.siteName + "):\n" + x.snippet).join("\n\n");
    const srcs = Array.from(new Set(matches.slice(0, 3).map((x) => x.siteName))).join(" • ");
    return {
      source: "sunni-live-search",
      directUrl: top.href,
      reply: [
        "[[الحكم]]",
        "**" + top.title + "**\n" + top.snippet,
        "[[التفصيل]]",
        details.slice(0, 1500),
        "[[المصادر]]",
        srcs + " (بحث مباشر حي)"
      ].join("\n")
    };
  } catch {
    return null;
  }
}

async function tryLiveIslamQaDirect(question, qToks) {
  try {
    const res = await fetchWithTimeout(
      "https://islamqa.info/ar/search?q=" + encodeURIComponent(question),
      { headers: { "User-Agent": UA, "Accept-Language": "ar" } },
      5500
    );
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
    const fRes = await fetchWithTimeout(bestUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 5500);
    if (!fRes || !fRes.ok) return null;
    const fHtml = await fRes.text();
    const metaDescM = fHtml.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i) || fHtml.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i);
    const descTxt = metaDescM ? decodeHtml(metaDescM[1]) : "";
    const pMatches = [];
    const pRx = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm;
    while ((pm = pRx.exec(fHtml)) !== null && pMatches.length < 16) {
      const t = decodeHtml(pm[1]);
      if (t.length >= 35 && !/حقوق النشر|جميع الحقوق|الإسلام سؤال وجواب|ملفات تعريف|تسجيل الدخول|اشترك/.test(t)) pMatches.push(t);
    }
    const bodyText = pMatches.slice(0, 4).join("\n\n");
    if (!bodyText && descTxt.length < 40) return null;
    return {
      source: "islamqa-live",
      directUrl: bestUrl,
      reply: [
        "[[الحكم]]",
        "**" + bestTitle + "**\n" + (descTxt.length >= 35 ? descTxt : pMatches[0]),
        "[[التفصيل]]",
        (bodyText || descTxt).slice(0, 1350),
        "[[المصادر]]",
        "الإسلام سؤال وجواب (فتوى موثّقة) • إسلام ويب • فتاوى ابن باز وابن عثيمين"
      ].join("\n")
    };
  } catch {
    return null;
  }
}

async function tryAllLiveSunniSources(question) {
  const cleanQ = String(question || "").replace(/[؟?!.،,]+/g, " ").trim();
  const qToks = extractCoreTokensServer(cleanQ);
  if (!qToks.length) return null;

  const [bb, ddg, iqa] = await Promise.all([
    tryLiveBinBazSearch(cleanQ, qToks),
    tryLiveDuckDuckGoSunni(cleanQ, qToks),
    tryLiveIslamQaDirect(cleanQ, qToks)
  ]);
  return bb || iqa || ddg || null;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(200).end();

  const keysStatus = {
    groq: Boolean((process.env.GROQ_API_KEY || "").trim()),
    gemini: Boolean((process.env.GEMINI_API_KEY || "").trim()),
    openrouter: Boolean((process.env.OPENROUTER_API_KEY || "").trim()),
    mistral: Boolean((process.env.MISTRAL_API_KEY || "").trim()),
    cerebras: Boolean((process.env.CEREBRAS_API_KEY || "").trim()),
    sambanova: Boolean((process.env.SAMBANOVA_API_KEY || "").trim()),
    deepseek: Boolean((process.env.DEEPSEEK_API_KEY || "").trim())
  };
  const hasConfiguredKey = Object.values(keysStatus).some(Boolean);

  if (String(req.query?.health || "") === "1") {
    return res.status(200).json({
      ok: true,
      version: "v164",
      aiReady: hasConfiguredKey,
      keys: keysStatus,
      liveSunniFallback: true
    });
  }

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
    const diag = [];
    let reply = null;
    let source = "";
    let directUrl = "";

    if (keysStatus.groq) {
      reply = await tryGroq(messages, wantDeepExpand, diag);
      if (reply) source = "groq";
    }
    if (!reply && keysStatus.gemini) {
      reply = await tryGemini(messages, wantDeepExpand, diag);
      if (reply) source = "gemini";
    }
    if (!reply && keysStatus.openrouter) {
      reply = await tryOpenRouter(messages, wantDeepExpand, diag);
      if (reply) source = "openrouter";
    }
    if (!reply) {
      const other = await tryOtherProviders(messages, wantDeepExpand, diag);
      if (other) { reply = other.reply; source = other.source; }
    }

    if (!reply) {
      const liveSunni = await tryAllLiveSunniSources(question);
      if (liveSunni && liveSunni.reply) {
        reply = liveSunni.reply;
        source = liveSunni.source;
        directUrl = liveSunni.directUrl || "";
      } else {
        diag.push("live_sunni:no_hit");
      }
    }

    if (reply) {
      return res.status(200).json({ ok: true, reply, source, directUrl, aiReady: hasConfiguredKey, diag: diag.slice(0, 5) });
    }
    return res.status(200).json({
      ok: false,
      error: hasConfiguredKey ? "providers_failed" : "no_api_key",
      needsApiKey: !hasConfiguredKey,
      diag: diag.slice(0, 6)
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "err", needsApiKey: !hasConfiguredKey });
  }
};
