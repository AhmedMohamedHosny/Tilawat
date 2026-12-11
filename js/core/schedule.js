// schedule.js — جدول الطاعة والمهام اليومية (مزامنة سحابية + بطاقة التقرير الأسبوعي PNG)
(() => {
  const CONFIG_KEY = "tilawat_schedule_config_v1";
  const LOGS_KEY = "tilawat_schedule_logs_v1";
  const UPDATED_KEY = "tilawat_schedule_updated_v1";

  const WEEK_DAYS = [
    { day: 6, short: "سبت", name: "السبت" },
    { day: 0, short: "أحد", name: "الأحد" },
    { day: 1, short: "إثنين", name: "الإثنين" },
    { day: 2, short: "ثلاثاء", name: "الثلاثاء" },
    { day: 3, short: "أربعاء", name: "الأربعاء" },
    { day: 4, short: "خميس", name: "الخميس" },
    { day: 5, short: "جمعة", name: "الجمعة" }
  ];

  const ICONS = {
    fard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c-3.5 3-5.5 6-5.5 9.5h11C17.5 8 15.5 5 12 2z"/><path d="M4 21h16M6.5 11.5V21M17.5 11.5V21M10 21v-4a2 2 0 0 1 4 0v4"/></svg>`,
    sunnah: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><path d="m17 4 .7 1.4L19 6l-1.3.6L17 8l-.7-1.4L15 6l1.3-.6Z"/></svg>`,
    adhkar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="1.4" fill="currentColor"/><circle cx="18.9" cy="8" r="1.4" fill="currentColor"/><circle cx="18.9" cy="16" r="1.4" fill="currentColor"/><circle cx="12" cy="20" r="1.4" fill="currentColor"/><circle cx="5.1" cy="16" r="1.4" fill="currentColor"/><circle cx="5.1" cy="8" r="1.4" fill="currentColor"/></svg>`,
    quran: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h7a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2.5 2.5 0 0 1 2.5-2.5H22z"/></svg>`,
    custom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c.5 3.5-2 5.5-2 8.5a4 4 0 0 0 8 0c0-3.2-2-5.5-2.5-7.5 2.8 1.8 4.5 4.9 4.5 8.5A8 8 0 0 1 4 13.5c0-4 2.8-7.5 8-11.5z"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`,
    trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
    report: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 17v-5M12 17V7M16 17v-8"/></svg>`,
    cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`
  };

  const CATEGORIES = [
    { id: "fard", title: "الصلوات المفروضة", sub: "الفرائض الخمس في أوقاتها", icon: ICONS.fard },
    { id: "sunnah", title: "السنن الرواتب والنوافل", sub: "اختر ما تداوم عليه يومياً", icon: ICONS.sunnah },
    { id: "adhkar", title: "الأذكار اليومية", sub: "حصن المسلم وذكر الله", icon: ICONS.adhkar },
    { id: "quran", title: "القرآن الكريم", sub: "ورد التلاوة والحفظ والسور اليومية", icon: ICONS.quran },
    { id: "custom", title: "مهامي الخاصة", sub: "عادات وأهداف أضفتها بنفسك", icon: ICONS.custom }
  ];

  const PRESET_TASKS = [
    { id: "p_fajr", cat: "fard", title: "صلاة الفجر", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_dhuhr", cat: "fard", title: "صلاة الظهر", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_asr", cat: "fard", title: "صلاة العصر", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_maghrib", cat: "fard", title: "صلاة المغرب", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_isha", cat: "fard", title: "صلاة العشاء", note: "في وقتها", defaultOn: true, freq: "daily" },

    { id: "s_fajr", cat: "sunnah", title: "سنة الفجر (ركعتان قبلية)", note: "خير من الدنيا وما فيها", defaultOn: true, freq: "daily" },
    { id: "s_duha", cat: "sunnah", title: "صلاة الضحى", note: "صلاة الأوابين", defaultOn: false, freq: "daily" },
    { id: "s_dhuhr_pre", cat: "sunnah", title: "سنة الظهر القبلية (4 ركعات)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_dhuhr_post", cat: "sunnah", title: "سنة الظهر البعدية (ركعتان)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_maghrib", cat: "sunnah", title: "سنة المغرب البعدية (ركعتان)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_isha", cat: "sunnah", title: "سنة العشاء البعدية (ركعتان)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_witr", cat: "sunnah", title: "قيام الليل وصلاة الوتر", note: "خاتمة صلاة الليل", defaultOn: true, freq: "daily" },

    { id: "a_sabah", cat: "adhkar", title: "أذكار الصباح", note: "بعد الفجر حتى الشروق", defaultOn: true, freq: "daily" },
    { id: "a_masa", cat: "adhkar", title: "أذكار المساء", note: "بعد العصر حتى المغرب", defaultOn: true, freq: "daily" },
    { id: "a_after_prayer", cat: "adhkar", title: "أذكار بعد الصلوات", note: "تسبيح وآية الكرسي", defaultOn: true, freq: "daily" },
    { id: "a_sleep", cat: "adhkar", title: "أذكار النوم", note: "قبل النوم مباشرة", defaultOn: true, freq: "daily" },
    { id: "a_istighfar", cat: "adhkar", title: "ورد الاستغفار والصلاة على النبي ﷺ", note: "100 مرة يومياً", defaultOn: false, freq: "daily" },

    { id: "q_wird", cat: "quran", title: "ورد القراءة اليومي من المصحف", note: "صفحاتك اليومية", defaultOn: true, freq: "daily", link: "mushaf.html" },
    { id: "q_hifz", cat: "quran", title: "ورد الحفظ والمراجعة", note: "تثبيت المحفوظ", defaultOn: false, freq: "daily", link: "mushaf.html" },
    { id: "q_mulk", cat: "quran", title: "قراءة سورة الملك قبل النوم", note: "المنجية من عذاب القبر", defaultOn: false, freq: "daily", link: "mushaf.html?surah=67" },
    { id: "q_kahf", cat: "quran", title: "قراءة سورة الكهف", note: "يوم الجمعة فقط • نور ما بين الجمعتين", defaultOn: true, freq: "days", days: [5], link: "mushaf.html?surah=18" }
  ];

  // ================= STORAGE & CLOUD SYNC =================
  function loadConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || "null");
      if (saved && Array.isArray(saved.enabledIds)) return saved;
    } catch {}
    return {
      initialized: false,
      enabledIds: PRESET_TASKS.filter((t) => t.defaultOn).map((t) => t.id),
      customTasks: []
    };
  }

  function loadLogs() {
    try { return JSON.parse(localStorage.getItem(LOGS_KEY) || "{}"); } catch { return {}; }
  }

  let cloudSyncTimer = null;
  function queueCloudPush() {
    const updatedAt = Date.now();
    localStorage.setItem(UPDATED_KEY, String(updatedAt));
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      if (typeof window.tilawatPushScheduleCloud === "function") {
        window.tilawatPushScheduleCloud({ config, logs, updatedAt });
      }
    }, 650);
  }

  function saveConfig(cfg) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
    queueCloudPush();
  }

  function saveLogs(l) {
    localStorage.setItem(LOGS_KEY, JSON.stringify(l));
    queueCloudPush();
  }

  function dateKeyFromDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getWeekDatesMap() {
    const now = new Date();
    const todayKey = dateKeyFromDate(now);
    const daysSinceSat = (now.getDay() + 1) % 7;
    const satDate = new Date(now);
    satDate.setDate(now.getDate() - daysSinceSat);

    return WEEK_DAYS.map((wd, idx) => {
      const d = new Date(satDate);
      d.setDate(satDate.getDate() + idx);
      const dk = dateKeyFromDate(d);
      return {
        ...wd,
        date: d,
        dateKey: dk,
        dayNum: d.getDate(),
        isToday: dk === todayKey,
        isFuture: dk > todayKey
      };
    });
  }

  function escapeHtml(s = "") {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  let config = loadConfig();
  let logs = loadLogs();
  let viewMode = config.initialized ? "board" : "setup";
  let selectedDateKey = dateKeyFromDate(new Date());
  let draftFreq = "daily";
  let draftDays = [1, 4];

  // استقبال بيانات المزامنة من Firestore عند تسجيل الدخول
  window.tilawatApplyCloudSchedule = (cloudData) => {
    if (!cloudData) return;
    if (cloudData.config && Array.isArray(cloudData.config.enabledIds)) {
      config = cloudData.config;
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    }
    if (cloudData.logs && typeof cloudData.logs === "object") {
      logs = cloudData.logs;
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
    }
    localStorage.setItem(UPDATED_KEY, String(cloudData.updatedAt || Date.now()));
    viewMode = config.initialized ? "board" : "setup";
    render();
  };

  function getAllActiveTasks() {
    const presets = PRESET_TASKS.filter((t) => config.enabledIds.includes(t.id));
    return [...presets, ...(config.customTasks || [])];
  }

  function getTasksForDate(dateObj) {
    const dow = dateObj.getDay();
    return getAllActiveTasks().filter((t) => (t.freq === "days" && Array.isArray(t.days) ? t.days.includes(dow) : true));
  }

  function computeStreaks() {
    let current = 0;
    let longest = 0;
    let run = 0;
    const d = new Date();
    for (let i = 0; i < 180; i++) {
      const key = dateKeyFromDate(d);
      const dayTasks = getTasksForDate(d);
      const done = Array.isArray(logs[key]) ? logs[key] : [];
      const doneCount = dayTasks.filter((t) => done.includes(t.id)).length;
      const achieved = dayTasks.length > 0 && doneCount >= Math.ceil(dayTasks.length * 0.5);
      if (achieved) {
        run++;
        if (run > longest) longest = run;
        if (i === current || (i === 1 && current === 0)) current = run;
      } else if (i === 0) {
        // اليوم لم ينتهِ بعد
      } else {
        if (i > 0 && current === 0) current = run;
        run = 0;
      }
      d.setDate(d.getDate() - 1);
    }
    return { current, longest: Math.max(longest, current) };
  }

  function formatDaysLabel(days = []) {
    if (!days.length) return "أيام محددة";
    return WEEK_DAYS.filter((w) => days.includes(w.day)).map((w) => w.short).join("، ");
  }

  // ================= WEEKLY REPORT CARD GENERATOR (1080x1350 PNG) =================
  function computeWeeklyMetrics() {
    const week = getWeekDatesMap();
    let totalTasks = 0, doneTasks = 0;
    let fardTotal = 0, fardDone = 0;
    let spiritualTotal = 0, spiritualDone = 0;

    const dailyBars = week.map((w) => {
      const tasks = getTasksForDate(w.date);
      const doneIds = Array.isArray(logs[w.dateKey]) ? logs[w.dateKey] : [];
      const doneCnt = tasks.filter((t) => doneIds.includes(t.id)).length;
      const pct = tasks.length ? Math.round((doneCnt / tasks.length) * 100) : 0;

      if (!w.isFuture) {
        totalTasks += tasks.length;
        doneTasks += doneCnt;
        tasks.forEach((t) => {
          const isD = doneIds.includes(t.id);
          if (t.cat === "fard") { fardTotal++; if (isD) fardDone++; }
          if (t.cat === "adhkar" || t.cat === "quran") { spiritualTotal++; if (isD) spiritualDone++; }
        });
      }
      return { short: w.short, pct, isFuture: w.isFuture, isToday: w.isToday };
    });

    const overallPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const fardPct = fardTotal ? Math.round((fardDone / fardTotal) * 100) : 0;
    const spiritualPct = spiritualTotal ? Math.round((spiritualDone / spiritualTotal) * 100) : 0;
    const streaks = computeStreaks();

    let totalSec = 0;
    let userName = "";
    if (typeof window.tilawatGetUserReportMeta === "function") {
      const meta = window.tilawatGetUserReportMeta();
      totalSec = meta.totalListeningSeconds || 0;
      userName = meta.userName || "";
    } else {
      try { totalSec = JSON.parse(localStorage.getItem("listening_stats") || "{}").totalSeconds || 0; } catch {}
    }

    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const listenText = hrs > 0 ? `${hrs} س ${mins} د` : `${mins} دقيقة`;

    const rangeLabel = `${week[0].date.toLocaleDateString("ar-EG", { day: "numeric", month: "short" })} — ${week[6].date.toLocaleDateString("ar-EG", { day: "numeric", month: "short" })}`;

    return { overallPct, fardPct, spiritualPct, listenText, streaks, dailyBars, rangeLabel, userName, doneTasks, totalTasks };
  }

  function ensureReportModal() {
    let modal = document.getElementById("schWeeklyReportModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "schWeeklyReportModal";
    modal.className = "modal-backdrop hidden";
    modal.innerHTML = `
      <div class="modal sch-report-modal">
        <div class="modal-head">
          <h3 style="margin:0; color:var(--gold);">بطاقة التقرير الأسبوعي</h3>
          <button type="button" class="icon-btn round-icon-btn" id="closeSchReportBtn">✕</button>
        </div>
        <div class="sch-report-stage">
          <canvas id="schReportCanvas"></canvas>
        </div>
        <div class="sch-report-actions">
          <button type="button" class="btn-primary" id="schShareReportBtn">مشاركة البطاقة ↗</button>
          <button type="button" class="btn-outline" id="schDownloadReportBtn">تنزيل PNG ⬇</button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    modal.querySelector("#closeSchReportBtn").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

    modal.querySelector("#schDownloadReportBtn").addEventListener("click", () => {
      const c = document.getElementById("schReportCanvas");
      c.toBlob((blob) => {
        const a = document.createElement("a");
        a.download = `tilawat_weekly_report_${dateKeyFromDate(new Date())}.png`;
        a.href = URL.createObjectURL(blob);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    });

    modal.querySelector("#schShareReportBtn").addEventListener("click", () => {
      const c = document.getElementById("schReportCanvas");
      c.toBlob(async (blob) => {
        const file = new File([blob], "tilawat_weekly_report.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: "تقريري الأسبوعي في منصة تلاوات" }); return; } catch {}
        }
        const a = document.createElement("a");
        a.download = file.name;
        a.href = URL.createObjectURL(blob);
        a.click();
      }, "image/png");
    });

    return modal;
  }

  async function openWeeklyReportCard() {
    const modal = ensureReportModal();
    modal.classList.remove("hidden");
    const canvas = document.getElementById("schReportCanvas");
    const ctx = canvas.getContext("2d");
    const m = computeWeeklyMetrics();

    const W = 1080, H = 1350;
    canvas.width = W;
    canvas.height = H;

    try { await document.fonts.load("bold 48px 'Amiri'"); } catch {}
    try { await document.fonts.load("700 32px 'IBM Plex Sans Arabic'"); } catch {}

    // 1. Luxury Obsidian-Emerald background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0f3327");
    bg.addColorStop(0.55, "#081c15");
    bg.addColorStop(1, "#040d0a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial gold halo
    const halo = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 340, 420);
    halo.addColorStop(0, "rgba(224,190,116,0.16)");
    halo.addColorStop(1, "transparent");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // Double gold border
    ctx.strokeStyle = "#e0be74";
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 38, W - 76, H - 76);
    ctx.strokeStyle = "rgba(224,190,116,0.35)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(56, 56, W - 112, H - 112);

    ctx.textAlign = "center";
    ctx.direction = "rtl";

    // 2. Header
    ctx.fillStyle = "#e0be74";
    ctx.font = "bold 28px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText(m.userName ? `تقرير الإنجاز الأسبوعي • ${m.userName}` : "تقرير الإنجاز الأسبوعي", W / 2, 128);

    ctx.fillStyle = "#f7f3e8";
    ctx.font = "bold 52px 'Amiri', serif";
    ctx.fillText("جدول الطاعة والعبادات", W / 2, 195);

    ctx.fillStyle = "rgba(247,243,232,0.68)";
    ctx.font = "500 26px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText(m.rangeLabel, W / 2, 240);

    // 3. Center Circular Ring
    const cx = W / 2, cy = 415, r = 122;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 22;
    ctx.stroke();

    const ringGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    ringGrad.addColorStop(0, "#f2d68a");
    ringGrad.addColorStop(1, "#4ade80");
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * m.overallPct) / 100);
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.fillStyle = "#e0be74";
    ctx.font = "800 66px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText(`${m.overallPct}%`, cx, cy + 16);

    ctx.fillStyle = "rgba(247,243,232,0.75)";
    ctx.font = "500 24px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText(`أتممت ${m.doneTasks} من ${m.totalTasks} مهمة`, cx, cy + 60);

    // 4. Four KPI Glass Tiles (2x2)
    const tiles = [
      { label: "الالتزام بالصلوات الخمس", val: `${m.fardPct}%`, color: "#4ade80" },
      { label: "الأذكار وورد القرآن", val: `${m.spiritualPct}%`, color: "#e0be74" },
      { label: "ساعات الاستماع للقرآن", val: m.listenText, color: "#93c5fd" },
      { label: "أطول سلسلة استمرار", val: `${m.streaks.longest} ${m.streaks.longest === 1 ? "يوم" : "أيام"}`, color: "#fbbf24" }
    ];

    const tileW = 430, tileH = 148, gapX = 32, gapY = 24;
    const startX = (W - (tileW * 2 + gapX)) / 2;
    const startY = 590;

    tiles.forEach((t, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = startX + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);

      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.strokeStyle = "rgba(224,190,116,0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, tileW, tileH, 22);
      else ctx.rect(x, y, tileW, tileH);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(247,243,232,0.72)";
      ctx.font = "500 24px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText(t.label, x + tileW / 2, y + 52);

      ctx.fillStyle = t.color;
      ctx.font = "700 44px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText(t.val, x + tileW / 2, y + 114);
    });

    // 5. 7-Day Commitment Bar Chart
    const chartBoxX = 94, chartBoxY = 935, chartBoxW = W - 188, chartBoxH = 260;
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.strokeStyle = "rgba(224,190,116,0.22)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(chartBoxX, chartBoxY, chartBoxW, chartBoxH, 22);
    else ctx.rect(chartBoxX, chartBoxY, chartBoxW, chartBoxH);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e0be74";
    ctx.font = "700 24px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText("الإنجاز اليومي خلال الأسبوع", W / 2, chartBoxY + 42);

    const barMaxH = 128;
    const barBaseY = chartBoxY + 196;
    const slotW = (chartBoxW - 60) / 7;

    m.dailyBars.forEach((b, idx) => {
      // رسم من اليمين لليسار (السبت يمين -> الجمعة يسار)
      const bx = chartBoxX + chartBoxW - 30 - slotW * (idx + 0.5);
      const bw = 42;
      const bh = Math.max(10, Math.round((b.pct / 100) * barMaxH));

      // الخلفية
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx - bw / 2, barBaseY - barMaxH, bw, barMaxH, 10);
      else ctx.rect(bx - bw / 2, barBaseY - barMaxH, bw, barMaxH);
      ctx.fill();

      // العمود المملوء
      if (!b.isFuture && b.pct > 0) {
        const bGrad = ctx.createLinearGradient(0, barBaseY - bh, 0, barBaseY);
        bGrad.addColorStop(0, b.pct === 100 ? "#4ade80" : "#f2d68a");
        bGrad.addColorStop(1, b.pct === 100 ? "#16a34a" : "#b88b3a");
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx - bw / 2, barBaseY - bh, bw, bh, 10);
        else ctx.rect(bx - bw / 2, barBaseY - bh, bw, bh);
        ctx.fill();
      }

      ctx.fillStyle = b.isToday ? "#e0be74" : "rgba(247,243,232,0.75)";
      ctx.font = b.isToday ? "700 22px 'IBM Plex Sans Arabic', sans-serif" : "500 21px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText(b.short, bx, barBaseY + 34);
    });

    // 6. Signature Footer
    ctx.fillStyle = "rgba(224,190,116,0.85)";
    ctx.font = "600 24px 'IBM Plex Sans Arabic', sans-serif";
    ctx.fillText("منصة تلاوات • القرآن الكريم وجدول الطاعة", W / 2, H - 82);
  }

  // ================= SETUP VIEW =================
  function renderSetupView(root) {
    const totalSelected = config.enabledIds.length + (config.customTasks?.length || 0);

    const presetSectionsHtml = CATEGORIES.filter((c) => c.id !== "custom")
      .map((cat) => {
        const items = PRESET_TASKS.filter((t) => t.cat === cat.id);
        const allChecked = items.every((t) => config.enabledIds.includes(t.id));
        return `
        <div class="sch-setup-card">
          <div class="sch-setup-head">
            <div class="sch-cat-title-wrap">
              <span class="sch-cat-icon">${cat.icon}</span>
              <div><h4>${cat.title}</h4><p>${cat.sub}</p></div>
            </div>
            <button type="button" class="sch-toggle-all-btn" data-toggle-cat="${cat.id}">
              ${allChecked ? "إلغاء الكل" : "تحديد الكل"}
            </button>
          </div>
          <div class="sch-preset-grid">
            ${items
              .map((t) => {
                const on = config.enabledIds.includes(t.id);
                const badge = t.freq === "days" ? formatDaysLabel(t.days) : "يومياً";
                return `
                <button type="button" class="sch-pick-chip ${on ? "is-picked" : ""}" data-pick-preset="${t.id}">
                  <span class="sch-pick-box">${on ? ICONS.check : ""}</span>
                  <span class="sch-pick-text">
                    <strong>${escapeHtml(t.title)}</strong>
                    <small>${escapeHtml(t.note)} • ${badge}</small>
                  </span>
                </button>`;
              })
              .join("")}
          </div>
        </div>`;
      })
      .join("");

    const customListHtml = (config.customTasks || []).length
      ? config.customTasks
          .map(
            (t) => `
          <div class="sch-custom-row">
            <div class="sch-custom-info">
              <strong>${escapeHtml(t.title)}</strong>
              <small>${t.freq === "days" ? `أيام: ${formatDaysLabel(t.days)}` : "مهمة يومية"}</small>
            </div>
            <button type="button" class="sch-del-btn" data-del-custom="${t.id}" aria-label="حذف">${ICONS.trash}</button>
          </div>`
          )
          .join("")
      : `<p class="sch-empty-hint">لم تضف مهاماً مخصصة بعد — يمكنك إضافة ورد إضافي، مذاكرة، أو صيام الإثنين والخميس.</p>`;

    root.innerHTML = `
      <div class="sch-setup-hero">
        <div class="sch-hero-badge">${ICONS.trophy}<span>صمّم جدولك اليومي</span></div>
        <h2>اختر مهامك وابنِ جدولك الخاص</h2>
        <p>حدد الصلوات والسنن والأذكار التي تناسب يومك، وأضف مهامك الخاصة — وتُحفظ تلقائياً في حسابك السحابي عند تسجيل الدخول.</p>
      </div>

      ${presetSectionsHtml}

      <div class="sch-setup-card sch-custom-builder">
        <div class="sch-setup-head">
          <div class="sch-cat-title-wrap">
            <span class="sch-cat-icon">${ICONS.custom}</span>
            <div><h4>أضف مهامك الخاصة</h4><p>مهام يومية أو محددة لأيام معينة من الأسبوع</p></div>
          </div>
        </div>

        <form id="schAddCustomForm" class="sch-custom-form">
          <div class="sch-form-row">
            <input type="text" id="schCustomTitle" class="sch-input" placeholder="اكتب اسم المهمة (مثال: صيام سنة، مذاكرة ساعة...)" maxlength="80" required />
            <select id="schCustomCat" class="sch-select" aria-label="التصنيف">
              <option value="custom">مهامي الخاصة</option>
              <option value="fard">الصلوات</option>
              <option value="sunnah">السنن والنوافل</option>
              <option value="adhkar">الأذكار</option>
              <option value="quran">القرآن الكريم</option>
            </select>
          </div>

          <div class="sch-freq-bar">
            <button type="button" class="sch-freq-btn ${draftFreq === "daily" ? "active" : ""}" data-set-freq="daily">يومية (كل يوم)</button>
            <button type="button" class="sch-freq-btn ${draftFreq === "days" ? "active" : ""}" data-set-freq="days">أيام معينة من الأسبوع</button>
          </div>

          <div class="sch-days-picker ${draftFreq === "days" ? "" : "hidden"}" id="schDaysPicker">
            ${WEEK_DAYS.map(
              (w) => `
              <button type="button" class="sch-day-pill ${draftDays.includes(w.day) ? "active" : ""}" data-pick-day="${w.day}">
                ${w.short}
              </button>`
            ).join("")}
          </div>

          <div class="sch-form-row" style="margin-top:4px;">
            <input type="time" id="schCustomAlarmTime" class="sch-input" style="direction:ltr;" title="وقت المنبّه أو التذكير (اختياري)" />
            <select id="schCustomAlarmMode" class="sch-select" aria-label="نوع التنبيه">
              <option value="alarm">⏰ منبّه يرن بالنغمة</option>
              <option value="reminder">🔔 إشعار بصوت</option>
            </select>
          </div>
          <button type="submit" class="sch-add-btn">${ICONS.plus}<span>إضافة المهمة للجدول</span></button>
        </form>

        <div class="sch-custom-list">${customListHtml}</div>
      </div>

      <div class="sch-sticky-save-bar">
        <div>
          <strong>إجمالي مهام جدولك: ${totalSelected} مهمة</strong>
          <small>يمكنك تعديل الجدول أو استخراج التقرير الأسبوعي في أي وقت</small>
        </div>
        <button type="button" class="sch-primary-cta" id="schFinishSetupBtn" ${totalSelected === 0 ? "disabled" : ""}>
          <span>اعتماد وعرض جدولي</span>${ICONS.check}
        </button>
      </div>
    `;

    root.querySelectorAll("[data-pick-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickPreset;
        config.enabledIds = config.enabledIds.includes(id)
          ? config.enabledIds.filter((x) => x !== id)
          : [...config.enabledIds, id];
        saveConfig(config);
        render();
      });
    });

    root.querySelectorAll("[data-toggle-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catIds = PRESET_TASKS.filter((t) => t.cat === btn.dataset.toggleCat).map((t) => t.id);
        const allOn = catIds.every((id) => config.enabledIds.includes(id));
        if (allOn) config.enabledIds = config.enabledIds.filter((id) => !catIds.includes(id));
        else catIds.forEach((id) => { if (!config.enabledIds.includes(id)) config.enabledIds.push(id); });
        saveConfig(config);
        render();
      });
    });

    root.querySelectorAll("[data-set-freq]").forEach((btn) => {
      btn.addEventListener("click", () => { draftFreq = btn.dataset.setFreq; render(); });
    });

    root.querySelectorAll("[data-pick-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = Number(btn.dataset.pickDay);
        draftDays = draftDays.includes(d) ? draftDays.filter((x) => x !== d) : [...draftDays, d];
        btn.classList.toggle("active", draftDays.includes(d));
      });
    });

    root.querySelector("#schAddCustomForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = root.querySelector("#schCustomTitle").value.trim();
      const cat = root.querySelector("#schCustomCat").value || "custom";
      if (!title) return;
      if (draftFreq === "days" && !draftDays.length) return alert("اختر يوماً واحداً على الأقل.");
      const newTid = "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
      const alTime = root.querySelector("#schCustomAlarmTime")?.value || "";
      const alMode = root.querySelector("#schCustomAlarmMode")?.value || "alarm";
      config.customTasks = config.customTasks || [];
      config.customTasks.push({
        id: newTid,
        cat,
        title,
        note: draftFreq === "days" ? formatDaysLabel(draftDays) : "مهمة يومية",
        freq: draftFreq,
        days: draftFreq === "days" ? [...draftDays] : undefined
      });
      if (alTime) {
        config.taskAlarms = config.taskAlarms || {};
        config.taskAlarms[newTid] = { alarmTime: alTime, alarmMode: alMode, alarmSoundId: alMode === "alarm" ? "tone_fajr_chime" : "notif_soft_chime" };
      }
      saveConfig(config);
      syncAllTaskAlarmsToEngine(Boolean(alTime));
      render();
    });

    root.querySelectorAll("[data-del-custom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        config.customTasks = (config.customTasks || []).filter((t) => t.id !== btn.dataset.delCustom);
        saveConfig(config);
        render();
      });
    });

    root.querySelector("#schFinishSetupBtn")?.addEventListener("click", () => {
      if (config.enabledIds.length + (config.customTasks?.length || 0) === 0) return;
      config.initialized = true;
      saveConfig(config);
      viewMode = "board";
      selectedDateKey = dateKeyFromDate(new Date());
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ================= ACTIVE BOARD VIEW =================
  function renderBoardView(root) {
    const weekDays = getWeekDatesMap();
    const activeDayObj = weekDays.find((w) => w.dateKey === selectedDateKey) || weekDays.find((w) => w.isToday) || weekDays[0];
    selectedDateKey = activeDayObj.dateKey;

    const tasksToday = getTasksForDate(activeDayObj.date);
    const doneIds = Array.isArray(logs[selectedDateKey]) ? logs[selectedDateKey] : [];
    const doneCount = tasksToday.filter((t) => doneIds.includes(t.id)).length;
    const totalCount = tasksToday.length;
    const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
    const streaks = computeStreaks();
    const isCloudLogged = window.tilawatGetUserReportMeta?.().isLoggedIn;

    const radius = 46;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (pct / 100) * circ;

    let motivation = "ابدأ يومك بذكر الله والصلوات في أوقاتها";
    if (pct === 100 && totalCount > 0) motivation = "ما شاء الله! أتممت جدولك اليومي بالكامل، تقبّل الله منك";
    else if (pct >= 70) motivation = "إنجاز رائع! خطوات قليلة وتُتمّ جدولك بالكامل";
    else if (pct >= 35) motivation = "أحسنت، استمر على هذا الثبات والهمّة";

    const formattedDate = activeDayObj.date.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });

    const groupedHtml = CATEGORIES.map((cat) => {
      const catTasks = tasksToday.filter((t) => t.cat === cat.id);
      if (!catTasks.length) return "";
      const catDone = catTasks.filter((t) => doneIds.includes(t.id)).length;
      return `
        <div class="sch-group-block">
          <div class="sch-group-head">
            <div class="sch-cat-title-wrap">
              <span class="sch-cat-icon">${cat.icon}</span>
              <h4>${cat.title}</h4>
            </div>
            <span class="sch-cat-counter ${catDone === catTasks.length ? "is-complete" : ""}">${catDone} / ${catTasks.length}</span>
          </div>
          <div class="sch-tasks-list">
            ${catTasks
              .map((t) => {
                const isDone = doneIds.includes(t.id);
                const freqTag = t.freq === "days" ? `<span class="sch-task-tag">${formatDaysLabel(t.days)}</span>` : "";
                const ta = (config.taskAlarms && config.taskAlarms[t.id]) ? config.taskAlarms[t.id] : null;
                const alBadge = (ta && ta.alarmTime) ? (ta.alarmMode === "alarm" ? "⏰ " : "🔔 ") + ta.alarmTime : "⏰";
                const alBtn = `<button type="button" class="sch-task-link" data-task-alarm="${t.id}" title="${ta && ta.alarmTime ? "تعديل منبّه المهمة" : "تعيين منبّه وتذكير لهذه المهمة"}" style="width:auto;padding:4px 8px;font-size:11px;font-weight:800;white-space:nowrap;${ta && ta.alarmTime ? "border-color:#e0be74;color:#e0be74;background:rgba(224,190,116,0.14);" : ""}" onclick="event.stopPropagation()">${alBadge}</button>`;
                const quickLink = t.link ? `<a class="sch-task-link" href="${t.link}" title="فتح مباشر" onclick="event.stopPropagation()">${ICONS.external}</a>` : "";
                return `
                <div class="sch-task-item ${isDone ? "is-done" : ""}" data-toggle-task="${t.id}" role="button" tabindex="0">
                  <span class="sch-check-circle">${isDone ? ICONS.check : ""}</span>
                  <div class="sch-task-body">
                    <div class="sch-task-title">${escapeHtml(t.title)}</div>
                    <div class="sch-task-meta"><span>${escapeHtml(t.note || "مهمة يومية")}</span>${freqTag}</div>
                  </div>
                  ${alBtn}
                  ${quickLink}
                </div>`;
              })
              .join("")}
          </div>
        </div>`;
    }).join("");

    const celebrationBanner =
      pct === 100 && totalCount > 0
        ? `<div class="sch-celebrate-banner">
            <span class="sch-celebrate-icon">${ICONS.trophy}</span>
            <div>
              <strong>يوم مبارك مكتمل الإنجاز (100%)</strong>
              <p>بارك الله في وقتك وثبّتك على الطاعة — يمكنك استخراج بطاقة التقرير الأسبوعي ومشاركتها.</p>
            </div>
          </div>`
        : "";
// فحص مواقيت وصيام السنن
    const fastingLog = JSON.parse(localStorage.getItem("tilawat_fasting_log_v1") || "[]");
    const isFastingToday = fastingLog.includes(selectedDateKey);

    const nowD = activeDayObj.date;
    const dow = nowD.getDay(); // 1=Mon, 4=Thu
    let fastingReason = "";
    if (dow === 1) fastingReason = "سنة يوم الإثنين • تُعرض فيه الأعمال على الله";
    else if (dow === 4) fastingReason = "سنة يوم الخميس • تُعرض فيه الأعمال على الله";
    else if (dow === 0) fastingReason = "تذكير: غداً الإثنين سنة الصيام";
    else if (dow === 3) fastingReason = "تذكير: غداً الخميس سنة الصيام";

    // جلب اليوم الهجري من الذاكرة إن وُجد لمعرفة الأيام البيض
    try {
      const hijriStr = document.getElementById("prayerHijriDate")?.textContent || "";
      const hDay = parseInt(hijriStr.match(/\d+/)?.[0] || "0");
      if ([13, 14, 15].includes(hDay)) fastingReason = `صيام الأيام البيض (${hDay} هـ) • كصيام الدهر`;
      else if (hDay === 12) fastingReason = "تذكير: غداً أول الأيام البيض (13 هـ)";
    } catch {}

    const fastingCardHtml = fastingReason ? `
      <div class="fasting-tracker-card">
        <div class="fasting-info-wrap">
          <div class="fasting-icon-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
          </div>
          <div class="fasting-details">
            <h4>${fastingReason}</h4>
            <p>سجّل صيامك ليُحفظ في سجلك الإيماني وتقريرك الأسبوعي</p>
          </div>
        </div>
        <button type="button" class="fasting-toggle-btn ${isFastingToday ? "is-fasting" : ""}" id="schFastingBtn">
          <span>${isFastingToday ? "صائم اليوم بحمد الله ✓" : "سجّل: أنا صائم اليوم"}</span>
        </button>
      </div>` : "";
    root.innerHTML = `
    ${fastingCardHtml}
      <div class="sch-board-hero">
        <div class="sch-ring-wrap">
          <svg class="sch-ring-svg" viewBox="0 0 112 112">
            <defs>
              <linearGradient id="schGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#f2d68a"/>
                <stop offset="100%" stop-color="#6fbf73"/>
              </linearGradient>
            </defs>
            <circle class="sch-ring-bg" cx="56" cy="56" r="${radius}"/>
            <circle class="sch-ring-fill" cx="56" cy="56" r="${radius}"
              stroke="url(#schGoldGrad)"
              stroke-dasharray="${circ.toFixed(2)}"
              stroke-dashoffset="${offset.toFixed(2)}"/>
          </svg>
          <div class="sch-ring-center"><strong>${pct}%</strong><span>إنجاز</span></div>
        </div>

        <div class="sch-hero-details">
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="sch-date-pill">${formattedDate}${activeDayObj.isToday ? " • اليوم" : ""}</span>
            <span class="sch-cloud-pill ${isCloudLogged ? "is-synced" : ""}">${ICONS.cloud}<span>${isCloudLogged ? "مزامنة سحابية ✓" : "محفوظ على الجهاز"}</span></span>
          </div>
          <h2>جدول الطاعة والمهام</h2>
          <p class="sch-motivation">${motivation}</p>

          <div class="sch-hero-metrics">
            <div class="sch-metric-chip">${ICONS.check}<span>المنجز: <strong>${doneCount}/${totalCount}</strong></span></div>
            <div class="sch-metric-chip is-streak">${ICONS.flame}<span>الاستمرار: <strong>${streaks.current} ${streaks.current === 1 ? "يوم" : "أيام"}</strong></span></div>
          </div>

          <div class="sch-hero-actions" style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="sch-edit-btn is-report" id="schWeeklyReportBtn">${ICONS.report}<span>بطاقة التقرير الأسبوعي</span></button>
            <button type="button" class="sch-edit-btn" id="schOpenSetupBtn">${ICONS.edit}<span>تعديل الجدول</span></button>
          </div>
        </div>
      </div>

      <div class="sch-week-strip">
        ${weekDays
          .map((w) => {
            const wTasks = getTasksForDate(w.date);
            const wDone = (logs[w.dateKey] || []).filter((id) => wTasks.some((t) => t.id === id)).length;
            const fullDone = wTasks.length > 0 && wDone === wTasks.length;
            return `
            <button type="button"
              class="sch-week-day ${w.dateKey === selectedDateKey ? "is-selected" : ""} ${w.isToday ? "is-today" : ""} ${fullDone ? "is-full" : ""}"
              data-select-date="${w.dateKey}">
              <span class="sch-wd-name">${w.short}</span>
              <span class="sch-wd-num">${w.dayNum}</span>
              <span class="sch-wd-dot"></span>
            </button>`;
          })
          .join("")}
      </div>

      ${celebrationBanner}

      <div class="sch-groups-wrap">
        ${groupedHtml || `<div class="sch-empty-board"><p>لا توجد مهام مجدولة لهذا اليوم.</p><button type="button" class="sch-primary-cta" id="schEmptyEditBtn">تخصيص جدولي</button></div>`}
      </div>
    `;

    root.querySelector("#schWeeklyReportBtn")?.addEventListener("click", openWeeklyReportCard);
    root.querySelector("#schOpenSetupBtn")?.addEventListener("click", () => { viewMode = "setup"; render(); });
    root.querySelector("#schEmptyEditBtn")?.addEventListener("click", () => { viewMode = "setup"; render(); });

    root.querySelectorAll("[data-select-date]").forEach((btn) => {
      btn.addEventListener("click", () => { selectedDateKey = btn.dataset.selectDate; render(); });
    });

    root.querySelectorAll("[data-task-alarm]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const tid = btn.dataset.taskAlarm;
        const allT = [...PRESET_TASKS, ...(config.customTasks || [])];
        const tObj = allT.find((x) => x.id === tid);
        if (!tObj || typeof window.openTilawatTaskAlarmModal !== "function") return;
        const cur = (config.taskAlarms && config.taskAlarms[tid]) ? config.taskAlarms[tid] : {};
        window.openTilawatTaskAlarmModal({ ...tObj, ...cur }, (res) => {
          config.taskAlarms = config.taskAlarms || {};
          if (!res || !res.alarmTime) {
            delete config.taskAlarms[tid];
            if (typeof showToast === "function") showToast("تم إلغاء منبّه المهمة ✓");
          } else {
            config.taskAlarms[tid] = res;
          }
          saveConfig(config);
          syncAllTaskAlarmsToEngine(Boolean(res && res.alarmTime));
          render();
        });
      });
    });

    root.querySelectorAll("[data-toggle-task]").forEach((row) => {
      const toggle = () => {
        const taskId = row.dataset.toggleTask;
        const arr = Array.isArray(logs[selectedDateKey]) ? [...logs[selectedDateKey]] : [];
        const idx = arr.indexOf(taskId);
        if (idx >= 0) arr.splice(idx, 1);
        else { arr.push(taskId); if (navigator.vibrate) navigator.vibrate(18); }
        logs[selectedDateKey] = arr;
        saveLogs(logs);
        render();
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
    root.querySelector("#schFastingBtn")?.addEventListener("click", () => {
      let fLog = JSON.parse(localStorage.getItem("tilawat_fasting_log_v1") || "[]");
      if (fLog.includes(selectedDateKey)) {
        fLog = fLog.filter((x) => x !== selectedDateKey);
        if (typeof showToast === "function") showToast("تم إلغاء تسجيل الصيام لهذا اليوم.");
      } else {
        fLog.push(selectedDateKey);
        if (navigator.vibrate) navigator.vibrate(25);
        if (typeof showToast === "function") showToast("تقبّل الله صيامك وطاعتك 🌿");
      }
      localStorage.setItem("tilawat_fasting_log_v1", JSON.stringify(fLog));
      queueCloudPush();
      render();
    });
  }

  function syncAllTaskAlarmsToEngine(showMsg = false) {
    if (typeof window.syncTilawatTaskAlarms !== "function") return;
    const map = config.taskAlarms || {};
    const allActive = [
      ...PRESET_TASKS.filter((t) => (config.enabledIds || []).includes(t.id)),
      ...(config.customTasks || [])
    ];
    const items = [];
    allActive.forEach((t) => {
      const a = map[t.id];
      if (a && a.alarmTime) {
        items.push({
          id: t.id,
          title: t.title,
          freq: t.freq,
          days: t.days,
          alarmTime: a.alarmTime,
          alarmMode: a.alarmMode || "alarm",
          alarmSoundId: a.alarmSoundId || "tone_fajr_chime"
        });
      }
    });
    window.syncTilawatTaskAlarms(items, showMsg);
  }
  setTimeout(() => syncAllTaskAlarmsToEngine(false), 3600);

  function render() {
    const root = document.getElementById("scheduleRoot");
    if (!root) return;
    if (viewMode === "setup") renderSetupView(root);
    else renderBoardView(root);
  }

  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("click", (e) => {
    if (e.target.closest('[data-tab="schedule"]')) setTimeout(render, 20);
  });
  if (document.readyState !== "loading") render();
})();