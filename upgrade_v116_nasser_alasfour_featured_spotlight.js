const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const FEATURED_RECITER_ENGINE_JS = "\n// ================= v116: نظام إبراز القارئ للجميع من المشرف (مزامنة لحظية عبر Firestore) =================\nconst FEATURED_RECITER_CACHE_KEY = \"tilawat_featured_reciter_v1\";\nlet adminFeaturedReciterId = \"\";\nlet adminFeaturedReciterNote = \"\";\ntry {\n  const _fc = JSON.parse(localStorage.getItem(FEATURED_RECITER_CACHE_KEY) || \"null\");\n  if (_fc && typeof _fc === \"object\") {\n    adminFeaturedReciterId = String(_fc.reciterId || \"\").trim();\n    adminFeaturedReciterNote = String(_fc.note || \"\").trim();\n  }\n} catch {}\n\nfunction injectFeaturedReciterStyles() {\n  if (document.getElementById(\"tilawatFeaturedReciterCss\")) return;\n  const st = document.createElement(\"style\");\n  st.id = \"tilawatFeaturedReciterCss\";\n  st.textContent = [\n    \"/* === بطاقة القارئ المبرز من إدارة تلاوات في الصفحة الرئيسية === */\",\n    \".feat-rec-spotlight {\",\n    \"  position: relative; overflow: hidden; margin: 14px 0 18px; padding: 18px 20px; border-radius: 22px;\",\n    \"  background: radial-gradient(circle at top left, rgba(224,190,116,0.24), transparent 56%),\",\n    \"    linear-gradient(148deg, color-mix(in srgb, var(--surface) 82%, #0b2d21), var(--surface));\",\n    \"  border: 1.5px solid color-mix(in srgb, var(--gold, #e0be74) 68%, var(--border));\",\n    \"  box-shadow: 0 16px 40px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.08);\",\n    \"  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;\",\n    \"}\",\n    \".feat-rec-spotlight.hidden { display: none !important; }\",\n    \".feat-rec-main { display: flex; align-items: center; gap: 15px; flex: 1; min-width: 240px; }\",\n    \".feat-rec-main .avatar-circle { box-shadow: 0 0 0 3px var(--gold, #e0be74), 0 8px 24px rgba(224,190,116,0.34); }\",\n    \".feat-rec-eyebrow {\",\n    \"  display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px; border-radius: 999px;\",\n    \"  background: linear-gradient(135deg, #f3d78e, #c19442); color: #071b14;\",\n    \"  font-size: 0.72rem; font-weight: 900; margin-bottom: 6px; box-shadow: 0 4px 12px rgba(224,190,116,0.28);\",\n    \"}\",\n    \".feat-rec-name { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.28rem, 3vw, 1.65rem); color: var(--gold, #e0be74); line-height: 1.3; }\",\n    \".feat-rec-meta { font-size: 0.8rem; color: var(--muted); margin-top: 3px; }\",\n    \".feat-rec-note { margin: 7px 0 0; font-size: 0.84rem; color: var(--text); line-height: 1.65; max-width: 560px; }\",\n    \".feat-rec-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }\",\n    \".feat-rec-play-btn {\",\n    \"  min-height: 40px; padding: 8px 16px; border-radius: 13px; border: none; cursor: pointer;\",\n    \"  background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14;\",\n    \"  font-family: inherit; font-size: 0.84rem; font-weight: 900; display: inline-flex; align-items: center; gap: 6px;\",\n    \"  box-shadow: 0 8px 20px rgba(224,190,116,0.3);\",\n    \"}\",\n    \".feat-rec-play-btn:active { transform: scale(0.96); }\",\n    \"/* === تمييز كارت القارئ المبرز في كل الصفحات === */\",\n    \".is-admin-featured {\",\n    \"  border-color: var(--gold, #e0be74) !important;\",\n    \"  box-shadow: 0 0 0 1.5px rgba(224,190,116,0.45), 0 10px 26px rgba(224,190,116,0.16) !important;\",\n    \"  background: linear-gradient(155deg, color-mix(in srgb, var(--surface) 84%, rgba(224,190,116,0.18)), var(--surface)) !important;\",\n    \"}\",\n    \".feat-pill-badge {\",\n    \"  display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 999px;\",\n    \"  background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14;\",\n    \"  font-size: 0.67rem; font-weight: 900; white-space: nowrap;\",\n    \"}\",\n    \".home-feat-badge {\",\n    \"  position: absolute; top: 7px; right: 7px; z-index: 3; padding: 2px 7px; border-radius: 999px;\",\n    \"  background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14;\",\n    \"  font-size: 0.65rem; font-weight: 900; box-shadow: 0 4px 10px rgba(0,0,0,0.3);\",\n    \"}\",\n    \".adm-feat-fab {\",\n    \"  position: absolute; top: 7px; left: 39px; z-index: 4; width: 28px; height: 28px; border-radius: 50%;\",\n    \"  border: 1px solid rgba(224,190,116,0.55); background: rgba(7,25,19,0.88); color: #e0be74;\",\n    \"  font-size: 13px; display: grid; place-items: center; cursor: pointer; backdrop-filter: blur(6px);\",\n    \"}\",\n    \".adm-feat-fab.is-on { background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14; border-color: transparent; }\",\n    \".adm-feat-inline-btn {\",\n    \"  display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 10px; cursor: pointer;\",\n    \"  font-family: inherit; font-size: 0.74rem; font-weight: 800;\",\n    \"  border: 1px solid rgba(224,190,116,0.5); background: rgba(224,190,116,0.12); color: var(--gold, #e0be74);\",\n    \"}\",\n    \".adm-feat-inline-btn.is-on { background: linear-gradient(135deg, #f3d78e, #c19442); color: #061b14; border-color: transparent; }\"\n  ].join(\"\\n\");\n  document.head.appendChild(st);\n}\n\nasync function toggleAdminFeaturedReciter(reciterId, editNoteOnly = false) {\n  if (!isReciterPhotoAdmin()) return;\n  const rec = RECITERS.find((r) => r.id === reciterId);\n  if (!rec) return;\n\n  try {\n    if (editNoteOnly) {\n      const nextNote = prompt(\"اكتب رسالة قصيرة تظهر للجميع تحت اسم القارئ المبرز (أو اتركها فارغة لاستخدام النبذة):\", adminFeaturedReciterNote || \"\");\n      if (nextNote === null) return;\n      await saveFeaturedReciter(reciterId, nextNote.trim());\n      adminFeaturedReciterId = reciterId;\n      adminFeaturedReciterNote = nextNote.trim();\n      try { localStorage.setItem(FEATURED_RECITER_CACHE_KEY, JSON.stringify({ reciterId: adminFeaturedReciterId, note: adminFeaturedReciterNote })); } catch {}\n      showToast(\"تم تحديث عبارة إبراز القارئ للجميع ✓\");\n    } else if (adminFeaturedReciterId === reciterId) {\n      await saveFeaturedReciter(\"\", \"\");\n      adminFeaturedReciterId = \"\";\n      adminFeaturedReciterNote = \"\";\n      try { localStorage.setItem(FEATURED_RECITER_CACHE_KEY, JSON.stringify({ reciterId: \"\", note: \"\" })); } catch {}\n      showToast(`تم إلغاء إبراز ${rec.short} من الواجهة للجميع.`);\n    } else {\n      await saveFeaturedReciter(reciterId, \"\");\n      adminFeaturedReciterId = reciterId;\n      adminFeaturedReciterNote = \"\";\n      try { localStorage.setItem(FEATURED_RECITER_CACHE_KEY, JSON.stringify({ reciterId: reciterId, note: \"\" })); } catch {}\n      showToast(`⭐ تم إبراز ${rec.name} للجميع في الرئيسية ودليل القراء ✓`);\n    }\n    if (typeof triggerHaptic === \"function\") triggerHaptic(20);\n    renderFeaturedReciterSpotlight();\n    renderReciters();\n    renderHomePage();\n    renderRecitersDirectory();\n    if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);\n  } catch (err) {\n    showToast(\"تعذر حفظ إبراز القارئ — تأكد من تسجيل الدخول بحساب المشرف.\");\n  }\n}\nwindow.toggleAdminFeaturedReciter = toggleAdminFeaturedReciter;\n\nfunction playFeaturedReciterNow(reciterId) {\n  const rec = RECITERS.find((r) => r.id === reciterId);\n  if (!rec) return;\n  selectedReciterId = rec.id;\n  localStorage.setItem(\"selected_reciter\", rec.id);\n  const firstSurah = SURAHS.find((s) => isSurahAvailableForReciter(rec, s.id)) || SURAHS[0];\n  const availSurahs = SURAHS.filter((s) => isSurahAvailableForReciter(rec, s.id));\n  const queueList = (availSurahs.length ? availSurahs : SURAHS).map((s) => ({\n    trackKey: `surah-${rec.id}-${s.id}`,\n    reciterId: rec.id,\n    reciterName: rec.name,\n    surahId: s.id,\n    title: `سورة ${s.name}`,\n    subtitle: `${rec.style} • ${rec.name}`,\n    audioUrl: getSurahAudioUrl(s.id, rec),\n    filename: `${rec.short}_سورة_${s.name}.mp3`\n  }));\n  const idx = Math.max(0, queueList.findIndex((t) => t.surahId === firstSurah.id));\n  playQueue(queueList, idx);\n  renderReciters();\n}\n\nfunction renderFeaturedReciterSpotlight() {\n  injectFeaturedReciterStyles();\n  const quickHub = document.getElementById(\"homeQuickHub\");\n  if (!quickHub) return;\n  let box = document.getElementById(\"homeFeaturedReciterSpotlight\");\n  if (!box) {\n    box = document.createElement(\"section\");\n    box.id = \"homeFeaturedReciterSpotlight\";\n    box.className = \"feat-rec-spotlight hidden\";\n    quickHub.insertAdjacentElement(\"afterend\", box);\n  }\n  const rec = adminFeaturedReciterId ? RECITERS.find((r) => r.id === adminFeaturedReciterId) : null;\n  if (!rec) {\n    box.classList.add(\"hidden\");\n    box.innerHTML = \"\";\n    return;\n  }\n  const admOn = isReciterPhotoAdmin();\n  const noteTxt = adminFeaturedReciterNote || rec.bio || \"\";\n  const sCnt = getReciterSurahCount(rec);\n\n  box.classList.remove(\"hidden\");\n  box.innerHTML = `\n    <div class=\"feat-rec-main\">\n      ${buildAvatarHtml(rec, \"avatar-lg\")}\n      <div style=\"min-width:0;flex:1;\">\n        <span class=\"feat-rec-eyebrow\">⭐ قارئ مبرز • اختيار إدارة تلاوات</span>\n        <h3 class=\"feat-rec-name\">${escapeSafe(rec.name)}</h3>\n        <div class=\"feat-rec-meta\">${escapeSafe(rec.country)} • ${escapeSafe(rec.style)} • ${sCnt >= 114 ? \"114 سورة كاملة\" : (sCnt + \" سورة\")}</div>\n        ${noteTxt ? `<p class=\"feat-rec-note\">${escapeSafe(noteTxt)}</p>` : \"\"}\n      </div>\n    </div>\n    <div class=\"feat-rec-actions\">\n      <button type=\"button\" class=\"feat-rec-play-btn\" id=\"featSpotPlayBtn\">▶ استمع الآن</button>\n      <button type=\"button\" class=\"btn-outline\" id=\"featSpotProfileBtn\">عرض التلاوات ←</button>\n      ${admOn ? `<button type=\"button\" class=\"adm-feat-inline-btn\" id=\"featSpotEditNoteBtn\" title=\"تعديل رسالة الإبراز\">✏️ عبارة</button>` : \"\"}\n      ${admOn ? `<button type=\"button\" class=\"adm-feat-inline-btn\" id=\"featSpotClearBtn\" title=\"إلغاء إبراز هذا القارئ\">✕ إلغاء الإبراز</button>` : \"\"}\n    </div>`;\n\n  document.getElementById(\"featSpotPlayBtn\").onclick = () => playFeaturedReciterNow(rec.id);\n  document.getElementById(\"featSpotProfileBtn\").onclick = () => {\n    switchTab(\"reciters\");\n    openReciterProfile(rec.id);\n  };\n  document.getElementById(\"featSpotEditNoteBtn\")?.addEventListener(\"click\", () => toggleAdminFeaturedReciter(rec.id, true));\n  document.getElementById(\"featSpotClearBtn\")?.addEventListener(\"click\", () => toggleAdminFeaturedReciter(rec.id, false));\n}\n\n// مزامنة القارئ المبرز من المشرف لحظياً لجميع المستخدمين\nsetTimeout(() => {\n  try {\n    if (typeof subscribeFeaturedReciter === \"function\") {\n      subscribeFeaturedReciter((data) => {\n        adminFeaturedReciterId = String(data?.reciterId || \"\").trim();\n        adminFeaturedReciterNote = String(data?.note || \"\").trim();\n        try {\n          localStorage.setItem(\n            FEATURED_RECITER_CACHE_KEY,\n            JSON.stringify({ reciterId: adminFeaturedReciterId, note: adminFeaturedReciterNote })\n          );\n        } catch {}\n        renderFeaturedReciterSpotlight();\n        renderReciters();\n        renderHomePage();\n        renderRecitersDirectory();\n        if (activeProfileReciterId) openReciterProfile(activeProfileReciterId, false);\n      });\n    }\n  } catch {}\n}, 120);\n";

// 1. إضافة دوال مزامنة القارئ المبرز من المشرف في js/core/firebase.js
patchFile("js/core/firebase.js", (code) => {
  if (!code.includes("subscribeFeaturedReciter")) {
    code += `\n// --- القارئ المبرز للجميع من المشرف (مزامنة لحظية v116) ---\n` +
      `export function subscribeFeaturedReciter(callback) {\n` +
      `  return onSnapshot(\n` +
      `    doc(db, "settings", "featured_reciter"),\n` +
      `    (snap) => callback(snap.exists() ? snap.data() : { reciterId: "", note: "" }),\n` +
      `    () => callback({ reciterId: "", note: "" })\n` +
      `  );\n` +
      `}\n\n` +
      `export async function saveFeaturedReciter(reciterId, note = "") {\n` +
      `  await setDoc(\n` +
      `    doc(db, "settings", "featured_reciter"),\n` +
      `    { reciterId: String(reciterId || "").trim(), note: String(note || "").trim(), updatedAt: serverTimestamp() },\n` +
      `    { merge: true }\n` +
      `  );\n` +
      `}\n`;
  }
  return code;
});

// 2. إضافة الشيخ ناصر العصفور (114 سورة + الإذاعة المباشرة) + زر إبراز القارئ للجميع للمشرف في js/core/script.js
patchFile("js/core/script.js", (code) => {
  if (!code.includes("subscribeFeaturedReciter")) {
    code = code.replace(
      /\n\} from "\.\/firebase\.js";/,
      ",\n  subscribeFeaturedReciter,\n  saveFeaturedReciter\n} from \"./firebase.js\";"
    );
  }

  if (!code.includes('"id":"alasfour"')) {
    const alasfourEntry = "  {\"id\":\"alasfour\",\"name\":\"الشيخ ناصر العصفور\",\"short\":\"ناصر العصفور\",\"style\":\"المصحف المرتل\",\"school\":\"حجازية\",\"country\":\"المملكة العربية السعودية\",\"avatar\":\"\",\"initials\":\"نع\",\"bio\":\"إمام جامع الجوهرة البابطين بشمال الرياض؛ صوت نديّ خاشع ومتميز في التلاوة المرتلة برواية حفص عن عاصم (114 سورة كاملة).\",\"server\":\"https://server6.mp3quran.net/alosfor/\",\"apiMatch\":[\"ناصر العصفور\",\"ناصر بن سعد العصفور\",\"العصفور\"]},";
    code = code.replace(
      '  {"id":"haitham","name":"القارئ هيثم الدخين"',
      alasfourEntry + '\n  {"id":"haitham","name":"القارئ هيثم الدخين"'
    );
  }
  if (!code.includes('"alasfour"')) {
    code = code.replace(
      '"diban", "barrak", "imadi", "alaqmi", "hasan_saleh", "suwaisi", "lahoni"',
      '"diban", "barrak", "imadi", "alaqmi", "hasan_saleh", "suwaisi", "lahoni", "alasfour"'
    );
  }

  if (!code.includes("adminFeaturedReciterId")) {
    code = code.replace("function getOrderedReciters() {\n  if (!pinnedReciterId) return RECITERS;\n  const pinned = RECITERS.find((r) => r.id === pinnedReciterId);\n  if (!pinned) return RECITERS;\n  return [pinned, ...RECITERS.filter((r) => r.id !== pinnedReciterId)];\n}", "function getOrderedReciters() {\n  const lead = [];\n  const used = new Set();\n  if (pinnedReciterId) {\n    const p = RECITERS.find((r) => r.id === pinnedReciterId);\n    if (p) { lead.push(p); used.add(p.id); }\n  }\n  if (typeof adminFeaturedReciterId === \"string\" && adminFeaturedReciterId && !used.has(adminFeaturedReciterId)) {\n    const f = RECITERS.find((r) => r.id === adminFeaturedReciterId);\n    if (f) { lead.push(f); used.add(f.id); }\n  }\n  if (!lead.length) return RECITERS;\n  return [...lead, ...RECITERS.filter((r) => !used.has(r.id))];\n}");
    code = code.replace(
      'const isPinned = r.id === pinnedReciterId;\n      return `\n      <div class="reciter-chip ${r.id === selectedReciterId ? "active" : ""} ${isPinned ? "is-pinned" : ""}" data-reciter="${r.id}" role="button" tabindex="0">',
      'const isPinned = r.id === pinnedReciterId;\n      const isAdmFeat = r.id === adminFeaturedReciterId;\n      return `\n      <div class="reciter-chip ${r.id === selectedReciterId ? "active" : ""} ${isPinned ? "is-pinned" : ""} ${isAdmFeat ? "is-admin-featured" : ""}" data-reciter="${r.id}" role="button" tabindex="0">'
    );
    code = code.replace(
      '<div class="reciter-name">${r.short}</div>',
      '<div class="reciter-name">${isAdmFeat ? "⭐ " : ""}${r.short}</div>'
    );
    code = code.replace(
      '      const isPinned = r.id === pinnedReciterId;\n      const listens = reciterListens[r.id] || 0;\n      const khCount = getReciterKhashia(r).length;\n      return `\n      <article class="reciter-dir-card">',
      '      const isPinned = r.id === pinnedReciterId;\n      const isAdmFeat = r.id === adminFeaturedReciterId;\n      const listens = reciterListens[r.id] || 0;\n      const khCount = getReciterKhashia(r).length;\n      return `\n      <article class="reciter-dir-card ${isAdmFeat ? "is-admin-featured" : ""}">'
    );
    code = code.replace(
      '<div class="surah-name">${r.name}</div>',
      '<div class="surah-name" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span>${r.name}</span>${isAdmFeat ? `<span class="feat-pill-badge">⭐ مبرز للجميع</span>` : ""}</div>'
    );
    code = code.replace(
      '${admOn ? `<button type="button" class="adm-avatar-inline-btn" data-admin-upload-avatar="${r.id}" title="رفع صورة القارئ">${CAMERA_BTN_SVG}<span>صورة</span></button>` : ""}',
      '${admOn ? `<button type="button" class="adm-feat-inline-btn ${isAdmFeat ? "is-on" : ""}" data-admin-feature-reciter="${r.id}" title="${isAdmFeat ? "إلغاء إبراز القارئ للجميع" : "إبراز هذا القارئ للجميع في الرئيسية ودليل القراء"}">${isAdmFeat ? "⭐ مبرز ✓" : "⭐ إبراز"}</button>` : ""}\n          ${admOn ? `<button type="button" class="adm-avatar-inline-btn" data-admin-upload-avatar="${r.id}" title="رفع صورة القارئ">${CAMERA_BTN_SVG}<span>صورة</span></button>` : ""}'
    );
    code = code.replace(
      '  grid.querySelectorAll("[data-admin-upload-avatar]").forEach((btn) => {',
      '  grid.querySelectorAll("[data-admin-feature-reciter]").forEach((btn) => {\n    btn.addEventListener("click", (e) => {\n      e.stopPropagation();\n      toggleAdminFeaturedReciter(btn.dataset.adminFeatureReciter, false);\n    });\n  });\n\n  grid.querySelectorAll("[data-admin-upload-avatar]").forEach((btn) => {'
    );
    code = code.replace(
      '        <h2>${reciter.name}</h2>',
      '        <h2>${reciter.name}</h2>\n        ${reciter.id === adminFeaturedReciterId ? `<span class="feat-pill-badge">⭐ القارئ المبرز للجميع</span>` : ""}'
    );
    code = code.replace(
      '        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-avatar-inline-btn" id="profileAdminAudioMgrBtn">🎙️ إدارة تلاوات القارئ</button>` : ""}',
      '        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-feat-inline-btn ${reciter.id === adminFeaturedReciterId ? "is-on" : ""}" id="profileAdminFeatureBtn">${reciter.id === adminFeaturedReciterId ? "⭐ مبرز للجميع ✓ (إلغاء)" : "⭐ إبراز القارئ للجميع"}</button>` : ""}\n        ${isReciterPhotoAdmin() ? `<button type="button" class="adm-avatar-inline-btn" id="profileAdminAudioMgrBtn">🎙️ إدارة تلاوات القارئ</button>` : ""}'
    );
    code = code.replace(
      '  document.getElementById("profileAdminPhotoBtn")?.addEventListener("click", () => triggerAdminUploadReciterPhoto(reciter.id));',
      '  document.getElementById("profileAdminFeatureBtn")?.addEventListener("click", () => toggleAdminFeaturedReciter(reciter.id, false));\n  document.getElementById("profileAdminPhotoBtn")?.addEventListener("click", () => triggerAdminUploadReciterPhoto(reciter.id));'
    );
    code = code.replace(
      '  const recGrid = document.getElementById("homeRecitersGrid");\n  mountHomeRecitersFilterPills();',
      '  renderFeaturedReciterSpotlight();\n  const recGrid = document.getElementById("homeRecitersGrid");\n  mountHomeRecitersFilterPills();'
    );
    code = code.replace(
      '      <div class="home-reciter-card" data-home-reciter="${r.id}">\n        ${r.id === pinnedReciterId ? `<span class="home-pin-badge" title="القارئ المثبّت">📌</span>` : ""}\n        ${isHomeAdm ? `<button type="button" class="adm-avatar-fab" data-admin-upload-avatar="${r.id}" title="رفع صورة لـ ${r.short}">${CAMERA_BTN_SVG}</button>` : ""}',
      '      <div class="home-reciter-card ${r.id === adminFeaturedReciterId ? "is-admin-featured" : ""}" data-home-reciter="${r.id}">\n        ${r.id === adminFeaturedReciterId ? `<span class="home-feat-badge" title="اختيار إدارة تلاوات">⭐ مبرز</span>` : (r.id === pinnedReciterId ? `<span class="home-pin-badge" title="القارئ المثبّت">📌</span>` : "")}\n        ${isHomeAdm ? `<button type="button" class="adm-feat-fab ${r.id === adminFeaturedReciterId ? "is-on" : ""}" data-admin-feature-reciter="${r.id}" title="${r.id === adminFeaturedReciterId ? "إلغاء الإبراز" : "إبراز القارئ للجميع"}">⭐</button>` : ""}\n        ${isHomeAdm ? `<button type="button" class="adm-avatar-fab" data-admin-upload-avatar="${r.id}" title="رفع صورة لـ ${r.short}">${CAMERA_BTN_SVG}</button>` : ""}'
    );
    code = code.replace(
      '  recGrid.querySelectorAll("[data-admin-upload-avatar]").forEach((btn) => {',
      '  recGrid.querySelectorAll("[data-admin-feature-reciter]").forEach((btn) => {\n    btn.addEventListener("click", (e) => {\n      e.stopPropagation();\n      toggleAdminFeaturedReciter(btn.dataset.adminFeatureReciter, false);\n    });\n  });\n\n  recGrid.querySelectorAll("[data-admin-upload-avatar]").forEach((btn) => {'
    );
    code = code.replace(
      '    allRadiosList = [...PINNED_RADIOS, ...apiRadios.filter((x) => !x.name.includes("القاهرة") || true)];',
      '    const asfourRad = apiRadios.find((x) => x.name && x.name.includes("العصفور"));\n    const restRads = asfourRad ? apiRadios.filter((x) => x.id !== asfourRad.id) : apiRadios;\n    allRadiosList = [...PINNED_RADIOS, ...(asfourRad ? [{ ...asfourRad, badge: "ناصر العصفور • بث مباشر" }] : []), ...restRads];'
    );
    code = code.replace(
      'window.addEventListener("tilawat-admin-changed", () => {\n  setTimeout(() => {\n    renderReciters();',
      'window.addEventListener("tilawat-admin-changed", () => {\n  setTimeout(() => {\n    renderFeaturedReciterSpotlight();\n    renderReciters();'
    );
    code += "\n" + FEATURED_RECITER_ENGINE_JS + "\n";
  }
  return code;
});

// 3. تحديث عداد القراء في download.html إلى 98 قارئاً ورفع الإصدار إلى v116 في sw.js و ota/version.json
if (fs.existsSync("download.html")) {
  patchFile("download.html", (html) => html.replace(/🎧\s*(?:\+35|\+80|99|97|98)\s*قارئاً?/g, "🎧 98 قارئاً"));
}
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v116"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v116";
  vj.notes = "إضافة الشيخ ناصر العصفور (المصحف المرتل الكامل 114 سورة عبر MP3Quran الرسمي + إبراز إذاعته المباشرة) + إطلاق ميزة المشرف «⭐ إبراز القارئ للجميع» مع بطاقة إبراز ذهبية بارزة في الصفحة الرئيسية وتمييز الكارت في دليل القراء والملف الشخصي بمزامنة لحظية لجميع المستخدمين";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v116 (الشيخ ناصر العصفور + زر إبراز القارئ للجميع للمشرف) بنجاح 100%!");