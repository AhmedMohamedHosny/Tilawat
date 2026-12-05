const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const ENGINE_V62 = String.raw`  // ================= 1. QURANIC PHONETIC NORMALIZATION & FUZZY MATCHER (PRO v62 FAST HADR) =================
  const SMALL_PARTICLES = new Set([
    "في", "من", "عن", "ان", "ما", "لا", "قد", "بل", "او", "ثم", "هو", "هي", "هم",
    "اذ", "لو", "لم", "لن", "يا", "كل", "كم", "به", "له", "لها", "بها", "علي", "الي",
    "ام", "انا", "فهم", "وان", "فان", "وما", "ولا", "فلا", "بما", "لما", "اذا", "و", "ف"
  ]);

  // كلمات قصيرة/موصولة يبتلعها محرك التعرف كثيراً في القراءة السريعة (الحدر) مع الإدغام والإخفاء
  const FAST_SWALLOW_WORDS = new Set([
    "في", "من", "عن", "ان", "ما", "لا", "قد", "بل", "او", "ثم", "هو", "هي", "هم", "هن",
    "اذ", "لو", "لم", "لن", "يا", "كل", "كم", "به", "له", "لها", "بها", "علي", "الي",
    "ام", "انا", "فهم", "وان", "فان", "وما", "ولا", "فلا", "بما", "لما", "اذا", "و", "ف",
    "لهم", "بهم", "فيها", "منها", "منهم", "عنهم", "عليهم", "اليهم", "فيه", "منه", "عنه",
    "عليه", "اليه", "كان", "قال", "فقد", "وقد", "ولقد", "وهو", "فهو", "وهم", "فما", "الا",
    "حتي", "عند", "بعد", "قبل", "غير", "دون", "بين", "مع", "ذلك", "تلك", "هذا", "هذه",
    "الذي", "التي", "الذين", "لقد", "انهم", "انها", "انه", "انك", "عليك", "اليك", "لك", "لكم", "بكم"
  ]);

  const SPLIT_PREFIXES = new Set(["و", "ف", "ب", "ل", "ك", "يا", "ال"]);

  const AR_DIGITS_MAP = {
    "0": "صفر", "1": "واحد", "2": "اثنين", "3": "ثلاثه", "4": "اربعه",
    "5": "خمسه", "6": "سته", "7": "سبعه", "8": "ثمانيه", "9": "تسعه",
    "10": "عشره", "11": "احد عشر", "12": "اثنا عشر", "19": "تسعه عشر",
    "20": "عشرون", "30": "ثلاثون", "40": "اربعون", "50": "خمسون",
    "60": "ستون", "70": "سبعون", "80": "ثمانون", "90": "تسعون",
    "99": "تسع وتسعون", "100": "مايه", "200": "مايتين", "300": "ثلاث مايه",
    "1000": "الف", "2000": "الفين", "3000": "ثلاثه الاف", "5000": "خمسه الاف",
    "50000": "خمسين الف", "100000": "مايه الف"
  };

  const QURAN_EQUIV_MAP = {
    "السموت": "السماوات", "السمات": "السماوات", "سموت": "سماوات", "سمات": "سماوات",
    "الصلوه": "الصلاه", "الزكوه": "الزكاه", "الحيوه": "الحياه",
    "مشكوه": "مشكاه", "الغدوه": "الغداه", "النجوه": "النجاه", "منوه": "مناه",
    "مايه": "ميه", "ميه": "مايه", "سبعه": "سبع", "سبع": "سبعه",
    "ثلاثه": "ثلاث", "ثلاث": "ثلاثه", "اربعه": "اربع", "اربع": "اربعه",
    "خمسه": "خمس", "خمس": "خمسه", "سته": "ست", "ست": "سته",
    "ثمانيه": "ثمان", "ثمان": "ثمانيه", "تسعه": "تسع", "تسع": "تسعه",
    "عشره": "عشر", "عشر": "عشره", "اوليك": "اولائك", "هولا": "هؤلاء",
    "للكن": "لكن", "لاكن": "لكن", "ولكن": "ولاكن", "داود": "داوود", "طاوس": "طاووس",
    "اسحق": "اسحاق", "اسمعيل": "اسماعيل", "ابرهيم": "ابراهيم", "هرون": "هارون",
    "سليمن": "سليمان", "لقمن": "لقمان", "عمرن": "عمران", "الشيطن": "الشيطان",
    "الرحمن": "الرحمان", "سبحن": "سبحان", "يستحي": "يستحيي",
    "هكذا": "هاكذا", "هذا": "هاذا", "هذه": "هاذه", "ذلك": "ذالك", "اله": "الاه"
  };

  const MUQATTAAT_PATTERNS = [
    [/(?:^|\s)كاف\s*هاء?\s*ياء?\s*عين\s*صاد(?=\s|$)/g, " كهيعص"],
    [/(?:^|\s)الف\s*لام\s*ميم\s*صاد(?=\s|$)/g, " المص"],
    [/(?:^|\s)الف\s*لام\s*ميم\s*راء?(?=\s|$)/g, " المر"],
    [/(?:^|\s)الف\s*لام\s*ميم(?=\s|$)/g, " الم"],
    [/(?:^|\s)الام\s*ميم(?=\s|$)/g, " الم"],
    [/(?:^|\s)الف\s*لام\s*راء?(?=\s|$)/g, " الر"],
    [/(?:^|\s)الام\s*راء?(?=\s|$)/g, " الر"],
    [/(?:^|\s)عين\s*سين\s*قاف(?=\s|$)/g, " عسق"],
    [/(?:^|\s)طاء?\s*سين\s*ميم(?=\s|$)/g, " طسم"],
    [/(?:^|\s)طاء?\s*سين(?=\s|$)/g, " طس"],
    [/(?:^|\s)طاء?\s*هاء?(?=\s|$)/g, " طه"],
    [/(?:^|\s)ياء?\s*سين(?=\s|$)/g, " يس"],
    [/(?:^|\s)يسين(?=\s|$)/g, " يس"],
    [/(?:^|\s)حاء?\s*ميم(?=\s|$)/g, " حم"],
    [/(?:^|\s)صاد(?=\s|$)/g, " ص"],
    [/(?:^|\s)قاف(?=\s|$)/g, " ق"],
    [/(?:^|\s)نون(?=\s|$)/g, " ن"]
  ];

  const MUQATTAAT_SET = new Set([
    "الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"
  ]);

  const UNIQUE_MUQATTAAT_SURAH = {
    "يس": 36, "طه": 20, "كهيعص": 19, "المص": 7,
    "المر": 13, "طس": 27, "ص": 38, "ق": 50, "ن": 68, "عسق": 42
  };

  function stripBismillahNorm(normText = "", surahNum = 0, ayahNum = 1) {
    if (surahNum !== 1 && surahNum !== 9 && ayahNum === 1) {
      return normText.replace(/^بسم\s+الله\s+الرحمن\s+الرحيم\s*/, "").trim();
    }
    return normText;
  }

  function stripSpokenIntro(normText = "") {
    return normText
      .replace(/^اعوذ\s+بالله\s+من\s+الشيطان\s+الرجيم\s*/, "")
      .replace(/^بسم\s+الله\s+الرحمن\s+الرحيم\s+/, "")
      .trim();
  }

  function normalizeQuranic(text = "") {
    let t = String(text || "")
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
      .replace(/\b\d+\b/g, (num) => (AR_DIGITS_MAP[num] ? " " + AR_DIGITS_MAP[num] + " " : " "))
      .replace(/\u0648[\u064B-\u0652]?\u0670/g, "ا")
      .replace(/\u0649[\u064B-\u0652]?\u0670/g, "ي")
      .replace(/([هو][\u064B-\u0652\u0670]*)\u06E5/g, "$1")
      .replace(/([هيى][\u064B-\u0652\u0670]*)\u06E6/g, "$1")
      .replace(/\u06E7/g, "ي")
      .replace(/\u06E5/g, "و")
      .replace(/\u06E6/g, "ي")
      .replace(/\u0640\u0654[\u064B-\u0653]?\u0640?[\u0627\u0670]/g, "ا")
      .replace(/\u0640\u0654\u0650/g, "ي")
      .replace(/\u0640\u0654\u064F/g, "و")
      .replace(/\u0640\u0654/g, "ا")
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06ED\u08D3-\u08FF]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ؤا(?=\s|$)/g, "ا")
      .replace(/ءا/g, "ا")
      .replace(/اء/g, "ا")
      .replace(/ءي/g, "ي")
      .replace(/ء/g, "ا")
      .replace(/ا{2,}/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/(^|\s)([وفبك])?الل(?!ه(?:\s|$))/g, "$1$2ال")
      .replace(/[^\u0621-\u064A\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    for (let i = 0; i < MUQATTAAT_PATTERNS.length; i++) {
      t = t.replace(MUQATTAAT_PATTERNS[i][0], MUQATTAAT_PATTERNS[i][1]);
    }
    return t.replace(/\s+/g, " ").trim();
  }

  function toQuranSkeleton(normWord = "") {
    if (!normWord) return "";
    let w = QURAN_EQUIV_MAP[normWord] || normWord;
    if (w.length > 3 && w.endsWith("وا")) w = w.slice(0, -1);
    const prefix = w.startsWith("ال") ? "ال" : w.startsWith("ا") ? "ا" : "";
    const rest = w.slice(prefix.length)
      .replace(/ا/g, "")
      .replace(/ي{2,}/g, "ي")
      .replace(/و{2,}/g, "و");
    return prefix + rest;
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = new Uint16Array(n + 1);
    let curr = new Uint16Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      [prev, curr] = [curr, prev];
    }
    return prev[n];
  }

  function simScore(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const maxLen = Math.max(a.length, b.length);
    return Math.max(0, 1 - levenshtein(a, b) / maxLen);
  }

  function toPhoneticRoot(w = "") {
    return w
      .replace(/[ذظض]/g, "ز")
      .replace(/[ثص]/g, "س")
      .replace(/ط/g, "ت")
      .replace(/ق/g, "ك");
  }

  function quranWordSimilarity(spokenRaw, expectedRaw) {
    const a = normalizeQuranic(spokenRaw);
    const b = normalizeQuranic(expectedRaw);
    if (!a || !b) return 0;
    if (a === b) return 1.0;

    if (QURAN_EQUIV_MAP[a] && QURAN_EQUIV_MAP[a] === b) return 0.98;
    if (QURAN_EQUIV_MAP[b] && QURAN_EQUIV_MAP[b] === a) return 0.98;

    if (a.endsWith("ه") && b.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;
    if (b.endsWith("ه") && a.endsWith("ت") && a.slice(0, -1) === b.slice(0, -1)) return 0.96;

    if (a.length >= 4 && b.length >= 4) {
      if (a.endsWith("ا") && a.slice(0, -1) === b) return 0.92;
      if (b.endsWith("ا") && b.slice(0, -1) === a) return 0.92;
    }

    const sa = toQuranSkeleton(a);
    const sb = toQuranSkeleton(b);
    if (sa === sb && sa.length >= 2) return 0.96;
    if (sa.endsWith("ه") && sb.endsWith("ت") && sa.slice(0, -1) === sb.slice(0, -1)) return 0.94;

    const rawSim = simScore(a, b);
    const skelSim = (sa.length >= 2 && sb.length >= 2) ? simScore(sa, sb) * 0.95 : 0;

    let phonSim = 0;
    if (vhConfig.sensitivity !== "strict") {
      const pa = toPhoneticRoot(sa || a);
      const pb = toPhoneticRoot(sb || b);
      if (pa === pb && pa.length >= 2) phonSim = 0.91;
      else if (pa.length >= 3 && pb.length >= 3) phonSim = simScore(pa, pb) * 0.89;
    }

    return Math.max(rawSim, skelSim, phonSim);
  }

  function getMatchThreshold(sensitivity, wordLen = 4) {
    // 0.71 يرفض الأخطاء الحقيقية (مثل تعملون/تفعلون 0.67 والمؤمنون/المسلمون 0.62) ويقبل كل تنوعات النطق
    let base = sensitivity === "relaxed" ? 0.60 : sensitivity === "strict" ? 0.82 : 0.71;
    if (wordLen <= 3 && sensitivity !== "strict") {
      base = Math.min(base, 0.62);
    }
    return base;
  }

  function isSwallowableFastWord(expNorm) {
    if (!expNorm) return true;
    if (expNorm.length <= 4) return true;
    if (FAST_SWALLOW_WORDS.has(expNorm)) return true;
    return false;
  }

  // ================= 2. HIGH-CLARITY PRE-UNLOCKED ERROR BUZZER & HAPTIC ENGINE =================
  let vhAudioCtx = null;
  let vhErrorWavUrl = null;
  const vhErrorAudioEl = new Audio();
  vhErrorAudioEl.preload = "auto";

  function getErrorAlertWavUrl() {
    if (vhErrorWavUrl) return vhErrorWavUrl;
    try {
      const sampleRate = 22050;
      const durationSec = 0.44;
      const numSamples = Math.floor(sampleRate * durationSec);
      const buffer = new ArrayBuffer(44 + numSamples * 2);
      const view = new DataView(buffer);

      const writeStr = (offset, str) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
      };
      writeStr(0, "RIFF");
      view.setUint32(4, 36 + numSamples * 2, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, "data");
      view.setUint32(40, numSamples * 2, true);

      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        let sample = 0;
        if (t < 0.16) {
          const env = Math.sin((t / 0.16) * Math.PI);
          const f = 370;
          sample = env * (
            0.56 * Math.sin(2 * Math.PI * f * t) +
            0.28 * Math.sin(2 * Math.PI * f * 2 * t) +
            0.14 * Math.sin(2 * Math.PI * f * 3 * t)
          );
        } else if (t >= 0.20 && t < 0.42) {
          const lt = t - 0.20;
          const env = Math.sin((lt / 0.22) * Math.PI);
          const f = 245;
          sample = env * (
            0.62 * Math.sin(2 * Math.PI * f * lt) +
            0.30 * Math.sin(2 * Math.PI * f * 2 * lt) +
            0.15 * Math.sin(2 * Math.PI * f * 3 * lt)
          );
        }
        const clamped = Math.max(-0.98, Math.min(0.98, sample));
        view.setInt16(44 + i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      }

      vhErrorWavUrl = URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
      return vhErrorWavUrl;
    } catch {
      return null;
    }
  }

  function unlockVhAudioAndHaptics() {
    try {
      vhAudioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (vhAudioCtx.state === "suspended") vhAudioCtx.resume();
      const osc = vhAudioCtx.createOscillator();
      const g = vhAudioCtx.createGain();
      g.gain.value = 0.0001;
      osc.connect(g);
      g.connect(vhAudioCtx.destination);
      osc.start();
      osc.stop(vhAudioCtx.currentTime + 0.02);
    } catch {}

    const wavUrl = getErrorAlertWavUrl();
    if (wavUrl) {
      try {
        vhErrorAudioEl.src = wavUrl;
        vhErrorAudioEl.muted = true;
        vhErrorAudioEl.volume = 1.0;
        const p = vhErrorAudioEl.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            vhErrorAudioEl.pause();
            vhErrorAudioEl.currentTime = 0;
            vhErrorAudioEl.muted = false;
          }).catch(() => {
            vhErrorAudioEl.muted = false;
          });
        } else {
          vhErrorAudioEl.muted = false;
        }
      } catch {}
    }
  }

  function triggerStrongErrorVibration() {
    try {
      if ("vibrate" in navigator) navigator.vibrate([150, 65, 220]);
    } catch {}
  }

  function playVhTone(type = "error") {
    if (type === "error") triggerStrongErrorVibration();
    if (!vhConfig.soundAlert) return;

    if (type === "error") {
      const wavUrl = getErrorAlertWavUrl();
      if (wavUrl) {
        try {
          if (vhErrorAudioEl.src !== wavUrl) vhErrorAudioEl.src = wavUrl;
          vhErrorAudioEl.muted = false;
          vhErrorAudioEl.volume = 1.0;
          vhErrorAudioEl.currentTime = 0;
          vhErrorAudioEl.play().catch(() => {});
        } catch {}
      }
    }

    try {
      vhAudioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const playSynth = () => {
        const now = vhAudioCtx.currentTime;
        const osc = vhAudioCtx.createOscillator();
        const gain = vhAudioCtx.createGain();

        if (type === "error") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(370, now);
          osc.frequency.setValueAtTime(245, now + 0.18);
          gain.gain.setValueAtTime(0.45, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          osc.connect(gain);
          gain.connect(vhAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.43);
        } else if (type === "locate" || type === "reroute") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.16);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(gain);
          gain.connect(vhAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        } else if (type === "page_done") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.setValueAtTime(880, now + 0.12);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(gain);
          gain.connect(vhAudioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.30);
        }
      };

      if (vhAudioCtx.state === "suspended") {
        vhAudioCtx.resume().then(playSynth).catch(() => {});
      } else {
        playSynth();
      }
    } catch {}
  }

  // ================= 3. STATE (PRO v62 FAST HADR + MUTASHABIHAT ENGINE) =================
  const SpeechRecClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  const vhConfig = {
    hideMode: "all",
    sensitivity: "balanced",
    lang: "ar-SA",
    soundAlert: true,
    autoTurnPage: true,
    silenceAutoHint: true,
    silenceTimeoutMs: 10500,
    silenceWhisper: true,
    voiceCommands: true
  };

  let vhActive = false;
  let vhListening = false;
  let vhIsSpeaking = false;
  let vhPausedForAudio = false;
  let vhTransitioningPage = false;
  let vhLocatingMode = false;
  let vhRecognition = null;
  let vhRestartTimer = null;

  let vhPageWords = [];
  let vhCursorIdx = 0;
  let vhUtteranceStartCursor = 0;
  let vhLastAlertedWid = "";
  let vhLastAlertTs = 0;
  let vhPendingInterimErr = null;
  let vhWakeLock = null;

  let vhLastActivityTs = 0;
  let vhSilenceCheckTimer = null;
  let vhWhisperAudio = new Audio();
  vhWhisperAudio.crossOrigin = "anonymous";
  let vhGuideAudio = new Audio();

  let vhSessionStats = {
    startedAt: 0,
    correctWords: 0,
    hintedWords: 0,
    mistakes: []
  };

  let vhLastFinalResultIdx = 0;
  let vhLastFinalHash = "";
  let vhLastFinalTs = 0;
  let vhSameWordFailWid = "";
  let vhSameWordFailCount = 0;
  let vhLocateBuffer = [];
  let vhSearchCache = null;
  let vhLocateAmbiguityMsg = "";
  let vhLocateBusy = false;
  let vhLastLocateKey = "";
  let vhConsecutiveMismatches = 0;
  let vhTrailingPrefix = "";
  let vhRecentMatchedNorms = [];
  let vhWordsMatchedSinceLock = 0;
  let vhRerouteBusy = false;
  let vhCarryOverTokens = [];
  let vhProcessQueue = Promise.resolve();

  function enqueueVhTask(fn) {
    vhProcessQueue = vhProcessQueue.then(fn).catch(() => {});
    return vhProcessQueue;
  }

  async function acquireVhWakeLock() {
    try {
      if ("wakeLock" in navigator && !vhWakeLock) {
        vhWakeLock = await navigator.wakeLock.request("screen");
        vhWakeLock.addEventListener("release", () => { vhWakeLock = null; });
      }
    } catch {}
  }

  function releaseVhWakeLock() {
    try { vhWakeLock?.release(); } catch {}
    vhWakeLock = null;
  }

  document.addEventListener("visibilitychange", () => {
    if (vhActive && document.visibilityState === "visible") acquireVhWakeLock();
  });

  // ================= 4. INJECT ULTRA-CLEAN PILL & REPORT MODAL =================
  const VH_HTML = [
    '<div class="vh-live-dock hidden" id="vhLiveDock">',
    '  <button type="button" class="vh-mic-btn" id="vhMicToggleBtn" title="إيقاف مؤقت / استكمال">',
    '    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>',
    '  </button>',
    '  <div class="vh-pill-center">',
    '    <div class="vh-pill-top-line">',
    '      <span class="vh-status-title" id="vhStatusTitle">اقرأ من أي آية...</span>',
    '    </div>',
    '    <div class="vh-transcript-strip" id="vhTranscriptStrip">ابدأ التلاوة بصوت واضح...</div>',
    '  </div>',
    '  <div class="vh-pill-actions">',
    '    <button type="button" class="vh-icon-circle" id="vhHintBtn" title="تلميح الكلمة الحالية">',
    '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
    '    </button>',
    '    <button type="button" class="vh-icon-circle" id="vhRelocateBtn" title="الانتقال لقراءة آية أخرى">',
    '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    '    </button>',
    '    <button type="button" class="vh-icon-circle end-btn" id="vhFinishBtn" title="إنهاء وعرض التقرير">',
    '      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    '    </button>',
    '  </div>',
    '</div>',
    '<div class="modal-backdrop center-modal hidden" id="vhReportModal">',
    '  <div class="sheet-card" style="max-height:86vh;">',
    '    <div class="sheet-head">',
    '      <div class="sheet-head-title">',
    '        <div><h3>تقرير المراجعة الصوتية</h3><div id="vhReportSub" style="font-size:11px; color:var(--ui-muted);">ملخص أدائك في هذه الجلسة</div></div>',
    '      </div>',
    '      <button type="button" class="ctrl-round-btn" id="closeVhReportBtn">✕</button>',
    '    </div>',
    '    <div class="vh-score-ring" id="vhReportRing" style="--vh-pct:100;">',
    '      <div class="vh-score-ring-inner"><strong id="vhReportPct">100%</strong><span style="font-size:10.5px; color:var(--ui-muted);">الدقة</span></div>',
    '    </div>',
    '    <div class="vh-report-stats">',
    '      <div class="vh-stat-box"><strong id="vhRepCorrect" style="color:#6ee7b7;">0</strong><span>كلمات صحيحة</span></div>',
    '      <div class="vh-stat-box"><strong id="vhRepMistakes" style="color:#fca5a5;">0</strong><span>أخطاء مسجلة</span></div>',
    '      <div class="vh-stat-box"><strong id="vhRepDuration" style="color:var(--gold);">00:00</strong><span>مدة المراجعة</span></div>',
    '    </div>',
    '    <div class="sheet-scroll" id="vhReportMistakesList" style="max-height:220px;"></div>',
    '    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">',
    '      <button type="button" class="primary-cta" id="vhRestartAgainBtn">بدء مراجعة جديدة</button>',
    '      <button type="button" class="jump-tool-btn" id="vhCloseReportDoneBtn" style="padding:10px;">إغلاق</button>',
    '    </div>',
    '  </div>',
    '</div>'
  ].join("");

  document.body.insertAdjacentHTML("beforeend", VH_HTML);

  // ================= 5. ONE-TAP DIRECT START ENTRY BUTTONS =================
  function mountVoiceHifzEntryButtons() {
    const drawerScroll = document.querySelector("#proToolsDrawerModal .sheet-scroll");
    if (drawerScroll && !document.getElementById("drawerVoiceHifzItem")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pro-drawer-item";
      btn.id = "drawerVoiceHifzItem";
      btn.innerHTML =
        '<div class="pro-drawer-icon" style="background:rgba(16,185,129,0.16); border-color:rgba(16,185,129,0.45); color:#6ee7b7;">🎙️</div>' +
        '<div class="pro-drawer-text"><span class="pro-drawer-title">المراجعة بالتلاوة الصوتية</span><span class="pro-drawer-sub">ابدأ فوراً بضغطة واحدة من أي آية في المصحف</span></div>' +
        '<span class="pro-drawer-pill" id="drawerVoiceHifzPill">بدء ◀</span>';
      drawerScroll.prepend(btn);
      btn.addEventListener("click", () => {
        document.getElementById("proToolsDrawerModal")?.classList.add("hidden");
        if (vhActive) finishVoiceHifzSession(true);
        else startVoiceHifzSession();
      });
    }

    const hifzTopRight = document.querySelector("#hifzControlBar .hifz-bar-top > div:last-child");
    if (hifzTopRight && !document.getElementById("hifzSwitchToVoiceBtn")) {
      const vBtn = document.createElement("button");
      vBtn.type = "button";
      vBtn.className = "jump-tool-btn primary";
      vBtn.id = "hifzSwitchToVoiceBtn";
      vBtn.style.cssText = "padding:4px 10px; font-size:11px;";
      vBtn.innerHTML = "<span>🎙️ تسميع بالصوت</span>";
      hifzTopRight.insertBefore(vBtn, hifzTopRight.firstChild);
      vBtn.addEventListener("click", () => {
        if (typeof setHifzModeActive === "function") setHifzModeActive(false);
        startVoiceHifzSession();
      });
    }

    const toolsStrip = document.querySelector(".header-tools-strip");
    if (!drawerScroll && toolsStrip && !document.getElementById("vhHeaderFallbackBtn")) {
      const fb = document.createElement("button");
      fb.type = "button";
      fb.className = "header-chip-btn";
      fb.id = "vhHeaderFallbackBtn";
      fb.title = "المراجعة بالتلاوة الصوتية";
      fb.innerHTML = "<span>🎙️ صوتي</span>";
      toolsStrip.appendChild(fb);
      fb.addEventListener("click", () => {
        if (vhActive) finishVoiceHifzSession(true);
        else startVoiceHifzSession();
      });
    }
  }

  mountVoiceHifzEntryButtons();
  setTimeout(mountVoiceHifzEntryButtons, 300);

  // ================= 6 & 7. UI SYNC, PAGE WORDS & SMART SILENCE MONITOR =================
  const vhLiveDock = document.getElementById("vhLiveDock");
  const vhReportModal = document.getElementById("vhReportModal");

  const SVG_MIC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>';
  const SVG_PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';

  const WAQF_NEVER_WORD = new Set(["ج", "م", "ط", "ز", "س", "ع", "قف", "وقف", "سكته", "سكت"]);
  const WAQF_UNVOWELLED = new Set(["صل", "صلي", "قل", "قلي", "لا"]);
  let vhPageHasAudio = false;

  function isNonSpokenWordEl(el, pageHasAudio = false) {
    if (!el) return true;
    if (el.dataset.wend === "1" || el.dataset.wtype === "pause" || el.dataset.wtype === "end") return true;

    const raw = String(el.dataset.wtext || "").trim();
    const norm = normalizeQuranic(raw);
    if (!norm) return true;
    if (raw.includes("ے") && norm.length <= 3) return true;
    if (WAQF_NEVER_WORD.has(norm)) return true;

    const vkey = el.dataset.vkey || "";
    if ((norm === "ص" && vkey !== "38:1") ||
        (norm === "ق" && vkey !== "50:1") ||
        (norm === "ن" && vkey !== "68:1")) {
      return true;
    }

    const hasHarakat = /[\u064B-\u0652]/.test(raw);
    if (WAQF_UNVOWELLED.has(norm) && (!hasHarakat || (pageHasAudio && !el.dataset.waudio))) {
      return true;
    }
    if (pageHasAudio && !el.dataset.waudio && !hasHarakat && norm.length <= 4) {
      return true;
    }
    return false;
  }

  function collectCurrentPageWords(pageOverride = null) {
    const p = pageOverride ?? (typeof currentPage !== "undefined" ? currentPage : 1);
    const pageEl = document.getElementById("mpage_" + p);
    if (!pageEl) return [];
    const allNodes = Array.from(pageEl.querySelectorAll('.qcf-word:not([data-wend="1"])'));
    vhPageHasAudio = allNodes.some((n) => Boolean(n.dataset.waudio));
    const validWords = [];
    for (const el of allNodes) {
      if (isNonSpokenWordEl(el, vhPageHasAudio)) {
        el.classList.add("vh-symbol");
        continue;
      }
      el.classList.remove("vh-symbol");
      validWords.push(el);
    }
    return validWords;
  }

  async function waitForPageWordsReady(targetPage, timeoutMs = 3000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const words = collectCurrentPageWords(targetPage);
      if (words.length > 0) return words;
      await new Promise((r) => setTimeout(r, 60));
    }
    return collectCurrentPageWords(targetPage);
  }

  function clearVhWordClasses(scope = document, includeSymbols = false) {
    scope.querySelectorAll(".qcf-word").forEach((el) => {
      el.classList.remove("vh-cursor", "vh-correct", "vh-hinted", "vh-error", "vh-error-shown");
      if (includeSymbols) el.classList.remove("vh-symbol");
    });
  }

  function updateCursorHighlight() {
    document.querySelectorAll(".qcf-word.vh-cursor").forEach((el) => el.classList.remove("vh-cursor"));
    if (!vhActive || vhLocatingMode || vhTransitioningPage) return;
    const target = vhPageWords[vhCursorIdx];
    if (target) target.classList.add("vh-cursor");
    syncDockHeaderUI();
  }

  function syncDockHeaderUI() {
    const statusEl = document.getElementById("vhStatusTitle");
    const micBtn = document.getElementById("vhMicToggleBtn");
    const drawerPill = document.getElementById("drawerVoiceHifzPill");

    if (drawerPill) drawerPill.textContent = vhActive ? "نشط (إنهاء)" : "بدء ◀";

    vhLiveDock.classList.toggle("is-listening", vhListening && !vhLocatingMode);
    vhLiveDock.classList.toggle("is-locating", vhListening && vhLocatingMode);
    micBtn.classList.toggle("listening", vhListening && !vhLocatingMode);
    micBtn.classList.toggle("locating", vhListening && vhLocatingMode);
    micBtn.innerHTML = vhListening ? SVG_MIC_ICON : SVG_PLAY_ICON;

    if (vhTransitioningPage) {
      statusEl.textContent = "جاري الانتقال للصفحة التالية...";
      return;
    }

    if (!vhListening) {
      statusEl.textContent = vhPausedForAudio ? "تنبيه..." : "متوقف مؤقتاً (اضغط للاستكمال)";
      return;
    }

    if (vhLocatingMode) {
      statusEl.textContent = vhLocateAmbiguityMsg || "اقرأ من أي آية في المصحف...";
      return;
    }

    const curWord = vhPageWords[vhCursorIdx];
    if (curWord?.dataset.vkey) {
      const [sNum, aNum] = curWord.dataset.vkey.split(":").map(Number);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === sNum) : null;
      statusEl.textContent = "سورة " + (sObj ? sObj.name : sNum) + " • آية " + aNum + " (ص " + currentPage + ")";
    } else {
      statusEl.textContent = "صفحة " + currentPage + " • جاري الاستماع...";
    }
  }

  function startSilenceMonitor() {
    stopSilenceMonitor();
    vhLastActivityTs = Date.now();
    vhSilenceCheckTimer = setInterval(() => {
      if (!vhActive || !vhListening || vhIsSpeaking || vhPausedForAudio || vhTransitioningPage || vhLocatingMode) return;
      if (Date.now() - vhLastActivityTs < vhConfig.silenceTimeoutMs) return;

      const cur = vhPageWords[vhCursorIdx];
      if (!cur) return;

      vhLastActivityTs = Date.now();
      revealHintWord(cur, vhConfig.silenceWhisper);
    }, 600);
  }

  function stopSilenceMonitor() {
    if (vhSilenceCheckTimer) {
      clearInterval(vhSilenceCheckTimer);
      vhSilenceCheckTimer = null;
    }
    try { vhWhisperAudio.pause(); } catch {}
  }

  function revealHintWord(wordEl, withWhisper = false) {
    if (!wordEl || vhTransitioningPage) return;
    wordEl.classList.remove("vh-cursor", "vh-error");
    wordEl.classList.add("vh-hinted");
    vhSessionStats.hintedWords++;
    const normExp = normalizeQuranic(wordEl.dataset.wtext || "");
    if (normExp) {
      vhRecentMatchedNorms.push(normExp);
      if (vhRecentMatchedNorms.length > 16) vhRecentMatchedNorms.shift();
    }
    vhCursorIdx++;
    vhUtteranceStartCursor = vhCursorIdx;
    vhConsecutiveMismatches = 0;

    if (withWhisper && wordEl.dataset.waudio) {
      vhPausedForAudio = true;
      stopSpeechEngine();
      vhWhisperAudio.src = "https://audio.qurancdn.com/" + wordEl.dataset.waudio;
      vhWhisperAudio.volume = 0.78;
      const resumeMic = () => {
        if (vhActive && !vhTransitioningPage) {
          vhPausedForAudio = false;
          vhLastActivityTs = Date.now();
          startSpeechEngine();
        }
      };
      vhWhisperAudio.onended = resumeMic;
      vhWhisperAudio.onerror = resumeMic;
      vhWhisperAudio.play().catch(resumeMic);
    }

    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
    else updateCursorHighlight();
  }

  // ================= 8. SMART AUTO-LOCATE + POST-LOCK MUTASHABIHAT AUTO-SWITCH =================
  function buildVhSearchCache(idxData) {
    if (vhSearchCache && vhSearchCache.length === idxData.length) return vhSearchCache;
    vhSearchCache = idxData.map((item) => {
      const norm = stripBismillahNorm(normalizeQuranic(item.t), item.s, item.a);
      const words = norm ? norm.split(" ").filter(Boolean) : [];
      const skels = words.map(toQuranSkeleton);
      const phons = skels.map(toPhoneticRoot);
      return { s: item.s, a: item.a, p: item.p, words, skels, phons };
    });
    return vhSearchCache;
  }

  function locateTokensMatch(sSkel, sPhon, aSkel, aPhon) {
    if (!sSkel || !aSkel) return false;
    if (sSkel === aSkel) return true;
    if (sPhon === aPhon && sPhon.length >= 2) return true;
    if (Math.abs(sSkel.length - aSkel.length) > 2) return false;
    return sSkel.length >= 3 && simScore(sSkel, aSkel) >= 0.74;
  }

  function peekNextCacheTok(cache, aIdx, tIdx, surahNum) {
    if (tIdx + 1 < cache[aIdx].words.length) return { aIdx, tIdx: tIdx + 1 };
    let nextA = aIdx + 1;
    while (nextA < cache.length && cache[nextA].s === surahNum) {
      if (cache[nextA].words.length > 0) return { aIdx: nextA, tIdx: 0 };
      nextA++;
    }
    return null;
  }

  function matchAcrossAyahs(cache, startAyahIdx, startTokIdx, sWords, sSkels, sPhons, sStart) {
    const startSurah = cache[startAyahIdx].s;
    let aIdx = startAyahIdx;
    let tIdx = startTokIdx;
    let sPtr = sStart;
    let matched = 0;
    let mismatches = 0;
    let lastAyahIdx = startAyahIdx;
    let lastTokEnd = startTokIdx;

    while (sPtr < sSkels.length) {
      if (tIdx >= cache[aIdx].words.length) {
        let nextA = aIdx + 1;
        while (nextA < cache.length && cache[nextA].s === startSurah && !cache[nextA].words.length) {
          nextA++;
        }
        if (nextA >= cache.length || cache[nextA].s !== startSurah) break;
        aIdx = nextA;
        tIdx = 0;
      }

      const aSkel = cache[aIdx].skels[tIdx];
      const aPhon = cache[aIdx].phons[tIdx];

      if (locateTokensMatch(sSkels[sPtr], sPhons[sPtr], aSkel, aPhon)) {
        matched++;
        sPtr++;
        tIdx++;
        lastAyahIdx = aIdx;
        lastTokEnd = tIdx;
        continue;
      }

      if (sPtr + 1 < sSkels.length) {
        const mSkel = toQuranSkeleton(sWords[sPtr] + sWords[sPtr + 1]);
        const mPhon = toPhoneticRoot(mSkel);
        if (locateTokensMatch(mSkel, mPhon, aSkel, aPhon)) {
          matched++;
          sPtr += 2;
          tIdx++;
          lastAyahIdx = aIdx;
          lastTokEnd = tIdx;
          continue;
        }
      }

      const nextTok = peekNextCacheTok(cache, aIdx, tIdx, startSurah);
      if (nextTok) {
        const mergedA = toQuranSkeleton(cache[aIdx].words[tIdx] + cache[nextTok.aIdx].words[nextTok.tIdx]);
        const mergedAPhon = toPhoneticRoot(mergedA);
        if (locateTokensMatch(sSkels[sPtr], sPhons[sPtr], mergedA, mergedAPhon)) {
          matched++;
          sPtr++;
          aIdx = nextTok.aIdx;
          tIdx = nextTok.tIdx + 1;
          lastAyahIdx = aIdx;
          lastTokEnd = tIdx;
          continue;
        }

        if (matched >= 2 && mismatches === 0 && sPtr + 1 < sSkels.length) {
          const nSkel = cache[nextTok.aIdx].skels[nextTok.tIdx];
          const nPhon = cache[nextTok.aIdx].phons[nextTok.tIdx];
          if (locateTokensMatch(sSkels[sPtr + 1], sPhons[sPtr + 1], nSkel, nPhon)) {
            mismatches = 1;
            sPtr++;
            aIdx = nextTok.aIdx;
            tIdx = nextTok.tIdx;
            continue;
          }
        }
      }

      break;
    }

    return {
      startAyahIdx,
      startTokIdx,
      endAyahIdx: lastAyahIdx,
      endTokIdx: lastTokEnd,
      matched,
      mismatches,
      sPtr
    };
  }

  function formatMutashabihatStatus(candidates, cache) {
    const surahNames = [];
    const seen = new Set();
    for (const c of candidates) {
      const sNum = cache[c.startAyahIdx].s;
      if (seen.has(sNum)) continue;
      seen.add(sNum);
      const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((x) => x.n === sNum) : null;
      surahNames.push(sObj ? sObj.name : String(sNum));
    }

    if (surahNames.length === 1) {
      return "متشابهات (" + candidates.length + " مواضع في سورة " + surahNames[0] + ") — أكمل للتحديد...";
    }
    const preview = surahNames.slice(0, 3).join("، ");
    const extra = surahNames.length > 3 ? "..." : "";
    return "متشابهات (" + candidates.length + " مواضع: " + preview + extra + ") — أكمل للتحديد...";
  }

  function findFullIndexMatches(cache, words, minNeeded, allowStartShift = true) {
    const sSkels = words.map(toQuranSkeleton);
    const sPhons = sSkels.map(toPhoneticRoot);
    const maxStartShift = allowStartShift ? Math.max(0, words.length - minNeeded) : 0;

    for (let sStart = 0; sStart <= maxStartShift; sStart++) {
      const neededFromHere = words.length - sStart;
      if (neededFromHere < minNeeded) break;

      const firstSkel = sSkels[sStart];
      const firstPhon = sPhons[sStart];
      const hits = [];

      for (let i = 0; i < cache.length; i++) {
        const item = cache[i];
        const len = item.words.length;
        for (let pos = 0; pos < len; pos++) {
          if (!locateTokensMatch(firstSkel, firstPhon, item.skels[pos], item.phons[pos])) continue;
          const res = matchAcrossAyahs(cache, i, pos, words, sSkels, sPhons, sStart);
          if (res.sPtr === words.length && res.matched >= minNeeded) {
            hits.push(res);
          }
        }
      }

      if (hits.length > 0) {
        const uniqueMap = new Map();
        for (const c of hits) {
          const key = c.startAyahIdx + ":" + c.startTokIdx;
          const prev = uniqueMap.get(key);
          if (!prev || c.mismatches < prev.mismatches || (c.mismatches === prev.mismatches && c.matched > prev.matched)) {
            uniqueMap.set(key, c);
          }
        }
        const deduped = Array.from(uniqueMap.values());
        const minMis = Math.min(...deduped.map((c) => c.mismatches));
        const closeList = deduped.filter((c) => c.mismatches <= minMis + (words.length <= 4 ? 1 : 0));
        const bestStrict = deduped.filter((c) => c.mismatches === minMis);
        return { bestStrict, closeList, minMis };
      }
    }
    return { bestStrict: [], closeList: [], minMis: 99 };
  }

  async function tryAutoLocateAyah(spokenWords, isFinal = false) {
    if (vhTransitioningPage || vhLocateBusy) return false;

    const cleanedStr = stripSpokenIntro(spokenWords.join(" "));
    const cleanWords = cleanedStr ? cleanedStr.split(" ").filter(Boolean) : spokenWords;
    if (!cleanWords.length) return false;

    const locateKey = (isFinal ? "F:" : "I:") + cleanWords.join(" ");
    if (locateKey === vhLastLocateKey) return false;
    vhLastLocateKey = locateKey;

    const firstUniqueSurah = UNIQUE_MUQATTAAT_SURAH[cleanWords[0]] || 0;
    if (firstUniqueSurah && cleanWords.length === 1 && isFinal) {
      const targetPage = (typeof SURAH_START_PAGES !== "undefined" && SURAH_START_PAGES[firstUniqueSurah - 1])
        ? SURAH_START_PAGES[firstUniqueSurah - 1]
        : 1;
      const item = { s: firstUniqueSurah, a: 1, p: targetPage };
      await jumpAndLockToTarget(item, 0, item, 1, false);
      return true;
    }

    const hasMuqattaah = cleanWords.some((w) => MUQATTAAT_SET.has(w));
    const minNeeded = isFinal ? (hasMuqattaah ? 2 : 3) : (hasMuqattaah ? 3 : 4);
    if (cleanWords.length < minNeeded) return false;

    vhLocateBusy = true;
    try {
      const idxData = typeof ensureFullSearchIndex === "function" ? await ensureFullSearchIndex() : null;

      if (!Array.isArray(idxData) || !idxData.length) {
        const pageWordsNow = collectCurrentPageWords();
        if (pageWordsNow.length < minNeeded) return false;
        const localHits = [];
        for (let i = 0; i <= pageWordsNow.length - cleanWords.length; i++) {
          let ok = true;
          for (let k = 0; k < cleanWords.length; k++) {
            if (quranWordSimilarity(cleanWords[k], pageWordsNow[i + k].dataset.wtext || "") < 0.74) {
              ok = false;
              break;
            }
          }
          if (ok) localHits.push(i);
        }
        if (localHits.length === 1) {
          vhPageWords = pageWordsNow;
          const startIdx = localHits[0];
          vhRecentMatchedNorms = [];
          for (let k = 0; k < cleanWords.length; k++) {
            vhPageWords[startIdx + k].classList.add("vh-correct");
            vhSessionStats.correctWords++;
            const wn = normalizeQuranic(vhPageWords[startIdx + k].dataset.wtext || "");
            if (wn) vhRecentMatchedNorms.push(wn);
          }
          vhCursorIdx = Math.min(vhPageWords.length, startIdx + cleanWords.length);
          vhUtteranceStartCursor = vhCursorIdx;
          vhWordsMatchedSinceLock = cleanWords.length;
          vhLocatingMode = false;
          vhLocateAmbiguityMsg = "";
          vhLocateBuffer = [];
          playVhTone("locate");
          updateCursorHighlight();
          if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
          return true;
        }
        if (localHits.length > 1) {
          vhLocateAmbiguityMsg = "متشابهات (" + localHits.length + " مواضع في الصفحة) — أكمل للتحديد...";
          syncDockHeaderUI();
        }
        return false;
      }

      const cache = buildVhSearchCache(idxData);
      const { bestStrict, closeList, minMis } = findFullIndexMatches(cache, cleanWords, minNeeded, true);
      if (!bestStrict.length) return false;

      if (bestStrict.length === 1 && (closeList.length === 1 || (isFinal && minMis === 0 && cleanWords.length >= 4))) {
        const win = bestStrict[0];
        if (!isFinal && (win.mismatches > 0 || win.matched < 4)) return false;
        await jumpAndLockToTarget(cache[win.startAyahIdx], win.startTokIdx, cache[win.endAyahIdx], win.endTokIdx, false);
        return true;
      }

      const displayList = closeList.length > 1 ? closeList : bestStrict;
      const maxMatched = Math.max(...bestStrict.map((c) => c.matched));
      if (maxMatched < 18) {
        vhLocateAmbiguityMsg = formatMutashabihatStatus(displayList, cache);
        syncDockHeaderUI();
        return false;
      }

      const onCurPage = bestStrict.find((c) => cache[c.startAyahIdx].p === currentPage);
      const pick = onCurPage || bestStrict[0];
      await jumpAndLockToTarget(cache[pick.startAyahIdx], pick.startTokIdx, cache[pick.endAyahIdx], pick.endTokIdx, false);
      return true;
    } finally {
      vhLocateBusy = false;
    }
  }

  async function tryMutashabihaReroute(remainingWords) {
    if (vhRerouteBusy || vhTransitioningPage || !remainingWords.length) return false;
    const curEl = vhPageWords[vhCursorIdx];
    if (!curEl || !vhRecentMatchedNorms.length) return false;

    const [curS, curA] = (curEl.dataset.vkey || "0:0").split(":").map(Number);
    vhRerouteBusy = true;
    try {
      const idxData = typeof ensureFullSearchIndex === "function" ? await ensureFullSearchIndex() : null;
      if (!Array.isArray(idxData) || !idxData.length) return false;
      const cache = buildVhSearchCache(idxData);

      const prefixWindow = vhRecentMatchedNorms.slice(-7);
      const tailNew = remainingWords.slice(0, 6);
      if (prefixWindow.length + tailNew.length < 4) return false;

      for (let prefLen = Math.min(6, prefixWindow.length); prefLen >= 2; prefLen--) {
        const probe = prefixWindow.slice(-prefLen).concat(tailNew);
        if (probe.length < 4) continue;
        const { bestStrict } = findFullIndexMatches(cache, probe, probe.length, false);
        if (!bestStrict.length) continue;

        const siblings = bestStrict.filter((c) => {
          const endItem = cache[c.endAyahIdx];
          const sameSpot = endItem.s === curS && Math.abs(endItem.a - curA) <= 1;
          return !sameSpot && c.mismatches === 0;
        });

        if (siblings.length === 1) {
          const win = siblings[0];
          await jumpAndLockToTarget(cache[win.startAyahIdx], win.startTokIdx, cache[win.endAyahIdx], win.endTokIdx, true);
          return true;
        }
        if (siblings.length > 1 && vhWordsMatchedSinceLock <= 12) {
          const stripEl = document.getElementById("vhTranscriptStrip");
          if (stripEl) stripEl.textContent = formatMutashabihatStatus(siblings, cache);
          vhRecentMatchedNorms = vhRecentMatchedNorms.concat(tailNew).slice(-16);
          return "WAIT_SIBLING";
        }
      }
      return false;
    } finally {
      vhRerouteBusy = false;
    }
  }

  async function jumpAndLockToTarget(startItem, startTokIdx, endItem, endTokIdx, isReroute = false) {
    const targetItem = endItem || startItem;
    const sObj = typeof SURAHS !== "undefined" ? SURAHS.find((s) => s.n === targetItem.s) : null;

    vhTransitioningPage = true;
    vhLocatingMode = false;
    vhLocateAmbiguityMsg = "";
    vhLocateBuffer = [];
    vhLastLocateKey = "";
    vhTrailingPrefix = "";
    playVhTone(isReroute ? "reroute" : "locate");
    const prefixIcon = isReroute ? "🔄 تم التحويل للمتشابهة: سورة " : "📍 سورة ";
    showToast(prefixIcon + (sObj ? sObj.name : targetItem.s) + " • الآية " + targetItem.a + " (صفحة " + targetItem.p + ")");

    const targetPage = targetItem.p;
    if (Number(targetPage) !== Number(currentPage) && typeof openMushafAtPage === "function") {
      stopSpeechEngine();
      await openMushafAtPage(targetPage);
    }

    vhPageWords = await waitForPageWordsReady(targetPage);
    clearVhWordClasses();

    const endVKey = targetItem.s + ":" + targetItem.a;
    const endAyahFirstIdx = vhPageWords.findIndex((el) => el.dataset.vkey === endVKey);

    vhRecentMatchedNorms = [];
    if (endAyahFirstIdx >= 0) {
      const cursorTarget = Math.min(vhPageWords.length, endAyahFirstIdx + Math.max(1, endTokIdx));
      let revealStart = endAyahFirstIdx;

      if (startItem.p === targetPage) {
        const startVKey = startItem.s + ":" + startItem.a;
        const startAyahFirstIdx = vhPageWords.findIndex((el) => el.dataset.vkey === startVKey);
        if (startAyahFirstIdx >= 0) {
          revealStart = Math.min(cursorTarget, startAyahFirstIdx + Math.max(0, startTokIdx));
        }
      } else {
        revealStart = 0;
      }

      for (let k = revealStart; k < cursorTarget; k++) {
        vhPageWords[k].classList.add("vh-correct");
        if (!isReroute) vhSessionStats.correctWords++;
        const wn = normalizeQuranic(vhPageWords[k].dataset.wtext || "");
        if (wn) vhRecentMatchedNorms.push(wn);
      }
      if (vhRecentMatchedNorms.length > 16) vhRecentMatchedNorms = vhRecentMatchedNorms.slice(-16);
      vhCursorIdx = cursorTarget;
      vhWordsMatchedSinceLock = Math.max(1, cursorTarget - revealStart);
    } else {
      vhCursorIdx = 0;
      vhWordsMatchedSinceLock = 0;
    }

    vhUtteranceStartCursor = vhCursorIdx;
    vhConsecutiveMismatches = 0;
    vhSameWordFailWid = "";
    vhSameWordFailCount = 0;
    vhTransitioningPage = false;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
    if (vhActive && !vhListening) startSpeechEngine();
    if (vhCursorIdx >= vhPageWords.length) handlePageCompleted([]);
  }

  // ================= 9. ULTRA-FAST HADR STREAMING & ZERO-FREEZE MATCHING ENGINE =================
  function recordMistakeToMushafBank(wordEl) {
    if (!wordEl) return;
    try {
      const wid = wordEl.dataset.wid;
      const vkey = wordEl.dataset.vkey || "1:1";
      const [sNum, aNum] = vkey.split(":").map(Number);
      const sObj = SURAHS.find((s) => s.n === sNum);
      const vObj = typeof versesByKey !== "undefined" ? versesByKey.get(vkey) : null;
      const pageNum = Number(wordEl.closest(".mushaf-page")?.dataset.page || currentPage);

      if (typeof hifzMistakes !== "undefined" && Array.isArray(hifzMistakes)) {
        if (!hifzMistakes.some((m) => m.wid === wid)) {
          hifzMistakes.unshift({
            wid, vkey, surah: sNum, surahName: sObj ? sObj.name : "",
            ayah: aNum, page: pageNum, wordText: wordEl.dataset.wtext || "كلمة",
            ayahSnippet: vObj ? vObj.text.slice(0, 80) : "", at: Date.now()
          });
          if (typeof saveHifzMistakes === "function") saveHifzMistakes();
        }
      }
    } catch {}
  }

  async function handlePageCompleted(leftoverTokens = []) {
    if (vhTransitioningPage || !vhActive) return;
    playVhTone("page_done");

    if (vhConfig.autoTurnPage && currentPage < 604 && typeof openMushafAtPage === "function") {
      vhTransitioningPage = true;
      vhCarryOverTokens = Array.isArray(leftoverTokens) ? leftoverTokens.slice(0, 12) : [];
      const nextP = currentPage + 1;
      syncDockHeaderUI();
      showToast("أحسنت! أتممت صفحة " + currentPage + " — جاري الانتقال لصفحة " + nextP + " ✓");

      stopSpeechEngine();
      await openMushafAtPage(nextP);

      vhPageWords = await waitForPageWordsReady(nextP);
      clearVhWordClasses();
      vhCursorIdx = 0;
      vhUtteranceStartCursor = 0;
      vhConsecutiveMismatches = 0;
      vhLastAlertedWid = "";
      vhTrailingPrefix = "";
      vhTransitioningPage = false;
      vhLastActivityTs = Date.now();

      updateCursorHighlight();

      // استكمال الكلمات الزائدة من نفس النَفَس على أول الصفحة الجديدة فوراً بدون توقف
      if (vhCarryOverTokens.length && vhActive) {
        const carry = vhCarryOverTokens;
        vhCarryOverTokens = [];
        await processSpokenTokens(carry, false, []);
      }

      if (vhActive && !vhListening) startSpeechEngine();
    } else {
      showToast("ما شاء الله! أتممت الصفحة " + currentPage + " بالكامل ✓");
      finishVoiceHifzSession(true);
    }
  }

  function triggerInstantMistakeAlert(wordEl, heardPhrase) {
    if (!wordEl || vhTransitioningPage) return;
    const now = Date.now();
    const wid = wordEl.dataset.wid || "";
    if (wid === vhLastAlertedWid && (now - vhLastAlertTs) < 1500) return;
    vhLastAlertedWid = wid;
    vhLastAlertTs = now;

    const expectedText = wordEl.dataset.wtext || "";
    const vkey = wordEl.dataset.vkey || "1:1";
    const [sNum, aNum] = vkey.split(":").map(Number);
    const sObj = SURAHS.find((s) => s.n === sNum);

    playVhTone("error");
    wordEl.classList.remove("vh-cursor");
    wordEl.classList.add("vh-error");
    vhLiveDock.classList.add("is-error-flash");
    setTimeout(() => vhLiveDock.classList.remove("is-error-flash"), 950);

    const stripEl = document.getElementById("vhTranscriptStrip");
    if (stripEl) {
      stripEl.textContent = "✕ خطأ: " + (heardPhrase || "أعد الكلمة") + " — أعد القراءة أو اضغط تلميح";
    }

    const mistakeObj = {
      wid, vkey, surah: sNum, surahName: sObj ? sObj.name : String(sNum),
      ayah: aNum, page: currentPage, expectedWord: expectedText, heardWord: heardPhrase || "—"
    };
    if (!vhSessionStats.mistakes.some((m) => m.wid === wid)) {
      vhSessionStats.mistakes.push(mistakeObj);
    }
    recordMistakeToMushafBank(wordEl);

    vhUtteranceStartCursor = vhCursorIdx;
    vhLastActivityTs = Date.now();
    setTimeout(() => {
      if (!vhActive || vhTransitioningPage) return;
      wordEl.classList.remove("vh-error");
      updateCursorHighlight();
    }, 950);
  }

  function checkAndRunVoiceCommand(normPhrase, expectedWordNorm) {
    if (!vhConfig.voiceCommands || !normPhrase) return false;
    if (expectedWordNorm && simScore(normPhrase, expectedWordNorm) >= 0.75) return false;

    if (normPhrase === "تلميح" || normPhrase === "افتح الكلمه" || normPhrase === "الكلمه التاليه") {
      const cur = vhPageWords[vhCursorIdx];
      if (cur && !vhLocatingMode) revealHintWord(cur, vhConfig.silenceWhisper);
      return true;
    }
    if (normPhrase === "اعد الايه" || normPhrase === "اسمع الايه" || normPhrase === "اقرا الايه") {
      const cur = vhPageWords[vhCursorIdx] || vhPageWords[Math.max(0, vhCursorIdx - 1)];
      if (cur?.dataset.vkey) playGuideAyahForKey(cur.dataset.vkey, true);
      return true;
    }
    if (normPhrase === "توقف" || normPhrase === "ايقاف" || normPhrase === "خلاص" || normPhrase === "انهاء") {
      finishVoiceHifzSession(true);
      return true;
    }
    return false;
  }

  // قص متقدم بالمرساة الثنائية: مقاوم لتعديل جوجل للكلمات القديمة أثناء القراءة السريعة المتصلة
  function stripAlreadyMatchedPrefix(finalNormTokens) {
    if (vhCursorIdx <= vhUtteranceStartCursor || !finalNormTokens.length) return finalNormTokens;
    const curEl = vhPageWords[vhCursorIdx];
    const nextEl = vhCursorIdx + 1 < vhPageWords.length ? vhPageWords[vhCursorIdx + 1] : null;

    // 0) البحث المباشر عن مرساة ثنائية تطابق (الكلمة الحالية + الكلمة التالية) في أي موضع بالجملة
    if (curEl && nextEl && finalNormTokens.length >= 2) {
      for (let t = 0; t < finalNormTokens.length - 1; t++) {
        if (quranWordSimilarity(finalNormTokens[t], curEl.dataset.wtext || "") >= 0.74 &&
            quranWordSimilarity(finalNormTokens[t + 1], nextEl.dataset.wtext || "") >= 0.74) {
          return finalNormTokens.slice(t);
        }
      }
    }

    if (curEl) {
      const curSim = quranWordSimilarity(finalNormTokens[0], curEl.dataset.wtext || "");
      if (curSim >= 0.72) {
        if (finalNormTokens.length === 1) {
          const prevText = vhPageWords[vhCursorIdx - 1]?.dataset.wtext || "";
          if (quranWordSimilarity(finalNormTokens[0], prevText) < 0.72) return finalNormTokens;
        } else if (nextEl && quranWordSimilarity(finalNormTokens[1], nextEl.dataset.wtext || "") >= 0.72) {
          return finalNormTokens;
        }
      }
    }

    const windowStart = Math.max(vhUtteranceStartCursor, vhCursorIdx - 14);
    const matchedWindow = vhPageWords.slice(windowStart, vhCursorIdx);
    const mLen = matchedWindow.length;
    if (!mLen) return finalNormTokens;

    // 1) البحث العكسي من آخر كلمة تم كشفها (أو قبلها بواحدة لو شوش جوجل الأخيرة)
    for (let t = finalNormTokens.length - 1; t >= 0; t--) {
      const lastExp = matchedWindow[mLen - 1].dataset.wtext || "";
      if (quranWordSimilarity(finalNormTokens[t], lastExp) >= 0.64) {
        if (mLen === 1 || t === 0) return finalNormTokens.slice(t + 1);
        if (quranWordSimilarity(finalNormTokens[t - 1], matchedWindow[mLen - 2].dataset.wtext || "") >= 0.62) {
          return finalNormTokens.slice(t + 1);
        }
        if (mLen >= 3 && quranWordSimilarity(finalNormTokens[t - 1], matchedWindow[mLen - 3].dataset.wtext || "") >= 0.65) {
          return finalNormTokens.slice(t + 1);
        }
      }
      if (t > 0 && quranWordSimilarity(finalNormTokens[t - 1] + finalNormTokens[t], lastExp) >= 0.65) {
        return finalNormTokens.slice(t + 1);
      }
    }

    // 2) البحث عن بداية الكلمة الحالية المنتظرة داخل الجملة
    if (curEl) {
      for (let t = 1; t < Math.min(finalNormTokens.length, mLen + 4); t++) {
        if (quranWordSimilarity(finalNormTokens[t], curEl.dataset.wtext || "") >= 0.76) {
          return finalNormTokens.slice(t);
        }
      }
    }

    // 3) مطابقة أمامية مرنة
    let tIdx = 0, wIdx = 0, lastConsumedT = -1;
    while (tIdx < finalNormTokens.length && wIdx < mLen) {
      const tok = finalNormTokens[tIdx];
      let foundW = -1;
      for (let look = wIdx; look < Math.min(mLen, wIdx + 5); look++) {
        if (quranWordSimilarity(tok, matchedWindow[look].dataset.wtext || "") >= 0.62) {
          foundW = look;
          break;
        }
      }
      if (foundW >= 0) { lastConsumedT = tIdx; wIdx = foundW + 1; tIdx++; continue; }
      if (tIdx + 1 < finalNormTokens.length &&
        quranWordSimilarity(tok + finalNormTokens[tIdx + 1], matchedWindow[wIdx].dataset.wtext || "") >= 0.62) {
        lastConsumedT = tIdx + 1; wIdx++; tIdx += 2; continue;
      }
      tIdx++;
    }
    return lastConsumedT >= 0 ? finalNormTokens.slice(lastConsumedT + 1) : finalNormTokens;
  }

  function pickBestTranscriptAlternative(res) {
    const primary = (res[0]?.transcript || "").trim();
    if (!res || res.length <= 1 || vhLocatingMode || !vhPageWords.length) return primary;

    const upcoming = vhPageWords.slice(vhCursorIdx, vhCursorIdx + 10).map((el) => el.dataset.wtext || "");
    if (!upcoming.length) return primary;

    let bestText = primary;
    let bestScore = -1;
    const altCount = Math.min(5, res.length);

    for (let a = 0; a < altCount; a++) {
      const cand = (res[a]?.transcript || "").trim();
      const toks = normalizeQuranic(cand).split(" ").filter(Boolean);
      if (!toks.length) continue;

      let score = 0;
      let wPtr = 0;
      for (let t = 0; t < toks.length; t++) {
        for (let look = wPtr; look < Math.min(upcoming.length, wPtr + 3); look++) {
          const sc = quranWordSimilarity(toks[t], upcoming[look]);
          if (sc >= 0.68) {
            score += sc;
            wPtr = look + 1;
            break;
          }
        }
      }
      score -= a * 0.012;
      if (score > bestScore) {
        bestScore = score;
        bestText = cand;
      }
    }
    return bestText;
  }

  function extractResultAlternatives(res) {
    const out = [];
    if (!res) return out;
    const count = Math.min(5, res.length);
    for (let a = 0; a < count; a++) {
      const norm = normalizeQuranic(res[a]?.transcript || "");
      if (norm) out.push(norm.split(" ").filter(Boolean));
    }
    return out;
  }

  function matchesUnconsumedAlternative(unconsumedAlts, expectedText, threshold) {
    if (!unconsumedAlts || !unconsumedAlts.length) return false;
    for (const toks of unconsumedAlts) {
      const limit = Math.min(toks.length, 6);
      for (let t = 0; t < limit; t++) {
        if (quranWordSimilarity(toks[t], expectedText) >= threshold) return true;
        if (t + 1 < limit && quranWordSimilarity(toks[t] + toks[t + 1], expectedText) >= threshold) return true;
      }
    }
    return false;
  }

  async function processSpokenTokens(rawWords, isFinal, unconsumedAlts = []) {
    if (!vhActive || vhPausedForAudio || vhTransitioningPage || !rawWords.length) return;
    vhLastActivityTs = Date.now();

    const normalizedPhrase = normalizeQuranic(rawWords.join(" "));
    let normWords = normalizedPhrase ? normalizedPhrase.split(" ").filter(Boolean) : [];
    if (!normWords.length) return;

    if (isFinal && normWords.length <= 3) {
      const curExpNorm = normalizeQuranic(vhPageWords[vhCursorIdx]?.dataset.wtext || "");
      if (checkAndRunVoiceCommand(normWords.join(" "), curExpNorm)) return;
    }

    if (vhLocatingMode) {
      if (isFinal) {
        vhLocateBuffer = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-24);
        await tryAutoLocateAyah(vhLocateBuffer, true);
      } else {
        const tempBuf = normalizeQuranic(vhLocateBuffer.concat(normWords).join(" ")).split(" ").filter(Boolean).slice(-24);
        await tryAutoLocateAyah(tempBuf, false);
      }
      return;
    }

    if (!vhPageWords.length) {
      vhPageWords = collectCurrentPageWords();
      if (!vhPageWords.length) return;
    }

    if (vhTrailingPrefix && normWords.length) {
      const curExpForPref = vhPageWords[vhCursorIdx]?.dataset.wtext || "";
      if (quranWordSimilarity(vhTrailingPrefix + normWords[0], curExpForPref) >= 0.72) {
        normWords[0] = vhTrailingPrefix + normWords[0];
      }
      vhTrailingPrefix = "";
    }

    const firstExpNorm = normalizeQuranic(vhPageWords[vhCursorIdx]?.dataset.wtext || "");
    if (firstExpNorm !== "بسم") {
      const withoutIntro = stripSpokenIntro(normWords.join(" "));
      if (!withoutIntro) return;
      normWords = withoutIntro.split(" ").filter(Boolean);
    }

    let i = 0;

    while (i < normWords.length && vhCursorIdx < vhPageWords.length) {
      const spk = normWords[i];
      const curEl = vhPageWords[vhCursorIdx];
      const expText = curEl.dataset.wtext || "";
      const expNorm = normalizeQuranic(expText);
      const threshold = getMatchThreshold(vhConfig.sensitivity, expNorm.length);

      // 1) مطابقة مباشرة
      if (quranWordSimilarity(spk, expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 2) دمج كلمتين منطوقتين في كلمة عثمانية واحدة (يا أيها = يأيها، و الذين = والذين)
      if (i + 1 < normWords.length && quranWordSimilarity(spk + normWords[i + 1], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i += 2;
        continue;
      }

      // 3) دمج 3 كلمات منطوقة في كلمة عثمانية واحدة (يا ابن أم = يبنؤم)
      if (i + 2 < normWords.length &&
        quranWordSimilarity(spk + normWords[i + 1] + normWords[i + 2], expText) >= threshold) {
        markCursorWordCorrect(curEl);
        i += 3;
        continue;
      }

      // 4) دمج كلمتين عثمانيتين في كلمة منطوقة واحدة (من ما = مما، من ربهم = مربهم)
      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const mergedExp = expNorm + normalizeQuranic(nextEl.dataset.wtext || "");
        if (quranWordSimilarity(spk, mergedExp) >= threshold) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      // 4.5) فحص بدائل جوجل الخمسة فوراً (حتى أثناء القراءة السريعة interim بدون انتظار الوقف!)
      if (matchesUnconsumedAlternative(unconsumedAlts, expText, threshold)) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 5) تمرير الحروف والأدوات القصيرة جداً إذا طابقت الكلمة التي تليها
      if (vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if ((SMALL_PARTICLES.has(expNorm) || expNorm.length <= 2) &&
          quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.76) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      // 5.5) محرك الحدر السريع (يعمل في interim و final):
      // إذا ابتلع جوجل كلمة قصيرة/موصولة أثناء القراءة السريعة وطابقت الكلمتان التاليتان تماماً -> واصل فوراً بلا توقف!
      if (isSwallowableFastWord(expNorm) &&
          vhCursorIdx + 2 < vhPageWords.length &&
          i + 1 < normWords.length) {
        const next1 = vhPageWords[vhCursorIdx + 1];
        const next2 = vhPageWords[vhCursorIdx + 2];
        if (quranWordSimilarity(spk, next1.dataset.wtext || "") >= 0.78 &&
            quranWordSimilarity(normWords[i + 1], next2.dataset.wtext || "") >= 0.78) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(next1);
          markCursorWordCorrect(next2);
          i += 2;
          continue;
        }
      }

      // 5.6) محرك الملاحقة السريعة (يعمل في interim و final):
      // إذا شوش جوجل على كلمة واحدة وسط قراءة سريعة متصلة وطابقت الكلمتان التاليتان تماماً -> لا تجمّد المؤشر!
      if (vhCursorIdx + 2 < vhPageWords.length && i + 2 < normWords.length) {
        const next1 = vhPageWords[vhCursorIdx + 1];
        const next2 = vhPageWords[vhCursorIdx + 2];
        const n1Ok = quranWordSimilarity(normWords[i + 1], next1.dataset.wtext || "") >= 0.76;
        const n2Ok = quranWordSimilarity(normWords[i + 2], next2.dataset.wtext || "") >= 0.76;
        if (n1Ok && n2Ok) {
          // تشويش صوتي بسيط في الحدر: نقبلها ونسرّع المؤشر فوراً
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(next1);
          markCursorWordCorrect(next2);
          i += 3;
          continue;
        }
        // حالة تقسيم جوجل كلمة واحدة سريعة إلى رمزين مشوشين قبل كلمتين صحيحتين
        if (i + 3 < normWords.length &&
            quranWordSimilarity(normWords[i + 2], next1.dataset.wtext || "") >= 0.78 &&
            quranWordSimilarity(normWords[i + 3], next2.dataset.wtext || "") >= 0.78) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(next1);
          markCursorWordCorrect(next2);
          i += 4;
          continue;
        }
      }

      // 6) تجاهل إعادة الكلمات السابقة في نفس النَفَس (حتى 10 كلمات للخلف لمنع أي تجميد بسبب إعادة إرسال أندرويد)
      if (vhCursorIdx > 0) {
        const backLimit = Math.min(isFinal ? 8 : 10, vhCursorIdx);
        let isBreathRepeat = false;
        for (let back = 1; back <= backLimit; back++) {
          if (quranWordSimilarity(spk, vhPageWords[vhCursorIdx - back].dataset.wtext || "") >= 0.72) {
            isBreathRepeat = true;
            break;
          }
        }
        if (isBreathRepeat) {
          i++;
          continue;
        }
      }

      // 6.5) تخطي تلقائي لأي رمز وقف غير منطوق بمجرد نطق الكلمة التي تليه
      if (vhPageHasAudio && !curEl.dataset.waudio && vhCursorIdx + 1 < vhPageWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        if (quranWordSimilarity(spk, nextEl.dataset.wtext || "") >= 0.72) {
          curEl.classList.remove("vh-cursor", "vh-error");
          curEl.classList.add("vh-symbol");
          vhCursorIdx++;
          markCursorWordCorrect(nextEl);
          i++;
          continue;
        }
      }

      if (SPLIT_PREFIXES.has(spk) && i === normWords.length - 1) {
        vhTrailingPrefix = spk;
        i++;
        continue;
      }

      // في النتائج المؤقتة (أثناء الكلام): نكتشف ونكشف كل الصحيح بأقصى سرعة ولا نطلق صوت خطأ قبل استقرار الجملة
      if (!isFinal) {
        i++;
        continue;
      }

      // 7.5) إذا كانت الكلمة الحالية زائدة/تشويشاً والكلمة التي تليها في كلامك تطابق الكلمة المطلوبة تماماً -> تجاهل التشويش وتابع!
      if (i + 1 < normWords.length) {
        if (quranWordSimilarity(normWords[i + 1], expText) >= threshold) {
          i++;
          continue;
        }
        if (i + 2 < normWords.length && quranWordSimilarity(normWords[i + 1] + normWords[i + 2], expText) >= threshold) {
          i++;
          continue;
        }
      }

      // 8) تعافي لكلمة واحدة وسط جملة سريعة نهائية مع تطابق واضح للكلمة التالية وتشابه جزئي للحالية
      if (vhCursorIdx + 1 < vhPageWords.length && i + 1 < normWords.length) {
        const nextEl = vhPageWords[vhCursorIdx + 1];
        const nextMatches =
          quranWordSimilarity(normWords[i + 1], nextEl.dataset.wtext || "") >= 0.76 ||
          (i + 2 < normWords.length && quranWordSimilarity(normWords[i + 1] + normWords[i + 2], nextEl.dataset.wtext || "") >= 0.76);
        const partialCur = quranWordSimilarity(spk, expText) >= 0.45;
        if (nextMatches && partialCur) {
          markCursorWordCorrect(curEl);
          markCursorWordCorrect(nextEl);
          i += 2;
          continue;
        }
      }

      // 8.5) فحص التحويل الذكي للمتشابهات قبل إطلاق صوت الخطأ
      const remainingSlice = normWords.slice(i);
      const rerouteRes = await tryMutashabihaReroute(remainingSlice);
      if (rerouteRes === true || rerouteRes === "WAIT_SIBLING") {
        return;
      }

      // 9) منع التعليق اللانهائي على كلمة عاجز محرك جوجل عن فهمها
      const curWid = curEl.dataset.wid || String(vhCursorIdx);
      if (vhSameWordFailWid === curWid && vhSameWordFailCount >= 2 && quranWordSimilarity(spk, expText) >= 0.45) {
        markCursorWordCorrect(curEl);
        i++;
        continue;
      }

      // 10) كشف الخطأ الحقيقي مع صوت الخطأ المميز والاهتزاز
      const skippedToNext = vhCursorIdx + 1 < vhPageWords.length &&
        quranWordSimilarity(spk, vhPageWords[vhCursorIdx + 1].dataset.wtext || "") >= 0.80;

      const isRealMismatch = skippedToNext || spk.length >= 3 || vhConsecutiveMismatches >= 2;
      if (isRealMismatch) {
        if (vhSameWordFailWid === curWid) vhSameWordFailCount++;
        else {
          vhSameWordFailWid = curWid;
          vhSameWordFailCount = 1;
        }

        if (vhSameWordFailCount >= 3) {
          vhSameWordFailWid = "";
          vhSameWordFailCount = 0;
          revealHintWord(curEl, false);
          i++;
          continue;
        }

        vhConsecutiveMismatches = 0;
        const errLabel = skippedToNext ? ("تخطّيت كلمة (نطقت: " + spk + ")") : spk;
        triggerInstantMistakeAlert(curEl, errLabel);
        return;
      } else {
        vhConsecutiveMismatches++;
      }

      i++;
    }

    if (vhCursorIdx >= vhPageWords.length && vhPageWords.length > 0) {
      const leftover = normWords.slice(i);
      await handlePageCompleted(leftover);
    }
  }

  function markCursorWordCorrect(wordEl) {
    wordEl.classList.remove("vh-cursor", "vh-error");
    wordEl.classList.add("vh-correct");
    vhSessionStats.correctWords++;
    const normExp = normalizeQuranic(wordEl.dataset.wtext || "");
    if (normExp) {
      vhRecentMatchedNorms.push(normExp);
      if (vhRecentMatchedNorms.length > 16) vhRecentMatchedNorms.shift();
    }
    vhCursorIdx++;
    vhWordsMatchedSinceLock++;
    vhConsecutiveMismatches = 0;
    vhPendingInterimErr = null;
    vhSameWordFailWid = "";
    vhSameWordFailCount = 0;
    vhLastActivityTs = Date.now();
    updateCursorHighlight();
  }

  // ================= 10. SERIALIZED WEB SPEECH ENGINE (FAST HADR + 5 ALTERNATIVES) =================
  function startSpeechEngine() {
    if (!SpeechRecClass || !vhActive || vhPausedForAudio || vhTransitioningPage) return;
    stopSpeechEngine();

    try {
      const rec = new SpeechRecClass();
      rec.lang = vhConfig.lang || "ar-SA";
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 5;

      vhRecognition = rec;
      vhLastFinalResultIdx = 0;
      vhUtteranceStartCursor = vhCursorIdx;

      rec.onstart = () => {
        vhListening = true;
        vhLastFinalResultIdx = 0;
        vhUtteranceStartCursor = vhCursorIdx;
        syncDockHeaderUI();
      };
      rec.onsoundstart = () => { vhIsSpeaking = true; vhLastActivityTs = Date.now(); };
      rec.onspeechstart = () => { vhIsSpeaking = true; vhLastActivityTs = Date.now(); };
      rec.onspeechend = () => { vhIsSpeaking = false; vhLastActivityTs = Date.now(); };
      rec.onsoundend = () => { vhIsSpeaking = false; };

      rec.onresult = (event) => {
        if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
        vhLastActivityTs = Date.now();

        const newFinalResults = [];
        const interimResList = [];

        for (let r = vhLastFinalResultIdx; r < event.results.length; r++) {
          const res = event.results[r];
          if (res.isFinal) {
            newFinalResults.push(res);
            vhLastFinalResultIdx = r + 1;
          } else {
            interimResList.push(res);
          }
        }

        const lastRes = event.results[event.results.length - 1];
        const stripEl = document.getElementById("vhTranscriptStrip");
        if (stripEl && lastRes?.[0]?.transcript) {
          const lastWords = lastRes[0].transcript.trim().split(/\s+/).slice(-7).join(" ");
          stripEl.textContent = "« " + lastWords + " »";
        }

        // تنفيذ تسلسلي صارم يمنع أي تداخل بين النتائج المتلاحقة أثناء التسميع السريع
        enqueueVhTask(async () => {
          if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;

          for (const res of newFinalResults) {
            if (!vhActive || vhPausedForAudio || vhTransitioningPage) break;
            const alts = extractResultAlternatives(res);
            const bestTxt = pickBestTranscriptAlternative(res);
            const rawTokens = bestTxt ? bestTxt.split(/\s+/).filter(Boolean) : [];
            if (!rawTokens.length) continue;

            const hash = normalizeQuranic(bestTxt);
            const now = Date.now();
            if (hash && hash === vhLastFinalHash && (now - vhLastFinalTs) < 1600) {
              continue;
            }
            vhLastFinalHash = hash;
            vhLastFinalTs = now;

            if (vhLocatingMode) {
              await processSpokenTokens(rawTokens, true, alts);
            } else {
              const normFinals = normalizeQuranic(rawTokens.join(" ")).split(" ").filter(Boolean);
              const unconsumedFinals = stripAlreadyMatchedPrefix(normFinals);
              const unconsumedAlts = alts
                .map((toks) => stripAlreadyMatchedPrefix(toks))
                .filter((toks) => toks.length > 0);
              vhUtteranceStartCursor = vhCursorIdx;
              if (unconsumedFinals.length > 0) {
                await processSpokenTokens(unconsumedFinals, true, unconsumedAlts);
                vhUtteranceStartCursor = vhCursorIdx;
              }
            }
          }

          if (interimResList.length && !vhPausedForAudio && !vhTransitioningPage) {
            const lastInterim = interimResList[interimResList.length - 1];
            const interimText = interimResList
              .map((res) => pickBestTranscriptAlternative(res))
              .join(" ")
              .trim();
            if (interimText) {
              const normInterim = normalizeQuranic(interimText).split(" ").filter(Boolean);
              const freshInterim = vhLocatingMode ? normInterim : stripAlreadyMatchedPrefix(normInterim);
              const interimAlts = extractResultAlternatives(lastInterim)
                .map((toks) => (vhLocatingMode ? toks : stripAlreadyMatchedPrefix(toks)))
                .filter((toks) => toks.length > 0);
              if (freshInterim.length > 0) {
                await processSpokenTokens(freshInterim, false, interimAlts);
              }
            }
          }
        });
      };

      rec.onerror = (event) => {
        const err = event.error;
        if (err === "not-allowed" || err === "service-not-allowed") {
          vhListening = false;
          vhIsSpeaking = false;
          syncDockHeaderUI();
          showToast("يرجى السماح بصلاحية المايكروفون لتشغيل المراجعة الصوتية.");
        }
      };

      rec.onend = () => {
        vhListening = false;
        vhIsSpeaking = false;
        syncDockHeaderUI();
        if (vhActive && !vhPausedForAudio && !vhTransitioningPage && vhRecognition === rec) {
          clearTimeout(vhRestartTimer);
          vhRestartTimer = setTimeout(() => {
            if (vhActive && !vhPausedForAudio && !vhTransitioningPage) startSpeechEngine();
          }, 180);
        }
      };

      rec.start();
    } catch {
      vhListening = false;
      vhIsSpeaking = false;
      syncDockHeaderUI();
    }
  }

  function stopSpeechEngine() {
    clearTimeout(vhRestartTimer);
    vhRestartTimer = null;
    vhListening = false;
    vhIsSpeaking = false;
    if (vhRecognition) {
      const r = vhRecognition;
      vhRecognition = null;
      try { r.onend = null; r.stop(); } catch {}
    }
    syncDockHeaderUI();
  }

  // ================= 11 & 12. ONE-TAP START, FINISH, REPORT & SWIPE SUPPORT =================
  function startVoiceHifzSession() {
    if (!SpeechRecClass) {
      if (typeof showToast === "function") {
        showToast("متصفحك الحالي لا يدعم التعرف الصوتي — افتح التطبيق على Chrome أو Edge أو Safari.");
      }
      return;
    }

    unlockVhAudioAndHaptics();
    acquireVhWakeLock();
    vhPendingInterimErr = null;
    if (typeof stopAudio === "function") stopAudio();
    if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
      setHifzModeActive(false);
    }

    vhActive = true;
    vhPausedForAudio = false;
    vhTransitioningPage = false;
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhLocatingMode = true;
    vhLocateBuffer = [];
    vhRecentMatchedNorms = [];
    vhWordsMatchedSinceLock = 0;
    vhTrailingPrefix = "";
    vhCarryOverTokens = [];
    vhLastFinalHash = "";
    vhConsecutiveMismatches = 0;
    vhLastAlertedWid = "";

    vhSessionStats = {
      startedAt: Date.now(),
      correctWords: 0,
      hintedWords: 0,
      mistakes: []
    };

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-drill-only", "vh-keep-first");
    appEl.classList.add("vh-active", "controls-hidden");

    clearVhWordClasses();
    vhPageWords = collectCurrentPageWords();
    vhCursorIdx = 0;
    vhUtteranceStartCursor = 0;

    if (typeof ensureFullSearchIndex === "function") ensureFullSearchIndex();

    vhLiveDock.classList.remove("hidden");
    document.getElementById("vhTranscriptStrip").textContent = "اقرأ من أي آية في المصحف...";

    syncDockHeaderUI();
    startSpeechEngine();
    if (vhConfig.silenceAutoHint) startSilenceMonitor();
  }

  function finishVoiceHifzSession(showReport = true) {
    const hadSession = vhActive;
    vhActive = false;
    vhPausedForAudio = false;
    vhTransitioningPage = false;
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhLocatingMode = false;
    vhCarryOverTokens = [];
    stopSilenceMonitor();
    releaseVhWakeLock();
    vhPendingInterimErr = null;
    stopSpeechEngine();
    vhGuideAudio.pause();

    const appEl = document.getElementById("mushafApp");
    appEl.classList.remove("vh-active", "vh-keep-first", "vh-drill-only", "controls-hidden");
    vhLiveDock.classList.add("hidden");
    clearVhWordClasses(document, true);
    syncDockHeaderUI();

    if (showReport && hadSession && (vhSessionStats.correctWords > 0 || vhSessionStats.mistakes.length > 0)) {
      openVhReportModal();
    }
  }

  function openVhReportModal() {
    const totalAttempts = vhSessionStats.correctWords + vhSessionStats.mistakes.length;
    const pct = totalAttempts > 0 ? Math.round((vhSessionStats.correctWords / totalAttempts) * 100) : 100;
    const durSec = Math.max(1, Math.floor((Date.now() - vhSessionStats.startedAt) / 1000));
    const durTxt = String(Math.floor(durSec / 60)).padStart(2, "0") + ":" + String(durSec % 60).padStart(2, "0");

    document.getElementById("vhReportRing").style.setProperty("--vh-pct", String(pct));
    document.getElementById("vhReportPct").textContent = pct + "%";
    document.getElementById("vhRepCorrect").textContent = String(vhSessionStats.correctWords);
    document.getElementById("vhRepMistakes").textContent = String(vhSessionStats.mistakes.length);
    document.getElementById("vhRepDuration").textContent = durTxt;
    document.getElementById("vhReportSub").textContent =
      pct >= 90 ? "ما شاء الله! تسميع متقن ومميز" : pct >= 70 ? "أداء طيب — راجع المواضع المسجلة بالأسفل" : "مراجعة موفقة — تم حفظ الأخطاء للمراجعة";

    const listEl = document.getElementById("vhReportMistakesList");
    if (!vhSessionStats.mistakes.length) {
      listEl.innerHTML = '<p style="text-align:center; padding:18px; color:#6ee7b7; font-size:13.5px; font-weight:600;">ممتاز! لم تُسجّل أي أخطاء في هذه الجلسة ✓</p>';
    } else {
      listEl.innerHTML = vhSessionStats.mistakes.map((m) =>
        '<div class="mistake-row-card">' +
          '<div style="flex:1; min-width:0;">' +
            '<div class="mistake-word-pill">' + escapeHtml(m.expectedWord) + '</div>' +
            '<div style="font-size:11.5px; color:var(--gold);">سورة ' + escapeHtml(m.surahName) + ' • الآية ' + m.ayah + ' (ص ' + m.page + ')</div>' +
            '<div style="font-size:11px; color:var(--ui-muted);">سُمع: «' + escapeHtml(m.heardWord) + '»</div>' +
          '</div>' +
          '<button type="button" class="jump-tool-btn primary" data-vh-rep-open="' + m.page + '" data-vh-rep-key="' + m.vkey + '" style="padding:6px 10px;">فتح</button>' +
        '</div>'
      ).join("");

      listEl.querySelectorAll("[data-vh-rep-open]").forEach((btn) => {
        btn.addEventListener("click", () => {
          vhReportModal.classList.add("hidden");
          if (typeof openMushafAtPage === "function") {
            openMushafAtPage(Number(btn.dataset.vhRepOpen), btn.dataset.vhRepKey);
          }
        });
      });
    }

    vhReportModal.classList.remove("hidden");
  }

  function playGuideAyahForKey(vkey, resumeAfter = true) {
    if (!vkey || typeof getAyahAudioUrl !== "function") return;
    const [s, a] = vkey.split(":").map(Number);
    const recKey = (typeof currentReciter !== "undefined" && !MUSHAF_RECITERS[currentReciter]?.fullSurahOnly)
      ? currentReciter
      : "husary";
    const url = getAyahAudioUrl(recKey, s, a);
    if (!url) return showToast("الصوت غير متاح حالياً.");

    vhPausedForAudio = true;
    stopSilenceMonitor();
    stopSpeechEngine();
    vhGuideAudio.pause();
    vhGuideAudio.src = url;
    vhGuideAudio.onended = () => {
      if (resumeAfter && vhActive && !vhTransitioningPage) {
        vhPausedForAudio = false;
        vhLastActivityTs = Date.now();
        startSpeechEngine();
        if (vhConfig.silenceAutoHint) startSilenceMonitor();
      }
    };
    vhGuideAudio.play().catch(() => {});
  }

  document.getElementById("vhMicToggleBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    unlockVhAudioAndHaptics();
    if (vhListening) {
      vhPausedForAudio = true;
      stopSilenceMonitor();
      stopSpeechEngine();
    } else {
      vhPausedForAudio = false;
      vhLastActivityTs = Date.now();
      startSpeechEngine();
      if (vhConfig.silenceAutoHint) startSilenceMonitor();
    }
  });

  document.getElementById("vhHintBtn")?.addEventListener("click", () => {
    if (!vhActive || vhLocatingMode) return;
    unlockVhAudioAndHaptics();
    const cur = vhPageWords[vhCursorIdx];
    if (cur) revealHintWord(cur, vhConfig.silenceWhisper);
  });

  document.getElementById("vhRelocateBtn")?.addEventListener("click", () => {
    if (!vhActive) return;
    unlockVhAudioAndHaptics();
    vhLocatingMode = true;
    vhLocateBuffer = [];
    vhRecentMatchedNorms = [];
    vhLocateAmbiguityMsg = "";
    vhLastLocateKey = "";
    vhTrailingPrefix = "";
    vhCarryOverTokens = [];
    document.getElementById("vhTranscriptStrip").textContent = "اقرأ 3 كلمات من الآية الجديدة...";
    updateCursorHighlight();
    syncDockHeaderUI();
  });

  document.getElementById("vhFinishBtn")?.addEventListener("click", () => finishVoiceHifzSession(true));
  document.getElementById("closeVhReportBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  document.getElementById("vhCloseReportDoneBtn")?.addEventListener("click", () => vhReportModal.classList.add("hidden"));
  vhReportModal?.addEventListener("click", (e) => { if (e.target === vhReportModal) vhReportModal.classList.add("hidden"); });
  document.getElementById("vhRestartAgainBtn")?.addEventListener("click", () => {
    vhReportModal.classList.add("hidden");
    startVoiceHifzSession();
  });

  const sliderEl = document.getElementById("mushafSlider");
  if (sliderEl) {
    let tapStart = { x: 0, y: 0, ts: 0 };
    sliderEl.addEventListener("pointerdown", (e) => {
      tapStart = { x: e.clientX, y: e.clientY, ts: Date.now() };
    }, true);

    sliderEl.addEventListener("pointerup", (e) => {
      if (!vhActive) return;
      const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y) > 12;
      const held = Date.now() - tapStart.ts >= 430;
      if (moved || held) return;

      const word = e.target.closest(".qcf-word");
      if (word && word.dataset.wend !== "1") {
        e.stopImmediatePropagation();
        vhPageWords = collectCurrentPageWords();
        const idx = vhPageWords.indexOf(word);
        if (idx >= 0) {
          vhLocatingMode = false;
          vhCursorIdx = idx;
          vhUtteranceStartCursor = idx;
          vhRecentMatchedNorms = [];
          vhWordsMatchedSinceLock = 0;
          vhTrailingPrefix = "";
          vhCarryOverTokens = [];
          vhConsecutiveMismatches = 0;
          vhLastActivityTs = Date.now();
          updateCursorHighlight();
          showToast("تم تحديد نقطة البدء ✓");
        }
      }
    }, true);

    let vhScrollTimer = null;
    sliderEl.addEventListener("scroll", () => {
      if (!vhActive || vhTransitioningPage) return;
      clearTimeout(vhScrollTimer);
      vhScrollTimer = setTimeout(() => {
        const freshWords = collectCurrentPageWords();
        if (freshWords.length && freshWords[0] !== vhPageWords[0]) {
          vhPageWords = freshWords;
          vhCursorIdx = 0;
          vhUtteranceStartCursor = 0;
          vhRecentMatchedNorms = [];
          vhWordsMatchedSinceLock = 0;
          vhConsecutiveMismatches = 0;
          vhLastActivityTs = Date.now();
          updateCursorHighlight();
        }
      }, 220);
    }, { passive: true });
  }

`;

patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  const startMatch = code.match(/  \/\/ ================= 1\. QURANIC PHONETIC NORMALIZATION[^\n]*/);
  const endMarker = "  // ================= 13. RECITATION PACE METER & KHATMAH RECITER MIX =================";
  const eIdx = code.indexOf(endMarker);
  if (!startMatch || eIdx === -1) {
    throw new Error("لم يتم العثور على حدود محرك التسميع الصوتي في js/mushaf/mushaf-voice-hifz.js");
  }
  return code.slice(0, startMatch.index) + ENGINE_V62 + code.slice(eIdx);
});

// رفع إصدار الكاش إلى v62
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v62"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v62";
  vj.notes = "محرك الحدر فائق السرعة للتسميع الصوتي: ملاحقة لحظية بلا تجميد، طابور تسلسلي، وترحيل فوري عبر الصفحات";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تمت ترقية محرك الحدر فائق السرعة v62 بنجاح 100%!");