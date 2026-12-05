const fs = require("fs");

function patchFile(filePath, mutator) {
  const content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const CLOUD_MEDIA_V65 = String.raw`// js/reels/studio-cloud-media.js — مكتبة الفيديوهات والصور + معاينة الفيديوهات + عين تحكم المشرف الشامل (v65)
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

const BUILTIN_10_VIDEOS = [
  { id: 1,  label: "شلال",         url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373831/j1yxlwgs70cclte8mqmz.mp4" },
  { id: 2,  label: "بحر وغروب",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373835/xykpkyjv2tkduxp5viby.mp4" },
  { id: 3,  label: "مطر حقيقي",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373842/uuy6mmuwdhuyhe6ttcex.mp4" },
  { id: 4,  label: "سحاب وسماء",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373848/yfjt2ns2vavnkgcbgexq.mp4" },
  { id: 5,  label: "غابة وأشجار",  url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373852/ohcknmg9ety7fugvemv1.mp4" },
  { id: 6,  label: "ليل ونجوم",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373861/y0nhmdlp9wdiumtebzmc.mp4" },
  { id: 7,  label: "جبال وضباب",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373870/allr5u8dkxvfmcbaja25.mp4" },
  { id: 8,  label: "صحراء وغسق",   url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373875/a5kwkcpxcukcb6olvcnc.mp4" },
  { id: 9,  label: "خريف وورق",    url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373881/m9ydy4qrschjv5p66nfo.mp4" },
  { id: 10, label: "أجواء هادئة",  url: "https://res.cloudinary.com/ng39glhi/video/upload/w_720,q_auto:eco,ac_none,f_mp4/v1796373887/s2pqng8kz2gwsgvc3ax4.mp4" }
];

// خريطة توحيد مفاتيح القوائم المنسدلة بين استوديو المصحف والاستوديو الاحترافي
const SELECT_CANONICAL_PREFIX = {
  studioLayoutSelect: "layout",
  layoutStyleSelect: "layout",
  studioMotionFxSelect: "fx",
  motionFxSelect: "fx",
  studioEqStyleSelect: "eq",
  eqStyleSelect: "eq",
  studioVideoEdgeMask: "mask",
  videoEdgeMaskSelect: "mask",
  studioAmbientSoundSelect: "ambient",
  ambientSoundSelect: "ambient",
  studioFontFamilySelect: "font",
  fontFamilySelect: "font",
  studioTransitionSelect: "trans",
  studioAnimTypeSelect: "anim",
  studioMediaSequenceMode: "seq",
  mediaSequenceSelect: "seq",
  karaokeStyleSelect: "karaoke",
  avatarShapeSelect: "avshape",
  avatarPosSelect: "avpos",
  tafsirEditionSelect: "tafsir"
};

const SVG_EYE_OPEN = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const SVG_EYE_OFF = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
const SVG_PREVIEW_PLAY = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';

let isCurrentUserAdmin = false;
let adminVisEditMode = false;
let primaryVideos = [];
let primaryPhotos = [];
let primaryHidden = [];
let fallbackVideos = [];
let fallbackPhotos = [];
let fallbackHidden = [];
let hasPrimaryHidden = false;
let isUploadingNow = false;
let activeCloudPhotoUrl = "";
let activeCloudVideoUrl = "";
let currentPreviewVid = null;

const selectOriginalOptions = new WeakMap();

function toastMsg(msg) {
  if (typeof window.showToast === "function") window.showToast(msg);
  else console.log("[StudioCloudMedia]", msg);
}

function fmtDurSec(sec) {
  if (!isFinite(sec) || sec <= 0) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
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

function getHiddenSet() {
  const arr = hasPrimaryHidden ? primaryHidden : fallbackHidden;
  return new Set(Array.isArray(arr) ? arr : []);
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

async function persistStudioMedia(videos, photos, hiddenItemsOverride = null) {
  const hiddenItems = hiddenItemsOverride !== null ? hiddenItemsOverride : Array.from(getHiddenSet());
  try {
    await setDoc(PRIMARY_DOC, { videos, photos, hiddenItems, updatedAt: serverTimestamp() }, { merge: true });
    primaryVideos = videos;
    primaryPhotos = photos;
    primaryHidden = hiddenItems;
    hasPrimaryHidden = true;
    return true;
  } catch {
    await setDoc(
      FALLBACK_DOC,
      {
        studioCloudVideos: videos,
        studioCloudPhotos: photos,
        studioHiddenItems: hiddenItems,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    fallbackVideos = videos;
    fallbackPhotos = photos;
    fallbackHidden = hiddenItems;
    return true;
  }
}

async function toggleHiddenKey(key, label = "") {
  if (!isCurrentUserAdmin || !key) return;
  const set = getHiddenSet();
  const willHide = !set.has(key);
  if (willHide) set.add(key);
  else set.delete(key);

  const nextArr = Array.from(set);
  if (hasPrimaryHidden) primaryHidden = nextArr;
  else fallbackHidden = nextArr;
  applyAllVisibilityRules();

  try {
    await persistStudioMedia(getMergedVideos(), getMergedPhotos(), nextArr);
    const nameStr = label ? ("«" + label + "» ") : "العنصر ";
    toastMsg(willHide ? ("👁‍🗨 تم إخفاء " + nameStr + "عن المستخدمين ✓") : ("👁 تم إظهار " + nameStr + "للمستخدمين ✓"));
  } catch {
    toastMsg("❌ تعذر الحفظ في Firebase — تحقق من صلاحية المشرف.");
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

    ".scm-vis-master-bar { display:none; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; padding:9px 12px; border-radius:14px; background:linear-gradient(135deg, rgba(224,190,116,0.18), rgba(7,24,18,0.94)); border:1.5px solid rgba(224,190,116,0.58); margin-bottom:8px; box-shadow:0 8px 24px rgba(0,0,0,0.32); }",
    ".scm-is-admin .scm-vis-master-bar { display:flex; }",
    ".scm-vis-master-bar.editing-on { border-color:#34d399; background:linear-gradient(135deg, rgba(16,185,129,0.22), rgba(7,24,18,0.96)); }",
    ".scm-vis-toggle-btn { display:inline-flex; align-items:center; gap:7px; padding:7px 12px; border-radius:999px; border:1px solid rgba(224,190,116,0.5); background:rgba(224,190,116,0.14); color:#f7e2a8; font-family:inherit; font-size:12px; font-weight:800; cursor:pointer; }",
    ".scm-vis-toggle-btn.active { background:linear-gradient(135deg, #10b981, #059669); color:#fff; border-color:transparent; }",
    ".scm-vis-badge { font-size:11px; font-weight:800; padding:4px 9px; border-radius:999px; background:rgba(239,68,68,0.18); border:1px solid rgba(239,68,68,0.45); color:#fecaca; }",
    ".scm-vis-reset-btn { padding:5px 10px; border-radius:999px; border:1px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.06); color:#f7f3e8; font-family:inherit; font-size:11px; font-weight:700; cursor:pointer; }",

    ".scm-vid-cell { position:relative; display:flex; align-items:stretch; gap:3px; min-width:0; }",
    ".scm-vid-cell > button:first-child { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }",
    ".scm-prev-btn { width:28px; flex-shrink:0; border-radius:8px; border:1px solid rgba(56,189,248,0.45); background:rgba(56,189,248,0.16); color:#7dd3fc; display:grid; place-items:center; cursor:pointer; padding:0; transition:background 0.15s ease; }",
    ".scm-prev-btn:hover { background:rgba(56,189,248,0.32); color:#fff; }",
    ".scm-prev-btn.active { background:#0284c7; color:#fff; border-color:#38bdf8; }",

    ".scm-preview-box { display:none; flex-direction:column; gap:8px; padding:10px; border-radius:14px; background:linear-gradient(160deg, rgba(6,22,17,0.96), rgba(3,11,8,0.98)); border:1.5px solid rgba(56,189,248,0.52); box-shadow:0 12px 30px rgba(0,0,0,0.48); margin-top:4px; }",
    ".scm-preview-box.open { display:flex; animation: scmFadeIn 0.2s ease; }",
    "@keyframes scmFadeIn { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }",
    ".scm-preview-head { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }",
    ".scm-preview-title { font-size:12.5px; font-weight:800; color:#f4d88c; }",
    ".scm-preview-meta { display:inline-flex; align-items:center; gap:6px; font-size:11px; font-weight:700; color:#7dd3fc; }",
    ".scm-preview-pill { padding:2px 8px; border-radius:999px; background:rgba(56,189,248,0.16); border:1px solid rgba(56,189,248,0.36); font-variant-numeric:tabular-nums; }",
    ".scm-preview-video { width:100%; max-height:220px; border-radius:10px; background:#000; object-fit:contain; display:block; }",
    ".scm-preview-actions { display:flex; gap:6px; }",

    ".scm-del-badge { position:absolute; top:-6px; left:-6px; z-index:8; width:19px; height:19px; border-radius:50%; border:1px solid rgba(255,255,255,0.45); background:#dc2626; color:#fff; font-size:11px; font-weight:900; line-height:1; display:none; place-items:center; cursor:pointer; padding:0; }",
    ".scm-is-admin .scm-del-badge { display:grid; }",

    ".scm-eye-btn { display:none; position:absolute; top:-6px; right:-6px; z-index:9; width:22px; height:22px; border-radius:50%; border:1.5px solid rgba(52,211,153,0.75); background:rgba(6,44,32,0.95); color:#6ee7b7; place-items:center; cursor:pointer; padding:0; box-shadow:0 2px 8px rgba(0,0,0,0.5); transition:transform 0.12s ease; }",
    ".scm-eye-btn:hover { transform:scale(1.1); }",
    ".scm-eye-btn.is-hidden-state { background:#991b1b; border-color:#fca5a5; color:#fff; }",
    ".scm-vis-edit .scm-eye-btn { display:grid !important; }",

    ".scm-eye-inline { display:none; width:24px; height:24px; border-radius:50%; border:1.5px solid rgba(52,211,153,0.7); background:rgba(6,44,32,0.95); color:#6ee7b7; place-items:center; cursor:pointer; padding:0; flex-shrink:0; }",
    ".scm-eye-inline.is-hidden-state { background:#991b1b; border-color:#fca5a5; color:#fff; }",
    ".scm-vis-edit .scm-eye-inline { display:grid !important; }",

    ".scm-hidden-from-users { display:none !important; }",
    ".scm-vis-edit .scm-hidden-from-users { display:flex !important; opacity:0.42 !important; outline:1.5px dashed #ef4444 !important; outline-offset:-1px; filter:grayscale(0.65); }",
    ".scm-vis-edit button.scm-hidden-from-users { display:inline-flex !important; }",

    ".scm-sel-eyes-tray { display:none; flex-wrap:wrap; gap:4px; margin-top:5px; padding:6px; border-radius:10px; background:rgba(4,16,12,0.72); border:1px dashed rgba(224,190,116,0.42); }",
    ".scm-vis-edit .scm-sel-eyes-tray { display:flex; }",
    ".scm-opt-eye-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:999px; border:1px solid rgba(52,211,153,0.45); background:rgba(16,185,129,0.14); color:#d1fae5; font-family:inherit; font-size:10.5px; font-weight:700; cursor:pointer; }",
    ".scm-opt-eye-pill.is-hidden-state { border-color:rgba(248,113,113,0.65); background:rgba(239,68,68,0.2); color:#fecaca; text-decoration:line-through; opacity:0.85; }",

    ".scm-photos-box { display:flex; flex-direction:column; gap:6px; margin-top:6px; }",
    ".scm-photos-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; max-height:210px; overflow-y:auto; padding:5px 3px 3px; }",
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
      root: document.getElementById("ayahShareModal") || document.body,
      topAnchor: document.getElementById("studioBgTypeTabs"),
      vidBox: document.getElementById("studioVideosBgBox"),
      vidGrid: document.getElementById("studioRealVideosRow"),
      imgBox: document.getElementById("studioImagesBgBox"),
      imgInsertBefore: document.querySelector("#studioImagesBgBox .studio-upload-bar")
    };
  }
  if (document.getElementById("videoBgPanel")) {
    return {
      mode: "pro",
      root: document.body,
      topAnchor: document.getElementById("sec-media") || document.getElementById("bgModeSwitch"),
      vidBox: document.getElementById("videoBgPanel"),
      vidGrid: document.getElementById("readyVideosGrid"),
      imgBox: document.getElementById("imageBgPanel"),
      imgInsertBefore: document.getElementById("bgMediaInput")?.parentElement || null
    };
  }
  return null;
}

function ensureVideoPreviewBox(ctx) {
  let box = document.getElementById("scmVideoPreviewBox");
  if (box) return box;
  if (!ctx?.vidBox || !ctx?.vidGrid) return null;

  box = document.createElement("div");
  box.id = "scmVideoPreviewBox";
  box.className = "scm-preview-box";
  box.innerHTML = [
    '<div class="scm-preview-head">',
    '  <span class="scm-preview-title" id="scmPrevTitle">معاينة الفيديو</span>',
    '  <div class="scm-preview-meta">',
    '    <span class="scm-preview-pill" id="scmPrevDur">المدة: جاري التحميل...</span>',
    '    <span class="scm-preview-pill" id="scmPrevRes" style="display:none;"></span>',
    '  </div>',
    '</div>',
    '<video id="scmPrevVideoEl" class="scm-preview-video" controls autoplay muted loop playsinline preload="metadata"></video>',
    '<div class="scm-preview-actions">',
    '  <button type="button" class="scm-admin-btn" id="scmPrevUseBtn" style="padding:7px 10px; font-size:12px;">✓ اعتماد هذا الفيديو للريلز</button>',
    '  <button type="button" class="scm-vis-reset-btn" id="scmPrevCloseBtn" style="padding:7px 14px; font-size:12px;">✕ إغلاق</button>',
    '</div>'
  ].join("");

  ctx.vidGrid.insertAdjacentElement("afterend", box);

  document.getElementById("scmPrevCloseBtn")?.addEventListener("click", closeVideoPreview);
  document.getElementById("scmPrevUseBtn")?.addEventListener("click", () => {
    if (!currentPreviewVid) return;
    if (window.__TILAWAT_STUDIO_BRIDGE__?.applyVideo) {
      window.__TILAWAT_STUDIO_BRIDGE__.applyVideo(currentPreviewVid.url, currentPreviewVid.label);
    }
    closeVideoPreview();
  });

  return box;
}

function closeVideoPreview() {
  const box = document.getElementById("scmVideoPreviewBox");
  const vid = document.getElementById("scmPrevVideoEl");
  if (vid) {
    try { vid.pause(); } catch {}
    vid.removeAttribute("src");
    vid.load();
  }
  box?.classList.remove("open");
  currentPreviewVid = null;
  document.querySelectorAll(".scm-prev-btn.active").forEach((b) => b.classList.remove("active"));
}

function openVideoPreview(url, label, triggerBtn) {
  const ctx = getStudioContext();
  const box = ensureVideoPreviewBox(ctx);
  if (!box || !url) return;

  if (currentPreviewVid && currentPreviewVid.url === url && box.classList.contains("open")) {
    closeVideoPreview();
    return;
  }

  currentPreviewVid = { url, label };
  document.querySelectorAll(".scm-prev-btn.active").forEach((b) => b.classList.remove("active"));
  triggerBtn?.classList.add("active");

  const titleEl = document.getElementById("scmPrevTitle");
  const durEl = document.getElementById("scmPrevDur");
  const resEl = document.getElementById("scmPrevRes");
  const vidEl = document.getElementById("scmPrevVideoEl");

  if (titleEl) titleEl.textContent = "🎬 معاينة: " + (label || "فيديو");
  if (durEl) durEl.textContent = "المدة: جاري التحميل...";
  if (resEl) { resEl.style.display = "none"; resEl.textContent = ""; }

  box.classList.add("open");
  if (vidEl) {
    vidEl.onloadedmetadata = () => {
      const d = vidEl.duration;
      if (durEl) {
        durEl.textContent = isFinite(d) && d > 0
          ? ("المدة: " + fmtDurSec(d) + " (" + Math.round(d) + " ث)")
          : "المدة: غير محددة";
      }
      if (resEl && vidEl.videoWidth && vidEl.videoHeight) {
        resEl.textContent = vidEl.videoWidth + "×" + vidEl.videoHeight;
        resEl.style.display = "inline-flex";
      }
    };
    vidEl.onerror = () => {
      if (durEl) durEl.textContent = "تعذر تحميل المعاينة";
    };
    vidEl.src = url;
    vidEl.load();
    vidEl.play().catch(() => {});
  }
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function enhanceBuiltinVideoButtons(ctx) {
  if (!ctx?.vidGrid) return;
  const sel = ctx.mode === "mushaf" ? "[data-realvid]" : "[data-rvid]";
  ctx.vidGrid.querySelectorAll(sel).forEach((btn) => {
    if (btn.parentElement?.classList.contains("scm-vid-cell")) return;
    const rawIdx = Number(ctx.mode === "mushaf" ? btn.dataset.realvid : btn.dataset.rvid);
    const meta = BUILTIN_10_VIDEOS[rawIdx - 1];
    if (!meta) return;

    const cell = document.createElement("div");
    cell.className = "scm-vid-cell";
    cell.setAttribute("data-scm-vis-key", "video:" + meta.id);
    cell.setAttribute("data-scm-vis-label", meta.label);

    btn.parentNode.insertBefore(cell, btn);
    cell.appendChild(btn);

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "scm-prev-btn";
    prevBtn.title = "معاينة الفيديو ومدته";
    prevBtn.innerHTML = SVG_PREVIEW_PLAY;
    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openVideoPreview(meta.url, meta.label, prevBtn);
    });
    cell.appendChild(prevBtn);

    attachEyeButtonToElement(cell, "video:" + meta.id, meta.label);
  });
}

function attachEyeButtonToElement(el, visKey, label, inlineMode = false) {
  if (!el || el.querySelector(":scope > [data-scm-eye-for]")) return;
  el.setAttribute("data-scm-vis-key", visKey);
  if (label) el.setAttribute("data-scm-vis-label", label);

  if (!inlineMode) {
    const pos = getComputedStyle(el).position;
    if (pos === "static") el.style.position = "relative";
  }

  const eye = document.createElement("button");
  eye.type = "button";
  eye.className = inlineMode ? "scm-eye-inline" : "scm-eye-btn";
  eye.setAttribute("data-scm-eye-for", visKey);
  eye.title = "إخفاء / إظهار هذا العنصر عن المستخدمين";
  eye.innerHTML = SVG_EYE_OPEN;
  eye.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleHiddenKey(visKey, label);
  });

  if (inlineMode) el.prepend(eye);
  else el.appendChild(eye);
}

function wireStaticStudioControlsForAdminEye(ctx) {
  if (!ctx?.root) return;

  ctx.root.querySelectorAll("#studioBgRow [data-sbg], #bgGrid [data-bg]").forEach((btn) => {
    const keyVal = btn.dataset.sbg || btn.dataset.bg;
    if (!keyVal) return;
    attachEyeButtonToElement(btn, "theme:" + keyVal, btn.textContent.trim());
  });

  ctx.root.querySelectorAll("#studioRatioRow [data-sratio], [data-ratio]").forEach((btn) => {
    const val = btn.dataset.sratio || btn.dataset.ratio;
    if (!val) return;
    attachEyeButtonToElement(btn, "ratio:" + val, btn.textContent.trim());
  });

  ctx.root.querySelectorAll("label.studio-toggle-row, label.toggle-row").forEach((lbl) => {
    const chk = lbl.querySelector('input[type="checkbox"]');
    if (!chk || !chk.id) return;
    const textLabel = lbl.querySelector("span")?.textContent?.trim() || chk.id;
    attachEyeButtonToElement(lbl, "toggle:" + chk.id, textLabel, true);
  });

  Object.entries(SELECT_CANONICAL_PREFIX).forEach(([selId, prefix]) => {
    const sel = document.getElementById(selId);
    if (!sel) return;

    if (!selectOriginalOptions.has(sel)) {
      const snapshot = Array.from(sel.options).map((o) => ({
        value: o.value,
        text: o.textContent.trim(),
        selected: o.selected
      }));
      selectOriginalOptions.set(sel, snapshot);
    }

    const container = sel.closest(".field") || sel.parentElement;
    if (container && !container.querySelector(':scope > [data-scm-eye-for="select:' + prefix + '"]')) {
      const lblNode = container.querySelector("label, div");
      const lblTxt = lblNode ? lblNode.textContent.trim().replace(/:$/, "") : prefix;
      attachEyeButtonToElement(container, "select:" + prefix, lblTxt, false);
    }

    const trayId = "scmTray_" + selId;
    if (!document.getElementById(trayId)) {
      const tray = document.createElement("div");
      tray.id = trayId;
      tray.className = "scm-sel-eyes-tray";
      tray.setAttribute("data-scm-sel-tray", selId);
      sel.insertAdjacentElement("afterend", tray);
    }
  });
}

function applyAllVisibilityRules() {
  const ctx = getStudioContext();
  if (!ctx) return;

  const hiddenSet = getHiddenSet();
  const editEyesOn = isCurrentUserAdmin && adminVisEditMode;

  document.body.classList.toggle("scm-is-admin", isCurrentUserAdmin);
  document.body.classList.toggle("scm-vis-edit", editEyesOn);

  const masterBar = document.getElementById("scmVisMasterBar");
  const toggleBtn = document.getElementById("scmVisToggleBtn");
  const badgeEl = document.getElementById("scmVisCountBadge");
  const resetBtn = document.getElementById("scmVisResetBtn");

  if (masterBar) masterBar.classList.toggle("editing-on", editEyesOn);
  if (toggleBtn) {
    toggleBtn.classList.toggle("active", editEyesOn);
    toggleBtn.innerHTML = (editEyesOn ? SVG_EYE_OPEN : SVG_EYE_OFF) +
      "<span>" + (editEyesOn ? "إيقاف وضع العين (معاينة كمستخدم)" : "تحكم المشرف (إظهار/إخفاء العناصر)") + "</span>";
  }
  if (badgeEl) {
    badgeEl.style.display = hiddenSet.size > 0 ? "inline-flex" : "none";
    badgeEl.textContent = "مخفي عن الناس: " + hiddenSet.size;
  }
  if (resetBtn) {
    resetBtn.style.display = hiddenSet.size > 0 ? "inline-flex" : "none";
  }

  ctx.root.querySelectorAll("[data-scm-vis-key]").forEach((el) => {
    const key = el.getAttribute("data-scm-vis-key");
    const isHidden = hiddenSet.has(key);
    el.classList.toggle("scm-hidden-from-users", isHidden);

    const eyeBtn = el.querySelector(':scope > [data-scm-eye-for="' + key + '"]');
    if (eyeBtn) {
      eyeBtn.classList.toggle("is-hidden-state", isHidden);
      eyeBtn.innerHTML = isHidden ? SVG_EYE_OFF : SVG_EYE_OPEN;
      eyeBtn.title = isHidden ? "مخفي عن الناس — اضغط لإظهاره" : "ظاهر للناس — اضغط لإخفائه";
    }
  });

  Object.entries(SELECT_CANONICAL_PREFIX).forEach(([selId, prefix]) => {
    const sel = document.getElementById(selId);
    if (!sel || !selectOriginalOptions.has(sel)) return;
    const origOpts = selectOriginalOptions.get(sel);
    const prevVal = sel.value;

    const visibleOpts = editEyesOn
      ? origOpts
      : origOpts.filter((o) => !hiddenSet.has(prefix + ":" + o.value));

    const safeOpts = visibleOpts.length ? visibleOpts : [origOpts[0]];
    sel.innerHTML = "";
    safeOpts.forEach((o) => {
      const opt = document.createElement("option");
      opt.value = o.value;
      const isH = hiddenSet.has(prefix + ":" + o.value);
      opt.textContent = (editEyesOn && isH) ? ("🚫 [مخفي] " + o.text) : o.text;
      sel.appendChild(opt);
    });

    if (safeOpts.some((o) => o.value === prevVal)) {
      sel.value = prevVal;
    } else if (safeOpts.length) {
      sel.value = safeOpts[0].value;
      sel.dispatchEvent(new Event("change"));
    }

    const tray = document.getElementById("scmTray_" + selId);
    if (tray) {
      tray.innerHTML = "";
      origOpts.forEach((o) => {
        const key = prefix + ":" + o.value;
        const isH = hiddenSet.has(key);
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "scm-opt-eye-pill" + (isH ? " is-hidden-state" : "");
        pill.innerHTML = (isH ? SVG_EYE_OFF : SVG_EYE_OPEN) + "<span>" + o.text + "</span>";
        pill.title = isH ? "مخفي عن الناس — اضغط لإظهاره" : "ظاهر للناس — اضغط لإخفائه";
        pill.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleHiddenKey(key, o.text);
        });
        tray.appendChild(pill);
      });
    }
  });
}

function mountAdminMasterVisibilityBar(ctx) {
  if (!ctx || document.getElementById("scmVisMasterBar")) return;
  const bar = document.createElement("div");
  bar.id = "scmVisMasterBar";
  bar.className = "scm-vis-master-bar";
  bar.innerHTML = [
    '<button type="button" class="scm-vis-toggle-btn" id="scmVisToggleBtn">' + SVG_EYE_OFF + '<span>تحكم المشرف (إظهار/إخفاء العناصر)</span></button>',
    '<div style="display:flex; align-items:center; gap:6px;">',
    '  <span class="scm-vis-badge" id="scmVisCountBadge" style="display:none;">مخفي: 0</span>',
    '  <button type="button" class="scm-vis-reset-btn" id="scmVisResetBtn" style="display:none;">↺ إظهار الكل</button>',
    '</div>'
  ].join("");

  if (ctx.topAnchor && ctx.topAnchor.parentNode) {
    ctx.topAnchor.parentNode.insertBefore(bar, ctx.topAnchor);
  } else if (ctx.vidBox && ctx.vidBox.parentNode) {
    ctx.vidBox.parentNode.insertBefore(bar, ctx.vidBox);
  }

  document.getElementById("scmVisToggleBtn")?.addEventListener("click", () => {
    adminVisEditMode = !adminVisEditMode;
    applyAllVisibilityRules();
    toastMsg(adminVisEditMode
      ? "👁 وضع تحكم المشرف مفعّل — اضغط على أي عين لإخفاء أو إظهار أي ثيم أو فيديو أو مؤثر للناس"
      : "تم إغلاق وضع التعديل — ترى الآن ما يراه المستخدمون");
  });

  document.getElementById("scmVisResetBtn")?.addEventListener("click", async () => {
    if (!isCurrentUserAdmin) return;
    try {
      await persistStudioMedia(getMergedVideos(), getMergedPhotos(), []);
      applyAllVisibilityRules();
      toastMsg("✓ تمت استعادة إظهار جميع العناصر والخصائص لكل المستخدمين");
    } catch {
      toastMsg("❌ تعذر الحفظ في Firebase.");
    }
  });
}

function syncBaseVideoArray(cloudVideos) {
  const bridge = window.__TILAWAT_STUDIO_BRIDGE__;
  if (bridge && typeof bridge.syncCloudVideos === "function") {
    const hiddenSet = getHiddenSet();
    const visibleCloud = cloudVideos.filter((v) => !hiddenSet.has("video:" + v.url));
    bridge.syncCloudVideos(visibleCloud);
  }
}

function renderCloudMediaUI() {
  const ctx = getStudioContext();
  if (!ctx) return;

  const videos = getMergedVideos();
  const photos = getMergedPhotos();
  const hiddenSet = getHiddenSet();

  document.querySelectorAll(".scm-admin-bar").forEach((bar) => {
    bar.classList.toggle("is-admin", isCurrentUserAdmin);
  });

  enhanceBuiltinVideoButtons(ctx);
  ensureVideoPreviewBox(ctx);
  syncBaseVideoArray(videos);

  if (ctx.vidGrid) {
    ctx.vidGrid.querySelectorAll("[data-scm-vid-node]").forEach((el) => el.remove());

    const baseCount = 10;
    videos.forEach((v, idx) => {
      const label = v.label || ("فيديو " + (baseCount + idx + 1));
      const visKey = "video:" + v.url;

      const wrap = document.createElement("div");
      wrap.className = "scm-vid-cell";
      wrap.setAttribute("data-scm-vid-node", "1");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = (ctx.mode === "mushaf" ? "studio-bg-btn" : "bg-chip") + (activeCloudVideoUrl === v.url ? " active" : "");
      btn.style.cssText = "background:rgba(224,190,116,0.16); border-color:rgba(224,190,116,0.42); color:#f7e2a8;";
      btn.textContent = "☁️ " + (baseCount + idx + 1) + ". " + label;
      btn.addEventListener("click", () => {
        activeCloudVideoUrl = v.url;
        ctx.vidGrid.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
        if (window.__TILAWAT_STUDIO_BRIDGE__?.applyVideo) {
          window.__TILAWAT_STUDIO_BRIDGE__.applyVideo(v.url, label);
        }
      });

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "scm-prev-btn" + (currentPreviewVid?.url === v.url ? " active" : "");
      prevBtn.title = "معاينة الفيديو ومدته";
      prevBtn.innerHTML = SVG_PREVIEW_PLAY;
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openVideoPreview(v.url, label, prevBtn);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "scm-del-badge";
      delBtn.title = "حذف الفيديو نهائياً";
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

      wrap.append(btn, prevBtn, delBtn);
      attachEyeButtonToElement(wrap, visKey, label);
      ctx.vidGrid.appendChild(wrap);
    });

    const visibleBuiltins = BUILTIN_10_VIDEOS.filter((b) => !hiddenSet.has("video:" + b.id)).length;
    const visibleCloudCount = videos.filter((v) => !hiddenSet.has("video:" + v.url)).length;
    const totalVisible = visibleBuiltins + visibleCloudCount;
    const mushTab = document.querySelector('#studioBgTypeTabs [data-bgtype="video"]');
    if (mushTab) mushTab.textContent = "🎬 خلفيات فيديو (" + totalVisible + " جاهز + المعرض)";
    const mushLbl = ctx.vidBox?.querySelector(".studio-label span:first-child");
    if (mushLbl && ctx.mode === "mushaf") mushLbl.textContent = "🎬 " + totalVisible + " فيديو جاهز للجميع (MP4) + المعرض";
  }

  const photosWrap = document.getElementById("scmPhotosWrap");
  const photosGrid = document.getElementById("scmPhotosGrid");
  const photosCount = document.getElementById("scmPhotosCount");
  if (photosWrap && photosGrid) {
    const visiblePhotosCount = photos.filter((p) => !hiddenSet.has("photo:" + p.url)).length;
    photosWrap.style.display = (visiblePhotosCount > 0 || isCurrentUserAdmin) ? "flex" : "none";
    if (photosCount) photosCount.textContent = String(isCurrentUserAdmin && adminVisEditMode ? photos.length : visiblePhotosCount);

    if (!photos.length) {
      photosGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:12px; font-size:11.5px; color:rgba(247,243,232,0.6);">لم يتم رفع صور بعد — اضغط زر المشرف بالأسفل لرفع الصور للجميع.</div>';
    } else {
      photosGrid.innerHTML = "";
      photos.forEach((p, idx) => {
        const label = p.label || ("صورة " + (idx + 1));
        const visKey = "photo:" + p.url;

        const cardWrap = document.createElement("div");
        cardWrap.style.cssText = "position:relative;";

        const card = document.createElement("button");
        card.type = "button";
        card.className = "scm-photo-card" + (activeCloudPhotoUrl === p.url ? " active" : "");
        card.style.width = "100%";
        const thumb = p.url.replace("/image/upload/w_1080,q_auto:good,f_auto/", "/image/upload/w_220,h_280,c_fill,q_auto:eco,f_auto/");
        const img = document.createElement("img");
        img.src = thumb;
        img.alt = label;
        img.loading = "lazy";

        const lbl = document.createElement("span");
        lbl.className = "scm-photo-lbl";
        lbl.textContent = label;

        card.append(img, lbl);
        card.addEventListener("click", () => {
          activeCloudPhotoUrl = p.url;
          photosGrid.querySelectorAll(".scm-photo-card").forEach((c) => c.classList.toggle("active", c === card));
          if (window.__TILAWAT_STUDIO_BRIDGE__?.applyPhoto) {
            window.__TILAWAT_STUDIO_BRIDGE__.applyPhoto(p.url, label);
          }
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "scm-del-badge";
        delBtn.title = "حذف الصورة نهائياً";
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
        attachEyeButtonToElement(cardWrap, visKey, label);
        photosGrid.appendChild(cardWrap);
      });
    }
  }

  applyAllVisibilityRules();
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

  mountAdminMasterVisibilityBar(ctx);
  wireStaticStudioControlsForAdminEye(ctx);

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
    if (!isCurrentUserAdmin) adminVisEditMode = false;
    renderCloudMediaUI();
  });

  onSnapshot(
    PRIMARY_DOC,
    (snap) => {
      if (snap.exists()) {
        const d = snap.data() || {};
        primaryVideos = Array.isArray(d.videos) ? d.videos : [];
        primaryPhotos = Array.isArray(d.photos) ? d.photos : [];
        if (Array.isArray(d.hiddenItems)) {
          primaryHidden = d.hiddenItems;
          hasPrimaryHidden = true;
        }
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
        if (Array.isArray(d.studioHiddenItems)) {
          fallbackHidden = d.studioHiddenItems;
        }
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

fs.writeFileSync("js/reels/studio-cloud-media.js", CLOUD_MEDIA_V65, "utf8");
console.log("✅ تم تحديث: js/reels/studio-cloud-media.js (معاينة الفيديوهات + عين تحكم المشرف الشامل)");

// رفع إصدار الكاش إلى v65
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v65"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v65";
  vj.notes = "إضافة معاينة فورية للفيديوهات بالمدة والأبعاد + عين تحكم المشرف الشامل لإخفاء وإظهار أي عنصر أو مؤثر أو قالب للناس";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تمت ترقية الاستوديو v65 بنجاح 100%!");