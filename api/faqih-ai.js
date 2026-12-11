// api/faqih-ai.js — v133: الخادم الذكي لميزة «اسأل فقيهاً» (يعمل للجميع + تفاعل وهزار + بحث شرعي حي)
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

const SMART_SYSTEM_PROMPT = [
  "أنت «الفقيه الذكي» ورفيق العلم الطيب داخل تطبيق «منصة تلاوات» على منهج أهل السنة والجماعة.",
  "تتميّز بشخصية ذكية، ودودة، قريبة من القلب، تفهم العامية المصرية والخليجية والفصحى بدقة عالية:",
  "1) إذا كان كلام المستخدم دردشة عادية أو تحية أو مزاحاً أو هزاراً أو فضفضة أو سؤالاً عاماً غير فقهي: تفاعل معه بروح حلوة وخفة ظل مهذبة وتعاطف صادق كصديق مسلم ذكي وبنفس لهجته القريبة، ولا تستخدم أبداً علامات [[الحكم]] أو [[الدليل]].",
  "2) إذا كان كلام المستخدم سؤالاً شرعياً أو فقهياً أو عقدياً أو قرآنياً أو حديثياً: أجب بإتقان وعمق وإنصاف على منهج أهل السنة (إسلام ويب، الإسلام سؤال وجواب، ابن باز، ابن عثيمين، اللجنة الدائمة) بهذا الهيكل:",
  "[[الحكم]]",
  "خلاصة الحكم الشرعي بوضوح وإنصاف.",
  "[[الدليل]]",
  "الآيات القرآنية بين ﴿ ﴾ مع السورة والآية، والأحاديث الصحيحة الموثّقة.",
  "[[التفصيل]]",
  "تفصيل عملي وافٍ يشمل الحالات والشروط وأقوال أهل العلم مع نصيحة لطيفة للسائل.",
  "[[المصادر]]",
  "إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين • الدرر السنية."
].join("\n");

function isCleanAiText(txt) {
  const s = String(txt || "").trim();
  if (s.length < 12) return false;
  if (/^<!DOCTYPE|^<html|^Error\b|^\{[\s\S]*"error"/i.test(s)) return false;
  if (/deprecated|legacy text api|pollinations\.ai\/pricing|rate limit exceeded|service unavailable|bad gateway|cloudflare|just a moment|enter\.pollinations/i.test(s)) return false;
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
  const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
    body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages, temperature: 0.45, max_tokens: 1600 })
  }, 15000);
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const txt = String(j?.choices?.[0]?.message?.content || "").trim();
  return isCleanAiText(txt) ? txt : null;
}

async function tryGemini(messages) {
  const key = process.env.GEMINI_API_KEY || "";
  if (!key) return null;
  const contents = messages.filter((m) => m.role !== "system").map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "") }]
  }));
  const res = await fetchWithTimeout(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SMART_SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.5, maxOutputTokens: 1600 }
      })
    }, 15000
  );
  if (!res || !res.ok) return null;
  const j = await res.json().catch(() => null);
  const txt = String(j?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
  return isCleanAiText(txt) ? txt : null;
}

async function tryPollinations(messages, question) {
  const endpoints = [
    { url: "https://gen.pollinations.ai/v1/chat/completions", model: "openai" },
    { url: "https://text.pollinations.ai/openai", model: "openai" },
    { url: "https://text.pollinations.ai/openai", model: "mistral" },
    { url: "https://text.pollinations.ai/openai", model: "openai-fast" }
  ];
  for (const ep of endpoints) {
    const res = await fetchWithTimeout(ep.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": UA },
      body: JSON.stringify({ model: ep.model, messages, temperature: 0.45, max_tokens: 1500 })
    }, 10500);
    if (res && res.ok) {
      const j = await res.json().catch(() => null);
      const txt = String(j?.choices?.[0]?.message?.content || "").trim();
      if (isCleanAiText(txt)) return txt;
    }
  }
  const compact = "أجب بالعربية بذكاء ولطف (إن كان سؤالاً شرعياً ففصّل بالحكم والدليل على منهج أهل السنة، وإن كان هزاراً أو تحية فتفاعل بخفة ظل مهذبة): " + question;
  const rGet = await fetchWithTimeout(
    "https://text.pollinations.ai/" + encodeURIComponent(compact.slice(0, 1200)) + "?model=openai&seed=" + (Math.floor(Math.random() * 900) + 10),
    { headers: { "User-Agent": UA } }, 9500
  );
  if (rGet && rGet.ok) {
    const txt = String(await rGet.text().catch(() => "")).trim();
    if (isCleanAiText(txt)) return txt;
  }
  return null;
}

function stripTags(h) {
  return String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

async function tryLiveIslamicSearch(question) {
  const cleanQ = String(question || "").replace(/[؟?!.،,]+/g, " ").trim();
  if (cleanQ.length < 3) return null;
  try {
    const dRes = await fetchWithTimeout("https://dorar.net/dorar_api.json?skey=" + encodeURIComponent(cleanQ), { headers: { "User-Agent": UA } }, 6500);
    if (dRes && dRes.ok) {
      const dj = await dRes.json().catch(() => null);
      const rawHtml = dj?.ahadith?.result || "";
      if (rawHtml.length > 60) {
        const blocks = rawHtml.split(/<div class="hadith-info"/i).map(stripTags).filter((t) => t.length > 35).slice(0, 2);
        if (blocks.length) {
          return [
            "[[الحكم]]",
            "هذه أبرز النصوص والأدلة النبوية الموثّقة المرتبطة بسؤالك («" + cleanQ + "») من موسوعة الدرر السنية:",
            "[[الدليل]]",
            blocks.map((b, idx) => (idx + 1) + ") " + b.slice(0, 420)).join("\n\n"),
            "[[التفصيل]]",
            "يمكنك مراجعة التفصيل الفقهي الكامل لهذه المسألة عند أهل العلم من الروابط الموثّقة بالأسفل، أو إعادة صياغة سؤالك لمزيد من التوضيح.",
            "[[المصادر]]",
            "موسوعة الدرر السنية • إسلام ويب • الإسلام سؤال وجواب"
          ].join("\n");
        }
      }
    }
  } catch {}
  try {
    const wRes = await fetchWithTimeout("https://ar.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(cleanQ) + "&srlimit=2&utf8=&format=json", { headers: { "User-Agent": UA } }, 5500);
    if (wRes && wRes.ok) {
      const wj = await wRes.json().catch(() => null);
      const hit = wj?.query?.search?.[0];
      if (hit && hit.title) {
        const sRes = await fetchWithTimeout("https://ar.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(hit.title), { headers: { "User-Agent": UA } }, 5500);
        if (sRes && sRes.ok) {
          const sj = await sRes.json().catch(() => null);
          const ext = String(sj?.extract || "").trim();
          if (ext.length > 45) return "**" + hit.title + "**\n\n" + ext.slice(0, 750) + "\n\nلو تقصد حكماً شرعياً محدداً في هذا الموضوع اسألني مباشرةً وسأفصّله لك.";
        }
      }
    }
  } catch {}
  return null;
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
      ? ("قدّم تفصيلاً فقهياً موسّعاً وشاملاً لهذه المسألة بجميع الحالات والأدلة وأقوال العلماء:\nالسؤال: " + question + (ragContext ? ("\n\nمرجع للاستئناس:\n" + ragContext) : ""))
      : (question + (ragContext ? ("\n\n[معلومة مرجعية إن كانت مرتبطة؛ وإن كان كلام المستخدم هزاراً أو دردشة فتفاعل معه بذكاء]:\n" + ragContext) : ""));
    messages.push({ role: "user", content: userMsg });

    let reply = await tryGroq(messages);
    if (!reply) reply = await tryGemini(messages);
    if (!reply) reply = await tryPollinations(messages, question);
    if (!reply) reply = await tryLiveIslamicSearch(question);

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json(reply ? { ok: true, reply } : { ok: false, error: "busy" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "err" });
  }
};
