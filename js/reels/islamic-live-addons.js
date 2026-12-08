/* ============================================================================
 *  islamic-live-addons.js — إضافات البث الحي للحرمين + التفسير الصوتي المسموع
 *  + فلاتر سريعة لأكثر من 100 إذاعة مباشرة (MP3Quran API v3) لصفحة index.html
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__TILAWAT_ISLAMIC_LIVE_LOADED__) return;
  window.__TILAWAT_ISLAMIC_LIVE_LOADED__ = true;

  const LIVE_TV_API = "https://www.mp3quran.net/api/v3/live-tv?language=ar";
  const TAFSIR_LIST_API = "https://www.mp3quran.net/api/v3/tafsir?language=ar";
  const TAFSIR_SURAH_API = "https://www.mp3quran.net/api/v3/tafsir";

  const SURAH_NAMES_114 = [
    "الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس",
    "هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه",
    "الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم",
    "لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر",
    "فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق",
    "الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة",
    "الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج",
    "نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس",
    "التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد",
    "الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات",
    "القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر",
    "المسد","الإخلاص","الفلق","الناس"
  ];

  const RADIO_QUICK_CATS = [
    { label: "الكل", q: "" },
    { label: "📖 القرآن العام", q: "القرآن" },
    { label: "💡 التفسير", q: "تفسير" },
    { label: "🛡️ الرقية الشرعية", q: "الرقية" },
    { label: "🕌 السيرة النبوية", q: "السيرة" },
    { label: "🌙 الأذكار", q: "أذكار" },
    { label: "⚖️ الفتاوى", q: "فتاوى" },
    { label: "🎙️ المنشاوي", q: "المنشاوي" },
    { label: "🎙️ الحصري", q: "الحصري" }
  ];

  let hlsLoadedPromise = null;
  let activeHlsInstance = null;
  let tvChannelsLoaded = false;
  let audioTafsirInitialized = false;
  let audioTafsirId = 1;
  let audioTafsirTracks = [];
  let audioTafsirCurrentIdx = -1;
  const AT_SPEEDS = [1, 1.25, 1.5, 0.85];
  let atSpeedIdx = 0;

  function safeEsc(s = "") {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function toast(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  // ================= 1. STYLES =================
  function injectStyles() {
    if (document.getElementById("islamicLiveAddonsCss")) return;
    const style = document.createElement("style");
    style.id = "islamicLiveAddonsCss";
    style.textContent = `
      .radio-cats-strip {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 4px 0 10px;
      }
      .radio-cats-strip::-webkit-scrollbar { display: none; }
      .radio-cat-pill {
        flex-shrink: 0;
        border: 1px solid rgba(224, 190, 116, 0.28);
        background: rgba(255, 255, 255, 0.05);
        color: inherit;
        border-radius: 999px;
        padding: 6px 13px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .radio-cat-pill:hover { border-color: #e0be74; color: #e0be74; }
      .radio-cat-pill.active {
        background: linear-gradient(135deg, #eccd82, #c19442);
        color: #071510;
        border-color: transparent;
      }

      /* البث المباشر للحرمين */
      .haram-tv-stage {
        background: linear-gradient(155deg, rgba(14, 41, 31, 0.92), rgba(7, 21, 16, 0.96));
        border: 1px solid rgba(224, 190, 116, 0.34);
        border-radius: 18px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .haram-tv-video-wrap {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        background: #000;
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid rgba(224, 190, 116, 0.25);
      }
      .haram-tv-video-wrap video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .haram-live-dot {
        position: absolute;
        top: 10px;
        right: 10px;
        z-index: 5;
        background: rgba(220, 38, 38, 0.92);
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        padding: 3px 10px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .haram-live-dot::before {
        content: "";
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #fff;
      }
      .haram-tv-channels {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 10px;
      }
      .haram-ch-btn {
        border: 1.5px solid rgba(224, 190, 116, 0.28);
        background: rgba(255, 255, 255, 0.05);
        color: inherit;
        border-radius: 14px;
        padding: 13px 14px;
        font-family: inherit;
        text-align: right;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        transition: all 0.16s ease;
      }
      .haram-ch-btn:hover { border-color: #e0be74; }
      .haram-ch-btn.active {
        background: linear-gradient(135deg, rgba(224, 190, 116, 0.24), rgba(16, 185, 129, 0.18));
        border-color: #e0be74;
      }

      /* التفسير الصوتي المسموع */
      .atafsir-card {
        background: linear-gradient(155deg, rgba(14, 41, 31, 0.9), rgba(7, 21, 16, 0.95));
        border: 1px solid rgba(224, 190, 116, 0.3);
        border-radius: 18px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .atafsir-controls-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      @media (max-width: 600px) { .atafsir-controls-row { grid-template-columns: 1fr; } }
      .atafsir-select {
        width: 100%;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid rgba(224, 190, 116, 0.32);
        background: rgba(0, 0, 0, 0.32);
        color: inherit;
        font-family: inherit;
        font-size: 13px;
        outline: none;
      }
      .atafsir-select option { background: #0b241c; color: #f7f3e8; }
      .atafsir-player-box {
        background: rgba(16, 185, 129, 0.11);
        border: 1px solid rgba(16, 185, 129, 0.44);
        border-radius: 14px;
        padding: 11px 13px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .atafsir-tracks-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
        gap: 8px;
        max-height: 54vh;
        overflow-y: auto;
        padding-left: 3px;
      }
      .atafsir-track-item {
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.045);
        color: inherit;
        border-radius: 12px;
        padding: 10px 12px;
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        text-align: right;
        transition: all 0.15s ease;
      }
      .atafsir-track-item:hover { border-color: #e0be74; }
      .atafsir-track-item.playing {
        background: linear-gradient(135deg, rgba(224, 190, 116, 0.22), rgba(16, 185, 129, 0.18));
        border-color: #e0be74;
        color: #e0be74;
      }
    `;
    document.head.appendChild(style);
  }

  // ================= 2. محرك بث الحرمين الشريفين متعدد المصادر (v79) =================
  const HARAM_CHANNELS_CONFIG = [
    {
      key: "makkah",
      name: "قناة القرآن الكريم • المسجد الحرام (مكة)",
      short: "بث مكة المكرمة 🕋",
      badge: "مكة المكرمة",
      icon: "🕋",
      hlsUrls: [
        "https://win.holol.com/live/quran/playlist.m3u8",
        "https://shls-live-ak.akamaized.net/out/v1/018298e68416455eb1a6369454e1d089/index.m3u8",
        "https://live.kwikmotion.com/sbaquranlive/sbaquran.smil/playlist.m3u8"
      ],
      radioUrl: "https://backup.qurango.net/radio/tarateel",
      youtubeWatch: "https://www.youtube.com/results?search_query=%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D9%85%D9%83%D8%A9&sp=EgJAAQ%253D%253D"
    },
    {
      key: "madinah",
      name: "قناة السنة النبوية • المسجد النبوي (المدينة)",
      short: "بث المدينة المنورة 🕌",
      badge: "المدينة المنورة",
      icon: "🕌",
      hlsUrls: [
        "https://win.holol.com/live/sunnah/playlist.m3u8",
        "https://shls-live-ak.akamaized.net/out/v1/8394847a3f154a988172b9b24e386d42/index.m3u8",
        "https://live.kwikmotion.com/sbasunnahlive/sbasunnah.smil/playlist.m3u8"
      ],
      radioUrl: "https://backup.qurango.net/radio/mixed",
      youtubeWatch: "https://www.youtube.com/results?search_query=%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B3%D9%86%D8%A9+%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A%D8%A9+%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9&sp=EgJAAQ%253D%253D"
    }
  ];

  let activeHaramChannelKey = "makkah";
  let activeHaramSourceIdx = 0;
  let haramPlayTimeout = null;
  let haramAudioBackupEl = null;

  function ensureHlsJs() {
    if (window.Hls) return Promise.resolve(true);
    if (hlsLoadedPromise) return hlsLoadedPromise;
    hlsLoadedPromise = new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js";
      s.onload = () => resolve(Boolean(window.Hls));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
    return hlsLoadedPromise;
  }

  function stopHaramTv() {
    clearTimeout(haramPlayTimeout);
    const vid = document.getElementById("haramLiveVideoEl");
    if (activeHlsInstance) {
      try { activeHlsInstance.destroy(); } catch {}
      activeHlsInstance = null;
    }
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }
    if (haramAudioBackupEl) {
      try { haramAudioBackupEl.pause(); haramAudioBackupEl.removeAttribute("src"); } catch {}
    }
    document.getElementById("haramAudioFallbackOverlay")?.classList.add("hidden");
  }

  function startHaramRadioFallback(ch) {
    const status = document.getElementById("haramTvNowLabel");
    const ov = document.getElementById("haramAudioFallbackOverlay");
    const ovTitle = document.getElementById("haramAudioFallbackTitle");
    if (!haramAudioBackupEl) haramAudioBackupEl = new Audio();
    haramAudioBackupEl.src = ch.radioUrl;
    haramAudioBackupEl.play().catch(() => {});
    if (ovTitle) ovTitle.textContent = ch.icon + " البث الصوتي الحي — " + ch.badge;
    if (ov) ov.classList.remove("hidden");
    if (status) status.textContent = "🎙️ يعمل الآن بالبث الصوتي الحي (" + ch.badge + ") — يمكنك فتح الفيديو المباشر على يوتيوب";
  }

  async function playHaramChannel(chKey, forcedSourceIdx = 0) {
    const ch = HARAM_CHANNELS_CONFIG.find((c) => c.key === chKey) || HARAM_CHANNELS_CONFIG[0];
    const vid = document.getElementById("haramLiveVideoEl");
    const status = document.getElementById("haramTvNowLabel");
    const ytLink = document.getElementById("haramYoutubeDirectBtn");
    if (!vid || !ch) return;

    activeHaramChannelKey = ch.key;
    activeHaramSourceIdx = forcedSourceIdx;
    if (ytLink) ytLink.href = ch.youtubeWatch;

    document.getElementById("atafsirAudioEl")?.pause();
    stopHaramTv();

    const urls = ch.hlsUrls.filter(Boolean);
    if (forcedSourceIdx >= urls.length) {
      startHaramRadioFallback(ch);
      return;
    }

    const url = urls[forcedSourceIdx];
    const serverLabel = "سيرفر " + (forcedSourceIdx + 1) + "/" + urls.length;
    if (status) status.textContent = "⏳ جاري الاتصال بـ " + ch.short + " (" + serverLabel + ")...";

    const tryNextServer = () => {
      clearTimeout(haramPlayTimeout);
      if (activeHaramChannelKey !== ch.key) return;
      if (forcedSourceIdx + 1 < urls.length) {
        playHaramChannel(ch.key, forcedSourceIdx + 1);
      } else {
        startHaramRadioFallback(ch);
      }
    };

    // مؤقت أمان 7 ثوانٍ للانتقال التلقائي للسيرفر التالي إذا تأخر البث
    haramPlayTimeout = setTimeout(() => {
      if (activeHaramChannelKey === ch.key && vid.readyState < 2) {
        tryNextServer();
      }
    }, 7000);

    vid.onplaying = () => {
      clearTimeout(haramPlayTimeout);
      if (status) status.textContent = "📺 بث مباشر الآن: " + ch.name;
    };

    if (vid.canPlayType("application/vnd.apple.mpegurl")) {
      vid.src = url;
      vid.onerror = tryNextServer;
      vid.play().catch(() => {
        if (status) status.textContent = "📺 " + ch.short + " جاهز — اضغط زر التشغيل ▶";
      });
      return;
    }

    const ok = await ensureHlsJs();
    if (ok && window.Hls && window.Hls.isSupported()) {
      // enableWorker: false ضروري جداً ليعمل HLS بنجاح داخل Android WebView بدون أي خطأ!
      const hls = new window.Hls({
        enableWorker: false,
        lowLatencyMode: false,
        maxBufferLength: 16,
        manifestLoadingTimeOut: 6500
      });
      activeHlsInstance = hls;
      hls.loadSource(url);
      hls.attachMedia(vid);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        clearTimeout(haramPlayTimeout);
        vid.play().then(() => {
          if (status) status.textContent = "📺 بث مباشر الآن: " + ch.name;
        }).catch(() => {
          if (status) status.textContent = "📺 " + ch.short + " جاهز — اضغط زر التشغيل ▶";
        });
      });
      hls.on(window.Hls.Events.ERROR, (_, data) => {
        if (!data?.fatal) return;
        if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
          try { hls.recoverMediaError(); return; } catch {}
        }
        tryNextServer();
      });
    } else {
      vid.src = url;
      vid.onerror = tryNextServer;
      vid.play().catch(() => tryNextServer());
    }
  }

  async function loadHaramLiveChannels() {
    const grid = document.getElementById("haramTvChannelsGrid");
    if (!grid) return;

    if (!tvChannelsLoaded) {
      tvChannelsLoaded = true;
      // دمج أحدث روابط mp3quran.net/api/v3/live-tv في مقدمة سيرفرات مكة والمدينة
      try {
        const res = await fetch(LIVE_TV_API);
        if (res.ok) {
          const json = await res.json();
          const apiList = Array.isArray(json.livetv) ? json.livetv : [];
          apiList.forEach((item) => {
            if (!item?.url) return;
            const n = String(item.name || "");
            if (n.includes("القرآن") || n.includes("مكة")) {
              if (!HARAM_CHANNELS_CONFIG[0].hlsUrls.includes(item.url)) HARAM_CHANNELS_CONFIG[0].hlsUrls.unshift(item.url);
            } else if (n.includes("السنة") || n.includes("المدينة")) {
              if (!HARAM_CHANNELS_CONFIG[1].hlsUrls.includes(item.url)) HARAM_CHANNELS_CONFIG[1].hlsUrls.unshift(item.url);
            }
          });
        }
      } catch {}
    }

    grid.innerHTML = HARAM_CHANNELS_CONFIG.map((ch) =>
      '<button type="button" class="haram-ch-btn ' + (ch.key === activeHaramChannelKey ? "active" : "") + '" data-tv-key="' + ch.key + '">' +
        '<div>' +
          '<strong style="display:block; font-size:14px; color:#e0be74;">' + ch.icon + ' ' + safeEsc(ch.name) + '</strong>' +
          '<span style="font-size:11.5px; opacity:0.78;">بث مباشر 24 ساعة • تبديل سيرفرات تلقائي + بديل صوتي</span>' +
        '</div>' +
        '<span style="font-size:12px; font-weight:800; color:#34d399;">تشغيل ▶</span>' +
      '</button>'
    ).join("");

    grid.querySelectorAll("[data-tv-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        grid.querySelectorAll("[data-tv-key]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        playHaramChannel(btn.dataset.tvKey, 0);
      });
    });

    document.getElementById("haramSwitchServerBtn")?.addEventListener("click", () => {
      const ch = HARAM_CHANNELS_CONFIG.find((c) => c.key === activeHaramChannelKey) || HARAM_CHANNELS_CONFIG[0];
      const nextIdx = (activeHaramSourceIdx + 1) % (ch.hlsUrls.length + 1);
      playHaramChannel(ch.key, nextIdx);
    });

    playHaramChannel(activeHaramChannelKey, 0);
  }

  // ================= 3. AUDIO TAFSIR (الخلاصة من تفسير الطبري) =================
  async function initAudioTafsirPane() {
    if (audioTafsirInitialized) return;
    audioTafsirInitialized = true;

    const surahSel = document.getElementById("atafsirSurahSelect");
    if (surahSel) {
      surahSel.innerHTML = SURAH_NAMES_114.map((name, i) => `<option value="${i + 1}">${i + 1}. سورة ${name}</option>`).join("");
      surahSel.value = "1";
    }

    try {
      const res = await fetch(TAFSIR_LIST_API);
      if (res.ok) {
        const json = await res.json();
        const t = json?.tafasir?.[0] || json?.tafasir;
        if (t?.id) audioTafsirId = t.id;
        if (t?.name) {
          const h = document.getElementById("atafsirBookTitle");
          if (h) h.textContent = `🎧 ${t.name}`;
        }
      }
    } catch {}

    loadAudioTafsirSurah(1);
  }

  async function loadAudioTafsirSurah(surahId) {
    const grid = document.getElementById("atafsirTracksGrid");
    const countEl = document.getElementById("atafsirCountBadge");
    if (!grid) return;

    grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding:22px; color:#e0be74;">⏳ جاري جلب التفسير الصوتي لسورة ${SURAH_NAMES_114[surahId - 1] || surahId}...</p>`;
    try {
      const res = await fetch(`${TAFSIR_SURAH_API}?tafsir=${audioTafsirId}&sura=${surahId}&language=ar`);
      if (!res.ok) throw new Error("HTTP");
      const json = await res.json();
      const soar = json?.tafasir?.soar || {};
      audioTafsirTracks = soar[String(surahId)] || soar[surahId] || [];
      audioTafsirCurrentIdx = -1;
      if (countEl) countEl.textContent = `${audioTafsirTracks.length} مقطع صوتي`;
      renderAudioTafsirTracks();
    } catch {
      grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding:22px; opacity:0.7;">تعذر تحميل التفسير الصوتي — تأكد من الاتصال بالإنترنت.</p>`;
    }
  }

  function renderAudioTafsirTracks() {
    const grid = document.getElementById("atafsirTracksGrid");
    const q = (document.getElementById("atafsirSearchInput")?.value || "").trim().toLowerCase();
    if (!grid) return;

    const items = audioTafsirTracks
      .map((tr, idx) => ({ ...tr, _idx: idx }))
      .filter((tr) => !q || String(tr.name || "").toLowerCase().includes(q));

    if (!items.length) {
      grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding:18px; opacity:0.7;">لا توجد مقاطع مطابقة للبحث.</p>`;
      return;
    }

    grid.innerHTML = items.map((tr) => `
      <button type="button" class="atafsir-track-item ${tr._idx === audioTafsirCurrentIdx ? "playing" : ""}" data-at-idx="${tr._idx}">
        <span>🎙️ ${safeEsc(tr.name || `مقطع ${tr._idx + 1}`)}</span>
        <span style="font-size:11px; opacity:0.85;">${tr._idx === audioTafsirCurrentIdx ? "يُشغّل 🔊" : "▶"}</span>
      </button>
    `).join("");

    grid.querySelectorAll("[data-at-idx]").forEach((btn) => {
      btn.addEventListener("click", () => playAudioTafsirTrack(Number(btn.dataset.atIdx)));
    });
  }

  function playAudioTafsirTrack(idx) {
    const tr = audioTafsirTracks[idx];
    const aud = document.getElementById("atafsirAudioEl");
    const lbl = document.getElementById("atafsirNowLabel");
    if (!tr || !tr.url || !aud) return;

    stopHaramTv();
    audioTafsirCurrentIdx = idx;
    if (lbl) lbl.textContent = `🎙️ يُشغّل الآن: ${tr.name || `مقطع ${idx + 1}`}`;
    aud.src = tr.url;
    aud.playbackRate = AT_SPEEDS[atSpeedIdx];
    aud.play().catch(() => toast("اضغط ▶ لبدء الاستماع."));
    renderAudioTafsirTracks();

    aud.onended = () => {
      const autoNext = document.getElementById("atafsirAutoNextChk")?.checked;
      if (autoNext && idx + 1 < audioTafsirTracks.length) {
        playAudioTafsirTrack(idx + 1);
      }
    };
  }

  // ================= 4. MOUNT INTO #tab-islamic WITHOUT BREAKING script.js =================
  function mountIntoIslamicTab() {
    const subNav = document.getElementById("islamicSubNav");
    const tabIslamic = document.getElementById("tab-islamic");
    if (!subNav || !tabIslamic) return;

    injectStyles();

    // أ) إضافة شريط الفلاتر السريعة لإذاعات القرآن فوق #radioGrid
    const radioPane = document.getElementById("ipane-radio");
    const radioSearch = document.getElementById("radioSearchInput");
    if (radioPane && radioSearch && !document.getElementById("radioQuickCatsBar")) {
      const strip = document.createElement("div");
      strip.id = "radioQuickCatsBar";
      strip.className = "radio-cats-strip";
      strip.innerHTML = RADIO_QUICK_CATS.map((c, i) => `
        <button type="button" class="radio-cat-pill ${i === 0 ? "active" : ""}" data-rcat-q="${safeEsc(c.q)}">${c.label}</button>
      `).join("");
      radioSearch.parentElement?.insertAdjacentElement("afterend", strip);

      strip.querySelectorAll("[data-rcat-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          strip.querySelectorAll("[data-rcat-q]").forEach((b) => b.classList.toggle("active", b === btn));
          radioSearch.value = btn.dataset.rcatQ || "";
          radioSearch.dispatchEvent(new Event("input", { bubbles: true }));
        });
      });
    }

    // ب) إضافة زرّي «البث المباشر للحرمين» و«التفسير الصوتي» داخل #islamicSubNav
    if (!subNav.querySelector('[data-isub="livetv"]')) {
      subNav.insertAdjacentHTML("beforeend", `
        <button class="lib-sub-btn" data-isub="livetv">📺 بث الحرمين</button>
        <button class="lib-sub-btn" data-isub="atafsir">🎧 التفسير الصوتي</button>
      `);
    }

    // ج) إضافة المحتوى (panes) داخل #tab-islamic
    if (!document.getElementById("ipane-livetv")) {
      tabIslamic.insertAdjacentHTML("beforeend", `
        <!-- 5. البث المباشر من الحرمين الشريفين (مكة والمدينة — v79 متعدد السيرفرات) -->
        <div class="islamic-pane hidden" id="ipane-livetv">
          <div class="haram-tv-stage">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <div>
                <h3 style="margin:0; color:#e0be74; font-size:17px;">🕋 البث المباشر من المسجد الحرام والمسجد النبوي</h3>
                <div id="haramTvNowLabel" style="font-size:12px; opacity:0.82; margin-top:3px;">اختر قناة مكة أو المدينة للمشاهدة الحية 24/7</div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="radio-cat-pill" id="haramSwitchServerBtn">📡 سيرفر بديل</button>
                <a id="haramYoutubeDirectBtn" href="https://www.youtube.com/results?search_query=مباشر+قناة+القرآن+الكريم" target="_blank" rel="noopener" class="radio-cat-pill" style="text-decoration:none; border-color:rgba(248,113,113,0.55); color:#fca5a5;">▶️ يوتيوب مباشر ↗</a>
                <button type="button" class="radio-cat-pill" id="btnStopHaramTv" style="border-color:rgba(248,113,113,0.45); color:#fca5a5;">⏹ إيقاف</button>
              </div>
            </div>
            <div class="haram-tv-video-wrap">
              <span class="haram-live-dot">مباشر LIVE</span>
              <video id="haramLiveVideoEl" controls playsinline></video>
              <div id="haramAudioFallbackOverlay" class="hidden" style="position:absolute; inset:0; background:radial-gradient(circle at center, rgba(14,52,38,0.96), rgba(5,16,12,0.98)); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; text-align:center; padding:18px; z-index:4;">
                <div style="font-size:42px;">🕋</div>
                <strong id="haramAudioFallbackTitle" style="color:#f4d88c; font-size:16px;">البث الصوتي الحي من الحرمين</strong>
                <div style="font-size:12px; color:rgba(247,243,232,0.8); max-width:340px;">سيرفرات الفيديو محجوبة مؤقتاً على شبكتك — يعمل الآن البث الصوتي المباشر، أو اضغط «يوتيوب مباشر ↗» بالأعلى لمشاهدة الفيديو HD.</div>
              </div>
            </div>
            <div class="haram-tv-channels" id="haramTvChannelsGrid">
              <p style="opacity:0.7; font-size:13px;">جاري تحميل قنوات البث الحي...</p>
            </div>
          </div>
        </div>

        <!-- 6. التفسير الصوتي المسموع (الخلاصة من تفسير الطبري) -->
        <div class="islamic-pane hidden" id="ipane-atafsir">
          <div class="atafsir-card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <div>
                <h3 id="atafsirBookTitle" style="margin:0; color:#e0be74; font-size:17px;">🎧 التفسير الصوتي المسموع (الخلاصة من تفسير الطبري)</h3>
                <div style="font-size:12px; opacity:0.75; margin-top:2px;">استمع لتفسير آيات القرآن الكريم بصوت واضح أثناء القيادة أو قبل النوم</div>
              </div>
              <span id="atafsirCountBadge" style="font-size:11.5px; color:#34d399; font-weight:700;">—</span>
            </div>

            <div class="atafsir-controls-row">
              <select id="atafsirSurahSelect" class="atafsir-select"></select>
              <input type="search" id="atafsirSearchInput" class="atafsir-select" placeholder="ابحث برقم الآية أو الكلمة داخل مقاطع السورة..." autocomplete="off" />
            </div>

            <div class="atafsir-player-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong id="atafsirNowLabel" style="font-size:13px; color:#e0be74;">اختر مقطعاً من الأسفل للاستماع</strong>
                <div style="display:flex; gap:6px; align-items:center;">
                  <label style="font-size:11.5px; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                    <input type="checkbox" id="atafsirAutoNextChk" checked style="accent-color:#e0be74;" />
                    <span>تشغيل متتابع تلقائي</span>
                  </label>
                  <button type="button" class="radio-cat-pill" id="btnAtSpeed" style="padding:3px 10px; font-size:11px;">1x</button>
                </div>
              </div>
              <audio id="atafsirAudioEl" controls preload="none" style="width:100%; height:38px;"></audio>
            </div>

            <div class="atafsir-tracks-grid" id="atafsirTracksGrid"></div>
          </div>
        </div>
      `);
    }

    // ربط أزرار التبويب الفرعية الجديدة بنفس منطق switchIslamicSubTab
    subNav.querySelectorAll('[data-isub="livetv"], [data-isub="atafsir"]').forEach((btn) => {
      if (btn.dataset.liveBound === "1") return;
      btn.dataset.liveBound = "1";
      btn.addEventListener("click", () => {
        const subKey = btn.dataset.isub;
        if (typeof switchIslamicSubTab === "function") {
          switchIslamicSubTab(subKey);
        } else {
          subNav.querySelectorAll("[data-isub]").forEach((b) => b.classList.toggle("active", b.dataset.isub === subKey));
          tabIslamic.querySelectorAll(".islamic-pane").forEach((p) => {
            p.classList.toggle("active", p.id === `ipane-${subKey}`);
            p.classList.toggle("hidden", p.id !== `ipane-${subKey}`);
          });
        }
        if (subKey === "livetv") loadHaramLiveChannels();
        if (subKey === "atafsir") initAudioTafsirPane();
      });
    });

    // إيقاف البث التلفزيوني عند الانتقال لتبويب فرعي آخر
    subNav.querySelectorAll('[data-isub]:not([data-isub="livetv"])').forEach((btn) => {
      btn.addEventListener("click", () => stopHaramTv());
    });

    document.getElementById("btnStopHaramTv")?.addEventListener("click", () => {
      stopHaramTv();
      const lbl = document.getElementById("haramTvNowLabel");
      if (lbl) lbl.textContent = "تم إيقاف البث — اختر قناة لإعادة التشغيل";
    });

    document.getElementById("atafsirSurahSelect")?.addEventListener("change", (e) => {
      loadAudioTafsirSurah(Number(e.target.value) || 1);
    });
    document.getElementById("atafsirSearchInput")?.addEventListener("input", renderAudioTafsirTracks);
    document.getElementById("btnAtSpeed")?.addEventListener("click", (e) => {
      atSpeedIdx = (atSpeedIdx + 1) % AT_SPEEDS.length;
      const spd = AT_SPEEDS[atSpeedIdx];
      const aud = document.getElementById("atafsirAudioEl");
      if (aud) aud.playbackRate = spd;
      e.currentTarget.textContent = `${spd}x`;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountIntoIslamicTab, 80));
  } else {
    setTimeout(mountIntoIslamicTab, 80);
  }
})();
