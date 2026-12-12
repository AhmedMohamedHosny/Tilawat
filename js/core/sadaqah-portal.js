// js/core/sadaqah-portal.js — v149: بوابة الصدقة الجارية المستقلة الفخمة (مزامنة حية لعدد المستغفرين + مسبحة + ختمة 30 جزء + سجل دعوات + لوحة تحكم وحذف كاملة للمشرف)
import {
  auth,
  db,
  isAdminUser,
  loginWithGoogle,
  logoutUser,
  subscribeAuth,
  createSadaqahCampaign,
  subscribeSadaqahCampaign,
  fetchAllGroupKhatmahs,
  deleteGroupKhatmahItem
} from "./firebase.js";
import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  increment,
  serverTimestamp,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const PUBLIC_ORIGIN = "https://tilawat-quran-eight.vercel.app";
const RECENT_LOCAL_KEY = "tilawat_sadaqah_portal_recent_v1";
const THEME_KEY = "tilawat_sadaqah_theme_v1";

const DHIKR_ITEMS = [
  {
    key: "istighfar",
    field: "istighfarCount",
    short: "الاستغفار",
    icon: "🤲",
    text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ"
  },
  {
    key: "salawat",
    field: "salawatCount",
    short: "الصلاة على النبي ﷺ",
    icon: "✨",
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ"
  },
  {
    key: "tasbih",
    field: "tasbihCount",
    short: "الباقيات الصالحات",
    icon: "🌿",
    text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ"
  },
  {
    key: "tahlil",
    field: "tahlilCount",
    short: "التهليل",
    icon: "🌙",
    text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ"
  },
  {
    key: "hawqala",
    field: "hawqalaCount",
    short: "الحوقلة",
    icon: "💎",
    text: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ"
  }
];

const PROPHETIC_DUAS = [
  "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ.",
  "اللَّهُمَّ أَبْدِلْهُ دَاراً خَيْراً مِنْ دَارِهِ، وَأَهْلاً خَيْراً مِنْ أَهْلِهِ، وَأَدْخِلْهُ الْجَنَّةَ، وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ وَمِنْ عَذَابِ النَّارِ.",
  "اللَّهُمَّ اجْعَلْ قَبْرَهُ رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ، وَلَا تَجْعَلْهُ حُفْرَةً مِنْ حُفَرِ النَّارِ، وَافْسَحْ لَهُ فِي قَبْرِهِ مَدَّ بَصَرِهِ وَنَوِّرْ لَهُ فِيهِ.",
  "اللَّهُمَّ آنِسْ وَحْشَتَهُ، وَارْحَمْ غُرْبَتَهُ، وَقِهِ عَذَابَ الْقَبْرِ وَعَذَابَ النَّارِ، وَارْزُقْهُ الْفِرْدَوْسَ الْأَعْلَى بِغَيْرِ حِسَابٍ وَلَا سَابِقَةِ عَذَابٍ.",
  "اللَّهُمَّ إِنْ كَانَ مُحْسِناً فَزِدْ فِي حَسَنَاتِهِ، وَإِنْ كَانَ مُسِيئاً فَتَجَاوَزْ عَنْ سَيِّئَاتِهِ، وَاجْمَعْنَا بِهِ فِي جَنَّاتِ النَّعِيمِ يَا أَرْحَمَ الرَّاحِمِينَ."
];

let currentUser = null;
let isAdmin = false;
let activeId = "";
let activeDoc = null;
let activeUnsub = null;
let selectedDhikrKey = "istighfar";
let activeDuaIdx = 0;
let pendingIncrements = {};
let flushTimer = null;
let directoryItems = [];

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function fmtNum(n) {
  return Number(n || 0).toLocaleString("ar-EG");
}

function showToast(msg) {
  const el = document.getElementById("sqToast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el.__t);
  el.__t = setTimeout(() => el.classList.remove("show"), 3200);
}

function getShareBaseOrigin() {
  if (location.protocol === "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    return location.origin;
  }
  return PUBLIC_ORIGIN;
}

function buildStandaloneUrl(id) {
  return getShareBaseOrigin() + "/sadaqah?id=" + encodeURIComponent(id);
}

function getTargetIdFromLocation() {
  const params = new URLSearchParams(location.search);
  const qId = (params.get("id") || params.get("sadaqah") || "").trim();
  if (qId) return qId;
  const pathMatch = location.pathname.match(/^\/sadaqah\/([a-zA-Z0-9_-]{6,})$/);
  return pathMatch ? pathMatch[1] : "";
}

function decodePortableFallback() {
  const params = new URLSearchParams(location.search);
  const raw = params.get("d") || params.get("sadaqah_d");
  if (!raw) return null;
  try {
    const b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const p = JSON.parse(new TextDecoder().decode(bytes));
    return {
      id: "portable",
      portable: true,
      deceasedName: p.n || "فقيدنا الغالي",
      relation: p.r || "رحمه الله رحمة واسعة",
      typeLabel: p.t || "صدقة جارية عن روح",
      dhikrText: p.d || DHIKR_ITEMS[0].text,
      niyyah: p.u || PROPHETIC_DUAS[0],
      target: Number(p.g) || 10000,
      count: 0,
      participantsCount: 1,
      istighfarCount: 0,
      salawatCount: 0,
      tasbihCount: 0,
      tahlilCount: 0,
      hawqalaCount: 0,
      duaCount: 0,
      parts: {},
      prayers: []
    };
  } catch {
    return null;
  }
}

function saveRecentLocal(entry) {
  try {
    const cur = JSON.parse(localStorage.getItem(RECENT_LOCAL_KEY) || "[]");
    const next = [entry, ...(Array.isArray(cur) ? cur.filter((x) => x.id !== entry.id) : [])].slice(0, 12);
    localStorage.setItem(RECENT_LOCAL_KEY, JSON.stringify(next));
  } catch {}
}

function loadRecentLocal() {
  try {
    const cur = JSON.parse(localStorage.getItem(RECENT_LOCAL_KEY) || "[]");
    return Array.isArray(cur) ? cur : [];
  } catch {
    return [];
  }
}

// ================= تتبع عدد المستغفرين والمشاركين الحقيقي (مرة واحدة لكل جهاز/زائر لكل فقيد) =================
function getJoinedKey(docId) {
  return "tilawat_sq_joined_" + docId;
}

function queueCloudIncrement(fieldsMap) {
  if (!activeDoc || activeDoc.portable || !activeId) return;
  // تحديث فوري على الشاشة
  for (const [k, delta] of Object.entries(fieldsMap)) {
    const d = Number(delta) || 0;
    if (!d) continue;
    activeDoc[k] = (Number(activeDoc[k]) || 0) + d;
    pendingIncrements[k] = (pendingIncrements[k] || 0) + d;
  }
  // تسجيل الزائر ضمن «عدد المستغفرين والمشاركين له» تلقائياً عند أول مشاركة له!
  const jKey = getJoinedKey(activeId);
  if (!localStorage.getItem(jKey)) {
    try { localStorage.setItem(jKey, "1"); } catch {}
    activeDoc.participantsCount = (Number(activeDoc.participantsCount) || 0) + 1;
    pendingIncrements.participantsCount = (pendingIncrements.participantsCount || 0) + 1;
  }

  clearTimeout(flushTimer);
  flushTimer = setTimeout(flushPendingIncrements, 650);
}

async function flushPendingIncrements() {
  if (!activeId || !activeDoc || activeDoc.portable) return;
  const payload = { ...pendingIncrements };
  const keys = Object.keys(payload).filter((k) => payload[k] > 0);
  if (!keys.length) return;
  pendingIncrements = {};
  const updateObj = { updatedAt: serverTimestamp() };
  keys.forEach((k) => { updateObj[k] = increment(payload[k]); });
  try {
    await setDoc(doc(db, "group_khatmahs", activeId), updateObj, { merge: true });
  } catch {
    // إعادة الدمج عند ضعف الشبكة
    keys.forEach((k) => { pendingIncrements[k] = (pendingIncrements[k] || 0) + payload[k]; });
  }
}

// ================= تصدير بطاقة صورة فاخرة 1080x1920 جاهزة للواتساب =================
async function exportLuxuryPngCard(item) {
  try {
    const cv = document.createElement("canvas");
    cv.width = 1080;
    cv.height = 1920;
    const ctx = cv.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
    bg.addColorStop(0, "#051912");
    bg.addColorStop(0.5, "#0b2e22");
    bg.addColorStop(1, "#04120d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    // هالة نور ذهبية
    const glow = ctx.createRadialGradient(540, 440, 40, 540, 440, 540);
    glow.addColorStop(0, "rgba(230, 198, 124, 0.22)");
    glow.addColorStop(1, "rgba(230, 198, 124, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 1000);

    // إطار مزدوج فاخر
    ctx.strokeStyle = "rgba(230, 198, 124, 0.65)";
    ctx.lineWidth = 5;
    ctx.strokeRect(52, 52, 976, 1816);
    ctx.strokeStyle = "rgba(230, 198, 124, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(72, 72, 936, 1776);

    ctx.textAlign = "center";
    ctx.fillStyle = "#e6c67c";
    ctx.font = "700 44px 'Amiri', serif";
    ctx.fillText("🕊️  صدقة جارية عن روح  🕊️", 540, 220);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 84px 'Amiri', serif";
    ctx.fillText(item.deceasedName || "فقيدنا الغالي", 540, 365);

    if (item.relation) {
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "600 38px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText(item.relation, 540, 440);
    }

    // خط فاصل ذهبي
    ctx.strokeStyle = "rgba(230, 198, 124, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 495);
    ctx.lineTo(860, 495);
    ctx.stroke();

    const wrap = (txt, maxW, maxLines) => {
      const words = String(txt || "").split(/\s+/);
      const lines = [];
      let cur = "";
      for (const w of words) {
        const test = cur ? (cur + " " + w) : w;
        if (ctx.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = w;
          if (lines.length >= maxLines - 1) break;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    };

    ctx.fillStyle = "#f7f3e8";
    ctx.font = "400 46px 'Amiri', serif";
    let y = 600;
    for (const ln of wrap(item.niyyah || PROPHETIC_DUAS[0], 860, 6)) {
      ctx.fillText(ln, 540, y);
      y += 78;
    }

    // صندوق الإحصاءات الحية
    const boxY = 1140;
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.strokeStyle = "rgba(230, 198, 124, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(110, boxY, 860, 300, 28);
    ctx.fill();
    ctx.stroke();

    const partsObj = item.parts || {};
    const doneJuz = Object.values(partsObj).filter((p) => p && p.status === "done").length;

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "700 66px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText(fmtNum(item.participantsCount || 0), 330, boxY + 120);
    ctx.fillStyle = "#e6c67c";
    ctx.fillText(fmtNum(item.count || 0), 750, boxY + 120);

    ctx.fillStyle = "rgba(247,243,232,0.82)";
    ctx.font = "600 32px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText("عدد المستغفرين والمشاركين", 330, boxY + 178);
    ctx.fillText("إجمالي الأذكار والاستغفار", 750, boxY + 178);

    ctx.fillStyle = "#e6c67c";
    ctx.font = "600 34px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText("🤲 الدعوات: " + fmtNum(item.duaCount || 0) + "   •   📖 الختمة: " + doneJuz + " / 30 جزء", 540, boxY + 258);

    ctx.fillStyle = "#f7f3e8";
    ctx.font = "700 36px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText("شاركنا الاستغفار والدعاء عبر رابط الصدقة الجارية", 540, 1610);

    ctx.fillStyle = "rgba(230, 198, 124, 0.85)";
    ctx.font = "600 30px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText("بوابة الصدقة الجارية • منصة تلاوات", 540, 1780);

    const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
    if (!blob) throw new Error("blob_failed");
    const fname = "sadaqah-" + Date.now().toString(36) + ".png";
    if (typeof window.tilawatSaveBlobNative === "function") {
      const r = await window.tilawatSaveBlobNative(blob, fname, "image/png");
      if (r && r.ok) return showToast("✅ تم حفظ البطاقة في المعرض بنجاح ✓");
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 4000);
    showToast("✅ تم حفظ البطاقة الفاخرة للمشاركة ✓");
  } catch {
    showToast("تعذر إنشاء البطاقة — جرّب مرة أخرى.");
  }
}

// ================= واجهة عرض صفحة الفقيد المستقلة (/sadaqah?id=...) =================
function renderMemorialPage() {
  const stage = document.getElementById("sqMainStage");
  if (!stage || !activeDoc) return;

  const d = activeDoc;
  const name = d.deceasedName || d.title || "فقيدنا الغالي";
  document.title = "صدقة جارية عن روح " + name + " 🕊️";

  const shareUrl = activeDoc.portable ? location.href : buildStandaloneUrl(activeId);
  const partsObj = (d.parts && typeof d.parts === "object") ? d.parts : {};
  const doneParts = Object.values(partsObj).filter((p) => p && p.status === "done").length;
  const takenParts = Object.values(partsObj).filter((p) => p && (p.status === "taken" || p.status === "done")).length;

  const totalDhikr = Number(d.count || 0);
  const target = Math.max(100, Number(d.target || 10000));
  const pct = Math.min(100, Math.round((totalDhikr / target) * 100));
  const activeDhikrObj = DHIKR_ITEMS.find((x) => x.key === selectedDhikrKey) || DHIKR_ITEMS[0];
  const activePhrase = (selectedDhikrKey === "istighfar" && d.dhikrText && !d.portalV2)
    ? d.dhikrText
    : activeDhikrObj.text;
  const curDhikrCount = Number(d[activeDhikrObj.field] || 0);

  const prayers = Array.isArray(d.prayers) ? d.prayers.slice().reverse() : [];
  const waText =
    "🕊️ *صدقة جارية عن روح: " + name + "*\n" +
    (d.relation ? ("(" + d.relation + ")\n") : "") +
    "\n" + (d.niyyah || PROPHETIC_DUAS[0]) + "\n\n" +
    "👥 عدد المستغفرين والمشاركين حتى الآن: " + fmtNum(d.participantsCount || 0) + "\n" +
    "📿 إجمالي الاستغفار والذكر: " + fmtNum(totalDhikr) + "\n\n" +
    "شاركنا الأجر والاستغفار والدعاء من الرابط المخصص:\n" + shareUrl;

  const adminBarHtml = isAdmin && !d.portable
    ? '<div class="sq-admin-bar">' +
        '<strong style="font-size:0.84rem;color:var(--danger);">🛡️ تحكم المشرف في هذه الصفحة</strong>' +
        '<div class="sq-row">' +
          '<button type="button" class="sq-btn sm" id="sqAdmEditThisBtn">✏️ تعديل البيانات</button>' +
          '<button type="button" class="sq-btn sm" id="sqAdmResetCntBtn">🧹 تصفير العدادات</button>' +
          '<button type="button" class="sq-btn sm danger" id="sqAdmDeleteThisBtn">🗑️ حذف الصفحة نهائياً</button>' +
        '</div>' +
      '</div>'
    : '';

  stage.innerHTML = [
    adminBarHtml,

    /* 1) البطاقة الملكية للفقيد + الإحصاءات الحية */
    '<section class="sq-hero-card">',
    '  <svg class="sq-hero-arch" viewBox="0 0 800 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">',
    '    <circle cx="400" cy="40" r="240" fill="none" stroke="#e6c67c" stroke-width="1.2" stroke-dasharray="6 8"/>',
    '    <circle cx="400" cy="40" r="185" fill="none" stroke="#e6c67c" stroke-width="0.9"/>',
    '    <path d="M0 290 Q400 180 800 290" fill="none" stroke="#e6c67c" stroke-width="1.2"/>',
    '  </svg>',
    '  <span class="sq-pill-badge">🕊️ ' + esc(d.typeLabel || "صدقة جارية عن روح") + '</span>',
    '  <h1 class="sq-deceased-name">' + esc(name) + '</h1>',
    (d.relation ? '<div class="sq-relation-tag">' + esc(d.relation) + '</div>' : ''),
    '  <p class="sq-hero-dua">' + esc(d.niyyah || PROPHETIC_DUAS[0]) + '</p>',
    '  <div class="sq-stats-grid">',
    '    <div class="sq-stat-tile highlight">',
    '      <span class="sq-stat-val" id="sqStatParticipants">' + fmtNum(d.participantsCount || 0) + '</span>',
    '      <span class="sq-stat-lbl">👥 المستغفرون والمشاركون</span>',
    '    </div>',
    '    <div class="sq-stat-tile">',
    '      <span class="sq-stat-val" id="sqStatTotal">' + fmtNum(totalDhikr) + '</span>',
    '      <span class="sq-stat-lbl">📿 إجمالي الاستغفار والذكر</span>',
    '    </div>',
    '    <div class="sq-stat-tile">',
    '      <span class="sq-stat-val" id="sqStatDuas">' + fmtNum(d.duaCount || 0) + '</span>',
    '      <span class="sq-stat-lbl">🤲 الدعوات (آمين)</span>',
    '    </div>',
    '    <div class="sq-stat-tile">',
    '      <span class="sq-stat-val" id="sqStatKhatmah">' + doneParts + ' / 30</span>',
    '      <span class="sq-stat-lbl">📖 أجزاء الختمة المكتملة</span>',
    '    </div>',
    '  </div>',
    '  <div class="sq-row" style="position:relative;z-index:1;justify-content:center;margin-top:8px;">',
    '    <a class="sq-btn emerald" href="https://wa.me/?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">📤 مشاركة واتساب</a>',
    '    <button type="button" class="sq-btn gold" id="sqCopyLinkBtn">🔗 نسخ الرابط المخصص</button>',
    '    <button type="button" class="sq-btn" id="sqExportPngBtn">🖼️ تحميل بطاقة فاخرة</button>',
    '  </div>',
    '</section>',

    /* 2) المسبحة التفاعلية الفخمة للمتوفى */
    '<section class="sq-card">',
    '  <div class="sq-card-head">',
    '    <h2>📿 استغفر وسبّح على نية ' + esc(name) + '</h2>',
    '    <span style="font-size:0.78rem;color:var(--muted);">يتزامن لحظياً مع كل الزوار</span>',
    '  </div>',
    '  <div class="sq-dhikr-tabs">' +
        DHIKR_ITEMS.map((it) => {
          const isAct = it.key === selectedDhikrKey;
          return '<button type="button" class="sq-dtab ' + (isAct ? "active" : "") + '" data-sq-dhikr="' + it.key + '">' +
            '<span>' + it.icon + ' ' + it.short + '</span>' +
            '<span class="cnt">' + fmtNum(d[it.field] || 0) + '</span>' +
          '</button>';
        }).join("") +
    '  </div>',
    '  <div class="sq-tasbih-stage">',
    '    <div class="sq-active-dhikr-phrase">' + esc(activePhrase) + '</div>',
    '    <button type="button" class="sq-tap-orb" id="sqTapOrbBtn">',
    '      <span class="sq-tap-orb-num" id="sqOrbNum">' + fmtNum(curDhikrCount) + '</span>',
    '      <span class="sq-tap-orb-sub">اضغط للذكر (+1)</span>',
    '    </button>',
    '    <div class="sq-row" style="justify-content:center;">',
    '      <button type="button" class="sq-btn sm" data-sq-add="1">+1</button>',
    '      <button type="button" class="sq-btn sm" data-sq-add="10">+10</button>',
    '      <button type="button" class="sq-btn sm gold" data-sq-add="33">+33 (تسبيحة)</button>',
    '      <button type="button" class="sq-btn sm" data-sq-add="100">+100</button>',
    '    </div>',
    '    <div class="sq-prog-wrap">',
    '      <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--muted);">',
    '        <span>التقدم نحو الهدف (' + fmtNum(target) + ')</span>',
    '        <strong style="color:var(--gold);">' + pct + '%</strong>',
    '      </div>',
    '      <div class="sq-prog-track"><div class="sq-prog-fill" style="width:' + pct + '%;"></div></div>',
    '    </div>',
    '  </div>',
    '</section>',

    /* 3) أدعية مأثورة للمتوفى + آمين */
    '<section class="sq-card">',
    '  <div class="sq-card-head">',
    '    <h3>🤲 أدعية مأثورة للمتوفى</h3>',
    '    <button type="button" class="sq-btn sm" id="sqNextDuaBtn">دعاء آخر ↻</button>',
    '  </div>',
    '  <div class="sq-dua-box">',
    '    <div class="sq-dua-text" id="sqPropheticDuaTxt">' + esc(PROPHETIC_DUAS[activeDuaIdx % PROPHETIC_DUAS.length]) + '</div>',
    '    <button type="button" class="sq-btn gold" id="sqSayAmenBtn" style="padding:11px 24px;font-size:0.94rem;">🤲 آمين يا رب العالمين (' + fmtNum(d.duaCount || 0) + ')</button>',
    '  </div>',
    '</section>',

    /* 4) ختمة القرآن الكريم الجماعية للفقيد (30 جزءاً) */
    '<section class="sq-card">',
    '  <div class="sq-card-head">',
    '    <h3>📖 ختمة القرآن الكريم (30 جزءاً للفقيد)</h3>',
    '    <span style="font-size:0.78rem;color:var(--emerald);font-weight:800;">محجوز: ' + takenParts + ' • مكتمل: ' + doneParts + ' / 30</span>',
    '  </div>',
    '  <p style="margin:0;font-size:0.8rem;color:var(--muted);">اضغط على أي جزء متاح لحجزه وقراءته، واضغط عليه مرة أخرى بعد الانتهاء لتعليمه كمكتمل ✓.</p>',
    '  <div class="sq-juz-grid">' +
        Array.from({ length: 30 }, (_, idx) => {
          const jNum = String(idx + 1);
          const p = partsObj[jNum] || null;
          const st = p?.status || "free";
          const stCls = st === "done" ? "done" : (st === "taken" ? "taken" : "");
          const stLbl = st === "done" ? ("✓ " + (p.by || "تم")) : (st === "taken" ? ("⏳ " + (p.by || "محجوز")) : "متاح للحجز");
          return '<button type="button" class="sq-juz-tile ' + stCls + '" data-sq-juz="' + jNum + '">' +
            '<strong>الجزء ' + jNum + '</strong>' +
            '<small>' + esc(stLbl) + '</small>' +
          '</button>';
        }).join("") +
    '  </div>',
    '</section>',

    /* 5) سجل دعوات المحبّين للمتوفى */
    '<section class="sq-card">',
    '  <div class="sq-card-head">',
    '    <h3>💌 سجل دعوات المحبّين (' + prayers.length + ')</h3>',
    (isAdmin && prayers.length ? '<button type="button" class="sq-btn sm danger" id="sqAdmClearPrayersBtn">🗑️ مسح كل الدعوات</button>' : ''),
    '  </div>',
    '  <form id="sqAddPrayerForm" style="display:flex;flex-direction:column;gap:9px;">',
    '    <textarea id="sqPrayerInp" class="sq-textarea" rows="2" maxlength="320" placeholder="اكتب دعاءً صادقاً للفقيد ليؤمّن عليه الجميع..." required></textarea>',
    '    <div class="sq-row">',
    '      <input type="text" id="sqPrayerAuthorInp" class="sq-inp" style="flex:1;min-width:170px;" maxlength="40" placeholder="اسمك (اختياري — يظهر «فاعل خير» لو تركته فارغاً)" />',
    '      <button type="submit" class="sq-btn emerald">إرسال الدعاء 🕊️</button>',
    '    </div>',
    '  </form>',
    (prayers.length
      ? '<div class="sq-prayers-list">' +
          prayers.map((pr) =>
            '<div class="sq-prayer-item">' +
              '<div class="sq-prayer-body">' +
                '<p>' + esc(pr.text) + '</p>' +
                '<div class="sq-prayer-meta">🤍 ' + esc(pr.author || "فاعل خير") + (pr.at ? (" • " + new Date(pr.at).toLocaleDateString("ar-EG")) : "") + '</div>' +
              '</div>' +
              (isAdmin ? '<button type="button" class="sq-btn sm danger" data-adm-del-prayer="' + esc(pr.id) + '" title="حذف هذا الدعاء">🗑️</button>' : '') +
            '</div>'
          ).join("") +
        '</div>'
      : '<div style="text-align:center;padding:16px;color:var(--muted);font-size:0.84rem;">كن أول من يكتب دعاءً للفقيد 🤍</div>'),
    '</section>'
  ].join("\n");

  bindMemorialPageEvents(shareUrl);
}

function bindMemorialPageEvents(shareUrl) {
  document.getElementById("sqCopyLinkBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("✅ تم نسخ رابط الصدقة الجارية المخصص ✓");
    } catch {
      prompt("انسخ رابط الصدقة الجارية:", shareUrl);
    }
  });
  document.getElementById("sqExportPngBtn")?.addEventListener("click", () => exportLuxuryPngCard(activeDoc));

  // تبديل الذكر
  document.querySelectorAll("[data-sq-dhikr]").forEach((btn) => {
    btn.onclick = () => {
      selectedDhikrKey = btn.dataset.sqDhikr;
      renderMemorialPage();
    };
  });

  // التسبيح والاستغفار
  const doTap = (n) => {
    const obj = DHIKR_ITEMS.find((x) => x.key === selectedDhikrKey) || DHIKR_ITEMS[0];
    if (navigator.vibrate) { try { navigator.vibrate(14); } catch {} }
    queueCloudIncrement({ count: n, [obj.field]: n });
    renderMemorialPage();
  };
  document.getElementById("sqTapOrbBtn")?.addEventListener("click", () => doTap(1));
  document.querySelectorAll("[data-sq-add]").forEach((btn) => {
    btn.onclick = () => doTap(Number(btn.dataset.sqAdd) || 1);
  });

  // الأدعية المأثورة وآمين
  document.getElementById("sqNextDuaBtn")?.addEventListener("click", () => {
    activeDuaIdx = (activeDuaIdx + 1) % PROPHETIC_DUAS.length;
    const el = document.getElementById("sqPropheticDuaTxt");
    if (el) el.textContent = PROPHETIC_DUAS[activeDuaIdx];
  });
  document.getElementById("sqSayAmenBtn")?.addEventListener("click", () => {
    if (navigator.vibrate) { try { navigator.vibrate(20); } catch {} }
    queueCloudIncrement({ duaCount: 1 });
    showToast("🤲 تقبّل الله دعاءك وغفر للفقيد ورحمه");
    renderMemorialPage();
  });

  // أجزاء الختمة الـ 30
  document.querySelectorAll("[data-sq-juz]").forEach((btn) => {
    btn.onclick = async () => {
      if (activeDoc.portable) return showToast("الختمة المتزامنة تعمل على الروابط السحابية.");
      const jNum = btn.dataset.sqJuz;
      const partsObj = activeDoc.parts || {};
      const cur = partsObj[jNum] || null;

      if (cur && cur.status === "done") {
        if (isAdmin && confirm("بصفتك المشرف: هل تريد إعادة الجزء " + jNum + " إلى «متاح»؟")) {
          await updateDoc(doc(db, "group_khatmahs", activeId), { ["parts." + jNum]: { status: "free", by: "" } });
          showToast("تمت إعادة الجزء " + jNum + " لمتاح ✓");
        } else {
          showToast("تمت قراءة الجزء " + jNum + " بالفعل — جزاكم الله خيراً ✓");
        }
        return;
      }

      if (cur && cur.status === "taken") {
        const markDone = confirm("الجزء " + jNum + " محجوز باسم «" + (cur.by || "فاعل خير") + "».\nاضغط «موافق» لتعليمه كمكتمل (تمت القراءة ✓)؟");
        if (markDone) {
          await updateDoc(doc(db, "group_khatmahs", activeId), {
            ["parts." + jNum]: { status: "done", by: cur.by || "فاعل خير", at: Date.now() }
          });
          queueCloudIncrement({}); // يسجّل المشارك إن لم يكن مسجلاً
          showToast("✅ بارك الله فيك! تم إتمام الجزء " + jNum + " ✓");
        } else if (isAdmin && confirm("بصفتك المشرف: هل تريد إلغاء حجز الجزء " + jNum + "؟")) {
          await updateDoc(doc(db, "group_khatmahs", activeId), { ["parts." + jNum]: { status: "free", by: "" } });
          showToast("تم إلغاء حجز الجزء " + jNum + " ✓");
        }
        return;
      }

      const rawName = prompt("حجز الجزء " + jNum + " لقراءته عن روح " + (activeDoc.deceasedName || "الفقيد") + ":\nاكتب اسمك أو اتركه فارغاً ليكون «فاعل خير»:");
      if (rawName === null) return;
      const byName = rawName.trim() || "فاعل خير";
      await updateDoc(doc(db, "group_khatmahs", activeId), {
        ["parts." + jNum]: { status: "taken", by: byName, at: Date.now() }
      });
      queueCloudIncrement({});
      showToast("📖 تم حجز الجزء " + jNum + " باسم «" + byName + "» ✓");
    };
  });

  // إرسال دعاء جديد في السجل
  document.getElementById("sqAddPrayerForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (activeDoc.portable) return showToast("كتابة الدعوات متاحة على الروابط السحابية.");
    const txt = document.getElementById("sqPrayerInp").value.trim();
    const author = document.getElementById("sqPrayerAuthorInp").value.trim() || "فاعل خير";
    if (!txt) return;
    const entry = { id: "pr_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5), text: txt, author, at: Date.now() };
    const nextArr = [...(Array.isArray(activeDoc.prayers) ? activeDoc.prayers : []), entry].slice(-60);
    try {
      await setDoc(doc(db, "group_khatmahs", activeId), { prayers: nextArr, duaCount: increment(1), updatedAt: serverTimestamp() }, { merge: true });
      queueCloudIncrement({});
      document.getElementById("sqPrayerInp").value = "";
      showToast("🤍 تم نشر دعائك وتقبّل الله منك ✓");
    } catch {
      showToast("تعذر إرسال الدعاء — تأكد من الإنترنت.");
    }
  });

  // صلاحيات المشرف المباشرة على الصفحة الحالية
  if (isAdmin) {
    document.getElementById("sqAdmDeleteThisBtn")?.addEventListener("click", async () => {
      if (!confirm("تحذير: هل تريد حذف صفحة «" + (activeDoc.deceasedName || "") + "» نهائياً من قاعدة البيانات؟")) return;
      await deleteGroupKhatmahItem(activeId);
      showToast("🗑️ تم حذف الصفحة نهائياً ✓");
      location.href = "./sadaqah.html";
    });
    document.getElementById("sqAdmResetCntBtn")?.addEventListener("click", async () => {
      if (!confirm("تصفير عدادات الذكر والمستغفرين لهذه الصفحة؟")) return;
      await setDoc(doc(db, "group_khatmahs", activeId), {
        count: 0, participantsCount: 0, istighfarCount: 0, salawatCount: 0, tasbihCount: 0, tahlilCount: 0, hawqalaCount: 0, duaCount: 0
      }, { merge: true });
      showToast("🧹 تم تصفير العدادات ✓");
    });
    document.getElementById("sqAdmEditThisBtn")?.addEventListener("click", async () => {
      const newName = prompt("تعديل اسم المتوفى:", activeDoc.deceasedName || "");
      if (newName === null || !newName.trim()) return;
      const newRel = prompt("تعديل الصفة (مثال: والدي الغالي رحمه الله):", activeDoc.relation || "") ?? activeDoc.relation;
      const newDua = prompt("تعديل الدعاء الرئيسي:", activeDoc.niyyah || PROPHETIC_DUAS[0]) ?? activeDoc.niyyah;
      await setDoc(doc(db, "group_khatmahs", activeId), {
        deceasedName: newName.trim(),
        relation: String(newRel || "").trim(),
        niyyah: String(newDua || "").trim(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      showToast("✅ تم تعديل البيانات بنجاح ✓");
    });
    document.getElementById("sqAdmClearPrayersBtn")?.addEventListener("click", async () => {
      if (!confirm("مسح جميع الدعوات المكتوبة في هذه الصفحة؟")) return;
      await setDoc(doc(db, "group_khatmahs", activeId), { prayers: [] }, { merge: true });
      showToast("🗑️ تم مسح سجل الدعوات ✓");
    });
    document.querySelectorAll("[data-adm-del-prayer]").forEach((btn) => {
      btn.onclick = async () => {
        const pid = btn.dataset.admDelPrayer;
        if (!confirm("حذف هذا الدعاء؟")) return;
        const nextArr = (Array.isArray(activeDoc.prayers) ? activeDoc.prayers : []).filter((p) => p.id !== pid);
        await setDoc(doc(db, "group_khatmahs", activeId), { prayers: nextArr }, { merge: true });
        showToast("🗑️ تم حذف الدعاء ✓");
      };
    });
  }
}

// ================= واجهة البوابة الرئيسية (/sadaqah — إنشاء رابط جديد + الدليل العام) =================
function renderPortalLanding() {
  const stage = document.getElementById("sqMainStage");
  if (!stage) return;
  document.title = "بوابة الصدقة الجارية • أنشئ رابطاً لمتوفى";

  const recentLocal = loadRecentLocal();
  const publicDir = directoryItems.filter((c) => c && (c.deceasedName || c.title) && (c.isPublic !== false || isAdmin));

  stage.innerHTML = [
    '<section class="sq-hero-card" style="padding:26px 20px;">',
    '  <span class="sq-pill-badge">🕊️ بوابة الصدقة الجارية المستقلة</span>',
    '  <h1 class="sq-deceased-name" style="font-size:clamp(1.75rem,5vw,2.5rem);">أنشئ صفحة صدقة جارية خاصة لفقيدك</h1>',
    '  <p class="sq-hero-dua" style="font-size:1.08rem;">احصل في ثوانٍ على رابط مستقل وفاخر باسم المرحوم يضم عداد المستغفرين والمشاركين له لحظياً، مسبحة أذكار، ختمة قرآن 30 جزءاً، وسجل دعوات — بدون أي تشتيت.</p>',
    '</section>',

    '<section class="sq-card">',
    '  <div class="sq-card-head"><h2>✨ إنشاء رابط صدقة جارية جديد</h2></div>',
    '  <form id="sqCreateForm" style="display:flex;flex-direction:column;gap:12px;">',
    '    <div class="sq-field">',
    '      <label for="sqInpName">اسم المتوفى / المتوفاة *</label>',
    '      <input type="text" id="sqInpName" class="sq-inp" required maxlength="70" placeholder="مثال: الحاج محمد عبد الرحمن — رحمه الله" />',
    '    </div>',
    '    <div class="sq-row">',
    '      <div class="sq-field" style="flex:1;min-width:200px;">',
    '        <label for="sqInpRelation">الصفة / الترحّم (اختياري)</label>',
    '        <input type="text" id="sqInpRelation" class="sq-inp" maxlength="60" placeholder="مثال: والدي الحبيب • رحمه الله وأسكنه فسيح جناته" />',
    '      </div>',
    '      <div class="sq-field" style="width:190px;">',
    '        <label for="sqInpTarget">هدف الاستغفار والذكر</label>',
    '        <select id="sqInpTarget" class="sq-select">',
    '          <option value="1000">1,000 ذكر</option>',
    '          <option value="5000">5,000 ذكر</option>',
    '          <option value="10000" selected>10,000 ذكر</option>',
    '          <option value="50000">50,000 ذكر</option>',
    '          <option value="100000">100,000 ذكر</option>',
    '        </select>',
    '      </div>',
    '    </div>',
    '    <div class="sq-field">',
    '      <label for="sqInpDua">الدعاء الرئيسي الظاهر في أعلى الصفحة</label>',
    '      <textarea id="sqInpDua" class="sq-textarea" rows="3" maxlength="380">' + esc(PROPHETIC_DUAS[0]) + '</textarea>',
    '    </div>',
    '    <label style="display:inline-flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--muted);cursor:pointer;">',
    '      <input type="checkbox" id="sqInpPublic" checked style="width:16px;height:16px;accent-color:#10b981;" />',
    '      <span>إظهار الصفحة أيضاً في قائمة «صفحات الصدقة الجارية» ليستغفر له زوار البوابة (يمكنك إلغاءها لتكون بالرابط الخاص فقط)</span>',
    '    </label>',
    '    <button type="submit" id="sqCreateSubmitBtn" class="sq-btn gold" style="padding:13px;font-size:0.95rem;">🕊️ إنشاء الرابط الخاص المستقل الآن</button>',
    '  </form>',
    '  <div id="sqCreatedResultBox" class="hidden" style="padding:14px;border-radius:16px;background:var(--emerald-soft);border:1px solid rgba(16,185,129,0.45);display:flex;flex-direction:column;gap:9px;"></div>',
    '</section>',

    (recentLocal.length
      ? '<section class="sq-card">' +
          '<div class="sq-card-head"><h3>📌 صفحات أنشأتها على هذا الجهاز</h3></div>' +
          '<div class="sq-dir-grid">' +
            recentLocal.map((r) =>
              '<div class="sq-dir-card">' +
                '<div><strong style="font-family:\'Amiri\',serif;font-size:1.2rem;color:var(--gold);">' + esc(r.deceasedName) + '</strong></div>' +
                '<div class="sq-row">' +
                  '<a class="sq-btn sm gold" style="flex:1;" href="./sadaqah.html?id=' + encodeURIComponent(r.id) + '">فتح الصفحة 🕊️</a>' +
                  '<button type="button" class="sq-btn sm" data-copy-url="' + esc(buildStandaloneUrl(r.id)) + '">نسخ 🔗</button>' +
                '</div>' +
              '</div>'
            ).join("") +
          '</div>' +
        '</section>'
      : ''),

    '<section class="sq-card">',
    '  <div class="sq-card-head">',
    '    <h3>🕊️ صفحات صدقة جارية — شاركهم الأجر والاستغفار (' + publicDir.length + ')</h3>',
    '    <button type="button" class="sq-btn sm" id="sqReloadDirBtn">↻ تحديث</button>',
    '  </div>',
    (publicDir.length
      ? '<div class="sq-dir-grid">' +
          publicDir.slice(0, 30).map((c) => {
            const nm = c.deceasedName || c.title || "فقيدنا الغالي";
            return '<div class="sq-dir-card">' +
              '<div>' +
                '<strong style="font-family:\'Amiri\',serif;font-size:1.22rem;color:var(--gold);display:block;">' + esc(nm) + '</strong>' +
                (c.relation ? '<small style="color:var(--emerald);font-weight:700;">' + esc(c.relation) + '</small>' : '') +
                '<div style="margin-top:6px;font-size:0.75rem;color:var(--muted);">👥 ' + fmtNum(c.participantsCount || 0) + ' مستغفر • 📿 ' + fmtNum(c.count || 0) + ' ذكر</div>' +
              '</div>' +
              '<div class="sq-row">' +
                '<a class="sq-btn sm emerald" style="flex:1;" href="./sadaqah.html?id=' + encodeURIComponent(c.id) + '">استغفر له الآن 🤲</a>' +
                (isAdmin ? '<button type="button" class="sq-btn sm danger" data-dir-del="' + esc(c.id) + '" title="حذف الصفحة (مشرف)">🗑️</button>' : '') +
              '</div>' +
            '</div>';
          }).join("") +
        '</div>'
      : '<div style="text-align:center;padding:18px;color:var(--muted);font-size:0.84rem;">لا توجد صفحات عامة بعد — أنشئ أول صفحة صدقة جارية من النموذج أعلاه.</div>'),
    '</section>'
  ].join("\n");

  document.querySelectorAll("[data-copy-url]").forEach((b) => {
    b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.copyUrl); showToast("✅ تم نسخ الرابط ✓"); } catch {}
    };
  });
  document.getElementById("sqReloadDirBtn")?.addEventListener("click", loadPublicDirectory);
  document.querySelectorAll("[data-dir-del]").forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.dirDel;
      if (!confirm("حذف هذه الصفحة نهائياً من قاعدة البيانات؟")) return;
      await deleteGroupKhatmahItem(id);
      directoryItems = directoryItems.filter((x) => x.id !== id);
      showToast("🗑️ تم الحذف نهائياً ✓");
      renderPortalLanding();
    };
  });

  document.getElementById("sqCreateForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("sqInpName").value.trim();
    const relation = document.getElementById("sqInpRelation").value.trim();
    const dua = document.getElementById("sqInpDua").value.trim() || PROPHETIC_DUAS[0];
    const target = Number(document.getElementById("sqInpTarget").value) || 10000;
    const isPublic = document.getElementById("sqInpPublic").checked;
    if (!name) return showToast("اكتب اسم المتوفى أولاً.");

    const btn = document.getElementById("sqCreateSubmitBtn");
    btn.disabled = true;
    btn.textContent = "⏳ جاري إنشاء الصفحة والرابط المخصص...";

    try {
      const newId = await createSadaqahCampaign({
        kind: "dhikr",
        portalV2: true,
        deceasedName: name,
        relation,
        typeLabel: "صدقة جارية عن روح",
        dhikrText: DHIKR_ITEMS[0].text,
        niyyah: dua,
        target,
        isPublic,
        participantsCount: 1,
        istighfarCount: 0,
        salawatCount: 0,
        tasbihCount: 0,
        tahlilCount: 0,
        hawqalaCount: 0,
        duaCount: 0,
        parts: {},
        prayers: []
      });
      const url = buildStandaloneUrl(newId);
      saveRecentLocal({ id: newId, deceasedName: name, at: Date.now() });

      const waMsg = "🕊️ *صدقة جارية عن روح: " + name + "*\n\n" + dua + "\n\nشاركنا الاستغفار والدعاء من الرابط المخصص:\n" + url;
      const box = document.getElementById("sqCreatedResultBox");
      box.innerHTML =
        '<strong style="color:var(--emerald);">✅ تم إنشاء صفحة الصدقة الجارية بنجاح!</strong>' +
        '<input type="text" class="sq-inp" value="' + esc(url) + '" readonly dir="ltr" />' +
        '<div class="sq-row">' +
          '<a class="sq-btn gold" style="flex:1;" href="./sadaqah.html?id=' + encodeURIComponent(newId) + '">فتح الصفحة الآن 🕊️</a>' +
          '<button type="button" class="sq-btn" id="sqResCopyBtn">نسخ الرابط 🔗</button>' +
          '<a class="sq-btn emerald" href="https://wa.me/?text=' + encodeURIComponent(waMsg) + '" target="_blank" rel="noopener">واتساب 📤</a>' +
        '</div>';
      box.classList.remove("hidden");
      document.getElementById("sqResCopyBtn").onclick = async () => {
        try { await navigator.clipboard.writeText(url); showToast("✅ تم نسخ الرابط المخصص ✓"); } catch {}
      };
      showToast("✅ تم إنشاء الرابط المخصص بنجاح ✓");
    } catch (err) {
      showToast("❌ تعذر الإنشاء — تأكد من الاتصال بالإنترنت.");
    } finally {
      btn.disabled = false;
      btn.textContent = "🕊️ إنشاء الرابط الخاص المستقل الآن";
    }
  });
}

// ================= لوحة المشرف الشاملة (عرض وحذف أي صفحة صدقة جارية أو ختمة) =================
async function openAdminManageModal() {
  if (!isAdmin) return showToast("هذه اللوحة متاحة لحساب المشرف فقط.");
  const bg = document.getElementById("sqAdminModalBg");
  const body = document.getElementById("sqAdminModalBody");
  if (!bg || !body) return;
  bg.classList.remove("hidden");
  body.innerHTML = '<div style="text-align:center;padding:22px;color:var(--gold);">⏳ جاري جلب جميع صفحات الصدقة الجارية...</div>';

  let list = [];
  try { list = await fetchAllGroupKhatmahs(); } catch { list = []; }

  const draw = (filterQ = "") => {
    const q = filterQ.trim().toLowerCase();
    const rows = list.filter((c) => {
      if (!q) return true;
      return ((c.deceasedName || "") + " " + (c.title || "") + " " + (c.relation || "")).toLowerCase().includes(q);
    });
    body.innerHTML = [
      '<div class="sq-card-head">',
      '  <h3>🛡️ إدارة جميع صفحات الصدقة الجارية (' + rows.length + ')</h3>',
      '  <button type="button" class="sq-btn sm" id="sqAdmModalClose">✕ إغلاق</button>',
      '</div>',
      '<input type="search" id="sqAdmSearchInp" class="sq-inp" value="' + esc(filterQ) + '" placeholder="ابحث باسم المتوفى..." />',
      '<div style="display:flex;flex-direction:column;gap:8px;max-height:56vh;overflow-y:auto;">' +
        (rows.length
          ? rows.map((c) => {
              const nm = c.deceasedName || c.title || "بدون اسم";
              return '<div class="sq-prayer-item">' +
                '<div class="sq-prayer-body">' +
                  '<strong style="color:var(--gold);font-size:0.92rem;">' + esc(nm) + '</strong>' +
                  '<div class="sq-prayer-meta">👥 ' + fmtNum(c.participantsCount || 0) + ' مستغفر • 📿 ' + fmtNum(c.count || 0) + ' ذكر • 🤲 ' + fmtNum(c.duaCount || 0) + ' دعوة' + (c.isPublic === false ? " • 🔒 رابط خاص" : "") + '</div>' +
                '</div>' +
                '<div class="sq-row">' +
                  '<a class="sq-btn sm" href="./sadaqah.html?id=' + encodeURIComponent(c.id) + '">فتح</a>' +
                  '<button type="button" class="sq-btn sm danger" data-adm-m-del="' + esc(c.id) + '">حذف 🗑️</button>' +
                '</div>' +
              '</div>';
            }).join("")
          : '<div style="text-align:center;padding:18px;color:var(--muted);">لا توجد صفحات مطابقة.</div>') +
      '</div>'
    ].join("\n");

    document.getElementById("sqAdmModalClose").onclick = () => bg.classList.add("hidden");
    const sInp = document.getElementById("sqAdmSearchInp");
    if (sInp) {
      sInp.oninput = (e) => draw(e.target.value);
    }
    body.querySelectorAll("[data-adm-m-del]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.admMDel;
        if (!confirm("حذف هذه الصفحة نهائياً من قاعدة البيانات؟")) return;
        await deleteGroupKhatmahItem(id);
        list = list.filter((x) => x.id !== id);
        directoryItems = directoryItems.filter((x) => x.id !== id);
        showToast("🗑️ تم حذف الصفحة نهائياً ✓");
        draw(document.getElementById("sqAdmSearchInp")?.value || "");
        if (activeId === id) location.href = "./sadaqah.html";
        else if (!activeId) renderPortalLanding();
      };
    });
  };
  draw("");
}

async function loadPublicDirectory() {
  try {
    directoryItems = await fetchAllGroupKhatmahs();
  } catch {
    directoryItems = [];
  }
  if (!activeId) renderPortalLanding();
}

function openMemorialById(id) {
  activeId = id;
  if (activeUnsub) { try { activeUnsub(); } catch {} activeUnsub = null; }
  document.getElementById("sqTopCreateNewBtn")?.classList.remove("hidden");

  activeUnsub = subscribeSadaqahCampaign(id, (snapData) => {
    if (!snapData) {
      const stage = document.getElementById("sqMainStage");
      if (stage) {
        stage.innerHTML =
          '<div class="sq-card" style="text-align:center;padding:38px 18px;">' +
            '<div style="font-size:44px;">🕊️</div>' +
            '<h2 style="margin:0;font-family:\'Amiri\',serif;color:var(--gold);">هذه الصفحة غير موجودة أو تم حذفها</h2>' +
            '<p style="color:var(--muted);font-size:0.86rem;">يمكنك إنشاء صفحة صدقة جارية جديدة الآن في ثوانٍ.</p>' +
            '<a class="sq-btn gold" href="./sadaqah.html" style="margin:0 auto;">➕ إنشاء صفحة صدقة جارية جديدة</a>' +
          '</div>';
      }
      return;
    }
    // الحفاظ على أي زيادة محلية لم تُرسل بعد لتفادي رجوع العداد للحظة
    activeDoc = { ...snapData };
    for (const [k, v] of Object.entries(pendingIncrements)) {
      if (v > 0) activeDoc[k] = (Number(activeDoc[k]) || 0) + v;
    }
    renderMemorialPage();
  });
}

function syncAuthUi() {
  const topAdm = document.getElementById("sqTopAdminBtn");
  const footAuth = document.getElementById("sqFooterAuthBtn");
  if (topAdm) topAdm.classList.toggle("hidden", !isAdmin);
  if (footAuth) {
    footAuth.textContent = isAdmin ? "🛡️ خروج المشرف" : (currentUser ? "تسجيل خروج" : "🔐 دخول المشرف");
  }
  if (activeDoc) renderMemorialPage();
  else renderPortalLanding();
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || "dark";
  document.body.classList.toggle("light-theme", saved === "light");
  const btn = document.getElementById("sqThemeToggleBtn");
  if (btn) {
    btn.textContent = saved === "light" ? "🌙" : "☀️";
    btn.onclick = () => {
      const next = document.body.classList.toggle("light-theme") ? "light" : "dark";
      try { localStorage.setItem(THEME_KEY, next); } catch {}
      btn.textContent = next === "light" ? "🌙" : "☀️";
    };
  }
}

function boot() {
  initTheme();

  document.getElementById("sqTopCreateNewBtn")?.addEventListener("click", () => { location.href = "./sadaqah.html"; });
  document.getElementById("sqTopAdminBtn")?.addEventListener("click", openAdminManageModal);
  document.getElementById("sqAdminModalBg")?.addEventListener("click", (e) => {
    if (e.target.id === "sqAdminModalBg") e.currentTarget.classList.add("hidden");
  });
  document.getElementById("sqFooterAuthBtn")?.addEventListener("click", async () => {
    if (currentUser) {
      await logoutUser().catch(() => {});
      showToast("تم تسجيل الخروج");
    } else {
      try { await loginWithGoogle(); } catch { showToast("تعذر تسجيل الدخول — جرّب مرة أخرى."); }
    }
  });

  subscribeAuth((user) => {
    currentUser = user || null;
    isAdmin = isAdminUser(user);
    syncAuthUi();
  });

  const targetId = getTargetIdFromLocation();
  const portable = decodePortableFallback();
  if (targetId) {
    openMemorialById(targetId);
  } else if (portable) {
    activeDoc = portable;
    document.getElementById("sqTopCreateNewBtn")?.classList.remove("hidden");
    renderMemorialPage();
  } else {
    renderPortalLanding();
    loadPublicDirectory();
  }
}

boot();
