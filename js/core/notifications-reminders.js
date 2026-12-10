/* ============================================================================
 *  js/core/notifications-reminders.js — الإشعارات اليومية + الذكر الدوري التلقائي (v68)
 *  1) تذكيرات يومية ثابتة ومخصصة (أذكار الصباح، المساء، الملك، الكهف، الصلاة على النبي ﷺ)
 *  2) ذكر دوري تلقائي كل مدة يختارها المستخدم (15د / 30د / ساعة / ساعتين / أو مدة مخصصة)
 *  3) 20 ذكراً متنوعاً + إضافة وحذف أذكار المستخدم الخاصة + جدولة في خلفية أندرويد
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__TILAWAT_REMINDERS_LOADED__) return;
  window.__TILAWAT_REMINDERS_LOADED__ = true;

  const REM_STORAGE_KEY = "tilawat_daily_reminders_v1";
  const PD_STORAGE_KEY = "tilawat_periodic_dhikr_v68";

  const DEFAULT_REMINDERS = [
    { id: "rem_morning", title: "أذكار الصباح ☀️", body: "حصّن يومك بأذكار الصباح — بسم الله الذي لا يضر مع اسمه شيء", time: "07:00", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_evening", title: "أذكار المساء 🌇", body: "حان وقت أذكار المساء — أمسينا وأمسى الملك لله", time: "17:30", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_mulk", title: "سورة الملك قبل النوم 🌙", body: "اقرأ سورة تبارك فهي المنجية من عذاب القبر", time: "22:00", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_salawat", title: "الصلاة على النبي ﷺ 💚", body: "اللهم صلِّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين", time: "13:30", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_kahf", title: "سورة الكهف يوم الجمعة 📖", body: "نورٌ ما بين الجمعتين — لا تنسَ قراءة سورة الكهف وكثرة الصلاة على النبي ﷺ", time: "10:00", enabled: true, builtin: true, weeklyDay: 5 }
  ];

  const DEFAULT_PERIODIC_DHIKR_LIST = [
    "سبحان الله وبحمده، سبحان الله العظيم",
    "أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه",
    "لا حول ولا قوة إلا بالله العلي العظيم",
    "اللهم صلِّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين",
    "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
    "سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر",
    "لا إله إلا أنت سبحانك إني كنت من الظالمين",
    "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم",
    "اللهم إنك عفوٌ تحب العفو فاعفُ عنا",
    "يا حي يا قيوم برحمتك أستغيث أصلح لي شأني كله",
    "رضيت بالله رباً وبالإسلام ديناً وبمحمدٍ ﷺ نبياً ورسولاً",
    "اللهم أعنّي على ذكرك وشكرك وحسن عبادتك",
    "سبحان الله وبحمده عدد خلقه ورضا نفسه وزنة عرشه ومداد كلماته",
    "ربِّ اغفر لي ولوالديّ وللمؤمنين والمؤمنات يوم يقوم الحساب",
    "اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار",
    "اللهم يا مقلّب القلوب ثبّت قلبي على دينك",
    "أستغفر الله العظيم وأتوب إليه (ردّدها 3 مرات)",
    "اللهم اجعل القرآن العظيم ربيع قلوبنا ونور صدورنا",
    "الحمد لله حمداً كثيراً طيباً مباركاً فيه",
    "اللهم بارك لنا في أوقاتنا وأرزاقنا ووفقنا لما تحب وترضى"
  ];

  function loadReminders() {
    try {
      const saved = JSON.parse(localStorage.getItem(REM_STORAGE_KEY) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    return DEFAULT_REMINDERS.map((r) => ({ ...r }));
  }

  function loadPeriodicDhikr() {
    const def = {
      enabled: true,
      intervalMinutes: 30,
      customItems: [],
      useBuiltins: true
    };
    try {
      const saved = JSON.parse(localStorage.getItem(PD_STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") {
        return {
          enabled: Boolean(saved.enabled),
          intervalMinutes: Math.max(1, Number(saved.intervalMinutes) || 30),
          customItems: Array.isArray(saved.customItems) ? saved.customItems : [],
          useBuiltins: saved.useBuiltins !== false
        };
      }
    } catch {}
    return def;
  }

  let reminders = loadReminders();
  let pdConfig = loadPeriodicDhikr();
  let webFiredSet = new Set();
  let webPdTimer = null;
  let webPdCursor = 0;

  function saveReminders() { localStorage.setItem(REM_STORAGE_KEY, JSON.stringify(reminders)); }
  function savePeriodicDhikr() { localStorage.setItem(PD_STORAGE_KEY, JSON.stringify(pdConfig)); }
  function getNativePlugin() { return window.Capacitor?.Plugins?.TilawatAdhan || null; }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }
  function fireSwNotifSafe(title, body, tag = "tilawat-rem") {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then((reg) => {
        if (reg && typeof reg.showNotification === "function") {
          reg.showNotification(title, { body, icon: "assets/icon-192.png", badge: "assets/icon-192.png", tag }).catch(() => {});
        }
      }).catch(() => {});
    } else {
      try { new Notification(title, { body, icon: "assets/icon-192.png" }); } catch {}
    }
  }

  function escapeHtmlSafe(str) {
    return String(str || "").replace(/[&<>"']/g, function (m) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m];
    });
  }

  function getActiveDhikrPool() {
    const list = [];
    pdConfig.customItems.forEach((x) => { if (x && x.trim()) list.push(x.trim()); });
    if (pdConfig.useBuiltins || !list.length) {
      DEFAULT_PERIODIC_DHIKR_LIST.forEach((x) => list.push(x));
    }
    return list;
  }

  function formatIntervalLabel(mins) {
    if (mins < 60) return "كل " + mins + " دقيقة";
    if (mins === 60) return "كل ساعة";
    if (mins === 120) return "كل ساعتين";
    if (mins % 60 === 0) return "كل " + (mins / 60) + " ساعات";
    return "كل " + Math.floor(mins / 60) + " س و " + (mins % 60) + " د";
  }

  function computeNextTriggerMs(hhmm, weeklyDay) {
    const parts = String(hhmm || "08:00").split(":").map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);

    if (weeklyDay !== null && weeklyDay !== undefined) {
      let diffDays = (weeklyDay - now.getDay() + 7) % 7;
      if (diffDays === 0 && target <= now) diffDays = 7;
      target.setDate(target.getDate() + diffDays);
    } else if (target <= now) {
      target.setDate(target.getDate() + 1);
    }
    return target.getTime();
  }

  function formatTime12(hhmm) {
    const parts = String(hhmm || "08:00").split(":").map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const p = h >= 12 ? "م" : "ص";
    return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + " " + p;
  }

  async function syncNativePeriodicDhikr(showMsg) {
    const plugin = getNativePlugin();
    const pool = getActiveDhikrPool();

    if (webPdTimer) { clearInterval(webPdTimer); webPdTimer = null; }
    if (!plugin && pdConfig.enabled && pool.length) {
      webPdTimer = setInterval(function () {
        const txt = pool[webPdCursor % pool.length];
        webPdCursor++;
        toast("📿 " + txt);
        if ("Notification" in window && Notification.permission === "granted") {
          fireSwNotifSafe("📿 ذكر من منصة تلاوات", txt, "tilawat-dhikr");
        }
      }, pdConfig.intervalMinutes * 60000);
    }

    if (!plugin || typeof plugin.schedulePeriodicDhikr !== "function") {
      if (showMsg) toast(pdConfig.enabled ? ("📿 تم تفعيل الذكر الدوري (" + formatIntervalLabel(pdConfig.intervalMinutes) + ") ✓") : "تم إيقاف الذكر الدوري");
      return;
    }

    try {
      await plugin.schedulePeriodicDhikr({
        enabled: pdConfig.enabled,
        intervalMinutes: pdConfig.intervalMinutes,
        items: pool
      });
      if (showMsg) {
        toast(pdConfig.enabled
          ? ("📿 تم جدولة الذكر الدوري بالخلفية (" + formatIntervalLabel(pdConfig.intervalMinutes) + ") ✓")
          : "تم إيقاف إشعار الذكر الدوري ✓");
      }
    } catch {}
  }

  async function syncNativeReminders(showMsg) {
    const plugin = getNativePlugin();
    if (!plugin) return;

    const alarms = [];
    reminders.forEach((r, idx) => {
      if (!r.enabled) return;
      alarms.push({
        id: 20000 + idx,
        triggerAtMs: computeNextTriggerMs(r.time, r.weeklyDay),
        type: "reminder",
        title: r.title,
        body: r.body || "تذكير يومي من منصة تلاوات",
        soundKey: "",
        repeatDaily: r.weeklyDay === null || r.weeklyDay === undefined
      });
    });

    try {
      await plugin.scheduleAlarms({ namespace: "reminders", alarms });
      if (showMsg) toast("🔔 تم تفعيل وجدولة " + alarms.length + " تذكير يومي في الخلفية ✓");
    } catch {}
  }

  function renderPeriodicDhikrUI() {
    const enChk = document.getElementById("pdEnableChk");
    const biChk = document.getElementById("pdUseBuiltinsChk");
    const badge = document.getElementById("pdIntervalBadge");
    if (enChk) enChk.checked = pdConfig.enabled;
    if (biChk) biChk.checked = pdConfig.useBuiltins;
    if (badge) badge.textContent = pdConfig.enabled ? formatIntervalLabel(pdConfig.intervalMinutes) : "متوقف";

    document.querySelectorAll("[data-pd-preset]").forEach((btn) => {
      const val = Number(btn.dataset.pdPreset);
      const isAct = val === pdConfig.intervalMinutes;
      btn.style.background = isAct ? "linear-gradient(135deg,#eccd82,#c19442)" : "rgba(255,255,255,0.06)";
      btn.style.color = isAct ? "#081913" : "#f7f3e8";
      btn.style.fontWeight = isAct ? "800" : "600";
    });

    const listEl = document.getElementById("pdCustomList");
    if (listEl) {
      if (!pdConfig.customItems.length) {
        listEl.innerHTML = '<div style="font-size:11px; color:rgba(247,243,232,0.55); text-align:center; padding:4px;">لا توجد أذكار مضافة يدوياً بعد — يتم التبديل تلقائياً بين 20 ذكراً مأثوراً.</div>';
      } else {
        listEl.innerHTML = pdConfig.customItems.map((txt, idx) =>
          '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 10px; border-radius:10px; background:rgba(255,255,255,0.05); border:1px solid rgba(224,190,116,0.22);">' +
          '<span style="font-size:12px; color:#f7f3e8; flex:1;">📿 ' + escapeHtmlSafe(txt) + '</span>' +
          '<button type="button" data-pd-del="' + idx + '" style="border:none; background:rgba(239,68,68,0.2); color:#fca5a5; border-radius:8px; padding:3px 8px; font-size:11px; cursor:pointer;">حذف</button>' +
          '</div>'
        ).join("");
        listEl.querySelectorAll("[data-pd-del]").forEach((b) => {
          b.addEventListener("click", () => {
            pdConfig.customItems.splice(Number(b.dataset.pdDel), 1);
            savePeriodicDhikr();
            renderPeriodicDhikrUI();
            syncNativePeriodicDhikr(false);
            toast("تم حذف الذكر ✓");
          });
        });
      }
    }
  }

  function openRemindersModal() {
    let modal = document.getElementById("tilawatRemindersModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tilawatRemindersModal";
      modal.className = "tp-modal-backdrop hidden";
      modal.innerHTML = [
        '<div class="tp-modal-sheet">',
        '  <div class="tp-modal-head">',
        '    <h3>🔔 الإشعارات والأذكار الدورية</h3>',
        '    <button type="button" class="tp-mini-btn" id="remCloseModalBtn">✕ إغلاق</button>',
        '  </div>',

        '  <div style="display:flex; flex-direction:column; gap:9px; padding:12px; border-radius:16px; background:linear-gradient(145deg,rgba(16,185,129,0.13),rgba(224,190,116,0.08)); border:1.5px solid rgba(16,185,129,0.42);">',
        '    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">',
        '      <strong style="font-size:13.5px; color:#6ee7b7;">📿 إشعار الذكر الدوري التلقائي</strong>',
        '      <span id="pdIntervalBadge" style="font-size:11px; padding:3px 9px; border-radius:999px; background:rgba(0,0,0,0.35); color:#e0be74; font-weight:700;">كل 30 دقيقة</span>',
        '    </div>',
        '    <label style="display:flex; align-items:center; justify-content:space-between; font-size:12px; color:#f7f3e8; cursor:pointer;">',
        '      <span>تفعيل إشعار ذكر متجدد تلقائياً بالخلفية</span>',
        '      <input type="checkbox" id="pdEnableChk" style="width:18px; height:18px; accent-color:#10b981;" />',
        '    </label>',
        '    <div style="display:grid; grid-template-columns:repeat(5,1fr); gap:5px;">',
        '      <button type="button" data-pd-preset="15" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">15 د</button>',
        '      <button type="button" data-pd-preset="30" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">30 د</button>',
        '      <button type="button" data-pd-preset="60" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">ساعة</button>',
        '      <button type="button" data-pd-preset="120" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">ساعتين</button>',
        '      <button type="button" data-pd-preset="180" style="border:1px solid rgba(255,255,255,0.12); border-radius:9px; padding:6px 2px; font-family:inherit; font-size:11px; cursor:pointer;">3 ساعات</button>',
        '    </div>',
        '    <div style="display:grid; grid-template-columns:1fr 1fr auto; gap:6px; align-items:center;">',
        '      <input type="number" id="pdCustomNum" min="1" max="720" placeholder="مدة مخصصة..." class="input-search" style="padding:7px 9px; font-size:12px;" />',
        '      <select id="pdCustomUnit" class="input-select" style="padding:7px 6px; font-size:12px;">',
        '        <option value="min">دقيقة</option>',
        '        <option value="hr">ساعة</option>',
        '      </select>',
        '      <button type="button" id="pdApplyCustomIntBtn" class="tp-mini-btn" style="padding:7px 11px;">تعيين</button>',
        '    </div>',
        '    <div style="display:flex; gap:6px;">',
        '      <input type="text" id="pdAddTextInput" class="input-search" maxlength="120" placeholder="أضف ذكراً خاصاً بك يظهر في الإشعارات..." style="flex:1; padding:7px 10px; font-size:12px;" />',
        '      <button type="button" id="pdAddTextBtn" class="tp-action-chip gold" style="padding:7px 12px; font-size:12px;">+ إضافة</button>',
        '    </div>',
        '    <label style="display:flex; align-items:center; gap:7px; font-size:11.5px; color:rgba(247,243,232,0.78); cursor:pointer;">',
        '      <input type="checkbox" id="pdUseBuiltinsChk" style="width:15px; height:15px; accent-color:#e0be74;" />',
        '      <span>دمج الـ 20 ذكراً المأثورة الجاهزة مع أذكاري الخاصة</span>',
        '    </label>',
        '    <div id="pdCustomList" style="display:flex; flex-direction:column; gap:5px; max-height:110px; overflow-y:auto;"></div>',
        '    <button type="button" id="pdTestNowBtn" class="tp-mini-btn" style="width:100%; padding:8px; text-align:center;">🔔 تجربة إشعار ذكر الآن</button>',
        '  </div>',

        '  <form id="remAddForm" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:15px; background:rgba(224,190,116,0.08); border:1px dashed rgba(224,190,116,0.4);">',
        '    <strong style="font-size:12.5px; color:#e0be74;">➕ أضف تذكيراً يومياً بموعد محدد</strong>',
        '    <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:7px;">',
        '      <input type="text" id="remNewTitle" class="input-search" required maxlength="50" placeholder="مثال: ورد المراجعة / قيام الليل..." style="padding:8px 10px; font-size:12.5px;" />',
        '      <input type="time" id="remNewTime" class="input-search" required value="21:00" style="padding:8px 8px; font-size:12.5px; direction:ltr;" />',
        '    </div>',
        '    <input type="text" id="remNewBody" class="input-search" maxlength="90" placeholder="رسالة التذكير (اختياري)..." style="padding:7px 10px; font-size:12px;" />',
        '    <button type="submit" class="tp-action-chip gold" style="justify-content:center; padding:9px;">+ حفظ وتفعيل التذكير اليومي</button>',
        '  </form>',

        '  <div id="remListWrap" style="display:flex; flex-direction:column; gap:8px;"></div>',
        '</div>'
      ].join("");
      document.body.appendChild(modal);

      document.getElementById("remCloseModalBtn")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

      document.getElementById("pdEnableChk")?.addEventListener("change", async (e) => {
        pdConfig.enabled = e.target.checked;
        savePeriodicDhikr();
        renderPeriodicDhikrUI();
        const pl = getNativePlugin();
        if (pdConfig.enabled && pl) await pl.requestPermissions().catch(() => {});
        await syncNativePeriodicDhikr(true);
      });

      document.getElementById("pdUseBuiltinsChk")?.addEventListener("change", (e) => {
        pdConfig.useBuiltins = e.target.checked;
        savePeriodicDhikr();
        syncNativePeriodicDhikr(false);
      });

      modal.querySelectorAll("[data-pd-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pdConfig.intervalMinutes = Number(btn.dataset.pdPreset);
          pdConfig.enabled = true;
          savePeriodicDhikr();
          renderPeriodicDhikrUI();
          syncNativePeriodicDhikr(true);
        });
      });

      document.getElementById("pdApplyCustomIntBtn")?.addEventListener("click", () => {
        const num = Number(document.getElementById("pdCustomNum")?.value || 0);
        const unit = document.getElementById("pdCustomUnit")?.value || "min";
        if (!num || num < 1) { toast("اكتب رقماً صحيحاً للمدة."); return; }
        pdConfig.intervalMinutes = Math.min(1440, unit === "hr" ? num * 60 : num);
        pdConfig.enabled = true;
        savePeriodicDhikr();
        renderPeriodicDhikrUI();
        syncNativePeriodicDhikr(true);
      });

      document.getElementById("pdAddTextBtn")?.addEventListener("click", () => {
        const inp = document.getElementById("pdAddTextInput");
        const val = (inp?.value || "").trim();
        if (!val) return;
        pdConfig.customItems.unshift(val);
        pdConfig.enabled = true;
        savePeriodicDhikr();
        if (inp) inp.value = "";
        renderPeriodicDhikrUI();
        syncNativePeriodicDhikr(true);
      });

      document.getElementById("pdTestNowBtn")?.addEventListener("click", async () => {
        const pool = getActiveDhikrPool();
        const sample = pool[Math.floor(Math.random() * pool.length)] || DEFAULT_PERIODIC_DHIKR_LIST[0];
        const pl = getNativePlugin();
        if (pl && typeof pl.testDhikrNow === "function") {
          await pl.requestPermissions().catch(() => {});
          await pl.testDhikrNow({ text: sample }).catch(() => {});
          toast("تم إرسال إشعار ذكر تجريبي لشريط الإشعارات ✓");
        } else {
          toast("📿 " + sample);
          if ("Notification" in window) {
            if (Notification.permission === "default") await Notification.requestPermission().catch(() => {});
            if (Notification.permission === "granted") {
              try { new Notification("📿 ذكر من منصة تلاوات", { body: sample, icon: "assets/icon-192.png" }); } catch {}
            }
          }
        }
      });

      document.getElementById("remAddForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("remNewTitle").value.trim();
        const time = document.getElementById("remNewTime").value || "21:00";
        const body = document.getElementById("remNewBody").value.trim() || "تذكير يومي من منصة تلاوات";
        if (!title) return;

        reminders.unshift({
          id: "rem_user_" + Date.now(),
          title, body, time, enabled: true, builtin: false, weeklyDay: null
        });
        saveReminders();
        document.getElementById("remNewTitle").value = "";
        document.getElementById("remNewBody").value = "";
        renderRemindersList();

        const plugin = getNativePlugin();
        if (plugin) await plugin.requestPermissions().catch(() => {});
        await syncNativeReminders(true);
        if (!plugin) toast("🔔 تم حفظ تذكير «" + title + "» يومياً الساعة " + formatTime12(time) + " ✓");
      });
    }

    renderPeriodicDhikrUI();
    renderRemindersList();
    modal.classList.remove("hidden");
  }

  function renderRemindersList() {
    const wrap = document.getElementById("remListWrap");
    if (!wrap) return;

    wrap.innerHTML = reminders.map((r) =>
      '<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 12px; border-radius:14px; background:rgba(255,255,255,0.045); border:1px solid ' + (r.enabled ? "rgba(16,185,129,0.38)" : "rgba(255,255,255,0.08)") + ';">' +
      '  <div style="flex:1; min-width:0;">' +
      '    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">' +
      '      <strong style="font-size:13px; color:' + (r.enabled ? "#f7f3e8" : "rgba(247,243,232,0.5)") + ';">' + escapeHtmlSafe(r.title) + '</strong>' +
      '      <span style="font-size:10.5px; color:#e0be74; background:rgba(224,190,116,0.14); padding:2px 8px; border-radius:999px;">' + (r.weeklyDay === 5 ? "كل جمعة • " : "يومياً • ") + formatTime12(r.time) + '</span>' +
      '    </div>' +
      '    <div style="font-size:11.5px; color:rgba(247,243,232,0.62); margin-top:3px;">' + escapeHtmlSafe(r.body) + '</div>' +
      '  </div>' +
      '  <div style="display:flex; align-items:center; gap:7px; flex-shrink:0;">' +
      '    <input type="time" value="' + r.time + '" data-rem-time="' + r.id + '" style="background:rgba(0,0,0,0.32); color:#e0be74; border:1px solid rgba(224,190,116,0.3); border-radius:8px; padding:3px 5px; font-size:11px; direction:ltr;" title="تغيير الموعد" />' +
      '    <input type="checkbox" ' + (r.enabled ? "checked" : "") + ' data-rem-toggle="' + r.id + '" style="width:18px; height:18px; accent-color:#10b981; cursor:pointer;" />' +
      (r.builtin ? "" : '<button type="button" data-rem-del="' + r.id + '" style="border:none; background:rgba(239,68,68,0.18); color:#fca5a5; border-radius:8px; padding:4px 7px; cursor:pointer; font-size:11px;">حذف</button>') +
      '  </div>' +
      '</div>'
    ).join("");

    wrap.querySelectorAll("[data-rem-toggle]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const item = reminders.find((x) => x.id === chk.dataset.remToggle);
        if (!item) return;
        item.enabled = chk.checked;
        saveReminders();
        renderRemindersList();
        syncNativeReminders(false);
      });
    });

    wrap.querySelectorAll("[data-rem-time]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const item = reminders.find((x) => x.id === inp.dataset.remTime);
        if (!item || !inp.value) return;
        item.time = inp.value;
        saveReminders();
        renderRemindersList();
        syncNativeReminders(false);
        toast("تم تعديل موعد «" + item.title + "» إلى " + formatTime12(item.time) + " ✓");
      });
    });

    wrap.querySelectorAll("[data-rem-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        reminders = reminders.filter((x) => x.id !== btn.dataset.remDel);
        saveReminders();
        renderRemindersList();
        syncNativeReminders(false);
        toast("تم حذف التذكير ✓");
      });
    });
  }

  function checkWebRemindersLoop() {
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const dayTag = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    reminders.forEach((r) => {
      if (!r.enabled || r.time !== hhmm) return;
      if (r.weeklyDay !== null && r.weeklyDay !== undefined && now.getDay() !== r.weeklyDay) return;
      const fireKey = dayTag + "_" + r.id;
      if (webFiredSet.has(fireKey)) return;
      webFiredSet.add(fireKey);
      if (!getNativePlugin()) {
        toast("🔔 " + r.title + ": " + r.body);
        if ("Notification" in window && Notification.permission === "granted") {
          fireSwNotifSafe(r.title, r.body, "tilawat-rem-" + r.id);
        }
      }
    });
  }

  function initReminders() {
    setTimeout(() => {
      syncNativeReminders(false);
      syncNativePeriodicDhikr(false);
    }, 3200);
    setInterval(checkWebRemindersLoop, 15000);
    let lastRemResumeMs = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && Date.now() - lastRemResumeMs > 900000) {
        lastRemResumeMs = Date.now();
        syncNativeReminders(false);
        syncNativePeriodicDhikr(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReminders);
  } else {
    initReminders();
  }

  window.openTilawatRemindersModal = openRemindersModal;
  window.syncTilawatReminders = syncNativeReminders;
  window.syncTilawatPeriodicDhikr = syncNativePeriodicDhikr;
})();
