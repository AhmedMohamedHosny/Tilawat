// channel-offline.js — محرك البث الأوفلاين (IndexedDB) + دعم ريموت التلفزيون لقناة منصة تلاوات
(function () {
  "use strict";

  const DB_NAME = "TilawatTVOfflineDB";
  const DB_VER = 1;
  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!("indexedDB" in window)) return resolve(null);
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("audio")) db.createObjectStore("audio");
        if (!db.objectStoreNames.contains("bundles")) db.createObjectStore("bundles");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return dbPromise;
  }

  async function dbPut(store, key, val) {
    const db = await openDB();
    if (!db) return;
    return new Promise((res, rej) => {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).put(val, key);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }

  async function dbGet(store, key) {
    const db = await openDB();
    if (!db) return null;
    return new Promise((res) => {
      const req = db.transaction(store, "readonly").objectStore(store).get(key);
      req.onsuccess = () => res(req.result ?? null);
      req.onerror = () => res(null);
    });
  }

  async function dbKeys(store) {
    const db = await openDB();
    if (!db) return [];
    return new Promise((res) => {
      const req = db.transaction(store, "readonly").objectStore(store).getAllKeys();
      req.onsuccess = () => res(req.result || []);
      req.onerror = () => res([]);
    });
  }

  async function dbClearAll() {
    const db = await openDB();
    if (!db) return;
    await Promise.all(["audio", "bundles"].map((st) => new Promise((res) => {
      const tx = db.transaction(st, "readwrite");
      tx.objectStore(st).clear();
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    })));
  }

  let activeBlobUrl = null;
  let cancelDl = false;

  async function resolveAudioUrl(remoteUrl) {
    if (!remoteUrl) return remoteUrl;
    const blob = await dbGet("audio", remoteUrl);
    if (blob instanceof Blob) {
      if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
      activeBlobUrl = URL.createObjectURL(blob);
      return activeBlobUrl;
    }
    return remoteUrl;
  }

  async function saveBundle(surahNum, bundle) {
    await dbPut("bundles", `surah_${surahNum}`, bundle);
  }
  async function getBundle(surahNum) {
    return await dbGet("bundles", `surah_${surahNum}`);
  }

  function mountOfflineUI() {
    const hud = document.getElementById("viewerHud");
    if (!hud || document.getElementById("hudOfflineBtn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "hudOfflineBtn";
    btn.className = "hud-btn";
    btn.title = "حفظ سور للبث بدون إنترنت";
    btn.innerHTML = `<svg class="hud-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span>أوفلاين</span>`;
    hud.appendChild(btn);

    const modal = document.createElement("div");
    modal.id = "tvOfflineModal";
    modal.className = "personal-modal hidden";
    modal.innerHTML = `
      <div class="personal-card" style="max-width:460px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>📥 البث الأوفلاين (بدون إنترنت)</h3>
          <button type="button" class="hud-btn" id="closeTvOfflineBtn">✕</button>
        </div>
        <p style="font-size:12px; color:rgba(247,243,232,0.75); line-height:1.6;">
          احفظ باقة سور مع نصوصها وتفسيرها وصوت القارئ الحالي داخل جهازك؛ وبمجرد انقطاع النت ستستمر القناة في البث تلقائياً بدون توقف!
        </p>
        <div id="tvOfflineStats" style="font-size:12px; color:#6ee7b7; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); padding:8px 10px; border-radius:10px;">
          جاري فحص السور المحفوظة...
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          <button type="button" class="start-play-btn" id="dlCurrentSurahBtn" style="padding:10px; font-size:13.5px;">⬇️ حفظ السورة الحالية فقط</button>
          <button type="button" class="hud-btn" id="dlJuzAmmaBtn" style="justify-content:center; padding:10px; border-color:#e0be74; color:#f3d27a;">⬇️ حفظ جزء عمّ كاملاً (٣٧ سورة • خفيف ~35MB)</button>
          <button type="button" class="hud-btn" id="dlFavSurahsBtn" style="justify-content:center; padding:10px;">⬇️ حفظ السور المختارة (الكهف + يس + الملك + الواقعة + الرحمن)</button>
        </div>
        <div id="tvOfflineProgWrap" class="hidden" style="display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; font-size:11.5px; color:#f3d27a;">
            <span id="tvOfflineProgTxt">جاري الحفظ...</span>
            <span id="tvOfflineProgPct">0%</span>
          </div>
          <div style="width:100%; height:7px; border-radius:99px; background:rgba(255,255,255,0.12); overflow:hidden;">
            <div id="tvOfflineProgFill" style="height:100%; width:0%; background:linear-gradient(90deg,#10b981,#e0be74); transition:width 0.15s;"></div>
          </div>
          <button type="button" class="hud-btn" id="cancelTvOfflineDlBtn" style="justify-content:center; color:#fca5a5; border-color:#ef4444;">⛔ إيقاف التحميل</button>
        </div>
        <button type="button" class="hud-btn" id="clearTvOfflineBtn" style="justify-content:center; color:#fca5a5; border-color:rgba(248,113,113,0.4);">🗑️ مسح الملفات المحفوظة لتوفير المساحة</button>
      </div>
    `;
    document.body.appendChild(modal);

    const refreshStats = async () => {
      const aKeys = await dbKeys("audio");
      const bKeys = await dbKeys("bundles");
      document.getElementById("tvOfflineStats").textContent =
        `المحفوظ حالياً: ${bKeys.length} سورة (نصوص وتفسير) • ${aKeys.length} مقطع صوتي جاهز للبث أوفلاين.`;
    };

    btn.addEventListener("click", () => { refreshStats(); modal.classList.remove("hidden"); });
    document.getElementById("closeTvOfflineBtn").addEventListener("click", () => modal.classList.add("hidden"));
    document.getElementById("cancelTvOfflineDlBtn").addEventListener("click", () => { cancelDl = true; });
    document.getElementById("clearTvOfflineBtn").addEventListener("click", async () => {
      if (!confirm("هل تريد مسح جميع التلاوات المحفوظة أوفلاين للقناة؟")) return;
      await dbClearAll();
      await refreshStats();
    });

    async function downloadSurahList(surahNums) {
      const bridge = window.TilawatChannelBridge;
      if (!bridge) return;
      cancelDl = false;
      const wrap = document.getElementById("tvOfflineProgWrap");
      const txt = document.getElementById("tvOfflineProgTxt");
      const pctEl = document.getElementById("tvOfflineProgPct");
      const fill = document.getElementById("tvOfflineProgFill");
      wrap.classList.remove("hidden");

      const recKey = bridge.getActiveReciterKey();
      let doneSurahs = 0;

      for (const sNum of surahNums) {
        if (cancelDl) break;
        txt.textContent = `جاري حفظ سورة رقم ${sNum} (${doneSurahs + 1}/${surahNums.length})...`;
        try {
          const bundle = await bridge.fetchBundleForOffline(sNum);
          if (bundle) await saveBundle(sNum, bundle);

          const urls = await bridge.getSurahAudioUrls(recKey, sNum, bundle?.ayahs?.length || 1);
          for (let i = 0; i < urls.length; i++) {
            if (cancelDl) break;
            const u = urls[i];
            const exists = await dbGet("audio", u);
            if (!exists) {
              const r = await fetch(u);
              if (r.ok) await dbPut("audio", u, await r.blob());
            }
            const subPct = ((doneSurahs + (i + 1) / urls.length) / surahNums.length) * 100;
            pctEl.textContent = `${Math.round(subPct)}%`;
            fill.style.width = `${Math.round(subPct)}%`;
          }
        } catch {}
        doneSurahs++;
      }

      wrap.classList.add("hidden");
      await refreshStats();
      bridge.notify(cancelDl ? "تم إيقاف التحميل." : `✅ تم حفظ ${doneSurahs} سورة بنجاح للبث بدون إنترنت!`);
    }

    document.getElementById("dlCurrentSurahBtn").addEventListener("click", () => {
      downloadSurahList([window.TilawatChannelBridge?.getActiveSurahNum() || 110]);
    });
    document.getElementById("dlJuzAmmaBtn").addEventListener("click", () => {
      downloadSurahList(Array.from({ length: 37 }, (_, i) => 78 + i));
    });
    document.getElementById("dlFavSurahsBtn").addEventListener("click", () => {
      downloadSurahList([18, 36, 55, 56, 67]);
    });
  }

  // دعم أزرار ريموت التلفزيون (OK / Space / القناة التالية والسابقة / كتم / ملء الشاشة)
  function bindTvRemoteControls() {
    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      const bridge = window.TilawatChannelBridge;
      if (!bridge) return;

      if (e.code === "Space" || e.key === "MediaPlayPause") {
        e.preventDefault();
        bridge.togglePlay();
      } else if (e.key === "Enter" && !bridge.isStarted()) {
        e.preventDefault();
        document.getElementById("btnStartBroadcast")?.click();
      } else if (e.key === "ArrowRight" || e.key === "ChannelUp" || e.key === "MediaTrackNext") {
        e.preventDefault();
        bridge.nextSurah();
      } else if (e.key === "ArrowLeft" || e.key === "ChannelDown" || e.key === "MediaTrackPrevious") {
        e.preventDefault();
        bridge.prevSurah();
      } else if (e.key === "f" || e.key === "F") {
        document.getElementById("hudFullscreenBtn")?.click();
      } else if (e.key === "m" || e.key === "M" || e.key === "AudioVolumeMute") {
        document.getElementById("hudMuteBtn")?.click();
      }
    });
  }

  window.TilawatChannelOffline = { resolveAudioUrl, saveBundle, getBundle };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { mountOfflineUI(); bindTvRemoteControls(); });
  } else {
    mountOfflineUI();
    bindTvRemoteControls();
  }
})();