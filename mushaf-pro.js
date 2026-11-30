// mushaf-pro.js — المحرك المتقدم لمنصة تلاوات
// 1. التسميع الصوتي الذكي (Web Voice Recitation Checker)
// 2. المساعد الصوتي القرآني السريع (Voice Commander)
// 3. محرك كشف المتشابهات اللفظية للحُفّاظ (Mutashabihat Engine)
// 4. دليل علامات الوقف وضبط النفس (Interactive Waqf Guide)
// 5. الخرائط الذهنية ومقاصد السور (Interactive Mind Maps)

(() => {
  // ================= 0. TEXT NORMALIZER & ARABIC SPEECH UTILS =================
  function cleanArabicSpeech(text = "") {
    return text
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") // إزالة التشكيل
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[^\u0621-\u064A0-9\s]/g, "") // إزالة علامات الوقف والرموز
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  // ================= 1. التسميع الصوتي الذكي (VOICE RECITATION CHECKER) =================
  let speechRecognizer = null;
  let isListeningRecitation = false;
  let voiceTargetTokens = []; // الكلمات المتوقعة بالصفحة الحالية

  const SpeechRecClass = window.SpeechRecognition || window.webkitSpeechRecognition;

  function initSpeechEngine() {
    if (speechRecognizer) return true;
    if (!SpeechRecClass) return false;

    speechRecognizer = new SpeechRecClass();
    speechRecognizer.lang = "ar-SA";
    speechRecognizer.continuous = true;
    speechRecognizer.interimResults = true;
    speechRecognizer.maxAlternatives = 3;

    speechRecognizer.onresult = (event) => {
      let spokenTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        spokenTranscript += " " + event.results[i][0].transcript;
      }
      handleSpokenRecitation(spokenTranscript);
    };

    speechRecognizer.onerror = (e) => {
      if (e.error === "no-speech") return;
      if (e.error === "not-allowed") {
        if (typeof showToast === "function") showToast("يرجى السماح بالوصول للميكروفون لبدء التسميع الصوتي.");
        stopVoiceRecitation();
      }
    };

    speechRecognizer.onend = () => {
      if (isListeningRecitation) {
        try { speechRecognizer.start(); } catch {}
      }
    };

    return true;
  }

  function collectPageTokensForRecitation() {
    const pageEl = document.getElementById(`mpage_${window.currentPage || 1}`);
    if (!pageEl) return [];

    const words = Array.from(pageEl.querySelectorAll('.qcf-word:not([data-wend="1"])'));
    return words.map((el) => {
      const raw = el.dataset.wtext || el.textContent || "";
      return {
        el,
        wid: el.dataset.wid,
        cleaned: cleanArabicSpeech(raw)
      };
    }).filter((w) => w.cleaned.length > 0);
  }

  function handleSpokenRecitation(transcript) {
    const spokenClean = cleanArabicSpeech(transcript);
    const spokenWords = spokenClean.split(/\s+/).filter(Boolean);
    if (!spokenWords.length) return;

    if (!voiceTargetTokens.length) {
      voiceTargetTokens = collectPageTokensForRecitation();
    }

    // مطابقة انزلاقية مرنة تقارن ما نطق به المستخدم بالكلمات التالية غير المكتشفة
    let revealedAny = false;
    spokenWords.forEach((spoken) => {
      // ابحث عن أول كلمة مخفية تطابق النطق
      const matchIdx = voiceTargetTokens.findIndex((tok) => {
        if (window.hifzRevealedSet && window.hifzRevealedSet.has(tok.wid)) return false;
        // مطابقة تامة أو تقارب للأخطاء الشائعة في التعرف الصوتي العربي
        return tok.cleaned === spoken || 
               (tok.cleaned.length >= 4 && (tok.cleaned.includes(spoken) || spoken.includes(tok.cleaned)));
      });

      if (matchIdx !== -1) {
        const target = voiceTargetTokens[matchIdx];
        if (window.hifzRevealedSet) window.hifzRevealedSet.add(target.wid);
        target.el.classList.add("hifz-revealed");
        target.el.classList.remove("hifz-mistake");
        revealedAny = true;
      }
    });

    if (revealedAny) {
      if (navigator.vibrate) navigator.vibrate(10);
      playHifzChime();
    }
  }

  function playHifzChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch {}
  }

  function toggleVoiceRecitation() {
    if (!initSpeechEngine()) {
      alert("عذراً، متصفحك الحالي لا يدعم ميزة التعرف الصوتي المباشر. استخدم جوجل كروم أو إيدج أو سفاري لتفعيلها.");
      return;
    }

    const btn = document.getElementById("hifzVoiceToggleBtn");
    if (!isListeningRecitation) {
      isListeningRecitation = true;
      voiceTargetTokens = collectPageTokensForRecitation();
      try { speechRecognizer.start(); } catch {}
      btn?.classList.add("is-mic-active");
      if (typeof showToast === "function") showToast("استمع إليك الآن... ابدأ بتلاوة الآيات بصوتك 🎙️");
    } else {
      stopVoiceRecitation();
    }
  }

  function stopVoiceRecitation() {
    isListeningRecitation = false;
    if (speechRecognizer) {
      try { speechRecognizer.stop(); } catch {}
    }
    const btn = document.getElementById("hifzVoiceToggleBtn");
    btn?.classList.remove("is-mic-active");
    if (typeof showToast === "function") showToast("تم إيقاف الاستماع الصوتي.");
  }

  // ================= 2. المساعد الصوتي القرآني السريع (VOICE COMMANDER) =================
  let commanderRecognizer = null;
  let isCommanderListening = false;

  const NUMBER_WORDS_AR = {
    "واحد": 1, "اثنين": 2, "اثنان": 2, "ثلاثه": 3, "ثلاث": 3, "اربعه": 4, "اربع": 4,
    "خمسه": 5, "خمس": 5, "سته": 6, "ست": 6, "سبعه": 7, "سبع": 7, "ثمانيه": 8, "ثمان": 8,
    "تسعه": 9, "تسع": 9, "عشره": 10, "عشر": 10, "عشرين": 20, "ثلاثين": 30, "اربعين": 40,
    "خمسين": 50, "ستين": 60, "سبعين": 70, "ثمانين": 80, "تسعين": 90, "ميه": 100, "مائه": 100
  };

  function parseArabicSpokenNumber(text) {
    const digits = text.match(/\d+/);
    if (digits) return Number(digits[0]);
    // استنتاج لفظي بسيط
    let sum = 0;
    const words = cleanArabicSpeech(text).split(/\s+/);
    words.forEach((w) => {
      if (NUMBER_WORDS_AR[w]) sum += NUMBER_WORDS_AR[w];
    });
    return sum > 0 ? sum : null;
  }

  function executeVoiceCommand(spokenText) {
    const raw = cleanArabicSpeech(spokenText);
    if (typeof showToast === "function") showToast(`أمر صوتي: «${spokenText}»`);

    // 1) أمر الانتقال للصفحة: مثلاً "صفحة 45" أو "افتح صفحة 200"
    if (raw.includes("صفحه")) {
      const pageNum = parseArabicSpokenNumber(raw);
      if (pageNum && pageNum >= 1 && pageNum <= 604) {
        if (typeof openMushafAtPage === "function") openMushafAtPage(pageNum);
        return;
      }
    }

    // 2) أمر السورة: "سورة الكهف" أو "افتح سورة يوسف"
    const surahs = window.SURAHS || [];
    const surahMatch = surahs.find((s) => raw.includes(cleanArabicSpeech(s.name)));
    if (surahMatch) {
      // فحص هل الأمر يتضمن قارئ معين
      const reciters = Object.keys(window.MUSHAF_RECITERS || {});
      const spokenClean = cleanArabicSpeech(raw);
      if (spokenClean.includes("منشاوي") && reciters.includes("minsh")) window.currentReciter = "minsh";
      else if (spokenClean.includes("حصري") && reciters.includes("husary")) window.currentReciter = "husary";
      else if (spokenClean.includes("عبد الباسط") && reciters.includes("basit")) window.currentReciter = "basit";
      else if (spokenClean.includes("عفاسي") && reciters.includes("afs")) window.currentReciter = "afs";
      else if (spokenClean.includes("معيقلي") && reciters.includes("maher")) window.currentReciter = "maher";
      else if (spokenClean.includes("دوسري") && reciters.includes("dosr")) window.currentReciter = "dosr";

      const reciterSelect = document.getElementById("reciterSelect");
      if (reciterSelect && window.currentReciter) reciterSelect.value = window.currentReciter;

      if (typeof openMushafAtPage === "function") {
        openMushafAtPage(surahMatch.startPage);
      }
      if (raw.includes("شغل") || raw.includes("استماع") || raw.includes("صوت")) {
        setTimeout(() => {
          if (typeof toggleAudio === "function") toggleAudio();
        }, 600);
      }
      return;
    }

    // 3) آية الكرسي
    if (raw.includes("ايه الكرسي") || raw.includes("الكرسي")) {
      if (typeof openMushafAtPage === "function") openMushafAtPage(42, "2:255");
      return;
    }

    // 4) أوامر المشغل: تشغيل / إيقاف
    if (raw === "شغل" || raw.includes("تشغيل")) {
      const pBtn = document.getElementById("playBtn");
      pBtn?.click();
      return;
    }
    if (raw === "وقف" || raw.includes("ايقاف") || raw.includes("اسكت")) {
      const pBtn = document.getElementById("playBtn");
      pBtn?.click();
      return;
    }

    // 5) الفهرس أو البحث
    if (raw.includes("فهرس") || raw.includes("السور")) {
      document.getElementById("openIndexBtn")?.click();
      return;
    }

    if (typeof showToast === "function") showToast("لم يتم التعرف على الأمر. جرب مثلاً: «سورة مريم» أو «صفحة 250»");
  }

  function startVoiceCommander() {
    if (!SpeechRecClass) {
      alert("التعرف الصوتي غير مدعوم في متصفحك، استخدم جوجل كروم أو إيدج أو سفاري.");
      return;
    }

    if (!commanderRecognizer) {
      commanderRecognizer = new SpeechRecClass();
      commanderRecognizer.lang = "ar-SA";
      commanderRecognizer.continuous = false;
      commanderRecognizer.interimResults = false;

      commanderRecognizer.onresult = (e) => {
        const text = e.results[0][0].transcript;
        executeVoiceCommand(text);
      };

      commanderRecognizer.onerror = () => {
        setCommanderListening(false);
      };

      commanderRecognizer.onend = () => {
        setCommanderListening(false);
      };
    }

    if (!isCommanderListening) {
      setCommanderListening(true);
      try { commanderRecognizer.start(); } catch {}
      if (typeof showToast === "function") showToast("تفضل، قل أمرك الصوتي (مثل: سورة الكهف)... 🎙️");
    } else {
      setCommanderListening(false);
      try { commanderRecognizer.stop(); } catch {}
    }
  }

  function setCommanderListening(active) {
    isCommanderListening = active;
    const btn = document.getElementById("voiceCommanderBtn");
    btn?.classList.toggle("is-mic-active", active);
  }

  // ================= 3. محرك المتشابهات اللفظية (MUTASHABIHAT ENGINE) =================
  const MUTASHABIHAT_DATA = [
    {
      rootText: "ذلك بأنهم كانوا يكفرون بآيات الله ويقتلون...",
      current: { surah: 2, ayah: 61, text: "ذَٰلِكَ بِأَنَّهُمْ كَانُوا يَكْفُرُونَ بِآيَاتِ اللَّهِ وَيَقْتُلُونَ النَّبِيِّينَ بِغَيْرِ الْحَقِّ ذَٰلِكَ بِمَا عَصَوا وَّكَانُوا يَعْتَدُونَ" },
      others: [
        { surah: 3, ayah: 112, surahName: "آل عمران", text: "ذَٰلِكَ بِأَنَّهُمْ كَانُوا يَكْفُرُونَ بِآيَاتِ اللَّهِ وَيَقْتُلُونَ الْأَنبِيَاءَ بِغَيْرِ حَقٍّ ذَٰلِكَ بِمَا عَصَوا وَّكَانُوا يَعْتَدُونَ", note: "في البقرة: (النبيين بغير الحق) بالتعريف، وفي آل عمران: (الأنبياء بغير حق) بالتنكير." }
      ]
    },
    {
      rootText: "هدى وبشرى للمؤمنين",
      current: { surah: 2, ayah: 97, text: "مُصَدِّقًا لِّمَا بَيْنَ يَدَيْهِ وَهُدًى وَبُشْرَىٰ لِلْمُؤْمِنِينَ" },
      others: [
        { surah: 27, ayah: 2, surahName: "النمل", text: "هُدًى وَبُشْرَىٰ لِلْمُؤْمِنِينَ", note: "في النمل جاءت مبتدأً بدون واو، وفي البقرة معطوفة بالواو." }
      ]
    },
    {
      rootText: "إن الله بما تعملون بصير",
      current: { surah: 2, ayah: 110, text: "إِنَّ اللَّهَ بِمَا تَعْمَلُونَ بَصِيرٌ" },
      others: [
        { surah: 2, ayah: 96, text: "وَاللَّهُ بَصِيرٌ بِمَا يَعْمَلُونَ", surahName: "البقرة", note: "تقديم وتأخير: (بما تعملون بصير) مقابل (بصير بما يعملون)." },
        { surah: 3, ayah: 156, text: "وَاللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ", surahName: "آل عمران", note: "تأمل موضع لفظ الجلالة وصيغة الخطاب أو الغيبة." }
      ]
    },
    {
      rootText: "ولا تقتلوا أولادكم من إملاق",
      current: { surah: 6, ayah: 151, text: "وَلَا تَقْتُلُوا أَوْلَادَكُم مِّنْ إِمْلَاقٍ نَّحْنُ نَرْزُقُكُمْ وَإِيَّاهُمْ" },
      others: [
        { surah: 17, ayah: 31, surahName: "الإسراء", text: "وَلَا تَقْتُلُوا أَوْلَادَكُمْ خَشْيَةَ إِمْلَاقٍ نَّحْنُ نَرْزُقُهُمْ وَإِيَّاكُمْ", note: "في الأنعام: (من إملاق - الفقر حاصل فنُزِّل الرزق لكم أولاً)، وفي الإسراء: (خشية إملاق - خوفاً من الفقر فنُزِّل الرزق لهم أولاً)." }
      ]
    },
    {
      rootText: "وإذ نجيناكم من آل فرعون يسومونكم سوء العذاب",
      current: { surah: 2, ayah: 49, text: "وَإِذْ نَجَّيْنَاكُم مِّنْ آلِ فِرْعَوْنَ يَسُومُونَكُمْ سُوءَ الْعَذَابِ يُذَبِّحُونَ أَبْنَاءَكُمْ" },
      others: [
        { surah: 7, ayah: 141, surahName: "الأعراف", text: "وَإِذْ أَنجَيْنَاكُم مِّنْ آلِ فِرْعَوْنَ يَسُومُونَكُمْ سُوءَ الْعَذَابِ يُقَتِّلُونَ أَبْنَاءَكُمْ", note: "في البقرة: (نجيناكم - يذبحون)، وفي الأعراف: (أنجيناكم - يقتلون)." },
        { surah: 14, ayah: 6, surahName: "إبراهيم", text: "وَإِذْ قَالَ مُوسَىٰ لِقَوْمِهِ اذْكُرُوا نِعْمَةَ اللَّهِ عَلَيْكُمْ إِذْ أَنجَاكُم مِّنْ آلِ فِرْعَوْنَ", note: "في إبراهيم سياق تذكير موسى لقومه." }
      ]
    },
    {
      rootText: "أولئك الذين اشتروا الضلالة بالهدى",
      current: { surah: 2, ayah: 16, text: "أُولَٰئِكَ الَّذِينَ اشْتَرَوُا الضَّلَالَةَ بِالْهُدَىٰ فَمَا رَبِحَت تِّجَارَتُهُمْ وَمَا كَانُوا مُهْتَدِينَ" },
      others: [
        { surah: 2, ayah: 175, surahName: "البقرة", text: "أُولَٰئِكَ الَّذِينَ اشْتَرَوُا الضَّلَالَةَ بِالْهُدَىٰ وَالْعَذَابَ بِالْمَغْفِرَةِ فَمَا أَصْبَرَهُمْ عَلَى النَّارِ", note: "خاتمة الآية 16 بالتجارة، وخاتمة 175 بالتعجيب من صبرهم على النار." }
      ]
    }
  ];

  function findMutashabihatForVerse(surahNum, ayahNum) {
    return MUTASHABIHAT_DATA.find(
      (m) => (m.current.surah === surahNum && m.current.ayah === ayahNum) ||
             m.others.some((o) => o.surah === surahNum && o.ayah === ayahNum)
    );
  }

  function openMutashabihatModal(surahNum, ayahNum) {
    const match = findMutashabihatForVerse(surahNum, ayahNum);
    const modal = document.getElementById("mutashabihatModal");
    const container = document.getElementById("mutashabihatContainer");
    if (!modal || !container) return;

    if (!match) {
      if (typeof showToast === "function") showToast("لا توجد مواضع متشابهة مشهورة مسجلة لهذه الآية.");
      return;
    }

    const cur = match.current.surah === surahNum && match.current.ayah === ayahNum
      ? match.current
      : match.others.find((o) => o.surah === surahNum && o.ayah === ayahNum) || match.current;

    const others = [match.current, ...match.others].filter(
      (v) => !(v.surah === cur.surah && v.ayah === cur.ayah)
    );

    document.getElementById("mutashabihatAyahRef").textContent = `سورة ${(window.SURAHS || [])[cur.surah - 1]?.name || ""} — الآية ${cur.ayah}`;
    document.getElementById("mutashabihatCurrentAyah").textContent = cur.text;

    container.innerHTML = others.map((o) => `
      <div class="mutashabah-card">
        <div class="mutashabah-head">
          <strong>سورة ${o.surahName || (window.SURAHS || [])[o.surah - 1]?.name || ""} • الآية ${o.ayah}</strong>
          <button class="jump-tool-btn primary" data-jump-mutashabah-pg="${(window.SURAH_START_PAGES || [])[o.surah - 1] || 1}" data-jump-key="${o.surah}:${o.ayah}" style="padding:4px 10px;">انتقال ↗</button>
        </div>
        <p class="mutashabah-text">﴿ ${o.text} ﴾</p>
        ${o.note ? `<div class="mutashabah-note">💡 <strong>الفارق البلاغي:</strong> ${o.note}</div>` : ""}
      </div>
    `).join("");

    container.querySelectorAll("[data-jump-mutashabah-pg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modal.classList.add("hidden");
        if (typeof openMushafAtPage === "function") {
          openMushafAtPage(Number(btn.dataset.jumpMutashabahPg), btn.dataset.jumpKey);
        }
      });
    });

    modal.classList.remove("hidden");
  }

  // ================= 4. دليل علامات الوقف التفاعلي (INTERACTIVE WAQF GUIDE) =================
  const WAQF_DEFINITIONS = {
    "مـ": { name: "الوقف اللازم", rule: "يلزم الوقف هنا لئلا يتغير المعنى المراد أو يوهم معنى باطلاً.", tip: "قف وتنفس، ولا تصل الكلمة بما بعدها." },
    "م": { name: "الوقف اللازم", rule: "يلزم الوقف هنا لئلا يتغير المعنى المراد أو يوهم معنى باطلاً.", tip: "قف وتنفس، ولا تصل الكلمة بما بعدها." },
    "لا": { name: "النهي عن الوقف", rule: "لا تقف هنا لتعلق ما بعدها بما قبلها معنى وإعراباً، إلا عند نهاية الآية.", tip: "واصل القراءة، وإن نفد نفسك ارجع كلمة وابتدئ بها." },
    "ج": { name: "الوقف الجائز", rule: "يجوز الوقف والوصل بالسوية دون رجحان لأحدهما على الآخر.", tip: "الوقف جائز والوصل جائز ولا حرج في أحدهما." },
    "صلى": { name: "الوصل أولى", rule: "يجوز الوقف، ولكن وصل القراءة أولى وأتم في إيصال المعنى.", tip: "الأفضل أن تواصل إن كان في نَفَسِك سعة." },
    "صل": { name: "الوصل أولى", rule: "يجوز الوقف، ولكن وصل القراءة أولى وأتم في إيصال المعنى.", tip: "الأفضل أن تواصل إن كان في نَفَسِك سعة." },
    "قلى": { name: "الوقف أولى", rule: "يجوز الوصل، ولكن الوقف هنا أولى وأوضح للمعنى التام.", tip: "الأفضل والأكمل أن تقف وتستأنف بعدها." },
    "قل": { name: "الوقف أولى", rule: "يجوز الوصل، ولكن الوقف هنا أولى وأوضح للمعنى التام.", tip: "الأفضل والأكمل أن تقف وتستأنف بعدها." },
    "∴": { name: "تعانق الوقف (المراقبة)", rule: "موضعان متقاربان، إذا وقفت على أحدهما امتنع الوقف على الآخر.", tip: "اختر أحدهما فقط لتقف عنده، ولا تقف عليهما معاً." },
    "ۛ": { name: "تعانق الوقف (المراقبة)", rule: "موضعان متقاربان، إذا وقفت على أحدهما امتنع الوقف على الآخر.", tip: "اختر أحدهما فقط لتقف عنده، ولا تقف عليهما معاً." }
  };

  function showWaqfTip(signText) {
    const cleanSign = signText.trim();
    const info = WAQF_DEFINITIONS[cleanSign] || { name: `علامة وقف (${cleanSign})`, rule: "من علامات ضبط المصحف الشريف للوقف والابتداء.", tip: "تدبر المعنى عند الوقف والابتداء." };

    let toast = document.getElementById("waqfTooltipFloating");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "waqfTooltipFloating";
      toast.className = "waqf-toast-card";
      document.body.appendChild(toast);
    }

    toast.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="color:var(--gold); font-size:14px;">${info.name} • [ ${cleanSign} ]</strong>
        <button onclick="this.parentElement.parentElement.classList.remove('is-active')" style="background:none; border:none; color:var(--ui-muted); cursor:pointer;">✕</button>
      </div>
      <p style="margin:5px 0; font-size:12.5px; line-height:1.6;">${info.rule}</p>
      <small style="color:var(--gold); display:block; font-weight:600;">🌿 توجيه التلاوة: ${info.tip}</small>
    `;
    toast.classList.add("is-active");

    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("is-active"), 4500);
  }

  // ================= 5. الخرائط الذهنية ومقاصد السور (INTERACTIVE MIND MAPS) =================
  const SURAH_MIND_MAPS = {
    1: {
      title: "سورة الفاتحة",
      maqsad: "أم القرآن وأساس مقاصد الدين: التوحيد، العبادة، وطلب الهداية.",
      sections: [
        { range: "1 — 3", theme: "الثناء على الله وكمالات صفاته والربوبية والرحمة" },
        { range: "4 — 4", theme: "تقرير يوم الدين والجزاء والحساب" },
        { range: "5 — 5", theme: "إفراد الله بالعبادة والاستعانة (غاية الدين)" },
        { range: "6 — 7", theme: "سؤال الهداية إلى الصراط المستقيم وبيان أصناف الخلق" }
      ]
    },
    2: {
      title: "سورة البقرة",
      maqsad: "إعداد الأمة للاستخلاف في الأرض من خلال الشريعة والمنهج الرباني.",
      sections: [
        { range: "1 — 20", theme: "مقدمة القرآن وأصناف البشر الثلاثة (المؤمنون، الكافرون، المنافقون)" },
        { range: "21 — 39", theme: "خلق آدم واستخلافه في الأرض وحقيقة الصراع مع إبليس" },
        { range: "40 — 123", theme: "نموذج الاستخلاف الفاشل: تاريخ بني إسرائيل وأسباب عزلهم" },
        { range: "124 — 162", theme: "نموذج الاستخلاف الناجح: إمامة إبراهيم وبناء الكعبة وتحويل القبلة" },
        { range: "163 — 242", theme: "منظومة التشريع للأمة الجديدة: عبادات، معاملات، أحكام الأسرة" },
        { range: "243 — 283", theme: "قوانين التمكين: الجهاد في سبيل الله والإنفاق ومحاربة الربا والتوثيق" },
        { range: "284 — 286", theme: "خاتمة البقرة: الإيمان الشامل والدعاء الجامع برفع الحرج والمغفرة" }
      ]
    },
    3: {
      title: "سورة آل عمران",
      maqsad: "الثبات الفكري والعسكري على المنهج بعد التمكين.",
      sections: [
        { range: "1 — 32", theme: "المحكم والمتشابه والثبات العقائدي أمام الشبهات" },
        { range: "33 — 63", theme: "حوار أهل الكتاب وقصة مريم وعيسى عليه السلام" },
        { range: "64 — 120", theme: "دعوة أهل الكتاب للكلمة السواء وموقفهم من الدعوة" },
        { range: "121 — 180", theme: "دروس غزوة أحد: الثبات العسكري وتطهير الصف الداخلي" },
        { range: "181 — 200", theme: "التفكر في خلق السماوات والأرض والوصية بالصبر والمصابرة والرابط" }
      ]
    },
    18: {
      title: "سورة الكهف",
      maqsad: "العصمة من الفتن الأربع الكبرى من خلال قصصها الأربع الجامعة.",
      sections: [
        { range: "1 — 8", theme: "مقدمة التوحيد وإنذار الذين قالوا اتخذ الله ولدا" },
        { range: "9 — 26", theme: "فتنة الدين: قصة أصحاب الكهف (العصمة بالصحبة الصالحة)" },
        { range: "32 — 44", theme: "فتنة المال: قصة صاحب الجنتين (العصمة بمعرفة حقيقة الدنيا)" },
        { range: "60 — 82", theme: "فتنة العلم: قصة موسى والخضر (العصمة بالتواضع والتسليم لحكمة الله)" },
        { range: "83 — 98", theme: "فتنة السلطة والقوة: قصة ذي القرنين (العصمة بالعدل وبناء السدود)" },
        { range: "102 — 110", theme: "خاتمة السورة: التوحيد والعمل الصالح وميزان الأعمال يوم القيامة" }
      ]
    }
  };

  function getSurahMindMapData(surahNum) {
    if (SURAH_MIND_MAPS[surahNum]) return SURAH_MIND_MAPS[surahNum];
    const sObj = (window.SURAHS || []).find((s) => s.n === surahNum);
    if (!sObj) return null;

    // توليد خريطة ذهنية مقسمة بذكاء للسور التي لم تُدرج مسبقاً
    const totalAyat = sObj.ayat;
    const third = Math.ceil(totalAyat / 3);
    return {
      title: `سورة ${sObj.name}`,
      maqsad: `سورة ${sObj.type} كريمة تهدف إلى ترسيخ الإيمان والعمل الصالح وهداية القلوب.`,
      sections: [
        { range: `1 — ${third}`, theme: "مقدمة السورة وترسيخ التوحيد وعظمة آيات الله" },
        { range: `${third + 1} — ${Math.min(totalAyat, third * 2)}`, theme: "المحور الأساسي والقصص القرآني والمواعظ الإيمانية" },
        { range: `${Math.min(totalAyat, third * 2) + 1} — ${totalAyat}`, theme: "خواتيم السورة والتذكير باليوم الآخر والبشائر للمؤمنين" }
      ]
    };
  }

  function openSurahMindMapModal(surahNum) {
    const data = getSurahMindMapData(surahNum);
    const modal = document.getElementById("surahMindMapModal");
    const container = document.getElementById("mindMapSectionsContainer");
    if (!modal || !container || !data) return;

    document.getElementById("mindMapSurahTitle").textContent = data.title;
    document.getElementById("mindMapMaqsadText").textContent = data.maqsad;

    container.innerHTML = data.sections.map((sec, idx) => `
      <div class="mindmap-node-card">
        <div class="mindmap-node-number">${idx + 1}</div>
        <div class="mindmap-node-content">
          <div class="mindmap-range-badge">الآيات: ${sec.range}</div>
          <h4 class="mindmap-node-theme">${sec.theme}</h4>
        </div>
      </div>
    `).join("");

    modal.classList.remove("hidden");
  }

  // ================= 6. GLOBAL INITIALIZATION & BINDINGS =================
  document.addEventListener("DOMContentLoaded", () => {
    // 1) ربط زر الميكروفون في شريط التسميع
    document.getElementById("hifzVoiceToggleBtn")?.addEventListener("click", toggleVoiceRecitation);

    // 2) ربط زر المساعد الصوتي في الهيدر / البحث
    document.getElementById("voiceCommanderBtn")?.addEventListener("click", startVoiceCommander);

    // 3) ربط زر خريطة السورة الذهنية في الهيدر
    document.getElementById("openMindMapBtn")?.addEventListener("click", () => {
      const sNum = window.currentSurah ? window.currentSurah.n : (window.currentPage ? (window.getSurahByPage ? window.getSurahByPage(window.currentPage).n : 1) : 1);
      openSurahMindMapModal(sNum);
    });

    // 4) ربط خيار المتشابهات من ورقة الآية
    document.getElementById("actMutashabihatBtn")?.addEventListener("click", () => {
      if (typeof closeAyahActionSheet === "function") closeAyahActionSheet();
      const vKey = window.activeActionKey || "1:1";
      const [sN, aN] = vKey.split(":").map(Number);
      openMutashabihatModal(sN, aN);
    });

    // 5) تفاعل علامات الوقف عند الضغط
    document.getElementById("mushafSlider")?.addEventListener("click", (e) => {
      const target = e.target.closest(".qcf-word.is-pause-mark") || e.target.closest(".is-pause-mark");
      if (target) {
        e.stopPropagation();
        const signTxt = target.dataset.wtext || target.textContent || "";
        showWaqfTip(signTxt);
      }
    });

    // 6) إغلاق النوافذ
    document.getElementById("closeMutashabihatBtn")?.addEventListener("click", () => {
      document.getElementById("mutashabihatModal")?.classList.add("hidden");
    });
    document.getElementById("closeMindMapBtn")?.addEventListener("click", () => {
      document.getElementById("surahMindMapModal")?.classList.add("hidden");
    });
  });

  // Export functions to global scope
  window.openMutashabihatModal = openMutashabihatModal;
  window.openSurahMindMapModal = openSurahMindMapModal;
  window.showWaqfTip = showWaqfTip;
  window.toggleVoiceRecitation = toggleVoiceRecitation;
  window.startVoiceCommander = startVoiceCommander;
})();
