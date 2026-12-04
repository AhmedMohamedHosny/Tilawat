// channel-offline.js — محرك البث الأوفلاين التفصيلي (قائمة السور والقراء والأحجام + تشغيل فوري + حذف منفرد) + ريموت التلفزيون
(function () {
  "use strict";

  const DB_NAME = "TilawatTVOfflineDB";
  const DB_VER = 2;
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
        if (!db.objectStoreNames.contains("records")) db.createObjectStore("records");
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

  async function dbDel(store, key) {
    const db = await openDB();
    if (!db) return;
    return new Promise((res) => {
      const tx = db.transaction(store, "readwrite");
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => res();
      tx.onerror = () => res();
    });
  }

  async function dbGetAllEntries(store) {
    const db = await openDB();
    if (!db) return [];
    return new Promise((res) => {
      const out = [];
      const tx = db.transaction(store, "readonly");
      const req = tx.objectStore(store).openCursor();
      req.onsuccess = () => {
        const cur = req.result;
        if (cur) { out.push({ key: cur.key, val: cur.value }); cur.continue(); }
        else res(out);
      };
      req.onerror = () => res(out);
    });
  }

  async function dbClearAll() {
    const db = await openDB();
    if (!db) return;
    await Promise.all(["audio", "bundles", "records"].map((st) => new Promise((res) => {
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

  async function rebuildLegacyRecordsIfMissing() {
    const bridge = window.TilawatChannelBridge;
    const recEntries = await dbGetAllEntries("records");
    const audioEntries = await dbGetAllEntries("audio");
    const knownUrls = new Set();
    recEntries.forEach((e) => (e.val?.urls || []).forEach((u) => knownUrls.add(u)));

    const orphanGroups = new Map();
    for (const { key: url, val: blob } of audioEntries) {
      if (knownUrls.has(url)) continue;
      const info = bridge?.identifyAudioUrl ? bridge.identifyAudioUrl(String(url)) : null;
      const recKey = info?.reciterKey || "unknown";
      const sNum = info?.surahNum || 0;
      const gKey = `${recKey}_${sNum}`;
      if (!orphanGroups.has(gKey)) {
        orphanGroups.set(gKey, {
          id: gKey,
          surahNum: sNum,
          surahName: info?.surahName || (sNum ? `سورة ${sNum}` : "تلاوة محفوظة"),
          reciterKey: recKey,
          reciterName: info?.reciterName || "قارئ محفوظ",
          mode: info?.mode || "ayah",
          urls: [],
          bytes: 0,
          savedAt: Date.now()
        });
      }
      const g = orphanGroups.get(gKey);
      g.urls.push(url);
      g.bytes += (blob instanceof Blob ? blob.size : 0);
    }

    for (const [k, rec] of orphanGroups.entries()) {
      await dbPut("records", k, rec);
    }
  }

  function fmtSize(bytes) {
    if (!bytes || bytes < 1024) return "أقل من 1 KB";
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) return `${mb.toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  }

  function mountOfflineUI() {
    const hud = document.getElementById("viewerHud");
    if (!hud || document.getElementById("hudOfflineBtn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "hudOfflineBtn";
    btn.className = "hud-btn";
    btn.title = "مكتبة البث الأوفلاين (بدون إنترنت)";
    btn.innerHTML = `<svg class="hud-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span>أوفلاين</span>`;
    hud.appendChild(btn);

    const modal = document.createElement("div");
    modal.id = "tvOfflineModal";
    modal.className = "personal-modal hidden";
    modal.innerHTML = `
      <div class="personal-card" style="max-width:520px; max-height:88vh; overflow-y:auto;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>📥 مكتبة البث الأوفلاين (بدون إنترنت)</h3>
          <button type="button" class="hud-btn" id="closeTvOfflineBtn">✕</button>
        </div>

        <div id="tvOfflineStats" style="font-size:12px; color:#6ee7b7; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.35); padding:9px 11px; border-radius:11px; line-height:1.55;">
          جاري فحص السور المحفوظة...
        </div>

        <div style="display:flex; flex-direction:column; gap:6px;">
          <div style="font-size:12px; color:#e0be74; font-weight:700;">📂 السور المحفوظة على جهازك حالياً (اضغط تشغيل للاستماع بدون نت):</div>
          <div id="tvOfflineItemsList" style="display:flex; flex-direction:column; gap:6px; max-height:210px; overflow-y:auto; padding:4px; border-radius:11px; background:rgba(0,0,0,0.28); border:1px solid rgba(255,255,255,0.08);"></div>
        </div>

        <div style="display:flex; flex-direction:column; gap:7px; border-top:1px solid rgba(255,255,255,0.1); padding-top:10px;">
          <div id="tvOfflineCurrentHint" style="font-size:11.5px; color:rgba(247,243,232,0.75);">سيتم الحفظ بصوت القارئ الحالي على الشاشة:</div>
          <button type="button" class="start-play-btn" id="dlCurrentSurahBtn" style="padding:10px; font-size:13.5px;">⬇️ حفظ السورة الحالية فقط</button>
          <button type="button" class="hud-btn" id="dlJuzAmmaBtn" style="justify-content:center; padding:9px; border-color:#e0be74; color:#f3d27a;">⬇️ حفظ جزء عمّ كاملاً (٣٧ سورة)</button>
          <button type="button" class="hud-btn" id="dlFavSurahsBtn" style="justify-content:center; padding:9px;">⬇️ حفظ السور المختارة (الكهف + يس + الملك + الواقعة + الرحمن)</button>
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

        <button type="button" class="hud-btn" id="clearTvOfflineBtn" style="justify-content:center; color:#fca5a5; border-color:rgba(248,113,113,0.4);">🗑️ مسح كل الملفات المحفوظة لتوفير المساحة</button>
      </div>
    `;
    document.body.appendChild(modal);

    const refreshStatsAndList = async () => {
      await rebuildLegacyRecordsIfMissing();
      const recEntries = await dbGetAllEntries("records");
      const records = recEntries.map((e) => ({ ...e.val, id: e.key })).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      const totalBytes = records.reduce((s, r) => s + (r.bytes || 0), 0);
      const totalClips = records.reduce((s, r) => s + (r.urls?.length || 0), 0);

      const bridge = window.TilawatChannelBridge;
      if (bridge) {
        const curRecName = bridge.getReciterName?.(bridge.getActiveReciterKey()) || "";
        const curSurName = bridge.getSurahName?.(bridge.getActiveSurahNum()) || "";
        document.getElementById("tvOfflineCurrentHint").textContent =
          `الحفظ الحالي: سورة ${curSurName} — بصوت ${curRecName}`;
      }

      document.getElementById("tvOfflineStats").innerHTML = records.length
        ? `✅ المحفوظ أوفلاين: <strong>${records.length}</strong> تلاوة محفوظة (${totalClips} مقطع صوتي) • المساحة: <strong>${fmtSize(totalBytes)}</strong>`
        : `لا توجد سور محفوظة بالصوت بعد — اختر سورة أو باقة من الأسفل لحفظها وتشغيلها بدون إنترنت.`;

      const listEl = document.getElementById("tvOfflineItemsList");
      if (!records.length) {
        listEl.innerHTML = `<div style="text-align:center; padding:16px; font-size:12px; color:rgba(247,243,232,0.55);">القائمة فارغة حالياً</div>`;
        return;
      }

      listEl.innerHTML = records.map((r) => `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:9px; background:rgba(255,255,255,0.05); border:1px solid rgba(224,190,116,0.22);">
          <div style="min-width:0; flex:1;">
            <div style="font-size:13px; font-weight:800; color:#f3d27a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              سورة ${r.surahName} ${r.surahNum ? `(${r.surahNum})` : ""}
            </div>
            <div style="font-size:11px; color:rgba(247,243,232,0.75); margin-top:2px;">
              🎙️ ${r.reciterName} • ${r.mode === "surah" ? "سورة كاملة" : `${r.urls?.length || 0} آية`} • ${fmtSize(r.bytes)}
            </div>
          </div>
          <div style="display:flex; gap:5px; flex-shrink:0;">
            ${r.surahNum && r.reciterKey !== "unknown"
              ? `<button type="button" class="hud-btn gold" data-play-off-s="${r.surahNum}" data-play-off-r="${r.reciterKey}" style="padding:5px 10px; font-size:11.5px;">▶ تشغيل</button>`
              : ""}
            <button type="button" class="hud-btn" data-del-off="${r.id}" style="padding:5px 8px; color:#fca5a5; border-color:rgba(248,113,113,0.4);" title="حذف هذه السورة فقط">🗑️</button>
          </div>
        </div>
      `).join("");

      listEl.querySelectorAll("[data-play-off-s]").forEach((pBtn) => {
        pBtn.addEventListener("click", () => {
          const s = Number(pBtn.dataset.playOffS);
          const rk = pBtn.dataset.playOffR;
          modal.classList.add("hidden");
          window.TilawatChannelBridge?.playOfflineSurah?.(s, rk);
        });
      });

      listEl.querySelectorAll("[data-del-off]").forEach((dBtn) => {
        dBtn.addEventListener("click", async () => {
          const id = dBtn.dataset.delOff;
          const rec = await dbGet("records", id);
          if (rec?.urls) {
            for (const u of rec.urls) await dbDel("audio", u);
          }
          await dbDel("records", id);
          await refreshStatsAndList();
          window.TilawatChannelBridge?.notify("🗑️ تم حذف التلاوة من الأوفلاين");
        });
      });
    };

    btn.addEventListener("click", () => { refreshStatsAndList(); modal.classList.remove("hidden"); });
    document.getElementById("closeTvOfflineBtn").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
    document.getElementById("cancelTvOfflineDlBtn").addEventListener("click", () => { cancelDl = true; });
    document.getElementById("clearTvOfflineBtn").addEventListener("click", async () => {
      if (!confirm("هل تريد مسح جميع التلاوات المحفوظة أوفلاين للقناة؟")) return;
      await dbClearAll();
      await refreshStatsAndList();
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
      const recName = bridge.getReciterName?.(recKey) || recKey;
      const recMode = bridge.getReciterMode?.(recKey) || "ayah";
      let doneSurahs = 0;

      for (const sNum of surahNums) {
        if (cancelDl) break;
        const sName = bridge.getSurahName?.(sNum) || `${sNum}`;
        txt.textContent = `جاري حفظ سورة ${sName} (${doneSurahs + 1}/${surahNums.length})...`;
        try {
          const bundle = await bridge.fetchBundleForOffline(sNum);
          if (bundle) await saveBundle(sNum, bundle);

          const urls = await bridge.getSurahAudioUrls(recKey, sNum, bundle?.ayahs?.length || 1);
          let totalBytes = 0;
          const savedUrls = [];

          for (let i = 0; i < urls.length; i++) {
            if (cancelDl) break;
            const u = urls[i];
            let blob = await dbGet("audio", u);
            if (!(blob instanceof Blob)) {
              const r = await fetch(u);
              if (r.ok) {
                blob = await r.blob();
                await dbPut("audio", u, blob);
              }
            }
            if (blob instanceof Blob) {
              totalBytes += blob.size;
              savedUrls.push(u);
            }
            const subPct = ((doneSurahs + (i + 1) / Math.max(1, urls.length)) / surahNums.length) * 100;
            pctEl.textContent = `${Math.round(subPct)}%`;
            fill.style.width = `${Math.round(subPct)}%`;
          }

          if (savedUrls.length) {
            await dbPut("records", `${recKey}_${sNum}`, {
              id: `${recKey}_${sNum}`,
              surahNum: sNum,
              surahName: sName,
              reciterKey: recKey,
              reciterName: recName,
              mode: recMode,
              urls: savedUrls,
              bytes: totalBytes,
              savedAt: Date.now()
            });
          }
        } catch {}
        doneSurahs++;
      }

      wrap.classList.add("hidden");
      await refreshStatsAndList();
      bridge.notify(cancelDl ? "تم إيقاف التحميل." : `✅ تم حفظ ${doneSurahs} سورة بصوت ${recName} للبث بدون إنترنت!`);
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