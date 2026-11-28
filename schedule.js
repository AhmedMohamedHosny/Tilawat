// schedule.js - جدول الطاعة والمهام اليومية لمنصة تلاوات (SVG Pro Edition)
(() => {
  const CONFIG_KEY = "tilawat_schedule_config_v1";
  const LOGS_KEY = "tilawat_schedule_logs_v1";

  // أيام الأسبوع مرتبة من السبت للجمعة مع ربطها برقم Date.getDay() الصحيح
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
    external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`
  };

  const CATEGORIES = [
    { id: "fard", title: "الصلوات المفروضة", sub: "الفرائض الخمس في أوقاتها", icon: ICONS.fard },
    { id: "sunnah", title: "السنن الرواتب والنوافل", sub: "اختر ما تداوم عليه يومياً", icon: ICONS.sunnah },
    { id: "adhkar", title: "الأذكار اليومية", sub: "حصن المسلم وذكر الله", icon: ICONS.adhkar },
    { id: "quran", title: "القرآن الكريم", sub: "ورد التلاوة والحفظ والسور اليومية", icon: ICONS.quran },
    { id: "custom", title: "مهامي الخاصة", sub: "عادات وأهداف أضفتها بنفسك", icon: ICONS.custom }
  ];

  // المهام المقترحة الجاهزة
  const PRESET_TASKS = [
    // الصلوات المفروضة
    { id: "p_fajr", cat: "fard", title: "صلاة الفجر", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_dhuhr", cat: "fard", title: "صلاة الظهر", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_asr", cat: "fard", title: "صلاة العصر", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_maghrib", cat: "fard", title: "صلاة المغرب", note: "في وقتها", defaultOn: true, freq: "daily" },
    { id: "p_isha", cat: "fard", title: "صلاة العشاء", note: "في وقتها", defaultOn: true, freq: "daily" },

    // السنن الرواتب والنوافل
    { id: "s_fajr", cat: "sunnah", title: "سنة الفجر (ركعتان قبلية)", note: "خير من الدنيا وما فيها", defaultOn: true, freq: "daily" },
    { id: "s_duha", cat: "sunnah", title: "صلاة الضحى", note: "صلاة الأوابين", defaultOn: false, freq: "daily" },
    { id: "s_dhuhr_pre", cat: "sunnah", title: "سنة الظهر القبلية (4 ركعات)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_dhuhr_post", cat: "sunnah", title: "سنة الظهر البعدية (ركعتان)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_maghrib", cat: "sunnah", title: "سنة المغرب البعدية (ركعتان)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_isha", cat: "sunnah", title: "سنة العشاء البعدية (ركعتان)", note: "راتبة مؤكدة", defaultOn: false, freq: "daily" },
    { id: "s_witr", cat: "sunnah", title: "قيام الليل وصلاة الوتر", note: "خاتمة صلاة الليل", defaultOn: true, freq: "daily" },

    // الأذكار
    { id: "a_sabah", cat: "adhkar", title: "أذكار الصباح", note: "بعد الفجر حتى الشروق", defaultOn: true, freq: "daily" },
    { id: "a_masa", cat: "adhkar", title: "أذكار المساء", note: "بعد العصر حتى المغرب", defaultOn: true, freq: "daily" },
    { id: "a_after_prayer", cat: "adhkar", title: "أذكار بعد الصلوات", note: "تسبيح وآية الكرسي", defaultOn: true, freq: "daily" },
    { id: "a_sleep", cat: "adhkar", title: "أذكار النوم", note: "قبل النوم مباشرة", defaultOn: true, freq: "daily" },
    { id: "a_istighfar", cat: "adhkar", title: "ورد الاستغفار والصلاة على النبي ﷺ", note: "100 مرة يومياً", defaultOn: false, freq: "daily" },

    // القرآن الكريم
    { id: "q_wird", cat: "quran", title: "ورد القراءة اليومي من المصحف", note: "صفحاتك اليومية", defaultOn: true, freq: "daily", link: "mushaf.html" },
    { id: "q_hifz", cat: "quran", title: "ورد الحفظ والمراجعة", note: "تثبيت المحفوظ", defaultOn: false, freq: "daily", link: "mushaf.html" },
    { id: "q_mulk", cat: "quran", title: "قراءة سورة الملك قبل النوم", note: "المنجية من عذاب القبر", defaultOn: false, freq: "daily", link: "mushaf.html?surah=67" },
    { id: "q_kahf", cat: "quran", title: "قراءة سورة الكهف", note: "يوم الجمعة فقط • نور ما بين الجمعتين", defaultOn: true, freq: "days", days: [5], link: "mushaf.html?surah=18" }
  ];

  // ================= STATE & STORAGE =================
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

  function saveConfig(cfg) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  }

  function loadLogs() {
    try { return JSON.parse(localStorage.getItem(LOGS_KEY) || "{}"); } catch { return {}; }
  }

  function saveLogs(logs) {
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  }

  function dateKeyFromDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getWeekDatesMap() {
    // يبني تواريخ الأسبوع الحالي من السبت للجمعة حول تاريخ اليوم
    const now = new Date();
    const todayDow = now.getDay(); // 0=Sun..6=Sat
    const daysSinceSat = (todayDow + 1) % 7;
    const satDate = new Date(now);
    satDate.setDate(now.getDate() - daysSinceSat);

    return WEEK_DAYS.map((wd, idx) => {
      const d = new Date(satDate);
      d.setDate(satDate.getDate() + idx);
      return {
        ...wd,
        date: d,
        dateKey: dateKeyFromDate(d),
        dayNum: d.getDate(),
        isToday: dateKeyFromDate(d) === dateKeyFromDate(now)
      };
    });
  }

  function escapeHtml(s = "") {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  let config = loadConfig();
  let logs = loadLogs();
  let viewMode = config.initialized ? "board" : "setup"; // "setup" or "board"
  let selectedDateKey = dateKeyFromDate(new Date());

  // Custom task form draft state
  let draftFreq = "daily";
  let draftDays = [1, 4]; // الإثنين والخميس كمثال مبدئي عند اختيار أيام معينة

  function getAllActiveTasks() {
    const presets = PRESET_TASKS.filter((t) => config.enabledIds.includes(t.id));
    return [...presets, ...(config.customTasks || [])];
  }

  function getTasksForDate(dateObj) {
    const dow = dateObj.getDay();
    return getAllActiveTasks().filter((t) => {
      if (t.freq === "days" && Array.isArray(t.days)) {
        return t.days.includes(dow);
      }
      return true;
    });
  }

  function computeStreak() {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const key = dateKeyFromDate(d);
      const dayTasks = getTasksForDate(d);
      const done = Array.isArray(logs[key]) ? logs[key] : [];
      const doneCount = dayTasks.filter((t) => done.includes(t.id)).length;
      if (dayTasks.length > 0 && doneCount >= Math.ceil(dayTasks.length * 0.5)) {
        streak++;
      } else if (i === 0) {
        // اليوم لم يكتمل بعد — نفحص من أمس
      } else {
        break;
      }
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function formatDaysLabel(days = []) {
    if (!days.length) return "أيام محددة";
    return WEEK_DAYS.filter((w) => days.includes(w.day)).map((w) => w.short).join("، ");
  }

  // ================= RENDER SETUP / BUILDER VIEW =================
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
              <div>
                <h4>${cat.title}</h4>
                <p>${cat.sub}</p>
              </div>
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
      : `<p class="sch-empty-hint">لم تضف مهاماً مخصصة بعد — يمكنك إضافة ورد إضافي، مذاكرة، رياضة، أو صيام الإثنين والخميس.</p>`;

    root.innerHTML = `
      <div class="sch-setup-hero">
        <div class="sch-hero-badge">${ICONS.trophy}<span>صمّم جدولك اليومي</span></div>
        <h2>اختر مهامك وابنِ جدولك الخاص</h2>
        <p>حدد الصلوات والسنن والأذكار التي تناسب يومك، وأضف مهامك الخاصة سواء كانت يومية أو لأيام محددة من الأسبوع.</p>
      </div>

      ${presetSectionsHtml}

      <!-- إضافة مهام مخصصة -->
      <div class="sch-setup-card sch-custom-builder">
        <div class="sch-setup-head">
          <div class="sch-cat-title-wrap">
            <span class="sch-cat-icon">${ICONS.custom}</span>
            <div>
              <h4>أضف مهامك الخاصة</h4>
              <p>مهام يومية أو محددة لأيام معينة من الأسبوع</p>
            </div>
          </div>
        </div>

        <form id="schAddCustomForm" class="sch-custom-form">
          <div class="sch-form-row">
            <input type="text" id="schCustomTitle" class="sch-input" placeholder="اكتب اسم المهمة (مثال: صيام سنة، مذاكرة ساعة، بر الوالدين...)" maxlength="80" required />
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

          <button type="submit" class="sch-add-btn">
            ${ICONS.plus}
            <span>إضافة المهمة للجدول</span>
          </button>
        </form>

        <div class="sch-custom-list">${customListHtml}</div>
      </div>

      <div class="sch-sticky-save-bar">
        <div>
          <strong>إجمالي مهام جدولك: ${totalSelected} مهمة</strong>
          <small>يمكنك تعديل الجدول أو إضافة مهام في أي وقت لاحقاً</small>
        </div>
        <button type="button" class="sch-primary-cta" id="schFinishSetupBtn" ${totalSelected === 0 ? "disabled" : ""}>
          <span>اعتماد وعرض جدولي</span>
          ${ICONS.check}
        </button>
      </div>
    `;

    // Events for Setup View
    root.querySelectorAll("[data-pick-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickPreset;
        if (config.enabledIds.includes(id)) {
          config.enabledIds = config.enabledIds.filter((x) => x !== id);
        } else {
          config.enabledIds.push(id);
        }
        saveConfig(config);
        render();
      });
    });

    root.querySelectorAll("[data-toggle-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.dataset.toggleCat;
        const catIds = PRESET_TASKS.filter((t) => t.cat === catId).map((t) => t.id);
        const allOn = catIds.every((id) => config.enabledIds.includes(id));
        if (allOn) {
          config.enabledIds = config.enabledIds.filter((id) => !catIds.includes(id));
        } else {
          catIds.forEach((id) => {
            if (!config.enabledIds.includes(id)) config.enabledIds.push(id);
          });
        }
        saveConfig(config);
        render();
      });
    });

    root.querySelectorAll("[data-set-freq]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftFreq = btn.dataset.setFreq;
        render();
      });
    });

    root.querySelectorAll("[data-pick-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = Number(btn.dataset.pickDay);
        if (draftDays.includes(d)) {
          draftDays = draftDays.filter((x) => x !== d);
        } else {
          draftDays.push(d);
        }
        btn.classList.toggle("active", draftDays.includes(d));
      });
    });

    root.querySelector("#schAddCustomForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleInput = root.querySelector("#schCustomTitle");
      const catSelect = root.querySelector("#schCustomCat");
      const title = titleInput.value.trim();
      if (!title) return;
      if (draftFreq === "days" && draftDays.length === 0) {
        alert("اختر يوماً واحداً على الأقل للمهمة.");
        return;
      }
      config.customTasks = config.customTasks || [];
      config.customTasks.push({
        id: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        cat: catSelect.value || "custom",
        title,
        note: draftFreq === "days" ? formatDaysLabel(draftDays) : "مهمة يومية",
        freq: draftFreq,
        days: draftFreq === "days" ? [...draftDays] : undefined
      });
      saveConfig(config);
      render();
    });

    root.querySelectorAll("[data-del-custom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delCustom;
        config.customTasks = (config.customTasks || []).filter((t) => t.id !== id);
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

  // ================= RENDER ACTIVE SCHEDULE BOARD =================
  function renderBoardView(root) {
    const weekDays = getWeekDatesMap();
    const activeDayObj = weekDays.find((w) => w.dateKey === selectedDateKey) || weekDays.find((w) => w.isToday) || weekDays[0];
    selectedDateKey = activeDayObj.dateKey;

    const tasksToday = getTasksForDate(activeDayObj.date);
    const doneIds = Array.isArray(logs[selectedDateKey]) ? logs[selectedDateKey] : [];
    const doneCount = tasksToday.filter((t) => doneIds.includes(t.id)).length;
    const totalCount = tasksToday.length;
    const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
    const streak = computeStreak();

    // SVG Circular Progress Math (r = 46 => circumference ≈ 289.03)
    const radius = 46;
    const circ = 2 * Math.PI * radius;
    const offset = circ - (pct / 100) * circ;

    let motivation = "ابدأ يومك بذكر الله والصلوات في أوقاتها";
    if (pct === 100 && totalCount > 0) motivation = "ما شاء الله! أتممت جدولك اليومي بالكامل، تقبّل الله منك";
    else if (pct >= 70) motivation = "إنجاز رائع! خطوات قليلة وتُتمّ جدولك بالكامل";
    else if (pct >= 35) motivation = "أحسنت، استمر على هذا الثبات والهمّة";

    const formattedDate = activeDayObj.date.toLocaleDateString("ar-EG", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    // تجميع مهام اليوم حسب التصنيف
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
            <span class="sch-cat-counter ${catDone === catTasks.length ? "is-complete" : ""}">
              ${catDone} / ${catTasks.length}
            </span>
          </div>
          <div class="sch-tasks-list">
            ${catTasks
              .map((t) => {
                const isDone = doneIds.includes(t.id);
                const freqTag = t.freq === "days" ? `<span class="sch-task-tag">${formatDaysLabel(t.days)}</span>` : "";
                const quickLink = t.link
                  ? `<a class="sch-task-link" href="${t.link}" title="فتح مباشر" onclick="event.stopPropagation()">${ICONS.external}</a>`
                  : "";
                return `
                <div class="sch-task-item ${isDone ? "is-done" : ""}" data-toggle-task="${t.id}" role="button" tabindex="0">
                  <span class="sch-check-circle">${isDone ? ICONS.check : ""}</span>
                  <div class="sch-task-body">
                    <div class="sch-task-title">${escapeHtml(t.title)}</div>
                    <div class="sch-task-meta">
                      <span>${escapeHtml(t.note || "مهمة يومية")}</span>
                      ${freqTag}
                    </div>
                  </div>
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
              <p>بارك الله في وقتك وثبّتك على الطاعة — حافظ على هذا النهج الجميل.</p>
            </div>
          </div>`
        : "";

    root.innerHTML = `
      <!-- بطاقة الإنجاز الزمردية الذهبية -->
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
          <div class="sch-ring-center">
            <strong>${pct}%</strong>
            <span>إنجاز</span>
          </div>
        </div>

        <div class="sch-hero-details">
          <div class="sch-date-pill">${formattedDate}${activeDayObj.isToday ? " • اليوم" : ""}</div>
          <h2>جدول الطاعة والمهام</h2>
          <p class="sch-motivation">${motivation}</p>

          <div class="sch-hero-metrics">
            <div class="sch-metric-chip">
              ${ICONS.check}
              <span>المنجز: <strong>${doneCount}/${totalCount}</strong></span>
            </div>
            <div class="sch-metric-chip is-streak">
              ${ICONS.flame}
              <span>الاستمرار: <strong>${streak} ${streak === 1 ? "يوم" : "أيام"}</strong></span>
            </div>
          </div>

          <div class="sch-hero-actions">
            <button type="button" class="sch-edit-btn" id="schOpenSetupBtn">
              ${ICONS.edit}
              <span>تعديل الجدول وإضافة مهام</span>
            </button>
          </div>
        </div>
      </div>

      <!-- شريط أيام الأسبوع الـ 7 -->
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

    // Board Events
    root.querySelector("#schOpenSetupBtn")?.addEventListener("click", () => {
      viewMode = "setup";
      render();
    });
    root.querySelector("#schEmptyEditBtn")?.addEventListener("click", () => {
      viewMode = "setup";
      render();
    });

    root.querySelectorAll("[data-select-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedDateKey = btn.dataset.selectDate;
        render();
      });
    });

    root.querySelectorAll("[data-toggle-task]").forEach((row) => {
      const toggle = () => {
        const taskId = row.dataset.toggleTask;
        const arr = Array.isArray(logs[selectedDateKey]) ? [...logs[selectedDateKey]] : [];
        const idx = arr.indexOf(taskId);
        if (idx >= 0) {
          arr.splice(idx, 1);
        } else {
          arr.push(taskId);
          if (navigator.vibrate) navigator.vibrate(18);
        }
        logs[selectedDateKey] = arr;
        saveLogs(logs);
        render();
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function render() {
    const root = document.getElementById("scheduleRoot");
    if (!root) return;
    if (viewMode === "setup") renderSetupView(root);
    else renderBoardView(root);
  }

  // Initial render + re-render when user clicks schedule tab
  document.addEventListener("DOMContentLoaded", render);
  document.addEventListener("click", (e) => {
    if (e.target.closest('[data-tab="schedule"]')) {
      setTimeout(render, 20);
    }
  });
  if (document.readyState !== "loading") render();
})();