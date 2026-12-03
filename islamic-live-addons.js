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

  // ================= 2. HLS.JS LOADER FOR HARAMAIN LIVE TV =================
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
  }

  async function playHaramStream(url, name) {
    const vid = document.getElementById("haramLiveVideoEl");
    const status = document.getElementById("haramTvNowLabel");
    if (!vid || !url) return;

    // إيقاف أي تلاوة صوتية أو تفسير صوتي أثناء مشاهدة البث الحي
    document.getElementById("atafsirAudioEl")?.pause();
    stopHaramTv();
    if (status) status.textContent = `⏳ جاري تشغيل ${name}...`;

    if (vid.canPlayType("application/vnd.apple.mpegurl")) {
      vid.src = url;
      vid.play().then(() => {
        if (status) status.textContent = `📺 يُعرض الآن: ${name}`;
      }).catch(() => {
        if (status) status.textContent = `📺 ${name} — اضغط زر التشغيل ▶`;
      });
      return;
    }

    const ok = await ensureHlsJs();
    if (ok && window.Hls && window.Hls.isSupported()) {
      const hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
      activeHlsInstance = hls;
      hls.loadSource(url);
      hls.attachMedia(vid);
      hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
        vid.play().then(() => {
          if (status) status.textContent = `📺 يُعرض الآن: ${name}`;
        }).catch(() => {
          if (status) status.textContent = `📺 ${name} — اضغط زر التشغيل ▶`;
        });
      });
      hls.on(window.Hls.Events.ERROR, (_, data) => {
        if (data?.fatal && status) status.textContent = "تعذر تشغيل البث حالياً — جرّب القناة الأخرى أو أعد المحاولة.";
      });
    } else {
      vid.src = url;
      vid.play().catch(() => {});
      if (status) status.textContent = `📺 ${name}`;
    }
  }

  async function loadHaramLiveChannels() {
    if (tvChannelsLoaded) return;
    tvChannelsLoaded = true;
    const grid = document.getElementById("haramTvChannelsGrid");
    if (!grid) return;

    const fallbackChannels = [
      { id: 3, name: "قناة القرآن الكريم (بث مباشر من مكة المكرمة)", url: "https://win.holol.com/live/quran/playlist.m3u8" },
      { id: 4, name: "قناة السنة النبوية (بث مباشر من المدينة المنورة)", url: "https://win.holol.com/live/sunnah/playlist.m3u8" }
    ];

    let channels = fallbackChannels;
    try {
      const res = await fetch(LIVE_TV_API);
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.livetv) && json.livetv.length) {
          channels = json.livetv;
        }
      }
    } catch {}

    grid.innerHTML = channels.map((ch, idx) => `
      <button type="button" class="haram-ch-btn ${idx === 0 ? "active" : ""}" data-tv-url="${safeEsc(ch.url)}" data-tv-name="${safeEsc(ch.name)}">
        <div>
          <strong style="display:block; font-size:14px; color:#e0be74;">${idx === 0 ? "🕋" : "🕌"} ${safeEsc(ch.name)}</strong>
          <span style="font-size:11.5px; opacity:0.75;">بث تلفزيوني مباشر 24 ساعة (HD)</span>
        </div>
        <span style="font-size:12px; font-weight:700; color:#34d399;">تشغيل ▶</span>
      </button>
    `).join("");

    grid.querySelectorAll("[data-tv-url]").forEach((btn) => {
      btn.addEventListener("click", () => {
        grid.querySelectorAll("[data-tv-url]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        playHaramStream(btn.dataset.tvUrl, btn.dataset.tvName);
      });
    });

    if (channels[0]?.url) playHaramStream(channels[0].url, channels[0].name);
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
        <!-- 5. البث المباشر من الحرمين الشريفين (مكة والمدينة) -->
        <div class="islamic-pane hidden" id="ipane-livetv">
          <div class="haram-tv-stage">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <div>
                <h3 style="margin:0; color:#e0be74; font-size:17px;">🕋 البث التلفزيوني المباشر من الحرمين الشريفين</h3>
                <div id="haramTvNowLabel" style="font-size:12px; opacity:0.78; margin-top:2px;">اختر قناة مكة أو المدينة للمشاهدة الحية 24/7</div>
              </div>
              <button type="button" class="radio-cat-pill" id="btnStopHaramTv" style="border-color:rgba(248,113,113,0.5); color:#fca5a5;">⏹ إيقاف البث</button>
            </div>
            <div class="haram-tv-video-wrap">
              <span class="haram-live-dot">مباشر LIVE</span>
              <video id="haramLiveVideoEl" controls playsinline></video>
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
