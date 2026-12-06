/* ============================================================================
 *  js/core/global-audio-bridge.js — الجسر الموحد للصوت الدائم بين الصفحات +
 *  إشعار شاشة القفل الرسمي + معالج السحب من الجنب وزر الرجوع الذكي (v68)
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__TILAWAT_GLOBAL_BRIDGE_LOADED__) return;
  window.__TILAWAT_GLOBAL_BRIDGE_LOADED__ = true;

  const STATE_KEY = "tilawat_global_audio_state_v1";
  const getMediaPlugin = () => window.Capacitor?.Plugins?.TilawatMedia || null;
  const getAdhanPlugin = () => window.Capacitor?.Plugins?.TilawatAdhan || null;

  function loadSavedAudioState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || "null"); } catch { return null; }
  }
  function saveAudioState(obj) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify({ ...obj, updatedAt: Date.now() })); } catch {}
  }
  function clearAudioState() {
    try { localStorage.removeItem(STATE_KEY); } catch {}
  }

  function fmtSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function getAbsoluteIconUrl() {
    try { return new URL("assets/icon-512.png", window.location.href).href; } catch { return "assets/icon-512.png"; }
  }

  // ==================== 1. معالج زر الرجوع والسحب من الجنب ====================
  window.__tilawatHandleNativeBack = function () {
    // 1) إغلاق أي نافذة منبثقة (Modal / Overlay) مفتوحة حالياً
    const openModals = Array.from(document.querySelectorAll(
      ".modal-backdrop:not(.hidden), .tp-modal-backdrop:not(.hidden), .asbab-backdrop:not(.hidden), #tilawatCinematicAdhan:not(.hidden), #fullPlayerOverlay:not(.hidden), #driveModeOverlay:not(.hidden)"
    ));
    if (openModals.length) {
      const topModal = openModals[openModals.length - 1];
      if (topModal.id === "tilawatCinematicAdhan" && typeof window.closeTilawatAdhanStage === "function") {
        window.closeTilawatAdhanStage();
      } else {
        topModal.classList.add("hidden");
      }
      return "handled";
    }

    // 2) في الصفحة الرئيسية index.html: لو المستخدم في تبويب فرعي يرجع للرئيسية بدل الخروج
    const activeTab = document.querySelector(".tab-section.active");
    if (activeTab && activeTab.id && activeTab.id !== "tab-home") {
      const homeNavBtn = document.querySelector('[data-tab="home"], .nav-btn[data-tab="home"], .bottom-nav-item[data-tab="home"]');
      if (homeNavBtn) {
        homeNavBtn.click();
        return "handled";
      }
    }
    return "none";
  };

  // ==================== 2. تحديث MediaSession للمتصفح وشاشة القفل ====================
  function updateWebMediaSession(title, artist, album, playing, audioTarget) {
    if (!("mediaSession" in navigator)) return;
    try {
      const iconUrl = getAbsoluteIconUrl();
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || "تلاوة قرآنية",
        artist: (artist || "القرآن الكريم") + " • منصة تلاوات",
        album: album || "منصة تلاوات",
        artwork: [
          { src: iconUrl, sizes: "192x192", type: "image/png" },
          { src: iconUrl, sizes: "512x512", type: "image/png" }
        ]
      });
      navigator.mediaSession.playbackState = playing ? "playing" : "paused";

      navigator.mediaSession.setActionHandler("play", () => {
        if (audioTarget) audioTarget.play().catch(() => {});
        else document.getElementById("playPauseBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        if (audioTarget) audioTarget.pause();
        else document.getElementById("playPauseBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => {
        document.getElementById("prevBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("nexttrack", () => {
        document.getElementById("nextBtn")?.click();
      });
      navigator.mediaSession.setActionHandler("seekto", (d) => {
        if (audioTarget && isFinite(d.seekTime)) audioTarget.currentTime = d.seekTime;
      });
    } catch {}
  }

  // ==================== 3. الشريط العائم لاستمرار الصوت في المصحف والكتب والحديث ====================
  let webRelayAudio = null;

  function ensureFloatingMiniPlayer() {
    let bar = document.getElementById("tilawatBgMiniBar");
    if (bar) return bar;
    const st = document.createElement("style");
    st.textContent = [
      "#tilawatBgMiniBar { position:fixed; bottom:calc(12px + env(safe-area-inset-bottom,0px)); left:50%; transform:translateX(-50%); width:min(420px, calc(100% - 20px)); z-index:480; display:flex; align-items:center; gap:9px; padding:8px 11px; border-radius:999px; background:rgba(8,29,22,0.95); backdrop-filter:blur(18px); border:1.5px solid rgba(224,190,116,0.55); box-shadow:0 14px 36px rgba(0,0,0,0.55); color:#f7f3e8; direction:rtl; }",
      "#tilawatBgMiniBar.hidden { display:none !important; }",
      ".tbm-btn { width:34px; height:34px; border-radius:50%; border:none; cursor:pointer; display:grid; place-items:center; flex-shrink:0; font-size:13px; font-weight:800; }",
      ".tbm-play { background:linear-gradient(135deg,#eccd82,#c19442); color:#071711; }",
      ".tbm-close { background:rgba(239,68,68,0.18); color:#fca5a5; border:1px solid rgba(239,68,68,0.4); }",
      ".tbm-info { flex:1; min-width:0; }",
      ".tbm-title { font-size:12.5px; font-weight:800; color:#f4d88c; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
      ".tbm-sub { font-size:10.5px; color:#a7c5b8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }"
    ].join("\n");
    document.head.appendChild(st);

    bar = document.createElement("div");
    bar.id = "tilawatBgMiniBar";
    bar.className = "hidden";
    bar.innerHTML = [
      '<button type="button" class="tbm-btn tbm-play" id="tbmPlayBtn">⏸</button>',
      '<div class="tbm-info">',
      '  <div class="tbm-title" id="tbmTitle">تلاوة شغالة بالخلفية</div>',
      '  <div class="tbm-sub" id="tbmSub">منصة تلاوات</div>',
      '</div>',
      '<button type="button" class="tbm-btn tbm-close" id="tbmCloseBtn" title="إيقاف الصوت">✕</button>'
    ].join("");
    document.body.appendChild(bar);
    return bar;
  }

  // ==================== 4. التكامل في الصفحة الرئيسية (index.html) ====================
  function initIndexAudioBridge(audioEl) {
    const mediaPlugin = getMediaPlugin();
    let nativeProxyActive = false;
    let nativePollTimer = null;

    function readCurrentTrackMeta() {
      const title = document.getElementById("playerTitle")?.textContent?.trim() || "تلاوة قرآنية";
      const artist = document.getElementById("playerSub")?.textContent?.trim() || "منصة تلاوات";
      return { title, artist };
    }

    function syncWebAndSavedState(playing) {
      const { title, artist } = readCurrentTrackMeta();
      const url = audioEl.currentSrc || audioEl.src || "";
      updateWebMediaSession(title, artist, "منصة تلاوات", playing, audioEl);
      if (url && !url.startsWith("blob:")) {
        saveAudioState({ url, title, artist, currentSec: audioEl.currentTime || 0, playing });
      }
      if (mediaPlugin && !nativeProxyActive && url) {
        mediaPlugin.showMetadataNotification({ title, artist, album: "منصة تلاوات", playing }).catch(() => {});
      }
    }

    // عند التشغيل في الـ APK لرابط إنترنت (http/https): نُسلّمه للخدمة الأصلية ليعمل في الخلفية وبين كل الصفحات!
    if (mediaPlugin) {
      const origPlay = audioEl.play.bind(audioEl);
      audioEl.play = function () {
        const src = audioEl.currentSrc || audioEl.src || "";
        if (src && /^https?:\/\//i.test(src)) {
          const { title, artist } = readCurrentTrackMeta();
          const startSec = isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
          const rate = audioEl.playbackRate || 1.0;
          nativeProxyActive = true;
          try { audioEl.pause(); } catch {}
          saveAudioState({ url: src, title, artist, currentSec: startSec, playing: true });
          mediaPlugin.play({ url: src, title, artist, album: "منصة تلاوات", startSec, rate }).catch(() => {
            nativeProxyActive = false;
            origPlay().catch(() => {});
          });
          document.getElementById("audioPlayerBar")?.classList.remove("hidden");
          const pp = document.getElementById("playPauseBtn");
          if (pp) pp.textContent = "⏸";
          startNativeStatePolling();
          return Promise.resolve();
        }
        nativeProxyActive = false;
        return origPlay();
      };

      const origPause = audioEl.pause.bind(audioEl);
      audioEl.pause = function () {
        if (nativeProxyActive) {
          mediaPlugin.pause().catch(() => {});
          const pp = document.getElementById("playPauseBtn");
          if (pp) pp.textContent = "▶";
          const st = loadSavedAudioState();
          if (st) saveAudioState({ ...st, playing: false });
          return;
        }
        return origPause();
      };

      // ربط شريط التمرير (SeekBar) والسرعة بالمشغل الأصلي
      const seekBar = document.getElementById("seekBar");
      seekBar?.addEventListener("input", () => {
        if (!nativeProxyActive) return;
        mediaPlugin.getState().then((st) => {
          if (st && st.durationSec > 0) {
            const target = (Number(seekBar.value) / 100) * st.durationSec;
            mediaPlugin.seek({ sec: target }).catch(() => {});
          }
        }).catch(() => {});
      });

      document.getElementById("playPauseBtn")?.addEventListener("click", (e) => {
        if (!nativeProxyActive) return;
        e.stopImmediatePropagation();
        mediaPlugin.getState().then((st) => {
          if (st && st.playing) {
            mediaPlugin.pause().catch(() => {});
            const pp = document.getElementById("playPauseBtn");
            if (pp) pp.textContent = "▶";
          } else {
            mediaPlugin.resume().catch(() => {});
            const pp = document.getElementById("playPauseBtn");
            if (pp) pp.textContent = "⏸";
          }
        }).catch(() => {});
      }, true);

      function startNativeStatePolling() {
        if (nativePollTimer) return;
        nativePollTimer = setInterval(async () => {
          if (!nativeProxyActive) return;
          try {
            const st = await mediaPlugin.getState();
            if (!st || !st.active) {
              nativeProxyActive = false;
              const pp = document.getElementById("playPauseBtn");
              if (pp) pp.textContent = "▶";
              return;
            }
            const curEl = document.getElementById("currentTime");
            const durEl = document.getElementById("totalDuration");
            const sb = document.getElementById("seekBar");
            const pp = document.getElementById("playPauseBtn");
            if (curEl) curEl.textContent = fmtSec(st.currentSec);
            if (durEl && st.durationSec > 0) durEl.textContent = fmtSec(st.durationSec);
            if (sb && st.durationSec > 0) sb.value = String((st.currentSec / st.durationSec) * 100);
            if (pp) pp.textContent = st.playing ? "⏸" : "▶";
            saveAudioState({
              url: st.url,
              title: st.title,
              artist: st.artist,
              currentSec: st.currentSec,
              playing: st.playing
            });
          } catch {}
        }, 700);
      }

      // الاستماع لأزرار إشعار شاشة القفل (التالي / السابق / انتهاء / إيقاف)
      window.addEventListener("tilawat-native-media", (ev) => {
        const t = ev?.detail?.type;
        if (t === "next") document.getElementById("nextBtn")?.click();
        else if (t === "prev") document.getElementById("prevBtn")?.click();
        else if (t === "ended") document.getElementById("nextBtn")?.click();
        else if (t === "stop") {
          nativeProxyActive = false;
          clearAudioState();
          const pp = document.getElementById("playPauseBtn");
          if (pp) pp.textContent = "▶";
        } else if (t === "play" || t === "pause") {
          if (!nativeProxyActive) {
            if (t === "play") origPlay().catch(() => {});
            else origPause();
          }
        }
      });

      // إذا عاد المستخدم لـ index.html وهناك تلاوة شغالة في الخلفية نُظهر شريطها تلقائياً
      mediaPlugin.getState().then((st) => {
        if (st && st.active && !st.metadataOnly) {
          nativeProxyActive = true;
          document.getElementById("audioPlayerBar")?.classList.remove("hidden");
          const pt = document.getElementById("playerTitle");
          const ps = document.getElementById("playerSub");
          if (pt) pt.textContent = st.title || "تلاوة قرآنية";
          if (ps) ps.textContent = st.artist || "منصة تلاوات";
          startNativeStatePolling();
        }
      }).catch(() => {});
    }

    audioEl.addEventListener("play", () => syncWebAndSavedState(true));
    audioEl.addEventListener("pause", () => {
      if (!nativeProxyActive) syncWebAndSavedState(false);
    });
    audioEl.addEventListener("timeupdate", () => {
      if (nativeProxyActive || audioEl.paused) return;
      const url = audioEl.currentSrc || audioEl.src || "";
      if (url && !url.startsWith("blob:")) {
        const { title, artist } = readCurrentTrackMeta();
        saveAudioState({ url, title, artist, currentSec: audioEl.currentTime || 0, playing: true });
      }
    });
  }

  // ==================== 5. استمرار الصوت في الصفحات الفرعية (الكتب/الحديث/المصحف) ====================
  function initSubPageAudioBridge() {
    const mediaPlugin = getMediaPlugin();
    const localMushafAudio = document.getElementById("audioPlayer");

    // في المصحف: إذا شغّل المستخدم تلاوة من داخل المصحف، نوقف تلاوة الخلفية ونعرض إشعار تلاوة المصحف
    if (localMushafAudio) {
      localMushafAudio.addEventListener("play", () => {
        if (webRelayAudio) { try { webRelayAudio.pause(); } catch {} }
        document.getElementById("tilawatBgMiniBar")?.classList.add("hidden");
        const sTitle = document.getElementById("surahScreenTitle")?.textContent?.trim() || "المصحف الشريف";
        const rSel = document.getElementById("reciterSelect");
        const rName = rSel && rSel.selectedOptions?.[0]?.textContent?.trim() || "تلاوة من المصحف";
        updateWebMediaSession(sTitle, rName, "منصة تلاوات • المصحف", true, localMushafAudio);
        if (mediaPlugin) {
          mediaPlugin.showMetadataNotification({ title: sTitle, artist: rName, album: "المصحف الشريف", playing: true }).catch(() => {});
        }
      });
      localMushafAudio.addEventListener("pause", () => {
        if (mediaPlugin) {
          const sTitle = document.getElementById("surahScreenTitle")?.textContent?.trim() || "المصحف الشريف";
          mediaPlugin.showMetadataNotification({ title: sTitle, artist: "المصحف الشريف", album: "منصة تلاوات", playing: false }).catch(() => {});
        }
      });
    }

    // 1) في نسخة الـ APK: التحقق من الخدمة الأصلية (الصوت مستمر بالفعل بدون انقطاع!)
    if (mediaPlugin) {
      mediaPlugin.getState().then((st) => {
        if (!st || !st.active || st.metadataOnly) return;
        const bar = ensureFloatingMiniPlayer();
        const titleEl = document.getElementById("tbmTitle");
        const subEl = document.getElementById("tbmSub");
        const playBtn = document.getElementById("tbmPlayBtn");
        const closeBtn = document.getElementById("tbmCloseBtn");
        if (titleEl) titleEl.textContent = st.title || "تلاوة بالخلفية";
        if (subEl) subEl.textContent = (st.artist || "منصة تلاوات") + " • شغال بالخلفية";
        if (playBtn) playBtn.textContent = st.playing ? "⏸" : "▶";
        bar.classList.remove("hidden");

        let isPl = Boolean(st.playing);
        playBtn?.addEventListener("click", () => {
          if (isPl) {
            mediaPlugin.pause().catch(() => {});
            isPl = false;
            playBtn.textContent = "▶";
          } else {
            mediaPlugin.resume().catch(() => {});
            isPl = true;
            playBtn.textContent = "⏸";
          }
        });
        closeBtn?.addEventListener("click", () => {
          mediaPlugin.stop().catch(() => {});
          clearAudioState();
          bar.classList.add("hidden");
        });
      }).catch(() => {});
      return;
    }

    // 2) في الويب (خارج الـ APK): استكمال التلاوة التي كانت شغالة في index.html من نفس الثانية!
    const saved = loadSavedAudioState();
    if (!saved || !saved.playing || !saved.url || (Date.now() - (saved.updatedAt || 0)) > 600000) return;

    const bar = ensureFloatingMiniPlayer();
    const titleEl = document.getElementById("tbmTitle");
    const subEl = document.getElementById("tbmSub");
    const playBtn = document.getElementById("tbmPlayBtn");
    const closeBtn = document.getElementById("tbmCloseBtn");

    if (titleEl) titleEl.textContent = saved.title || "تلاوة قرآنية";
    if (subEl) subEl.textContent = saved.artist || "منصة تلاوات";
    bar.classList.remove("hidden");

    webRelayAudio = new Audio(saved.url);
    webRelayAudio.preload = "auto";
    webRelayAudio.addEventListener("loadedmetadata", () => {
      if (saved.currentSec > 0 && saved.currentSec < (webRelayAudio.duration || 99999)) {
        webRelayAudio.currentTime = saved.currentSec;
      }
    }, { once: true });

    const tryStart = () => {
      webRelayAudio.play().then(() => {
        if (playBtn) playBtn.textContent = "⏸";
        updateWebMediaSession(saved.title, saved.artist, "منصة تلاوات", true, webRelayAudio);
      }).catch(() => {
        if (playBtn) playBtn.textContent = "▶";
        if (subEl) subEl.textContent = (saved.artist || "") + " — اضغط ▶ لاستكمال الصوت";
      });
    };
    tryStart();

    webRelayAudio.addEventListener("timeupdate", () => {
      if (!webRelayAudio.paused) {
        saveAudioState({ ...saved, currentSec: webRelayAudio.currentTime || 0, playing: true });
      }
    });

    playBtn?.addEventListener("click", () => {
      if (webRelayAudio.paused) {
        tryStart();
      } else {
        webRelayAudio.pause();
        playBtn.textContent = "▶";
        saveAudioState({ ...saved, currentSec: webRelayAudio.currentTime || 0, playing: false });
      }
    });
    closeBtn?.addEventListener("click", () => {
      webRelayAudio.pause();
      clearAudioState();
      bar.classList.add("hidden");
    });
  }

  function bootGlobalBridge() {
// طلب الصلاحيات الأساسية مرة واحدة بهدوء داخل التطبيق
    const adhanPl = getAdhanPlugin();
    if (adhanPl && !localStorage.getItem("tilawat_perms_asked_v68")) {
      localStorage.setItem("tilawat_perms_asked_v68", "1");
      setTimeout(() => { adhanPl.requestPermissions().catch(() => {}); }, 1800);
    }

    const indexAudio = document.getElementById("audioElement");
    if (indexAudio) {
      initIndexAudioBridge(indexAudio);
    } else {
      initSubPageAudioBridge();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootGlobalBridge);
  } else {
    bootGlobalBridge();
  }
})();
