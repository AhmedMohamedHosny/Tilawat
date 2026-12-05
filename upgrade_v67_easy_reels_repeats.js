const fs = require("fs");

function patchFile(filePath, mutator) {
  const content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية reels-pro-studio.html (المساعد السهل + دعم تكرار الآيات + كاسب والمندور)
// ============================================================================
const EASY_SYNC_HTML = String.raw`          <!-- 🎬 المساعد السهل للمزامنة (يدعم تكرار الشيخ للآيات) -->
          <div id="easyLiveSyncBox" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:14px; background:linear-gradient(145deg, rgba(16,185,129,0.14), rgba(7,24,18,0.92)); border:1.5px solid rgba(52,211,153,0.52);">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
              <strong style="color:#6ee7b7; font-size:13px;">🎬 المساعد السهل للمزامنة (يدعم تكرار الشيخ للآيات)</strong>
              <span class="pill-badge ok" id="easySyncStatusBadge">جاهز</span>
            </div>
            <div style="font-size:11.5px; color:rgba(247,243,232,0.82); line-height:1.55;" id="easySyncGuideTxt">
              حرّك المؤشر على الموجة قبل بداية التلاوة بثانية ثم اضغط الزر الأخضر، وكلما ينتقل الشيخ أو يعيد آية اضغط الزر المناسب فقط!
            </div>

            <!-- زر البدء السهل -->
            <button type="button" class="tap-giant-btn" id="btnEasySyncStart" style="padding:13px; font-size:14px; background:linear-gradient(135deg,#10b981,#059669); color:#fff;">
              🎙️ ابدأ التزامن المباشر من مكان المؤشر الآن
            </button>

            <!-- لوحة التحكم السهلة أثناء الاستماع المباشر -->
            <div id="easySyncLiveControls" class="hidden" style="display:flex; flex-direction:column; gap:8px;">
              <div style="padding:9px 11px; border-radius:11px; background:rgba(0,0,0,0.34); border:1px solid rgba(224,190,116,0.34); text-align:center;">
                <div style="font-size:11px; color:var(--gold); font-weight:700;" id="easySyncNowLabel">في انتظار بداية الآية الأولى...</div>
                <div style="font-family:'Amiri Quran','Amiri',serif; font-size:18px; color:#fff; margin-top:3px; line-height:1.7;" id="easySyncNowText">—</div>
              </div>

              <!-- المرحلة 1: تثبيت بداية أول آية -->
              <button type="button" class="tap-giant-btn" id="btnEasyMarkFirst" style="padding:13px; font-size:14px;">
                📍 اضغط فور بداية الآية الأولى!
              </button>

              <!-- المرحلة 2: أزرار الانتقال والتكرار والإنهاء -->
              <div id="easySyncActiveBtns" class="hidden" style="display:flex; flex-direction:column; gap:7px;">
                <div class="grid-2">
                  <button type="button" class="tap-giant-btn" id="btnEasyNextAyah" style="padding:12px 8px; font-size:13.5px; background:linear-gradient(135deg,#10b981,#047857); color:#fff;">
                    ➡️ الآية التالية
                  </button>
                  <button type="button" class="btn gold" id="btnEasyRepeatSame" style="padding:12px 8px; font-size:13px; font-weight:800;">
                    🔁 الشيخ عاد نفس الآية!
                  </button>
                </div>

                <!-- أزرار القفز لأي آية إذا عاد الشيخ آيتين للخلف -->
                <div style="background:rgba(0,0,0,0.24); border:1px dashed rgba(224,190,116,0.35); border-radius:10px; padding:7px;">
                  <div style="font-size:11px; color:var(--gold); font-weight:700; margin-bottom:5px;">⏪ لو الشيخ رجع عاد من آية قبلها، اضغط رقمها مباشرة:</div>
                  <div id="easySyncJumpChips" style="display:flex; flex-wrap:wrap; gap:5px;"></div>
                </div>

                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn" id="btnEasyUndoTap" style="padding:9px 10px; font-size:12px;">↩️ تراجع</button>
                  <button type="button" class="btn red" id="btnEasyFinishClip" style="flex:1; padding:10px; font-size:13px; font-weight:800; background:linear-gradient(135deg,#dc2626,#991b1b); color:#fff; border:none;">
                    🏁 انتهى المقطع — احفظ المزامنة ✓
                  </button>
                </div>
              </div>

              <!-- ملخص المسار المسجل حتى الآن (يُظهر الإعادات بوضوح) -->
              <div id="easySyncTimelinePreview" style="font-size:11px; color:#a7f3d0; display:flex; flex-wrap:wrap; gap:4px; align-items:center;"></div>
            </div>
          </div>

          <details id="advancedTrimDetails" style="border:1px solid rgba(255,255,255,0.12); border-radius:12px; padding:6px 9px; background:rgba(0,0,0,0.18);">
            <summary style="cursor:pointer; font-size:12px; font-weight:700; color:var(--muted); padding:4px 2px; list-style:none;">
              ⚙️ أدوات الضبط الدقيق المتقدمة بالمللي ثانية (اختياري للمحترفين ▾)
            </summary>
            <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
`;

const ARCHIVE_RESOLVERS_V67 = String.raw`    async function resolveProArchiveSurah(archiveIds, cacheKey, surahId) {
      const id = Number(surahId) || 1;
      const n3 = pad3(id);
      let map = {};
      try { map = JSON.parse(localStorage.getItem(cacheKey) || "{}"); } catch {}
      if (!map[id]) {
        const norm = (str = "") => String(str)
          .replace(/[\u064B-\u065F\u0670]/g, "")
          .replace(/[أإآٱ]/g, "ا")
          .replace(/ى/g, "ي")
          .replace(/ة/g, "ه")
          .trim();
        for (const arcId of archiveIds) {
          try {
            const r = await fetch("https://archive.org/metadata/" + arcId + "/files");
            if (!r.ok) continue;
            const j = await r.json();
            const files = (j.result || []).filter((f) => f.name && /\.(mp3|ogg|m4a)$/i.test(f.name));
            const sorted = [...files].sort((a, b) => (a.name.toLowerCase().endsWith(".mp3") ? 0 : 1) - (b.name.toLowerCase().endsWith(".mp3") ? 0 : 1));
            for (let i = 1; i <= 114; i++) {
              if (map[i]) continue;
              const p3 = pad3(i);
              const sObj = SURAHS.find((x) => x.n === i);
              const sn = norm(sObj ? sObj.name : "");
              const m =
                sorted.find((f) => new RegExp("(^|\\D)" + p3 + "(\\D|$)").test(f.name)) ||
                sorted.find((f) => sn.length >= 3 && norm(f.name).includes(sn));
              if (m) map[i] = "https://archive.org/download/" + arcId + "/" + encodeURIComponent(m.name);
            }
            if (map[id]) break;
          } catch {}
        }
        if (Object.keys(map).length) {
          try { localStorage.setItem(cacheKey, JSON.stringify(map)); } catch {}
        }
      }
      return map[id] || ("https://archive.org/download/" + archiveIds[0] + "/" + n3 + ".mp3");
    }

    async function getKasebProSurahUrl(surahId) {
      return resolveProArchiveSurah(
        ["a250927aaaaaa", "20250118_20250118_1721", "112.1437271111111111111111111111111111111111111"],
        "kaseb_surahs_map_v2",
        surahId
      );
    }

    async function getMandourProSurahUrl(surahId) {
      return resolveProArchiveSurah(
        ["20230906_202309"],
        "mandour_surahs_map_v2",
        surahId
      );
    }

`;

const RESTORE_TIMINGS_V67 = String.raw`    function tryRestoreProjectTimings() {
      try {
        const raw = localStorage.getItem(getProjectStorageKey());
        if (!raw) return false;
        const data = JSON.parse(raw);
        if (!data || !Array.isArray(data.ayat) || !data.ayat.length) return false;
        if (loadedPcm && data.clipEndSec <= loadedPcm.duration + 0.5 && data.clipEndSec > data.clipStartSec + 0.3) {
          const tplByNum = new Map(projectAyat.map((a) => [a.ayah, a]));
          const restoredList = [];
          const seenCounts = new Map();
          for (const saved of data.ayat) {
            const tpl = tplByNum.get(saved.ayah);
            if (!tpl) continue;
            const prevCnt = seenCounts.get(saved.ayah) || 0;
            seenCounts.set(saved.ayah, prevCnt + 1);
            const copy = {
              ...tpl,
              words: [...tpl.words],
              startSec: saved.startSec,
              endSec: saved.endSec,
              isRepeat: prevCnt > 0,
              wordTimes: Array.isArray(saved.wordTimes) && saved.wordTimes.length === tpl.words.length
                ? [...saved.wordTimes]
                : [],
              wordSynced: Boolean(saved.wordSynced)
            };
            if (!copy.wordTimes.length) autoDistributeWordsForAyah(copy);
            restoredList.push(copy);
          }
          if (restoredList.length) {
            clipStartSec = data.clipStartSec;
            clipEndSec = Math.min(loadedPcm.duration, data.clipEndSec);
            projectAyat = restoredList;
            return true;
          }
        }
      } catch {}
      return false;
    }`;

const EASY_SYNC_ENGINE_JS = String.raw`
    // ================= 7B. EASY LIVE DIRECTOR WITH FULL REPEAT SUPPORT (v67) =================
    let easySyncBaseCatalog = [];
    let easySyncRecorded = [];
    let easySyncCurrentAyahNum = 0;

    function cloneAyahFromCatalog(ayahNum, startSec, isRepeat = false) {
      const tpl = easySyncBaseCatalog.find((x) => x.ayah === ayahNum) || projectAyat.find((x) => x.ayah === ayahNum) || projectAyat[0];
      if (!tpl) return null;
      return {
        surah: tpl.surah,
        ayah: tpl.ayah,
        text: tpl.text,
        tafsir: tpl.tafsir || "",
        enTrans: tpl.enTrans || "",
        words: [...(tpl.words || [])],
        startSec: Number(Math.max(0, startSec).toFixed(2)),
        endSec: Number((startSec + 4).toFixed(2)),
        wordTimes: [],
        wordSynced: false,
        isRepeat: Boolean(isRepeat)
      };
    }

    function getUniqueBaseCatalog() {
      const seen = new Set();
      const out = [];
      for (const a of projectAyat) {
        if (!seen.has(a.ayah)) {
          seen.add(a.ayah);
          out.push(a);
        }
      }
      out.sort((x, y) => x.ayah - y.ayah);
      return out;
    }

    function renderEasySyncLiveUI() {
      const liveWrap = document.getElementById("easySyncLiveControls");
      const startBtn = document.getElementById("btnEasySyncStart");
      const firstBtn = document.getElementById("btnEasyMarkFirst");
      const activeBtns = document.getElementById("easySyncActiveBtns");
      const badge = document.getElementById("easySyncStatusBadge");
      const nowLbl = document.getElementById("easySyncNowLabel");
      const nowTxt = document.getElementById("easySyncNowText");
      const nextBtn = document.getElementById("btnEasyNextAyah");
      const repBtn = document.getElementById("btnEasyRepeatSame");
      const chipsWrap = document.getElementById("easySyncJumpChips");
      const tlWrap = document.getElementById("easySyncTimelinePreview");
      if (!liveWrap || !startBtn) return;

      const isRec = playMode === "easy_live_sync";
      liveWrap.classList.toggle("hidden", !isRec);
      startBtn.classList.toggle("hidden", isRec);
      if (!isRec) {
        if (badge) badge.textContent = projectAyat.some((a) => a.isRepeat) ? (projectAyat.length + " مقاطع (بالإعادات)") : "جاهز";
        return;
      }

      if (badge) badge.textContent = "🔴 جاري الاستماع والتسجيل...";
      const hasStartedFirst = easySyncRecorded.length > 0;
      firstBtn?.classList.toggle("hidden", hasStartedFirst);
      activeBtns?.classList.toggle("hidden", !hasStartedFirst);

      if (!hasStartedFirst) {
        const firstA = easySyncBaseCatalog[0];
        if (firstBtn && firstA) firstBtn.textContent = "📍 الشيخ بدأ الآن — الآية (" + firstA.ayah + ")";
        if (nowLbl && firstA) nowLbl.textContent = "استمع للشيخ واضغط الزر فور بداية الآية " + firstA.ayah;
        if (nowTxt && firstA) nowTxt.textContent = "﴿ " + firstA.text + " ﴾";
      } else {
        const curSeg = easySyncRecorded[easySyncRecorded.length - 1];
        const catIdx = easySyncBaseCatalog.findIndex((x) => x.ayah === curSeg.ayah);
        const nextCat = catIdx >= 0 && catIdx + 1 < easySyncBaseCatalog.length ? easySyncBaseCatalog[catIdx + 1] : null;

        if (nowLbl) {
          nowLbl.textContent = "يُقرأ الآن: الآية " + curSeg.ayah + (curSeg.isRepeat ? " (إعادة 🔁)" : "") + " — بدأت عند " + fmtTime(curSeg.startSec);
        }
        if (nowTxt) nowTxt.textContent = "﴿ " + curSeg.text + " ﴾";
        if (repBtn) repBtn.textContent = "🔁 الشيخ عاد آية (" + curSeg.ayah + ")";
        if (nextBtn) {
          if (nextCat) {
            nextBtn.disabled = false;
            nextBtn.textContent = "➡️ الآية التالية (" + nextCat.ayah + ")";
          } else {
            nextBtn.disabled = true;
            nextBtn.textContent = "✓ آخر آية (اضغط إنهاء أو إعادة)";
          }
        }
      }

      if (chipsWrap) {
        chipsWrap.innerHTML = easySyncBaseCatalog.map((item) => {
          const isCur = hasStartedFirst && easySyncRecorded[easySyncRecorded.length - 1].ayah === item.ayah;
          return '<button type="button" class="btn ' + (isCur ? "gold" : "") + '" data-easy-jump-ayah="' + item.ayah + '" style="padding:5px 10px; font-size:11.5px; font-weight:700;">آية ' + item.ayah + '</button>';
        }).join("");

        chipsWrap.querySelectorAll("[data-easy-jump-ayah]").forEach((ch) => {
          ch.addEventListener("click", () => {
            easySyncJumpToAyah(Number(ch.dataset.easyJumpAyah));
          });
        });
      }

      if (tlWrap) {
        if (!easySyncRecorded.length) {
          tlWrap.innerHTML = "";
        } else {
          tlWrap.innerHTML = '<span style="color:var(--muted);">المسار المسجل:</span> ' + easySyncRecorded.map((seg) =>
            '<span style="padding:2px 7px; border-radius:999px; background:' + (seg.isRepeat ? "rgba(224,190,116,0.22)" : "rgba(16,185,129,0.2)") + '; color:' + (seg.isRepeat ? "#f7e2a8" : "#a7f3d0") + '; font-weight:700;">آية ' + seg.ayah + (seg.isRepeat ? " 🔁" : "") + '</span>'
          ).join(" ← ");
        }
      }
    }

    function startEasyLiveSync() {
      if (!loadedPcm || !projectAyat.length) return showToast("حمّل الصوت والآيات أولاً من الزر بالأعلى.");
      easySyncBaseCatalog = getUniqueBaseCatalog();
      easySyncRecorded = [];
      easySyncCurrentAyahNum = easySyncBaseCatalog[0]?.ayah || 1;

      const startAt = Math.max(0, Math.min(loadedPcm.duration - 1, waveCursorSec));
      startPcmPlayback(startAt, loadedPcm.duration, "easy_live_sync", 1);
      renderEasySyncLiveUI();
      showToast("🎙️ اسمع الشيخ واضغط «📍 بداية الآية» فور ما يبدأ!");
    }

    function easySyncMarkFirst() {
      if (playMode !== "easy_live_sync" || !easySyncBaseCatalog.length) return;
      const nowSec = Number(getCurrentPlaySec().toFixed(2));
      const seg = cloneAyahFromCatalog(easySyncBaseCatalog[0].ayah, nowSec, false);
      if (seg) {
        easySyncRecorded = [seg];
        easySyncCurrentAyahNum = seg.ayah;
        renderEasySyncLiveUI();
      }
    }

    function easySyncJumpToAyah(targetAyahNum) {
      if (playMode !== "easy_live_sync" || !easySyncRecorded.length) return;
      const nowSec = Number(getCurrentPlaySec().toFixed(2));
      const prev = easySyncRecorded[easySyncRecorded.length - 1];
      prev.endSec = Number(Math.max(prev.startSec + 0.35, nowSec).toFixed(2));

      const alreadyUsed = easySyncRecorded.some((x) => x.ayah === targetAyahNum);
      const nextSeg = cloneAyahFromCatalog(targetAyahNum, prev.endSec, alreadyUsed);
      if (nextSeg) {
        easySyncRecorded.push(nextSeg);
        easySyncCurrentAyahNum = targetAyahNum;
        renderEasySyncLiveUI();
        showToast(alreadyUsed ? ("🔁 تم تسجيل إعادة الآية (" + targetAyahNum + ")") : ("➡️ انتقال إلى الآية (" + targetAyahNum + ")"));
      }
    }

    function easySyncNextAyah() {
      if (playMode !== "easy_live_sync") return;
      if (!easySyncRecorded.length) return easySyncMarkFirst();
      const cur = easySyncRecorded[easySyncRecorded.length - 1];
      const idx = easySyncBaseCatalog.findIndex((x) => x.ayah === cur.ayah);
      if (idx >= 0 && idx + 1 < easySyncBaseCatalog.length) {
        easySyncJumpToAyah(easySyncBaseCatalog[idx + 1].ayah);
      } else {
        easySyncFinishClip();
      }
    }

    function easySyncRepeatSame() {
      if (playMode !== "easy_live_sync" || !easySyncRecorded.length) return;
      const cur = easySyncRecorded[easySyncRecorded.length - 1];
      easySyncJumpToAyah(cur.ayah);
    }

    function easySyncUndoLast() {
      if (playMode !== "easy_live_sync" || !easySyncRecorded.length) return;
      easySyncRecorded.pop();
      renderEasySyncLiveUI();
      showToast("↩️ تم التراجع عن آخر ضغطة");
    }

    function easySyncFinishClip() {
      if (playMode !== "easy_live_sync") return;
      if (!easySyncRecorded.length) {
        stopAllPlayback();
        renderEasySyncLiveUI();
        return showToast("لم يتم تسجيل أي آية بعد.");
      }
      const nowSec = Number(getCurrentPlaySec().toFixed(2));
      const last = easySyncRecorded[easySyncRecorded.length - 1];
      last.endSec = Number(Math.max(last.startSec + 0.4, nowSec).toFixed(2));

      projectAyat = easySyncRecorded.map((seg) => {
        autoDistributeWordsForAyah(seg);
        return seg;
      });
      activeFocusAyahIdx = 0;
      stopAllPlayback();
      syncClipBoundsFromAyat();
      renderAyatListUI();
      populateWbwAyahSelector();
      saveProjectTimings();
      renderEasySyncLiveUI();
      renderStaticPreview();
      showToast("✅ تم حفظ المزامنة (" + projectAyat.length + " مقاطع) — اضغط «معاينة» أو «تصدير MP4» فوراً!");
    }

    function duplicateAyahSegmentManual(idx) {
      const src = projectAyat[idx];
      if (!src) return;
      const dur = Math.max(1.2, src.endSec - src.startSec);
      const maxDur = loadedPcm ? loadedPcm.duration : (src.endSec + dur + 10);
      const newStart = Number(Math.min(maxDur - 0.5, src.endSec).toFixed(2));
      const newEnd = Number(Math.min(maxDur, newStart + dur).toFixed(2));
      const copy = {
        ...src,
        words: [...src.words],
        startSec: newStart,
        endSec: Math.max(newStart + 0.4, newEnd),
        wordTimes: [],
        wordSynced: false,
        isRepeat: true
      };
      autoDistributeWordsForAyah(copy);
      projectAyat.splice(idx + 1, 0, copy);
      syncClipBoundsFromAyat();
      renderAyatListUI();
      populateWbwAyahSelector();
      saveProjectTimings();
      showToast("🔁 تمت إضافة إعادة للآية (" + src.ayah + ") ✓");
    }

    function deleteAyahSegmentManual(idx) {
      if (projectAyat.length <= 1) return showToast("لا يمكن حذف الآية الوحيدة.");
      projectAyat.splice(idx, 1);
      activeFocusAyahIdx = Math.min(activeFocusAyahIdx, projectAyat.length - 1);
      syncClipBoundsFromAyat();
      renderAyatListUI();
      populateWbwAyahSelector();
      saveProjectTimings();
      showToast("🗑️ تم حذف المقطع ✓");
    }

    document.getElementById("btnEasySyncStart")?.addEventListener("click", startEasyLiveSync);
    document.getElementById("btnEasyMarkFirst")?.addEventListener("click", easySyncMarkFirst);
    document.getElementById("btnEasyNextAyah")?.addEventListener("click", easySyncNextAyah);
    document.getElementById("btnEasyRepeatSame")?.addEventListener("click", easySyncRepeatSame);
    document.getElementById("btnEasyUndoTap")?.addEventListener("click", easySyncUndoLast);
    document.getElementById("btnEasyFinishClip")?.addEventListener("click", easySyncFinishClip);
`;

patchFile("reels-pro-studio.html", (html) => {
  // 1) إضافة أحمد كاسب وأحمد السعيد مندور لقائمة القراء في الاستوديو الاحترافي
  if (!html.includes('value="kaseb"')) {
    html = html.replace(
      '<option value="obada">📥 الشيخ محمد عبادة (سورة كاملة)</option>',
      '<option value="obada">📥 الشيخ محمد عبادة (سورة كاملة)</option>\n                  <option value="kaseb">📥 القارئ أحمد كاسب (سورة كاملة)</option>\n                  <option value="mandour">📥 القارئ أحمد السعيد مندور (سورة كاملة)</option>'
    );
  }
  if (!html.includes("kaseb:")) {
    html = html.replace(
      'obada:  { name: "الشيخ محمد عبادة", initials: "مع", avatar: "https://tse2.mm.bing.net/th/id/OIP.-xjNBJnR2TWA9GJej91FhwHaHa?r=0&pid=Api&h=220&P=0", getUrl: (s) => getObadaSurahUrl(s) },',
      'obada:  { name: "الشيخ محمد عبادة", initials: "مع", avatar: "https://tse2.mm.bing.net/th/id/OIP.-xjNBJnR2TWA9GJej91FhwHaHa?r=0&pid=Api&h=220&P=0", getUrl: (s) => getObadaSurahUrl(s) },\n      kaseb:  { name: "القارئ أحمد كاسب", initials: "أك", avatar: "", getUrl: (s) => getKasebProSurahUrl(s) },\n      mandour:{ name: "القارئ أحمد السعيد مندور", initials: "أم", avatar: "", getUrl: (s) => getMandourProSurahUrl(s) },'
    );
  }
  if (!html.includes("getKasebProSurahUrl")) {
    html = html.replace(
      "async function getObadaSurahUrl(surahId) {",
      ARCHIVE_RESOLVERS_V67 + "    async function getObadaSurahUrl(surahId) {"
    );
  }

  // 2) إضافة المساعد السهل وطيّ أدوات الضبط الدقيق المزدحمة في قائمة قابلة للفتح
  if (!html.includes('id="easyLiveSyncBox"')) {
    const reAdv = /<!-- صندوق الضبط الدقيق لبداية ونهاية كل آية على حدة فوق الموجة مباشرة -->[\s\S]*?<button type="button" class="btn" id="btnClipEndPlus"[^>]*>\+0\.2ث<\/button>\s*<\/div>\s*<\/div>\s*<\/div>/;
    if (!reAdv.test(html)) throw new Error("لم يتم العثور على كتلة focusAyahBox في reels-pro-studio.html");
    html = html.replace(reAdv, (matched) => EASY_SYNC_HTML + matched + "\n            </div>\n          </details>");
  }

  // 3) ترقية tryRestoreProjectTimings لدعم استعادة المقاطع التي تحتوي على آيات مكررة
  const reRestore = /function tryRestoreProjectTimings\(\)\s*\{[\s\S]*?return false;\s*\}/;
  if (!reRestore.test(html)) throw new Error("لم يتم العثور على tryRestoreProjectTimings في reels-pro-studio.html");
  html = html.replace(reRestore, RESTORE_TIMINGS_V67);

  // 4) إعادة ضبط واجهة المساعد السهل داخل stopAllPlayback
  if (!html.includes('prevMode === "easy_live_sync"')) {
    html = html.replace(
      'if (prevMode === "ayat_tap") {',
      'if (prevMode === "easy_live_sync") {\n        if (typeof renderEasySyncLiveUI === "function") renderEasySyncLiveUI();\n      }\n      if (prevMode === "ayat_tap") {'
    );
  }

  // 5) إضافة شارة (إعادة 🔁) وزر تكرار وحذف على كل بطاقة آية في renderAyatListUI
  if (!html.includes("data-dup-a=")) {
    html = html.replace(
      '<strong style="color:var(--gold); font-size:12.5px;">الآية ${a.ayah} (${(a.endSec - a.startSec).toFixed(2)}ث)</strong>',
      '<strong style="color:var(--gold); font-size:12.5px;">الآية ${a.ayah}${a.isRepeat ? " (إعادة 🔁)" : ""} (${(a.endSec - a.startSec).toFixed(2)}ث)</strong>'
    );
    html = html.replace(
      '<button type="button" class="btn green" data-wbw-a="${i}" style="padding:4px 8px; font-size:10.5px;">🔦 كلمات</button>',
      '<button type="button" class="btn green" data-wbw-a="${i}" style="padding:4px 8px; font-size:10.5px;">🔦 كلمات</button>\n              <button type="button" class="btn gold" data-dup-a="${i}" style="padding:4px 7px; font-size:10.5px;" title="تكرار هذه الآية مرة أخرى">🔁 كرّر</button>\n              <button type="button" class="btn red" data-del-a="${i}" style="padding:4px 7px; font-size:10.5px;" title="حذف هذا المقطع">✕</button>'
    );
    html = html.replace(
      'box.querySelectorAll("[data-wbw-a]").forEach((btn) => {',
      'box.querySelectorAll("[data-dup-a]").forEach((btn) => {\n        btn.addEventListener("click", () => duplicateAyahSegmentManual(Number(btn.dataset.dupA)));\n      });\n      box.querySelectorAll("[data-del-a]").forEach((btn) => {\n        btn.addEventListener("click", () => deleteAyahSegmentManual(Number(btn.dataset.delA)));\n      });\n      box.querySelectorAll("[data-wbw-a]").forEach((btn) => {'
    );
  }

  // 6) حقن محرك المساعد السهل ودعم مسطرة Space له
  if (!html.includes("function startEasyLiveSync()")) {
    html = html.replace(
      "// ================= 8. STEP 3: WORD-BY-WORD TAP SYNC STUDIO =================",
      EASY_SYNC_ENGINE_JS + "\n    // ================= 8. STEP 3: WORD-BY-WORD TAP SYNC STUDIO ================="
    );
  }
  if (!html.includes('playMode === "easy_live_sync"')) {
    html = html.replace(
      'else if (playMode === "ayat_tap") { e.preventDefault(); handleAyatTapPress(); }',
      'else if (playMode === "ayat_tap") { e.preventDefault(); handleAyatTapPress(); }\n      else if (playMode === "easy_live_sync") { e.preventDefault(); easySyncNextAyah(); }'
    );
  }

  return html;
});

// ============================================================================
// 2. تمرير القارئ المختار فعلياً (كاسب/مندور/عبادة/إسلام...) عند فتح الاستوديو من المصحف
// ============================================================================
patchFile("mushaf.html", (html) => {
  html = html.replace(
    'window.location.href = `reels-pro-studio.html?surah=${studioVerse.surah}&start=${studioVerse.ayah}&end=${document.getElementById("studioEndAyah")?.value || studioVerse.ayah}&reciter=obada`;',
    'const proRecKey = document.getElementById("studioReciterSelect")?.value || currentReciter || "obada";\n      window.location.href = `reels-pro-studio.html?surah=${studioVerse.surah}&start=${studioVerse.ayah}&end=${document.getElementById("studioEndAyah")?.value || studioVerse.ayah}&reciter=${proRecKey}`;'
  );
  return html;
});

// ============================================================================
// 3. رفع إصدار الكاش النهائي إلى v67
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v67"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v67";
  vj.notes = "تبسيط استوديو الريلز بالمساعد السهل + دعم تكرار الشيخ للآيات (عبادة، كاسب، المندور...) بضغطة زر";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تبسيط استوديو الريلز ودعم تكرار الآيات (v67) بنجاح 100% — جاهز الآن لبناء الـ APK النهائي!");