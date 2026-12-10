// js/core/memorials-rahiloon.js — قسم «أحبّاؤنا الراحلون» (صدقة جارية • استغفار وترحم حيّ • تحكم المشرف + واتساب مباشر 01101579399)
(function () {
  "use strict";
  if (window.__TILAWAT_MEMORIALS_V100__) return;
  window.__TILAWAT_MEMORIALS_V100__ = true;

  const ADMIN_WA_DISPLAY = "01101579399";
  const ADMIN_WA_INTL = "201101579399";
  const CACHE_KEY = "tilawat_memorials_cache_v1";
  const COOLDOWN_KEY = "tilawat_memorials_local_acts_v1";

  let memorialsList = [];
  try { memorialsList = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]"); } catch { memorialsList = []; }
  let localActs = {};
  try { localActs = JSON.parse(localStorage.getItem(COOLDOWN_KEY) || "{}"); } catch { localActs = {}; }

  let searchQuery = "";
  let editingMemorialId = null;
  let uploadedPhotoUrl = "";

  const SVG = {
    dove: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-4.5-3.2-8-6.4-8-10.5A4.5 4.5 0 0 1 8.5 6c1.5 0 2.8.8 3.5 2 .7-1.2 2-2 3.5-2A4.5 4.5 0 0 1 20 10.5C20 14.6 16.5 17.8 12 21Z"/></svg>',
    hands: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4.5-2.5 7-6 7-10.5V5l-7-3-7 3v6.5C5 16 7.5 19.5 12 22Z"/><path d="M12 8v5"/><path d="M9.5 10.5h5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    emblem: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="32,6 39,17 52,17 47,29 58,36 47,43 52,55 39,55 32,62 25,55 12,55 17,43 6,36 17,29 12,17 25,17" fill="currentColor" fill-opacity="0.12"/><circle cx="32" cy="34" r="10" fill="none"/></svg>'
  };

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function fmtNum(n) {
    return Number(n || 0).toLocaleString("ar-EG");
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function isAdmin() {
    return Boolean(window.__TILAWAT_IS_ADMIN__);
  }
  function getApi() {
    return window.__TILAWAT_MEMORIALS_BRIDGE__ || null;
  }

  function pron(m) {
    const f = m && m.gender === "female";
    return {
      rahim: f ? "رحمها الله" : "رحمه الله",
      lah: f ? "لها" : "له",
      hu: f ? "ها" : "ه",
      ighfir: f ? "اللهم اغفر لها" : "اللهم اغفر له",
      irham: f ? "اللهم ارحمها" : "اللهم ارحمه",
      taghammad: f ? "تغمدها الله بواسع رحمته" : "تغمده الله بواسع رحمته",
      duaFull: f
        ? "اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا، وَعَافِهَا وَاعْفُ عَنْهَا، وَأَكْرِمْ نُزُلَهَا، وَوَسِّعْ مُدْخَلَهَا، وَاغْسِلْهَا بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهَا مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الأَبْيَضَ مِنَ الدَّنَسِ، وَأَبْدِلْهَا دَارًا خَيْرًا مِنْ دَارِهَا، وَأَدْخِلْهَا الْجَنَّةَ وَأَعِذْهَا مِنْ عَذَابِ الْقَبْرِ وَعَذَابِ النَّارِ."
        : "اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ، وَعَافِهِ وَاعْفُ عَنْهُ، وَأَكْرِمْ نُزُلَهُ، وَوَسِّعْ مُدْخَلَهُ، وَاغْسِلْهُ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ، وَنَقِّهِ مِنَ الْخَطَايَا كَمَا نَقَّيْتَ الثَّوْبَ الأَبْيَضَ مِنَ الدَّنَسِ، وَأَبْدِلْهُ دَارًا خَيْرًا مِنْ دَارِهِ، وَأَدْخِلْهُ الْجَنَّةَ وَأَعِذْهُ مِنْ عَذَابِ الْقَبْرِ وَعَذَابِ النَّارِ."
    };
  }

  function computeAgeLabel(birth, death) {
    const y1 = Number(String(birth || "").match(/\d{4}/)?.[0] || 0);
    const y2 = Number(String(death || "").match(/\d{4}/)?.[0] || 0);
    if (y1 >= 1880 && y2 >= y1 && (y2 - y1) <= 130) {
      return "عمر " + (y2 - y1) + " عاماً";
    }
    return "";
  }

  function injectStyles() {
    if (document.getElementById("tilawatMemorialsCss")) return;
    const css = [
      ".mem-shell { display: flex; flex-direction: column; gap: 16px; direction: rtl; }",
      ".mem-hero {",
      "  padding: 20px 18px; border-radius: 22px; position: relative; overflow: hidden;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.18), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 42%, var(--border));",
      "  box-shadow: var(--shadow, 0 14px 32px rgba(0,0,0,0.28));",
      "  display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".mem-hero-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }",
      ".mem-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.45rem, 3.6vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".mem-hero p { margin: 4px 0 0; font-size: 0.86rem; color: var(--muted); line-height: 1.7; max-width: 680px; }",
      ".mem-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }",
      ".mem-kpi {",
      "  padding: 11px 8px; border-radius: 14px; text-align: center;",
      "  background: color-mix(in srgb, var(--bg) 56%, var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 24%, var(--border));",
      "}",
      ".mem-kpi strong { display: block; font-size: 1.18rem; color: var(--gold, #e0be74); font-weight: 900; }",
      ".mem-kpi span { font-size: 0.74rem; color: var(--muted); }",
      ".mem-toolbar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }",
      ".mem-toolbar .input-search { flex: 1; min-width: 200px; }",
      ".mem-btn {",
      "  min-height: 39px; padding: 8px 14px; border-radius: 12px; font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text);",
      "  transition: transform 0.14s ease, border-color 0.16s ease;",
      "}",
      ".mem-btn:active { transform: scale(0.95); }",
      ".mem-btn svg { width: 15px; height: 15px; flex-shrink: 0; }",
      ".mem-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".mem-btn.wa { background: linear-gradient(135deg, #16a34a, #15803d); color: #fff; border-color: transparent; }",
      ".mem-btn.emerald { background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.44); color: #34d399; }",
      "[data-theme='light'] .mem-btn.emerald { color: #047857; }",
      ".mem-btn.danger { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.4); color: #f87171; }",
      "",
      ".mem-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); gap: 14px; }",
      "@media (max-width: 520px) { .mem-grid { grid-template-columns: 1fr; } }",
      ".mem-card {",
      "  padding: 16px; border-radius: 20px; position: relative;",
      "  background: linear-gradient(162deg, color-mix(in srgb, var(--surface) 92%, rgba(224,190,116,0.1)), var(--surface));",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 34%, var(--border));",
      "  box-shadow: var(--shadow, 0 12px 26px rgba(0,0,0,0.22));",
      "  display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".mem-card.is-featured-focus { border-color: #34d399; box-shadow: 0 0 0 2px rgba(52,211,153,0.35), 0 16px 38px rgba(0,0,0,0.34); }",
      ".mem-card-top { display: flex; align-items: center; gap: 13px; }",
      ".mem-avatar {",
      "  width: 74px; height: 74px; border-radius: 50%; flex-shrink: 0; overflow: hidden; position: relative;",
      "  border: 2.2px solid color-mix(in srgb, var(--gold, #d4af64) 70%, transparent);",
      "  background: radial-gradient(circle at 35% 25%, rgba(224,190,116,0.22), rgba(5,20,15,0.9));",
      "  display: grid; place-items: center; color: var(--gold, #e0be74);",
      "}",
      ".mem-avatar img { width: 100%; height: 100%; object-fit: cover; }",
      ".mem-avatar svg { width: 42px; height: 42px; opacity: 0.85; }",
      ".mem-meta { flex: 1; min-width: 0; }",
      ".mem-name { margin: 0; font-size: 1.05rem; font-weight: 900; color: var(--text); line-height: 1.3; }",
      ".mem-rahim { display: inline-block; margin-top: 3px; font-size: 0.74rem; font-weight: 800; color: var(--gold, #e0be74); padding: 2px 9px; border-radius: 999px; background: rgba(224,190,116,0.14); }",
      ".mem-dates { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; font-size: 0.75rem; color: var(--muted); }",
      ".mem-date-chip { padding: 2px 8px; border-radius: 8px; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); }",
      ".mem-bio { margin: 0; font-size: 0.85rem; line-height: 1.75; color: var(--text); opacity: 0.92; }",
      ".mem-quote {",
      "  padding: 9px 12px; border-radius: 12px; font-family: 'Amiri', serif; font-size: 0.98rem; line-height: 1.8;",
      "  background: rgba(224,190,116,0.09); border-right: 3px solid var(--gold, #d4af64); color: var(--gold, #f3d58e);",
      "}",
      ".mem-counts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }",
      ".mem-count-pill {",
      "  padding: 8px 5px; border-radius: 12px; text-align: center;",
      "  background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border);",
      "}",
      ".mem-count-pill strong { display: block; font-size: 1rem; color: #34d399; font-weight: 900; }",
      "[data-theme='light'] .mem-count-pill strong { color: #047857; }",
      ".mem-count-pill span { font-size: 0.69rem; color: var(--muted); }",
      ".mem-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }",
      ".mem-act-full { grid-column: 1 / -1; }",
      ".mem-wa-banner {",
      "  padding: 16px; border-radius: 18px;",
      "  background: linear-gradient(135deg, rgba(22,163,74,0.14), color-mix(in srgb, var(--surface) 88%, var(--bg)));",
      "  border: 1px solid rgba(34,197,94,0.38);",
      "  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;",
      "}",
      ".mem-wa-banner strong { display: block; font-size: 0.95rem; color: #4ade80; }",
      "[data-theme='light'] .mem-wa-banner strong { color: #15803d; }",
      ".mem-wa-banner small { display: block; font-size: 0.78rem; color: var(--muted); margin-top: 3px; line-height: 1.6; }",
      "",
      "/* === نافذة الدعاء + نافذة طلب واتساب + نافذة المشرف === */",
      ".mem-modal-bg {",
      "  position: fixed; inset: 0; z-index: 9800; background: rgba(2,10,8,0.8);",
      "  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);",
      "  display: flex; align-items: center; justify-content: center; padding: 14px; direction: rtl;",
      "}",
      ".mem-modal-bg.hidden { display: none !important; }",
      ".mem-modal {",
      "  width: min(500px, 100%); max-height: 88vh; overflow-y: auto; padding: 18px; border-radius: 22px;",
      "  background: var(--surface, #0c1f19); color: var(--text, #f5f1e6);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border));",
      "  box-shadow: 0 24px 60px rgba(0,0,0,0.62); display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".mem-modal-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".mem-modal-hd h3 { margin: 0; font-size: 1.02rem; color: var(--gold, #e0be74); }",
      ".mem-field { display: flex; flex-direction: column; gap: 5px; }",
      ".mem-field label { font-size: 0.78rem; font-weight: 800; color: var(--gold, #e0be74); }",
      ".mem-inp, .mem-ta, .mem-sel {",
      "  width: 100%; padding: 9px 12px; border-radius: 11px; border: 1px solid var(--border);",
      "  background: color-mix(in srgb, var(--bg) 64%, var(--surface)); color: var(--text);",
      "  font-family: inherit; font-size: 0.86rem; outline: none;",
      "}",
      ".mem-ta { min-height: 76px; resize: vertical; line-height: 1.6; }",
      ".mem-dua-paper {",
      "  padding: 15px; border-radius: 16px; font-family: 'Amiri', serif; font-size: 1.12rem; line-height: 2;",
      "  background: rgba(224,190,116,0.1); border: 1px solid rgba(224,190,116,0.34); color: var(--text); text-align: center;",
      "}"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatMemorialsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function uploadMemorialPhotoCloudinary(file, onProgress) {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", "tilawat");
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/ng39glhi/image/upload");
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        try {
          const j = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) {
            resolve(j.secure_url.replace("/image/upload/", "/image/upload/w_360,h_360,c_fill,g_face,q_auto,f_auto/"));
          } else reject(new Error(j?.error?.message || "فشل الرفع"));
        } catch { reject(new Error("استجابة غير صالحة")); }
      };
      xhr.onerror = () => reject(new Error("تعذر الاتصال أثناء الرفع"));
      xhr.send(fd);
    });
  }

  async function doPrayerAction(memorial, fieldName, toastText) {
    if (!memorial || !memorial.id) return;
    const api = getApi();
    // تحديث فوري على الواجهة (Optimistic UI) ثم حفظ ذري في Firestore
    memorial[fieldName] = Number(memorial[fieldName] || 0) + 1;
    localActs[memorial.id + "_" + fieldName] = (localActs[memorial.id + "_" + fieldName] || 0) + 1;
    try { localStorage.setItem(COOLDOWN_KEY, JSON.stringify(localActs)); } catch {}
    if (navigator.vibrate) navigator.vibrate(15);
    renderMemorialsSection();
    notify(toastText);
    try {
      if (api && typeof api.incrementMemorialStat === "function") {
        await api.incrementMemorialStat(memorial.id, fieldName);
      }
    } catch {}
  }

  function shareMemorial(m) {
    const p = pron(m);
    const link = window.location.origin + window.location.pathname + "?memorial=" + encodeURIComponent(m.id);
    const txt =
      "🕊️ صدقة جارية ودعاء لـ " + m.name + " (" + p.rahim + ")\n" +
      (m.birthDate || m.deathDate ? ("📅 " + (m.birthDate || "—") + " ✦ " + (m.deathDate || "—") + "\n") : "") +
      "🤲 ادخل استغفر " + p.lah + " وترحّم عليه ليصلك ويصله الأجر:\n" + link;
    if (navigator.share) {
      navigator.share({ title: "صدقة جارية — " + m.name, text: txt }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(txt).then(() => notify("تم نسخ رسالة الترحم والرابط للمشاركة ✓")).catch(() => {});
    }
  }

  // نافذة الدعاء الكامل + إهداء الثواب للراحل
  function openDuaModal(m, mode = "rahma") {
    ensureModals();
    const p = pron(m);
    const bg = document.getElementById("memDuaModalBg");
    document.getElementById("memDuaModalTitle").textContent =
      mode === "fatiha" ? ("إهداء ثواب وقراءة لـ " + m.name) : ("الدعاء والترحّم على " + m.name);

    const body = document.getElementById("memDuaModalBody");
    if (mode === "fatiha") {
      body.innerHTML = [
        '<div class="mem-dua-paper">',
        '  <div style="font-size:0.86rem;color:var(--gold);margin-bottom:6px;font-family:Cairo,sans-serif;font-weight:800;">اقرأ سورة الإخلاص (تعدل ثلث القرآن) ثم ادعُ ' + p.lah + '</div>',
        '  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ<br/>قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ۝',
        '</div>',
        '<div style="font-size:0.84rem;text-align:center;color:var(--muted);line-height:1.7;">«اللَّهُمَّ اغْفِرْ لـ ' + esc(m.name) + ' وَارْحَمْ' + p.hu + ' وَاجْعَلْ قَبْرَ' + p.hu + ' رَوْضَةً مِنْ رِيَاضِ الْجَنَّةِ، وَأَلْحِقْ' + p.hu + ' بِالصَّالِحِينَ»</div>',
        '<button type="button" class="mem-btn gold" id="memConfirmFatihaBtn" style="padding:11px;">✓ قرأتُ ودعوتُ ' + p.lah + ' — تسجيل إهداء الثواب</button>'
      ].join("\n");
      document.getElementById("memConfirmFatihaBtn").onclick = () => {
        doPrayerAction(m, "fatihaCount", "تقبل الله منك وجعله في ميزان حسناتك وحسنات " + m.name + " ✓");
        bg.classList.add("hidden");
      };
    } else {
      body.innerHTML = [
        '<div class="mem-dua-paper">' + esc(p.duaFull) + '</div>',
        (m.favoriteAyahOrDua ? '<div class="mem-quote">' + esc(m.favoriteAyahOrDua) + '</div>' : ''),
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
        '  <button type="button" class="mem-btn gold" id="memConfirmRahmaBtn">🤲 آمين • ترحّم</button>',
        '  <button type="button" class="mem-btn emerald" id="memConfirmIstighfarBtn">🌿 أستغفر الله ' + p.lah + '</button>',
        '</div>'
      ].join("\n");
      document.getElementById("memConfirmRahmaBtn").onclick = () => {
        doPrayerAction(m, "rahmaCount", "آمين يا رب — تم تسجيل ترحمك على " + m.name + " 🤍");
        bg.classList.add("hidden");
      };
      document.getElementById("memConfirmIstighfarBtn").onclick = () => {
        doPrayerAction(m, "istighfarCount", "جزاك الله خيراً — تم تسجيل استغفارك لـ " + m.name + " 🤲");
        bg.classList.add("hidden");
      };
    }
    bg.classList.remove("hidden");
  }

  // نافذة تجهيز رسالة واتساب منظمة للمشرف (01101579399) لإضافة حبيب راحل
  function openWhatsappRequestModal() {
    ensureModals();
    document.getElementById("memWaReqModalBg").classList.remove("hidden");
  }

  // نافذة المشرف لإضافة أو تعديل راحل مباشرة في السحابة
  function openAdminMemorialModal(memorial = null) {
    if (!isAdmin()) return notify("هذه الميزة متاحة لحساب المشرف فقط.");
    ensureModals();
    editingMemorialId = memorial ? memorial.id : null;
    uploadedPhotoUrl = memorial ? (memorial.photoUrl || "") : "";
    document.getElementById("memAdmTitle").textContent = memorial ? ("تعديل بطاقة: " + memorial.name) : "إضافة راحل جديد (يظهر لجميع المستخدمين)";
    document.getElementById("memAdmName").value = memorial?.name || "";
    document.getElementById("memAdmGender").value = memorial?.gender || "male";
    document.getElementById("memAdmRelation").value = memorial?.relation || "";
    document.getElementById("memAdmBirth").value = memorial?.birthDate || "";
    document.getElementById("memAdmDeath").value = memorial?.deathDate || "";
    document.getElementById("memAdmBio").value = memorial?.bio || "";
    document.getElementById("memAdmDua").value = memorial?.favoriteAyahOrDua || "";
    document.getElementById("memAdmPhotoPreview").innerHTML = uploadedPhotoUrl
      ? '<img src="' + esc(uploadedPhotoUrl) + '" style="width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid var(--gold);" />'
      : '<span style="font-size:0.78rem;color:var(--muted);">لم تُرفع صورة بعد (اختياري)</span>';
    document.getElementById("memAdmModalBg").classList.remove("hidden");
  }

  function ensureModals() {
    if (document.getElementById("memDuaModalBg")) return;
    document.body.insertAdjacentHTML("beforeend", [
      // 1) نافذة الدعاء والترحم
      '<div class="mem-modal-bg hidden" id="memDuaModalBg">',
      '  <div class="mem-modal">',
      '    <div class="mem-modal-hd"><h3 id="memDuaModalTitle">الدعاء للراحل</h3><button type="button" class="mem-btn" id="memCloseDuaBtn" style="min-height:32px;padding:4px 9px;">' + SVG.close + '</button></div>',
      '    <div id="memDuaModalBody" style="display:flex;flex-direction:column;gap:11px;"></div>',
      '  </div>',
      '</div>',

      // 2) نافذة طلب إضافة راحل عبر واتساب المشرف (01101579399)
      '<div class="mem-modal-bg hidden" id="memWaReqModalBg">',
      '  <div class="mem-modal">',
      '    <div class="mem-modal-hd"><h3>إضافة حبيب راحل (صدقة جارية مجاناً)</h3><button type="button" class="mem-btn" id="memCloseWaReqBtn" style="min-height:32px;padding:4px 9px;">' + SVG.close + '</button></div>',
      '    <p style="margin:0;font-size:0.82rem;color:var(--muted);line-height:1.65;">اكتب البيانات التالية وسيتم تجهيز رسالة واتساب منسّقة للمشرف على الرقم <strong style="color:var(--gold);direction:ltr;display:inline-block;">' + ADMIN_WA_DISPLAY + '</strong> (ويمكنك إرفاق الصورة في محادثة واتساب مباشرة):</p>',
      '    <form id="memWaReqForm" style="display:flex;flex-direction:column;gap:9px;">',
      '      <div class="mem-field"><label>اسم المتوفى كاملاً *</label><input type="text" id="memWaName" class="mem-inp" required placeholder="مثال: الحاج محمد عبد الله..." /></div>',
      '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
      '        <div class="mem-field"><label>تاريخ الميلاد (اختياري)</label><input type="text" id="memWaBirth" class="mem-inp" placeholder="مثال: 1958/04/15" /></div>',
      '        <div class="mem-field"><label>تاريخ الوفاة *</label><input type="text" id="memWaDeath" class="mem-inp" required placeholder="مثال: 2025/02/10" /></div>',
      '      </div>',
      '      <div class="mem-field"><label>نبذة وسيرة عطرة عنه/عنها</label><textarea id="memWaBio" class="mem-ta" placeholder="اكتب كلمة طيبة عن أخلاقه وفضله وأثره..."></textarea></div>',
      '      <button type="submit" class="mem-btn wa" style="padding:11px;font-size:0.9rem;">' + SVG.wa + '<span>إرسال الطلب للمشرف عبر واتساب (' + ADMIN_WA_DISPLAY + ')</span></button>',
      '    </form>',
      '  </div>',
      '</div>',

      // 3) نافذة المشرف لإضافة/تعديل راحل
      '<div class="mem-modal-bg hidden" id="memAdmModalBg">',
      '  <div class="mem-modal">',
      '    <div class="mem-modal-hd"><h3 id="memAdmTitle">إضافة راحل جديد</h3><button type="button" class="mem-btn" id="memCloseAdmBtn" style="min-height:32px;padding:4px 9px;">' + SVG.close + '</button></div>',
      '    <form id="memAdmForm" style="display:flex;flex-direction:column;gap:9px;">',
      '      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">',
      '        <div id="memAdmPhotoPreview"></div>',
      '        <button type="button" class="mem-btn" id="memAdmPickPhotoBtn">' + SVG.camera + '<span>رفع صورة الراحل</span></button>',
      '        <input type="file" id="memAdmPhotoFile" accept="image/*" style="display:none;" />',
      '        <span id="memAdmPhotoStatus" style="font-size:0.76rem;color:#34d399;"></span>',
      '      </div>',
      '      <div class="mem-field"><label>الاسم الكامل *</label><input type="text" id="memAdmName" class="mem-inp" required placeholder="مثال: الحاج / الأستاذ فلان..." /></div>',
      '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
      '        <div class="mem-field"><label>الصيغة (للدعاء)</label><select id="memAdmGender" class="mem-sel"><option value="male">مذكر (رحمه الله)</option><option value="female">مؤنث (رحمها الله)</option></select></div>',
      '        <div class="mem-field"><label>الصفة / اللقب (اختياري)</label><input type="text" id="memAdmRelation" class="mem-inp" placeholder="والدنا الحبيب • عالم جليل..." /></div>',
      '      </div>',
      '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
      '        <div class="mem-field"><label>تاريخ الميلاد</label><input type="text" id="memAdmBirth" class="mem-inp" placeholder="1960/05/12" /></div>',
      '        <div class="mem-field"><label>تاريخ الوفاة</label><input type="text" id="memAdmDeath" class="mem-inp" placeholder="2025/01/20" /></div>',
      '      </div>',
      '      <div class="mem-field"><label>السيرة العطرة والوصف</label><textarea id="memAdmBio" class="mem-ta" placeholder="كلمة طيبة عن سيرته وأخلاقه..."></textarea></div>',
      '      <div class="mem-field"><label>دعاء مخصص أو آية محببة (اختياري)</label><input type="text" id="memAdmDua" class="mem-inp" placeholder="اللهم اجعل قبره روضة من رياض الجنة..." /></div>',
      '      <button type="submit" class="mem-btn gold" id="memAdmSaveBtn" style="padding:11px;font-size:0.9rem;">✓ حفظ ونشر في قسم الراحلين للجميع</button>',
      '    </form>',
      '  </div>',
      '</div>'
    ].join("\n"));

    const bindBgClose = (bgId, btnId) => {
      const bg = document.getElementById(bgId);
      document.getElementById(btnId).onclick = () => bg.classList.add("hidden");
      bg.addEventListener("click", (e) => { if (e.target === bg) bg.classList.add("hidden"); });
    };
    bindBgClose("memDuaModalBg", "memCloseDuaBtn");
    bindBgClose("memWaReqModalBg", "memCloseWaReqBtn");
    bindBgClose("memAdmModalBg", "memCloseAdmBtn");

    document.getElementById("memWaReqForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("memWaName").value.trim();
      const birth = document.getElementById("memWaBirth").value.trim();
      const death = document.getElementById("memWaDeath").value.trim();
      const bio = document.getElementById("memWaBio").value.trim();
      const msg = [
        "السلام عليكم يا مشرف منصة تلاوات، أرجو إضافة هذا الشخص الكريم في قسم «أحبّاؤنا الراحلون» صدقةً جارية:",
        "• الاسم: " + name,
        birth ? ("• تاريخ الميلاد: " + birth) : "",
        death ? ("• تاريخ الوفاة: " + death) : "",
        bio ? ("• نبذة عنه: " + bio) : "",
        "• (سأرسل الصورة هنا في المحادثة إن وُجدت)"
      ].filter(Boolean).join("\n");
      const waUrl = "https://wa.me/" + ADMIN_WA_INTL + "?text=" + encodeURIComponent(msg);
      window.open(waUrl, "_blank", "noopener");
      document.getElementById("memWaReqModalBg").classList.add("hidden");
    };

    document.getElementById("memAdmPickPhotoBtn").onclick = () => document.getElementById("memAdmPhotoFile").click();
    document.getElementById("memAdmPhotoFile").onchange = async (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const stEl = document.getElementById("memAdmPhotoStatus");
      if (stEl) stEl.textContent = "⏳ جاري رفع الصورة 0%...";
      try {
        uploadedPhotoUrl = await uploadMemorialPhotoCloudinary(file, (pct) => {
          if (stEl) stEl.textContent = "⏳ جاري رفع الصورة " + pct + "%...";
        });
        document.getElementById("memAdmPhotoPreview").innerHTML =
          '<img src="' + esc(uploadedPhotoUrl) + '" style="width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid var(--gold);" />';
        if (stEl) stEl.textContent = "تم رفع الصورة ✓";
      } catch (err) {
        if (stEl) stEl.textContent = "";
        notify("تعذر رفع الصورة: " + (err?.message || "تأكد من الإنترنت"));
      }
    };

    document.getElementById("memAdmForm").onsubmit = async (e) => {
      e.preventDefault();
      const api = getApi();
      if (!api || !isAdmin()) return notify("خدمة الحفظ السحابي غير جاهزة.");
      const saveBtn = document.getElementById("memAdmSaveBtn");
      saveBtn.disabled = true;
      const payload = {
        name: document.getElementById("memAdmName").value.trim(),
        gender: document.getElementById("memAdmGender").value,
        relation: document.getElementById("memAdmRelation").value.trim(),
        birthDate: document.getElementById("memAdmBirth").value.trim(),
        deathDate: document.getElementById("memAdmDeath").value.trim(),
        bio: document.getElementById("memAdmBio").value.trim(),
        favoriteAyahOrDua: document.getElementById("memAdmDua").value.trim(),
        photoUrl: uploadedPhotoUrl
      };
      try {
        if (editingMemorialId) {
          await api.updateMemorialItem(editingMemorialId, payload);
          notify("✅ تم تحديث بيانات الراحل بنجاح ✓");
        } else {
          await api.createMemorialItem(payload);
          notify("✅ تم إضافة «" + payload.name + "» لقسم الراحلين للجميع ✓");
        }
        document.getElementById("memAdmModalBg").classList.add("hidden");
      } catch (err) {
        notify("تعذر الحفظ: " + (err?.message || "تحقق من الصلاحيات والإنترنت"));
      } finally {
        saveBtn.disabled = false;
      }
    };
  }

  function renderMemorialsSection() {
    const root = document.getElementById("memorialsSectionRoot");
    if (!root) return;

    const totalIstighfar = memorialsList.reduce((s, m) => s + Number(m.istighfarCount || 0), 0);
    const totalRahma = memorialsList.reduce((s, m) => s + Number(m.rahmaCount || 0), 0);
    const totalFatiha = memorialsList.reduce((s, m) => s + Number(m.fatihaCount || 0), 0);
    const focusId = new URLSearchParams(window.location.search).get("memorial") || "";

    const filtered = memorialsList.filter((m) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return String(m.name || "").toLowerCase().includes(q) ||
        String(m.relation || "").toLowerCase().includes(q) ||
        String(m.bio || "").toLowerCase().includes(q);
    });

    const adm = isAdmin();

    root.innerHTML = [
      '<div class="mem-hero">',
      '  <div class="mem-hero-top">',
      '    <div>',
      '      <h2>أحبّاؤنا الراحلون في ذمة الله 🕊️</h2>',
      '      <p>مساحة وفاءٍ وصدقةٍ جارية لمن غادروا دنيانا وبقي أثرهم الطيب؛ استغفر لهم وترحّم عليهم، لعل دعوةً صادقةً منك ترفع بها درجتهم ويُقيّض الله لك من يدعو لك بعدك.</p>',
      '    </div>',
      '    <div style="display:flex;gap:7px;flex-wrap:wrap;">',
      (adm ? '<button type="button" class="mem-btn gold" id="memAdminAddBtn">' + SVG.plus + '<span>إضافة راحل جديد (للمشرف)</span></button>' : ''),
      '      <button type="button" class="mem-btn wa" id="memOpenWaReqTopBtn">' + SVG.wa + '<span>طلب إضافة راحل عبر واتساب</span></button>',
      '    </div>',
      '  </div>',
      '  <div class="mem-kpis">',
      '    <div class="mem-kpi"><strong>' + fmtNum(memorialsList.length) + '</strong><span>في ذمة الله</span></div>',
      '    <div class="mem-kpi"><strong>' + fmtNum(totalIstighfar) + '</strong><span>استغفار مرفوع</span></div>',
      '    <div class="mem-kpi"><strong>' + fmtNum(totalRahma + totalFatiha) + '</strong><span>ترحّم وإهداء ثواب</span></div>',
      '  </div>',
      '</div>',

      '<div class="mem-toolbar">',
      '  <input type="search" id="memSearchInp" class="input-search" value="' + esc(searchQuery) + '" placeholder="ابحث باسم شخص راحل للاستغفار والترحم عليه..." autocomplete="off" />',
      '</div>',

      (filtered.length
        ? '<div class="mem-grid">' + filtered.map((m) => {
            const p = pron(m);
            const ageLbl = computeAgeLabel(m.birthDate, m.deathDate);
            const isFocus = focusId && focusId === m.id;
            return '<article class="mem-card ' + (isFocus ? "is-featured-focus" : "") + '" data-mem-card="' + esc(m.id) + '">' +
              '<div class="mem-card-top">' +
                '<div class="mem-avatar">' +
                  (m.photoUrl ? '<img src="' + esc(m.photoUrl) + '" alt="' + esc(m.name) + '" loading="lazy" onerror="this.remove()" />' : SVG.emblem) +
                '</div>' +
                '<div class="mem-meta">' +
                  '<h3 class="mem-name">' + esc(m.name) + '</h3>' +
                  '<span class="mem-rahim">' + p.rahim + (m.relation ? (" • " + esc(m.relation)) : "") + '</span>' +
                  ((m.birthDate || m.deathDate || ageLbl)
                    ? '<div class="mem-dates">' +
                        (m.birthDate ? '<span class="mem-date-chip">الميلاد: ' + esc(m.birthDate) + '</span>' : '') +
                        (m.deathDate ? '<span class="mem-date-chip">الوفاة: ' + esc(m.deathDate) + '</span>' : '') +
                        (ageLbl ? '<span class="mem-date-chip">' + esc(ageLbl) + '</span>' : '') +
                      '</div>'
                    : '') +
                '</div>' +
              '</div>' +
              (m.bio ? '<p class="mem-bio">' + esc(m.bio) + '</p>' : '') +
              (m.favoriteAyahOrDua ? '<div class="mem-quote">' + esc(m.favoriteAyahOrDua) + '</div>' : '') +
              '<div class="mem-counts">' +
                '<div class="mem-count-pill"><strong>' + fmtNum(m.istighfarCount) + '</strong><span>مستغفر ' + p.lah + '</span></div>' +
                '<div class="mem-count-pill"><strong>' + fmtNum(m.rahmaCount) + '</strong><span>مترحّم عليه</span></div>' +
                '<div class="mem-count-pill"><strong>' + fmtNum(m.fatihaCount) + '</strong><span>إهداء ثواب</span></div>' +
              '</div>' +
              '<div class="mem-actions">' +
                '<button type="button" class="mem-btn emerald" data-mem-act="istighfar" data-mem-id="' + esc(m.id) + '">' + SVG.hands + '<span>أستغفر الله ' + p.lah + '</span></button>' +
                '<button type="button" class="mem-btn gold" data-mem-act="rahma" data-mem-id="' + esc(m.id) + '">' + SVG.dove + '<span>دعاء وترحّم</span></button>' +
                '<button type="button" class="mem-btn" data-mem-act="fatiha" data-mem-id="' + esc(m.id) + '">' + SVG.book + '<span>إهداء قراءة وثواب</span></button>' +
                '<button type="button" class="mem-btn" data-mem-act="share" data-mem-id="' + esc(m.id) + '">' + SVG.share + '<span>مشاركة للترحّم</span></button>' +
                (adm
                  ? '<div class="mem-act-full" style="display:flex;gap:7px;padding-top:4px;border-top:1px dashed var(--border);">' +
                      '<button type="button" class="mem-btn" style="flex:1;" data-mem-adm="edit" data-mem-id="' + esc(m.id) + '">' + SVG.edit + '<span>تعديل</span></button>' +
                      '<button type="button" class="mem-btn danger" data-mem-adm="del" data-mem-id="' + esc(m.id) + '">' + SVG.trash + '<span>حذف</span></button>' +
                    '</div>'
                  : '') +
              '</div>' +
            '</article>';
          }).join("") + '</div>'
        : '<div class="card" style="text-align:center;padding:28px 16px;">' +
            '<div style="font-size:1.05rem;font-weight:800;color:var(--gold);margin-bottom:6px;">' + (searchQuery ? "لا توجد نتائج مطابقة للبحث" : "لم يُضف راحلون بعد") + '</div>' +
            '<p class="muted" style="font-size:0.86rem;margin:0 0 12px;">يمكنك طلب إضافة شخص عزيز رحل إلى الله مجاناً صدقةً جارية بالتواصل مع المشرف عبر واتساب.</p>' +
            '<button type="button" class="mem-btn wa" id="memEmptyWaBtn">' + SVG.wa + '<span>تواصل مع المشرف (' + ADMIN_WA_DISPLAY + ')</span></button>' +
          '</div>'),

      '<div class="mem-wa-banner">',
      '  <div>',
      '    <strong>هل ترغب في إضافة شخص عزيز رحل إلى الله صدقةً جارية؟</strong>',
      '    <small>تواصل مع المشرف مباشرة على واتساب <strong>' + ADMIN_WA_DISPLAY + '</strong> وأرسل اسمه وتاريخ ميلاده ووفاته ونبذة طيبة عنه وصورته (اختياري) وسيتم إضافته فوراً مجاناً.</small>',
      '  </div>',
      '  <button type="button" class="mem-btn wa" id="memOpenWaReqBotBtn">' + SVG.wa + '<span>مراسلة المشرف (' + ADMIN_WA_DISPLAY + ')</span></button>',
      '</div>'
    ].join("\n");

    document.getElementById("memAdminAddBtn")?.addEventListener("click", () => openAdminMemorialModal(null));
    document.getElementById("memOpenWaReqTopBtn")?.addEventListener("click", openWhatsappRequestModal);
    document.getElementById("memOpenWaReqBotBtn")?.addEventListener("click", openWhatsappRequestModal);
    document.getElementById("memEmptyWaBtn")?.addEventListener("click", openWhatsappRequestModal);

    const sInp = document.getElementById("memSearchInp");
    if (sInp) {
      sInp.oninput = (e) => {
        searchQuery = e.target.value.trim();
        renderMemorialsSection();
        const fresh = document.getElementById("memSearchInp");
        if (fresh) { fresh.focus(); fresh.setSelectionRange(fresh.value.length, fresh.value.length); }
      };
    }

    root.querySelectorAll("[data-mem-act]").forEach((btn) => {
      btn.onclick = () => {
        const m = memorialsList.find((x) => x.id === btn.dataset.memId);
        if (!m) return;
        const act = btn.dataset.memAct;
        const p = pron(m);
        if (act === "istighfar") doPrayerAction(m, "istighfarCount", "أستغفر الله العظيم " + p.lah + " — تم تسجيل استغفارك ✓");
        else if (act === "rahma") openDuaModal(m, "rahma");
        else if (act === "fatiha") openDuaModal(m, "fatiha");
        else if (act === "share") shareMemorial(m);
      };
    });

    root.querySelectorAll("[data-mem-adm]").forEach((btn) => {
      btn.onclick = async () => {
        const m = memorialsList.find((x) => x.id === btn.dataset.memId);
        if (!m) return;
        if (btn.dataset.memAdm === "edit") {
          openAdminMemorialModal(m);
        } else if (btn.dataset.memAdm === "del") {
          if (!confirm("هل تريد حذف بطاقة «" + m.name + "» من قسم الراحلين؟")) return;
          try {
            await getApi()?.deleteMemorialItem?.(m.id);
            notify("تم الحذف ✓");
          } catch { notify("تعذر الحذف."); }
        }
      };
    });
  }

  function mountMemorialsFeature() {
    injectStyles();

    // زر سريع في الرئيسية (#homeQuickHub)
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-memorials="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-memorials="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:23px;height:23px;display:inline-flex;">' + SVG.dove + '</span></span>' +
          '<strong>الراحلون</strong><small>استغفار ودعاء</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-memorials="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="memorials"]')?.click();
      };
    }

    renderMemorialsSection();

    // اشتراك لحظي في Firestore
    const startSub = () => {
      const api = getApi();
      if (api && typeof api.subscribeMemorials === "function") {
        api.subscribeMemorials((items) => {
          memorialsList = Array.isArray(items) ? items : [];
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(memorialsList)); } catch {}
          renderMemorialsSection();
        });
      }
    };
    setTimeout(startSub, 250);

    // إذا فُتح الرابط بمُعرّف راحل محدد (?memorial=ID) ننتقل تلقائياً لتبويب الراحلين
    if (new URLSearchParams(window.location.search).get("memorial")) {
      setTimeout(() => {
        document.querySelector('.nav-btn[data-tab="memorials"]')?.click();
      }, 350);
    }

    window.addEventListener("tilawat-admin-changed", () => setTimeout(renderMemorialsSection, 100));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountMemorialsFeature, 150));
  } else {
    setTimeout(mountMemorialsFeature, 150);
  }
})();
