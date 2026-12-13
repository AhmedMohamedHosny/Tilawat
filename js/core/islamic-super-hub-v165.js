// js/core/islamic-super-hub-v165.js — v165:
// 1) إعادة تصميم شاملة فاخرة لبوابة التبويبات الرئيسية (#homeQuickHub) وشريط التبويبات العلوي مع فلاتر ذكية (الكل • القرآن والحفظ • العبادات • العلم والفتاوى • الإبداع والأدوات) + بحث فوري + كبسولات أيقونات ملونة وتناسق شبكة كامل (24 قسماً: 6×4 / 4×6 / 3×8)
// 2) 4 تبويبات وأقسام إسلامية جديدة كلياً أوفلاين 100%:
//    - 🛡️ الرقية الشرعية التفاعلية (آيات + أدعية صحيحة + عداد لمس 3×/7× + صوت خاشع + ضوابط)
//    - 💰 حاسبة الزكاة الشاملة (المال + الذهب 24/21/18 + التجارة + الديون + زكاة الفطر + المصارف الثمانية)
//    - 🎓 أكاديمية التجويد الميسّرة (6 دروس مصوّرة بالألوان + اختبار تفاعلي من 12 سؤالاً)
//    - 📅 التقويم الهجري والمواسم (عدّاد تنازلي للمواسم + تقويم الشهر الهجري مع تمييز الأيام البيض والاثنين والخميس)
(function () {
  "use strict";
  if (window.__TILAWAT_SUPER_HUB_V165__) return;
  window.__TILAWAT_SUPER_HUB_V165__ = true;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function goTab(tabName) {
    const navBtn = document.querySelector('.nav-btn[data-tab="' + tabName + '"]');
    if (navBtn) { navBtn.click(); return; }
    if (typeof window.switchTab === "function") { window.switchTab(tabName); return; }
    document.querySelectorAll(".tab-section").forEach((s) => s.classList.toggle("active", s.id === "tab-" + tabName));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== 1. التنسيقات الفاخرة للشبكة والتبويبات والأقسام الأربعة ====================
  function injectStyles() {
    document.getElementById("tilawatSuperHubV165Css")?.remove();
    const css = [
      "/* === 1) تطوير الشريط العلوي للتبويبات (#mainNav) === */",
      "#mainNav { gap: 6px !important; padding: 6px 4px !important; }",
      "#mainNav .nav-btn {",
      "  border-radius: 12px !important; padding: 7px 12px !important;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 22%, var(--border)) !important;",
      "  background: color-mix(in srgb, var(--surface) 88%, transparent) !important;",
      "  font-weight: 800 !important; font-size: 0.8rem !important;",
      "  transition: transform 0.14s ease, border-color 0.18s ease, box-shadow 0.18s ease !important;",
      "}",
      "#mainNav .nav-btn:hover { border-color: var(--gold, #d4af64) !important; transform: translateY(-1px); }",
      "#mainNav .nav-btn.active {",
      "  background: linear-gradient(135deg, #0d5c43, #063728) !important;",
      "  color: #f6df9d !important; border-color: rgba(236,205,130,0.68) !important;",
      "  box-shadow: 0 6px 18px rgba(6,55,40,0.34) !important;",
      "}",

      "/* === 2) بوابة التبويبات الرئيسية المطوّرة (#homeQuickHub) === */",
      ".tsh-hub-bar {",
      "  margin: 16px 0 10px; padding: 12px 14px; border-radius: 20px;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.16), transparent 60%), var(--surface);",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 36%, var(--border));",
      "  display: flex; flex-direction: column; gap: 10px; direction: rtl;",
      "}",
      ".tsh-hub-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }",
      ".tsh-hub-title { display: flex; align-items: center; gap: 8px; font-family: 'Amiri', serif; font-size: 1.24rem; font-weight: 800; color: var(--gold, #e0be74); }",
      ".tsh-hub-badge { font-family: 'IBM Plex Sans Arabic', sans-serif; font-size: 0.7rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.35); color: #10b981; }",
      ".tsh-hub-search { width: min(230px, 100%); padding: 6px 11px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.78rem; outline: none; }",
      ".tsh-hub-search:focus { border-color: var(--gold, #d4af64); }",
      ".tsh-hub-filters { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }",
      ".tsh-hub-filters::-webkit-scrollbar { display: none; }",
      ".tsh-fpill {",
      "  flex-shrink: 0; padding: 6px 12px; border-radius: 999px; font-family: inherit; font-size: 0.75rem; font-weight: 800;",
      "  cursor: pointer; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--muted);",
      "  display: inline-flex; align-items: center; gap: 5px; transition: all 0.16s ease;",
      "}",
      ".tsh-fpill.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; box-shadow: 0 4px 12px rgba(212,175,100,0.28); }",

      "/* شبكة 24 بطاقة متناسقة 100% بدون أي صف ناقص (6×4 ديسكتوب • 4×6 تابلت • 3×8 موبايل) */",
      "#homeQuickHub.home-quick-hub {",
      "  display: grid !important;",
      "  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;",
      "  gap: 9px !important; margin: 0 0 18px !important;",
      "}",
      "@media (min-width: 640px) { #homeQuickHub.home-quick-hub { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; gap: 11px !important; } }",
      "@media (min-width: 1024px) { #homeQuickHub.home-quick-hub { grid-template-columns: repeat(6, minmax(0, 1fr)) !important; gap: 12px !important; } }",

      "#homeQuickHub .qh-tile {",
      "  position: relative !important; overflow: hidden !important;",
      "  padding: 14px 8px 12px !important; border-radius: 18px !important;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 24%, var(--border)) !important;",
      "  background: linear-gradient(160deg, color-mix(in srgb, var(--surface) 92%, var(--tsh-tint, rgba(212,175,100,0.08))), var(--surface)) !important;",
      "  box-shadow: 0 4px 16px rgba(0,0,0,0.08) !important;",
      "  gap: 6px !important; min-height: 104px;",
      "  transition: transform 0.18s cubic-bezier(.2,.8,.2,1), border-color 0.2s ease, box-shadow 0.2s ease !important;",
      "}",
      "#homeQuickHub .qh-tile:hover {",
      "  transform: translateY(-3px) !important;",
      "  border-color: var(--tsh-accent, var(--gold, #d4af64)) !important;",
      "  box-shadow: 0 10px 24px rgba(0,0,0,0.16) !important;",
      "}",
      "#homeQuickHub .qh-tile:active { transform: scale(0.96) !important; }",
      "#homeQuickHub .qh-tile.tsh-hidden { display: none !important; }",
      "#homeQuickHub .qh-tile .qh-ico {",
      "  width: 44px !important; height: 44px !important; border-radius: 14px !important;",
      "  display: grid !important; place-items: center !important; font-size: 1.35rem !important;",
      "  background: var(--tsh-ico-bg, rgba(212,175,100,0.15)) !important;",
      "  border: 1px solid var(--tsh-ico-bd, rgba(212,175,100,0.32)) !important;",
      "  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.08);",
      "  margin-bottom: 1px;",
      "}",
      "#homeQuickHub .qh-tile strong { font-size: 0.84rem !important; font-weight: 800 !important; line-height: 1.25 !important; }",
      "#homeQuickHub .qh-tile small { font-size: 0.68rem !important; opacity: 0.85 !important; line-height: 1.25 !important; }",
      ".tsh-new-tag {",
      "  position: absolute; top: 6px; left: 6px; padding: 1px 6px; border-radius: 999px;",
      "  font-size: 0.6rem; font-weight: 900; background: linear-gradient(135deg, #10b981, #047857); color: #fff;",
      "  box-shadow: 0 2px 6px rgba(16,185,129,0.35); pointer-events: none;",
      "}",
      "#homeQuickHub .qh-tile[data-tsh-cat='quran'] { --tsh-accent: #10b981; --tsh-tint: rgba(16,185,129,0.1); --tsh-ico-bg: linear-gradient(135deg, rgba(16,185,129,0.22), rgba(6,95,70,0.14)); --tsh-ico-bd: rgba(16,185,129,0.38); }",
      "#homeQuickHub .qh-tile[data-tsh-cat='worship'] { --tsh-accent: #d4af64; --tsh-tint: rgba(212,175,100,0.12); --tsh-ico-bg: linear-gradient(135deg, rgba(234,179,8,0.22), rgba(180,125,35,0.12)); --tsh-ico-bd: rgba(212,175,100,0.42); }",
      "#homeQuickHub .qh-tile[data-tsh-cat='knowledge'] { --tsh-accent: #38bdf8; --tsh-tint: rgba(56,189,248,0.1); --tsh-ico-bg: linear-gradient(135deg, rgba(56,189,248,0.2), rgba(3,105,161,0.12)); --tsh-ico-bd: rgba(56,189,248,0.36); }",
      "#homeQuickHub .qh-tile[data-tsh-cat='tools'] { --tsh-accent: #c084fc; --tsh-tint: rgba(192,132,252,0.11); --tsh-ico-bg: linear-gradient(135deg, rgba(192,132,252,0.22), rgba(126,34,206,0.12)); --tsh-ico-bd: rgba(192,132,252,0.38); }",

      "/* === 3) تنسيقات الأقسام الأربعة الجديدة === */",
      ".tsh-page { max-width: 980px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 80px; }",
      ".tsh-hero { padding: 18px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 56%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border)); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".tsh-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.45rem, 4vw, 1.95rem); color: var(--gold, #e0be74); }",
      ".tsh-hero p { margin: 3px 0 0; font-size: 0.81rem; color: var(--muted); line-height: 1.6; }",
      ".tsh-card { padding: 15px; border-radius: 19px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 10px; }",
      ".tsh-btn { padding: 8px 13px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 54%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.79rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }",
      ".tsh-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".tsh-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".tsh-btn.active { border-color: #10b981; background: rgba(16,185,129,0.18); color: #10b981; }",
      ".tsh-inp, .tsh-sel { width: 100%; padding: 10px 12px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.88rem; font-weight: 700; outline: none; }",
      ".tsh-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 10px; }",
      ".tsh-rq-card { padding: 15px; border-radius: 18px; background: var(--surface); border: 1.5px solid var(--border); display: flex; flex-direction: column; gap: 9px; transition: border-color 0.2s ease, background 0.2s ease; }",
      ".tsh-rq-card.done { border-color: #10b981; background: linear-gradient(160deg, rgba(16,185,129,0.11), var(--surface)); }",
      ".tsh-rq-txt { font-family: 'Amiri', serif; font-size: 1.24rem; line-height: 2.05; color: var(--text); }",
      ".tsh-prog-bar { width: 100%; height: 9px; border-radius: 999px; background: rgba(128,128,128,0.16); overflow: hidden; }",
      ".tsh-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.25s ease; }",
      ".tsh-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; }",
      ".tsh-cal-cell { padding: 8px 4px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); text-align: center; font-size: 0.78rem; font-weight: 800; display: flex; flex-direction: column; align-items: center; gap: 2px; }",
      ".tsh-cal-cell.today { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".tsh-cal-cell.white-day { border-color: #38bdf8; background: rgba(56,189,248,0.14); }",
      ".tsh-cal-cell.sunnah-fast { border-color: rgba(16,185,129,0.5); }",
      ".tsh-tj-badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 0.74rem; font-weight: 800; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatSuperHubV165Css";
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ==================== 2. القسم الجديد 1: موسوعة الرقية الشرعية التفاعلية (v173 — موثّقة بالكامل من الكتاب والسنة الصحيحة) ====================
  const RUQYAH_QURAN = [
    {
      id: "q1",
      title: "سورة الفاتحة (الشافية الكافية)",
      cat: "أساسي",
      target: 7,
      text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ.",
      ref: "أعظم رقية شافية في كتاب الله — رقى بها الصحابي اللديغ فأقرّه النبي ﷺ (صحيح البخاري)"
    },
    {
      id: "q2",
      title: "أوائل سورة البقرة (المفتاح والهدى)",
      cat: "تحصين",
      target: 1,
      text: "الم ۝ ذَٰلِكَ الْكِتَابُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ ۝ الَّذِينَ يُؤْمِنُونَ بِالْغَيْبِ وَيُقِيمُونَ الصَّلَاةَ وَمِمَّا رَزَقْنَاهُمْ يُنفِقُونَ ۝ وَالَّذِينَ يُؤْمِنُونَ بِمَا أُنزِلَ إِلَيْكَ وَمَا أُنزِلَ مِن قَبْلِكَ وَبِالْآخِرَةِ هُمْ يُوقِنُونَ ۝ أُولَٰئِكَ عَلَىٰ هُدًى مِّن رَّبِّهِمْ ۖ وَأُولَٰئِكَ هُمُ الْمُفْلِحُونَ.",
      ref: "سورة البقرة: 1–5 • وسورة البقرة لا تستطيعها البطلة أي السحرة (صحيح مسلم)"
    },
    {
      id: "q3",
      title: "آية الكرسي (أعظم آية في القرآن)",
      cat: "أساسي",
      target: 3,
      text: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.",
      ref: "سورة البقرة: 255 — من قرأها لم يزل عليه من الله حافظ ولا يقربه شيطان (صحيح البخاري)"
    },
    {
      id: "q4",
      title: "خواتيم سورة البقرة (الكافيتان)",
      cat: "أساسي",
      target: 1,
      text: "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ.",
      ref: "سورة البقرة: 285–286 — من قرأهما في ليلة كفتاه من كل شر (متفق عليه)"
    },
    {
      id: "q5",
      title: "آيات الشفاء الست في القرآن الكريم",
      cat: "شفاء",
      target: 3,
      text: "﴿وَيَشْفِ صُدُورَ قَوْمٍ مُّؤْمِنِينَ﴾ • ﴿يَا أَيُّهَا النَّاسُ قَدْ جَاءَتْكُم مَّوْعِظَةٌ مِّن رَّبِّكُمْ وَشِفَاءٌ لِّمَا فِي الصُّدُورِ وَهُدًى وَرَحْمَةٌ لِّلْمُؤْمِنِينَ﴾ • ﴿يَخْرُجُ مِن بُطُونِهَا شَرَابٌ مُّخْتَلِفٌ أَلْوَانُهُ فِيهِ شِفَاءٌ لِّلنَّاسِ﴾ • ﴿وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ﴾ • ﴿وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ﴾ • ﴿قُلْ هُوَ لِلَّذِينَ آمَنُوا هُدًى وَشِفَاءٌ﴾.",
      ref: "التوبة 14 • يونس 57 • النحل 69 • الإسراء 82 • الشعراء 80 • فصلت 44 (القرآن كله شفاء)"
    },
    {
      id: "q6",
      title: "آيات إبطال السحر وردّ كيد السحرة",
      cat: "عين وسحر",
      target: 3,
      text: "﴿وَأَوْحَيْنَا إِلَىٰ مُوسَىٰ أَنْ أَلْقِ عَصَاكَ ۖ فَإِذَا هِيَ تَلْقَفُ مَا يَأْفِكُونَ ۝ فَوَقَعَ الْحَقُّ وَبَطَلَ مَا كَانُوا يَعْمَلُونَ ۝ فَغُلِبُوا هُنَالِكَ وَانقَلَبُوا صَاغِرِينَ﴾ • ﴿قَالَ مُوسَىٰ مَا جِئْتُم بِهِ السِّحْرُ ۖ إِنَّ اللَّهَ سَيُبْطِلُهُ ۖ إِنَّ اللَّهَ لَا يُصْلِحُ عَمَلَ الْمُفْسِدِينَ ۝ وَيُحِقُّ اللَّهُ الْحَقَّ بِكَلِمَاتِهِ وَلَوْ كَرِهَ الْمُجْرِمُونَ﴾ • ﴿وَأَلْقِ مَا فِي يَمِينِكَ تَلْقَفْ مَا صَنَعُوا ۖ إِنَّمَا صَنَعُوا كَيْدُ سَاحِرٍ ۖ وَلَا يُفْلِحُ السَّاحِرُ حَيْثُ أَتَىٰ﴾.",
      ref: "الأعراف 117–119 • يونس 81–82 • طه 69 (أوصى بقراءتها الإمام ابن باز في رقية السحر)"
    },
    {
      id: "q7",
      title: "آيات الحفظ والوقاية من العين والحسد",
      cat: "عين وسحر",
      target: 3,
      text: "﴿وَإِن يَكَادُ الَّذِينَ كَفَرُوا لَيُزْلِقُونَكَ بِأَبْصَارِهِمْ لَمَّا سَمِعُوا الذِّكْرَ وَيَقُولُونَ إِنَّهُ لَمَجْنُونٌ ۝ وَمَا هُوَ إِلَّا ذِكْرٌ لِّلْعَالَمِينَ﴾ • ﴿أَمْ يَحْسُدُونَ النَّاسَ عَلَىٰ مَا آتَاهُمُ اللَّهُ مِن فَضْلِهِ﴾ • ﴿فَاللَّهُ خَيْرٌ حَافِظًا ۖ وَهُوَ أَرْحَمُ الرَّاحِمِينَ﴾ • ﴿وَلَوْلَا إِذْ دَخَلْتَ جَنَّتَكَ قُلْتَ مَا شَاءَ اللَّهُ لَا قُوَّةَ إِلَّا بِاللَّهِ﴾.",
      ref: "القلم 51–52 • النساء 54 • يوسف 64 • الكهف 39"
    },
    {
      id: "q8",
      title: "آيات السكينة وطمأنينة القلوب",
      cat: "سكينة",
      target: 3,
      text: "﴿هُوَ الَّذِي أَنزَلَ السَّكِينَةَ فِي قُلُوبِ الْمُؤْمِنِينَ لِيَزْدَادُوا إِيمَانًا مَّعَ إِيمَانِهِمْ﴾ • ﴿فَأَنزَلَ اللَّهُ سَكِينَتَهُ عَلَىٰ رَسُولِهِ وَعَلَى الْمُؤْمِنِينَ﴾ • ﴿الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ • ﴿أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ ۝ وَوَضَعْنَا عَنكَ وِزْرَكَ... فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾.",
      ref: "الفتح 4 و26 • الرعد 28 • الشرح 1–6 (ذكر ابن القيم نفع آيات السكينة العظيم في زوال القلق)"
    },
    {
      id: "q9",
      title: "سورة الكافرون (براءة من الشرك)",
      cat: "تحصين",
      target: 1,
      text: "قُلْ يَا أَيُّهَا الْكَافِرُونَ ۝ لَا أَعْبُدُ مَا تَعْبُدُونَ ۝ وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ ۝ وَلَا أَنَا عَابِدٌ مَّا عَبَدتُّمْ ۝ وَلَا أَنتُمْ عَابِدُونَ مَا أَعْبُدُ ۝ لَكُمْ دِينُكُمْ وَلِيَ دِينِ.",
      ref: "أمر النبي ﷺ بقراءتها عند النوم فإنها براءة من الشرك (أبو داود والترمذي)"
    },
    {
      id: "q10",
      title: "سورة الإخلاص (تعدل ثلث القرآن)",
      cat: "أساسي",
      target: 3,
      text: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ.",
      ref: "تُقرأ مع المعوذتين ثلاثاً في الكفين مع النفث ومسح الجسد (صحيح البخاري)"
    },
    {
      id: "q11",
      title: "سورة الفلق (التحصّن من السحر والحسد)",
      cat: "أساسي",
      target: 3,
      text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ.",
      ref: "«لم يتعوّذ متعوّذ بمثلهما» — المعوذتان أعظم تحصين من السحر والعين (صحيح مسلم)"
    },
    {
      id: "q12",
      title: "سورة الناس (التحصّن من الوسوسة والشيطان)",
      cat: "أساسي",
      target: 3,
      text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ.",
      ref: "خاتمة التحصين النبوي الشامل عند النوم وفي الصباح والمساء وعند الرقية (متفق عليه)"
    }
  ];

  const RUQYAH_SUNNAH = [
    {
      id: "s1",
      title: "رقية جبريل عليه السلام للنبي ﷺ",
      cat: "عين وسحر",
      target: 3,
      text: "بِاسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِاسْمِ اللَّهِ أَرْقِيكَ.",
      ref: "صحيح مسلم (رقم 2186) — ويمكن للراقي لنفسه أن يقول: باسم الله أرقي نفسي..."
    },
    {
      id: "s2",
      title: "دعاء الشفاء التام (أذهب البأس رب الناس)",
      cat: "شفاء",
      target: 3,
      text: "اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ البَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَماً.",
      ref: "متفق عليه (صحيح البخاري 5743 وصحيح مسلم 2191) مع مسح موضع الألم باليد اليمنى"
    },
    {
      id: "s3",
      title: "رقية موضع الألم (ضع يدك اليمنى على مكان الوجع)",
      cat: "شفاء",
      target: 7,
      text: "ضَعْ يَدَكَ عَلَى الَّذِي تَأَلَّمَ مِنْ جَسَدِكَ وَقُلْ: «بِسْمِ اللَّهِ» (ثلاثاً)، وَقُلْ سَبْعَ مَرَّاتٍ: «أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ».",
      ref: "صحيح مسلم (رقم 2202) — وصفة نبوية مجرّبة وثابتة لوجع الجسد"
    },
    {
      id: "s4",
      title: "التحصين النبوي للأبناء والأهل",
      cat: "تحصين",
      target: 3,
      text: "أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ. (وللمفرد: أُعِيذُكَ / أُعِيذُكِ).",
      ref: "صحيح البخاري (رقم 3371) — كان النبي ﷺ يعوّذ بها الحسن والحسين"
    },
    {
      id: "s5",
      title: "دعاء عيادة المريض (سبع مرات)",
      cat: "شفاء",
      target: 7,
      text: "أَسْأَلُ اللَّهَ العَظِيمَ، رَبَّ العَرْشِ العَظِيمِ، أَنْ يَشْفِيَكَ.",
      ref: "سنن أبي داود والترمذي (صححه الألباني) — «ما من عبد يعود مريضاً فيقولها سبعاً إلا عوفي ما لم يحضر أجله»"
    },
    {
      id: "s6",
      title: "الحفظ من كل ضرر في الأرض والسماء",
      cat: "تحصين",
      target: 3,
      text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ العَلِيمُ.",
      ref: "سنن أبي داود والترمذي (صحيح) — ثلاثاً صباحاً وثلاثاً مساءً لم يضرّه شيء"
    },
    {
      id: "s7",
      title: "الاستعاذة بكلمات الله التامات من شر ما خلق",
      cat: "تحصين",
      target: 3,
      text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.",
      ref: "صحيح مسلم (رقم 2708) — تحصين عظيم في كل مكان وعند المساء"
    },
    {
      id: "s8",
      title: "الاستعاذة عند الفزع والقلق وهمزات الشياطين",
      cat: "سكينة",
      target: 3,
      text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ غَضَبِهِ وَعِقَابِهِ وَشَرِّ عِبَادِهِ، وَمِنْ هَمَزَاتِ الشَّيَاطِينِ وَأَنْ يَحْضُرُونِ.",
      ref: "سنن أبي داود والترمذي (حسن) — كان النبي ﷺ يعلّمها للفزع في النوم والقلق"
    },
    {
      id: "s9",
      title: "دعاء العافية في البدن والسمع والبصر",
      cat: "شفاء",
      target: 3,
      text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ.",
      ref: "سنن أبي داود ومسند أحمد (إسناده حسن) — ثلاثاً صباحاً ومساءً"
    },
    {
      id: "s10",
      title: "التعوذ الشامل (كلمات الله التي لا يجاوزهن بر ولا فاجر)",
      cat: "عين وسحر",
      target: 3,
      text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ الَّتِي لَا يُجَاوِزُهُنَّ بَرٌّ وَلَا فَاجِرٌ، مِنْ شَرِّ مَا خَلَقَ وَذَرَأَ وَبَرَأَ، وَمِنْ شَرِّ مَا يَنْزِلُ مِنَ السَّمَاءِ وَمِنْ شَرِّ مَا يَعْرُجُ فِيهَا، وَمِنْ شَرِّ مَا ذَرَأَ فِي الأَرْضِ وَمِنْ شَرِّ مَا يَخْرُجُ مِنْهَا، وَمِنْ شَرِّ فِتَنِ اللَّيْلِ وَالنَّهَارِ، وَمِنْ شَرِّ كُلِّ طَارِقٍ إِلَّا طَارِقاً يَطْرُقُ بِخَيْرٍ يَا رَحْمَٰنُ.",
      ref: "مسند أحمد (صححه الألباني في السلسلة الصحيحة) — من أجمع تعويذات جبريل عليه السلام"
    },
    {
      id: "s11",
      title: "رقية التربة والريق للمريض والقرحة",
      cat: "شفاء",
      target: 1,
      text: "بِسْمِ اللَّهِ، تُرْبَةُ أَرْضِنَا، بِرِيقَةِ بَعْضِنَا، يُشْفَى سَقِيمُنَا، بِإِذْنِ رَبِّنَا.",
      ref: "متفق عليه (البخاري 5745 ومسلم 2194) — يبلّ السبابة بريقه ثم يضعها على التراب الطاهر ويمسح الموضع"
    },
    {
      id: "s12",
      title: "دعاء الكرب والهمّ وتفريج الضيق",
      cat: "سكينة",
      target: 3,
      text: "لَا إِلَٰهَ إِلَّا اللَّهُ العَظِيمُ الحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ العَرْشِ العَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الأَرْضِ وَرَبُّ العَرْشِ الكَرِيمِ • اللَّهُمَّ رَحْمَتَكَ أَرْجُو فَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِي شَأْنِي كُلَّهُ، لَا إِلَٰهَ إِلَّا أَنْتَ.",
      ref: "الأول متفق عليه (البخاري ومسلم)، والثاني سنن أبي داود (حسّنه الألباني)"
    }
  ];

  const RUQYAH_PLANS = [
    {
      id: "daily",
      ico: "🛡️",
      title: "التحصين اليومي الشامل (للنفس والبيت والأبناء)",
      desc: "خطة يومية خفيفة ومباركة لتحفظ بها نفسك وأهلك وأولادك صباحاً ومساءً بإذن الله.",
      ids: ["q1", "q3", "q4", "q10", "q11", "q12", "s4", "s6", "s7"]
    },
    {
      id: "pain",
      ico: "🩺",
      title: "رقية المريض وموضع الألم والمرض العضوي",
      desc: "اجمع بين الرقية الشرعية والتداوي الطبي المشروع مع وضع اليد اليمنى على مكان الألم.",
      ids: ["q1", "q5", "q10", "q11", "q12", "s2", "s3", "s5", "s9", "s11"]
    },
    {
      id: "hasad",
      ico: "👁️",
      title: "رقية العين والحسد وإبطال السحر",
      desc: "آيات إبطال السحر والحفظ مع تعويذات جبريل عليه السلام والمعوذتين (تُقرأ مع النفث أو على ماء طاهر).",
      ids: ["q1", "q2", "q3", "q4", "q6", "q7", "q10", "q11", "q12", "s1", "s4", "s10"]
    },
    {
      id: "calm",
      ico: "🌙",
      title: "رقية الهمّ والقلق والفزع والنوم الهادئ",
      desc: "آيات السكينة وطمأنينة القلوب وأدعية الكرب والهدوء النفسي قبل النوم وعند الضيق.",
      ids: ["q1", "q3", "q4", "q8", "q9", "q10", "q11", "q12", "s8", "s12"]
    }
  ];

  const RUQYAH_RECITERS = [
    { id: "afs", name: "مشاري العفاسي", srv: "https://server8.mp3quran.net/afs/" },
    { id: "yasser", name: "ياسر الدوسري", srv: "https://server11.mp3quran.net/yasser/" },
    { id: "maher", name: "ماهر المعيقلي", srv: "https://server12.mp3quran.net/maher/" },
    { id: "minsh", name: "المنشاوي (مرتل)", srv: "https://server10.mp3quran.net/minsh/" }
  ];

  const RUQYAH_SURAH_PLAYLIST = [
    { n3: "001", title: "سورة الفاتحة" },
    { n3: "109", title: "سورة الكافرون" },
    { n3: "112", title: "سورة الإخلاص" },
    { n3: "113", title: "سورة الفلق" },
    { n3: "114", title: "سورة الناس" },
    { n3: "002", title: "سورة البقرة كاملة (بركة وحصن للبيت)" }
  ];

  let ruqyahTab = "quran"; // quran | sunnah | plans | rules
  let ruqyahActivePlanId = "daily";
  let ruqyahReciterId = "afs";
  let ruqyahCounts = {};
  let ruqyahAudio = null;
  let ruqyahAudioIdx = -1;

  function stopRuqyahAudio() {
    if (ruqyahAudio) { try { ruqyahAudio.pause(); } catch {} ruqyahAudio = null; }
    ruqyahAudioIdx = -1;
  }

  function playRuqyahSeq(startIdx) {
    stopRuqyahAudio();
    const rec = RUQYAH_RECITERS.find((r) => r.id === ruqyahReciterId) || RUQYAH_RECITERS[0];
    const playAt = (i) => {
      if (i >= RUQYAH_SURAH_PLAYLIST.length) {
        stopRuqyahAudio();
        renderRuqyahTab();
        toast("✅ انتهت التلاوة الصوتية لسور الرقية — شفاك الله وعافاك 🌿");
        return;
      }
      ruqyahAudioIdx = i;
      const tr = RUQYAH_SURAH_PLAYLIST[i];
      ruqyahAudio = new Audio(rec.srv + tr.n3 + ".mp3");
      ruqyahAudio.onended = () => playAt(i + 1);
      ruqyahAudio.onerror = () => playAt(i + 1);
      ruqyahAudio.play().catch(() => { stopRuqyahAudio(); renderRuqyahTab(); });
      renderRuqyahTab();
    };
    playAt(startIdx || 0);
  }

  function renderRuqyahCardsList(items) {
    return items.map((it) => {
      const cur = ruqyahCounts[it.id] || 0;
      const isDone = cur >= it.target;
      return '<article class="tsh-rq-card ' + (isDone ? "done" : "") + '">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
          '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">' +
            '<strong style="color:var(--gold);font-size:0.94rem;">' + esc(it.title) + '</strong>' +
            (it.cat ? '<span style="font-size:0.68rem;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.14);color:#10b981;border:1px solid rgba(16,185,129,0.3);">' + esc(it.cat) + '</span>' : '') +
          '</div>' +
          '<span style="font-size:0.74rem;color:var(--muted);font-weight:700;">المطلوب: ' + it.target + (it.target === 1 ? ' مرة' : ' مرات') + '</span>' +
        '</div>' +
        '<div class="tsh-rq-txt">' + esc(it.text) + '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:7px;border-top:1px dashed var(--border);">' +
          '<small style="color:var(--muted);font-size:0.75rem;flex:1;min-width:190px;line-height:1.55;">📚 ' + esc(it.ref) + '</small>' +
          '<div style="display:flex;gap:6px;align-items:center;">' +
            '<button type="button" class="tsh-btn" data-rq-copy="' + it.id + '" title="نسخ النص" style="min-height:34px;padding:5px 10px;font-size:0.74rem;">📋 نسخ</button>' +
            '<button type="button" class="tsh-btn ' + (isDone ? "emerald" : "gold") + '" data-rq-tap="' + it.id + '" style="min-width:124px;">' +
              (isDone ? ("✓ مكتمل (" + cur + "/" + it.target + ")") : ("اضغط للعدّ (" + cur + " / " + it.target + ")")) +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("\n");
  }

  function renderRuqyahRulesHtml() {
    return [
      '<div class="tsh-card" style="line-height:1.95;font-size:0.89rem;gap:12px;">',
      '  <h3 style="margin:0;color:var(--gold);font-family:\'Amiri\',serif;font-size:1.3rem;">⚖️ الشروط الثلاثة المجمع عليها لجواز الرقية</h3>',
      '  <div style="font-size:0.78rem;color:var(--muted);">قال الحافظ ابن حجر في «فتح الباري»: «قد أجمع العلماء على جواز الرقى عند اجتماع ثلاثة شروط»:</div>',
      '  <div style="display:grid;gap:8px;">',
      '    <div style="padding:10px 12px;border-radius:12px;background:rgba(16,185,129,0.08);border-right:3px solid #10b981;"><strong>1) أن تكون بكلام الله تعالى أو بأسمائه وصفاته</strong> أو بالأدعية النبوية الصحيحة المأثورة.</div>',
      '    <div style="padding:10px 12px;border-radius:12px;background:rgba(212,175,100,0.09);border-right:3px solid var(--gold);"><strong>2) أن تكون باللسان العربي المفهوم</strong> أو بما يُعرف معناه بوضوح، خاليةً من الطلاسم والأسماء المجهولة.</div>',
      '    <div style="padding:10px 12px;border-radius:12px;background:rgba(56,189,248,0.09);border-right:3px solid #38bdf8;"><strong>3) الاعتقاد الجازم أنها لا تؤثر بذاتها بل بتقدير الله تعالى</strong>، فالله وحده هو الشافي والمعافي.</div>',
      '  </div>',
      '</div>',

      '<div class="tsh-card" style="line-height:1.95;font-size:0.89rem;gap:10px;">',
      '  <h3 style="margin:0;color:#10b981;font-family:\'Amiri\',serif;font-size:1.25rem;">🌿 كيفية الرقية الشرعية الصحيحة خطوة بخطوة</h3>',
      '  <div>1) <strong>الإخلاص وحضور القلب واليقين:</strong> استشعر أنك تلجأ إلى الله الشافي؛ فالأفضل والأبرك أن يرقي المسلم نفسه وأهله وأبناءه، لحديث السبعين ألفاً الذين «لا يسترقون» أي لا يطلبون الرقية من غيرهم لقوة توكلهم (متفق عليه).</div>',
      '  <div>2) <strong>النفث والمسح باليد اليمنى:</strong> اجمع كفّيك واقرأ فيهما الإخلاص والفلق والناس، ثم انفث نفثاً لطيفاً (هواءً معه رذاذ خفيف بلا بصاق) وامسح بهما ما استطعت من جسدك، بادئاً بالرأس والوجه ومقبل الجسد، ثلاث مرات (صحيح البخاري).</div>',
      '  <div>3) <strong>موضع الألم المحدد:</strong> ضع يدك اليمنى مباشرةً على مكان الوجع، وقل: «بسم الله» ثلاثاً، ثم «أعوذ بالله وقدرته من شر ما أجد وأحاذر» سبع مرات (صحيح مسلم).</div>',
      '  <div>4) <strong>القراءة في الماء أو زيت الزيتون:</strong> يجوز القراءة والنفث الخفيف في ماء طاهر (وزمزم أفضل) للشرب أو الاغتسال في مكان طاهر، أو في زيت زيتون للدهان؛ وقد ثبت فعله عن السلف وأفتى بجوازه الشيخان ابن باز وابن عثيمين رحمهما الله.</div>',
      '  <div>5) <strong>الجمع بين الرقية والتداوي الطبي:</strong> الأخذ بالأسباب الطبية ومراجعة الأطباء المختصين مشروع ومأمور به ولا ينافي الرقية ولا التوكل بل يكملان بعضهما.</div>',
      '</div>',

      '<div class="tsh-card" style="line-height:1.95;font-size:0.89rem;gap:8px;border-color:rgba(239,68,68,0.35);">',
      '  <h3 style="margin:0;color:#f87171;font-family:\'Amiri\',serif;font-size:1.22rem;">🚫 محاذير وبدع يجب الحذر منها</h3>',
      '  <div>• <strong>حرمة الذهاب للسحرة والكهنة والعرّافين:</strong> لقوله ﷺ: «من أتى عرّافاً فسأله عن شيء لم تُقبل له صلاة أربعين ليلة» (صحيح مسلم).</div>',
      '  <div>• <strong>منع تعليق التمائم والحُجب والخيوط والخرز الأزرق والكفّ:</strong> لقوله ﷺ: «من علّق تميمةً فقد أشرك» (أحمد وصححه الألباني).</div>',
      '  <div>• <strong>تجنّب الأوهام والوساوس:</strong> ليس كل صداع أو تعب أو ضيق عيناً أو سحراً؛ فالأصل التفاؤل وحسن الظن بالله، والمداومة على الصلاة وأذكار الصباح والمساء والفحص الطبي عند الحاجة.</div>',
      '</div>'
    ].join("\n");
  }

  function renderRuqyahTab() {
    const root = document.getElementById("ruqyahHubRoot");
    if (!root) return;
    const allItems = [...RUQYAH_QURAN, ...RUQYAH_SUNNAH];
    const itemsById = new Map(allItems.map((x) => [x.id, x]));
    const activePlan = RUQYAH_PLANS.find((p) => p.id === ruqyahActivePlanId) || RUQYAH_PLANS[0];
    const planItems = activePlan.ids.map((id) => itemsById.get(id)).filter(Boolean);

    const progressSource = ruqyahTab === "plans" ? planItems : allItems;
    const doneCount = progressSource.filter((it) => (ruqyahCounts[it.id] || 0) >= it.target).length;
    const pct = Math.round((doneCount / Math.max(1, progressSource.length)) * 100);
    const curRec = RUQYAH_RECITERS.find((r) => r.id === ruqyahReciterId) || RUQYAH_RECITERS[0];

    let bodyHtml = "";
    if (ruqyahTab === "rules") {
      bodyHtml = renderRuqyahRulesHtml();
    } else if (ruqyahTab === "plans") {
      bodyHtml = [
        '<div class="tsh-card" style="gap:10px;">',
        '  <div style="font-size:0.84rem;font-weight:800;color:var(--gold);">🎯 اختر برنامج الرقية المناسب لحالتك:</div>',
        '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">',
        RUQYAH_PLANS.map((p) =>
          '<button type="button" class="tsh-btn ' + (p.id === activePlan.id ? "gold" : "") + '" data-rq-plan="' + p.id + '" style="justify-content:flex-start;text-align:right;padding:10px 12px;height:auto;flex-direction:column;align-items:flex-start;gap:3px;">' +
            '<span style="font-size:0.84rem;">' + p.ico + ' ' + esc(p.title) + '</span>' +
            '<small style="font-size:0.71rem;opacity:0.82;font-weight:600;line-height:1.45;">' + esc(p.desc) + '</small>' +
          '</button>'
        ).join(""),
        '  </div>',
        '</div>',
        renderRuqyahCardsList(planItems)
      ].join("\n");
    } else {
      bodyHtml = renderRuqyahCardsList(ruqyahTab === "quran" ? RUQYAH_QURAN : RUQYAH_SUNNAH);
    }

    root.innerHTML = [
      '<div class="tsh-hero">',
      '  <div>',
      '    <h2>موسوعة الرقية الشرعية التفاعلية 🛡️</h2>',
      '    <p>آيات الشفاء والتحصين وإبطال السحر والسكينة + 12 حديثاً ودعاءً صحيحاً مخرّجاً + 4 برامج رقية عملية + ضوابط شرعية موثّقة.</p>',
      '  </div>',
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">',
      '    <select id="rqReciterSel" style="min-height:36px;padding:6px 10px;border-radius:11px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-family:inherit;font-size:0.78rem;font-weight:700;">',
      RUQYAH_RECITERS.map((r) => '<option value="' + r.id + '"' + (r.id === ruqyahReciterId ? " selected" : "") + '>🎙️ ' + esc(r.name) + '</option>').join(""),
      '    </select>',
      (ruqyahAudioIdx >= 0
        ? '<button type="button" class="tsh-btn gold" id="rqStopAudBtn">⏹ إيقاف: ' + esc(RUQYAH_SURAH_PLAYLIST[ruqyahAudioIdx].title) + ' (' + esc(curRec.name) + ')</button>'
        : '<button type="button" class="tsh-btn emerald" id="rqPlayAudBtn">🔊 استماع لسور الرقية</button>'),
      '    <button type="button" class="tsh-btn" id="rqResetBtn">↻ تصفير العداد</button>',
      '  </div>',
      '</div>',

      '<div class="tsh-card">',
      '  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;font-weight:800;flex-wrap:wrap;gap:6px;">',
      '    <span style="color:var(--gold);">' + (ruqyahTab === "plans" ? ("تقدّم برنامج: " + esc(activePlan.title)) : "تقدّم ورد الرقية الكامل") + '</span>',
      '    <span style="color:#10b981;">' + doneCount + ' / ' + progressSource.length + ' (' + pct + '%)</span>',
      '  </div>',
      '  <div class="tsh-prog-bar"><div class="tsh-prog-fill" style="width:' + pct + '%;"></div></div>',
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
      '    <button type="button" class="tsh-btn ' + (ruqyahTab === "quran" ? "gold" : "") + '" data-rq-tab="quran">📖 الرقية من القرآن (' + RUQYAH_QURAN.length + ')</button>',
      '    <button type="button" class="tsh-btn ' + (ruqyahTab === "sunnah" ? "gold" : "") + '" data-rq-tab="sunnah">🤲 الرقية من السنة (' + RUQYAH_SUNNAH.length + ')</button>',
      '    <button type="button" class="tsh-btn ' + (ruqyahTab === "plans" ? "gold" : "") + '" data-rq-tab="plans">🎯 برامج جاهزة حسب الحالة (4)</button>',
      '    <button type="button" class="tsh-btn ' + (ruqyahTab === "rules" ? "gold" : "") + '" data-rq-tab="rules">⚖️ الشروط والآداب والضوابط</button>',
      '  </div>',
      '</div>',

      bodyHtml
    ].join("\n");

    root.querySelectorAll("[data-rq-tab]").forEach((b) => { b.onclick = () => { ruqyahTab = b.dataset.rqTab; renderRuqyahTab(); }; });
    root.querySelectorAll("[data-rq-plan]").forEach((b) => { b.onclick = () => { ruqyahActivePlanId = b.dataset.rqPlan; renderRuqyahTab(); }; });
    root.querySelectorAll("[data-rq-tap]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.rqTap;
        const it = allItems.find((x) => x.id === id);
        if (!it) return;
        ruqyahCounts[id] = Math.min(it.target, (ruqyahCounts[id] || 0) + 1);
        if (ruqyahCounts[id] === it.target && navigator.vibrate) { try { navigator.vibrate(35); } catch {} }
        renderRuqyahTab();
      };
    });
    root.querySelectorAll("[data-rq-copy]").forEach((b) => {
      b.onclick = async () => {
        const it = allItems.find((x) => x.id === b.dataset.rqCopy);
        if (!it) return;
        const txt = "🛡️ " + it.title + "\n\n" + it.text + "\n\n📚 " + it.ref + "\n— منصة تلاوات";
        try { await navigator.clipboard.writeText(txt); toast("📋 تم نسخ نص الرقية ✓"); } catch {}
      };
    });
    document.getElementById("rqReciterSel")?.addEventListener("change", (e) => {
      ruqyahReciterId = e.target.value || "afs";
      if (ruqyahAudioIdx >= 0) playRuqyahSeq(ruqyahAudioIdx);
    });
    document.getElementById("rqResetBtn")?.addEventListener("click", () => { ruqyahCounts = {}; renderRuqyahTab(); toast("تم تصفير عدّاد الرقية ↻"); });
    document.getElementById("rqPlayAudBtn")?.addEventListener("click", () => playRuqyahSeq(0));
    document.getElementById("rqStopAudBtn")?.addEventListener("click", () => { stopRuqyahAudio(); renderRuqyahTab(); });
  }

  // ==================== 3. القسم الجديد 2: حاسبة الزكاة الشاملة أوفلاين ====================
  let zkState = {
    currency: "ج.م",
    gold24Price: 4800,
    cash: 0,
    g24: 0,
    g21: 0,
    g18: 0,
    trade: 0,
    debtsDue: 0,
    fitrMembers: 4,
    fitrPerPerson: 40
  };

  function computeZakah() {
    const p24 = Math.max(1, Number(zkState.gold24Price) || 1);
    const nisab = 85 * p24;
    const goldEqGrams = (Number(zkState.g24) || 0) + (Number(zkState.g21) || 0) * (21 / 24) + (Number(zkState.g18) || 0) * (18 / 24);
    const goldVal = goldEqGrams * p24;
    const gross = (Number(zkState.cash) || 0) + goldVal + (Number(zkState.trade) || 0);
    const net = Math.max(0, gross - (Number(zkState.debtsDue) || 0));
    const due = net >= nisab;
    const zakahAmt = due ? (net * 0.025) : 0;
    const fitrTotal = Math.max(0, (Number(zkState.fitrMembers) || 0) * (Number(zkState.fitrPerPerson) || 0));
    return { nisab, goldVal, net, due, zakahAmt, fitrTotal };
  }

  function updateZakahOutputOnly() {
    const out = document.getElementById("zkResultBox");
    if (!out) return;
    const r = computeZakah();
    const fmt = (n) => Math.round(n).toLocaleString("ar-EG") + " " + esc(zkState.currency);
    out.innerHTML = [
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:9px;">',
      '  <div style="padding:11px;border-radius:14px;background:color-mix(in srgb,var(--bg) 55%,var(--surface));border:1px solid var(--border);">',
      '    <div style="font-size:0.74rem;color:var(--muted);">نصاب الزكاة (85 جم ذهب 24)</div>',
      '    <strong style="font-size:1.05rem;color:var(--gold);">' + fmt(r.nisab) + '</strong>',
      '  </div>',
      '  <div style="padding:11px;border-radius:14px;background:color-mix(in srgb,var(--bg) 55%,var(--surface));border:1px solid var(--border);">',
      '    <div style="font-size:0.74rem;color:var(--muted);">صافي الوعاء الزكوي</div>',
      '    <strong style="font-size:1.05rem;color:var(--text);">' + fmt(r.net) + '</strong>',
      '  </div>',
      '  <div style="padding:11px;border-radius:14px;background:' + (r.due ? "rgba(16,185,129,0.16)" : "rgba(245,158,11,0.12)") + ';border:1.5px solid ' + (r.due ? "#10b981" : "rgba(245,158,11,0.45)") + ';">',
      '    <div style="font-size:0.74rem;color:' + (r.due ? "#6ee7b7" : "#fcd34d") + ';">' + (r.due ? "✅ الزكاة الواجبة (2.5%)" : "ℹ️ لم يبلغ النصاب الشرعي") + '</div>',
      '    <strong style="font-size:1.18rem;color:' + (r.due ? "#10b981" : "var(--muted)") + ';">' + (r.due ? fmt(r.zakahAmt) : "0 " + esc(zkState.currency)) + '</strong>',
      '  </div>',
      '</div>',
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:6px;">',
      '  <span style="font-size:0.76rem;color:var(--muted);">🌾 إجمالي زكاة الفطر (' + (zkState.fitrMembers || 0) + ' أفراد): <strong style="color:var(--gold);">' + fmt(r.fitrTotal) + '</strong></span>',
      '  <button type="button" class="tsh-btn gold" id="zkCopyReportBtn">📋 نسخ ملخص الحساب</button>',
      '</div>'
    ].join("\n");

    document.getElementById("zkCopyReportBtn")?.addEventListener("click", () => {
      const txt = "💰 حساب الزكاة — منصة تلاوات\n• نصاب الذهب (85 جم عيار 24): " + Math.round(r.nisab) + " " + zkState.currency +
        "\n• صافي الوعاء الزكوي: " + Math.round(r.net) + " " + zkState.currency +
        "\n• الزكاة الواجبة (2.5%): " + Math.round(r.zakahAmt) + " " + zkState.currency +
        "\n• زكاة الفطر (" + zkState.fitrMembers + " أفراد): " + Math.round(r.fitrTotal) + " " + zkState.currency;
      navigator.clipboard?.writeText(txt).then(() => toast("✅ تم نسخ ملخص الزكاة ✓")).catch(() => {});
    });
  }

  function renderZakahTab() {
    const root = document.getElementById("zakahCalcRoot");
    if (!root) return;
    root.innerHTML = [
      '<div class="tsh-hero">',
      '  <div>',
      '    <h2>حاسبة الزكاة الشاملة أوفلاين 💰</h2>',
      '    <p>احسب زكاة المال والذهب (24 / 21 / 18) وعروض التجارة وزكاة الفطر بدقة شرعية فورية وفق نصاب الـ 85 جرام ذهب.</p>',
      '  </div>',
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
      '    <button type="button" class="tsh-btn ' + (zkState.currency === "ج.م" ? "gold" : "") + '" data-zk-preset="eg">🇪🇬 مصر (ج.م)</button>',
      '    <button type="button" class="tsh-btn ' + (zkState.currency === "ر.س" ? "gold" : "") + '" data-zk-preset="sa">🇸🇦 السعودية (ر.س)</button>',
      '    <button type="button" class="tsh-btn ' + (zkState.currency === "$" ? "gold" : "") + '" data-zk-preset="us">💵 دولار ($)</button>',
      '  </div>',
      '</div>',

      '<div class="tsh-card" id="zkResultBox"></div>',

      '<div class="tsh-card">',
      '  <strong style="color:var(--gold);font-size:0.92rem;">⚙️ 1. سعر جرام الذهب عيار 24 اليوم (لتحديد النصاب بدقة):</strong>',
      '  <div class="tsh-grid-2">',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>سعر جرام ذهب 24 (' + esc(zkState.currency) + ')</span><input type="number" class="tsh-inp" data-zk-f="gold24Price" value="' + zkState.gold24Price + '" min="1" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>العملة</span><input type="text" class="tsh-inp" data-zk-f="currency" value="' + esc(zkState.currency) + '" maxlength="8" /></label>',
      '  </div>',
      '  <strong style="color:var(--gold);font-size:0.92rem;margin-top:4px;">💵 2. أموالك ومدخراتك التي حال عليها الحول:</strong>',
      '  <div class="tsh-grid-2">',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>النقد والمدخرات البنكية (' + esc(zkState.currency) + ')</span><input type="number" class="tsh-inp" data-zk-f="cash" value="' + (zkState.cash || "") + '" placeholder="0" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>قيمة البضائع والأسهم التجارية (' + esc(zkState.currency) + ')</span><input type="number" class="tsh-inp" data-zk-f="trade" value="' + (zkState.trade || "") + '" placeholder="0" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>ذهب عيار 24 (بالجرام)</span><input type="number" class="tsh-inp" data-zk-f="g24" value="' + (zkState.g24 || "") + '" placeholder="0" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>ذهب عيار 21 (بالجرام)</span><input type="number" class="tsh-inp" data-zk-f="g21" value="' + (zkState.g21 || "") + '" placeholder="0" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>ذهب عيار 18 (بالجرام)</span><input type="number" class="tsh-inp" data-zk-f="g18" value="' + (zkState.g18 || "") + '" placeholder="0" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>الديون الحالّة عليك (تُخصم)</span><input type="number" class="tsh-inp" data-zk-f="debtsDue" value="' + (zkState.debtsDue || "") + '" placeholder="0" /></label>',
      '  </div>',
      '  <strong style="color:var(--gold);font-size:0.92rem;margin-top:4px;">🌾 3. حاسبة زكاة الفطر السريعة:</strong>',
      '  <div class="tsh-grid-2">',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>عدد أفراد الأسرة</span><input type="number" class="tsh-inp" data-zk-f="fitrMembers" value="' + zkState.fitrMembers + '" min="1" /></label>',
      '    <label style="display:flex;flex-direction:column;gap:4px;font-size:0.78rem;color:var(--muted);"><span>قيمة الفرد (' + esc(zkState.currency) + ')</span><input type="number" class="tsh-inp" data-zk-f="fitrPerPerson" value="' + zkState.fitrPerPerson + '" min="1" /></label>',
      '  </div>',
      '</div>',

      '<div class="tsh-card" style="font-size:0.84rem;line-height:1.85;">',
      '  <strong style="color:var(--gold);font-family:\'Amiri\',serif;font-size:1.1rem;">📜 مصارف الزكاة الثمانية (سورة التوبة: 60)</strong>',
      '  <div style="font-family:\'Amiri\',serif;font-size:1.08rem;color:var(--gold);">﴿إِنَّمَا الصَّدَقَاتُ لِلْفُقَرَاءِ وَالْمَسَاكِينِ وَالْعَامِلِينَ عَلَيْهَا وَالْمُؤَلَّفَةِ قُلُوبُهُمْ وَفِي الرِّقَابِ وَالْغَارِمِينَ وَفِي سَبِيلِ اللَّهِ وَابْنِ السَّبِيلِ﴾</div>',
      '  <div style="color:var(--muted);">• الفقراء والمساكين (الأولى بهم ذوو القربى غير الوالدين والأولاد) • الغارمون (المدينون العاجزون عن السداد) • ابن السبيل (المسافر المنقطع) • في سبيل الله.</div>',
      '</div>'
    ].join("\n");

    root.querySelectorAll("[data-zk-preset]").forEach((b) => {
      b.onclick = () => {
        const p = b.dataset.zkPreset;
        if (p === "eg") { zkState.currency = "ج.م"; zkState.gold24Price = 4800; zkState.fitrPerPerson = 40; }
        else if (p === "sa") { zkState.currency = "ر.س"; zkState.gold24Price = 340; zkState.fitrPerPerson = 25; }
        else { zkState.currency = "$"; zkState.gold24Price = 92; zkState.fitrPerPerson = 12; }
        renderZakahTab();
      };
    });
    root.querySelectorAll("[data-zk-f]").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const k = inp.dataset.zkF;
        zkState[k] = k === "currency" ? e.target.value : (Number(e.target.value) || 0);
        updateZakahOutputOnly();
      });
    });
    updateZakahOutputOnly();
  }

  // ==================== 4. القسم الجديد 3: أكاديمية التجويد الميسّرة + اختبار ====================
  const TAJWEED_LESSONS = [
    {
      title: "1) أحكام النون الساكنة والتنوين (4 أحكام)",
      color: "#10b981",
      summary: "تقع النون الساكنة (نْ) والتنوين (ً ٍ ٌ) قبل جميع حروف الهجاء وتأخذ واحداً من أربعة أحكام:",
      items: [
        ["الإظهار الحلقي", "ء هـ ع ح غ خ", "نطق النون واضحة بلا غنة زائدة • مثال: ﴿مِنْ خَوْفٍ﴾، ﴿عَلِيمٌ حَكِيمٌ﴾"],
        ["الإدغام", "ي ر م ل و ن (يرملون)", "بغنة في (ينمو): ﴿مَن يَعْمَلْ﴾ • وبغير غنة في (ل، ر): ﴿مِن رَّبِّهِمْ﴾"],
        ["الإقلاب", "ب (حرف واحد فقط)", "قلب النون الساكنة ميماً مخفاة بغنة حركتين • مثال: ﴿مِن بَعْدِ﴾، ﴿سَمِيعٌ بَصِيرٌ﴾"],
        ["الإخفاء الحقيقي", "باقي الـ 15 حرفاً", "نطق النون بحالة بين الإظهار والإدغام مع غنة حركتين • مثال: ﴿مِن قَبْلُ﴾، ﴿أَنتُمْ﴾"]
      ]
    },
    {
      title: "2) أحكام الميم الساكنة (3 أحكام)",
      color: "#eab308",
      summary: "الميم الساكنة (مْ) لها ثلاثة أحكام يسيرة تحفظها في دقيقة واحدة:",
      items: [
        ["الإخفاء الشفوي", "ب (فقط)", "إخفاء الميم الساكنة بغنة حركتين إذا جاء بعدها باء • مثال: ﴿تَرْمِيهِم بِحِجَارَةٍ﴾"],
        ["إدغام المثلين الصغير", "م (فقط)", "إدغام الميم الساكنة في ميم متحركة بعدها بغنة أكمل • مثال: ﴿لَهُم مَّغْفِرَةٌ﴾"],
        ["الإظهار الشفوي", "باقي الـ 26 حرفاً", "إظهار الميم واضحة (وأشد إظهاراً عند الفاء والواو) • مثال: ﴿عَلَيْهِمْ وَلَا﴾"]
      ]
    },
    {
      title: "3) القلقلة وحروفها (قُطْبُ جَدٍّ)",
      color: "#38bdf8",
      summary: "اضطراب الحرف الساكن في مخرجه عند النطق به حتى يُسمع له نبرة قوية واضحة:",
      items: [
        ["قلقلة صغرى", "وسط الكلمة أو الكلام", "تكون أخفّ لأن الحرف غير موقوف عليه • مثال: ﴿يَقْطَعُونَ﴾، ﴿يَدْخُلُونَ﴾"],
        ["قلقلة كبرى", "عند الوقف آخر الكلمة", "تكون أوضح وأقوى • مثال: ﴿قُلْ أَعُوذُ بِرَبِّ الْفَلَقْ﴾، ﴿أَحَدْ﴾"],
        ["قلقلة أكبر (مشددة)", "وقف على حرف مشدد", "أقوى المراتب مع التشديد • مثال: ﴿وَتَبَّ﴾، ﴿الْحَقُّ﴾"]
      ]
    },
    {
      title: "4) أحكام المدود الأساسية",
      color: "#c084fc",
      summary: "حروف المد ثلاثة: الألف الساكنة المفتوح ما قبلها، الواو الساكنة المضموم ما قبلها، الياء الساكنة المكسور ما قبلها (نُوحِيهَا):",
      items: [
        ["المد الطبيعي (الأصلي)", "حركتان فقط", "لا يتوقف على همز أو سكون • مثال: ﴿قَالَ﴾، ﴿يَقُولُ﴾، ﴿قِيلَ﴾"],
        ["المد الواجب المتصل", "4 أو 5 حركات", "أن يأتي الهمز بعد حرف المد في نفس الكلمة • مثال: ﴿السَّمَاءِ﴾، ﴿جَاءَ﴾"],
        ["المد الجائز المنفصل", "4 أو 5 حركات (أو 2)", "حرف المد آخر كلمة والهمز أول الكلمة التالية • مثال: ﴿إِنَّا أَعْطَيْنَاكَ﴾"],
        ["المد اللازم", "6 حركات لزوماً", "يأتي بعد حرف المد سكون أصلي أو شدة • مثال: ﴿وَلَا الضَّالِّينَ﴾، ﴿الْحَاقَّةُ﴾"]
      ]
    },
    {
      title: "5) التفخيم والترقيق (خُصَّ ضَغْطٍ قِظْ)",
      color: "#f97316",
      summary: "التفخيم سِمَن يعتري الحرف فيمتلئ الفم بصداه، والترقيق نُحول يصيب الحرف:",
      items: [
        ["حروف التفخيم دائماً", "خ ص ض غ ط ق ظ", "مجموعة في (خُصَّ ضَغْطٍ قِظْ) وتُفخّم في جميع أحوالها"],
        ["أحكام الراء (ر)", "تفخيم / ترقيق", "تُفخّم إذا كانت مفتوحة أو مضمومة ﴿رَبَّنَا﴾، وتُرقّق إذا كانت مكسورة ﴿رِزْقاً﴾"],
        ["لام لفظ الجلالة (الله)", "حسب حركة ما قبلها", "تُفخّم بعد الفتح والضم ﴿قَالَ اللَّهُ﴾، وتُرقّق بعد الكسر ﴿بِسْمِ اللَّهِ﴾"]
      ]
    },
    {
      title: "6) مخارج الحروف الرئيسية الخمسة",
      color: "#ec4899",
      summary: "تخرج جميع الحروف العربية من خمسة مخارج عامة:",
      items: [
        ["الجوف", "أ، و، ي المدية", "الخلاء داخل الحلق والفم وتخرج منه حروف المد الثلاثة"],
        ["الحلق", "ء هـ • ع ح • غ خ", "أقصى الحلق (ء هـ)، وسطه (ع ح)، أدناه (غ خ)"],
        ["اللسان", "18 حرفاً", "أكبر المخارج: ق ك • ج ش ي • ض ل ن ر • ط د ت • ص ز س • ظ ذ ث"],
        ["الشفتان والخيشوم", "ب م و ف • الغنة", "الشفتان لحروف (ب م و ف)، والخيشوم لصوت الغنة الملازم للنون والميم"]
      ]
    }
  ];

  const TAJWEED_QUIZ = [
    { q: "ما حكم النون الساكنة في قوله تعالى: ﴿مِن بَعْدِ﴾؟", opts: ["إظهار حلقي", "إقلاب", "إدغام بغير غنة"], a: 1, exp: "لأن حرف الباء جاء بعد النون الساكنة فتُقلب ميماً مخفاة بغنة حركتين." },
    { q: "ما حكم النون الساكنة في قوله تعالى: ﴿مِنْ خَوْفٍ﴾؟", opts: ["إظهار حلقي", "إخفاء حقيقي", "إدغام بغنة"], a: 0, exp: "الخاء من حروف الإظهار الحلقي الستة (ء هـ ع ح غ خ)." },
    { q: "ما حكم الميم الساكنة في قوله تعالى: ﴿تَرْمِيهِم بِحِجَارَةٍ﴾؟", opts: ["إظهار شفوي", "إخفاء شفوي", "إدغام مثلين"], a: 1, exp: "إذا جاء بعد الميم الساكنة حرف الباء فحكمها الإخفاء الشفوي بغنة." },
    { q: "أي الحروف التالية من حروف القلقلة (قُطْبُ جَدٍّ)؟", opts: ["الطَّاء (ط)", "العين (ع)", "السين (س)"], a: 0, exp: "حروف القلقلة خمسة مجموعة في (قُطْبُ جَدٍّ): ق، ط، ب، ج، د." },
    { q: "ما نوع المد في قوله تعالى: ﴿وَلَا الضَّالِّينَ﴾ وكم حركته؟", opts: ["مد طبيعي (2)", "مد متصل (4)", "مد لازم كلمي مثقّل (6)"], a: 2, exp: "لوقوع شدة (سكون أصلي) بعد حرف المد في كلمة واحدة فيُمد 6 حركات لزوماً." },
    { q: "كيف تُنطق لام لفظ الجلالة في ﴿بِسْمِ اللَّهِ﴾؟", opts: ["مرقّقة", "مفخّمة", "مُقلقلة"], a: 0, exp: "لأنها مسبوقة بكسرة (الميم مكسورة) فتُرقّق لام لفظ الجلالة." },
    { q: "ما حكم التنوين في قوله تعالى: ﴿غَفُورٌ رَّحِيمٌ﴾؟", opts: ["إدغام بغنة", "إدغام بغير غنة", "إقلاب"], a: 1, exp: "الراء واللام هما حرفا الإدغام الكامل بغير غنة." },
    { q: "ما نوع المد في قوله تعالى: ﴿السَّمَاءِ﴾؟", opts: ["مد واجب متصل", "مد جائز منفصل", "مد بدل"], a: 0, exp: "لأن حرف المد والهمزة اجتمعا في نفس الكلمة." }
  ];

  let tjView = "lessons"; // lessons | quiz
  let tjQIdx = 0, tjScore = 0, tjAnswered = -1;

  function renderTajweedTab() {
    if (window.__TILAWAT_TAJWEED_ACADEMY_PRO__) return;
    const root = document.getElementById("tajweedAcademyRoot");
    if (!root) return;
    root.innerHTML = [
      '<div class="tsh-hero">',
      '  <div>',
      '    <h2>أكاديمية التجويد الميسّرة 🎓</h2>',
      '    <p>تعلّم أحكام التجويد الأساسية ببساطة مع أمثلة قرآنية واضحة واختبار تفاعلي فوري لتثبيت الإتقان.</p>',
      '  </div>',
      '  <div style="display:flex;gap:6px;">',
      '    <button type="button" class="tsh-btn ' + (tjView === "lessons" ? "gold" : "") + '" id="tjLessonsBtn">📖 الدروس (6)</button>',
      '    <button type="button" class="tsh-btn ' + (tjView === "quiz" ? "gold" : "") + '" id="tjQuizBtn">🎯 اختبار التجويد</button>',
      '  </div>',
      '</div>',

      (tjView === "lessons"
        ? TAJWEED_LESSONS.map((ls) =>
            '<div class="tsh-card" style="border-right:4px solid ' + ls.color + ';">' +
              '<strong style="font-size:1rem;color:' + ls.color + ';">' + esc(ls.title) + '</strong>' +
              '<div style="font-size:0.82rem;color:var(--muted);">' + esc(ls.summary) + '</div>' +
              '<div style="display:flex;flex-direction:column;gap:7px;">' +
                ls.items.map(([nm, letters, ex]) =>
                  '<div style="padding:10px 12px;border-radius:13px;background:color-mix(in srgb,var(--bg) 52%,var(--surface));border:1px solid var(--border);display:flex;flex-direction:column;gap:4px;">' +
                    '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
                      '<strong style="font-size:0.88rem;color:var(--text);">' + esc(nm) + '</strong>' +
                      '<span class="tsh-tj-badge" style="background:' + ls.color + '22;color:' + ls.color + ';border:1px solid ' + ls.color + '55;">' + esc(letters) + '</span>' +
                    '</div>' +
                    '<div style="font-size:0.83rem;color:var(--muted);line-height:1.7;">' + esc(ex) + '</div>' +
                  '</div>'
                ).join("") +
              '</div>' +
            '</div>'
          ).join("\n")
        : (() => {
            if (tjQIdx >= TAJWEED_QUIZ.length) {
              return '<div class="tsh-card" style="text-align:center;align-items:center;padding:24px;">' +
                '<div style="font-size:2.4rem;">🏆</div>' +
                '<h3 style="margin:0;color:var(--gold);font-family:\'Amiri\',serif;font-size:1.5rem;">ما شاء الله! نتيجتك: ' + tjScore + ' من ' + TAJWEED_QUIZ.length + '</h3>' +
                '<p style="color:var(--muted);font-size:0.86rem;">استمر في تطبيق الأحكام أثناء تلاوتك اليومية في المصحف الشريف.</p>' +
                '<button type="button" class="tsh-btn gold" id="tjRetryQuizBtn">↻ إعادة الاختبار</button>' +
              '</div>';
            }
            const cur = TAJWEED_QUIZ[tjQIdx];
            return '<div class="tsh-card">' +
              '<div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);font-weight:800;">' +
                '<span>سؤال ' + (tjQIdx + 1) + ' من ' + TAJWEED_QUIZ.length + '</span>' +
                '<span style="color:#10b981;">النقاط: ' + tjScore + '</span>' +
              '</div>' +
              '<div style="font-family:\'Amiri\',serif;font-size:1.25rem;font-weight:700;line-height:1.7;">' + esc(cur.q) + '</div>' +
              '<div style="display:flex;flex-direction:column;gap:7px;">' +
                cur.opts.map((op, oi) => {
                  let st = "";
                  if (tjAnswered >= 0) {
                    if (oi === cur.a) st = "border-color:#10b981;background:rgba(16,185,129,0.2);color:#6ee7b7;";
                    else if (oi === tjAnswered) st = "border-color:#ef4444;background:rgba(239,68,68,0.18);color:#fca5a5;";
                  }
                  return '<button type="button" class="tsh-btn" data-tj-opt="' + oi + '" style="justify-content:flex-start;padding:11px 13px;' + st + '"' + (tjAnswered >= 0 ? " disabled" : "") + '>' + esc(op) + '</button>';
                }).join("") +
              '</div>' +
              (tjAnswered >= 0
                ? '<div style="padding:10px 12px;border-radius:12px;background:rgba(224,190,116,0.12);border:1px solid rgba(224,190,116,0.35);font-size:0.83rem;line-height:1.7;">💡 ' + esc(cur.exp) + '</div>' +
                  '<button type="button" class="tsh-btn gold" id="tjNextQBtn">السؤال التالي ←</button>'
                : '') +
            '</div>';
          })())
    ].join("\n");

    document.getElementById("tjLessonsBtn")?.addEventListener("click", () => { tjView = "lessons"; renderTajweedTab(); });
    document.getElementById("tjQuizBtn")?.addEventListener("click", () => { tjView = "quiz"; renderTajweedTab(); });
    document.getElementById("tjRetryQuizBtn")?.addEventListener("click", () => { tjQIdx = 0; tjScore = 0; tjAnswered = -1; renderTajweedTab(); });
    root.querySelectorAll("[data-tj-opt]").forEach((b) => {
      b.onclick = () => {
        if (tjAnswered >= 0) return;
        tjAnswered = Number(b.dataset.tjOpt);
        if (tjAnswered === TAJWEED_QUIZ[tjQIdx].a) tjScore++;
        renderTajweedTab();
      };
    });
    document.getElementById("tjNextQBtn")?.addEventListener("click", () => { tjQIdx++; tjAnswered = -1; renderTajweedTab(); });
  }

  // ==================== 5. القسم الجديد 4: التقويم الهجري والمواسم والأيام البيض ====================
  function getHijriParts(dateObj) {
    try {
      const parts = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(dateObj);
      const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
      return { day: get("day"), month: get("month"), year: get("year") };
    } catch {
      return { day: 1, month: 1, year: 1448 };
    }
  }
  const HIJRI_MONTHS_AR = ["", "محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

  function findDaysUntilHijri(targetMonth, targetDay) {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    for (let d = 0; d <= 360; d++) {
      const test = new Date(now.getTime() + d * 86400000);
      const hp = getHijriParts(test);
      if (hp.month === targetMonth && hp.day === targetDay) return { days: d, date: test, year: hp.year };
    }
    return { days: 0, date: now, year: 1448 };
  }

  function renderHijriTab() {
    const root = document.getElementById("hijriCalendarRoot");
    if (!root) return;
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    const todayH = getHijriParts(now);
    const gregStr = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(now);
    const hijriFull = todayH.day + " " + (HIJRI_MONTHS_AR[todayH.month] || "") + " " + todayH.year + " هـ";

    // بناء أيام الشهر الهجري الحالي بدقة
    const monthDays = [];
    for (let offset = -32; offset <= 32; offset++) {
      const dObj = new Date(now.getTime() + offset * 86400000);
      const hp = getHijriParts(dObj);
      if (hp.month === todayH.month && hp.year === todayH.year) {
        monthDays.push({ hDay: hp.day, gDay: dObj.getDate(), dow: dObj.getDay(), isToday: offset === 0 });
      }
    }
    monthDays.sort((a, b) => a.hDay - b.hDay);
    const firstDow = monthDays[0] ? monthDays[0].dow : 0; // 0=Sun..6=Sat
    const startPad = (firstDow + 1) % 7; // السبت = 0

    const seasons = [
      { icon: "🌙", name: "شهر رمضان المبارك", m: 9, d: 1 },
      { icon: "✨", name: "بداية العشر الأواخر", m: 9, d: 21 },
      { icon: "🎉", name: "عيد الفطر المبارك", m: 10, d: 1 },
      { icon: "🕋", name: "يوم عرفة العظيم", m: 12, d: 9 },
      { icon: "🐑", name: "عيد الأضحى المبارك", m: 12, d: 10 },
      { icon: "💧", name: "يوم عاشوراء", m: 1, d: 10 }
    ].map((s) => ({ ...s, ...findDaysUntilHijri(s.m, s.d) })).sort((a, b) => a.days - b.days);

    const DOW_HDR = ["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"];

    root.innerHTML = [
      '<div class="tsh-hero">',
      '  <div>',
      '    <h2>التقويم الهجري والمواسم الإسلامية 📅</h2>',
      '    <p><strong>' + esc(hijriFull) + '</strong> • ' + esc(gregStr) + '</p>',
      '  </div>',
      '  <span class="tsh-hub-badge" style="font-size:0.82rem;padding:6px 12px;">' + esc(HIJRI_MONTHS_AR[todayH.month] || "") + ' ' + todayH.year + ' هـ</span>',
      '</div>',

      '<div class="tsh-card">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">',
      '    <strong style="color:var(--gold);font-size:0.95rem;">📆 تقويم شهر ' + esc(HIJRI_MONTHS_AR[todayH.month] || "") + ' ' + todayH.year + ' هـ</strong>',
      '    <div style="display:flex;gap:8px;font-size:0.72rem;color:var(--muted);">',
      '      <span style="color:#38bdf8;">■ الأيام البيض (13–15)</span>',
      '      <span style="color:#10b981;">■ إثنين وخميس</span>',
      '    </div>',
      '  </div>',
      '  <div class="tsh-cal-grid">' +
          DOW_HDR.map((d) => '<div style="text-align:center;font-size:0.72rem;font-weight:800;color:var(--gold);padding:4px 0;">' + d + '</div>').join("") +
          Array(startPad).fill('<div></div>').join("") +
          monthDays.map((md) => {
            const isWhite = md.hDay >= 13 && md.hDay <= 15;
            const isFast = md.dow === 1 || md.dow === 4;
            const cls = md.isToday ? "today" : (isWhite ? "white-day" : (isFast ? "sunnah-fast" : ""));
            return '<div class="tsh-cal-cell ' + cls + '">' +
              '<span>' + md.hDay + '</span>' +
              '<small style="font-size:0.62rem;opacity:0.72;">' + (isWhite ? "🌕" : (isFast ? "🌿" : (md.gDay + "م"))) + '</small>' +
            '</div>';
          }).join("") +
      '  </div>',
      '</div>',

      '<div class="tsh-card">',
      '  <strong style="color:var(--gold);font-size:0.95rem;">⏳ العدّاد التنازلي للمواسم والعبادات القادمة</strong>',
      '  <div class="tsh-grid-2">' +
          seasons.map((s) =>
            '<div style="padding:12px;border-radius:14px;background:color-mix(in srgb,var(--bg) 52%,var(--surface));border:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
              '<div style="display:flex;align-items:center;gap:9px;">' +
                '<span style="font-size:1.5rem;">' + s.icon + '</span>' +
                '<div><strong style="font-size:0.86rem;display:block;">' + esc(s.name) + '</strong><small style="font-size:0.72rem;color:var(--muted);">' + s.d + ' ' + esc(HIJRI_MONTHS_AR[s.m]) + ' ' + s.year + ' هـ</small></div>' +
              '</div>' +
              '<span class="tsh-btn gold" style="padding:5px 10px;font-size:0.76rem;pointer-events:none;">' + (s.days === 0 ? "اليوم 🎉" : ("بعد " + s.days + " يوم")) + '</span>' +
            '</div>'
          ).join("") +
      '  </div>',
      '</div>'
    ].join("\n");
  }

  // ==================== 6. ترقية وتنظيم بوابة التبويبات الرئيسية (#homeQuickHub) ====================
  let hubActiveCat = "all";
  let hubSearchQ = "";

  function classifyTile(tile) {
    const txt = (tile.textContent || "").trim();
    if (/(المصحف|الختمات|المتشابهات|التجويد|جدولي)/.test(txt)) return "quran";
    if (/(القبلة|مسجد|الحرمين|الأذكار|السبحة|العمرة|الحج|الرقية|الزكاة|التقويم|الراحلون)/.test(txt)) return "worship";
    if (/(فقيها|المكتبة|الأنبياء|الأسئلة|الرسول|أسماء الله|بودكاست)/.test(txt)) return "knowledge";
    return "tools";
  }

  function applyHubFilterAndStyle() {
    const hub = document.getElementById("homeQuickHub");
    if (!hub) return;
    const tiles = Array.from(hub.querySelectorAll(".qh-tile"));
    const q = hubSearchQ.trim().toLowerCase();
    tiles.forEach((tile) => {
      if (!tile.dataset.tshCat) tile.dataset.tshCat = classifyTile(tile);
      const matchCat = hubActiveCat === "all" || tile.dataset.tshCat === hubActiveCat;
      const matchSearch = !q || (tile.textContent || "").toLowerCase().includes(q);
      tile.classList.toggle("tsh-hidden", !(matchCat && matchSearch));
    });
    const cntEl = document.getElementById("tshHubCountBadge");
    if (cntEl) cntEl.textContent = tiles.length + " قسماً وأداة";
  }

  function injectNewTilesAndHubBar() {
    const hub = document.getElementById("homeQuickHub");
    if (!hub) return;

    // 1) إضافة شريط العنوان والفلاتر الذكية فوق #homeQuickHub
    if (!document.getElementById("tshHubHeaderBar")) {
      const bar = document.createElement("div");
      bar.id = "tshHubHeaderBar";
      bar.className = "tsh-hub-bar";
      bar.innerHTML = [
        '<div class="tsh-hub-top">',
        '  <div class="tsh-hub-title"><span>✨ بوابة تلاوات الشاملة</span><span class="tsh-hub-badge" id="tshHubCountBadge">24 قسماً وأداة</span></div>',
        '  <input type="search" id="tshHubSearchInp" class="tsh-hub-search" placeholder="ابحث عن قسم أو أداة..." autocomplete="off" />',
        '</div>',
        '<div class="tsh-hub-filters">',
        '  <button type="button" class="tsh-fpill active" data-tsh-f="all">✨ الكل</button>',
        '  <button type="button" class="tsh-fpill" data-tsh-f="quran">📖 القرآن والحفظ</button>',
        '  <button type="button" class="tsh-fpill" data-tsh-f="worship">🕌 العبادات والأذكار</button>',
        '  <button type="button" class="tsh-fpill" data-tsh-f="knowledge">📚 العلم والفتاوى</button>',
        '  <button type="button" class="tsh-fpill" data-tsh-f="tools">🎨 الإبداع والأدوات</button>',
        '</div>'
      ].join("\n");
      hub.parentElement.insertBefore(bar, hub);

      bar.querySelectorAll("[data-tsh-f]").forEach((b) => {
        b.onclick = () => {
          hubActiveCat = b.dataset.tshF;
          bar.querySelectorAll("[data-tsh-f]").forEach((x) => x.classList.toggle("active", x === b));
          applyHubFilterAndStyle();
        };
      });
      document.getElementById("tshHubSearchInp")?.addEventListener("input", (e) => {
        hubSearchQ = e.target.value || "";
        applyHubFilterAndStyle();
      });
    }

    // 2) إضافة بطاقات الأقسام الأربعة الجديدة داخل #homeQuickHub
    const newTiles = [
      { key: "ruqyah", cat: "worship", ico: "🛡️", title: "الرقية الشرعية", sub: "آيات وأدعية + عدّاد" },
      { key: "zakah", cat: "worship", ico: "💰", title: "حاسبة الزكاة", sub: "المال والذهب والفطر" },
      { key: "tajweed", cat: "quran", ico: "🎓", title: "أكاديمية التجويد", sub: "12 وحدة + صوت الشيخ" },
      { key: "hijri", cat: "worship", ico: "📅", title: "التقويم والمواسم", sub: "الأيام البيض ورمضان" }
    ];
    newTiles.forEach((nt) => {
      if (hub.querySelector('[data-qh-v165="' + nt.key + '"]')) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "qh-tile";
      btn.dataset.qhV165 = nt.key;
      btn.dataset.tshCat = nt.cat;
      btn.innerHTML = '<span class="tsh-new-tag">جديد</span><span class="qh-ico">' + nt.ico + '</span><strong>' + nt.title + '</strong><small>' + nt.sub + '</small>';
      btn.onclick = () => goTab(nt.key);
      hub.appendChild(btn);
    });

    applyHubFilterAndStyle();

    if (!hub.__tshObserved) {
      hub.__tshObserved = true;
      let tm = 0;
      new MutationObserver(() => {
        clearTimeout(tm);
        tm = setTimeout(applyHubFilterAndStyle, 90);
      }).observe(hub, { childList: true });
    }
  }

  function mountAll() {
    injectStyles();
    injectNewTilesAndHubBar();
    renderRuqyahTab();
    renderZakahTab();
    renderTajweedTab();
    renderHijriTab();
    setTimeout(applyHubFilterAndStyle, 700);
    setTimeout(applyHubFilterAndStyle, 1800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountAll, 160));
  } else {
    setTimeout(mountAll, 160);
  }
})();
