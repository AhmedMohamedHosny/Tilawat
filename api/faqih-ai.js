// api/faqih-ai.js — v172: الفقيه الذكي ذاتي الاكتشاف للموديلات الحية (يكتشف تلقائياً أحدث موديلات Google AI Studio وGroq الفعّالة على مفتاحك بدون أي خطأ 404 + جلب حي من المصادر السنية الموثّقة: ابن باز، الإسلام سؤال وجواب، إسلام ويب، والدرر السنية + Google Search Grounding + إعادة روابط المصادر)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const TRUSTED_SUNNI_DOMAINS = [
  "islamweb.net",
  "islamqa.info",
  "binbaz.org.sa",
  "dorar.net",
  "alifta.gov.sa",
  "binothaimeen.net",
  "ibnothaimeen.net",
  "islamway.net",
  "alukah.net",
  "saaid.org"
];

const SMART_SYSTEM_PROMPT = [
  "أنت «الفقيه الذكي» في تطبيق «منصة تلاوات» على منهج أهل السنة والجماعة.",
  "قواعد صارمة لا تحيد عنها أبداً:",
  "",
  "أولاً — إذا كان كلام المستخدم دردشة عادية أو تحية أو سؤالاً عن الحال أو مزاحاً أو فضفضة (مثل: مرحبا، عامل إيه، واحشني، تقدر تجاوبني على أي سؤال، السلام عليكم، تعبان، ادعيلي):",
  "- تفاعل معه بذكاء ودفء وخفة ظل راقية بنفس لهجته (مصرية/خليجية/فصحى) بشكل طبيعي وإنساني جداً.",
  "- لا تستخدم علامات [[الحكم]] أو [[الدليل]] أبداً في الدردشة العادية.",
  "",
  "ثانياً — إذا كان كلام المستخدم سؤالاً شرعياً أو فقهياً أو عقدياً أو قرآنياً أو حديثياً:",
  "1) لا تُفتِ من عندك ولا تخترع حكماً ولا تؤلّف آية أو حديثاً أبداً!",
  "2) اعتمد فقط على المصادر السنية الموثّقة المرفقة مع الرسالة وعلى البحث الحي المقيّد بهذه المواقع حصراً: (إسلام ويب islamweb.net • الإسلام سؤال وجواب islamqa.info • موقع الإمام ابن باز binbaz.org.sa • موقع ابن عثيمين • اللجنة الدائمة alifta.gov.sa • الدرر السنية dorar.net).",
  "3) أجب عن سؤال السائل الحرفي بدقة؛ وإذا كان المرجع المرفق حول موضوع مختلف تماماً فتجاهله وابحث في المصادر الموثوقة عن سؤال السائل الفعلي.",
  "4) إذا كانت المسألة خلافية بين العلماء أو تحتاج تفصيلاً حسب حال السائل (مثل قضايا الطلاق الخاصة)، فبيّن أقوال العلماء المعتبرين بأمانة وذكّره بمراجعة دار الإفتاء أو عالم ثقة عند اللزوم.",
  "5) لا تستشهد إلا بآيات قرآنية مضبوطة بين ﴿ ﴾ مع ذكر اسم السورة ورقم الآية، وأحاديث صحيحة أو حسنة ثابتة بتخريجها (البخاري/مسلم/أبو داود/الترمذي).",
  "6) التزم بهذا الهيكل المنظّم:",
  "[[الحكم]]",
  "خلاصة الحكم الشرعي الدقيق المنقول عن أهل العلم المعتبرين.",
  "[[الدليل]]",
  "الآيات القرآنية بين ﴿ ﴾ مع السورة والآية، والأحاديث الصحيحة المخرّجة.",
  "[[التفصيل]]",
  "تفصيل الشروط والحالات وأقوال العلماء (ابن باز، ابن عثيمين، اللجنة الدائمة، إسلام ويب، الإسلام سؤال وجواب) مع نصيحة عملية واضحة.",
  "[[المصادر]]",
  "اذكر أسماء المصادر الموثّقة التي استندت إليها فعلياً مفصولة بـ •"
].join("\n");

// كاش في الذاكرة للموديلات المكتشفة حياً (30 دقيقة) لتفادي أي بطء
let cachedGeminiModels = { ts: 0, keyHash: "", list: [] };
let cachedGroqModels = { ts: 0, keyHash: "", list: [] };

function cleanModelOutput(txt) {
  return String(txt || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

function isCleanArabicAiText(txt) {
  const s = cleanModelOutput(txt);
  if (s.length < 8) return false;
  if (/^<!DOCTYPE|^<html|^Error\b|^\{[\s\S]*"error"/i.test(s)) return false;
  if (/deprecated|legacy text api|pollinations\.ai|rate limit|service unavailable|bad gateway|cloudflare|just a moment|unauthorized|invalid api key|quota exceeded|api key not valid/i.test(s)) {
    return false;
  }
  const arChars = (s.match(/[\u0600-\u06FF]/g) || []).length;
  return arChars >= 5;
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

async function readShortErr(res) {
  try {
    const raw = await res.text();
    try {
      const j = JSON.parse(raw);
      const msg = j?.error?.message || j?.message || raw;
      return String(msg).replace(/\s+/g, " ").trim().slice(0, 85);
    } catch {
      return String(raw).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 85);
    }
  } catch {
    return "";
  }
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

function isLikelyCasualChat(q) {
  const n = normArServer(q);
  const words = n.split(" ").filter(Boolean);
  if (!n) return true;
  const hasFiqh = /\b(حكم|حلال|حرام|يجوز|مكروه|واجب|سنه|بدعه|صلاه|صلي|وضوء|غسل|تيمم|صيام|رمضان|زكاه|حج|عمره|طلاق|عده|ميراث|ربا|قرض|كفاره|يمين|نذر|حيض|نفاس|جنابه|سجود|سهو|جمعه|وتر|قيام|تفسير|حديث|ايه|سوره|عقيده|شرك|رقيه|حسد|سحر|ذبح|اضحيه|عقيقه|توبه|نكاح|مهر|فتوي|دليل|قران|نبي|رسول|الله)\b/.test(n);
  if (hasFiqh) return false;
  if (words.length <= 8 && /(سلام|اهلا|اهلين|مرحبا|هلا|صباح|مساء|ازيك|عامل ايه|اخبارك|كيف حالك|كيفك|شلونك|واحشني|وحشتني|حبيبي|يا عم|يعم|يقدوه|قدوه|شكرا|تسلم|ماشي|تمام|نكته|هزر|اضحك|زهقان|مخنوق|ادعيلي|مين انت|اسمك ايه|تقدر تجاوب|بتفهم|بتعرف)/.test(n)) {
    return true;
  }
  return false;
}

// ==================== 1. البحث الحي في المصادر السنية الموثّقة ====================
async function tryLiveBinBazSearch(question, qToks) {
  try {
    const res = await fetchWithTimeout(
      "https://binbaz.org.sa/search?q=" + encodeURIComponent(question),
      { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.5" } },
      4200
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

    const fRes = await fetchWithTimeout(bestUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 4000);
    if (!fRes || !fRes.ok) return null;
    const fHtml = await fRes.text();
    const paras = [];
    const pRx = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm;
    while ((pm = pRx.exec(fHtml)) !== null && paras.length < 12) {
      const t = decodeHtml(pm[1]);
      if (t.length >= 30 && !/جميع الحقوق|ابن باز|تواصل معنا|الموقع الرسمي|شارك الفتوى|الاستماع|تحميل/.test(t)) {
        paras.push(t);
      }
    }
    const cleanText = paras.slice(0, 4).join("\n\n").slice(0, 1200);
    if (cleanText.length < 40) return null;
    return {
      source: "binbaz-live",
      siteName: "موقع الإمام ابن باز",
      title: bestTitle,
      directUrl: bestUrl,
      excerpt: cleanText,
      reply: [
        "[[الحكم]]",
        "**" + bestTitle + "**\n" + paras[0],
        "[[التفصيل]]",
        cleanText,
        "[[المصادر]]",
        "موقع الإمام ابن باز الرسمي (فتوى موثّقة)"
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
      4200
    );
    if (!res || !res.ok) return null;
    const html = await res.text();
    const rx = /<a[^>]+href="(https:\/\/islamqa\.info\/ar\/answers\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let bestUrl = "", bestTitle = "", bestHits = 0, m;
    while ((m = rx.exec(html)) !== null) {
      const ttl = decodeHtml(m[2]);
      if (ttl.length < 8) continue;
      const nTtl = normArServer(ttl);
      let hits = 0;
      for (const tk of qToks) { if (nTtl.includes(tk)) hits++; }
      if (hits > bestHits) { bestHits = hits; bestUrl = m[1]; bestTitle = ttl; }
    }
    if (!bestUrl || bestHits < (qToks.length >= 2 ? 2 : 1)) return null;
    const fRes = await fetchWithTimeout(bestUrl, { headers: { "User-Agent": UA, "Accept-Language": "ar" } }, 4000);
    if (!fRes || !fRes.ok) return null;
    const fHtml = await fRes.text();
    const metaDescM = fHtml.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i) || fHtml.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i);
    const descTxt = metaDescM ? decodeHtml(metaDescM[1]) : "";
    const pMatches = [];
    const pRx = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm;
    while ((pm = pRx.exec(fHtml)) !== null && pMatches.length < 14) {
      const t = decodeHtml(pm[1]);
      if (t.length >= 35 && !/حقوق النشر|جميع الحقوق|الإسلام سؤال وجواب|ملفات تعريف|تسجيل الدخول|اشترك/.test(t)) pMatches.push(t);
    }
    const bodyText = pMatches.slice(0, 4).join("\n\n").slice(0, 1200);
    if (!bodyText && descTxt.length < 40) return null;
    return {
      source: "islamqa-live",
      siteName: "الإسلام سؤال وجواب",
      title: bestTitle,
      directUrl: bestUrl,
      excerpt: bodyText || descTxt,
      reply: [
        "[[الحكم]]",
        "**" + bestTitle + "**\n" + (descTxt.length >= 35 ? descTxt : pMatches[0]),
        "[[التفصيل]]",
        (bodyText || descTxt),
        "[[المصادر]]",
        "الإسلام سؤال وجواب (فتوى موثّقة)"
      ].join("\n")
    };
  } catch {
    return null;
  }
}

async function tryLiveDuckDuckGoSunni(question, qToks) {
  try {
    const query = question + " (site:islamweb.net OR site:islamqa.info OR site:binbaz.org.sa OR site:dorar.net)";
    const res = await fetchWithTimeout(
      "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query),
      { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.5" } },
      4200
    );
    if (!res || !res.ok) return null;
    const html = await res.text();
    const blocks = html.split(/class="result__body"/i).slice(1, 7);
    const hitsArr = [];
    for (const b of blocks) {
      const aM = b.match(/class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      const sM = b.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>|class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
      if (!aM) continue;
      let href = aM[1] || "";
      const uddg = href.match(/uddg=([^&]+)/);
      if (uddg) { try { href = decodeURIComponent(uddg[1]); } catch {} }
      const ttl = decodeHtml(aM[2] || "");
      const snip = decodeHtml((sM && (sM[1] || sM[2])) || "");
      if (snip.length < 25) continue;
      const hay = normArServer(ttl + " " + snip);
      let overlap = 0;
      for (const tk of qToks) { if (hay.includes(tk)) overlap++; }
      if (overlap >= (qToks.length >= 2 ? 2 : 1)) {
        const siteLbl = href.includes("islamweb") ? "إسلام ويب"
          : (href.includes("islamqa") ? "الإسلام سؤال وجواب"
          : (href.includes("binbaz") ? "موقع الإمام ابن باز"
          : (href.includes("dorar") ? "الدرر السنية" : "مصدر شرعي موثّق")));
        hitsArr.push({ ttl, snip, href, siteLbl, overlap });
      }
    }
    if (!hitsArr.length) return null;
    hitsArr.sort((a, b) => b.overlap - a.overlap);
    const top = hitsArr[0];
    const extraExcerpt = hitsArr.slice(0, 3).map((x) => "• [" + x.siteLbl + "] " + x.ttl + ": " + x.snip).join("\n");
    return {
      source: "sunni-live-search",
      siteName: top.siteLbl,
      title: top.ttl,
      directUrl: top.href,
      excerpt: extraExcerpt,
      allLinks: hitsArr.slice(0, 3).map((x) => ({ title: x.siteLbl + " — " + x.ttl.slice(0, 52), url: x.href })),
      reply: [
        "[[الحكم]]",
        "**" + top.ttl + "**\n" + top.snip,
        "[[التفصيل]]",
        extraExcerpt,
        "[[المصادر]]",
        Array.from(new Set(hitsArr.slice(0, 3).map((x) => x.siteLbl))).join(" • ")
      ].join("\n")
    };
  } catch {
    return null;
  }
}

async function gatherLiveSunniEvidence(question) {
  const cleanQ = String(question || "").replace(/[؟?!.،,]+/g, " ").trim();
  const qToks = extractCoreTokensServer(cleanQ);
  if (!qToks.length) return { primary: null, evidenceText: "", links: [] };

  const [bb, iqa, ddg] = await Promise.all([
    tryLiveBinBazSearch(cleanQ, qToks),
    tryLiveIslamQaDirect(cleanQ, qToks),
    tryLiveDuckDuckGoSunni(cleanQ, qToks)
  ]);

  const found = [bb, iqa, ddg].filter(Boolean);
  if (!found.length) return { primary: null, evidenceText: "", links: [] };

  const links = [];
  const seenUrl = new Set();
  const addLink = (title, url) => {
    if (!url || !/^https?:\/\//i.test(url) || seenUrl.has(url)) return;
    seenUrl.add(url);
    links.push({ title: String(title || "مصدر شرعي موثّق").slice(0, 68), url });
  };

  const parts = [];
  for (const item of found) {
    parts.push("[" + item.siteName + " — " + item.title + "]:\n" + item.excerpt.slice(0, 680));
    addLink(item.siteName + " — " + item.title, item.directUrl);
    if (Array.isArray(item.allLinks)) {
      item.allLinks.forEach((lk) => addLink(lk.title, lk.url));
    }
  }

  return {
    primary: bb || iqa || ddg,
    evidenceText: parts.join("\n\n").slice(0, 2200),
    links: links.slice(0, 4)
  };
}

// ==================== 2. الاكتشاف التلقائي الحي للموديلات (يمنع أخطاء 404 للأبد!) ====================
function getGeminiKey() {
  return (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_AI_API_KEY || "").trim();
}

function scoreGeminiModel(id) {
  const s = id.toLowerCase();
  if (/embed|imagen|image|veo|tts|audio|live|aqa|robotics|computer-use|deep-research|learnlm|nano|bison/.test(s)) return -100;
  let sc = 10;
  if (s.includes("gemini-3.7")) sc += 98;
  else if (s.includes("gemini-3.6")) sc += 96;
  else if (s.includes("gemini-3.5")) sc += 95;
  else if (s.includes("gemini-3")) sc += 90;
  else if (s.includes("gemini-2.5")) sc += 80;
  else if (s.includes("gemini-flash-latest")) sc += 78;
  else if (s.includes("gemini-2.0")) sc += 65;
  else if (s.includes("gemini-pro-latest")) sc += 60;
  else if (s.includes("gemma-3")) sc += 40;
  else if (s.includes("gemini")) sc += 50;

  if (s.includes("flash") && !s.includes("lite")) sc += 25;
  else if (s.includes("flash-lite")) sc += 18;
  else if (s.includes("pro")) sc += 12;

  if (s.includes("latest")) sc += 8;
  if (s.includes("preview") || s.includes("exp")) sc -= 4;
  if (/\d{3,4}$/.test(s) || /-\d{2}-\d{2}/.test(s)) sc -= 3;
  return sc;
}

async function discoverGeminiModels(key, diag) {
  const kh = key.slice(0, 8) + key.slice(-4);
  if (cachedGeminiModels.list.length && cachedGeminiModels.keyHash === kh && (Date.now() - cachedGeminiModels.ts) < 1800000) {
    return cachedGeminiModels.list;
  }
  const fallback = [
    "gemini-flash-latest",
    "gemini-3-flash-preview",
    "gemini-3-flash",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-pro-latest"
  ];
  try {
    const res = await fetchWithTimeout(
      "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=" + encodeURIComponent(key),
      { method: "GET" },
      6500
    );
    if (!res) {
      diag.push("gemini-list:timeout");
      return fallback;
    }
    if (!res.ok) {
      const em = await readShortErr(res);
      diag.push("gemini-list:" + res.status + (em ? ":" + em : ""));
      return fallback;
    }
    const j = await res.json().catch(() => null);
    const rawList = Array.isArray(j?.models) ? j.models : [];
    const usable = rawList
      .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m) => String(m.name || "").replace(/^models\//, "").trim())
      .filter((id) => id && scoreGeminiModel(id) > 0);

    usable.sort((a, b) => scoreGeminiModel(b) - scoreGeminiModel(a));
    const unique = Array.from(new Set(usable)).slice(0, 6);
    if (unique.length) {
      cachedGeminiModels = { ts: Date.now(), keyHash: kh, list: unique };
      return unique;
    }
    diag.push("gemini-list:0-models");
    return fallback;
  } catch {
    diag.push("gemini-list:err");
    return fallback;
  }
}

function scoreGroqModel(id) {
  const s = id.toLowerCase();
  if (/whisper|tts|playai|orpheus|guard|safeguard|embed|rerank|tool-use|allam/.test(s)) return -100;
  let sc = 10;
  if (s.includes("llama-3.3-70b")) sc += 90;
  else if (s.includes("llama-4") && s.includes("maverick")) sc += 88;
  else if (s.includes("llama-4") && s.includes("scout")) sc += 84;
  else if (s.includes("qwen")) sc += 82;
  else if (s.includes("gpt-oss-120b")) sc += 85;
  else if (s.includes("gpt-oss")) sc += 80;
  else if (s.includes("kimi")) sc += 78;
  else if (s.includes("deepseek")) sc += 75;
  else if (s.includes("llama-3.1-8b")) sc += 70;
  else if (s.includes("llama")) sc += 60;
  if (s.includes("compound")) sc -= 15;
  return sc;
}

async function discoverGroqModels(key, diag) {
  const kh = key.slice(0, 8) + key.slice(-4);
  if (cachedGroqModels.list.length && cachedGroqModels.keyHash === kh && (Date.now() - cachedGroqModels.ts) < 1800000) {
    return cachedGroqModels.list;
  }
  const fallback = ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "qwen/qwen3-32b", "llama-3.1-8b-instant"];
  try {
    const res = await fetchWithTimeout(
      "https://api.groq.com/openai/v1/models",
      { headers: { "Authorization": "Bearer " + key } },
      5500
    );
    if (!res) { diag.push("groq-list:timeout"); return fallback; }
    if (!res.ok) {
      const em = await readShortErr(res);
      diag.push("groq-list:" + res.status + (em ? ":" + em : ""));
      return fallback;
    }
    const j = await res.json().catch(() => null);
    const rawList = Array.isArray(j?.data) ? j.data : [];
    const usable = rawList
      .map((m) => String(m?.id || "").trim())
      .filter((id) => id && scoreGroqModel(id) > 0);
    usable.sort((a, b) => scoreGroqModel(b) - scoreGroqModel(a));
    const unique = Array.from(new Set(usable)).slice(0, 4);
    if (unique.length) {
      cachedGroqModels = { ts: Date.now(), keyHash: kh, list: unique };
      return unique;
    }
    diag.push("groq-list:0-models");
    return fallback;
  } catch {
    diag.push("groq-list:err");
    return fallback;
  }
}

// ==================== 3. محرك Google AI Studio (Gemini + Search Grounding) ====================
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

function extractGeminiGroundingLinks(candidate) {
  const out = [];
  const seen = new Set();
  const chunks = candidate?.groundingMetadata?.groundingChunks || [];
  for (const ch of chunks) {
    const uri = ch?.web?.uri || "";
    const title = ch?.web?.title || "";
    if (!uri || !/^https?:\/\//i.test(uri) || seen.has(uri)) continue;
    seen.add(uri);
    const isTrusted = TRUSTED_SUNNI_DOMAINS.some((d) => uri.includes(d) || title.toLowerCase().includes(d));
    out.push({ title: title || "مرجع موثّق", url: uri, trusted: isTrusted });
  }
  out.sort((a, b) => Number(b.trusted) - Number(a.trusted));
  return out.slice(0, 4).map(({ title, url }) => ({ title: String(title).slice(0, 68), url }));
}

async function tryGemini(messages, wantDeepExpand, enableSearchGrounding, diag) {
  const key = getGeminiKey();
  if (!key) return null;

  const models = await discoverGeminiModels(key, diag);
  const safetySettings = [
    { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
    { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
  ];

  for (const model of models.slice(0, 4)) {
    const isGemma = model.toLowerCase().startsWith("gemma");
    const rawTurns = messages.filter((m) => m.role !== "system");
    const contents = rawTurns.map((m, idx) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: (isGemma && idx === 0) ? (SMART_SYSTEM_PROMPT + "\n\n---\n" + String(m.content || "")) : String(m.content || "") }]
    }));

    const attempts = (enableSearchGrounding && !isGemma) ? [true, false] : [false];
    for (const useSearch of attempts) {
      const payload = {
        contents,
        safetySettings,
        generationConfig: {
          temperature: wantDeepExpand ? 0.25 : 0.34,
          maxOutputTokens: wantDeepExpand ? 2048 : 1500
        }
      };
      if (!isGemma) {
        payload.system_instruction = { parts: [{ text: SMART_SYSTEM_PROMPT }] };
      }
      if (useSearch) {
        payload.tools = [{ google_search: {} }];
      }

      const res = await fetchWithTimeout(
        "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        },
        useSearch ? 13500 : 10500
      );
      if (!res) { diag.push(model + (useSearch ? "+web" : "") + ":timeout"); continue; }
      if (!res.ok) {
        const em = await readShortErr(res);
        diag.push(model + (useSearch ? "+web" : "") + ":" + res.status + (em ? ":" + em : ""));
        continue;
      }
      const j = await res.json().catch(() => null);
      const cand = j?.candidates?.[0];
      const parts = cand?.content?.parts || [];
      const txt = cleanModelOutput(parts.map((p) => p?.text || "").join("\n"));
      if (isCleanArabicAiText(txt)) {
        const gLinks = useSearch ? extractGeminiGroundingLinks(cand) : [];
        return {
          reply: txt,
          source: gLinks.length ? "gemini-grounded" : "gemini",
          modelUsed: model,
          links: gLinks
        };
      }
      diag.push(model + ":empty");
    }
  }
  return null;
}

// ==================== 4. المزودات الاحتياطية (Groq ذاتي الاكتشاف + OpenRouter + غيرها) ====================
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
        temperature: wantDeepExpand ? 0.28 : 0.36,
        max_tokens: wantDeepExpand ? 1650 : 1250
      })
    }, i === 0 ? 9500 : 7500);
    if (!res) { diag.push(model + ":timeout"); continue; }
    if (!res.ok) {
      const em = await readShortErr(res);
      diag.push(model + ":" + res.status + (em ? ":" + em : ""));
      continue;
    }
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
  const models = await discoverGroqModels(key, diag);
  return tryOpenAiCompat(
    "https://api.groq.com/openai/v1/chat/completions",
    key,
    models,
    messages,
    wantDeepExpand,
    {},
    diag
  );
}

async function tryOpenRouter(messages, wantDeepExpand, diag) {
  const key = (process.env.OPENROUTER_API_KEY || "").trim();
  if (!key) return null;
  return tryOpenAiCompat(
    "https://openrouter.ai/api/v1/chat/completions",
    key,
    ["meta-llama/llama-3.3-70b-instruct:free", "google/gemma-3-27b-it:free", "mistralai/mistral-small-3.1-24b-instruct:free"],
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
    const r = await tryOpenAiCompat("https://api.cerebras.ai/v1/chat/completions", process.env.CEREBRAS_API_KEY.trim(), ["llama-3.3-70b"], messages, wantDeepExpand, {}, diag);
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

// ==================== 4B. محرك البحث والقراءة الحي المباشر لفتاوى إسلام ويب والمواقع السنية (v189) ====================
const ALLOWED_READ_HOSTS = ["islamweb.net", "islamqa.info", "binbaz.org.sa", "dorar.net", "islamhouse.com"];

function detectSiteInfo(url) {
  const u = String(url || "").toLowerCase();
  if (u.includes("islamweb.net")) return { siteKey: "islamweb", siteName: "إسلام ويب" };
  if (u.includes("islamqa.info")) return { siteKey: "islamqa", siteName: "الإسلام سؤال وجواب" };
  if (u.includes("binbaz.org.sa")) return { siteKey: "binbaz", siteName: "فتاوى ابن باز" };
  if (u.includes("dorar.net")) return { siteKey: "dorar", siteName: "الدرر السنية" };
  if (u.includes("islamhouse.com")) return { siteKey: "islamhouse", siteName: "دار الإسلام" };
  return { siteKey: "other", siteName: "مصدر شرعي موثّق" };
}

function extractFatwaNumberFromUrl(url) {
  const m = String(url || "").match(/(?:fatwa|answers|fatwas)\/(\d{2,8})/i);
  return m ? m[1] : "";
}

async function searchBinBazList(question) {
  try {
    const res = await fetchWithTimeout(
      "https://binbaz.org.sa/search?q=" + encodeURIComponent(question),
      { headers: { "User-Agent": UA, "Accept-Language": "ar" } },
      5200
    );
    if (!res || !res.ok) return [];
    const html = await res.text();
    const rx = /<a[^>]+href="(https?:\/\/binbaz\.org\.sa\/fatwas\/\d+[^"]*|\/fatwas\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    const out = [];
    const seen = new Set();
    let m;
    while ((m = rx.exec(html)) !== null && out.length < 8) {
      let u = m[1];
      if (u.startsWith("/")) u = "https://binbaz.org.sa" + u;
      u = u.split("#")[0];
      const title = decodeHtml(m[2] || "").trim();
      if (!title || title.length < 8 || seen.has(u)) continue;
      seen.add(u);
      out.push({
        title,
        snippet: "فتوى موثّقة من الموقع الرسمي لسماحة الإمام عبد العزيز بن باز رحمه الله.",
        url: u,
        siteKey: "binbaz",
        siteName: "فتاوى ابن باز",
        fatwaNum: extractFatwaNumberFromUrl(u)
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function searchIslamQaList(question) {
  try {
    const res = await fetchWithTimeout(
      "https://islamqa.info/ar/search?q=" + encodeURIComponent(question),
      { headers: { "User-Agent": UA, "Accept-Language": "ar" } },
      5200
    );
    if (!res || !res.ok) return [];
    const html = await res.text();
    const rx = /<a[^>]+href="(https:\/\/islamqa\.info\/ar\/answers\/\d+[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    const out = [];
    const seen = new Set();
    let m;
    while ((m = rx.exec(html)) !== null && out.length < 8) {
      const u = m[1].split("#")[0];
      const title = decodeHtml(m[2] || "").trim();
      if (!title || title.length < 8 || seen.has(u)) continue;
      seen.add(u);
      out.push({
        title,
        snippet: "فتوى شرعية مفصّلة بالأدلة من موقع الإسلام سؤال وجواب.",
        url: u,
        siteKey: "islamqa",
        siteName: "الإسلام سؤال وجواب",
        fatwaNum: extractFatwaNumberFromUrl(u)
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function searchDuckDuckGoSite(question, siteExpr, maxItems = 8) {
  try {
    const qFull = question + " " + siteExpr;
    const res = await fetchWithTimeout(
      "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(qFull),
      { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.5" } },
      5500
    );
    if (!res || !res.ok) return [];
    const html = await res.text();
    const blocks = html.split(/class="result__body"/i).slice(1, maxItems + 6);
    const out = [];
    const seen = new Set();
    for (const b of blocks) {
      const aM = b.match(/class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      const sM = b.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>|class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
      if (!aM) continue;
      let href = aM[1] || "";
      const uddg = href.match(/uddg=([^&]+)/);
      if (uddg) { try { href = decodeURIComponent(uddg[1]); } catch {} }
      if (!/^https?:\/\//i.test(href)) continue;
      const lower = href.toLowerCase();
      if (!ALLOWED_READ_HOSTS.some((h) => lower.includes(h))) continue;
      if (seen.has(href)) continue;
      seen.add(href);
      const ttl = decodeHtml(aM[2] || "").replace(/\s*[-|–]\s*(إسلام ويب|الإسلام سؤال وجواب|اسلام ويب).*$/i, "").trim();
      const snip = decodeHtml((sM && (sM[1] || sM[2])) || "").trim();
      if (!ttl || ttl.length < 6) continue;
      const info = detectSiteInfo(href);
      out.push({
        title: ttl,
        snippet: snip || "فتوى موثّقة من " + info.siteName,
        url: href,
        siteKey: info.siteKey,
        siteName: info.siteName,
        fatwaNum: extractFatwaNumberFromUrl(href)
      });
      if (out.length >= maxItems) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function searchBingSite(question, siteExpr, maxItems = 8) {
  try {
    const qFull = question + " " + siteExpr;
    const res = await fetchWithTimeout(
      "https://www.bing.com/search?q=" + encodeURIComponent(qFull) + "&setlang=ar&cc=SA",
      { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.6" } },
      5200
    );
    if (!res || !res.ok) return [];
    const html = await res.text();
    const blocks = html.split(/<li[^>]+class="b_algo"[^>]*>/i).slice(1, maxItems + 5);
    const out = [];
    const seen = new Set();
    for (const b of blocks) {
      const aM = b.match(/<h2[^>]*>[\s\S]*?<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!aM) continue;
      const href = aM[1];
      const lower = href.toLowerCase();
      if (!ALLOWED_READ_HOSTS.some((h) => lower.includes(h))) continue;
      if (seen.has(href)) continue;
      seen.add(href);
      const pM = b.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
      const ttl = decodeHtml(aM[2] || "").replace(/\s*[-|–]\s*(إسلام ويب|الإسلام سؤال وجواب|اسلام ويب).*$/i, "").trim();
      const snip = decodeHtml(pM ? pM[1] : "").trim();
      if (!ttl || ttl.length < 6) continue;
      const info = detectSiteInfo(href);
      out.push({
        title: ttl,
        snippet: snip || "فتوى موثّقة من " + info.siteName,
        url: href,
        siteKey: info.siteKey,
        siteName: info.siteName,
        fatwaNum: extractFatwaNumberFromUrl(href)
      });
      if (out.length >= maxItems) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function searchLiveFatwaDirectory(question, siteFilter = "all") {
  const cleanQ = String(question || "").replace(/[؟?!.،,]+/g, " ").trim();
  if (!cleanQ) return [];

  const tasks = [];
  if (siteFilter === "all" || siteFilter === "islamweb") {
    tasks.push(searchDuckDuckGoSite(cleanQ, "site:islamweb.net/ar/fatwa", 9));
    tasks.push(searchBingSite(cleanQ, "site:islamweb.net/ar/fatwa", 7));
  }
  if (siteFilter === "all" || siteFilter === "islamqa") {
    tasks.push(searchIslamQaList(cleanQ));
    if (siteFilter === "islamqa") tasks.push(searchDuckDuckGoSite(cleanQ, "site:islamqa.info/ar/answers", 8));
  }
  if (siteFilter === "all" || siteFilter === "binbaz") {
    tasks.push(searchBinBazList(cleanQ));
    if (siteFilter === "binbaz") tasks.push(searchDuckDuckGoSite(cleanQ, "site:binbaz.org.sa/fatwas", 8));
  }
  if (siteFilter === "all" || siteFilter === "dorar") {
    tasks.push(searchDuckDuckGoSite(cleanQ, "site:dorar.net", 6));
  }
  if (siteFilter === "all") {
    tasks.push(searchDuckDuckGoSite(cleanQ, "(site:islamweb.net OR site:islamqa.info OR site:binbaz.org.sa)", 6));
  }

  const buckets = await Promise.all(tasks);
  const qToks = extractCoreTokensServer(cleanQ);
  const seen = new Set();
  const merged = [];

  for (const arr of buckets) {
    for (const item of (arr || [])) {
      const key = String(item.url || "").replace(/\/+$/, "").toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const hay = normArServer(item.title + " " + item.snippet);
      let score = item.siteKey === "islamweb" ? 5 : (item.siteKey === "islamqa" ? 3 : 2);
      for (const tk of qToks) {
        if (hay.includes(tk)) score += 10;
      }
      if (item.fatwaNum) score += 2;
      merged.push({ ...item, _score: score });
    }
  }

  merged.sort((a, b) => b._score - a._score);
  return merged.slice(0, 18).map(({ _score, ...rest }) => rest);
}

async function readLiveFatwaPage(rawUrl) {
  const url = String(rawUrl || "").trim();
  if (!/^https?:\/\//i.test(url)) return { ok: false, error: "رابط غير صالح" };
  let parsed;
  try { parsed = new URL(url); } catch { return { ok: false, error: "رابط غير صالح" }; }
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_READ_HOSTS.some((h) => host === h || host.endsWith("." + h))) {
    return { ok: false, error: "الموقع خارج المصادر الشرعية المعتمدة" };
  }

  const info = detectSiteInfo(url);
  try {
    const res = await fetchWithTimeout(
      url,
      { headers: { "User-Agent": UA, "Accept-Language": "ar,en;q=0.5" } },
      8500
    );
    if (!res || !res.ok) return { ok: false, blocked: true, url, siteName: info.siteName };
    const html = await res.text();
    if (!html || html.length < 400) return { ok: false, blocked: true, url, siteName: info.siteName };

    const titleM = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const pageTitle = decodeHtml(titleM ? titleM[1] : "").replace(/\s*[-|–]\s*(إسلام ويب|الإسلام سؤال وجواب|اسلام ويب).*$/i, "").trim();

    let cleanHtml = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
      .replace(/<aside[\s\S]*?<\/aside>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ");

    const mainM = cleanHtml.match(/<article[^>]*>([\s\S]*?)<\/article>/i)
      || cleanHtml.match(/<main[^>]*>([\s\S]*?)<\/main>/i)
      || cleanHtml.match(/class="[^"]*(?:fatwa|answer|content-body|post-content|mainitem)[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    const scope = mainM ? mainM[1] : cleanHtml;

    const pRx = /<(?:p|div|li|h2|h3)[^>]*>([\s\S]*?)<\/(?:p|div|li|h2|h3)>/gi;
    const paras = [];
    const seenP = new Set();
    let pm;
    while ((pm = pRx.exec(scope)) !== null) {
      const inner = pm[1];
      if (/<(?:div|table|form|ul|ol)\b/i.test(inner)) continue;
      const txt = decodeHtml(inner).trim();
      if (txt.length < 24 || txt.length > 2600) continue;
      if (/^(?:طباعة|مشاركة|أضف تعليق|فتاوى ذات صلة|جميع الحقوق|شارك هذه الفتوى|تسجيل الدخول)/i.test(txt)) continue;
      const key = txt.slice(0, 60);
      if (seenP.has(key)) continue;
      seenP.add(key);
      paras.push(txt);
      if (paras.join("\n\n").length > 5500) break;
    }

    const fullText = paras.join("\n\n").trim();
    if (fullText.length < 90) {
      return { ok: false, blocked: true, url, siteName: info.siteName, title: pageTitle };
    }

    return {
      ok: true,
      url,
      siteName: info.siteName,
      siteKey: info.siteKey,
      fatwaNum: extractFatwaNumberFromUrl(url),
      title: pageTitle || "فتوى من " + info.siteName,
      content: fullText
    };
  } catch {
    return { ok: false, blocked: true, url, siteName: info.siteName };
  }
}

// ==================== 5. نقطة النهاية الرئيسية /api/faqih-ai ====================
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(200).end();

  const geminiKey = getGeminiKey();
  const groqKey = (process.env.GROQ_API_KEY || "").trim();
  const keysStatus = {
    gemini: Boolean(geminiKey),
    groq: Boolean(groqKey),
    openrouter: Boolean((process.env.OPENROUTER_API_KEY || "").trim()),
    mistral: Boolean((process.env.MISTRAL_API_KEY || "").trim()),
    cerebras: Boolean((process.env.CEREBRAS_API_KEY || "").trim()),
    sambanova: Boolean((process.env.SAMBANOVA_API_KEY || "").trim()),
    deepseek: Boolean((process.env.DEEPSEEK_API_KEY || "").trim())
  };
  const hasConfiguredKey = Object.values(keysStatus).some(Boolean);

  const action = String(req.query?.action || "").trim().toLowerCase();

  if (action === "search") {
    const q = String(req.query?.q || "").trim();
    const site = String(req.query?.site || "all").trim().toLowerCase();
    if (!q) return res.status(400).json({ ok: false, items: [], error: "empty" });
    const items = await searchLiveFatwaDirectory(q, site);
    if (items.length > 0) {
      res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=86400");
    }
    return res.status(200).json({ ok: true, q, site, items });
  }

  if (action === "read") {
    const targetUrl = String(req.query?.url || "").trim();
    const out = await readLiveFatwaPage(targetUrl);
    if (out.ok) {
      res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    }
    return res.status(200).json(out);
  }

  if (String(req.query?.health || "") === "1") {
    const hDiag = [];
    const [gModels, qModels] = await Promise.all([
      geminiKey ? discoverGeminiModels(geminiKey, hDiag) : Promise.resolve([]),
      groqKey ? discoverGroqModels(groqKey, hDiag) : Promise.resolve([])
    ]);
    return res.status(200).json({
      ok: true,
      version: "v172",
      primaryEngine: keysStatus.gemini ? "google-gemini-auto-grounded" : (keysStatus.groq ? "groq-auto" : "live-sunni-only"),
      aiReady: hasConfiguredKey,
      keys: keysStatus,
      discoveredGemini: gModels,
      discoveredGroq: qModels,
      diag: hDiag,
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

    const ragContext = String(body.ragContext || "").trim().slice(0, 1400);
    const wantDeepExpand = Boolean(body.wantDeepExpand || String(req.query?.expand || "") === "1");
    const history = wantDeepExpand ? [] : (Array.isArray(body.history) ? body.history.slice(-6) : []);
    const casual = !wantDeepExpand && isLikelyCasualChat(question);

    let liveEvidence = { primary: null, evidenceText: "", links: [] };
    if (!casual) {
      liveEvidence = await gatherLiveSunniEvidence(question);
    }

    let userMsg = question;
    if (!casual) {
      const blocks = [];
      if (wantDeepExpand) {
        blocks.push(
          "قدّم تفصيلاً فقهياً موسّعاً وشاملاً مستنداً للمصادر السنية الموثوقة للإجابة على السؤال: «" + question + "»\n" +
          "اذكر بوضوح وترتيب:\n1) الحكم الشرعي الدقيق في جميع الحالات.\n2) الأدلة الصحيحة من القرآن ﴿ ﴾ والسنة الصحيحة فقط.\n3) أقوال أهل العلم (ابن باز، ابن عثيمين، اللجنة الدائمة، إسلام ويب، الإسلام سؤال وجواب).\n4) نصيحة عملية واضحة.\nالتزم بهيكل [[الحكم]] و[[الدليل]] و[[التفصيل]] و[[المصادر]]."
        );
      } else {
        blocks.push(
          "السؤال الشرعي: «" + question + "»\n" +
          "مهم جداً: استند في إجابتك إلى المصادر السنية الموثّقة فقط (إسلام ويب، الإسلام سؤال وجواب، فتاوى ابن باز وابن عثيمين، الدرر السنية، اللجنة الدائمة) ولا تُفتِ من عندك."
        );
      }
      if (liveEvidence.evidenceText) {
        blocks.push("[نصوص حية مجلوبة الآن من المصادر السنية الموثّقة — اعتمد عليها إذا طابقت السؤال بدقة]:\n" + liveEvidence.evidenceText);
      }
      if (ragContext) {
        blocks.push("[مرجع من موسوعة الفتاوى المحلية — استأنس به فقط إن طابق نفس السؤال وإلا فتجاهله]:\n" + ragContext);
      }
      userMsg = blocks.join("\n\n");
    }

    const messages = sanitizeMessages(history, userMsg);
    const diag = [];
    let reply = null;
    let source = "";
    let modelUsed = "";
    let sourceLinks = liveEvidence.links.slice();

    if (keysStatus.gemini) {
      const gRes = await tryGemini(messages, wantDeepExpand, !casual, diag);
      if (gRes && gRes.reply) {
        reply = gRes.reply;
        source = gRes.source;
        modelUsed = gRes.modelUsed || "";
        if (Array.isArray(gRes.links) && gRes.links.length) {
          const seen = new Set(sourceLinks.map((x) => x.url));
          gRes.links.forEach((lk) => {
            if (!seen.has(lk.url)) { seen.add(lk.url); sourceLinks.push(lk); }
          });
        }
      }
    }

    if (!reply && keysStatus.groq) {
      reply = await tryGroq(messages, wantDeepExpand, diag);
      if (reply) source = "groq";
    }
    if (!reply && keysStatus.openrouter) {
      reply = await tryOpenRouter(messages, wantDeepExpand, diag);
      if (reply) source = "openrouter";
    }
    if (!reply) {
      const other = await tryOtherProviders(messages, wantDeepExpand, diag);
      if (other) { reply = other.reply; source = other.source; }
    }

    if (!reply && liveEvidence.primary && liveEvidence.primary.reply) {
      reply = liveEvidence.primary.reply;
      source = liveEvidence.primary.source;
    }

    if (reply) {
      sourceLinks = sourceLinks.slice(0, 4);
      const directUrl = sourceLinks[0]?.url || liveEvidence.primary?.directUrl || "";
      return res.status(200).json({
        ok: true,
        reply,
        source,
        modelUsed,
        directUrl,
        sourceLinks,
        aiReady: hasConfiguredKey,
        diag: diag.slice(0, 5)
      });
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
