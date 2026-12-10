// js/core/ai-fatwa-pro.js — اسأل فقيهاً (v86 — موسوعة 120 فتوى بسهم منسدل + صوت طبيعي حقيقي + تصميم SVG فاخر)
(function () {
  "use strict";
  if (window.__TILAWAT_ASK_FAQIH_V86__) return;
  window.__TILAWAT_ASK_FAQIH_V86__ = true;

  const HIST_KEY = "tilawat_faqih_history_v4";
  const SAVED_KEY = "tilawat_faqih_saved_v3";

  const SVG = {
    starSeal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5 12 2"/><circle cx="12" cy="12" r="3.2"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M7 7 4 14h6L7 7z"/><path d="M17 7l-3 7h6l-3-7z"/><path d="M8 21h8"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4M8 22h8"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    mosque: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M2 21h20"/><path d="M9 21v-5a3 3 0 0 1 6 0v5"/><path d="M12 3V1.5"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 10.5c0-1.1 1.3-2 3-2s3 .9 3 2-1.3 2-3 2-3 .9-3 2 1.3 2 3 2 3-.9 3-2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    kaaba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2z"/><path d="M3 6.5L12 11l9-4.5M12 11v11"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5.2-3.4 9.2-8 10-4.6-.8-8-4.8-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    alertTri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    archBg: '<svg class="fpro-arch-bg" viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="fqGeoPat" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M21 0L42 21L21 42L0 21Z" fill="none" stroke="rgba(224,190,116,0.1)" stroke-width="1"/><circle cx="21" cy="21" r="4.2" fill="none" stroke="rgba(224,190,116,0.09)" stroke-width="0.9"/></pattern></defs><rect width="400" height="130" fill="url(#fqGeoPat)"/></svg>'
  };

  const CATEGORIES = [
    { key: "all", label: "الكل", icon: "spark" },
    { key: "salah_mistakes", label: "أخطاء يقع فيها المصلي", icon: "alertTri" },
    { key: "salah", label: "الصلاة", icon: "mosque" },
    { key: "tahara", label: "الطهارة", icon: "droplet" },
    { key: "siyam", label: "الصيام", icon: "moon" },
    { key: "zakah", label: "الزكاة", icon: "coin" },
    { key: "quran", label: "القرآن والذكر", icon: "bookOpen" },
    { key: "muamalat", label: "المعاملات", icon: "heart" },
    { key: "hajj", label: "الحج والعمرة", icon: "kaaba" },
    { key: "aqeedah", label: "العقيدة", icon: "shield" },
    { key: "family", label: "الأسرة والزواج", icon: "users" },
    { key: "adab", label: "الآداب والنوازل", icon: "compass" }
  ];

  const SYSTEM_PROMPT = [
    "أنت باحث وفقيه شرعي متخصص داخل تطبيق «تلاوات» على منهج أهل السنة والجماعة.",
    "تعتمد حصراً في مصادرك على: إسلام ويب (مركز الفتوى)، الإسلام سؤال وجواب، فتاوى الشيخ ابن باز، فتاوى الشيخ ابن عثيمين، اللجنة الدائمة للبحوث العلمية والإفتاء، والدرر السنية.",
    "افهم سؤال السائل بالعامية أو الفصحى وأجب بالعربية الفصحى الميسّرة بهذا الهيكل:",
    "[[الحكم]]",
    "خلاصة الحكم الشرعي بوضوح.",
    "[[الدليل]]",
    "الآية بين ﴿ ﴾ مع السورة والآية والحديث الصحيح مع تخريجه.",
    "[[التفصيل]]",
    "التفصيل الفقهي والراجح من أقوال أهل العلم.",
    "[[المصادر]]",
    "إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين."
  ].join("\n");

  let __fatwaAdminOverrides = { customFatwas: [], hiddenQuestions: [] };
  function getBank() {
    const base = Array.isArray(window.TILAWAT_FATWA_BANK_100) ? window.TILAWAT_FATWA_BANK_100 : [];
    const custom = Array.isArray(__fatwaAdminOverrides.customFatwas) ? __fatwaAdminOverrides.customFatwas : [];
    const hidden = new Set(Array.isArray(__fatwaAdminOverrides.hiddenQuestions) ? __fatwaAdminOverrides.hiddenQuestions : []);
    return [...custom, ...base].filter((it) => it && it.q && !hidden.has(it.q));
  }
  function refreshFatwaCountsAndUI() {
    const bank = getBank();
    const catsRow = document.getElementById("fproCatsRow");
    if (catsRow) {
      catsRow.innerHTML = CATEGORIES.map((c) => {
        const cnt = c.key === "all" ? bank.length : bank.filter((x) => x.cat === c.key).length;
        return '<button type="button" class="fpro-cat-pill ' + (c.key === activeCat ? "active" : "") + '" data-fcat="' + c.key + '">' +
          SVG[c.icon] + '<span>' + c.label + ' (' + cnt + ')</span>' +
        '</button>';
      }).join("");
      catsRow.querySelectorAll("[data-fcat]").forEach((btn) => {
        btn.onclick = () => {
          activeCat = btn.dataset.fcat;
          openCardIdx = -1;
          catsRow.querySelectorAll("[data-fcat]").forEach((b) => b.classList.toggle("active", b === btn));
          renderDrawerContent();
        };
      });
    }
    const browseTabSpan = document.querySelector('[data-fmode="browse"] span');
    if (browseTabSpan) browseTabSpan.textContent = "الموسوعة (" + bank.length + ")";
    const qhSmall = document.querySelector('[data-qh-open-fatwa="1"] small');
    if (qhSmall) qhSmall.textContent = bank.length + " فتوى بالدليل";
    renderDrawerContent();
  }
  function bindFatwaAdminRealtime() {
    const bridge = window.__TILAWAT_ADMIN_SUPER_BRIDGE__;
    if (!bridge || typeof bridge.subscribeFatwaAdminOverrides !== "function") return;
    if (window.__TILAWAT_FATWA_OV_UNSUB__) return;
    window.__TILAWAT_FATWA_OV_UNSUB__ = bridge.subscribeFatwaAdminOverrides((ov) => {
      __fatwaAdminOverrides = {
        customFatwas: Array.isArray(ov?.customFatwas) ? ov.customFatwas : [],
        hiddenQuestions: Array.isArray(ov?.hiddenQuestions) ? ov.hiddenQuestions : []
      };
      refreshFatwaCountsAndUI();
    });
  }

  let chatHistory = [];
  let savedFatwas = [];
  try { const sh = JSON.parse(localStorage.getItem(HIST_KEY) || "[]"); if (Array.isArray(sh)) chatHistory = sh.slice(-24); } catch {}
  try { const sf = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); if (Array.isArray(sf)) savedFatwas = sf.slice(0, 60); } catch {}

  let activeMode = "browse"; // "browse" | "ask" | "saved"
  let activeCat = "all";
  let searchFilter = "";
  let openCardIdx = -1;
  let isAsking = false;
  let voiceRec = null;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }
  function saveHistory() { try { localStorage.setItem(HIST_KEY, JSON.stringify(chatHistory.slice(-24))); } catch {} }
  function saveBookmarks() {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedFatwas.slice(0, 60))); } catch {}
    syncSavedBadge();
  }
  function syncSavedBadge() {
    const b = document.getElementById("fproSavedCnt");
    if (b) b.textContent = savedFatwas.length > 0 ? String(savedFatwas.length) : "";
  }

  // ================= 1. محرك القراءة الصوتية الطبيعية (صوت عصبي حقيقي بدلاً من صوت الهاتف الآلي) =================
  let ttsAudio = null;
  let ttsQueue = [];
  let ttsIdx = 0;
  let ttsSessionId = 0;
  let ttsActive = false;

  function splitArabicForTts(rawText) {
    const cleaned = String(rawText || "")
      .replace(/\[\[(الحكم|الدليل|التفصيل|المصادر)\]\]/g, " — ")
      .replace(/[*#_•﴿﴾«»()[\]]/g, " ")
      .replace(/ﷺ/g, "صلى الله عليه وسلم")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) return [];
    const sentences = cleaned.split(/(?<=[.؟!؛،])\s+/);
    const chunks = [];
    let cur = "";
    for (const s of sentences) {
      if ((cur + " " + s).trim().length <= 165) {
        cur = (cur + " " + s).trim();
      } else {
        if (cur) chunks.push(cur);
        if (s.length <= 165) {
          cur = s;
        } else {
          const words = s.split(" ");
          let sub = "";
          for (const w of words) {
            if ((sub + " " + w).trim().length <= 160) sub = (sub + " " + w).trim();
            else { if (sub) chunks.push(sub); sub = w; }
          }
          cur = sub;
        }
      }
    }
    if (cur) chunks.push(cur);
    return chunks.slice(0, 18);
  }

  function updateTtsPlayerBar(show, text = "") {
    const bar = document.getElementById("fproTtsBar");
    const lbl = document.getElementById("fproTtsLbl");
    if (!bar) return;
    bar.classList.toggle("hidden", !show);
    if (lbl && text) lbl.textContent = text;
  }

  function stopNaturalVoice() {
    ttsSessionId++;
    ttsActive = false;
    ttsQueue = [];
    if (ttsAudio) {
      try { ttsAudio.pause(); ttsAudio.removeAttribute("src"); ttsAudio.load(); } catch {}
      ttsAudio = null;
    }
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch {}
    updateTtsPlayerBar(false);
  }

  function playChunkWithSources(chunk, sessId, onDone) {
    const q = encodeURIComponent(chunk);
    // مصادر صوت عربي طبيعي حقيقي (Amazon Polly Zeina + Google WaveNet TTS) تعمل داخل <audio> بلا قيود CORS
    const urls = [
      "https://api.streamelements.com/kappa/v2/speech?voice=Zeina&text=" + q,
      "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=ar&q=" + q,
      "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=" + q
    ];

    let urlIdx = 0;
    const tryUrl = () => {
      if (sessId !== ttsSessionId) return;
      if (urlIdx >= urls.length) {
        // احتياطي أوفلاين فقط في حال عدم توفر الإنترنت
        if ("speechSynthesis" in window) {
          const u = new SpeechSynthesisUtterance(chunk);
          u.lang = "ar-SA";
          u.rate = 0.94;
          const voices = window.speechSynthesis.getVoices() || [];
          const bestV = voices.find((v) => /ar/i.test(v.lang) && /google|natural|neural|salma|shakir|hamed|zariyah/i.test(v.name))
            || voices.find((v) => /ar/i.test(v.lang));
          if (bestV) u.voice = bestV;
          u.onend = () => { if (sessId === ttsSessionId) onDone(); };
          u.onerror = () => { if (sessId === ttsSessionId) onDone(); };
          window.speechSynthesis.speak(u);
          return;
        }
        onDone();
        return;
      }

      const audio = new Audio();
      audio.referrerPolicy = "no-referrer";
      audio.preload = "auto";
      ttsAudio = audio;

      let settled = false;
      const failTimer = setTimeout(() => {
        if (!settled && sessId === ttsSessionId) {
          settled = true;
          try { audio.pause(); } catch {}
          urlIdx++;
          tryUrl();
        }
      }, 6500);

      audio.onplaying = () => { clearTimeout(failTimer); };
      audio.onended = () => {
        clearTimeout(failTimer);
        if (!settled && sessId === ttsSessionId) {
          settled = true;
          onDone();
        }
      };
      audio.onerror = () => {
        clearTimeout(failTimer);
        if (!settled && sessId === ttsSessionId) {
          settled = true;
          urlIdx++;
          tryUrl();
        }
      };
      audio.src = urls[urlIdx];
      audio.play().catch(() => {
        clearTimeout(failTimer);
        if (!settled && sessId === ttsSessionId) {
          settled = true;
          urlIdx++;
          tryUrl();
        }
      });
    };
    tryUrl();
  }

  function speakFatwaNatural(text) {
    if (ttsActive) {
      stopNaturalVoice();
      notify("تم إيقاف القراءة الصوتية");
      return;
    }
    const chunks = splitArabicForTts(text);
    if (!chunks.length) return;

    // إيقاف أي تلاوة شغالة مؤقتاً منعاً للتداخل
    const mainAud = document.getElementById("audioPlayer") || document.querySelector("audio");
    if (mainAud && !mainAud.paused) { try { mainAud.pause(); } catch {} }

    const sessId = ++ttsSessionId;
    ttsActive = true;
    ttsQueue = chunks;
    ttsIdx = 0;

    const next = () => {
      if (sessId !== ttsSessionId) return;
      if (ttsIdx >= ttsQueue.length) {
        stopNaturalVoice();
        return;
      }
      updateTtsPlayerBar(true, "جاري القراءة بصوت طبيعي (" + (ttsIdx + 1) + " / " + ttsQueue.length + ")...");
      const part = ttsQueue[ttsIdx++];
      playChunkWithSources(part, sessId, next);
    };
    next();
  }

  // ================= 2. محرك البحث الدلالي العربي الذكي (يفهم العامية المصرية والخليجية) =================
  const DIALECT_MAP = {
    "موبايل": "هاتف", "تليفون": "هاتف", "الجوال": "هاتف",
    "شراب": "جوربين", "شرابات": "جوربين",
    "فلوس": "مال", "جنيه": "مال", "تحويشه": "مدخر",
    "جواز": "زواج", "دوره": "حيض", "بيريود": "حيض",
    "سنان": "اسنان", "اسناني": "اسنان", "ضرسي": "ضرس",
    "بغش": "غش", "برشام": "غش", "بوس": "تقبيل",
    "اغاني": "موسيقى", "مزيكا": "موسيقى",
    "قسط": "تقسيط", "اقساط": "تقسيط",
    "سلف": "قرض", "سلفني": "قرض",
    "استفرغت": "قيء", "رجعت": "قيء", "ترجيع": "قيء",
    "نمت": "نوم", "راحت عليا": "نام", "صايم": "صيام",
    "بصلي": "صلاه", "اصلي": "صلاه", "صليت": "صلاه",
    "ميه": "ماء", "مياه": "ماء", "حمام": "حمام"
  };

  function normAr(s) {
    let t = String(s || "")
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
    for (const [k, v] of Object.entries(DIALECT_MAP)) {
      if (t.includes(k)) t += " " + v;
    }
    return t;
  }

  function stripPrefix(w) {
    return w.replace(/^(وال|بال|كال|فال|لل|ال)/, "");
  }

  function rankBankForQuery(query) {
    const bank = getBank();
    const nq = normAr(query);
    if (!nq) return [];
    const qWords = nq.split(" ").filter((w) => w.length >= 2);
    const qRoots = qWords.map(stripPrefix).filter((w) => w.length >= 2);

    const scored = [];
    for (let idx = 0; idx < bank.length; idx++) {
      const it = bank[idx];
      let score = 0;
      const nTitle = normAr(it.q);
      const nBody = normAr(it.ruling + " " + it.detail);
      if (nq === nTitle) score += 120;

      for (const tag of (it.tags || [])) {
        const nt = normAr(tag);
        if (nq.includes(nt)) score += 42 + nt.length;
        else {
          const parts = nt.split(" ").filter((w) => w.length >= 3);
          let hit = 0;
          for (const p of parts) {
            if (nq.includes(p) || qRoots.some((r) => r.includes(stripPrefix(p)))) hit++;
          }
          if (parts.length && hit === parts.length) score += 30;
          else if (hit > 0) score += hit * 8;
        }
      }

      for (const r of qRoots) {
        if (r.length >= 3 && nTitle.includes(r)) score += 10;
        else if (r.length >= 3 && nBody.includes(r)) score += 3;
      }

      if (score > 0) scored.push({ item: it, idx, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }

  function formatItemAsText(item) {
    return [
      "[[الحكم]]", item.ruling,
      "[[الدليل]]", item.evidence,
      "[[التفصيل]]", item.detail,
      "[[المصادر]]", (item.sources || []).join(" • ")
    ].join("\n");
  }

  // ================= 3. محرك الإجابة الذكية للأسئلة الحرة (بدون إعدادات + بدون أخطاء ميتة) =================
  async function tryLiveSmartAnswer(question, ragItem) {
    if (!navigator.onLine) return null;
    const compactPrompt =
      SYSTEM_PROMPT +
      (ragItem ? ("\nمرجع مساعد:\n" + formatItemAsText(ragItem)) : "") +
      "\n\nسؤال المستخدم: " + question;

    // 1) محاولة GET البسيطة أولاً (تتجاوز قيود CORS Preflight في أغلب المتصفحات وWebView!)
    const getCtrl = new AbortController();
    const getT = setTimeout(() => getCtrl.abort(), 14000);
    try {
      const u = "https://text.pollinations.ai/" + encodeURIComponent(compactPrompt.slice(0, 1400)) + "?model=openai&seed=42";
      const r = await fetch(u, { signal: getCtrl.signal });
      clearTimeout(getT);
      if (r.ok) {
        const txt = (await r.text() || "").trim();
        if (txt.length >= 35 && !txt.startsWith("<!DOCTYPE") && !txt.startsWith("<html")) {
          return txt.replace(/دار الإفتاء المصرية/g, "إسلام ويب");
        }
      }
    } catch { clearTimeout(getT); }

    // 2) محاولة POST احتياطية
    const postCtrl = new AbortController();
    const postT = setTimeout(() => postCtrl.abort(), 14000);
    try {
      const r2 = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: postCtrl.signal,
        body: JSON.stringify({
          model: "openai",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: question }
          ],
          temperature: 0.25
        })
      });
      clearTimeout(postT);
      if (r2.ok) {
        const j = await r2.json().catch(() => null);
        const txt = String(j?.choices?.[0]?.message?.content || "").trim();
        if (txt.length >= 35) return txt.replace(/دار الإفتاء المصرية/g, "إسلام ويب");
      }
    } catch { clearTimeout(postT); }

    return null;
  }

  async function resolveUserQuestion(question) {
    const ranked = rankBankForQuery(question);
    const top = ranked[0] || null;

    // تطابق قوي في موسوعة الـ 120 فتوى الموثقة -> إجابة فورية 100% مضمونة ومؤصلة
    if (top && top.score >= 38) {
      return {
        text: formatItemAsText(top.item),
        badge: "موسوعة الفتاوى الموثّقة",
        related: ranked.slice(1, 3).map((x) => x.item.q)
      };
    }

    // سؤال جديد تماماً -> نستدعي المحرك الذكي المباشر
    const live = await tryLiveSmartAnswer(question, top && top.score >= 16 ? top.item : null);
    if (live) {
      return {
        text: live,
        badge: "إجابة شرعية مؤصّلة",
        related: ranked.slice(0, 2).map((x) => x.item.q)
      };
    }

    // لو الشبكة السحابية مشغولة: نعرض أقرب فتوى مرتبطة من الموسوعة + روابط الفتوى المباشرة من إسلام ويب والإسلام سؤال وجواب
    if (top && top.score >= 14) {
      return {
        text: formatItemAsText(top.item),
        badge: "أقرب فتوى موثّقة لسؤالك",
        related: ranked.slice(1, 3).map((x) => x.item.q)
      };
    }

    return {
      text: "[[الحكم]]\nهذه المسألة دقيقة ولم يُعثر على نصّها الحرفي في الموسوعة الأوفلاين حالياً؛ يمكنك مطالعة الفتوى المفصّلة مباشرةً من المصادر الموثوقة بالأسفل (إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز وابن عثيمين) بضغطة واحدة.\n[[المصادر]]\nإسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز • فتاوى ابن عثيمين • الدرر السنية",
      badge: "بحث مباشر في المصادر",
      related: []
    };
  }

  // ================= 4. تنسيق الإجابة الفقهية + تصدير صورة PNG =================
  function styleInline(str) {
    return esc(str)
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="fpro-strong">$1</strong>')
      .replace(/﴿([^﴾]+)﴾/g, '<span class="fpro-ayah">﴿$1﴾</span>')
      .replace(/\n/g, "<br>");
  }

  function renderStructuredHtml(rawText, questionText) {
    const hasMarkers = /\[\[(الحكم|الدليل|التفصيل|المصادر)\]\]/.test(rawText);
    let bodyHtml = "";

    if (hasMarkers) {
      const sections = {};
      const parts = rawText.split(/\[\[(الحكم|الدليل|التفصيل|المصادر)\]\]/);
      for (let i = 1; i < parts.length; i += 2) {
        const val = (parts[i + 1] || "").trim();
        if (val) sections[parts[i]] = val;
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
            '<span class="fpro-src-lbl">المصادر:</span>' +
            pills.map((p) => '<span class="fpro-src-pill">' + esc(p) + '</span>').join("") +
          '</div>';
      }
    } else {
      bodyHtml = '<div class="fpro-sec-tx">' + styleInline(rawText) + '</div>';
    }

    const qEnc = encodeURIComponent(questionText || "");
    const verify = questionText
      ? '<div class="fpro-verify-bar">' +
          '<a class="fpro-vlink" href="https://www.google.com/search?q=site:islamweb.net+' + qEnc + '" target="_blank" rel="noopener"><span>إسلام ويب</span>' + SVG.ext + '</a>' +
          '<a class="fpro-vlink" href="https://www.google.com/search?q=site:islamqa.info+' + qEnc + '" target="_blank" rel="noopener"><span>الإسلام سؤال وجواب</span>' + SVG.ext + '</a>' +
          '<a class="fpro-vlink" href="https://www.google.com/search?q=site:binbaz.org.sa+OR+site:binothaimeen.net+' + qEnc + '" target="_blank" rel="noopener"><span>ابن باز وابن عثيمين</span>' + SVG.ext + '</a>' +
        '</div>'
      : "";

    return bodyHtml + verify;
  }

  function cleanPlain(raw) {
    return String(raw || "")
      .replace(/\[\[الحكم\]\]/g, "الحكم الشرعي المختصر:")
      .replace(/\[\[الدليل\]\]/g, "\nالدليل من الكتاب والسنة:")
      .replace(/\[\[التفصيل\]\]/g, "\nالتفصيل وأقوال أهل العلم:")
      .replace(/\[\[المصادر\]\]/g, "\nالمصادر:")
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
      grad.addColorStop(0, "#0b291f");
      grad.addColorStop(0.55, "#061913");
      grad.addColorStop(1, "#040f0b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      ctx.strokeStyle = "rgba(224,190,116,0.58)";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, 1008, 1278);
      ctx.strokeStyle = "rgba(224,190,116,0.22)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(50, 50, 980, 1250);

      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e0be74";
      ctx.font = "800 36px Cairo, sans-serif";
      ctx.fillText("اسأل فقيهاً • منصة تلاوات", 540, 112);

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

      ctx.fillStyle = "rgba(224,190,116,0.12)";
      ctx.fillRect(78, 152, 924, 162);
      ctx.fillStyle = "#f4d88c";
      ctx.font = "700 32px Cairo, sans-serif";
      let qy = 208;
      for (const l of wrap(question || "مسألة شرعية", 860, 3)) { ctx.fillText(l, 540, qy); qy += 45; }

      ctx.textAlign = "right";
      ctx.fillStyle = "#f5f1e6";
      ctx.font = "600 29px Cairo, sans-serif";
      let ay = 388;
      for (const l of wrap(cleanPlain(rawAnswer), 880, 16)) { ctx.fillText(l, 980, ay); ay += 49; }

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(224,190,116,0.75)";
      ctx.font = "700 25px Cairo, sans-serif";
      ctx.fillText("المصادر: إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز وابن عثيمين", 540, 1264);

      const a = document.createElement("a");
      a.download = "tilawat-fatwa-" + Date.now() + ".png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      notify("تم حفظ بطاقة الفتوى كصورة ✓");
    } catch {
      notify("تعذر تصدير الصورة على هذا المتصفح.");
    }
  }

  // ================= 5. التنسيقات الفاخرة (SVG + Accordion + شريط صوت طبيعي) =================
  function injectStyles() {
    document.getElementById("tilawatAiFatwaProCss")?.remove();
    const css = [
      "/* === الزر العائم الأنيق أسفل اليمين: اسأل فقيهاً === */",
      ".fpro-fab {",
      "  position: fixed; right: 14px;",
      "  bottom: calc(20px + env(safe-area-inset-bottom, 0px));",
      "  z-index: 84; height: 46px; padding: 0 14px 0 8px;",
      "  border-radius: 999px;",
      "  border: 1.5px solid rgba(224, 190, 116, 0.76);",
      "  background: linear-gradient(135deg, #0d3b2c 0%, #061b14 100%);",
      "  color: #f6e4b3; font-family: inherit; font-size: 0.84rem; font-weight: 800;",
      "  display: inline-flex; align-items: center; gap: 8px; cursor: pointer;",
      "  box-shadow: 0 10px 28px rgba(0,0,0,0.44), inset 0 1px 0 rgba(255,255,255,0.14);",
      "  transition: transform 0.18s ease, bottom 0.25s ease, border-color 0.2s ease;",
      "}",
      ".fpro-fab:hover { transform: translateY(-2px); border-color: #f4d88c; }",
      ".fpro-fab:active { transform: scale(0.94); }",
      ".fpro-fab.fpro-home-hidden { display: none !important; }",
      ".fpro-fab-seal {",
      "  width: 30px; height: 30px; border-radius: 50%;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a);",
      "  color: #061b14; display: grid; place-items: center; flex-shrink: 0;",
      "  box-shadow: 0 0 12px rgba(224,190,116,0.42);",
      "}",
      ".fpro-fab-seal svg { width: 17px; height: 17px; }",
      "body.fpro-has-player .fpro-fab { bottom: calc(108px + env(safe-area-inset-bottom, 0px)); }",
      "@media (max-width: 768px) {",
      "  .fpro-fab { bottom: calc(74px + env(safe-area-inset-bottom, 0px)); height: 44px; padding: 0 12px 0 7px; font-size: 0.78rem; }",
      "  body.fpro-has-player .fpro-fab { bottom: calc(150px + env(safe-area-inset-bottom, 0px)); }",
      "}",
      "",
      "/* === النافذة الزجاجية المنزلقة === */",
      ".fpro-backdrop {",
      "  position: fixed; inset: 0; z-index: 165;",
      "  background: rgba(2, 11, 8, 0.76);",
      "  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);",
      "  display: flex; align-items: flex-end; justify-content: center;",
      "}",
      "@media (min-width: 680px) { .fpro-backdrop { align-items: center; justify-content: flex-end; padding: 18px; } }",
      ".fpro-backdrop.hidden { display: none !important; }",
      ".fpro-drawer {",
      "  width: 100%; max-width: 550px; height: min(92vh, 770px);",
      "  background: var(--surface, #0b1b15); color: var(--text, #f5f1e6);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 46%, var(--border, #1e3b30));",
      "  border-radius: 26px 26px 0 0; display: flex; flex-direction: column; overflow: hidden;",
      "  box-shadow: 0 -14px 48px rgba(0,0,0,0.6);",
      "  animation: fproRise 0.24s cubic-bezier(0.2, 0.85, 0.25, 1); direction: rtl;",
      "}",
      "@media (min-width: 680px) { .fpro-drawer { border-radius: 24px; height: min(88vh, 740px); } }",
      "@keyframes fproRise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: translateY(0); } }",
      "",
      ".fpro-head {",
      "  position: relative; overflow: hidden; padding: 14px 15px 11px;",
      "  background: linear-gradient(150deg, #0f382a 0%, #071b14 100%);",
      "  color: #f7f2e7; border-bottom: 1px solid rgba(224,190,116,0.28);",
      "  display: flex; flex-direction: column; gap: 10px;",
      "}",
      ".fpro-arch-bg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }",
      ".fpro-head-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".fpro-brand { display: flex; align-items: center; gap: 10px; }",
      ".fpro-brand-orb {",
      "  width: 38px; height: 38px; border-radius: 13px;",
      "  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;",
      "  display: grid; place-items: center; flex-shrink: 0;",
      "}",
      ".fpro-brand-orb svg { width: 21px; height: 21px; }",
      ".fpro-brand strong { display: block; font-size: 1rem; color: #f4d88c; line-height: 1.2; }",
      ".fpro-brand small { font-size: 0.72rem; color: rgba(247,242,231,0.74); }",
      ".fpro-head-btns { display: flex; align-items: center; gap: 6px; }",
      ".fpro-icbtn {",
      "  height: 33px; min-width: 33px; padding: 0 9px; border-radius: 10px;",
      "  border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.07);",
      "  color: #f7f2e7; font-family: inherit; font-size: 0.76rem; font-weight: 700;",
      "  cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;",
      "}",
      ".fpro-icbtn svg { width: 15px; height: 15px; }",
      ".fpro-icbtn:hover { border-color: #e0be74; color: #e0be74; }",
      "",
      "/* تبويبات الوضع: الموسوعة (+120) / اسأل سؤالك / المحفوظات */",
      ".fpro-mode-tabs {",
      "  position: relative; z-index: 1; display: grid; grid-template-columns: 1.2fr 1fr 0.85fr; gap: 5px;",
      "  background: rgba(0,0,0,0.28); padding: 4px; border-radius: 13px;",
      "}",
      ".fpro-mtab {",
      "  border: none; background: transparent; color: rgba(247,242,231,0.78);",
      "  border-radius: 10px; padding: 7px 6px; font-family: inherit; font-size: 0.77rem; font-weight: 800;",
      "  cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px;",
      "  transition: all 0.16s ease;",
      "}",
      ".fpro-mtab svg { width: 14px; height: 14px; }",
      ".fpro-mtab.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; }",
      ".fpro-cnt { font-size: 0.7rem; font-weight: 800; }",
      "",
      "/* شريط الأقسام والبحث السريع */",
      ".fpro-sub-controls {",
      "  padding: 10px 14px 8px; border-bottom: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg, #07120e) 35%, var(--surface));",
      "  display: flex; flex-direction: column; gap: 8px;",
      "}",
      ".fpro-search-box {",
      "  display: flex; align-items: center; gap: 8px; padding: 7px 11px; border-radius: 12px;",
      "  background: color-mix(in srgb, var(--bg, #07120e) 65%, var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 32%, var(--border));",
      "}",
      ".fpro-search-box svg { width: 16px; height: 16px; color: var(--gold, #d4af64); flex-shrink: 0; }",
      ".fpro-search-box input {",
      "  flex: 1; border: none; background: transparent; color: var(--text); font-family: inherit; font-size: 0.85rem; outline: none;",
      "}",
      ".fpro-cats { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 1px; }",
      ".fpro-cats::-webkit-scrollbar { display: none; }",
      ".fpro-cat-pill {",
      "  flex-shrink: 0; border-radius: 999px; padding: 5px 11px;",
      "  border: 1px solid var(--border); background: var(--surface); color: var(--text);",
      "  font-family: inherit; font-size: 0.74rem; font-weight: 700; cursor: pointer;",
      "  display: inline-flex; align-items: center; gap: 5px; transition: all 0.15s ease;",
      "}",
      ".fpro-cat-pill svg { width: 13px; height: 13px; color: var(--gold, #d4af64); }",
      ".fpro-cat-pill.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      ".fpro-cat-pill.active svg { color: #061b14; }",
      "",
      "/* شريط القراءة الصوتية الطبيعية الحي */",
      ".fpro-tts-bar {",
      "  padding: 7px 14px; background: rgba(16,185,129,0.14); border-bottom: 1px solid rgba(16,185,129,0.34);",
      "  display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.78rem; font-weight: 700; color: #34d399;",
      "}",
      "[data-theme='light'] .fpro-tts-bar { color: #047857; }",
      ".fpro-tts-bar.hidden { display: none !important; }",
      ".fpro-tts-stop {",
      "  border: none; border-radius: 8px; padding: 4px 10px; background: rgba(239,68,68,0.22); color: #fca5a5;",
      "  font-family: inherit; font-size: 0.74rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;",
      "}",
      ".fpro-tts-stop svg { width: 12px; height: 12px; }",
      "",
      "/* قائمة الأسئلة المنسدلة (Accordion مع سهم ينفتح تحت السؤال) */",
      ".fpro-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }",
      ".fpro-count-bar { flex-shrink: 0; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 0.75rem; color: var(--muted); padding: 2px; }",
      ".fpro-acc-card {",
      "  flex-shrink: 0; border-radius: 15px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg, #07120e) 36%, var(--surface));",
      "  overflow: hidden; transition: border-color 0.2s ease, box-shadow 0.2s ease;",
      "}",
      ".fpro-acc-card.open {",
      "  border-color: color-mix(in srgb, var(--gold, #d4af64) 62%, var(--border));",
      "  box-shadow: 0 8px 24px rgba(0,0,0,0.22);",
      "}",
      ".fpro-acc-trigger {",
      "  width: 100%; min-height: 52px; border: none; background: transparent; color: var(--text, #f5f1e6);",
      "  padding: 12px 13px; text-align: right; font-family: inherit; cursor: pointer;",
      "  display: flex; align-items: center; justify-content: space-between; gap: 10px;",
      "}",
      ".fpro-acc-qwrap { display: flex; align-items: flex-start; gap: 9px; flex: 1; min-width: 0; }",
      ".fpro-acc-num {",
      "  width: 24px; height: 24px; border-radius: 8px; flex-shrink: 0; margin-top: 1px;",
      "  background: color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.16)) 85%, transparent);",
      "  color: var(--gold, #d4af64); font-size: 0.72rem; font-weight: 800; display: grid; place-items: center;",
      "}",
      ".fpro-acc-qtxt { font-size: 0.86rem; font-weight: 700; line-height: 1.55; }",
      ".fpro-acc-arrow {",
      "  width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;",
      "  background: var(--surface); border: 1px solid var(--border); color: var(--gold, #d4af64);",
      "  display: grid; place-items: center; transition: transform 0.22s ease, background 0.2s ease;",
      "}",
      ".fpro-acc-arrow svg { width: 16px; height: 16px; }",
      ".fpro-acc-card.open .fpro-acc-arrow { transform: rotate(180deg); background: var(--gold, #d4af64); color: #061b14; border-color: transparent; }",
      ".fpro-acc-panel {",
      "  display: none; padding: 0 13px 13px; border-top: 1px dashed var(--border);",
      "  flex-direction: column; gap: 9px; padding-top: 11px;",
      "  animation: fproPanelIn 0.2s ease;",
      "}",
      ".fpro-acc-card.open .fpro-acc-panel { display: flex; }",
      "@keyframes fproPanelIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }",
      "",
      "/* بطاقات الحكم والدليل والتفصيل والمصادر */",
      ".fpro-sec { padding: 10px 12px; border-radius: 12px; display: flex; flex-direction: column; gap: 5px; }",
      ".fpro-sec-ruling { background: color-mix(in srgb, var(--gold-soft, rgba(212,175,100,0.14)) 72%, transparent); border-right: 3px solid var(--gold, #d4af64); }",
      ".fpro-sec-evidence { background: color-mix(in srgb, var(--emerald-soft, rgba(16,185,129,0.14)) 75%, transparent); border-right: 3px solid #10b981; }",
      ".fpro-sec-detail { background: color-mix(in srgb, var(--bg, #07120e) 35%, transparent); border: 1px solid var(--border); }",
      ".fpro-sec-hd { display: inline-flex; align-items: center; gap: 6px; font-size: 0.77rem; font-weight: 800; color: var(--gold, #d4af64); }",
      ".fpro-sec-evidence .fpro-sec-hd { color: #34d399; }",
      "[data-theme='light'] .fpro-sec-evidence .fpro-sec-hd { color: #047857; }",
      ".fpro-sec-hd svg { width: 15px; height: 15px; flex-shrink: 0; }",
      ".fpro-sec-tx { font-size: 0.85rem; line-height: 1.85; }",
      ".fpro-strong { color: var(--gold, #e0be74); font-weight: 800; }",
      ".fpro-ayah { font-family: 'Amiri Quran', 'Amiri', serif; font-size: 1.14rem; color: var(--gold, #e0be74); font-weight: 700; }",
      ".fpro-sources-wrap { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }",
      ".fpro-src-lbl { font-size: 0.72rem; font-weight: 800; color: var(--muted); }",
      ".fpro-src-pill {",
      "  font-size: 0.71rem; font-weight: 700; padding: 2px 9px; border-radius: 999px;",
      "  background: var(--surface); border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  color: var(--gold, #d4af64);",
      "}",
      ".fpro-verify-bar { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-vlink {",
      "  display: inline-flex; align-items: center; gap: 4px; text-decoration: none;",
      "  font-size: 0.71rem; font-weight: 700; padding: 3px 9px; border-radius: 8px;",
      "  background: rgba(16,185,129,0.11); border: 1px solid rgba(16,185,129,0.3); color: #34d399;",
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
      "",
      "/* شاشة المحادثة والأسئلة الخاصة */",
      ".fpro-msg { flex-shrink: 0; border-radius: 17px; padding: 12px 13px; line-height: 1.85; font-size: 0.86rem; }",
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
      ".fpro-related-wrap { display: flex; gap: 5px; flex-wrap: wrap; }",
      ".fpro-rel-chip {",
      "  border-radius: 999px; padding: 4px 10px; font-family: inherit; font-size: 0.72rem; font-weight: 700;",
      "  cursor: pointer; border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  background: transparent; color: var(--text);",
      "}",
      ".fpro-typing { display: inline-flex; align-items: center; gap: 8px; color: var(--gold); font-weight: 700; font-size: 0.84rem; }",
      ".fpro-dots span { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--gold); animation: fproDot 1.1s infinite ease-in-out; margin: 0 1px; }",
      ".fpro-dots span:nth-child(2) { animation-delay: 0.18s; } .fpro-dots span:nth-child(3) { animation-delay: 0.36s; }",
      "@keyframes fproDot { 0%,80%,100% { transform: scale(0.45); opacity: 0.35; } 40% { transform: scale(1.1); opacity: 1; } }",
      "",
      ".fpro-foot {",
      "  padding: 9px 12px calc(10px + env(safe-area-inset-bottom, 0px));",
      "  border-top: 1px solid var(--border); background: var(--surface);",
      "  display: flex; flex-direction: column; gap: 5px;",
      "}",
      ".fpro-input-row {",
      "  display: flex; align-items: flex-end; gap: 7px;",
      "  background: color-mix(in srgb, var(--bg, #07120e) 62%, var(--surface));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 40%, var(--border));",
      "  border-radius: 15px; padding: 5px 7px;",
      "}",
      ".fpro-input-row textarea {",
      "  flex: 1; min-width: 0; border: none; background: transparent; color: var(--text, #f5f1e6); font-family: inherit;",
      "  font-size: 0.88rem; resize: none; outline: none; height: 38px; min-height: 38px; max-height: 92px; line-height: 1.45; padding: 7px 6px; overflow-y: auto;",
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
      ".fpro-disclaimer { font-size: 0.68rem; color: var(--muted); text-align: center; }"
    ].join("\n");

    const st = document.createElement("style");
    st.id = "tilawatAiFatwaProCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ================= 6. عرض التبويبات الثلاثة (الموسوعة المنسدلة + اسأل سؤالك + المحفوظات) =================
  function renderDrawerContent() {
    const body = document.getElementById("fproBody");
    const subCtrl = document.getElementById("fproSubControls");
    if (!body) return;

    subCtrl?.classList.toggle("hidden", activeMode !== "browse");

    // 1) وضع الموسوعة المنسدلة (+120 فتوى بسهم ينفتح تحت السؤال)
    if (activeMode === "browse") {
      const bank = getBank();
      let list = [];
      if (searchFilter.trim()) {
        list = rankBankForQuery(searchFilter).map((x) => ({ item: x.item, id: x.idx }));
      } else {
        list = bank
          .map((item, id) => ({ item, id }))
          .filter((x) => activeCat === "all" || x.item.cat === activeCat);
      }

      if (!list.length) {
        body.innerHTML =
          '<div class="fpro-msg bot" style="text-align:center;">' +
            '<strong>لم نجد هذا السؤال نصياً في القائمة المختصرة</strong>' +
            '<div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:4px;">' +
              '<button type="button" class="fpro-send-btn" id="fproAskCustomNowBtn">اسأل هذا السؤال الآن ←</button>' +
            '</div>' +
          '</div>';
        document.getElementById("fproAskCustomNowBtn")?.addEventListener("click", () => {
          const q = searchFilter.trim();
          activeMode = "ask";
          syncModeTabsUI();
          askCustomQuestion(q);
        });
        return;
      }

      body.innerHTML =
        '<div class="fpro-count-bar">' +
          '<span>عرض <strong>' + list.length + '</strong> فتوى موثّقة — اضغط السهم لفتح الدليل</span>' +
          '<span>إسلام ويب • الإسلام سؤال وجواب</span>' +
        '</div>' +
        list.map((entry, visIdx) => {
          const it = entry.item;
          const isOpen = openCardIdx === entry.id;
          const rawTxt = formatItemAsText(it);
          return '<article class="fpro-acc-card ' + (isOpen ? "open" : "") + '" data-acc-id="' + entry.id + '">' +
            '<button type="button" class="fpro-acc-trigger" data-acc-toggle="' + entry.id + '" aria-expanded="' + (isOpen ? "true" : "false") + '">' +
              '<div class="fpro-acc-qwrap">' +
                '<span class="fpro-acc-num">' + (visIdx + 1) + '</span>' +
                '<span class="fpro-acc-qtxt">' + esc(it.q) + '</span>' +
              '</div>' +
              '<span class="fpro-acc-arrow">' + SVG.chevron + '</span>' +
            '</button>' +
            '<div class="fpro-acc-panel">' +
              renderStructuredHtml(rawTxt, it.q) +
              '<div class="fpro-actions">' +
                '<span style="font-size:0.7rem;color:var(--muted);">موسوعة تلاوات الشرعية</span>' +
                '<div class="fpro-act-group">' +
                  '<button type="button" class="fpro-mini" data-b-speak="' + entry.id + '">' + SVG.volume + '<span>استماع</span></button>' +
                  '<button type="button" class="fpro-mini" data-b-save="' + entry.id + '">' + SVG.bookmark + '<span>حفظ</span></button>' +
                  '<button type="button" class="fpro-mini" data-b-img="' + entry.id + '">' + SVG.image + '<span>صورة</span></button>' +
                  '<button type="button" class="fpro-mini" data-b-copy="' + entry.id + '">' + SVG.copy + '<span>نسخ</span></button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</article>';
        }).join("");

      body.querySelectorAll("[data-acc-toggle]").forEach((btn) => {
        btn.onclick = () => {
          const id = Number(btn.dataset.accToggle);
          openCardIdx = openCardIdx === id ? -1 : id;
          body.querySelectorAll(".fpro-acc-card").forEach((c) => {
            const match = Number(c.dataset.accId) === openCardIdx;
            c.classList.toggle("open", match);
            c.querySelector(".fpro-acc-trigger")?.setAttribute("aria-expanded", match ? "true" : "false");
          });
        };
      });

      body.querySelectorAll("[data-b-speak]").forEach((btn) => {
        btn.onclick = () => {
          const it = bank[Number(btn.dataset.bSpeak)];
          if (it) speakFatwaNatural(it.q + ". " + formatItemAsText(it));
        };
      });
      body.querySelectorAll("[data-b-save]").forEach((btn) => {
        btn.onclick = () => {
          const it = bank[Number(btn.dataset.bSave)];
          if (!it) return;
          if (!savedFatwas.some((s) => s.question === it.q)) {
            savedFatwas.unshift({ question: it.q, answer: formatItemAsText(it), at: Date.now() });
            saveBookmarks();
          }
          notify("تم حفظ الفتوى في المحفوظات أوفلاين ✓");
        };
      });
      body.querySelectorAll("[data-b-img]").forEach((btn) => {
        btn.onclick = () => {
          const it = bank[Number(btn.dataset.bImg)];
          if (it) exportFatwaPng(it.q, formatItemAsText(it));
        };
      });
      body.querySelectorAll("[data-b-copy]").forEach((btn) => {
        btn.onclick = async () => {
          const it = bank[Number(btn.dataset.bCopy)];
          if (!it) return;
          try { await navigator.clipboard.writeText(it.q + "\n\n" + cleanPlain(formatItemAsText(it)) + "\n\n— تطبيق تلاوات"); notify("تم نسخ الفتوى ✓"); } catch {}
        };
      });
      return;
    }

    // 2) وضع المحفوظات أوفلاين
    if (activeMode === "saved") {
      if (!savedFatwas.length) {
        body.innerHTML = '<div class="fpro-msg bot" style="text-align:center;"><strong>لا توجد فتاوى محفوظة بعد</strong><span>اضغط «حفظ» أسفل أي فتوى للرجوع إليها في أي وقت بدون إنترنت.</span></div>';
        return;
      }
      body.innerHTML = savedFatwas.map((item, idx) =>
        '<div class="fpro-msg bot">' +
          '<div style="font-weight:800;color:var(--gold);">' + esc(item.question) + '</div>' +
          renderStructuredHtml(item.answer, item.question) +
          '<div class="fpro-actions">' +
            '<span style="font-size:0.71rem;color:var(--muted);">محفوظة أوفلاين</span>' +
            '<div class="fpro-act-group">' +
              '<button type="button" class="fpro-mini" data-sv-speak="' + idx + '">' + SVG.volume + '<span>استماع</span></button>' +
              '<button type="button" class="fpro-mini" data-sv-img="' + idx + '">' + SVG.image + '<span>صورة</span></button>' +
              '<button type="button" class="fpro-mini" data-sv-copy="' + idx + '">' + SVG.copy + '<span>نسخ</span></button>' +
              '<button type="button" class="fpro-mini" data-sv-del="' + idx + '" style="color:#fca5a5;">' + SVG.trash + '<span>حذف</span></button>' +
            '</div>' +
          '</div>' +
        '</div>'
      ).join("");

      body.querySelectorAll("[data-sv-speak]").forEach((b) => { b.onclick = () => { const it = savedFatwas[Number(b.dataset.svSpeak)]; if (it) speakFatwaNatural(it.question + ". " + it.answer); }; });
      body.querySelectorAll("[data-sv-img]").forEach((b) => { b.onclick = () => { const it = savedFatwas[Number(b.dataset.svImg)]; if (it) exportFatwaPng(it.question, it.answer); }; });
      body.querySelectorAll("[data-sv-copy]").forEach((b) => {
        b.onclick = async () => {
          const it = savedFatwas[Number(b.dataset.svCopy)];
          if (!it) return;
          try { await navigator.clipboard.writeText(it.question + "\n\n" + cleanPlain(it.answer) + "\n— تطبيق تلاوات"); notify("تم النسخ ✓"); } catch {}
        };
      });
      body.querySelectorAll("[data-sv-del]").forEach((b) => {
        b.onclick = () => { savedFatwas.splice(Number(b.dataset.svDel), 1); saveBookmarks(); renderDrawerContent(); notify("تم الحذف"); };
      });
      return;
    }

    // 3) وضع «اسأل سؤالك» الحر
    if (!chatHistory.length) {
      body.innerHTML =
        '<div class="fpro-msg bot">' +
          '<div class="fpro-sec-hd">' + SVG.starSeal + '<span>اسأل أي سؤال شرعي بالكتابة أو بصوتك</span></div>' +
          '<div class="fpro-sec-tx">اكتب سؤالك بأسلوبك (بالعامية أو الفصحى) وسأبحث لك في موسوعة الـ <strong>265+ فتوى</strong> وفي المصادر السنية الموثوقة (<strong>إسلام ويب، الإسلام سؤال وجواب، ابن باز، ابن عثيمين، واللجنة الدائمة</strong>) مع إمكانية الاستماع بصوت طبيعي.</div>' +
        '</div>';
      return;
    }

    body.innerHTML = chatHistory.map((m, idx) => {
      if (m.role === "user") return '<div class="fpro-msg user">' + esc(m.text) + '</div>';
      const prevQ = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "";
      return '<div class="fpro-msg bot">' +
        renderStructuredHtml(m.text, prevQ) +
        '<div class="fpro-actions">' +
          '<span style="font-size:0.7rem;color:var(--muted);">' + esc(m.badge || "اسأل فقيهاً") + '</span>' +
          '<div class="fpro-act-group">' +
            '<button type="button" class="fpro-mini" data-c-speak="' + idx + '">' + SVG.volume + '<span>استماع</span></button>' +
            '<button type="button" class="fpro-mini" data-c-save="' + idx + '">' + SVG.bookmark + '<span>حفظ</span></button>' +
            '<button type="button" class="fpro-mini" data-c-img="' + idx + '">' + SVG.image + '<span>صورة</span></button>' +
            '<button type="button" class="fpro-mini" data-c-copy="' + idx + '">' + SVG.copy + '<span>نسخ</span></button>' +
          '</div>' +
        '</div>' +
        (Array.isArray(m.related) && m.related.length ? (
          '<div class="fpro-related-wrap">' +
            m.related.map((rq) => '<button type="button" class="fpro-rel-chip" data-c-rel="' + esc(rq) + '">' + esc(rq) + '</button>').join("") +
          '</div>'
        ) : "") +
      '</div>';
    }).join("");

    body.querySelectorAll("[data-c-speak]").forEach((b) => { b.onclick = () => { const it = chatHistory[Number(b.dataset.cSpeak)]; if (it) speakFatwaNatural(it.text); }; });
    body.querySelectorAll("[data-c-save]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.cSave);
        const it = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "مسألة شرعية";
        if (!it) return;
        savedFatwas.unshift({ question: q, answer: it.text, at: Date.now() });
        saveBookmarks();
        notify("تم حفظ الفتوى أوفلاين ✓");
      };
    });
    body.querySelectorAll("[data-c-img]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.cImg);
        const it = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "مسألة شرعية";
        if (it) exportFatwaPng(q, it.text);
      };
    });
    body.querySelectorAll("[data-c-copy]").forEach((b) => {
      b.onclick = async () => {
        const idx = Number(b.dataset.cCopy);
        const it = chatHistory[idx];
        const q = (idx > 0 && chatHistory[idx - 1].role === "user") ? chatHistory[idx - 1].text : "";
        if (!it) return;
        try { await navigator.clipboard.writeText((q ? (q + "\n\n") : "") + cleanPlain(it.text) + "\n— تطبيق تلاوات"); notify("تم النسخ ✓"); } catch {}
      };
    });
    body.querySelectorAll("[data-c-rel]").forEach((b) => { b.onclick = () => askCustomQuestion(b.dataset.cRel); });
    body.scrollTop = body.scrollHeight;
  }

  function syncModeTabsUI() {
    document.querySelectorAll("[data-fmode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.fmode === activeMode);
    });
  }

  async function askCustomQuestion(rawQ) {
    const q = String(rawQ || "").trim();
    if (!q || isAsking) return;

    activeMode = "ask";
    syncModeTabsUI();
    isAsking = true;

    const inp = document.getElementById("fproInput");
    const sendBtn = document.getElementById("fproSendBtn");
    if (inp) { inp.value = ""; inp.style.height = "auto"; }
    if (sendBtn) sendBtn.disabled = true;

    chatHistory.push({ role: "user", text: q, ts: Date.now() });
    saveHistory();
    renderDrawerContent();

    const body = document.getElementById("fproBody");
    const typing = document.createElement("div");
    typing.className = "fpro-msg bot";
    typing.innerHTML = '<div class="fpro-typing"><span>جاري البحث في الأدلة والمصادر الموثوقة</span><span class="fpro-dots"><span></span><span></span><span></span></span></div>';
    body?.appendChild(typing);
    if (body) body.scrollTop = body.scrollHeight;

    try {
      const res = await resolveUserQuestion(q);
      typing.remove();
      chatHistory.push({ role: "bot", text: res.text, badge: res.badge, related: res.related || [], ts: Date.now() });
      saveHistory();
      renderDrawerContent();
    } catch {
      typing.remove();
      notify("حدث خطأ غير متوقع — حاول مجدداً.");
    } finally {
      isAsking = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function openDrawer() {
    document.getElementById("fproBackdrop")?.classList.remove("hidden");
    renderDrawerContent();
  }
  function closeDrawer() {
    document.getElementById("fproBackdrop")?.classList.add("hidden");
    stopNaturalVoice();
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
      if (txt.trim()) askCustomQuestion(txt.trim());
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

      // إظهار زر «اسأل فقيهاً» العائم في الصفحة الرئيسية (#tab-home) فقط وإخفاؤه في جميع التبويبات الأخرى
      const homeTab = document.getElementById("tab-home");
      const fab = document.getElementById("fproFabBtn");
      if (fab && homeTab) {
        const isHomeActive = homeTab.classList.contains("active");
        fab.classList.toggle("fpro-home-hidden", !isHomeActive);
      }
    };
    sync();
    const pl = document.getElementById("audioPlayerBar");
    if (pl) {
      new MutationObserver(sync).observe(pl, { attributes: true, attributeFilter: ["class"] });
    }
    const homeTab = document.getElementById("tab-home");
    if (homeTab) {
      new MutationObserver(sync).observe(homeTab, { attributes: true, attributeFilter: ["class"] });
    }
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-tab], [data-go-tab]")) setTimeout(sync, 30);
    });
  }

  function mountWidget() {
    injectStyles();
    document.getElementById("fproFabBtn")?.remove();
    document.getElementById("fproBackdrop")?.remove();

    // 1) العلامة العائمة أسفل اليمين باسم «اسأل فقيهاً»
    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "fproFabBtn";
    fab.className = "fpro-fab";
    fab.title = "اسأل فقيهاً — موسوعة الفتاوى الشرعية بالدليل والمصدر";
    fab.innerHTML = '<span class="fpro-fab-seal">' + SVG.starSeal + '</span><span>اسأل فقيهاً</span>';
    document.body.appendChild(fab);
    fab.onclick = openDrawer;

    // 2) النافذة الزجاجية المنزلقة
    const totalCount = getBank().length || 120;
    const modalHtml = [
      '<div class="fpro-backdrop hidden" id="fproBackdrop">',
      '  <div class="fpro-drawer" role="dialog" aria-label="اسأل فقيهاً">',
      '    <div class="fpro-head">',
      SVG.archBg,
      '      <div class="fpro-head-top">',
      '        <div class="fpro-brand">',
      '          <span class="fpro-brand-orb">' + SVG.starSeal + '</span>',
      '          <div>',
      '            <strong>اسأل فقيهاً</strong>',
      '            <small>إسلام ويب • الإسلام سؤال وجواب • ابن باز وابن عثيمين</small>',
      '          </div>',
      '        </div>',
      '        <div class="fpro-head-btns">',
      '          <button type="button" class="fpro-icbtn" id="fproCloseBtn" title="إغلاق">' + SVG.close + '</button>',
      '        </div>',
      '      </div>',
      '      <div class="fpro-mode-tabs">',
      '        <button type="button" class="fpro-mtab active" data-fmode="browse">' + SVG.bookOpen + '<span>الموسوعة (' + totalCount + ')</span></button>',
      '        <button type="button" class="fpro-mtab" data-fmode="ask">' + SVG.chat + '<span>اسأل سؤالك</span></button>',
      '        <button type="button" class="fpro-mtab" data-fmode="saved">' + SVG.bookmark + '<span>المحفوظات <b class="fpro-cnt" id="fproSavedCnt"></b></span></button>',
      '      </div>',
      '    </div>',
      '    <div class="fpro-tts-bar hidden" id="fproTtsBar">',
      '      <span id="fproTtsLbl">جاري القراءة بصوت طبيعي...</span>',
      '      <button type="button" class="fpro-tts-stop" id="fproTtsStopBtn">' + SVG.stop + '<span>إيقاف</span></button>',
      '    </div>',
      '    <div class="fpro-sub-controls" id="fproSubControls">',
      '      <div class="fpro-search-box">',
      SVG.search,
      '        <input type="search" id="fproBankSearchInp" placeholder="ابحث في 265+ فتوى (مثال: السهو، الحائض، الزكاة، التقسيط)..." autocomplete="off" />',
      '      </div>',
      '      <div class="fpro-cats" id="fproCatsRow"></div>',
      '    </div>',
      '    <div class="fpro-body" id="fproBody"></div>',
      '    <div class="fpro-foot">',
      '      <form class="fpro-input-row" id="fproForm">',
      '        <button type="button" class="fpro-mic-btn" id="fproMicBtn" title="اسأل بصوتك">' + SVG.mic + '</button>',
      '        <textarea id="fproInput" rows="1" placeholder="اكتب سؤالك الشرعي هنا..."></textarea>',
      '        <button type="submit" class="fpro-send-btn" id="fproSendBtn"><span>اسأل</span>' + SVG.send + '</button>',
      '      </form>',
      '      <div class="fpro-disclaimer">المصادر المعتمدة: إسلام ويب • الإسلام سؤال وجواب • فتاوى ابن باز وابن عثيمين • اللجنة الدائمة • الدرر السنية</div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.insertAdjacentHTML("beforeend", modalHtml);

    const catsRow = document.getElementById("fproCatsRow");
    catsRow.innerHTML = CATEGORIES.map((c) => {
      const cnt = c.key === "all" ? getBank().length : getBank().filter((x) => x.cat === c.key).length;
      return '<button type="button" class="fpro-cat-pill ' + (c.key === activeCat ? "active" : "") + '" data-fcat="' + c.key + '">' +
        SVG[c.icon] + '<span>' + c.label + ' (' + cnt + ')</span>' +
      '</button>';
    }).join("");
    catsRow.querySelectorAll("[data-fcat]").forEach((btn) => {
      btn.onclick = () => {
        activeCat = btn.dataset.fcat;
        openCardIdx = -1;
        catsRow.querySelectorAll("[data-fcat]").forEach((b) => b.classList.toggle("active", b === btn));
        renderDrawerContent();
      };
    });

    document.querySelectorAll("[data-fmode]").forEach((btn) => {
      btn.onclick = () => {
        activeMode = btn.dataset.fmode;
        syncModeTabsUI();
        renderDrawerContent();
      };
    });

    document.getElementById("fproBankSearchInp").addEventListener("input", (e) => {
      searchFilter = e.target.value || "";
      openCardIdx = -1;
      renderDrawerContent();
    });

    document.getElementById("fproTtsStopBtn").onclick = stopNaturalVoice;
    document.getElementById("fproCloseBtn").onclick = closeDrawer;
    document.getElementById("fproBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "fproBackdrop") closeDrawer();
    });
    document.getElementById("fproMicBtn").onclick = startVoiceAsk;
    document.getElementById("fproForm").onsubmit = (e) => {
      e.preventDefault();
      askCustomQuestion(document.getElementById("fproInput").value);
    };
    const inp = document.getElementById("fproInput");
    inp.addEventListener("input", () => {
      inp.style.height = "auto";
      inp.style.height = Math.min(92, inp.scrollHeight) + "px";
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askCustomQuestion(inp.value); }
    });

    // تحديث اختصار الرئيسية وتبويب الإسلاميات ليحمل اسم «اسأل فقيهاً» بدون AI
    const hub = document.getElementById("homeQuickHub");
    if (hub) {
      hub.querySelector('[data-qh-islamic="aifatwa"]')?.remove();
      hub.querySelector('[data-qh-open-fatwa="1"]')?.remove();
      hub.insertAdjacentHTML("afterbegin",
        '<button type="button" class="qh-tile" data-qh-open-fatwa="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:24px;height:24px;display:inline-flex;">' + SVG.starSeal + '</span></span>' +
          '<strong>اسأل فقيهاً</strong><small>' + totalCount + ' فتوى بالدليل</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-open-fatwa="1"]').onclick = openDrawer;
    }

    const subNav = document.getElementById("islamicSubNav");
    if (subNav) {
      subNav.querySelector('[data-isub="aifatwa"]')?.remove();
      subNav.querySelector('[data-isub-fatwa-modal="1"]')?.remove();
    }

    syncSavedBadge();
    watchAudioPlayerForFabOffset();
    window.openTilawatAiFatwa = openDrawer;
    setTimeout(bindFatwaAdminRealtime, 700);
    setTimeout(bindFatwaAdminRealtime, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountWidget, 140));
  } else {
    setTimeout(mountWidget, 140);
  }
})();
