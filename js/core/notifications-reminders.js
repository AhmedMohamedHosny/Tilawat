/* ============================================================================
 *  js/core/notifications-reminders.js — ملف الإشعارات والتذكيرات الإسلامية اليومية
 *  1) تذكيرات جاهزة (أذكار الصباح والمساء، سورة الملك، سورة الكهف الجمعة، الصلاة على النبي ﷺ)
 *  2) إضافة تذكيرات مخصصة من المستخدم (اسم التذكير + الساعة اليومية)
 *  3) جدولة تلقائية في الخلفية عبر AlarmManager (تعمل حتى بعد إغلاق التطبيق أو إعادة تشغيل الهاتف)
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__TILAWAT_REMINDERS_LOADED__) return;
  window.__TILAWAT_REMINDERS_LOADED__ = true;

  const REM_STORAGE_KEY = "tilawat_daily_reminders_v1";

  const DEFAULT_REMINDERS = [
    { id: "rem_morning", title: "أذكار الصباح ☀️", body: "حصّن يومك بأذكار الصباح — بسم الله الذي لا يضر مع اسمه شيء", time: "07:00", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_evening", title: "أذكار المساء 🌇", body: "حان وقت أذكار المساء — أمسينا وأمسى الملك لله", time: "17:30", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_mulk", title: "سورة الملك قبل النوم 🌙", body: "اقرأ سورة تبارك فهي المنجية من عذاب القبر", time: "22:00", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_salawat", title: "الصلاة على النبي ﷺ 💚", body: "اللهم صلِّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين", time: "13:30", enabled: true, builtin: true, weeklyDay: null },
    { id: "rem_kahf", title: "سورة الكهف يوم الجمعة 📖", body: "نورٌ ما بين الجمعتين — لا تنسَ قراءة سورة الكهف وكثرة الصلاة على النبي ﷺ", time: "10:00", enabled: true, builtin: true, weeklyDay: 5 }
  ];

  function loadReminders() {
    try {
      const saved = JSON.parse(localStorage.getItem(REM_STORAGE_KEY) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    return DEFAULT_REMINDERS.map((r) => ({ ...r }));
  }

  let reminders = loadReminders();
  let webFiredSet = new Set();

  function saveReminders() { localStorage.setItem(REM_STORAGE_KEY, JSON.stringify(reminders)); }
  function getNativePlugin() { return window.Capacitor?.Plugins?.TilawatAdhan || null; }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }

  function escapeHtmlSafe(str = "") {
    return String(str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function computeNextTriggerMs(hhmm, weeklyDay = null) {
    const [h, m] = String(hhmm || "08:00").split(":").map(Number);
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h || 0, m || 0, 0, 0);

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
    const [h, m] = String(hhmm || "08:00").split(":").map(Number);
    const p = h >= 12 ? "م" : "ص";
    return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")} ${p}`;
  }

  async function syncNativeReminders(showMsg = false) {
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
      if (showMsg) toast(`🔔 تم تفعيل وجدولة ${alarms.length} تذكير يومي في الخلفية ✓`);
    } catch {}
  }

  function openRemindersModal() {
    let modal = document.getElementById("tilawatRemindersModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tilawatRemindersModal";
      modal.className = "tp-modal-backdrop hidden";
      modal.innerHTML = `
        <div class="tp-modal-sheet">
          <div class="tp-modal-head">
            <h3>🔔 الإشعارات والتذكيرات اليومية</h3>
            <button type="button" class="tp-mini-btn" id="remCloseModalBtn">✕ إغلاق</button>
          </div>

          <p style="font-size:12px; color:rgba(247,243,232,0.72); line-height:1.6;">
            فعّل التذكيرات الإيمانية الجاهزة أو أضف تذكيراتك الخاصة (مثل ورد الحفظ، قيام الليل، الصدقة) لتصلك يومياً في موعدها حتى والتطبيق مغلق.
          </p>

          <form id="remAddForm" style="display:flex; flex-direction:column; gap:8px; padding:12px; border-radius:15px; background:rgba(224,190,116,0.08); border:1px dashed rgba(224,190,116,0.4);">
            <strong style="font-size:12.5px; color:#e0be74;">➕ أضف تذكيراً يومياً خاصاً بك</strong>
            <div style="display:grid; grid-template-columns:1.5fr 1fr; gap:7px;">
              <input type="text" id="remNewTitle" class="input-search" required maxlength="50" placeholder="مثال: ورد المراجعة / قيام الليل..." style="padding:8px 10px; font-size:12.5px;" />
              <input type="time" id="remNewTime" class="input-search" required value="21:00" style="padding:8px 8px; font-size:12.5px; direction:ltr;" />
            </div>
            <input type="text" id="remNewBody" class="input-search" maxlength="90" placeholder="رسالة التذكير (اختياري)..." style="padding:7px 10px; font-size:12px;" />
            <button type="submit" class="tp-action-chip gold" style="justify-content:center; padding:9px;">
              + حفظ وتفعيل التذكير اليومي
            </button>
          </form>

          <div id="remListWrap" style="display:flex; flex-direction:column; gap:8px;"></div>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById("remCloseModalBtn")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

      document.getElementById("remAddForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("remNewTitle").value.trim();
        const time = document.getElementById("remNewTime").value || "21:00";
        const body = document.getElementById("remNewBody").value.trim() || "تذكير يومي من منصة تلاوات";
        if (!title) return;

        reminders.unshift({
          id: "rem_user_" + Date.now(),
          title,
          body,
          time,
          enabled: true,
          builtin: false,
          weeklyDay: null
        });
        saveReminders();
        document.getElementById("remNewTitle").value = "";
        document.getElementById("remNewBody").value = "";
        renderRemindersList();

        const plugin = getNativePlugin();
        if (plugin) await plugin.requestPermissions().catch(() => {});
        await syncNativeReminders(true);
        if (!plugin) toast(`🔔 تم حفظ تذكير «${title}» يومياً الساعة ${formatTime12(time)} ✓`);
      });
    }

    renderRemindersList();
    modal.classList.remove("hidden");
  }

  function renderRemindersList() {
    const wrap = document.getElementById("remListWrap");
    if (!wrap) return;

    wrap.innerHTML = reminders.map((r) => `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:11px 12px; border-radius:14px; background:rgba(255,255,255,0.045); border:1px solid ${r.enabled ? "rgba(16,185,129,0.38)" : "rgba(255,255,255,0.08)"};">
        <div style="flex:1; min-width:0;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <strong style="font-size:13px; color:${r.enabled ? "#f7f3e8" : "rgba(247,243,232,0.5)"};">${escapeHtmlSafe(r.title)}</strong>
            <span style="font-size:10.5px; color:#e0be74; background:rgba(224,190,116,0.14); padding:2px 8px; border-radius:999px;">
              ${r.weeklyDay === 5 ? "كل جمعة • " : "يومياً • "}${formatTime12(r.time)}
            </span>
          </div>
          <div style="font-size:11.5px; color:rgba(247,243,232,0.62); margin-top:3px;">${escapeHtmlSafe(r.body)}</div>
        </div>
        <div style="display:flex; align-items:center; gap:7px; flex-shrink:0;">
          <input type="time" value="${r.time}" data-rem-time="${r.id}" style="background:rgba(0,0,0,0.32); color:#e0be74; border:1px solid rgba(224,190,116,0.3); border-radius:8px; padding:3px 5px; font-size:11px; direction:ltr;" title="تغيير الموعد" />
          <input type="checkbox" ${r.enabled ? "checked" : ""} data-rem-toggle="${r.id}" style="width:18px; height:18px; accent-color:#10b981; cursor:pointer;" />
          ${r.builtin ? "" : `<button type="button" data-rem-del="${r.id}" style="border:none; background:rgba(239,68,68,0.18); color:#fca5a5; border-radius:8px; padding:4px 7px; cursor:pointer; font-size:11px;">حذف</button>`}
        </div>
      </div>
    `).join("");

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
        toast(`تم تعديل موعد «${item.title}» إلى ${formatTime12(item.time)} ✓`);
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
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const dayTag = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    reminders.forEach((r) => {
      if (!r.enabled || r.time !== hhmm) return;
      if (r.weeklyDay !== null && r.weeklyDay !== undefined && now.getDay() !== r.weeklyDay) return;
      const fireKey = `${dayTag}_${r.id}`;
      if (webFiredSet.has(fireKey)) return;
      webFiredSet.add(fireKey);
      if (!getNativePlugin()) {
        toast(`🔔 ${r.title}: ${r.body}`);
        if ("Notification" in window && Notification.permission === "granted") {
          try { new Notification(r.title, { body: r.body, icon: "assets/icon-192.png" }); } catch {}
        }
      }
    });
  }

  function initReminders() {
    setTimeout(() => syncNativeReminders(false), 3200);
    setInterval(checkWebRemindersLoop, 20000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReminders);
  } else {
    initReminders();
  }

window.openTilawatRemindersModal = openRemindersModal;
  window.syncTilawatReminders = syncNativeReminders;
})();