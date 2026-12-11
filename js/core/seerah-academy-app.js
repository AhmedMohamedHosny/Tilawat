// js/core/seerah-academy-app.js — v118: أكاديمية «سلسلة معرفة الرسول ﷺ» التفاعلية (20 درساً متدرجاً • قفل الدروس باجتياز الاختبار • ملاحظات الطالب • شهادة إتمام PNG)
(function () {
  "use strict";
  if (window.__TILAWAT_SEERAH_ACADEMY_V118__) return;
  window.__TILAWAT_SEERAH_ACADEMY_V118__ = true;

  const PROG_KEY = "tilawat_seerah_academy_prog_v1";
  const NOTES_KEY = "tilawat_seerah_academy_notes_v1";
  const FSCALE_KEY = "tilawat_seerah_academy_fscale_v1";
  const PASS_RATIO = 0.8; // يشترط 4 من 5 (80%) لفتح الدرس التالي ضماناً للعمق والإتقان

  const ERAS = [
    { key: "all", label: "جميع المراحل (20 درساً)" },
    { key: "pre", label: "1. قبل البعثة والنشأة (1–4)" },
    { key: "makkah", label: "2. العهد المكي (5–10)" },
    { key: "madinah", label: "3. العهد المدني والغزوات (11–17)" },
    { key: "final", label: "4. الفتح والشمائل والوداع (18–20)" }
  ];

  const SVG = {
    seal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 5 19 5 19 9 22 12 19 15 19 19 15 19 12 22 9 19 5 19 5 15 2 12 5 9 5 5 9 5 12 2"/><circle cx="12" cy="12" r="3.2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    hadith: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/></svg>',
    quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>'
  };

  let progress = { passed: {}, studentName: "" }; // passed[lessonId] = { score, total, pct, at }
  try {
    const raw = JSON.parse(localStorage.getItem(PROG_KEY) || "null");
    if (raw && typeof raw === "object") {
      progress = {
        passed: (raw.passed && typeof raw.passed === "object") ? raw.passed : {},
        studentName: String(raw.studentName || "")
      };
    }
  } catch {}

  let notesMap = {};
  try {
    const nr = JSON.parse(localStorage.getItem(NOTES_KEY) || "{}");
    if (nr && typeof nr === "object") notesMap = nr;
  } catch {}

  let fontScale = Number(localStorage.getItem(FSCALE_KEY) || 1);
  if (!Number.isFinite(fontScale) || fontScale < 0.85 || fontScale > 1.35) fontScale = 1;

  let activeEra = "all";
  let activeDossierTab = "lineage"; // "lineage" | "wives" | "children" | "family" | "all"
  let viewMode = "roadmap"; // "roadmap" | "lesson" | "quiz"
  let currentLessonId = null;
  let quizAnswers = {}; // qIdx -> optIdx
  let quizSubmitted = false;

  function getCourse() {
    return Array.isArray(window.TILAWAT_SEERAH_COURSE) ? window.TILAWAT_SEERAH_COURSE : [];
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function saveProgress() {
    try { localStorage.setItem(PROG_KEY, JSON.stringify(progress)); } catch {}
  }
  function saveNotes() {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(notesMap)); } catch {}
  }
  function isLessonPassed(lessonId) {
    return Boolean(progress.passed && progress.passed[lessonId]);
  }
  function isLessonUnlocked(lessonNum) {
    if (lessonNum <= 1) return true;
    const course = getCourse();
    const prev = course.find((x) => x.num === lessonNum - 1);
    return prev ? isLessonPassed(prev.id) : false;
  }
  function getPassedCount() {
    const course = getCourse();
    return course.filter((l) => isLessonPassed(l.id)).length;
  }
  function getAverageScorePct() {
    const vals = Object.values(progress.passed || {});
    if (!vals.length) return 0;
    const sum = vals.reduce((acc, v) => acc + Number(v.pct || 0), 0);
    return Math.round(sum / vals.length);
  }
  function getScholarRank(passedCount) {
    if (passedCount >= 20) return "🏆 متقن سيرة المصطفى ﷺ";
    if (passedCount >= 16) return "⭐ باحث متقدم في السيرة النبوية";
    if (passedCount >= 10) return "📖 مجتاز العهد المكي بالكامل";
    if (passedCount >= 4) return "🌿 مجتاز مرحلة النشأة الشريفة";
    return "🌱 طالب علم في السيرة النبوية";
  }

  function exportCertificatePng(studentName) {
    try {
      const course = getCourse();
      const avg = getAverageScorePct();
      const canvas = document.createElement("canvas");
      canvas.width = 1400;
      canvas.height = 980;
      const ctx = canvas.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 1400, 980);
      grad.addColorStop(0, "#0b2e22");
      grad.addColorStop(0.5, "#061a13");
      grad.addColorStop(1, "#04110c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1400, 980);

      // إطارات ذهبية فاخرة
      ctx.strokeStyle = "#e0be74";
      ctx.lineWidth = 6;
      ctx.strokeRect(36, 36, 1328, 908);
      ctx.strokeStyle = "rgba(224,190,116,0.38)";
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 56, 1288, 868);

      ctx.direction = "rtl";
      ctx.textAlign = "center";

      ctx.fillStyle = "#e0be74";
      ctx.font = "800 32px Cairo, sans-serif";
      ctx.fillText("منصة تلاوات • أكاديمية السيرة النبوية", 700, 145);

      ctx.fillStyle = "#f7e3ab";
      ctx.font = "700 60px Amiri, serif";
      ctx.fillText("شهادة إتمام وإتقان", 700, 238);

      ctx.fillStyle = "#a7d7c5";
      ctx.font = "700 28px Cairo, sans-serif";
      ctx.fillText("تشهد منصة تلاوات بأن طالب العلم الكريم:", 700, 325);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 54px Amiri, Cairo, sans-serif";
      ctx.fillText(studentName || "طالب السيرة النبوية", 700, 415);

      ctx.strokeStyle = "rgba(224,190,116,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(390, 445);
      ctx.lineTo(1010, 445);
      ctx.stroke();

      ctx.fillStyle = "#f5f1e6";
      ctx.font = "600 29px Cairo, sans-serif";
      ctx.fillText("قد أتمّ بنجاح دراسة سلسلة «معرفة الرسول ﷺ» المعمّقة كاملةً", 700, 520);
      ctx.fillText("من المولد الشريف عام الفيل حتى الانتقال إلى الرفيق الأعلى ﷺ", 700, 570);

      ctx.fillStyle = "#e0be74";
      ctx.font = "800 30px Cairo, sans-serif";
      ctx.fillText("اجتاز جميع الدروس (" + course.length + " / " + course.length + ") واختبارات الإتقان (' + course.reduce((a, l) => a + (l.quiz ? l.quiz.length : 0), 0) + ' سؤال) بمتوسط: " + avg + "%", 700, 650);

      ctx.fillStyle = "rgba(245,241,230,0.82)";
      ctx.font = "600 26px Amiri, serif";
      ctx.fillText("﴿لَّقَدْ كَانَ لَكُمْ فِي رَسُولِ اللَّهِ أُسْوَةٌ حَسَنَةٌ﴾", 700, 745);

      const dateStr = new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
      ctx.fillStyle = "#8bc2ae";
      ctx.font = "700 22px Cairo, sans-serif";
      ctx.fillText("تاريخ الإتمام: " + dateStr + "  •  منصة تلاوات القرآنية", 700, 845);

      const a = document.createElement("a");
      a.download = "tilawat-seerah-certificate.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      notify("🏆 تم تحميل شهادة إتمام سلسلة معرفة الرسول ﷺ بنجاح ✓");
    } catch {
      notify("تعذر تصدير الشهادة على هذا المتصفح.");
    }
  }

  function injectStyles() {
    if (document.getElementById("tilawatSeerahAcademyCss")) return;
    const css = [
      ".sra-shell { --sra-fs: 1; display: flex; flex-direction: column; gap: 15px; direction: rtl; padding-bottom: 52px; }",
      ".sra-hero {",
      "  padding: 22px 18px; border-radius: 22px;",
      "  background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 55%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 86%, #072017), var(--surface));",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border));",
      "  display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".sra-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.5rem, 3.8vw, 2.05rem); color: var(--gold, #e0be74); }",
      ".sra-hero p { margin: 0; font-size: 0.85rem; color: var(--muted); line-height: 1.8; }",
      ".sra-stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }",
      "@media (max-width: 600px) { .sra-stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }",
      ".sra-stat { padding: 10px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); text-align: center; }",
      ".sra-stat strong { display: block; font-size: 1.08rem; color: var(--gold, #e0be74); font-weight: 900; }",
      ".sra-stat span { font-size: 0.72rem; color: var(--muted); }",
      ".sra-prog-track { width: 100%; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--border) 85%, transparent); overflow: hidden; }",
      ".sra-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #10b981, #eccd82); transition: width 0.35s ease; }",
      ".sra-btn {",
      "  min-height: 38px; padding: 8px 14px; border-radius: 12px; font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "  border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text); transition: transform 0.12s ease;",
      "}",
      ".sra-btn:active { transform: scale(0.96); }",
      ".sra-btn svg { width: 15px; height: 15px; }",
      ".sra-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".sra-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".sra-pill { font-size: 0.72rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); color: var(--text); display: inline-flex; align-items: center; gap: 4px; }",
      ".sra-pill svg { width: 12px; height: 12px; }",
      ".sra-pill.gold { background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); border-color: rgba(224,190,116,0.38); }",
      ".sra-pill.green { background: rgba(16,185,129,0.16); color: #34d399; border-color: rgba(16,185,129,0.38); }",
      ".sra-pill.locked { background: rgba(148,163,184,0.12); color: var(--muted); border-color: var(--border); }",
      "[data-theme='light'] .sra-pill.green { color: #047857; }",
      "",
      "/* === خريطة الدروس المتدرجة === */",
      ".sra-roadmap { position: relative; display: flex; flex-direction: column; gap: 12px; padding-right: 28px; }",
      ".sra-roadmap::before { content: ''; position: absolute; right: 11px; top: 16px; bottom: 16px; width: 2.5px; background: linear-gradient(180deg, #10b981, var(--gold, #d4af64), rgba(148,163,184,0.35)); border-radius: 99px; }",
      ".sra-lesson-card {",
      "  position: relative; padding: 15px 16px; border-radius: 18px; cursor: pointer;",
      "  background: var(--surface); border: 1px solid var(--border);",
      "  display: flex; flex-direction: column; gap: 8px; transition: transform 0.14s ease, border-color 0.16s ease;",
      "}",
      ".sra-lesson-card.is-open { border-color: color-mix(in srgb, var(--gold, #d4af64) 55%, var(--border)); background: linear-gradient(158deg, color-mix(in srgb, var(--surface) 90%, rgba(224,190,116,0.1)), var(--surface)); }",
      ".sra-lesson-card.is-open:hover { transform: translateX(-2px); border-color: var(--gold, #e0be74); }",
      ".sra-lesson-card.is-passed { border-right: 4px solid #10b981; }",
      ".sra-lesson-card.is-locked { opacity: 0.68; filter: saturate(0.55); cursor: not-allowed; }",
      ".sra-dot {",
      "  position: absolute; right: -28px; top: 20px; width: 24px; height: 24px; border-radius: 50%;",
      "  display: grid; place-items: center; font-size: 0.72rem; font-weight: 900; box-shadow: 0 0 0 4px var(--bg);",
      "}",
      ".sra-dot.open { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; }",
      ".sra-dot.passed { background: linear-gradient(135deg, #34d399, #059669); color: #fff; }",
      ".sra-dot.locked { background: var(--surface); border: 1.5px solid var(--border); color: var(--muted); }",
      ".sra-dot svg { width: 12px; height: 12px; }",
      "",
      "/* === قارئ الدرس المعمّق === */",
      ".sra-reader-hero { padding: 18px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.18), transparent 55%), var(--surface); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border)); display: flex; flex-direction: column; gap: 11px; }",
      ".sra-sec-card { padding: 16px 17px; border-radius: 18px; background: var(--surface); border: 1px solid var(--border); border-right: 4px solid var(--gold, #d4af64); display: flex; flex-direction: column; gap: 8px; }",
      ".sra-sec-card h3 { margin: 0; font-family: 'Amiri', serif; font-size: calc(1.25rem * var(--sra-fs, 1)); color: var(--gold, #e0be74); }",
      ".sra-sec-card p { margin: 0; font-size: calc(0.9rem * var(--sra-fs, 1)); line-height: 2; color: var(--text); }",
      ".sra-ayah-card { padding: 15px 16px; border-radius: 18px; background: linear-gradient(150deg, rgba(224,190,116,0.13), color-mix(in srgb, var(--bg) 52%, var(--surface))); border: 1px solid rgba(224,190,116,0.42); display: flex; flex-direction: column; gap: 8px; }",
      ".sra-ayah-txt { font-family: 'Amiri Quran', 'Amiri', serif; font-size: calc(1.28rem * var(--sra-fs, 1)); line-height: 2.15; color: var(--gold, #e0be74); }",
      ".sra-hadith-card { padding: 15px 16px; border-radius: 18px; background: linear-gradient(150deg, rgba(16,185,129,0.12), var(--surface)); border: 1px solid rgba(16,185,129,0.36); border-right: 4px solid #10b981; display: flex; flex-direction: column; gap: 8px; }",
      ".sra-hadith-txt { font-family: 'Amiri', serif; font-size: calc(1.14rem * var(--sra-fs, 1)); line-height: 1.98; color: var(--text); margin: 0; }",
      ".sra-lessons-box { padding: 16px; border-radius: 18px; background: color-mix(in srgb, var(--bg) 50%, var(--surface)); border: 1px solid var(--border); }",
      ".sra-lessons-box ul { margin: 8px 0 0; padding-right: 20px; display: flex; flex-direction: column; gap: 7px; font-size: calc(0.88rem * var(--sra-fs, 1)); line-height: 1.85; }",
      ".sra-note-box { width: 100%; min-height: 80px; padding: 11px 13px; border-radius: 14px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.85rem; line-height: 1.7; resize: vertical; outline: none; }",
      "",
      "/* === شاشة اختبار الدرس === */",
      ".sra-q-card { padding: 16px; border-radius: 18px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 10px; }",
      ".sra-q-opt {",
      "  width: 100%; text-align: right; padding: 11px 13px; border-radius: 13px; font-family: inherit; font-size: 0.86rem; font-weight: 700;",
      "  cursor: pointer; border: 1.5px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text);",
      "  display: flex; align-items: center; gap: 9px; transition: all 0.14s ease;",
      "}",
      ".sra-q-opt:hover:not(:disabled) { border-color: var(--gold, #d4af64); }",
      ".sra-q-opt.selected { border-color: var(--gold, #e0be74); background: rgba(224,190,116,0.16); color: var(--gold, #e0be74); }",
      ".sra-q-opt.correct { border-color: #10b981 !important; background: rgba(16,185,129,0.18) !important; color: #34d399 !important; }",
      ".sra-q-opt.wrong { border-color: #ef4444 !important; background: rgba(239,68,68,0.16) !important; color: #f87171 !important; }",
      "[data-theme='light'] .sra-q-opt.correct { color: #047857 !important; }",
      "[data-theme='light'] .sra-q-opt.wrong { color: #b91c1c !important; }",
      ".sra-q-exp { padding: 10px 12px; border-radius: 12px; background: rgba(224,190,116,0.1); border: 1px dashed rgba(224,190,116,0.42); font-size: 0.82rem; line-height: 1.75; color: var(--text); }",
      ".sra-dossier-wrap { padding: 17px; border-radius: 20px; background: linear-gradient(155deg, color-mix(in srgb, var(--surface) 86%, rgba(224,190,116,0.12)), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 50%, var(--border)); display: flex; flex-direction: column; gap: 13px; }",
      ".sra-dos-tabs { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".sra-dos-tab { padding: 7px 11px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.77rem; font-weight: 800; cursor: pointer; transition: all 0.14s ease; }",
      ".sra-dos-tab.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; border-color: transparent; }",
      ".sra-lineage-box { padding: 14px 15px; border-radius: 15px; background: color-mix(in srgb, var(--bg) 60%, var(--surface)); border: 1px solid rgba(224,190,116,0.38); font-family: 'Amiri', serif; font-size: calc(1.16rem * var(--sra-fs, 1)); line-height: 2.05; color: var(--gold, #e0be74); }",
      ".sra-meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }",
      "@media (max-width: 640px) { .sra-meta-grid { grid-template-columns: 1fr; } }",
      ".sra-mini-card { padding: 12px 13px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 5px; }",
      ".sra-mini-card strong { font-size: calc(0.88rem * var(--sra-fs, 1)); color: var(--gold, #e0be74); }",
      ".sra-mini-card p { margin: 0; font-size: calc(0.81rem * var(--sra-fs, 1)); line-height: 1.72; color: var(--text); }",
      ".sra-cert-card { padding: 18px; border-radius: 20px; background: linear-gradient(135deg, rgba(224,190,116,0.22), rgba(16,185,129,0.14)); border: 1.5px solid var(--gold, #e0be74); display: flex; flex-direction: column; gap: 10px; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatSeerahAcademyCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function renderDossierHtml(dos) {
    if (!dos) return "";
    const showLineage = activeDossierTab === "lineage" || activeDossierTab === "all";
    const showWives = activeDossierTab === "wives" || activeDossierTab === "all";
    const showChildren = activeDossierTab === "children" || activeDossierTab === "all";
    const showFamily = activeDossierTab === "family" || activeDossierTab === "all";

    const lineageHtml = showLineage
      ? '<div style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="font-size:0.84rem;font-weight:900;color:var(--gold);">📜 الاسم والنسب الشريف الكامل المتفق عليه إلى عدنان:</div>' +
          '<div class="sra-lineage-box">' + esc(dos.fullLineage) + '</div>' +
          '<div class="sra-meta-grid">' +
            '<div class="sra-mini-card"><strong>🌿 نسب أمه الشريف</strong><p>' + esc(dos.motherLineage) + '</p></div>' +
            '<div class="sra-mini-card"><strong>🏷️ كنيته وتفصيل عمره الشريف</strong><p><strong>الكُنية:</strong> ' + esc(dos.kunya) + '<br><strong>العمر الشريف:</strong> ' + esc(dos.lifespan) + '</p></div>' +
          '</div>' +
          '<div style="font-size:0.84rem;font-weight:900;color:var(--gold);margin-top:2px;">✨ أسماؤه الشريفة ﷺ الثابتة في الصحيحين ومعانيها:</div>' +
          '<div class="sra-meta-grid">' +
            (dos.names || []).map((nm) => '<div class="sra-mini-card"><strong>' + esc(nm.n) + ' ﷺ</strong><p>' + esc(nm.m) + '</p></div>').join("") +
          '</div>' +
        '</div>'
      : '';

    const wivesHtml = showWives
      ? '<div style="display:flex;flex-direction:column;gap:10px;">' +
          '<div class="sra-mini-card" style="border-color:rgba(224,190,116,0.42);"><strong>👑 أمهات المؤمنين — زوجات النبي ﷺ (11 زوجة + أم ولده مارية القبطية)</strong><p>' + esc(dos.wivesNote) + '</p></div>' +
          '<div class="sra-meta-grid">' +
            (dos.wives || []).map((w) =>
              '<div class="sra-mini-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
                  '<strong>' + w.ord + '. ' + esc(w.name) + '</strong>' +
                  '<span class="sra-pill gold" style="font-size:0.67rem;">' + esc(w.status) + '</span>' +
                '</div>' +
                '<div style="font-size:0.73rem;color:#34d399;font-weight:700;">📅 ' + esc(w.year) + '</div>' +
                '<p>' + esc(w.bio) + '</p>' +
              '</div>'
            ).join("") +
          '</div>' +
        '</div>'
      : '';

    const childrenHtml = showChildren
      ? '<div style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="font-size:0.85rem;font-weight:900;color:var(--gold);">👦 أبناؤه الذكور الثلاثة رضي الله عنهم:</div>' +
          '<div class="sra-meta-grid">' +
            (dos.sons || []).map((sn, i) =>
              '<div class="sra-mini-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
                  '<strong>' + (i + 1) + '. ' + esc(sn.name) + '</strong>' +
                  '<span class="sra-pill" style="font-size:0.67rem;">أمه: ' + esc(sn.mother) + '</span>' +
                '</div>' +
                '<p>' + esc(sn.info) + '</p>' +
              '</div>'
            ).join("") +
          '</div>' +
          '<div class="sra-mini-card" style="border-right:3px solid var(--gold);"><strong>💡 الحكمة الإلهية في وفاة أبنائه الذكور صغاراً:</strong><p>' + esc(dos.sonsWisdom) + '</p></div>' +
          '<div style="font-size:0.85rem;font-weight:900;color:var(--gold);margin-top:4px;">🌸 بناته الأربع الكريمات رضي الله عنهن وأسباطه:</div>' +
          '<div class="sra-meta-grid">' +
            (dos.daughters || []).map((dg, i) =>
              '<div class="sra-mini-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">' +
                  '<strong>' + (i + 1) + '. ' + esc(dg.name) + '</strong>' +
                  '<span class="sra-pill green" style="font-size:0.67rem;">زوجها: ' + esc(dg.spouse) + '</span>' +
                '</div>' +
                '<div style="font-size:0.73rem;color:var(--muted);">أولادها (أسباط النبي ﷺ): <strong style="color:var(--text);">' + esc(dg.kids) + '</strong></div>' +
                '<p>' + esc(dg.info) + '</p>' +
              '</div>'
            ).join("") +
          '</div>' +
        '</div>'
      : '';

    const familyHtml = showFamily
      ? '<div style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="font-size:0.85rem;font-weight:900;color:var(--gold);">🏛️ أعمامه الشرفاء (ومن أسلم منهم):</div>' +
          '<div class="sra-meta-grid">' +
            (dos.uncles || []).map((u) =>
              '<div class="sra-mini-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
                  '<strong>' + esc(u.name) + '</strong>' +
                  '<span class="sra-pill ' + (u.status.includes("✓") ? "green" : "") + '" style="font-size:0.67rem;">' + esc(u.status) + '</span>' +
                '</div>' +
                '<p>' + esc(u.note) + '</p>' +
              '</div>'
            ).join("") +
          '</div>' +
          '<div style="font-size:0.85rem;font-weight:900;color:var(--gold);margin-top:2px;">🌿 عماته الست رضي الله عنهن:</div>' +
          '<div class="sra-meta-grid">' +
            (dos.aunts || []).map((a) =>
              '<div class="sra-mini-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
                  '<strong>' + esc(a.name) + '</strong>' +
                  '<span class="sra-pill ' + (a.status.includes("✓") ? "green" : "") + '" style="font-size:0.67rem;">' + esc(a.status) + '</span>' +
                '</div>' +
                '<p>' + esc(a.note) + '</p>' +
              '</div>'
            ).join("") +
          '</div>' +
          '<div style="font-size:0.85rem;font-weight:900;color:var(--gold);margin-top:2px;">🤍 مرضعاته وحاضناته ﷺ:</div>' +
          '<div class="sra-meta-grid">' +
            (dos.nurses || []).map((nr) =>
              '<div class="sra-mini-card"><strong>' + esc(nr.name) + '</strong><p>' + esc(nr.role) + '</p></div>'
            ).join("") +
          '</div>' +
        '</div>'
      : '';

    return '<section class="sra-dossier-wrap">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
        '<div style="font-family:\'Amiri\',serif;font-size:1.3rem;font-weight:900;color:var(--gold);">🪪 بطاقة الهوية الكاملة والبيت النبوي الشريف ﷺ</div>' +
        '<span class="sra-pill green">مرجع شامل للحفظ والمراجعة</span>' +
      '</div>' +
      '<div class="sra-dos-tabs">' +
        '<button type="button" class="sra-dos-tab ' + (activeDossierTab === "lineage" ? "active" : "") + '" data-sra-dostab="lineage">📜 النسب الكامل والأسماء</button>' +
        '<button type="button" class="sra-dos-tab ' + (activeDossierTab === "wives" ? "active" : "") + '" data-sra-dostab="wives">👑 أمهات المؤمنين (11)</button>' +
        '<button type="button" class="sra-dos-tab ' + (activeDossierTab === "children" ? "active" : "") + '" data-sra-dostab="children">🌿 الأبناء والبنات (7)</button>' +
        '<button type="button" class="sra-dos-tab ' + (activeDossierTab === "family" ? "active" : "") + '" data-sra-dostab="family">🏛️ الأعمام والعمات والمرضعات</button>' +
        '<button type="button" class="sra-dos-tab ' + (activeDossierTab === "all" ? "active" : "") + '" data-sra-dostab="all">📋 عرض البطاقة كاملة</button>' +
      '</div>' +
      lineageHtml +
      wivesHtml +
      childrenHtml +
      familyHtml +
    '</section>';
  }

  function renderSeerahAcademy() {
    const root = document.getElementById("seerahAcademyRoot");
    if (!root) return;
    root.style.setProperty("--sra-fs", String(fontScale));

    const course = getCourse();
    if (!course.length) {
      root.innerHTML = '<div style="text-align:center;padding:30px;color:var(--muted);">جاري تحميل منهج سلسلة معرفة الرسول ﷺ...</div>';
      return;
    }

    // ================= 1. شاشة اختبار الدرس =================
    if (viewMode === "quiz" && currentLessonId) {
      const les = course.find((x) => x.id === currentLessonId);
      if (!les) { viewMode = "roadmap"; renderSeerahAcademy(); return; }

      const qs = les.quiz || [];
      let score = 0;
      if (quizSubmitted) {
        qs.forEach((q, i) => { if (quizAnswers[i] === q.ans) score++; });
      }
      const pct = qs.length ? Math.round((score / qs.length) * 100) : 0;
      const reqPass = Math.ceil(qs.length * PASS_RATIO);
      const passedNow = quizSubmitted && (score / Math.max(1, qs.length)) >= PASS_RATIO;
      const nextLes = course.find((x) => x.num === les.num + 1);

      let resultBannerHtml = "";
      if (quizSubmitted) {
        resultBannerHtml = passedNow
          ? '<div class="sra-cert-card">' +
              '<div style="font-size:1.12rem;font-weight:900;color:var(--gold);">🎉 مبارك لك! اجتزت اختبار الدرس ' + les.num + ' بتفوق (' + score + ' / ' + qs.length + ' — ' + pct + '%)</div>' +
              '<div style="font-size:0.85rem;color:var(--text);line-height:1.7;">' +
                (nextLes ? ('🔓 تم فتح الدرس التالي تلقائياً: <strong>الدرس ' + nextLes.num + ': ' + esc(nextLes.title) + '</strong>') : '🏆 ما شاء الله! أتممت جميع دروس سلسلة معرفة الرسول ﷺ الـ 20 بنجاح — شهادتك جاهزة للتحميل الآن!') +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                (nextLes ? '<button type="button" class="sra-btn gold" id="sraGoNextLessonBtn">الانتقال إلى الدرس ' + nextLes.num + ' ←</button>' : '<button type="button" class="sra-btn gold" id="sraBackRoadmapDoneBtn">🏆 استلام شهادة الإتمام ←</button>') +
                '<button type="button" class="sra-btn" id="sraRetryQuizBtn">↻ إعادة الاختبار</button>' +
              '</div>' +
            '</div>'
          : '<div class="sra-q-card" style="border-color:rgba(239,68,68,0.5);background:rgba(239,68,68,0.08);">' +
              '<div style="font-size:1rem;font-weight:900;color:#f87171;">درجتك: ' + score + ' / ' + qs.length + ' (' + pct + '%) — المطلوب ' + reqPass + ' / ' + qs.length + ' (80%) لفتح الدرس التالي</div>' +
              '<div style="font-size:0.83rem;color:var(--muted);line-height:1.7;">اقرأ التوضيحات العلمية أسفل الإجابات بالأسفل لترسيخ المعلومة، ثم أعد الاختبار الآن!</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="sra-btn gold" id="sraRetryQuizBtn">↻ إعادة الاختبار الآن</button>' +
                '<button type="button" class="sra-btn" id="sraBackToLessonBtn">📖 مراجعة الدرس أولاً</button>' +
              '</div>' +
            '</div>';
      }

      const answeredCnt = Object.keys(quizAnswers).length;

      root.innerHTML = [
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
        '  <button type="button" class="sra-btn" id="sraQuizBackBtn">' + SVG.back + '<span>العودة لمادة الدرس</span></button>',
        '  <span class="sra-pill gold">اختبار إتقان الدرس ' + les.num + ' • المطلوب ' + reqPass + ' / ' + qs.length + ' (80%)</span>',
        '</div>',

        '<div class="sra-reader-hero">',
        '  <span class="sra-pill gold">' + SVG.quiz + '<span>اختبار الفهم والعمق</span></span>',
        '  <h2 style="margin:0;font-family:\'Amiri\',serif;font-size:1.55rem;color:var(--gold);">الدرس ' + les.num + ': ' + esc(les.title) + '</h2>',
        '  <div style="font-size:0.82rem;color:var(--muted);">أجب عن الأسئلة الـ ' + qs.length + ' بدقة؛ اجتياز هذا الاختبار يفتح لك الدرس ' + (nextLes ? nextLes.num : "والشهادة النهائية") + ' مباشرةً.</div>',
        '</div>',

        resultBannerHtml,

        qs.map((qObj, qIdx) => {
          const picked = quizAnswers[qIdx];
          return '<article class="sra-q-card">' +
            '<div style="font-size:0.93rem;font-weight:800;line-height:1.65;color:var(--text);">' +
              '<span style="color:var(--gold);">س' + (qIdx + 1) + ':</span> ' + esc(qObj.q) +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:7px;">' +
              qObj.opts.map((opt, oIdx) => {
                let cls = "sra-q-opt";
                if (!quizSubmitted && picked === oIdx) cls += " selected";
                if (quizSubmitted) {
                  if (oIdx === qObj.ans) cls += " correct";
                  else if (picked === oIdx && picked !== qObj.ans) cls += " wrong";
                }
                const letters = ["أ", "ب", "ج", "د"];
                return '<button type="button" class="' + cls + '" data-sra-pick="' + qIdx + ":" + oIdx + '" ' + (quizSubmitted ? "disabled" : "") + '>' +
                  '<span style="width:24px;height:24px;border-radius:7px;background:rgba(224,190,116,0.16);color:var(--gold);display:grid;place-items:center;flex-shrink:0;font-size:0.75rem;">' + letters[oIdx] + '</span>' +
                  '<span style="flex:1;">' + esc(opt) + '</span>' +
                '</button>';
              }).join("") +
            '</div>' +
            (quizSubmitted ? '<div class="sra-q-exp"><strong style="color:var(--gold);">💡 التوضيح العلمي:</strong> ' + esc(qObj.exp) + '</div>' : '') +
          '</article>';
        }).join("\n"),

        (!quizSubmitted
          ? '<button type="button" class="sra-btn emerald" id="sraSubmitQuizBtn" style="padding:13px;font-size:0.95rem;">' + SVG.check + '<span>تسليم الاختبار وظهور النتيجة (' + answeredCnt + ' / ' + qs.length + ')</span></button>'
          : '')
      ].join("\n");

      document.getElementById("sraQuizBackBtn").onclick = () => { viewMode = "lesson"; renderSeerahAcademy(); window.scrollTo({ top: 0, behavior: "smooth" }); };
      document.getElementById("sraBackToLessonBtn")?.addEventListener("click", () => { viewMode = "lesson"; renderSeerahAcademy(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      document.getElementById("sraBackRoadmapDoneBtn")?.addEventListener("click", () => { viewMode = "roadmap"; renderSeerahAcademy(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      document.getElementById("sraRetryQuizBtn")?.addEventListener("click", () => {
        quizAnswers = {};
        quizSubmitted = false;
        renderSeerahAcademy();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      document.getElementById("sraGoNextLessonBtn")?.addEventListener("click", () => {
        if (nextLes) {
          currentLessonId = nextLes.id;
          viewMode = "lesson";
          quizAnswers = {};
          quizSubmitted = false;
          renderSeerahAcademy();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });

      root.querySelectorAll("[data-sra-pick]").forEach((btn) => {
        btn.onclick = () => {
          if (quizSubmitted) return;
          const [qi, oi] = btn.dataset.sraPick.split(":").map(Number);
          quizAnswers[qi] = oi;
          renderSeerahAcademy();
        };
      });

      document.getElementById("sraSubmitQuizBtn")?.addEventListener("click", () => {
        if (Object.keys(quizAnswers).length < qs.length) {
          return notify("أجب عن جميع الأسئلة الـ " + qs.length + " أولاً قبل التسليم.");
        }
        quizSubmitted = true;
        let sc = 0;
        qs.forEach((q, i) => { if (quizAnswers[i] === q.ans) sc++; });
        const p = Math.round((sc / Math.max(1, qs.length)) * 100);
        if ((sc / Math.max(1, qs.length)) >= PASS_RATIO) {
          const prevBest = progress.passed[les.id];
          if (!prevBest || sc >= prevBest.score) {
            progress.passed[les.id] = { score: sc, total: qs.length, pct: p, at: Date.now() };
          }
          saveProgress();
          notify("🔓 أحسنت! اجتزت الدرس " + les.num + " بنجاح وفُتح الدرس التالي ✓");
        } else {
          notify("حصلت على " + sc + "/" + qs.length + " — راجع التوضيحات وأعد المحاولة.");
        }
        renderSeerahAcademy();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }

    // ================= 2. شاشة دراسة الدرس المعمّق =================
    if (viewMode === "lesson" && currentLessonId) {
      const les = course.find((x) => x.id === currentLessonId);
      if (!les) { viewMode = "roadmap"; renderSeerahAcademy(); return; }

      const passedInfo = progress.passed[les.id] || null;
      const nextLes = course.find((x) => x.num === les.num + 1);
      const nextUnlocked = nextLes ? isLessonUnlocked(nextLes.num) : false;
      const myNote = notesMap[les.id] || "";

      root.innerHTML = [
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
        '  <button type="button" class="sra-btn" id="sraLessonBackBtn">' + SVG.back + '<span>خريطة السلسلة (20 درساً)</span></button>',
        '  <div style="display:flex;gap:6px;align-items:center;">',
        '    <button type="button" class="sra-btn" id="sraFontMinus" style="min-height:33px;padding:3px 10px;">A−</button>',
        '    <button type="button" class="sra-btn" id="sraFontPlus" style="min-height:33px;padding:3px 10px;">A+</button>',
        '    <span class="sra-pill ' + (passedInfo ? "green" : "gold") + '">' + (passedInfo ? ("✓ مُجتاز (" + passedInfo.score + "/" + passedInfo.total + ")") : ("الدرس " + les.num + " / " + course.length)) + '</span>',
        '  </div>',
        '</div>',

        '<div class="sra-reader-hero">',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '    <span class="sra-pill gold">' + esc(les.eraLabel) + '</span>',
        '    <span class="sra-pill">' + esc(les.period) + '</span>',
        '    <span class="sra-pill">' + SVG.pin + '<span>' + esc(les.location) + '</span></span>',
        '  </div>',
        '  <h2 style="margin:0;font-family:\'Amiri\',serif;font-size:clamp(1.45rem,3.5vw,1.9rem);color:var(--gold);line-height:1.45;">الدرس ' + les.num + ': ' + esc(les.title) + '</h2>',
        '  <p style="margin:0;font-size:calc(0.9rem * var(--sra-fs, 1));line-height:1.9;color:var(--text);">' + esc(les.overview) + '</p>',
        '  <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">',
        '    <span style="font-size:0.75rem;color:var(--muted);font-weight:800;">أبرز الشخصيات:</span>',
             (les.figures || []).map((fg) => '<span class="sra-pill">' + esc(fg) + '</span>').join(""),
        '  </div>',
        '</div>',

        (les.dossier ? renderDossierHtml(les.dossier) : ""),

        // المحاور التحليلية المعمّقة
        (les.sections || []).map((sec) =>
          '<article class="sra-sec-card">' +
            '<h3>' + esc(sec.h) + '</h3>' +
            '<p>' + esc(sec.b) + '</p>' +
          '</article>'
        ).join("\n"),

        // الشواهد القرآنية الكريمة
        '<div style="display:flex;align-items:center;gap:7px;font-family:\'Amiri\',serif;font-size:1.25rem;color:var(--gold);font-weight:800;margin-top:4px;">' + SVG.book + '<span>الشواهد القرآنية المرتبطة بالدرس</span></div>',
        (les.ayat || []).map((ay) =>
          '<article class="sra-ayah-card">' +
            '<div class="sra-ayah-txt">' + esc(ay.text) + '</div>' +
            '<div style="font-size:0.84rem;line-height:1.78;color:var(--text);"><strong style="color:var(--gold);">📖 التفسير والربط بالسيرة:</strong> ' + esc(ay.tafsir) + '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<span class="sra-pill gold">' + esc(ay.ref) + '</span>' +
              '<a class="sra-btn" href="mushaf.html?surah=' + ay.s + '&ayah=' + ay.a + '" style="min-height:32px;padding:4px 10px;font-size:0.75rem;">' + SVG.book + '<span>قراءة في المصحف</span></a>' +
            '</div>' +
          '</article>'
        ).join("\n"),

        // الأحاديث النبوية الصحيحة
        '<div style="display:flex;align-items:center;gap:7px;font-family:\'Amiri\',serif;font-size:1.25rem;color:var(--gold);font-weight:800;margin-top:4px;">' + SVG.hadith + '<span>الأحاديث النبوية الصحيحة الموثّقة</span></div>',
        (les.hadiths || []).map((h, hIdx) =>
          '<article class="sra-hadith-card">' +
            '<p class="sra-hadith-txt">' + esc(h.text) + '</p>' +
            '<div style="font-size:0.82rem;line-height:1.75;color:var(--muted);padding:8px 11px;border-radius:11px;background:color-mix(in srgb,var(--bg) 56%,var(--surface));"><strong style="color:var(--gold);">💎 فائدة واستنباط:</strong> ' + esc(h.insight) + '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<span class="sra-pill green">✓ ' + esc(h.src) + '</span>' +
              '<button type="button" class="sra-btn" data-sra-copy-h="' + hIdx + '" style="min-height:31px;padding:3px 10px;font-size:0.74rem;">' + SVG.copy + '<span>نسخ الحديث</span></button>' +
            '</div>' +
          '</article>'
        ).join("\n"),

        // الدروس والعبر العملية
        '<div class="sra-lessons-box">' +
          '<strong style="color:var(--gold);font-size:0.95rem;">🌟 الدروس والوقفات التربوية العملية لحياتنا:</strong>' +
          '<ul>' + (les.lessons || []).map((l) => '<li>' + esc(l) + '</li>').join("") + '</ul>' +
        '</div>',

        // دفتر فوائد الطالب الخاص بهذا الدرس
        '<div class="sra-lessons-box">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;">' +
            '<strong style="color:var(--gold);font-size:0.86rem;">✍️ فوائدك وملاحظاتك الشخصية على هذا الدرس (تُحفظ تلقائياً):</strong>' +
          '</div>' +
          '<textarea id="sraStudentNoteInp" class="sra-note-box" placeholder="دوّن أبرز فائدة لمست قلبك في هذا الدرس لتعود إليها لاحقاً...">' + esc(myNote) + '</textarea>' +
        '</div>',

        // بوابة الاختبار الإلزامي لفتح الدرس التالي
        '<div class="sra-cert-card" style="text-align:center;">',
        '  <div style="font-size:0.98rem;font-weight:900;color:var(--gold);">' + (passedInfo ? ("✅ أحسنت! اجتزت اختبار هذا الدرس بدرجة " + passedInfo.score + " / " + passedInfo.total) : ("📝 هل أتممت دراسة الدرس " + les.num + " بتركيز؟")) + '</div>',
        '  <div style="font-size:0.82rem;color:var(--text);line-height:1.65;">' + (passedInfo ? "يمكنك الانتقال للدرس التالي أو إعادة الاختبار لمراجعة معلوماتك." : ("اجتز الاختبار المعمّق (" + les.quiz.length + " أسئلة — المطلوب " + Math.ceil(les.quiz.length * PASS_RATIO) + "/" + les.quiz.length + " على الأقل) لفتح " + (nextLes ? ("الدرس " + nextLes.num + " فوراً") : "شهادة إتمام السلسلة الكاملة!"))) + '</div>',
        '  <div style="display:flex;justify-content:center;gap:9px;flex-wrap:wrap;margin-top:4px;">',
        '    <button type="button" class="sra-btn gold" id="sraStartQuizBtn" style="padding:11px 22px;font-size:0.9rem;">' + SVG.quiz + '<span>' + (passedInfo ? "إعادة اختبار الدرس" : "ابدأ اختبار الدرس لفتح التالي ←") + '</span></button>',
        (nextLes && nextUnlocked ? '<button type="button" class="sra-btn emerald" id="sraJumpNextBtn" style="padding:11px 18px;">الدرس التالي (' + nextLes.num + ') ←</button>' : ''),
        '  </div>',
        '</div>'
      ].join("\n");

      document.getElementById("sraLessonBackBtn").onclick = () => { viewMode = "roadmap"; renderSeerahAcademy(); window.scrollTo({ top: 0, behavior: "smooth" }); };
      document.getElementById("sraFontMinus").onclick = () => {
        fontScale = Math.max(0.86, Number((fontScale - 0.08).toFixed(2)));
        try { localStorage.setItem(FSCALE_KEY, String(fontScale)); } catch {}
        renderSeerahAcademy();
      };
      document.getElementById("sraFontPlus").onclick = () => {
        fontScale = Math.min(1.28, Number((fontScale + 0.08).toFixed(2)));
        try { localStorage.setItem(FSCALE_KEY, String(fontScale)); } catch {}
        renderSeerahAcademy();
      };
      document.getElementById("sraStudentNoteInp").addEventListener("input", (e) => {
        notesMap[les.id] = e.target.value;
        saveNotes();
      });
      root.querySelectorAll("[data-sra-copy-h]").forEach((btn) => {
        btn.onclick = () => {
          const h = les.hadiths[Number(btn.dataset.sraCopyH)];
          if (h && navigator.clipboard) {
            navigator.clipboard.writeText(h.text + "\n[" + h.src + "]\n— سلسلة معرفة الرسول ﷺ • منصة تلاوات")
              .then(() => notify("تم نسخ الحديث الصحيح ✓")).catch(() => {});
          }
        };
      });
      root.querySelectorAll("[data-sra-dostab]").forEach((btn) => {
        btn.onclick = () => { activeDossierTab = btn.dataset.sraDostab; renderSeerahAcademy(); };
      });
      document.getElementById("sraStartQuizBtn").onclick = () => {
        quizAnswers = {};
        quizSubmitted = false;
        viewMode = "quiz";
        renderSeerahAcademy();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      document.getElementById("sraJumpNextBtn")?.addEventListener("click", () => {
        if (nextLes) {
          currentLessonId = nextLes.id;
          viewMode = "lesson";
          renderSeerahAcademy();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
      return;
    }

    // ================= 3. الشاشة الرئيسية: خريطة سلسلة معرفة الرسول ﷺ (20 درساً متدرجاً) =================
    const passedCount = getPassedCount();
    const totalCount = course.length;
    const totalQuizQs = course.reduce((acc, l) => acc + (l.quiz ? l.quiz.length : 0), 0);
    const progPct = Math.round((passedCount / Math.max(1, totalCount)) * 100);
    const avgPct = getAverageScorePct();
    const rankLbl = getScholarRank(passedCount);
    const nextStudyLesson = course.find((l) => isLessonUnlocked(l.num) && !isLessonPassed(l.id)) || course[0];
    const allCompleted = passedCount >= totalCount;

    const filtered = activeEra === "all" ? course : course.filter((l) => l.era === activeEra);

    root.innerHTML = [
      '<div class="sra-hero">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
      '    <span class="sra-pill gold">' + SVG.seal + '<span>' + esc(rankLbl) + '</span></span>',
      '    <span class="sra-pill green">منهج معمّق بالقرآن والصحيحين</span>',
      '  </div>',
      '  <h2>سلسلة معرفة الرسول ﷺ الكاملة</h2>',
      '  <p>رحلة دراسية متدرّجة وعميقة عبر السيرة النبوية كاملة من قبل المولد الشريف عام الفيل حتى اللحظات الأخيرة والانتقال إلى الرفيق الأعلى ﷺ — <strong>20 درساً معمّقاً بالآيات والأحاديث الصحيحة</strong>؛ لا يُفتح أي درس إلا بعد إتقانك واجتيازك لاختبار الدرس السابق (80%).</p>',
      '  <div class="sra-stats-grid">',
      '    <div class="sra-stat"><strong>' + passedCount + ' / ' + totalCount + '</strong><span>دروس مُجتازة</span></div>',
      '    <div class="sra-stat"><strong>' + progPct + '%</strong><span>نسبة الإنجاز</span></div>',
      '    <div class="sra-stat"><strong>' + (passedCount ? (avgPct + "%") : "—") + '</strong><span>متوسط اختباراتك</span></div>',
      '    <div class="sra-stat"><strong>' + totalQuizQs + '</strong><span>سؤال إتقان عميق</span></div>',
      '  </div>',
      '  <div class="sra-prog-track"><div class="sra-prog-fill" style="width:' + progPct + '%;"></div></div>',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">',
      (!allCompleted
        ? '<button type="button" class="sra-btn gold" id="sraContinueBtn" style="flex:1;min-width:210px;padding:11px;font-size:0.88rem;">' + SVG.book + '<span>' + (passedCount === 0 ? "ابدأ الرحلة من الدرس 1 الآن ←" : ("تابع دراستك: الدرس " + nextStudyLesson.num + " ←")) + '</span></button>'
        : ''),
      '  </div>',
      '  <div class="filter-group">' +
          ERAS.map((er) => '<button type="button" class="pill ' + (activeEra === er.key ? "active" : "") + '" data-sra-era="' + er.key + '">' + esc(er.label) + '</button>').join("") +
      '  </div>',
      '</div>',

      // شهادة الإتمام الذهبية تظهر تلقائياً عند إتمام الـ 20 درساً!
      (allCompleted
        ? '<div class="sra-cert-card">' +
            '<div style="display:flex;align-items:center;gap:8px;font-size:1.08rem;font-weight:900;color:var(--gold);">' + SVG.award + '<span>🏆 مبارك إتمام سلسلة معرفة الرسول ﷺ كاملةً (20 / 20 درساً)!</span></div>' +
            '<div style="font-size:0.83rem;color:var(--text);line-height:1.7;">اكتب اسمك الكريم لتحميل شهادة الإتمام والإتقان الفاخرة بصيغة PNG:</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<input type="text" id="sraCertNameInp" class="input-search" style="flex:1;min-width:190px;" value="' + esc(progress.studentName) + '" placeholder="اكتب اسمك الثلاثي للشهادة..." />' +
              '<button type="button" class="sra-btn gold" id="sraDownloadCertBtn">' + SVG.award + '<span>تحميل الشهادة PNG</span></button>' +
            '</div>' +
          '</div>'
        : ''),

      // خريطة الدروس الـ 20 بنظام القفل المتدرّج
      '<div class="sra-roadmap">' +
        filtered.map((les) => {
          const passed = progress.passed[les.id] || null;
          const unlocked = isLessonUnlocked(les.num);
          const stateCls = passed ? "is-passed is-open" : (unlocked ? "is-open" : "is-locked");
          const dotCls = passed ? "passed" : (unlocked ? "open" : "locked");
          const dotInner = passed ? SVG.check : (unlocked ? String(les.num) : SVG.lock);

          return '<article class="sra-lesson-card ' + stateCls + '" data-sra-lesson="' + les.id + '" data-sra-unlocked="' + (unlocked ? "1" : "0") + '" data-sra-num="' + les.num + '">' +
            '<span class="sra-dot ' + dotCls + '">' + dotInner + '</span>' +
            '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
              '<div style="flex:1;min-width:200px;">' +
                '<div style="font-size:0.74rem;font-weight:800;color:var(--muted);">الدرس ' + les.num + ' • ' + esc(les.eraLabel) + ' • ' + esc(les.period) + '</div>' +
                '<h3 style="margin:3px 0 0;font-family:\'Amiri\',serif;font-size:1.22rem;color:' + (unlocked ? "var(--gold)" : "var(--muted)") + ';line-height:1.45;">' + esc(les.title) + '</h3>' +
              '</div>' +
              (passed
                ? '<span class="sra-pill green">' + SVG.check + '<span>مُجتاز (' + passed.score + '/' + passed.total + ')</span></span>'
                : (unlocked
                    ? '<span class="sra-pill gold">' + SVG.unlock + '<span>مفتوح للدراسة ←</span></span>'
                    : '<span class="sra-pill locked">' + SVG.lock + '<span>مقفل (أنهِ اختبار درس ' + (les.num - 1) + ')</span></span>')) +
            '</div>' +
            '<div style="font-size:0.8rem;color:var(--muted);line-height:1.68;">' + esc(les.overview.slice(0, 145)) + '...</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<span class="sra-pill">📚 ' + les.sections.length + ' محاور معمّقة</span>' + (les.dossier ? '<span class="sra-pill gold">🪪 الهوية والبيت النبوي</span>' : '') + '' +
              '<span class="sra-pill">📖 ' + les.ayat.length + ' شواهد قرآنية</span>' +
              '<span class="sra-pill">🕌 ' + les.hadiths.length + ' أحاديث صحيحة</span>' +
              '<span class="sra-pill">📝 اختبار ' + les.quiz.length + ' أسئلة</span>' +
            '</div>' +
          '</article>';
        }).join("\n") +
      '</div>'
    ].join("\n");

    document.getElementById("sraContinueBtn")?.addEventListener("click", () => {
      if (nextStudyLesson) {
        currentLessonId = nextStudyLesson.id;
        viewMode = "lesson";
        renderSeerahAcademy();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    document.getElementById("sraDownloadCertBtn")?.addEventListener("click", () => {
      const nm = document.getElementById("sraCertNameInp")?.value.trim() || "طالب السيرة النبوية";
      progress.studentName = nm;
      saveProgress();
      exportCertificatePng(nm);
    });

    root.querySelectorAll("[data-sra-era]").forEach((btn) => {
      btn.onclick = () => { activeEra = btn.dataset.sraEra; renderSeerahAcademy(); };
    });

    root.querySelectorAll("[data-sra-lesson]").forEach((card) => {
      card.onclick = () => {
        const unlocked = card.dataset.sraUnlocked === "1";
        const num = Number(card.dataset.sraNum);
        if (!unlocked) {
          notify("🔒 الدرس " + num + " مقفل — يجب اجتياز اختبار الدرس " + (num - 1) + " أولاً (بنسبة 80% على الأقل) لفتحه!");
          return;
        }
        currentLessonId = card.dataset.sraLesson;
        viewMode = "lesson";
        renderSeerahAcademy();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });
  }

  function mountSeerahAcademy() {
    injectStyles();

    // اختصار سريع بارز في الرئيسية (#homeQuickHub)
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-seerah="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-seerah="1">' +
          '<span class="qh-ico" style="color:var(--gold);display:grid;place-items:center;"><span style="width:23px;height:23px;display:inline-flex;">' + SVG.seal + '</span></span>' +
          '<strong>معرفة الرسول ﷺ</strong><small>20 درساً + اختبارات</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-seerah="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="seerah"]')?.click();
      };
    }

    renderSeerahAcademy();
    window.openTilawatSeerahAcademy = () => {
      document.querySelector('.nav-btn[data-tab="seerah"]')?.click();
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountSeerahAcademy, 180));
  } else {
    setTimeout(mountSeerahAcademy, 180);
  }
})();
