const fs = require("fs");

function patchFile(filePath, mutator) {
  const content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية MainActivity.java في .github/workflows/build-offline-apk.yml
//    (إضافة نافذة تأكيد الخروج "هل تود الخروج من تطبيق منصة تلاوات؟" + منع الرجوع الخاطئ من الرئيسية)
// ============================================================================
patchFile(".github/workflows/build-offline-apk.yml", (wf) => {
  if (!wf.includes("import android.app.AlertDialog;")) {
    wf = wf.replace(
      "          import android.Manifest;\n          import android.content.Intent;",
      "          import android.Manifest;\n          import android.app.AlertDialog;\n          import android.content.Intent;"
    );
  }

  const reBack = /              private void setupSmartBackNavigation\(\) \{[\s\S]*?              private void handleDoubleTapExit\(\) \{[\s\S]*?\n              \}/;
  if (!reBack.test(wf)) {
    throw new Error("لم يتم العثور على setupSmartBackNavigation في build-offline-apk.yml");
  }

  const newBackBlock = String.raw`              private void setupSmartBackNavigation() {
                  getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
                      @Override
                      public void handleOnBackPressed() {
                          WebView wv = (getBridge() != null) ? getBridge().getWebView() : null;
                          if (wv == null) {
                              showExitConfirmDialog();
                              return;
                          }
                          wv.evaluateJavascript("(function(){try{return window.__tilawatHandleNativeBack ? window.__tilawatHandleNativeBack() : 'none';}catch(e){return 'none';}})()", val -> {
                              String res = val != null ? val.replace("\"", "").trim() : "none";
                              if ("handled".equals(res)) return;

                              String curUrl = wv.getUrl() != null ? wv.getUrl() : "";
                              boolean onSubPage = curUrl.contains("mushaf.html") || curUrl.contains("hadith.html") || curUrl.contains("channel.html") || curUrl.contains("hifz-test.html") || curUrl.contains("reels-pro-studio.html") || curUrl.contains("download.html");
                              if (onSubPage) {
                                  if (wv.canGoBack()) {
                                      wv.goBack();
                                  } else {
                                      wv.loadUrl("https://localhost/index.html");
                                  }
                                  return;
                              }
                              showExitConfirmDialog();
                          });
                      }
                  });
              }

              private void showExitConfirmDialog() {
                  runOnUiThread(() -> {
                      try {
                          new AlertDialog.Builder(MainActivity.this)
                              .setTitle("منصة تلاوات")
                              .setMessage("هل تود الخروج من تطبيق منصة تلاوات؟")
                              .setCancelable(true)
                              .setPositiveButton("نعم، خروج", (dialog, which) -> finish())
                              .setNegativeButton("البقاء في التطبيق", (dialog, which) -> dialog.dismiss())
                              .show();
                      } catch (Exception e) {
                          long now = System.currentTimeMillis();
                          if (now - lastBackPressMs < 2200L) finish();
                          else {
                              lastBackPressMs = now;
                              Toast.makeText(MainActivity.this, "اضغط مرة أخرى للخروج من منصة تلاوات", Toast.LENGTH_SHORT).show();
                          }
                      }
                  });
              }`;

  return wf.replace(reBack, newBackBlock);
});

// ============================================================================
// 2. إصلاح وتطوير js/core/global-audio-bridge.js
//    (حل تعارض origPause + قراءة اسم القارئ الصحيح #playerSub + أيقونات SVG + السرعة + رجوع الكتب)
// ============================================================================
const FIXED_GLOBAL_BRIDGE_JS = String.raw`/* ============================================================================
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
    if (pp) pp.innerHTML = svg;
    if (fullBtn) fullBtn.innerHTML = svg;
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
        if (!nativeProxyActive) return;
        e.stopImmediatePropagation();
        mediaPlugin.getState().then((st) => {
          if (st && st.playing) {
            mediaPlugin.pause().catch(() => {});
            syncIndexPlayerButtons(false);
          } else {
            mediaPlugin.resume().catch(() => {});
            syncIndexPlayerButtons(true);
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

      window.addEventListener("tilawat-native-media", (ev) => {
        const t = ev?.detail?.type;
        if (t === "next" || t === "ended") document.getElementById("nextBtn")?.click();
        else if (t === "prev") document.getElementById("prevBtn")?.click();
        else if (t === "stop") {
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
    const adhanPl = getAdhanPlugin();
    if (adhanPl && !localStorage.getItem("tilawat_perms_asked_v68")) {
      localStorage.setItem("tilawat_perms_asked_v68", "1");
      setTimeout(() => { adhanPl.requestPermissions().catch(() => {}); }, 1800);
    }
    const indexAudio = document.getElementById("audioElement");
    if (indexAudio) initIndexAudioBridge(indexAudio);
    else initSubPageAudioBridge();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootGlobalBridge);
  else bootGlobalBridge();
})();
`;

fs.writeFileSync("js/core/global-audio-bridge.js", FIXED_GLOBAL_BRIDGE_JS, "utf8");
console.log("✅ تم تحديث: js/core/global-audio-bridge.js");

// ============================================================================
// 3. منع تعارض getUserMedia مع SpeechRecognition داخل أندرويد في mushaf-voice-hifz.js
// ============================================================================
patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  const oldMeterCond = "    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {";
  if (code.includes(oldMeterCond) && !code.includes("isNativeAndroidApk")) {
    const safeMeterCond =
      "    const isNativeAndroidApk = Boolean(window.Capacitor?.isNativePlatform?.() || window.Capacitor?.Plugins?.TilawatAdhan);\n" +
      "    if (isNativeAndroidApk) {\n" +
      "      // في أندرويد نترك المايك حصرياً لـ SpeechRecognition لمنع أي توقف مفاجئ، ونحرّك المؤشر من أحداث الكلام\n" +
      "      vhMicMeterRaf = setInterval(() => {\n" +
      "        if (!vhActive) return;\n" +
      "        const fill = document.getElementById(\"vhMicLevelFill\");\n" +
      "        const hint = document.getElementById(\"vhMicLevelHint\");\n" +
      "        const speaking = vhIsSpeaking || (Date.now() - (vhLastActivityTs || 0) < 2500);\n" +
      "        if (fill) fill.style.width = (speaking ? (55 + Math.floor(Math.random() * 40)) : 8) + \"%\";\n" +
      "        if (hint) {\n" +
      "          hint.textContent = speaking ? \"🎙️ صوت واضح\" : \"🔊 اقرأ بصوت واضح\";\n" +
      "          hint.style.color = speaking ? \"#6ee7b7\" : \"#fcd34d\";\n" +
      "        }\n" +
      "      }, 320);\n" +
      "      return;\n" +
      "    }\n" +
      "    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {";
    code = code.replace(oldMeterCond, safeMeterCond);
    code = code.replace(
      "if (vhMicMeterRaf) { cancelAnimationFrame(vhMicMeterRaf); vhMicMeterRaf = null; }",
      "if (vhMicMeterRaf) { try { cancelAnimationFrame(vhMicMeterRaf); clearInterval(vhMicMeterRaf); } catch {} vhMicMeterRaf = null; }"
    );
  }
  return code;
});

// ============================================================================
// 4. رفع إصدار الكاش النهائي إلى v69
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v69"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v69";
  vj.notes = "إضافة نافذة تأكيد الخروج من التطبيق + إصلاح تعارض المايك في أندرويد + إصلاح اسم القارئ والأيقونات في مشغل الخلفية وشاشة القفل";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ مراجعة وتصليحات v69 + نافذة تأكيد الخروج بنجاح 100%!");