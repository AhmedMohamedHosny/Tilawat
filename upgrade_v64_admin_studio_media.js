const fs = require("fs");

function patchFile(filePath, mutator) {
  const content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إنشاء ملف js/reels/studio-cloud-media.js (الرفع الجماعي للمشرف + تزامن Firebase للكل)
// ============================================================================
const CLOUD_MEDIA_JS = String.raw`// js/reels/studio-cloud-media.js — مكتبة الفيديوهات والصور السحابية للاستوديو (رفع جماعي للمشرف + تزامن فوري لكل المستخدمين)
import {
  db,
  subscribeAuth,
  isAdminUser
} from "../core/firebase.js";
import {
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const CLOUDINARY_CLOUD = "ng39glhi";
const CLOUDINARY_PRESET = "tilawat";
const PRIMARY_DOC = doc(db, "settings", "studio_media");
const FALLBACK_DOC = doc(db, "settings", "tv_channel");

let isCurrentUserAdmin = false;
let primaryVideos = [];
let primaryPhotos = [];
let fallbackVideos = [];
let fallbackPhotos = [];
let isUploadingNow = false;
let activeCloudPhotoUrl = "";
let activeCloudVideoUrl = "";

function toastMsg(msg) {
  if (typeof window.showToast === "function") window.showToast(msg);
  else console.log("[StudioCloudMedia]", msg);
}

function getMergedVideos() {
  const seen = new Set();
  const out = [];
  for (const v of [...primaryVideos, ...fallbackVideos]) {
    if (!v || !v.url || seen.has(v.url)) continue;
    seen.add(v.url);
    out.push(v);
  }
  return out;
}

function getMergedPhotos() {
  const seen = new Set();
  const out = [];
  for (const p of [...primaryPhotos, ...fallbackPhotos]) {
    if (!p || !p.url || seen.has(p.url)) continue;
    seen.add(p.url);
    out.push(p);
  }
  return out;
}

function cleanMediaLabel(filename, prefix, idx) {
  const base = String(filename || "").replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").trim();
  if (!base || /^(vid|img|pxl|wa|whatsapp|video|photo|image|dsc|mov|clip)?\s*\d[\d\s]*$/i.test(base) || base.length > 28) {
    return prefix + " " + idx;
  }
  return base;
}

function uploadFileToCloudinary(file, resourceType, onProgress) {
  return new Promise((resolve, reject) => {
    const endpoint = resourceType === "image" ? "image" : "video";
    const url = "https://api.cloudinary.com/v1_1/" + CLOUDINARY_CLOUD + "/" + endpoint + "/upload";
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", CLOUDINARY_PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && typeof onProgress === "function") {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          let finalUrl = res.secure_url;
          if (endpoint === "video") {
            finalUrl = finalUrl
              .replace("/video/upload/", "/video/upload/w_720,q_auto:eco,ac_none,f_mp4/")
              .replace(/\.(mov|webm|mkv|avi)$/i, ".mp4");
          } else {
            finalUrl = finalUrl.replace("/image/upload/", "/image/upload/w_1080,q_auto:good,f_auto/");
          }
          resolve(finalUrl);
        } else {
          reject(new Error(res?.error?.message || ("Cloudinary HTTP " + xhr.status)));
        }
      } catch {
        reject(new Error("تعذر قراءة رد سيرفر الرفع"));
      }
    };
    xhr.onerror = () => reject(new Error("فشل الاتصال بسيرفر Cloudinary"));
    xhr.send(fd);
  });
}

async function persistStudioMedia(videos, photos) {
  try {
    await setDoc(PRIMARY_DOC, { videos, photos, updatedAt: serverTimestamp() }, { merge: true });
    primaryVideos = videos;
    primaryPhotos = photos;
    return true;
  } catch (err) {
    await setDoc(
      FALLBACK_DOC,
      { studioCloudVideos: videos, studioCloudPhotos: photos, updatedAt: serverTimestamp() },
      { merge: true }
    );
    fallbackVideos = videos;
    fallbackPhotos = photos;
    return true;
  }
}

function injectCloudMediaStyles() {
  if (document.getElementById("tilawatStudioCloudStyles")) return;
  const st = document.createElement("style");
  st.id = "tilawatStudioCloudStyles";
  st.textContent = [
    ".scm-admin-bar { display:none; flex-direction:column; gap:7px; padding:10px 11px; border-radius:12px; background:linear-gradient(145deg, rgba(224,190,116,0.16), rgba(8,28,21,0.85)); border:1.5px solid rgba(224,190,116,0.55); margin-top:4px; }",
    ".scm-admin-bar.is-admin { display:flex; }",
    ".scm-admin-row { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }",
    ".scm-admin-btn { flex:1; min-width:170px; display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:9px 12px; border-radius:10px; border:none; cursor:pointer; background:linear-gradient(135deg, #f3d78e, #c5963e); color:#071510; font-family:inherit; font-size:12px; font-weight:800; box-shadow:0 4px 14px rgba(0,0,0,0.3); }",
    ".scm-admin-btn:disabled { opacity:0.6; cursor:wait; }",
    ".scm-prog-wrap { display:none; flex-direction:column; gap:4px; }",
    ".scm-prog-wrap.show { display:flex; }",
    ".scm-prog-txt { font-size:11px; color:#6ee7b7; font-weight:700; }",
    ".scm-prog-track { width:100%; height:5px; border-radius:999px; background:rgba(255,255,255,0.12); overflow:hidden; }",
    ".scm-prog-fill { height:100%; width:0%; background:linear-gradient(90deg, #10b981, #e0be74); transition:width 0.2s ease; }",
    ".scm-vid-chip-wrap { position:relative; display:inline-flex; align-items:stretch; }",
    ".scm-del-badge { position:absolute; top:-5px; left:-5px; z-index:4; width:19px; height:19px; border-radius:50%; border:1px solid rgba(255,255,255,0.45); background:#dc2626; color:#fff; font-size:11px; font-weight:900; line-height:1; display:none; place-items:center; cursor:pointer; padding:0; }",
    ".scm-is-admin .scm-del-badge { display:grid; }",
    ".scm-photos-box { display:flex; flex-direction:column; gap:6px; margin-top:6px; }",
    ".scm-photos-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; max-height:210px; overflow-y:auto; padding:3px; }",
    ".scm-photo-card { position:relative; height:82px; border-radius:10px; overflow:hidden; border:1.5px solid rgba(255,255,255,0.15); background:#081913; cursor:pointer; padding:0; }",
    ".scm-photo-card.active { border-color:#e0be74; box-shadow:0 0 0 2px rgba(224,190,116,0.48); }",
    ".scm-photo-card img { width:100%; height:100%; object-fit:cover; display:block; }",
    ".scm-photo-lbl { position:absolute; inset-inline:0; bottom:0; padding:3px 4px; background:linear-gradient(transparent, rgba(0,0,0,0.85)); color:#fff; font-size:10px; font-weight:700; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }"
  ].join("\n");
  document.head.appendChild(st);
}

function getStudioContext() {
  if (document.getElementById("studioVideosBgBox")) {
    return {
      mode: "mushaf",
      vidBox: document.getElementById("studioVideosBgBox"),
      vidGrid: document.getElementById("studioRealVideosRow"),
      imgBox: document.getElementById("studioImagesBgBox"),
      imgInsertBefore: document.querySelector("#studioImagesBgBox .studio-upload-bar")
    };
  }
  if (document.getElementById("videoBgPanel")) {
    return {
      mode: "pro",
      vidBox: document.getElementById("videoBgPanel"),
      vidGrid: document.getElementById("readyVideosGrid"),
      imgBox: document.getElementById("imageBgPanel"),
      imgInsertBefore: document.getElementById("bgMediaInput")?.parentElement || null
    };
  }
  return null;
}

function syncBaseVideoArray(cloudVideos) {
  const bridge = window.__TILAWAT_STUDIO_BRIDGE__;
  if (bridge && typeof bridge.syncCloudVideos === "function") {
    bridge.syncCloudVideos(cloudVideos);
  }
}

function renderCloudMediaUI() {
  const ctx = getStudioContext();
  if (!ctx) return;

  const videos = getMergedVideos();
  const photos = getMergedPhotos();

  document.body.classList.toggle("scm-is-admin", isCurrentUserAdmin);
  document.querySelectorAll(".scm-admin-bar").forEach((bar) => {
    bar.classList.toggle("is-admin", isCurrentUserAdmin);
  });

  syncBaseVideoArray(videos);

  // 1) عرض الفيديوهات السحابية المرفوعة داخل شبكة الفيديوهات للجميع
  if (ctx.vidGrid) {
    ctx.vidGrid.querySelectorAll("[data-scm-vid-node]").forEach((el) => el.remove());

    const baseCount = 10;
    videos.forEach((v, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "scm-vid-chip-wrap";
      wrap.setAttribute("data-scm-vid-node", "1");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = (ctx.mode === "mushaf" ? "studio-bg-btn" : "bg-chip") + (activeCloudVideoUrl === v.url ? " active" : "");
      btn.style.cssText = "width:100%; background:rgba(224,190,116,0.16); border-color:rgba(224,190,116,0.42); color:#f7e2a8;";
      btn.textContent = "☁️ " + (baseCount + idx + 1) + ". " + (v.label || ("فيديو " + (baseCount + idx + 1)));
      btn.addEventListener("click", () => {
        activeCloudVideoUrl = v.url;
        ctx.vidGrid.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        if (window.__TILAWAT_STUDIO_BRIDGE__?.applyVideo) {
          window.__TILAWAT_STUDIO_BRIDGE__.applyVideo(v.url, v.label || "فيديو");
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "scm-del-badge";
      delBtn.title = "حذف الفيديو للجميع";
      delBtn.textContent = "×";
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!isCurrentUserAdmin) return;
        const nextVideos = videos.filter((item) => item.url !== v.url);
        try {
          await persistStudioMedia(nextVideos, photos);
          toastMsg("تم حذف الفيديو من مكتبة الجميع ✓");
        } catch {
          toastMsg("❌ تعذر الحذف — تحقق من صلاحية المشرف.");
        }
      });

      wrap.append(btn, delBtn);
      ctx.vidGrid.appendChild(wrap);
    });

    const totalVids = baseCount + videos.length;
    const mushTab = document.querySelector('#studioBgTypeTabs [data-bgtype="video"]');
    if (mushTab) mushTab.textContent = "🎬 خلفيات فيديو (" + totalVids + " جاهز + المعرض)";
    const mushLbl = ctx.vidBox?.querySelector(".studio-label span:first-child");
    if (mushLbl && ctx.mode === "mushaf") mushLbl.textContent = "🎬 " + totalVids + " فيديو جاهز للجميع (MP4) + المعرض";
  }

  // 2) عرض الصور السحابية المرفوعة للجميع داخل صندوق الصور
  const photosWrap = document.getElementById("scmPhotosWrap");
  const photosGrid = document.getElementById("scmPhotosGrid");
  const photosCount = document.getElementById("scmPhotosCount");
  if (photosWrap && photosGrid) {
    photosWrap.style.display = (photos.length > 0 || isCurrentUserAdmin) ? "flex" : "none";
    if (photosCount) photosCount.textContent = String(photos.length);

    if (!photos.length) {
      photosGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:12px; font-size:11.5px; color:rgba(247,243,232,0.6);">لم يتم رفع صور بعد — اضغط زر المشرف بالأسفل لرفع الصور للجميع.</div>';
    } else {
      photosGrid.innerHTML = "";
      photos.forEach((p, idx) => {
        const cardWrap = document.createElement("div");
        cardWrap.style.cssText = "position:relative;";

        const card = document.createElement("button");
        card.type = "button";
        card.className = "scm-photo-card" + (activeCloudPhotoUrl === p.url ? " active" : "");
        card.style.width = "100%";
        const thumb = p.url.replace("/image/upload/w_1080,q_auto:good,f_auto/", "/image/upload/w_220,h_280,c_fill,q_auto:eco,f_auto/");
        const img = document.createElement("img");
        img.src = thumb;
        img.alt = p.label || ("صورة " + (idx + 1));
        img.loading = "lazy";

        const lbl = document.createElement("span");
        lbl.className = "scm-photo-lbl";
        lbl.textContent = p.label || ("صورة " + (idx + 1));

        card.append(img, lbl);
        card.addEventListener("click", () => {
          activeCloudPhotoUrl = p.url;
          photosGrid.querySelectorAll(".scm-photo-card").forEach((c) => c.classList.toggle("active", c === card));
          if (window.__TILAWAT_STUDIO_BRIDGE__?.applyPhoto) {
            window.__TILAWAT_STUDIO_BRIDGE__.applyPhoto(p.url, p.label || "صورة");
          }
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "scm-del-badge";
        delBtn.title = "حذف الصورة للجميع";
        delBtn.textContent = "×";
        delBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          if (!isCurrentUserAdmin) return;
          const nextPhotos = photos.filter((item) => item.url !== p.url);
          try {
            await persistStudioMedia(videos, nextPhotos);
            toastMsg("تم حذف الصورة من مكتبة الجميع ✓");
          } catch {
            toastMsg("❌ تعذر الحذف — تحقق من صلاحية المشرف.");
          }
        });

        cardWrap.append(card, delBtn);
        photosGrid.appendChild(cardWrap);
      });
    }
  }
}

async function handleBulkAdminUpload(files, type, progWrapId, progTxtId, progFillId, triggerBtn) {
  if (!isCurrentUserAdmin) return toastMsg("هذه الميزة خاصة بحساب المشرف فقط.");
  const list = Array.from(files || []);
  if (!list.length || isUploadingNow) return;

  isUploadingNow = true;
  const progWrap = document.getElementById(progWrapId);
  const progTxt = document.getElementById(progTxtId);
  const progFill = document.getElementById(progFillId);
  if (triggerBtn) triggerBtn.disabled = true;
  progWrap?.classList.add("show");

  const labelWord = type === "image" ? "صورة" : "فيديو";
  let videos = [...getMergedVideos()];
  let photos = [...getMergedPhotos()];
  let okCount = 0;
  let failCount = 0;

  try {
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (progTxt) progTxt.textContent = "⏳ جاري رفع " + labelWord + " " + (i + 1) + " من " + list.length + " (0%)...";
      if (progFill) progFill.style.width = Math.round((i / list.length) * 100) + "%";

      try {
        const cloudUrl = await uploadFileToCloudinary(f, type, (pct) => {
          const overall = Math.round(((i + pct / 100) / list.length) * 100);
          if (progTxt) progTxt.textContent = "⏳ جاري رفع " + labelWord + " " + (i + 1) + " من " + list.length + " (" + pct + "%)...";
          if (progFill) progFill.style.width = overall + "%";
        });

        if (type === "video") {
          const nextNum = 10 + videos.length + 1;
          videos.push({
            id: "cv_" + Date.now() + "_" + i,
            label: cleanMediaLabel(f.name, "خلفية", nextNum),
            url: cloudUrl,
            addedAt: Date.now()
          });
        } else {
          const nextNum = photos.length + 1;
          photos.push({
            id: "cp_" + Date.now() + "_" + i,
            label: cleanMediaLabel(f.name, "صورة", nextNum),
            url: cloudUrl,
            addedAt: Date.now()
          });
        }

        // حفظ فوري بعد كل ملف حتى يظهر للجميع مباشرة ولا يضيع أي ملف لو انقطع الاتصال
        await persistStudioMedia(videos, photos);
        okCount++;
        renderCloudMediaUI();
      } catch (err) {
        console.error("Bulk upload item error:", err);
        failCount++;
      }
    }

    if (progFill) progFill.style.width = "100%";
    if (okCount > 0) {
      toastMsg("✅ تم رفع ونشر " + okCount + " " + labelWord + " لكل المستخدمين فوراً!" + (failCount ? " (فشل " + failCount + ")" : ""));
    } else {
      toastMsg("❌ تعذر الرفع — تأكد من الاتصال وحجم الملفات وصلاحية حساب المشرف.");
    }
  } finally {
    isUploadingNow = false;
    if (triggerBtn) triggerBtn.disabled = false;
    setTimeout(() => progWrap?.classList.remove("show"), 1500);
  }
}

function mountAdminUploadControls() {
  const ctx = getStudioContext();
  if (!ctx) return;

  // 1) زر المشرف لرفع الفيديوهات دفعة واحدة للجميع
  if (ctx.vidBox && !document.getElementById("scmAdminVideosBar")) {
    const bar = document.createElement("div");
    bar.id = "scmAdminVideosBar";
    bar.className = "scm-admin-bar";
    bar.innerHTML = [
      '<div class="scm-admin-row">',
      '  <input type="file" id="scmAdminVidInput" accept="video/*" multiple style="display:none;" />',
      '  <button type="button" class="scm-admin-btn" id="scmAdminVidBtn">',
      '    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
      '    <span>👑 رفع فيديوهات للكل (اختار 30+ فيديو مرة واحدة)</span>',
      '  </button>',
      '</div>',
      '<div class="scm-prog-wrap" id="scmVidProgWrap">',
      '  <div class="scm-prog-txt" id="scmVidProgTxt">جاري الرفع...</div>',
      '  <div class="scm-prog-track"><div class="scm-prog-fill" id="scmVidProgFill"></div></div>',
      '</div>'
    ].join("");
    ctx.vidBox.appendChild(bar);

    const vInp = document.getElementById("scmAdminVidInput");
    const vBtn = document.getElementById("scmAdminVidBtn");
    vBtn?.addEventListener("click", () => vInp?.click());
    vInp?.addEventListener("change", (e) => {
      const files = e.target.files;
      handleBulkAdminUpload(files, "video", "scmVidProgWrap", "scmVidProgTxt", "scmVidProgFill", vBtn);
      e.target.value = "";
    });
  }

  // 2) معرض الصور السحابية + زر المشرف لرفع الصور دفعة واحدة للجميع
  if (ctx.imgBox && !document.getElementById("scmPhotosWrap")) {
    const photosWrap = document.createElement("div");
    photosWrap.id = "scmPhotosWrap";
    photosWrap.className = "scm-photos-box";
    photosWrap.style.display = "none";
    photosWrap.innerHTML = [
      '<div style="font-size:11.5px; color:#f3d27a; font-weight:800; display:flex; align-items:center; justify-content:space-between;">',
      '  <span>🖼️ صور خلفيات مضافة للجميع (<span id="scmPhotosCount">0</span>)</span>',
      '</div>',
      '<div class="scm-photos-grid" id="scmPhotosGrid"></div>'
    ].join("");

    const imgAdminBar = document.createElement("div");
    imgAdminBar.id = "scmAdminPhotosBar";
    imgAdminBar.className = "scm-admin-bar";
    imgAdminBar.innerHTML = [
      '<div class="scm-admin-row">',
      '  <input type="file" id="scmAdminImgInput" accept="image/*" multiple style="display:none;" />',
      '  <button type="button" class="scm-admin-btn" id="scmAdminImgBtn">',
      '    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
      '    <span>👑 رفع صور للكل (دفعة واحدة)</span>',
      '  </button>',
      '</div>',
      '<div class="scm-prog-wrap" id="scmImgProgWrap">',
      '  <div class="scm-prog-txt" id="scmImgProgTxt">جاري الرفع...</div>',
      '  <div class="scm-prog-track"><div class="scm-prog-fill" id="scmImgProgFill"></div></div>',
      '</div>'
    ].join("");

    if (ctx.imgInsertBefore && ctx.imgInsertBefore.parentNode === ctx.imgBox) {
      ctx.imgBox.insertBefore(photosWrap, ctx.imgInsertBefore);
      ctx.imgBox.insertBefore(imgAdminBar, ctx.imgInsertBefore);
    } else {
      ctx.imgBox.appendChild(photosWrap);
      ctx.imgBox.appendChild(imgAdminBar);
    }

    const iInp = document.getElementById("scmAdminImgInput");
    const iBtn = document.getElementById("scmAdminImgBtn");
    iBtn?.addEventListener("click", () => iInp?.click());
    iInp?.addEventListener("change", (e) => {
      const files = e.target.files;
      handleBulkAdminUpload(files, "image", "scmImgProgWrap", "scmImgProgTxt", "scmImgProgFill", iBtn);
      e.target.value = "";
    });
  }
}

function initStudioCloudMedia() {
  injectCloudMediaStyles();
  mountAdminUploadControls();

  subscribeAuth((user) => {
    isCurrentUserAdmin = isAdminUser(user);
    renderCloudMediaUI();
  });

  onSnapshot(
    PRIMARY_DOC,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data() || {};
        primaryVideos = Array.isArray(d.videos) ? d.videos : [];
        primaryPhotos = Array.isArray(d.photos) ? d.photos : [];
      } else {
        primaryVideos = [];
        primaryPhotos = [];
      }
      renderCloudMediaUI();
    },
    () => {}
  );

  onSnapshot(
    FALLBACK_DOC,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data() || {};
        fallbackVideos = Array.isArray(d.studioCloudVideos) ? d.studioCloudVideos : [];
        fallbackPhotos = Array.isArray(d.studioCloudPhotos) ? d.studioCloudPhotos : [];
      } else {
        fallbackVideos = [];
        fallbackPhotos = [];
      }
      renderCloudMediaUI();
    },
    () => {}
  );

  renderCloudMediaUI();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStudioCloudMedia);
} else {
  initStudioCloudMedia();
}
`;

fs.writeFileSync("js/reels/studio-cloud-media.js", CLOUD_MEDIA_JS, "utf8");
console.log("✅ تم إنشاء: js/reels/studio-cloud-media.js");

// ============================================================================
// 2. ربط الجسر والملف داخل mushaf.html
// ============================================================================
patchFile("mushaf.html", (html) => {
  if (!html.includes("window.__TILAWAT_STUDIO_BRIDGE__")) {
    const anchor = "async function applyRealVideoSelection(url, label) {";
    if (!html.includes(anchor)) throw new Error("لم يتم العثور على applyRealVideoSelection في mushaf.html");

    const bridgeJs = `window.__TILAWAT_STUDIO_BRIDGE__ = {
      applyVideo: (url, label) => applyRealVideoSelection(url, label),
      applyPhoto: (url, label) => {
        showToast("⏳ جاري تحميل صورة " + (label || "") + "...");
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (studioCustomVideo) { try { studioCustomVideo.pause(); } catch {} studioCustomVideo = null; }
          studioCustomImage = img;
          document.getElementById("studioClearCustomBgBtn")?.classList.remove("hidden");
          setStudioBgType("image");
          syncStudioPreviewLoop();
          showToast("🖼️ تم تعيين صورة " + (label || "") + " ✓");
        };
        img.onerror = () => showToast("⚠️ تعذر تحميل الصورة — تحقق من الاتصال.");
        img.src = url;
      },
      syncCloudVideos: (cloudVideos) => {
        if (!Array.isArray(REAL_LOCAL_VIDEOS)) return;
        REAL_LOCAL_VIDEOS.splice(10);
        (cloudVideos || []).forEach((v, idx) => {
          REAL_LOCAL_VIDEOS.push({
            id: v.id || ("cv_" + idx),
            label: "☁️ " + (11 + idx) + ". " + (v.label || ("فيديو " + (11 + idx))),
            url: v.url
          });
        });
        if (typeof renderPerAyahMediaSlotsUI === "function") renderPerAyahMediaSlotsUI();
      }
    };

    `;
    html = html.replace(anchor, bridgeJs + anchor);
  }

  if (!html.includes("studio-cloud-media.js")) {
    html = html.replace(
      '<script src="js/reels/reels-addons.js"></script>',
      '<script src="js/reels/reels-addons.js"></script>\n  <script type="module" src="js/reels/studio-cloud-media.js"></script>'
    );
  }
  return html;
});

// ============================================================================
// 3. ربط الجسر والملف داخل reels-pro-studio.html
// ============================================================================
patchFile("reels-pro-studio.html", (html) => {
  if (!html.includes("window.__TILAWAT_STUDIO_BRIDGE__")) {
    const anchor = "function loadMp4Element(url) {";
    if (!html.includes(anchor)) throw new Error("لم يتم العثور على loadMp4Element في reels-pro-studio.html");

    const bridgeJs = `window.__TILAWAT_STUDIO_BRIDGE__ = {
      applyVideo: async (url, label) => {
        showToast("⏳ جاري تشغيل " + (label || "الفيديو") + "...");
        try {
          const el = await loadMp4Element(url);
          customBgImg = null;
          customBgVideo = el;
          el.play().catch(() => {});
          if (!mediaPool.some((m) => m.url === url)) mediaPool.push({ name: label || "فيديو", type: "video", el, url });
          document.getElementById("btnClearMultiMedia")?.classList.remove("hidden");
          setBgMode("video");
          showToast("🎬 تم تشغيل " + (label || "الفيديو") + " على الشاشة ✓");
        } catch {
          showToast("⚠️ تعذر تشغيل الفيديو — تحقق من الاتصال.");
        }
      },
      applyPhoto: (url, label) => {
        showToast("⏳ جاري تحميل صورة " + (label || "") + "...");
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (customBgVideo) { try { customBgVideo.pause(); } catch {} customBgVideo = null; }
          customBgImg = img;
          document.getElementById("btnClearBgMedia")?.classList.remove("hidden");
          document.querySelectorAll("#bgGrid [data-bg]").forEach((x) => x.classList.remove("active"));
          setBgMode("image");
          renderStaticPreview();
          showToast("🖼️ تم تعيين صورة " + (label || "") + " ✓");
        };
        img.onerror = () => showToast("⚠️ تعذر تحميل الصورة — تحقق من الاتصال.");
        img.src = url;
      },
      syncCloudVideos: (cloudVideos) => {
        if (!Array.isArray(READY_VIDEOS)) return;
        READY_VIDEOS.splice(10);
        (cloudVideos || []).forEach((v, idx) => {
          READY_VIDEOS.push({
            id: 11 + idx,
            label: v.label || ("فيديو " + (11 + idx)),
            url: v.url
          });
        });
      }
    };

    `;
    html = html.replace(anchor, bridgeJs + anchor);
  }

  if (!html.includes("studio-cloud-media.js")) {
    html = html.replace(
      '<script src="js/reels/reels-addons.js"></script>',
      '<script src="js/reels/reels-addons.js"></script>\n  <script type="module" src="js/reels/studio-cloud-media.js"></script>'
    );
  }
  return html;
});

// ============================================================================
// 4. إضافة الملف للكاش ورفع الإصدار إلى v64
// ============================================================================
patchFile("sw.js", (code) => {
  code = code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v64");
  if (!code.includes("studio-cloud-media.js")) {
    code = code.replace(
      "'./js/reels/reels-addons.js',",
      "'./js/reels/reels-addons.js',\n  './js/reels/studio-cloud-media.js',"
    );
  }
  return code;
});

patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v64";
  vj.notes = "إضافة أزرار المشرف للرفع الجماعي للفيديوهات والصور مباشرة من استوديو الريلز وتزامنها الفوري للجميع";
  if (Array.isArray(vj.files) && !vj.files.includes("js/reels/studio-cloud-media.js")) {
    vj.files.push("js/reels/studio-cloud-media.js");
    vj.files.sort();
  }
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تفعيل نظام الرفع الجماعي السحابي للاستوديو (v64) بنجاح 100%!");