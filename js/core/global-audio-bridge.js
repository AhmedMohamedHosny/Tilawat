/* ============================================================================
 *  js/core/global-audio-bridge.js — الصوت الدائم بين الصفحات + إشعار شاشة القفل + الرجوع الذكي (v69)
 * ============================================================================ */
(function () {
  "use strict";
  if (window.__TILAWAT_GLOBAL_BRIDGE_LOADED__) return;
  window.__TILAWAT_GLOBAL_BRIDGE_LOADED__ = true;

  const STATE_KEY = "tilawat_global_audio_state_v1";
  const SVG_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>';
  const SVG_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>';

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
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(Math.floor(sec % 60)).padStart(2, "0");
  }
  function getAbsoluteIconUrl() {
    try { return new URL("assets/icon-512.png", window.location.href).href; } catch { return "assets/icon-512.png"; }
  }

  function syncIndexPlayerButtons(playing) {
    const svg = playing ? SVG_PAUSE : SVG_PLAY;
    const pp = document.getElementById("playPauseBtn");
    const fullBtn = document.getElementById("fullPlayPauseBtn");
    const amwBtn = document.getElementById("amwPlayPauseBtn");
    const drvBtn = document.getElementById("drivePlayPauseBtn");
    if (pp) pp.innerHTML = svg;
    if (fullBtn) fullBtn.innerHTML = svg;
    if (amwBtn) amwBtn.innerHTML = svg;
    if (drvBtn) drvBtn.innerHTML = svg;
    document.getElementById("audioPlayerBar")?.classList.toggle("is-playing", Boolean(playing));
    document.getElementById("fullPlayerModal")?.classList.toggle("is-playing", Boolean(playing));
    document.getElementById("showPlayerFab")?.classList.toggle("is-playing", Boolean(playing));
  }

  // ==================== 1. معالج السحب من الجنب وزر الرجوع الذكي ====================
  window.__tilawatHandleNativeBack = function () {
    // 1) إغلاق أي نافذة منبثقة مفتوحة
    const openModals = Array.from(document.querySelectorAll(
      ".modal-backdrop:not(.hidden), .tp-modal-backdrop:not(.hidden), .asbab-backdrop:not(.hidden), #tilawatCinematicAdhan:not(.hidden), #fullPlayerModal:not(.hidden), #fullPlayerOverlay:not(.hidden), #driveModeOverlay:not(.hidden)"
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

    // 2) في صفحة الكتب والحديث (hadith.html): الرجوع من الكتاب أو المفضلة إلى قائمة المكتبة
    const bookView = document.getElementById("bookView");
    if (bookView && !bookView.classList.contains("hidden")) {
      document.getElementById("btnBackToBooks")?.click();
      return "handled";
    }
    const favsView = document.getElementById("favoritesView");
    if (favsView && !favsView.classList.contains("hidden")) {
      document.getElementById("btnBackFromFavs")?.click();
      return "handled";
    }
    const ihView = document.getElementById("islamhouseView");
    if (ihView && !ihView.classList.contains("hidden")) {
      document.getElementById("btnBackFromIH")?.click();
      return "handled";
    }

    // 3) في الصفحة الرئيسية (index.html): الرجوع من أي تبويب فرعي للرئيسية أولاً
    const activeTab = document.querySelector(".tab-section.active");
    if (activeTab && activeTab.id && activeTab.id !== "tab-home") {
      const homeBtn = document.querySelector('[data-tab="home"], .nav-btn[data-tab="home"], .bottom-nav-item[data-tab="home"]');
      if (homeBtn) {
        homeBtn.click();
        return "handled";
      }
    }
    return "none";
  };

  // ==================== 2. MediaSession للمتصفح وشاشة القفل ====================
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
      navigator.mediaSession.setActionHandler("previoustrack", () => document.getElementById("prevBtn")?.click());
      navigator.mediaSession.setActionHandler("nexttrack", () => document.getElementById("nextBtn")?.click());
      navigator.mediaSession.setActionHandler("seekto", (d) => {
        if (audioTarget && isFinite(d.seekTime)) audioTarget.currentTime = d.seekTime;
      });
    } catch {}
  }

  // ==================== 3. الشريط العائم لاستمرار التلاوة بين الصفحات ====================
  let webRelayAudio = null;
  function ensureFloatingMiniPlayer() {
    let bar = document.getElementById("tilawatBgMiniBar");
    if (bar) return bar;
    const st = document.createElement("style");
    st.textContent = [
      "#tilawatBgMiniBar{position:fixed;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(420px,calc(100% - 20px));z-index:480;display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:999px;background:rgba(8,29,22,0.96);backdrop-filter:blur(18px);border:1.5px solid rgba(224,190,116,0.55);box-shadow:0 12px 34px rgba(0,0,0,0.55);color:#f7f3e8;direction:rtl;}",
      "#tilawatBgMiniBar.hidden{display:none!important;}",
      ".tbm-btn{width:34px;height:34px;border-radius:50%;border:none;cursor:pointer;display:grid;place-items:center;flex-shrink:0;font-size:13px;font-weight:800;}",
      ".tbm-play{background:linear-gradient(135deg,#eccd82,#c19442);color:#071711;}",
      ".tbm-close{background:rgba(239,68,68,0.18);color:#fca5a5;border:1px solid rgba(239,68,68,0.4);}",
      ".tbm-info{flex:1;min-width:0;}",
      ".tbm-title{font-size:12.5px;font-weight:800;color:#f4d88c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".tbm-sub{font-size:10.5px;color:#a7c5b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}"
    ].join("\n");
    document.head.appendChild(st);

    bar = document.createElement("div");
    bar.id = "tilawatBgMiniBar";
    bar.className = "hidden";
    bar.innerHTML = '<button type="button" class="tbm-btn tbm-play" id="tbmPlayBtn">⏸</button><div class="tbm-info"><div class="tbm-title" id="tbmTitle">تلاوة بالخلفية</div><div class="tbm-sub" id="tbmSub">منصة تلاوات</div></div><button type="button" class="tbm-btn tbm-close" id="tbmCloseBtn" title="إيقاف الصوت">✕</button>';
    document.body.appendChild(bar);
    return bar;
  }

  // ==================== 4. جسر الصفحة الرئيسية (index.html) ====================
  function initIndexAudioBridge(audioEl) {
    const mediaPlugin = getMediaPlugin();
    let nativeProxyActive = false;
    let nativePollTimer = null;

    function readCurrentTrackMeta() {
      const title = document.getElementById("playerTitle")?.textContent?.trim() || "تلاوة قرآنية";
      const artist =
        document.getElementById("playerSub")?.textContent?.trim() ||
        document.getElementById("playerSubtitle")?.textContent?.trim() ||
        "منصة تلاوات";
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

    if (mediaPlugin) {
      const origPlay = audioEl.play.bind(audioEl);
      const origPause = audioEl.pause.bind(audioEl);

      audioEl.play = function () {
        const src = audioEl.currentSrc || audioEl.src || "";
        if (src && /^https?:\/\//i.test(src)) {
          const { title, artist } = readCurrentTrackMeta();
          const startSec = isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
          const rate = audioEl.playbackRate || 1.0;
          nativeProxyActive = true;
          try { origPause(); } catch {}
          saveAudioState({ url: src, title, artist, currentSec: startSec, playing: true });
          mediaPlugin.play({ url: src, title, artist, album: "منصة تلاوات", startSec, rate }).catch(() => {
            nativeProxyActive = false;
            origPlay().catch(() => {});
          });
          document.getElementById("audioPlayerBar")?.classList.remove("hidden");
          syncIndexPlayerButtons(true);
          startNativeStatePolling();
          return Promise.resolve();
        }
        nativeProxyActive = false;
        return origPlay();
      };

      audioEl.pause = function () {
        if (nativeProxyActive) {
          mediaPlugin.pause().catch(() => {});
          syncIndexPlayerButtons(false);
          const st = loadSavedAudioState();
          if (st) saveAudioState({ ...st, playing: false });
          return;
        }
        return origPause();
      };

      const seekBar = document.getElementById("seekBar");
      seekBar?.addEventListener("input", () => {
        if (!nativeProxyActive) return;
        mediaPlugin.getState().then((st) => {
          if (st && st.durationSec > 0) {
            mediaPlugin.seek({ sec: (Number(seekBar.value) / 100) * st.durationSec }).catch(() => {});
          }
        }).catch(() => {});
      });

      document.getElementById("speedBtn")?.addEventListener("click", () => {
        if (!nativeProxyActive) return;
        setTimeout(() => {
          const rate = audioEl.playbackRate || 1.0;
          mediaPlugin.setRate({ rate }).catch(() => {});
        }, 40);
      });

      document.getElementById("playPauseBtn")?.addEventListener("click", (e) => {
        const srcUrl = audioEl.currentSrc || audioEl.src || loadSavedAudioState()?.url || "";
        const isHttp = Boolean(srcUrl && /^https?:\/\//i.test(srcUrl));
        if (!nativeProxyActive && !isHttp) return;
        e.stopImmediatePropagation();
        mediaPlugin.getState().then(async (st) => {
          if (st && st.active && !st.metadataOnly && st.playing) {
            await mediaPlugin.pause().catch(() => {});
            syncIndexPlayerButtons(false);
            const sv = loadSavedAudioState();
            if (sv) saveAudioState({ ...sv, playing: false });
          } else {
            const { title, artist } = readCurrentTrackMeta();
            const sv = loadSavedAudioState();
            const playUrl = (st && st.url) || srcUrl || (sv && sv.url) || "";
            const resumeSec = (st && st.currentSec > 0) ? st.currentSec : ((isFinite(audioEl.currentTime) && audioEl.currentTime > 0) ? audioEl.currentTime : (sv?.currentSec || 0));
            const rate = audioEl.playbackRate || 1.0;

            if (st && st.active && !st.metadataOnly && st.url) {
              nativeProxyActive = true;
              await mediaPlugin.resume().catch(() => {});
              syncIndexPlayerButtons(true);
              startNativeStatePolling();
              setTimeout(async () => {
                try {
                  const chk = await mediaPlugin.getState();
                  if (!chk || !chk.playing) {
                    if (playUrl) {
                      await mediaPlugin.play({ url: playUrl, title, artist, album: "منصة تلاوات", startSec: resumeSec, rate });
                    }
                  }
                } catch {}
              }, 450);
            } else if (playUrl && /^https?:\/\//i.test(playUrl)) {
              nativeProxyActive = true;
              try { origPause(); } catch {}
              saveAudioState({ url: playUrl, title, artist, currentSec: resumeSec, playing: true });
              await mediaPlugin.play({ url: playUrl, title, artist, album: "منصة تلاوات", startSec: resumeSec, rate }).catch(() => {
                nativeProxyActive = false;
                origPlay().catch(() => {});
              });
              syncIndexPlayerButtons(true);
              startNativeStatePolling();
              clearTimeout(window.__tilawatPlayWatchdog);
              window.__tilawatPlayWatchdog = setTimeout(async () => {
                try {
                  const chk = await mediaPlugin.getState();
                  const stuckAtZero = !chk || !chk.active || !chk.playing || (chk.currentSec === 0 && chk.durationSec === 0);
                  if (stuckAtZero && nativeProxyActive) {
                    nativeProxyActive = false;
                    mediaPlugin.stop().catch(() => {});
                    audioEl.src = playUrl;
                    try { audioEl.load(); } catch {}
                    if (resumeSec > 0) {
                      audioEl.addEventListener("loadedmetadata", () => { try { audioEl.currentTime = Math.min(resumeSec, audioEl.duration || resumeSec); } catch {} }, { once: true });
                    }
                    origPlay().then(() => syncIndexPlayerButtons(true)).catch(() => syncIndexPlayerButtons(false));
                  }
                } catch {}
              }, 2600);
            } else {
              nativeProxyActive = false;
              origPlay().catch(() => {});
            }
          }
        }).catch(() => {
          audioEl.play().catch(() => {});
        });
      }, true);

      function startNativeStatePolling() {
        if (nativePollTimer) return;
        nativePollTimer = setInterval(async () => {
          if (!nativeProxyActive) return;
          try {
            const st = await mediaPlugin.getState();
            if (!st || !st.active) {
              nativeProxyActive = false;
              syncIndexPlayerButtons(false);
              return;
            }
            const curEl = document.getElementById("currentTime");
            const durEl = document.getElementById("totalDuration");
            const sb = document.getElementById("seekBar");
            if (curEl) curEl.textContent = fmtSec(st.currentSec);
            if (durEl && st.durationSec > 0) durEl.textContent = fmtSec(st.durationSec);
            if (sb && st.durationSec > 0) sb.value = String((st.currentSec / st.durationSec) * 100);
            syncIndexPlayerButtons(Boolean(st.playing));
            try {
              const lpNow = JSON.parse(localStorage.getItem("last_played_track") || "null");
              if (lpNow && lpNow.surahId && typeof window.__tilawatOnAudioProgress === "function") {
                window.__tilawatOnAudioProgress({ reciterId: lpNow.reciterId, surahId: lpNow.surahId, currentSec: st.currentSec || 0, durationSec: st.durationSec || 0, isEnded: false, isListeningKhatmah: Boolean(lpNow.isListeningKhatmah) });
              }
            } catch {}
            saveAudioState({
              url: st.url,
              title: st.title,
              artist: st.artist,
              currentSec: st.currentSec,
              playing: st.playing
            });
            // syncLastPlayedFromNative
            if (st.url && Math.floor(st.currentSec || 0) % 5 === 0) {
              try {
                const prevLp = JSON.parse(localStorage.getItem("last_played_track") || "{}");
                localStorage.setItem("last_played_track", JSON.stringify({
                  ...prevLp,
                  title: st.title || prevLp.title || "تلاوة قرآنية",
                  subtitle: st.artist || prevLp.subtitle || "منصة تلاوات",
                  audioUrl: st.url,
                  time: Math.floor(st.currentSec || 0),
                  updatedAt: Date.now()
                }));
              } catch {}
            }
          } catch {}
        }, 700);
      }

      window.addEventListener("tilawat-native-media", (ev) => {
        const t = ev?.detail?.type;
        if (t === "ended") { try { const lpEnd = JSON.parse(localStorage.getItem("last_played_track") || "null"); if (lpEnd && lpEnd.surahId && typeof window.__tilawatOnAudioProgress === "function") window.__tilawatOnAudioProgress({ reciterId: lpEnd.reciterId, surahId: lpEnd.surahId, currentSec: 0, durationSec: 0, isEnded: true, isListeningKhatmah: Boolean(lpEnd.isListeningKhatmah) }); } catch {} }
        if (t === "next" || t === "ended") document.getElementById("nextBtn")?.click();
        else if (t === "prev") document.getElementById("prevBtn")?.click();
        else if (t === "error") {
          nativeProxyActive = false;
          const sv = loadSavedAudioState();
          const fallbackUrl = (sv && sv.url) || audioEl.currentSrc || audioEl.src || "";
          if (fallbackUrl) {
            audioEl.src = fallbackUrl;
            try { audioEl.load(); } catch {}
            origPlay().then(() => syncIndexPlayerButtons(true)).catch(() => syncIndexPlayerButtons(false));
          } else { syncIndexPlayerButtons(false); }
        } else if (t === "stop") {
          nativeProxyActive = false;
          clearAudioState();
          syncIndexPlayerButtons(false);
        } else if (t === "play" || t === "pause") {
          if (!nativeProxyActive) {
            if (t === "play") origPlay().catch(() => {});
            else origPause();
          } else {
            syncIndexPlayerButtons(t === "play");
          }
        }
      });

      mediaPlugin.getState().then((st) => {
        if (st && st.active && !st.metadataOnly) {
          nativeProxyActive = true;
          document.getElementById("audioPlayerBar")?.classList.remove("hidden");
          const pt = document.getElementById("playerTitle");
          const ps = document.getElementById("playerSub");
          if (pt) pt.textContent = st.title || "تلاوة قرآنية";
          if (ps) ps.textContent = st.artist || "منصة تلاوات";
          syncIndexPlayerButtons(Boolean(st.playing));
          startNativeStatePolling();
        }
      }).catch(() => {});
    }

    audioEl.addEventListener("play", () => syncWebAndSavedState(true));
    audioEl.addEventListener("pause", () => { if (!nativeProxyActive) syncWebAndSavedState(false); });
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

    if (localMushafAudio) {
      localMushafAudio.addEventListener("play", () => {
        if (webRelayAudio) { try { webRelayAudio.pause(); } catch {} }
        document.getElementById("tilawatBgMiniBar")?.classList.add("hidden");
        const sTitle = document.getElementById("surahScreenTitle")?.textContent?.trim() || "المصحف الشريف";
        const rSel = document.getElementById("reciterSelect");
        const rName = (rSel && rSel.selectedOptions?.[0]?.textContent?.trim()) || "تلاوة من المصحف";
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
          if (isPl) { mediaPlugin.pause().catch(() => {}); isPl = false; playBtn.textContent = "▶"; }
          else { mediaPlugin.resume().catch(() => {}); isPl = true; playBtn.textContent = "⏸"; }
        });
        closeBtn?.addEventListener("click", () => {
          mediaPlugin.stop().catch(() => {});
          clearAudioState();
          bar.classList.add("hidden");
        });
      }).catch(() => {});
      return;
    }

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
      if (!webRelayAudio.paused) saveAudioState({ ...saved, currentSec: webRelayAudio.currentTime || 0, playing: true });
    });
    playBtn?.addEventListener("click", () => {
      if (webRelayAudio.paused) tryStart();
      else {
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
    const dismissIndexPlayer = () => {
      const a = document.getElementById("audioElement");
      if (a) { try { a.pause(); a.currentTime = 0; } catch {} }
      const mp = getMediaPlugin();
      if (mp && typeof mp.stop === "function") mp.stop().catch(() => {});
      clearAudioState();
      document.getElementById("audioPlayerBar")?.classList.add("hidden");
      document.getElementById("ambientMicroWidget")?.classList.add("hidden");
      syncIndexPlayerButtons(false);
    };
    document.getElementById("closePlayerBarBtn")?.addEventListener("click", dismissIndexPlayer);
    document.getElementById("amwCloseBtn")?.addEventListener("click", dismissIndexPlayer);

    const adhanPl = getAdhanPlugin();
    if (adhanPl && !localStorage.getItem("tilawat_perms_asked_v68")) {
      localStorage.setItem("tilawat_perms_asked_v68", "1");
      setTimeout(() => { adhanPl.requestPermissions().catch(() => {}); }, 1800);
    }
    const indexAudio = document.getElementById("audioElement");
    if (indexAudio) initIndexAudioBridge(indexAudio);
    else initSubPageAudioBridge();
  }

  // ================= محرك الحفظ الأصلي الشامل لجميع الفيديوهات والصور والملفات داخل الـ APK (v136) =================
  function isAndroidApkEnv() {
    if (window.TilawatNativeSave && typeof window.TilawatNativeSave.beginSave === "function") return true;
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) return true;
    const ua = navigator.userAgent || "";
    const isLocalHost = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    return /Android/i.test(ua) && isLocalHost && (ua.includes("; wv)") || Boolean(window.Capacitor));
  }

  function showApkSavedBanner(folder, filename, uri, cleanMime) {
    let bar = document.getElementById("tilApkUniversalSavedBar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "tilApkUniversalSavedBar";
      bar.style.cssText = "position:fixed;bottom:92px;left:50%;transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:16px;background:rgba(7,26,19,0.97);border:1.5px solid #e0be74;color:#f7f3e8;box-shadow:0 16px 40px rgba(0,0,0,0.62);direction:rtl;max-width:94vw;font-family:'IBM Plex Sans Arabic',sans-serif;";
      document.body.appendChild(bar);
    }
    const isVid = cleanMime.startsWith("video/");
    const isImg = cleanMime.startsWith("image/");
    const isAud = cleanMime.startsWith("audio/");
    const placeTxt = isVid ? ("المعرض (" + (folder || "Movies/Tilawat") + ")") : (isImg ? ("المعرض (" + (folder || "Pictures/Tilawat") + ")") : (isAud ? ("الصوتيات (" + (folder || "Music/Tilawat") + ")") : ("الملفات (" + (folder || "Download/Tilawat") + ")")));
    bar.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;">' +
        '<span style="font-size:12.5px;font-weight:800;color:#6ee7b7;">✅ تم الحفظ فعلياً في ' + placeTxt + '</span>' +
        '<span style="font-size:11px;color:rgba(247,243,232,0.75);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + String(filename || "").replace(/</g, "&lt;") + '</span>' +
      '</div>' +
      (uri && window.TilawatNativeSave && typeof window.TilawatNativeSave.openUri === "function" ? '<button type="button" id="tilUniOpenBtn" style="border:none;border-radius:10px;padding:7px 11px;background:#10b981;color:#fff;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;">فتح ▶</button>' : '') +
      (uri ? '<button type="button" id="tilUniShareBtn" style="border:none;border-radius:10px;padding:7px 11px;background:linear-gradient(135deg,#eccd82,#b88b3a);color:#061b14;font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;">مشاركة ↗</button>' : '') +
      '<button type="button" id="tilUniCloseBtn" style="border:none;background:rgba(255,255,255,0.12);color:#fff;border-radius:8px;padding:5px 8px;cursor:pointer;">✕</button>';
    bar.style.display = "flex";
    const oBtn = document.getElementById("tilUniOpenBtn");
    if (oBtn) {
      oBtn.onclick = () => {
        try { if (window.TilawatNativeSave?.openUri) window.TilawatNativeSave.openUri(uri, cleanMime); } catch {}
      };
    }
    const sBtn = document.getElementById("tilUniShareBtn");
    if (sBtn) {
      sBtn.onclick = () => {
        try {
          if (window.TilawatNativeSave && typeof window.TilawatNativeSave.shareUri === "function") {
            window.TilawatNativeSave.shareUri(uri, cleanMime, "مشاركة من منصة تلاوات");
            return;
          }
          const ota = window.Capacitor?.Plugins?.TilawatOta;
          if (ota && typeof ota.shareVideoUri === "function") {
            ota.shareVideoUri({ uri, mimeType: cleanMime, title: "مشاركة من منصة تلاوات" }).catch(() => {});
          }
        } catch {}
      };
    }
    const cBtn = document.getElementById("tilUniCloseBtn");
    if (cBtn) cBtn.onclick = () => { bar.style.display = "none"; };
    clearTimeout(bar.__t);
    bar.__t = setTimeout(() => { if (bar) bar.style.display = "none"; }, 20000);
  }

  function readBlobSliceB64(slice) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => {
        const s = String(fr.result || "");
        const idx = s.indexOf(",");
        resolve(idx >= 0 ? s.slice(idx + 1) : s);
      };
      fr.onerror = () => reject(new Error("read_chunk_error"));
      fr.readAsDataURL(slice);
    });
  }

  window.tilawatSaveBlobNative = async function (blob, filename, rawMimeType, onProgress) {
    const cleanMime = String(rawMimeType || blob?.type || "").split(";")[0].trim() || "application/octet-stream";
    const safeName = String(filename || ("tilawat_" + Date.now() + ".mp4")).trim();
    // 64 KB خام = 87 KB base64 (~174 KB UTF-16) — آمن تماماً ضد حد Binder IPC (1MB) في جميع أجهزة أندرويد!
    const CHUNK = 64 * 1024;
    const total = Math.max(1, blob?.size || 1);
    let lastErrMsg = "";

    // المسار 1 (الأقوى والأضمن): الجسر الأصلي المباشر TilawatNativeSave (@JavascriptInterface — يعمل دائماً حتى بعد OTA!)
    const direct = window.TilawatNativeSave;
    if (direct && typeof direct.beginSave === "function") {
      try {
        const sid = direct.beginSave(safeName, cleanMime);
        if (!sid || String(sid).startsWith("ERR:")) throw new Error(sid || "begin_failed");
        for (let off = 0; off < total; off += CHUNK) {
          const b64 = await readBlobSliceB64(blob.slice(off, Math.min(total, off + CHUNK)));
          const r = direct.appendChunk(sid, b64);
          if (r !== "1") throw new Error(r || "chunk_failed");
          if (typeof onProgress === "function") onProgress(Math.min(99, Math.round(((off + CHUNK) / total) * 100)));
          await new Promise((res) => setTimeout(res, 0));
        }
        const outJson = direct.finishSave(sid, safeName, cleanMime);
        const parsed = JSON.parse(outJson || "{}");
        if (parsed && parsed.saved) {
          if (typeof onProgress === "function") onProgress(100);
          showApkSavedBanner(parsed.folder, parsed.filename || safeName, parsed.uri || "", cleanMime);
          return { ok: true, mode: "direct", ...parsed };
        }
        throw new Error(parsed?.error || "finish_failed");
      } catch (e) {
        lastErrMsg = String(e?.message || e || "direct_error");
        console.warn("TilawatNativeSave error:", lastErrMsg);
      }
    }

    // المسار 2: بلجن Capacitor الأصلي TilawatOta (احتياطي متوافق مع v134)
    const ota = window.Capacitor?.Plugins?.TilawatOta || null;
    if (ota && typeof ota.beginVideoSave === "function" && cleanMime.startsWith("video/")) {
      try {
        const st = await ota.beginVideoSave({ filename: safeName, mimeType: cleanMime });
        const sid = st?.sessionId;
        if (!sid) throw new Error("no_session");
        for (let off = 0; off < total; off += CHUNK) {
          const b64 = await readBlobSliceB64(blob.slice(off, Math.min(total, off + CHUNK)));
          await ota.appendVideoChunk({ sessionId: sid, base64: b64 });
          if (typeof onProgress === "function") onProgress(Math.min(99, Math.round(((off + CHUNK) / total) * 100)));
        }
        const fin = await ota.finishVideoSave({ sessionId: sid, filename: safeName, mimeType: cleanMime });
        if (fin && fin.saved) {
          if (typeof onProgress === "function") onProgress(100);
          showApkSavedBanner("Movies/Tilawat", fin.filename || safeName, fin.uri || "", cleanMime);
          return { ok: true, mode: "ota_plugin", folder: "Movies/Tilawat", ...fin };
        }
      } catch (e) {
        console.warn("TilawatOta save error:", e);
      }
    }

    // لو المستخدم داخل APK قديم قبل v136 وما زال بلا جسر حفظ أصلي
    if (isAndroidApkEnv()) {
      return { ok: false, needsApkUpdate: !(direct && typeof direct.beginSave === "function"), error: lastErrMsg || "no_native_bridge" };
    }
    return { ok: false, needsApkUpdate: false, error: lastErrMsg };
  };

  // مشاركة أصلية مباشرة داخل APK عبر حفظ الملف ثم فتح قائمة مشاركة أندرويد (واتساب / تيليجرام / إنستجرام)
  window.tilawatShareBlobNative = async function (blob, filename, rawMimeType, title) {
    const cleanMime = String(rawMimeType || blob?.type || "image/png").split(";")[0].trim() || "image/png";
    const r = await window.tilawatSaveBlobNative(blob, filename, cleanMime);
    if (r && r.ok && r.uri && window.TilawatNativeSave && typeof window.TilawatNativeSave.shareUri === "function") {
      try {
        window.TilawatNativeSave.shareUri(r.uri, cleanMime, title || "مشاركة من منصة تلاوات");
      } catch {}
      return { ok: true, ...r };
    }
    return r || { ok: false };
  };

  // اعتراض تلقائي ذكي لأي زر تحميل (<a download href="blob:..."> أو data:) داخل الـ APK لحفظ البطاقات والشهادات والنسخ الاحتياطية في المعرض/التنزيلات تلقائياً!
  if (!window.__TILAWAT_APK_ANCHOR_HOOKED__) {
    window.__TILAWAT_APK_ANCHOR_HOOKED__ = true;
    const origAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      try {
        const hasBridge = Boolean((window.TilawatNativeSave && typeof window.TilawatNativeSave.beginSave === "function") || (window.Capacitor?.Plugins?.TilawatOta?.beginVideoSave));
        const href = String(this.getAttribute("href") || "");
        const dlName = String(this.getAttribute("download") || "").trim();
        if (hasBridge && dlName && (href.startsWith("blob:") || href.startsWith("data:"))) {
          fetch(href)
            .then((r) => r.blob())
            .then((b) => window.tilawatSaveBlobNative(b, dlName, b.type))
            .catch(() => {});
          return;
        }
      } catch {}
      return origAnchorClick.apply(this, arguments);
    };
  }

  // ================= درع منع تحرّك الخلفية نهائياً عند فتح أي نافذة أو قائمة في التطبيق بالكامل (v138) =================
  function initGlobalModalScrollLock() {
    if (window.__TILAWAT_SCROLL_LOCK_V138__) return;
    window.__TILAWAT_SCROLL_LOCK_V138__ = true;

    const MODAL_SELECTORS = [
      ".fpro-backdrop",
      ".modal-backdrop",
      ".tp-modal-backdrop",
      ".pod-modal-bg",
      ".full-player-backdrop",
      ".drive-mode-backdrop",
      ".reels-viewer-backdrop",
      ".confirm-backdrop",
      ".sheet-backdrop",
      ".mem-modal-bg",
      ".pmm-modal-bg",
      ".tws-modal-bg",
      ".tca-backdrop",
      ".asbab-backdrop",
      ".waqf-pop-backdrop",
      "#tilawatAlarmRingingOverlay",
      "#tilawatRemindersModal",
      "#tilTaskAlarmModalBg",
      "#podAdminModalBg",
      "#fproBackdrop"
    ].join(",");

    if (!document.getElementById("tilawatGlobalScrollLockCss")) {
      const st = document.createElement("style");
      st.id = "tilawatGlobalScrollLockCss";
      st.textContent = [
        "html.til-scroll-locked, body.til-scroll-locked {",
        "  overflow: hidden !important;",
        "  overscroll-behavior: none !important;",
        "}",
        "body.til-scroll-locked {",
        "  position: fixed !important;",
        "  left: 0 !important;",
        "  right: 0 !important;",
        "  width: 100% !important;",
        "}",
        ".fpro-backdrop, .modal-backdrop, .tp-modal-backdrop, .pod-modal-bg, .full-player-backdrop, .drive-mode-backdrop, .reels-viewer-backdrop, .confirm-backdrop, .sheet-backdrop, .mem-modal-bg, .pmm-modal-bg, .tws-modal-bg, .tca-backdrop, .asbab-backdrop {",
        "  overscroll-behavior: none !important;",
        "}",
        ".fpro-drawer, .fpro-body, .modal, .tp-modal-sheet, .pod-modal, .full-player-sheet, .sheet-card, .asbab-sheet {",
        "  overscroll-behavior: contain !important;",
        "  -webkit-overflow-scrolling: touch;",
        "}"
      ].join("\n");
      document.head.appendChild(st);
    }

    let isLocked = false;
    let savedScrollY = 0;
    let rafCheck = 0;

    function getTopVisibleModal() {
      const nodes = document.querySelectorAll(MODAL_SELECTORS);
      let topEl = null;
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (!el || el.classList.contains("hidden")) continue;
        if (el.style.display === "none" || el.style.visibility === "hidden") continue;
        const cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
        if (el.offsetWidth === 0 && el.offsetHeight === 0) continue;
        topEl = el;
      }
      return topEl;
    }

    function syncLockState() {
      rafCheck = 0;
      const activeModal = getTopVisibleModal();
      const shouldLock = Boolean(activeModal);
      if (shouldLock && !isLocked) {
        savedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
        isLocked = true;
        document.documentElement.classList.add("til-scroll-locked");
        document.body.classList.add("til-scroll-locked");
        document.body.style.top = (-savedScrollY) + "px";
      } else if (!shouldLock && isLocked) {
        isLocked = false;
        document.documentElement.classList.remove("til-scroll-locked");
        document.body.classList.remove("til-scroll-locked");
        document.body.style.top = "";
        window.scrollTo(0, savedScrollY);
      }
    }

    function scheduleSync() {
      if (!rafCheck) rafCheck = requestAnimationFrame(syncLockState);
    }

    const mo = new MutationObserver(scheduleSync);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    document.addEventListener("click", () => setTimeout(scheduleSync, 40), true);
    window.addEventListener("hashchange", scheduleSync);
    scheduleSync();

    // درع اللمس (Touchmove Shield): يمنع تسرّب السحب للخلفية على Android WebView و iOS Safari نهائياً!
    let touchStartY = 0;
    document.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches.length === 1) touchStartY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener("touchmove", (e) => {
      if (!isLocked || !e.touches || e.touches.length !== 1) return;
      const target = e.target;
      if (target && target.tagName === "INPUT" && target.type === "range") return;

      const curY = e.touches[0].clientY;
      const dy = curY - touchStartY; // > 0 سحب لأسفل (يريد الصعود للأعلى) ، < 0 سحب لأعلى (يريد النزول للأسفل)

      // البحث عن أقرب عنصر قابل للتمرير داخل النافذة المفتوحة
      let node = target;
      let scrollable = null;
      while (node && node !== document.body && node !== document.documentElement) {
        if (node.nodeType === 1) {
          const cs = window.getComputedStyle(node);
          const ovY = cs.overflowY;
          if ((ovY === "auto" || ovY === "scroll") && node.scrollHeight > node.clientHeight + 2) {
            scrollable = node;
            break;
          }
          if (node.matches && node.matches(MODAL_SELECTORS)) break;
        }
        node = node.parentElement;
      }

      if (!scrollable) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      const atTop = scrollable.scrollTop <= 0;
      const atBottom = scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1;
      if ((atTop && dy > 0) || (atBottom && dy < 0)) {
        if (e.cancelable) e.preventDefault();
      }
    }, { passive: false });

    window.tilawatSyncScrollLock = scheduleSync;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { initGlobalModalScrollLock(); bootGlobalBridge(); });
  else { initGlobalModalScrollLock(); bootGlobalBridge(); }
})();
