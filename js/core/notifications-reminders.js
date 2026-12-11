/* ============================================================================
 *  js/core/notifications-reminders.js — v132: المنبّه الأساسي + اختيار نغمة من جهاز المستخدم + إدارة نغمات المشرف الكاملة
 *  1) اختيار أي ملف صوتي / نغمة من جهاز المستخدم نفسه (حفظ أوفلاين في IndexedDB + حفظ أصلي داخل أندرويد APK)
 *  2) تبويب «🎛️ النغمات» للمشرف لإضافة أي نغمة (رفع أو رابط) وحذف أي نغمة (حتى النغمات المدمجة) واستعادتها للجميع لحظياً
 *  3) منبّه أساسي بأيام التكرار وغفوة 5د وشاشة فوق القفل + ذكر دوري + تذكيرات + ربط مهام «جدولي»
 * ============================================================================ */
(function () {
  "use strict";

  if (window.__TILAWAT_REMINDERS_V132__) return;
  window.__TILAWAT_REMINDERS_V132__ = true;
  window.__TILAWAT_REMINDERS_V131__ = true;
  window.__TILAWAT_REMINDERS_LOADED__ = true;

  const REM_STORAGE_KEY = "tilawat_daily_reminders_v1";
  const PD_STORAGE_KEY = "tilawat_periodic_dhikr_v68";
  const ALARMS_STORAGE_KEY = "tilawat_user_alarms_v131";
  const CLOUD_SOUNDS_CACHE_KEY = "tilawat_alarm_sounds_cloud_v2";
  const PERSONAL_TONES_KEY = "tilawat_personal_tones_v132";
  const PERSONAL_TONES_IDB = "TilawatUserTonesDB";
  const PERSONAL_TONES_STORE = "tones";
  const CLD_CLOUD_NAME = "ng39glhi";
  const CLD_UPLOAD_PRESET = "tilawat";

  const WEEK_DAYS = [
    { d: 6, s: "سبت" },
    { d: 0, s: "أحد" },
    { d: 1, s: "إثنين" },
    { d: 2, s: "ثلاثاء" },
    { d: 3, s: "أربعاء" },
    { d: 4, s: "خميس" },
    { d: 5, s: "جمعة" }
  ];

  const BUILTIN_ALARM_TONES = [
    { id: "tone_fajr_chime", name: "نغمة الفجر الهادئة (مدمجة)", kind: "alarm", builtin: true, synth: "fajr" },
    { id: "tone_madinah_bell", name: "رنين السكينة الصباحي (مدمج)", kind: "alarm", builtin: true, synth: "madinah" },
    { id: "tone_classic_alarm", name: "رنين المنبّه القوي (مدمج)", kind: "alarm", builtin: true, synth: "classic" },
    { id: "adhan_makkah", name: "أذان المسجد الحرام — مكة", kind: "alarm", builtin: true, url: "assets/adhan/adhan_makkah.mp3" },
    { id: "adhan_madinah", name: "أذان المسجد النبوي — المدينة", kind: "alarm", builtin: true, url: "assets/adhan/adhan_madinah.mp3" },
    { id: "adhan_afasy", name: "أذان الشيخ مشاري العفاسي", kind: "alarm", builtin: true, url: "assets/adhan/adhan_afasy.mp3" },
    { id: "adhan_egypt", name: "أذان مصر العريق", kind: "alarm", builtin: true, url: "assets/adhan/adhan_egypt.mp3" },
    { id: "adhan_aqsa", name: "أذان المسجد الأقصى", kind: "alarm", builtin: true, url: "assets/adhan/adhan_aqsa.mp3" },
    { id: "adhan_tilawat_calm", name: "أذان تلاوات الهادئ", kind: "alarm", builtin: true, url: "assets/adhan/adhan_tilawat_calm.mp3" }
  ];

  const BUILTIN_NOTIF_TONES = [
    { id: "notif_soft_chime", name: "رنة تلاوات الهادئة (مدمجة)", kind: "notif", builtin: true, synth: "soft" },
    { id: "notif_crystal_drop", name: "قطرة ندى لطيفة (مدمجة)", kind: "notif", builtin: true, synth: "crystal" },
    { id: "notif_tasbih_bell", name: "جرس الذكر اللطيف (مدمج)", kind: "notif", builtin: true, synth: "tasbih" },
    { id: "default", name: "نغمة إشعارات النظام الافتراضية", kind: "notif", builtin: true, synth: "soft" }
  ];

  const DEFAULT_REMINDERS = [
    { id: "rem_morning", title: "أذكار الصباح ☀️", body: "حصّن يومك بأذكار الصباح — بسم الله الذي لا يضر مع اسمه شيء", time: "07:00", enabled: true, builtin: true, weeklyDay: null, mode: "reminder", soundId: "notif_soft_chime" },
    { id: "rem_evening", title: "أذكار المساء 🌇", body: "حان وقت أذكار المساء — أمسينا وأمسى الملك لله", time: "17:30", enabled: true, builtin: true, weeklyDay: null, mode: "reminder", soundId: "notif_soft_chime" },
    { id: "rem_mulk", title: "سورة الملك قبل النوم 🌙", body: "اقرأ سورة تبارك فهي المنجية من عذاب القبر", time: "22:00", enabled: true, builtin: true, weeklyDay: null, mode: "reminder", soundId: "notif_crystal_drop" },
    { id: "rem_salawat", title: "الصلاة على النبي ﷺ 💚", body: "اللهم صلِّ وسلّم وبارك على نبينا محمد وعلى آله وصحبه أجمعين", time: "13:30", enabled: true, builtin: true, weeklyDay: null, mode: "reminder", soundId: "notif_tasbih_bell" },
    { id: "rem_kahf", title: "سورة الكهف يوم الجمعة 📖", body: "نورٌ ما بين الجمعتين — لا تنسَ قراءة سورة الكهف وكثرة الصلاة على النبي ﷺ", time: "10:00", enabled: true, builtin: true, weeklyDay: 5, mode: "reminder", soundId: "notif_soft_chime" }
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
    const def = { enabled: true, intervalMinutes: 30, customItems: [], useBuiltins: true, soundId: "notif_soft_chime", exactClockMode: true, guardianEnabled: true };
    try {
      const saved = JSON.parse(localStorage.getItem(PD_STORAGE_KEY) || "null");
      if (saved && typeof saved === "object") {
        return {
          enabled: Boolean(saved.enabled),
          intervalMinutes: Math.max(1, Number(saved.intervalMinutes) || 30),
          customItems: Array.isArray(saved.customItems) ? saved.customItems : [],
          useBuiltins: saved.useBuiltins !== false,
          soundId: String(saved.soundId || "notif_soft_chime"),
          exactClockMode: saved.exactClockMode !== false,
          guardianEnabled: saved.guardianEnabled !== false
        };
      }
    } catch {}
    return def;
  }

  function loadAlarms() {
    try {
      const saved = JSON.parse(localStorage.getItem(ALARMS_STORAGE_KEY) || "null");
      if (Array.isArray(saved)) return saved;
    } catch {}
    return [];
  }

  function loadCloudSoundsState() {
    try {
      const saved = JSON.parse(localStorage.getItem(CLOUD_SOUNDS_CACHE_KEY) || localStorage.getItem("tilawat_alarm_sounds_cloud_v1") || "null");
      if (Array.isArray(saved)) return { items: saved, disabledBuiltinIds: [] };
      if (saved && typeof saved === "object") {
        return {
          items: Array.isArray(saved.items) ? saved.items : [],
          disabledBuiltinIds: Array.isArray(saved.disabledBuiltinIds) ? saved.disabledBuiltinIds : []
        };
      }
    } catch {}
    return { items: [], disabledBuiltinIds: [] };
  }

  function loadPersonalTones() {
    try {
      const saved = JSON.parse(localStorage.getItem(PERSONAL_TONES_KEY) || "[]");
      if (Array.isArray(saved)) return saved;
    } catch {}
    return [];
  }

  let reminders = loadReminders();
  let pdConfig = loadPeriodicDhikr();
  let userAlarms = loadAlarms();
  let cloudState = loadCloudSoundsState(); // { items: [], disabledBuiltinIds: [] }
  let personalTones = loadPersonalTones(); // [{ id, name, kind:"both", local:true, addedAt }]
  let scheduleTaskAlarms = [];
  let activeModalTab = "alarms"; // "alarms" | "dhikr" | "reminders" | "shield" | "admin_tones"
  let webFiredSet = new Set();
  let webPdTimer = null;
  let webPdCursor = 0;
  let previewAudio = null;
  let webAlarmAudio = null;
  let webAlarmLoopTimer = null;
  const localBlobUrlCache = new Map();

  function saveReminders() { try { localStorage.setItem(REM_STORAGE_KEY, JSON.stringify(reminders)); } catch {} }
  function savePeriodicDhikr() { try { localStorage.setItem(PD_STORAGE_KEY, JSON.stringify(pdConfig)); } catch {} }
  function saveAlarms() { try { localStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(userAlarms)); } catch {} }
  function savePersonalTonesMeta() { try { localStorage.setItem(PERSONAL_TONES_KEY, JSON.stringify(personalTones)); } catch {} }
  function getNativePlugin() { return window.Capacitor?.Plugins?.TilawatAdhan || null; }
  function isAdmin() { return Boolean(window.__TILAWAT_IS_ADMIN__); }
  function toast(msg) { if (typeof window.showToast === "function") window.showToast(msg); }
  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, function (m) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m];
    });
  }

  // ================= IndexedDB لحفظ نغمات المستخدم المحلية من جهازه أوفلاين =================
  let userTonesDbProm = null;
  function openUserTonesDb() {
    if (userTonesDbProm) return userTonesDbProm;
    userTonesDbProm = new Promise((resolve, reject) => {
      const req = indexedDB.open(PERSONAL_TONES_IDB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PERSONAL_TONES_STORE)) {
          db.createObjectStore(PERSONAL_TONES_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return userTonesDbProm;
  }

  async function idbSaveUserToneBlob(id, blob) {
    const db = await openUserTonesDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PERSONAL_TONES_STORE, "readwrite");
      tx.objectStore(PERSONAL_TONES_STORE).put({ id, blob, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGetUserToneBlobUrl(id) {
    if (localBlobUrlCache.has(id)) return localBlobUrlCache.get(id);
    try {
      const db = await openUserTonesDb();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(PERSONAL_TONES_STORE, "readonly");
        const req = tx.objectStore(PERSONAL_TONES_STORE).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      if (rec && rec.blob instanceof Blob) {
        const u = URL.createObjectURL(rec.blob);
        localBlobUrlCache.set(id, u);
        return u;
      }
    } catch {}
    return "";
  }

  async function idbDeleteUserToneBlob(id) {
    if (localBlobUrlCache.has(id)) {
      try { URL.revokeObjectURL(localBlobUrlCache.get(id)); } catch {}
      localBlobUrlCache.delete(id);
    }
    try {
      const db = await openUserTonesDb();
      await new Promise((resolve) => {
        const tx = db.transaction(PERSONAL_TONES_STORE, "readwrite");
        tx.objectStore(PERSONAL_TONES_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {}
  }

  function fileToBase64Raw(file) {
    return new Promise((resolve, reject) => {
      const rd = new FileReader();
      rd.onload = () => {
        const res = String(rd.result || "");
        const idx = res.indexOf(",");
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      rd.onerror = () => reject(new Error("تعذر قراءة الملف الصوتي"));
      rd.readAsDataURL(file);
    });
  }

  // استيراد نغمة من جهاز المستخدم نفسه (تعمل في المتصفح وتُحفظ داخل أندرويد APK للرنين بالخلفية)
  function pickPersonalToneFromDevice(onPicked) {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "audio/*,.mp3,.wav,.m4a,.ogg,.aac";
    inp.onchange = async () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      if (file.size > 12 * 1024 * 1024) {
        return toast("حجم النغمة كبير جداً — اختر ملفاً صوتياً أقل من 12 ميجابايت.");
      }
      const cleanName = String(file.name || "نغمة من جهازي").replace(/\.[^.]+$/, "").trim().slice(0, 42) || "نغمة من جهازي";
      const toneId = "utone_" + Date.now().toString(36);
      toast("⏳ جاري حفظ النغمة من جهازك...");
      try {
        await idbSaveUserToneBlob(toneId, file);
        const pl = getNativePlugin();
        let savedNatively = false;
        if (pl && typeof pl.saveLocalTone === "function") {
          const b64 = await fileToBase64Raw(file);
          const res = await pl.saveLocalTone({ toneId, base64: b64 }).catch(() => null);
          savedNatively = Boolean(res && res.saved);
        }
        const entry = { id: toneId, name: cleanName, kind: "both", local: true, addedAt: Date.now() };
        personalTones.unshift(entry);
        savePersonalTonesMeta();
        previewToneById(toneId);
        if (pl && !savedNatively) {
          toast("✅ تم حفظ «" + cleanName + "» (أعد بناء الـ APK لتشغيلها بعد إغلاق التطبيق بالخلفية)");
        } else {
          toast("✅ تم استيراد نغمة «" + cleanName + "» من جهازك وحفظها أوفلاين ✓");
        }
        if (typeof onPicked === "function") onPicked(entry);
      } catch (err) {
        toast("❌ تعذر استيراد الملف الصوتي: " + (err?.message || "جرب ملف MP3 آخر"));
      }
    };
    inp.click();
  }

  async function deletePersonalTone(toneId) {
    personalTones = personalTones.filter((x) => x.id !== toneId);
    savePersonalTonesMeta();
    await idbDeleteUserToneBlob(toneId);
    const pl = getNativePlugin();
    if (pl && typeof pl.deleteLocalTone === "function") {
      pl.deleteLocalTone({ toneId }).catch(() => {});
    }
    toast("تم حذف النغمة من جهازك ✓");
    renderModalContent();
  }

  // ================= قوائم النغمات النشطة (مع احترام النغمات المدمجة التي حذفها المشرف!) =================
  function getDisabledBuiltinSet() {
    return new Set(Array.isArray(cloudState.disabledBuiltinIds) ? cloudState.disabledBuiltinIds : []);
  }
  function getCloudSounds() {
    return Array.isArray(cloudState.items) ? cloudState.items : [];
  }
  function getActiveBuiltinAlarms() {
    const dis = getDisabledBuiltinSet();
    return BUILTIN_ALARM_TONES.filter((t) => !dis.has(t.id));
  }
  function getActiveBuiltinNotifs() {
    const dis = getDisabledBuiltinSet();
    return BUILTIN_NOTIF_TONES.filter((t) => !dis.has(t.id));
  }
  function getAllAlarmTones() {
    const cloudAlarms = getCloudSounds().filter((s) => s && s.id && s.url && (s.kind === "alarm" || s.kind === "both"));
    const builtins = getActiveBuiltinAlarms();
    const list = [...personalTones, ...cloudAlarms, ...builtins];
    return list.length ? list : [BUILTIN_ALARM_TONES[0]];
  }
  function getAllNotifTones() {
    const cloudNotifs = getCloudSounds().filter((s) => s && s.id && s.url && (s.kind === "notif" || s.kind === "both"));
    const builtins = getActiveBuiltinNotifs();
    const list = [...personalTones, ...cloudNotifs, ...builtins];
    return list.length ? list : [BUILTIN_NOTIF_TONES[BUILTIN_NOTIF_TONES.length - 1]];
  }
  function findToneById(id) {
    const k = String(id || "").trim();
    if (!k) return null;
    return personalTones.find((x) => x.id === k) ||
      getCloudSounds().find((x) => x.id === k) ||
      BUILTIN_ALARM_TONES.find((x) => x.id === k) ||
      BUILTIN_NOTIF_TONES.find((x) => x.id === k) ||
      null;
  }

  async function cacheToneNativelyIfNeeded(toneId) {
    const tone = findToneById(toneId);
    if (!tone || tone.local || !tone.url || !tone.url.startsWith("http")) return;
    const pl = getNativePlugin();
    if (pl && typeof pl.cacheTone === "function") {
      try { await pl.cacheTone({ toneId: tone.id, url: tone.url }); } catch {}
    }
  }

  function playSynthTone(preset) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const patterns = {
        soft: [[523.25, 0, 0.16], [659.25, 0.14, 0.22], [783.99, 0.28, 0.35]],
        crystal: [[880, 0, 0.14], [1174.66, 0.13, 0.28]],
        tasbih: [[587.33, 0, 0.18], [880, 0.17, 0.32], [1174.66, 0.34, 0.4]],
        fajr: [[392, 0, 0.28], [493.88, 0.26, 0.28], [587.33, 0.52, 0.35], [783.99, 0.85, 0.65]],
        madinah: [[440, 0, 0.22], [554.37, 0.22, 0.22], [659.25, 0.44, 0.26], [880, 0.68, 0.55]],
        classic: [[880, 0, 0.15], [880, 0.22, 0.15], [880, 0.44, 0.15], [1046.5, 0.7, 0.35]]
      };
      const notes = patterns[preset] || patterns.soft;
      notes.forEach(([freq, start, dur]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = preset === "classic" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + start);
        g.gain.setValueAtTime(0.001, now + start);
        g.gain.exponentialRampToValueAtTime(0.24, now + start + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.04);
      });
      setTimeout(() => { try { ctx.close(); } catch {} }, 1800);
    } catch {}
  }

  function stopPreviewSound() {
    if (previewAudio) {
      try { previewAudio.pause(); previewAudio.currentTime = 0; } catch {}
      previewAudio = null;
    }
  }

  async function previewToneById(toneId) {
    stopPreviewSound();
    const t = findToneById(toneId);
    if (!t) { playSynthTone("soft"); return; }
    if (t.local) {
      const bUrl = await idbGetUserToneBlobUrl(t.id);
      if (bUrl) {
        try {
          previewAudio = new Audio(bUrl);
          previewAudio.play().catch(() => playSynthTone("fajr"));
          setTimeout(() => { if (previewAudio) stopPreviewSound(); }, 9500);
          return;
        } catch {}
      }
    }
    if (t.url) {
      try {
        previewAudio = new Audio(t.url);
        previewAudio.play().catch(() => playSynthTone(t.synth || "fajr"));
        setTimeout(() => { if (previewAudio) stopPreviewSound(); }, 9500);
        return;
      } catch {}
    }
    playSynthTone(t.synth || "soft");
  }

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

  function formatTime12(hhmm) {
    const parts = String(hhmm || "07:00").split(":").map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const p = h >= 12 ? "م" : "ص";
    return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + " " + p;
  }

  function formatDaysShort(daysArr) {
    if (!Array.isArray(daysArr) || !daysArr.length) return "مرة واحدة";
    if (daysArr.length === 7) return "كل يوم";
    return WEEK_DAYS.filter((w) => daysArr.includes(w.d)).map((w) => w.s).join(" • ");
  }

  function computeNextTriggerMs(hhmm, daysOrWeeklyDay) {
    const parts = String(hhmm || "07:00").split(":").map(Number);
    const h = parts[0] || 0, m = parts[1] || 0;
    const now = new Date();
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);

    if (Array.isArray(daysOrWeeklyDay) && daysOrWeeklyDay.length > 0 && daysOrWeeklyDay.length < 7) {
      let best = Infinity;
      daysOrWeeklyDay.forEach((dayNum) => {
        let diff = (Number(dayNum) - now.getDay() + 7) % 7;
        const cand = new Date(base.getTime() + diff * 86400000);
        if (cand <= now) cand.setDate(cand.getDate() + 7);
        if (cand.getTime() < best) best = cand.getTime();
      });
      return Number.isFinite(best) ? best : (base <= now ? base.getTime() + 86400000 : base.getTime());
    }

    if (typeof daysOrWeeklyDay === "number") {
      let diffDays = (daysOrWeeklyDay - now.getDay() + 7) % 7;
      if (diffDays === 0 && base <= now) diffDays = 7;
      base.setDate(base.getDate() + diffDays);
      return base.getTime();
    }

    if (base <= now) base.setDate(base.getDate() + 1);
    return base.getTime();
  }

  // ================= شاشة رنين المنبّه الكاملة =================
  function stopActiveAlarmRinging(snoozeMin = 0) {
    if (webAlarmLoopTimer) { clearInterval(webAlarmLoopTimer); webAlarmLoopTimer = null; }
    if (webAlarmAudio) { try { webAlarmAudio.pause(); webAlarmAudio.currentTime = 0; } catch {} webAlarmAudio = null; }
    const ov = document.getElementById("tilawatAlarmRingingOverlay");
    const activeData = ov ? (ov.__alarmData || null) : null;
    if (ov) ov.classList.add("hidden");

    const pl = getNativePlugin();
    if (pl && typeof pl.stopAdhan === "function") pl.stopAdhan().catch(() => {});

    if (snoozeMin > 0 && activeData) {
      const snoozeMs = Date.now() + snoozeMin * 60000;
      if (pl && typeof pl.scheduleAlarms === "function") {
        pl.scheduleAlarms({
          namespace: "snooze",
          alarms: [{
            id: 49901,
            triggerAtMs: snoozeMs,
            type: "alarm",
            title: (activeData.title || "منبّه تلاوات") + " (غفوة)",
            body: activeData.body || "تذكير بعد الغفوة",
            soundKey: activeData.soundKey || "tone_fajr_chime",
            soundUrl: activeData.soundUrl || "",
            repeatDaily: false
          }]
        }).catch(() => {});
      } else {
        setTimeout(() => openAlarmRingingStage(activeData, true), snoozeMin * 60000);
      }
      toast("💤 تم تفعيل الغفوة — سيرن المنبه مجدداً بعد " + snoozeMin + " دقائق ✓");
    }
  }

  async function openAlarmRingingStage(data, playWebSound = false) {
    const info = data || {};
    let ov = document.getElementById("tilawatAlarmRingingOverlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "tilawatAlarmRingingOverlay";
      ov.style.cssText = [
        "position:fixed", "inset:0", "z-index:99999", "direction:rtl",
        "background:radial-gradient(circle at top, rgba(224,190,116,0.28), transparent 55%), linear-gradient(165deg, #072219, #030d09)",
        "display:flex", "flex-direction:column", "align-items:center", "justify-content:center",
        "padding:24px", "gap:18px", "color:#f7f3e8", "text-align:center", "font-family:'IBM Plex Sans Arabic',sans-serif"
      ].join(";");
      document.body.appendChild(ov);
    }
    ov.__alarmData = info;
    const nowStr = new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
    ov.innerHTML = [
      '<div style="width:88px;height:88px;border-radius:50%;background:rgba(224,190,116,0.18);border:2px solid #e0be74;display:grid;place-items:center;font-size:40px;box-shadow:0 0 40px rgba(224,190,116,0.35);">⏰</div>',
      '<div style="font-size:clamp(2.4rem,9vw,3.6rem);font-weight:900;color:#f4d88c;letter-spacing:1px;direction:ltr;">' + esc(nowStr) + '</div>',
      '<h2 style="margin:0;font-family:\'Amiri\',serif;font-size:clamp(1.6rem,5vw,2.2rem);color:#fff;">' + esc(info.title || "منبّه منصة تلاوات") + '</h2>',
      '<p style="margin:0;font-size:0.95rem;color:rgba(247,243,232,0.78);max-width:360px;line-height:1.7;">' + esc(info.body || "حان الموعد المحدد في منبّهك") + '</p>',
      '<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:12px;width:min(360px,100%);">',
      '  <button type="button" id="tilAlarmSnoozeBtn" style="flex:1;min-width:140px;padding:14px 18px;border-radius:16px;border:1.5px solid rgba(224,190,116,0.55);background:rgba(255,255,255,0.08);color:#f4d88c;font-family:inherit;font-size:0.95rem;font-weight:800;cursor:pointer;">💤 غفوة 5 دقائق</button>',
      '  <button type="button" id="tilAlarmDismissBtn" style="flex:1;min-width:140px;padding:14px 18px;border-radius:16px;border:none;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;font-family:inherit;font-size:0.95rem;font-weight:900;cursor:pointer;box-shadow:0 10px 26px rgba(239,68,68,0.38);">⏹ إيقاف المنبّه</button>',
      '</div>'
    ].join("");
    ov.classList.remove("hidden");

    document.getElementById("tilAlarmDismissBtn").onclick = () => stopActiveAlarmRinging(0);
    document.getElementById("tilAlarmSnoozeBtn").onclick = () => stopActiveAlarmRinging(5);

    if (playWebSound) {
      const tone = findToneById(info.soundKey);
      let url = info.soundUrl || (tone && tone.url) || "";
      if (tone && tone.local) {
        url = await idbGetUserToneBlobUrl(tone.id) || url;
      }
      if (url) {
        try {
          webAlarmAudio = new Audio(url);
          webAlarmAudio.loop = true;
          webAlarmAudio.play().catch(() => {
            playSynthTone(tone?.synth || "fajr");
            webAlarmLoopTimer = setInterval(() => playSynthTone(tone?.synth || "fajr"), 2400);
          });
        } catch {}
      } else {
        const sy = tone?.synth || "fajr";
        playSynthTone(sy);
        webAlarmLoopTimer = setInterval(() => playSynthTone(sy), 2400);
      }
    }
  }

  // ================= المزامنة مع أندرويد الأصلي =================
  async function syncNativePeriodicDhikr(showMsg) {
    const plugin = getNativePlugin();
    const pool = getActiveDhikrPool();
    const tone = findToneById(pdConfig.soundId);

    if (webPdTimer) { clearInterval(webPdTimer); webPdTimer = null; }
    if (!plugin && pdConfig.enabled && pool.length) {
      webPdTimer = setInterval(function () {
        const txt = pool[webPdCursor % pool.length];
        webPdCursor++;
        toast("📿 " + txt);
        if (pdConfig.soundId && pdConfig.soundId !== "silent") previewToneById(pdConfig.soundId);
        if ("Notification" in window && Notification.permission === "granted") {
          fireSwNotifSafe("📿 ذكر من منصة تلاوات", txt, "tilawat-dhikr");
        }
      }, pdConfig.intervalMinutes * 60000);
    }

    if (!plugin || typeof plugin.schedulePeriodicDhikr !== "function") {
      if (showMsg) toast(pdConfig.enabled ? ("📿 تم تفعيل الذكر الدوري (" + formatIntervalLabel(pdConfig.intervalMinutes) + ") ✓") : "تم إيقاف الذكر الدوري");
      return;
    }

    await cacheToneNativelyIfNeeded(pdConfig.soundId);
    try {
      await plugin.schedulePeriodicDhikr({
        enabled: pdConfig.enabled,
        intervalMinutes: pdConfig.intervalMinutes,
        items: pool,
        soundKey: pdConfig.soundId || "notif_soft_chime",
        soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : "",
        exactClockMode: pdConfig.exactClockMode !== false,
        guardianEnabled: pdConfig.guardianEnabled !== false
      });
      if (typeof plugin.setGuardianEnabled === "function") {
        await plugin.setGuardianEnabled({ enabled: Boolean(pdConfig.enabled && pdConfig.guardianEnabled !== false) }).catch(() => {});
      }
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
    for (let idx = 0; idx < reminders.length; idx++) {
      const r = reminders[idx];
      if (!r.enabled) continue;
      const isAlarmMode = r.mode === "alarm";
      const tone = findToneById(r.soundId || (isAlarmMode ? getAllAlarmTones()[0].id : getAllNotifTones()[0].id));
      await cacheToneNativelyIfNeeded(tone?.id);
      alarms.push({
        id: 20000 + idx,
        triggerAtMs: computeNextTriggerMs(r.time, r.weeklyDay),
        type: isAlarmMode ? "alarm" : "reminder",
        title: r.title,
        body: r.body || "تذكير يومي من منصة تلاوات",
        soundKey: (tone && tone.id) || (isAlarmMode ? "tone_fajr_chime" : "notif_soft_chime"),
        soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : "",
        repeatDaily: r.weeklyDay === null || r.weeklyDay === undefined,
        days: (typeof r.weeklyDay === "number") ? [r.weeklyDay] : []
      });
    }

    try {
      await plugin.scheduleAlarms({ namespace: "reminders", alarms });
      if (showMsg) toast("🔔 تم جدولة " + alarms.length + " تذكير يومي في الخلفية ✓");
    } catch {}
  }

  async function syncNativeUserAlarms(showMsg) {
    const plugin = getNativePlugin();
    if (!plugin) {
      if (showMsg) toast("⏰ تم حفظ المنبّه (" + userAlarms.filter((a) => a.enabled).length + " منبّه نشط) ✓");
      return;
    }

    const payload = [];
    for (let i = 0; i < userAlarms.length; i++) {
      const a = userAlarms[i];
      if (!a.enabled) continue;
      const tone = findToneById(a.soundId || getAllAlarmTones()[0].id);
      await cacheToneNativelyIfNeeded(tone?.id);
      const daysArr = Array.isArray(a.days) ? a.days : [];
      payload.push({
        id: 40000 + (i % 900),
        triggerAtMs: computeNextTriggerMs(a.time, daysArr.length ? daysArr : null),
        type: "alarm",
        title: a.label || "منبّه منصة تلاوات",
        body: "موعدك الساعة " + formatTime12(a.time) + (a.note ? (" — " + a.note) : ""),
        soundKey: (tone && tone.id) || "tone_fajr_chime",
        soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : "",
        repeatDaily: daysArr.length === 7,
        days: daysArr,
        vibrate: a.vibrate !== false,
        gradualVolume: a.gradualVolume !== false,
        snoozeMinutes: Math.max(1, Number(a.snoozeMinutes) || 5)
      });
    }

    try {
      await plugin.scheduleAlarms({ namespace: "alarms", alarms: payload });
      if (showMsg) toast("⏰ تم تفعيل وجدولة " + payload.length + " منبّه بالخلفية بنظام المنبّه الأساسي ✓");
    } catch {}
  }

  async function syncScheduleTaskAlarms(taskItems, showMsg) {
    scheduleTaskAlarms = Array.isArray(taskItems) ? taskItems : [];
    const plugin = getNativePlugin();
    if (!plugin) return;

    const payload = [];
    for (let i = 0; i < scheduleTaskAlarms.length; i++) {
      const t = scheduleTaskAlarms[i];
      if (!t || !t.alarmTime) continue;
      const isAl = t.alarmMode === "alarm";
      const tone = findToneById(t.alarmSoundId || (isAl ? getAllAlarmTones()[0].id : getAllNotifTones()[0].id));
      await cacheToneNativelyIfNeeded(tone?.id);
      const daysArr = (t.freq === "days" && Array.isArray(t.days) && t.days.length) ? t.days : [0, 1, 2, 3, 4, 5, 6];
      payload.push({
        id: 45000 + (i % 900),
        triggerAtMs: computeNextTriggerMs(t.alarmTime, daysArr),
        type: isAl ? "alarm" : "reminder",
        title: "⏰ " + (t.title || "مهمة في جدولك"),
        body: "موعد مهمتك في جدول الطاعة • " + formatTime12(t.alarmTime),
        soundKey: (tone && tone.id) || (isAl ? "tone_fajr_chime" : "notif_soft_chime"),
        soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : "",
        repeatDaily: daysArr.length === 7,
        days: daysArr
      });
    }

    try {
      await plugin.scheduleAlarms({ namespace: "schedule_tasks", alarms: payload });
      if (showMsg) toast("⏰ تم جدولة منبّهات " + payload.length + " مهمة في جدولك بالخلفية ✓");
    } catch {}
  }

  // ================= رفع وحفظ وإدارة نغمات المشرف في Firestore =================
  async function uploadAudioToCloudinary(file, onPct) {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", CLD_UPLOAD_PRESET);
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/" + CLD_CLOUD_NAME + "/auto/upload");
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onPct) onPct(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        try {
          const j = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) resolve(j.secure_url);
          else reject(new Error(j?.error?.message || "تعذر رفع الصوت"));
        } catch { reject(new Error("استجابة غير صالحة")); }
      };
      xhr.onerror = () => reject(new Error("فشل الاتصال بسيرفر الرفع"));
      xhr.send(fd);
    });
  }

  async function persistCloudSoundsState(nextState, okMsg) {
    const api = window.__TILAWAT_ALARM_SOUNDS_BRIDGE__;
    if (!api || typeof api.saveAlarmSounds !== "function") {
      return toast("جسر الحفظ السحابي للنغمات غير جاهز.");
    }
    const clean = {
      items: Array.isArray(nextState.items) ? nextState.items : getCloudSounds(),
      disabledBuiltinIds: Array.isArray(nextState.disabledBuiltinIds) ? nextState.disabledBuiltinIds : Array.from(getDisabledBuiltinSet())
    };
    await api.saveAlarmSounds(clean);
    cloudState = clean;
    try { localStorage.setItem(CLOUD_SOUNDS_CACHE_KEY, JSON.stringify(cloudState)); } catch {}
    renderModalContent();
    if (okMsg) toast(okMsg);
  }

  function buildToneOptionsHtml(kind, selectedId) {
    const list = kind === "alarm" ? getAllAlarmTones() : getAllNotifTones();
    return list.map((t) => {
      const prefix = t.local ? "📱 " : (t.builtin ? "" : "⭐ ");
      return '<option value="' + esc(t.id) + '" ' + (t.id === selectedId ? "selected" : "") + '>' + esc(prefix + t.name) + '</option>';
    }).join("");
  }

  function ensureModalShell() {
    let modal = document.getElementById("tilawatRemindersModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "tilawatRemindersModal";
      modal.className = "tp-modal-backdrop hidden";
      modal.innerHTML = '<div class="tp-modal-sheet" id="tilRemModalSheet" style="max-width:580px;max-height:90vh;overflow-y:auto;"></div>';
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => { if (e.target === modal) { stopPreviewSound(); modal.classList.add("hidden"); } });
    }
    return modal;
  }

  // ================= تبويب المشرف المخصص: إضافة وحذف أي نغمة (المرفوعة والمدمجة) =================
  function renderAdminTonesTab(container) {
    if (!isAdmin()) {
      container.innerHTML = '<div style="text-align:center;padding:24px;color:rgba(247,243,232,0.65);">هذه اللوحة متاحة لحساب المشرف فقط.</div>';
      return;
    }

    const cloudList = getCloudSounds();
    const disSet = getDisabledBuiltinSet();
    const allBuiltins = [...BUILTIN_ALARM_TONES, ...BUILTIN_NOTIF_TONES];
    const activeBuiltins = allBuiltins.filter((t) => !disSet.has(t.id));
    const hiddenBuiltins = allBuiltins.filter((t) => disSet.has(t.id));

    container.innerHTML = [
      '<div style="display:flex;flex-direction:column;gap:11px;">',
      '  <form id="admAddToneForm" style="display:flex;flex-direction:column;gap:8px;padding:13px;border-radius:16px;background:linear-gradient(145deg,rgba(224,190,116,0.16),rgba(16,185,129,0.08));border:1.5px solid rgba(224,190,116,0.5);">',
      '    <strong style="font-size:13.5px;color:#f4d88c;">➕ إضافة نغمة منبّه أو صوت إشعار جديد للجميع</strong>',
      '    <div style="font-size:11.5px;color:rgba(247,243,232,0.75);line-height:1.55;">اختر ملفاً صوتياً من جهازك أو الصق رابط MP3 مباشر وسيظهر فوراً لجميع المستخدمين ويُحفظ لديهم أوفلاين.</div>',
      '    <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:7px;">',
      '      <input type="text" id="admToneName" class="input-search" required placeholder="اسم النغمة (مثال: تكبيرة الفجر، صوت ذكر...)" style="padding:8px 10px;font-size:12px;" />',
      '      <select id="admToneKind" class="input-select" style="padding:8px 6px;font-size:12px;">',
      '        <option value="alarm">⏰ نغمة منبّه</option>',
      '        <option value="notif">🔔 صوت إشعار</option>',
      '        <option value="both">✨ للاثنين معاً</option>',
      '      </select>',
      '    </div>',
      '    <input type="file" id="admToneFile" accept="audio/*,.mp3,.wav,.m4a,.ogg" style="font-size:12px;color:#e0be74;" />',
      '    <input type="url" id="admToneUrl" class="input-search" placeholder="أو الصق رابط MP3 مباشر (اختياري بدل الرفع)..." style="padding:7px 10px;font-size:12px;direction:ltr;" />',
      '    <div id="admToneProg" style="font-size:11.5px;color:#34d399;display:none;"></div>',
      '    <button type="submit" id="admToneSaveBtn" class="tp-action-chip gold" style="justify-content:center;padding:9px;">⬆️ رفع ونشر النغمة للجميع</button>',
      '  </form>',

      '  <div style="display:flex;flex-direction:column;gap:6px;">',
      '    <strong style="font-size:12.5px;color:#f4d88c;">⭐ نغمات المشرف المضافة (' + cloudList.length + ')</strong>',
           (cloudList.length
             ? cloudList.map((s) =>
                 '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:12px;background:rgba(224,190,116,0.08);border:1px solid rgba(224,190,116,0.3);">' +
                   '<div style="min-width:0;flex:1;">' +
                     '<div style="font-size:12.5px;font-weight:800;color:#f7f3e8;">' + esc(s.name) + '</div>' +
                     '<div style="font-size:10.5px;color:#e0be74;">' + (s.kind === "alarm" ? "⏰ منبّه" : (s.kind === "notif" ? "🔔 إشعار" : "✨ منبّه وإشعار")) + '</div>' +
                   '</div>' +
                   '<div style="display:flex;gap:5px;">' +
                     '<button type="button" class="tp-mini-btn" data-prev-tone="' + esc(s.id) + '" style="padding:4px 8px;font-size:11px;">▶</button>' +
                     '<button type="button" data-del-cloud-tone="' + esc(s.id) + '" style="border:none;background:rgba(239,68,68,0.22);color:#fca5a5;border-radius:8px;padding:4px 9px;cursor:pointer;font-size:11px;font-weight:800;">🗑️ حذف</button>' +
                   '</div>' +
                 '</div>'
               ).join("")
             : '<div style="font-size:11.5px;color:rgba(247,243,232,0.55);padding:6px 4px;">لا توجد نغمات مرفوعة حالياً — يمكنك إضافة أول نغمة من النموذج بالأعلى.</div>'),
      '  </div>',

      '  <div style="display:flex;flex-direction:column;gap:6px;">',
      '    <strong style="font-size:12.5px;color:#6ee7b7;">🎵 النغمات المدمجة الظاهرة للجميع (' + activeBuiltins.length + ') — يمكنك حذف أي واحدة منها</strong>',
           activeBuiltins.map((b) =>
             '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);">' +
               '<div style="min-width:0;flex:1;">' +
                 '<div style="font-size:12px;font-weight:700;color:#f7f3e8;">' + esc(b.name) + '</div>' +
                 '<div style="font-size:10.5px;color:rgba(247,243,232,0.55);">' + (b.kind === "alarm" ? "⏰ منبّه مدمج" : "🔔 إشعار مدمج") + '</div>' +
               '</div>' +
               '<div style="display:flex;gap:5px;">' +
                 '<button type="button" class="tp-mini-btn" data-prev-tone="' + esc(b.id) + '" style="padding:4px 8px;font-size:11px;">▶</button>' +
                 '<button type="button" data-hide-builtin-tone="' + esc(b.id) + '" style="border:none;background:rgba(239,68,68,0.2);color:#fca5a5;border-radius:8px;padding:4px 9px;cursor:pointer;font-size:11px;font-weight:800;">🗑️ حذف للجميع</button>' +
               '</div>' +
             '</div>'
           ).join(""),
      '  </div>',

      (hiddenBuiltins.length
        ? '<div style="display:flex;flex-direction:column;gap:6px;padding-top:6px;border-top:1px dashed rgba(255,255,255,0.14);">' +
            '<strong style="font-size:12px;color:#fca5a5;">🚫 النغمات المدمجة المحذوفة (' + hiddenBuiltins.length + ')</strong>' +
            hiddenBuiltins.map((b) =>
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:11px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);">' +
                '<span style="font-size:11.5px;color:rgba(247,243,232,0.72);">' + esc(b.name) + '</span>' +
                '<button type="button" data-restore-builtin-tone="' + esc(b.id) + '" style="border:none;background:rgba(16,185,129,0.24);color:#6ee7b7;border-radius:8px;padding:4px 9px;cursor:pointer;font-size:11px;font-weight:800;">↩️ استعادة</button>' +
              '</div>'
            ).join("") +
          '</div>'
        : ''),
      '</div>'
    ].join("");

    container.querySelectorAll("[data-prev-tone]").forEach((btn) => {
      btn.onclick = () => previewToneById(btn.dataset.prevTone);
    });
    container.querySelectorAll("[data-del-cloud-tone]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("حذف هذه النغمة نهائياً من التطبيق للجميع؟")) return;
        const nextItems = getCloudSounds().filter((x) => x.id !== btn.dataset.delCloudTone);
        await persistCloudSoundsState({ items: nextItems, disabledBuiltinIds: Array.from(disSet) }, "🗑️ تم حذف النغمة للجميع ✓");
      };
    });
    container.querySelectorAll("[data-hide-builtin-tone]").forEach((btn) => {
      btn.onclick = async () => {
        const tid = btn.dataset.hideBuiltinTone;
        if (!confirm("إزالة هذه النغمة المدمجة وإخفاؤها عن جميع المستخدمين؟")) return;
        const nextDis = Array.from(new Set([...Array.from(disSet), tid]));
        await persistCloudSoundsState({ items: getCloudSounds(), disabledBuiltinIds: nextDis }, "🗑️ تم حذف النغمة المدمجة عن الجميع ✓");
      };
    });
    container.querySelectorAll("[data-restore-builtin-tone]").forEach((btn) => {
      btn.onclick = async () => {
        const tid = btn.dataset.restoreBuiltinTone;
        const nextDis = Array.from(disSet).filter((x) => x !== tid);
        await persistCloudSoundsState({ items: getCloudSounds(), disabledBuiltinIds: nextDis }, "↩️ تمت استعادة النغمة للجميع ✓");
      };
    });

    document.getElementById("admAddToneForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("admToneName").value.trim();
      const kind = document.getElementById("admToneKind").value;
      const fileInp = document.getElementById("admToneFile");
      let url = document.getElementById("admToneUrl").value.trim();
      const progEl = document.getElementById("admToneProg");
      const saveBtn = document.getElementById("admToneSaveBtn");
      if (!name) return;
      const file = fileInp?.files?.[0] || null;
      if (!file && !url) return toast("اختر ملفاً صوتياً أو الصق رابط MP3 مباشر.");

      saveBtn.disabled = true;
      try {
        if (file) {
          progEl.style.display = "block";
          progEl.textContent = "⏳ جاري رفع النغمة... 0%";
          url = await uploadAudioToCloudinary(file, (pct) => {
            progEl.textContent = "⏳ جاري رفع النغمة... " + pct + "%";
          });
        }
        const newTone = {
          id: "ctone_" + Date.now().toString(36),
          name,
          kind,
          url,
          builtin: false,
          addedAt: Date.now()
        };
        await persistCloudSoundsState(
          { items: [newTone, ...getCloudSounds()], disabledBuiltinIds: Array.from(disSet) },
          "✅ تم نشر النغمة بنجاح لجميع المستخدمين ✓"
        );
      } catch (err) {
        toast("❌ تعذر الرفع: " + (err?.message || "حاول مجدداً"));
      } finally {
        saveBtn.disabled = false;
      }
    });
  }

  async function renderShieldTab(container) {
    const pl = getNativePlugin();
    let statusHtml = "";
    if (pl && typeof pl.getPermissionsStatus === "function") {
      let st = null;
      try { st = await pl.getPermissionsStatus(); } catch {}
      if (st) {
        const row = (ok, label, desc, target) =>
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,0.04);border:1px solid ' + (ok ? "rgba(16,185,129,0.45)" : "rgba(239,68,68,0.5)") + ';">' +
            '<div style="flex:1;min-width:0;">' +
              '<div style="font-size:12.5px;font-weight:800;color:' + (ok ? "#6ee7b7" : "#fca5a5") + ';">' + (ok ? "✅ " : "⚠️ ") + label + '</div>' +
              '<div style="font-size:11px;color:rgba(247,243,232,0.68);margin-top:2px;">' + desc + '</div>' +
            '</div>' +
            (!ok ? '<button type="button" class="tp-action-chip gold" data-fix-perm="' + target + '" style="padding:6px 11px;font-size:11.5px;flex-shrink:0;">تفعيل الآن</button>' : '<span style="font-size:11px;color:#34d399;font-weight:800;">مُفعّل</span>') +
          '</div>';
        statusHtml = [
          row(st.notifications, "إذن الإشعارات", "لإظهار إشعارات الأذكار والتذكيرات في شريط التنبيهات", "notifications"),
          row(st.exactAlarm, "إذن المنبّهات الدقيقة (Exact Alarms)", "ضروري ليرن المنبه الساعة 7:00 بالثانية حتى لو التطبيق مغلق", "exact_alarm"),
          row(st.batteryUnrestricted, "استثناء البطارية (الأهم للعمل بعد الإغلاق!)", "يمنع أندرويد/شاومي/سامسونج من إيقاف الإشعارات والمنبه عند قفل التطبيق", "battery"),
          row(st.fullScreenIntent, "الظهور فوق شاشة القفل", "ليفتح المنبّه والأذان بشاشة كاملة حتى والهاتف مقفول", "fullscreen"),
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:13px;background:rgba(224,190,116,0.1);border:1px solid rgba(224,190,116,0.42);">' +
            '<div style="flex:1;min-width:0;">' +
              '<div style="font-size:12.5px;font-weight:800;color:#f4d88c;">🚀 التشغيل التلقائي بالخلفية (Autostart)</div>' +
              '<div style="font-size:11px;color:rgba(247,243,232,0.72);margin-top:2px;">مهم جداً لشاومي وسامسونج وأوبو وهواوي لتعمل الإشعارات والمنبّه أوفلاين بعد قفل التطبيق</div>' +
            '</div>' +
            '<button type="button" class="tp-action-chip gold" data-fix-perm="autostart" style="padding:6px 11px;font-size:11.5px;flex-shrink:0;">فتح الإعداد</button>' +
          '</div>'
        ].join("");
      }
    } else {
      statusHtml = '<div style="padding:12px;border-radius:13px;background:rgba(224,190,116,0.1);border:1px solid rgba(224,190,116,0.35);font-size:12px;line-height:1.7;color:#f7f3e8;">' +
        '📱 أنت تتصفح من المتصفح الآن — ميزة <strong>المنبّه الأساسي بالخلفية بعد إغلاق التطبيق</strong> تعمل بكامل قوتها داخل <strong>تطبيق أندرويد (APK)</strong> بعد تفعيل استثناء البطارية.' +
      '</div>';
    }

    container.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<strong style="font-size:13px;color:#6ee7b7;">⚡ درع ضمان عمل المنبّه والإشعارات بعد إغلاق التطبيق</strong>' +
        statusHtml +
        '<div style="font-size:11.5px;color:rgba(247,243,232,0.72);line-height:1.65;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.12);">' +
          '💡 <strong>معلومة مهمة:</strong> على أجهزة شاومي وسامسونج وأوبو، فعّل <strong>«استثناء البطارية»</strong> بالأعلى (بدون قيود / Unrestricted) وكذلك <strong>«التشغيل التلقائي Autostart»</strong> ليصلك كل إشعار ومنبّه حتى لو أغلقت التطبيق نهائياً.' +
        '</div>' +
      '</div>';

    container.querySelectorAll("[data-fix-perm]").forEach((btn) => {
      btn.onclick = async () => {
        if (pl && typeof pl.openPermissionSettings === "function") {
          await pl.openPermissionSettings({ target: btn.dataset.fixPerm }).catch(() => {});
        }
      };
    });
  }

  function renderModalContent() {
    const sheet = document.getElementById("tilRemModalSheet");
    if (!sheet) return;

    const adm = isAdmin();
    const tabBtn = (key, lbl) =>
      '<button type="button" data-rem-tab="' + key + '" style="flex:1;min-width:86px;padding:7px 7px;border-radius:11px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;border:1px solid ' +
      (activeModalTab === key ? "transparent" : "rgba(255,255,255,0.12)") + ';background:' +
      (activeModalTab === key ? "linear-gradient(135deg,#eccd82,#b88b3a)" : "rgba(255,255,255,0.04)") + ';color:' +
      (activeModalTab === key ? "#061b14" : "#f7f3e8") + ';">' + lbl + '</button>';

    sheet.innerHTML = [
      '<div class="tp-modal-head">',
      '  <h3>⏰ المنبّه والإشعارات الذكية</h3>',
      '  <button type="button" class="tp-mini-btn" id="remCloseModalBtn">✕ إغلاق</button>',
      '</div>',
      '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;">',
        tabBtn("alarms", "⏰ المنبّه (" + userAlarms.filter((x) => x.enabled).length + ")"),
        tabBtn("dhikr", "📿 الذكر الدوري"),
        tabBtn("reminders", "🔔 التذكيرات"),
        tabBtn("shield", "⚡ الخلفية"),
        (adm ? tabBtn("admin_tones", "🎛️ النغمات (مشرف)") : ""),
      '</div>',
      '<div id="tilRemTabBody"></div>'
    ].join("");

    document.getElementById("remCloseModalBtn").onclick = () => {
      stopPreviewSound();
      document.getElementById("tilawatRemindersModal")?.classList.add("hidden");
    };
    sheet.querySelectorAll("[data-rem-tab]").forEach((btn) => {
      btn.onclick = () => {
        stopPreviewSound();
        activeModalTab = btn.dataset.remTab;
        renderModalContent();
      };
    });

    const body = document.getElementById("tilRemTabBody");
    if (!body) return;

    // ================== TAB 1: ALARM CLOCK ==================
    if (activeModalTab === "alarms") {
      let draftDays = [6, 0, 1, 2, 3, 4, 5];
      const defAlarmId = getAllAlarmTones()[0]?.id || "tone_fajr_chime";
      body.innerHTML = [
        '<form id="alAddForm" style="display:flex;flex-direction:column;gap:9px;padding:12px;border-radius:16px;background:linear-gradient(145deg,rgba(224,190,116,0.14),rgba(16,185,129,0.08));border:1.5px solid rgba(224,190,116,0.45);margin-bottom:10px;">',
        '  <strong style="font-size:13px;color:#f4d88c;">➕ إضافة منبّه جديد (يعمل كتطبيق المنبّه الأساسي حتى مع إغلاق التطبيق)</strong>',
        '  <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:7px;">',
        '    <input type="text" id="alNewLabel" class="input-search" required maxlength="55" placeholder="مثال: قيام الليل / استيقاظ 7 صباحاً / مهمة..." style="padding:8px 10px;font-size:12.5px;" />',
        '    <input type="time" id="alNewTime" class="input-search" required value="07:00" style="padding:8px 8px;font-size:13px;direction:ltr;font-weight:800;color:#e0be74;" />',
        '  </div>',
        '  <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">',
        '    <select id="alNewTone" class="input-select" style="flex:1;min-width:160px;padding:8px;font-size:12px;">' + buildToneOptionsHtml("alarm", defAlarmId) + '</select>',
        '    <button type="button" id="alPickDeviceToneBtn" class="tp-action-chip" style="padding:7px 10px;font-size:11.5px;white-space:nowrap;" title="اختيار ملف صوتي من جهازك">📁 من جهازي</button>',
        '    <button type="button" id="alPreviewToneBtn" class="tp-mini-btn" style="padding:7px 10px;white-space:nowrap;">▶ معاينة</button>',
        '  </div>',
        '  <div style="display:flex;gap:5px;flex-wrap:wrap;" id="alDaysRow">' +
              WEEK_DAYS.map((w) => '<button type="button" data-al-day="' + w.d + '" style="flex:1;min-width:44px;padding:5px 4px;border-radius:9px;border:1px solid rgba(224,190,116,0.45);background:rgba(224,190,116,0.2);color:#f4d88c;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;">' + w.s + '</button>').join("") +
        '  </div>',
        '  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;align-items:center;font-size:11px;">',
        '    <label style="display:flex;align-items:center;gap:5px;color:#f7f3e8;cursor:pointer;"><input type="checkbox" id="alNewVib" checked style="accent-color:#e0be74;" /><span>📳 اهتزاز</span></label>',
        '    <label style="display:flex;align-items:center;gap:5px;color:#f7f3e8;cursor:pointer;"><input type="checkbox" id="alNewGrad" checked style="accent-color:#e0be74;" /><span>🔊 تصاعد تدريجي</span></label>',
        '    <select id="alNewSnooze" class="input-select" style="padding:5px;font-size:11px;"><option value="5">غفوة 5 د</option><option value="10">غفوة 10 د</option><option value="15">غفوة 15 د</option></select>',
        '  </div>',
        '  <div style="display:flex;gap:5px;flex-wrap:wrap;">',
        '    <button type="button" data-al-quick="5" class="tp-mini-btn" style="flex:1;padding:5px;font-size:11px;">+ بعد 5 د</button>',
        '    <button type="button" data-al-quick="15" class="tp-mini-btn" style="flex:1;padding:5px;font-size:11px;">+ بعد 15 د</button>',
        '    <button type="button" data-al-quick="30" class="tp-mini-btn" style="flex:1;padding:5px;font-size:11px;">+ بعد 30 د</button>',
        '    <button type="button" data-al-quick="60" class="tp-mini-btn" style="flex:1;padding:5px;font-size:11px;">+ بعد ساعة</button>',
        '  </div>',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '    <button type="submit" class="tp-action-chip gold" style="flex:1;justify-content:center;padding:9px;">⏰ حفظ وتفعيل المنبّه</button>',
        '    <button type="button" id="alTestRingBtn" class="tp-mini-btn" style="padding:9px 10px;">🔔 تجربة فورية</button>',
        '    <button type="button" id="alTest10sBtn" class="tp-mini-btn" style="padding:9px 10px;border-color:rgba(16,185,129,0.5);color:#6ee7b7;" title="تغلق التطبيق تماماً وتقفل الشاشة وسيرن بعد 10 ثوانٍ كمنبّه الهاتف!">🧪 رنين بعد 10ث</button>',
        '  </div>',
        '</form>',

        (personalTones.length
          ? '<div style="display:flex;flex-direction:column;gap:5px;padding:10px 11px;border-radius:14px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.3);margin-bottom:10px;">' +
              '<strong style="font-size:11.5px;color:#6ee7b7;">📱 نغماتي المختارة من جهازي (' + personalTones.length + ')</strong>' +
              personalTones.map((pt) =>
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:7px;padding:5px 8px;border-radius:9px;background:rgba(0,0,0,0.22);">' +
                  '<span style="font-size:11.5px;color:#f7f3e8;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎵 ' + esc(pt.name) + '</span>' +
                  '<button type="button" class="tp-mini-btn" data-pt-prev="' + esc(pt.id) + '" style="padding:3px 7px;font-size:10.5px;">▶</button>' +
                  '<button type="button" data-pt-del="' + esc(pt.id) + '" style="border:none;background:rgba(239,68,68,0.2);color:#fca5a5;border-radius:7px;padding:3px 7px;cursor:pointer;font-size:10.5px;">حذف</button>' +
                '</div>'
              ).join("") +
            '</div>'
          : ''),

        '<div id="alListWrap" style="display:flex;flex-direction:column;gap:8px;">' +
          (userAlarms.length
            ? userAlarms.map((a) => {
                const tObj = findToneById(a.soundId);
                return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px;border-radius:15px;background:rgba(255,255,255,0.045);border:1px solid ' + (a.enabled ? "rgba(224,190,116,0.48)" : "rgba(255,255,255,0.08)") + ';">' +
                  '<div style="flex:1;min-width:0;">' +
                    '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;">' +
                      '<strong style="font-size:18px;color:' + (a.enabled ? "#f4d88c" : "rgba(247,243,232,0.45)") + ';direction:ltr;">' + formatTime12(a.time) + '</strong>' +
                      '<span style="font-size:13px;font-weight:800;color:' + (a.enabled ? "#f7f3e8" : "rgba(247,243,232,0.5)") + ';">' + esc(a.label) + '</span>' +
                    '</div>' +
                    '<div style="font-size:11px;color:rgba(247,243,232,0.68);margin-top:3px;">🗓️ ' + formatDaysShort(a.days) + ' • 🎵 ' + esc(tObj ? tObj.name : "نغمة مخصصة") + '</div>' +
                  '</div>' +
                  '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
                    '<button type="button" class="tp-mini-btn" data-al-prev="' + esc(a.soundId) + '" style="padding:4px 7px;font-size:11px;" title="سماع النغمة">▶</button>' +
                    '<input type="checkbox" ' + (a.enabled ? "checked" : "") + ' data-al-toggle="' + esc(a.id) + '" style="width:19px;height:19px;accent-color:#e0be74;cursor:pointer;" />' +
                    '<button type="button" data-al-del="' + esc(a.id) + '" style="border:none;background:rgba(239,68,68,0.18);color:#fca5a5;border-radius:8px;padding:4px 7px;cursor:pointer;font-size:11px;">حذف</button>' +
                  '</div>' +
                '</div>';
              }).join("")
            : '<div style="text-align:center;padding:22px;color:rgba(247,243,232,0.6);font-size:12.5px;">لا توجد منبّهات مضافة بعد — أضف أول منبّه بالأعلى واختر نغمة من التطبيق أو من جهازك!</div>') +
        '</div>'
      ].join("");

      body.querySelectorAll("[data-al-day]").forEach((b) => {
        b.onclick = () => {
          const d = Number(b.dataset.alDay);
          if (draftDays.includes(d)) {
            draftDays = draftDays.filter((x) => x !== d);
            b.style.background = "rgba(255,255,255,0.04)";
            b.style.color = "rgba(247,243,232,0.55)";
            b.style.borderColor = "rgba(255,255,255,0.12)";
          } else {
            draftDays.push(d);
            b.style.background = "rgba(224,190,116,0.2)";
            b.style.color = "#f4d88c";
            b.style.borderColor = "rgba(224,190,116,0.45)";
          }
        };
      });
      document.getElementById("alPickDeviceToneBtn").onclick = () => {
        pickPersonalToneFromDevice((entry) => {
          const sel = document.getElementById("alNewTone");
          if (sel) sel.innerHTML = buildToneOptionsHtml("alarm", entry.id);
        });
      };
      document.getElementById("alPreviewToneBtn").onclick = () => previewToneById(document.getElementById("alNewTone").value);
      body.querySelectorAll("[data-pt-prev]").forEach((b) => { b.onclick = () => previewToneById(b.dataset.ptPrev); });
      body.querySelectorAll("[data-pt-del]").forEach((b) => { b.onclick = () => deletePersonalTone(b.dataset.ptDel); });

      document.getElementById("alTestRingBtn").onclick = async () => {
        stopPreviewSound();
        const sk = document.getElementById("alNewTone").value;
        const lbl = document.getElementById("alNewLabel").value.trim() || "تجربة منبّه منصة تلاوات";
        const tone = findToneById(sk);
        const pl = getNativePlugin();
        if (pl && typeof pl.playTestAlarm === "function") {
          await cacheToneNativelyIfNeeded(sk);
          await pl.playTestAlarm({
            title: lbl,
            body: "تجربة رنين المنبّه — اضغط إيقاف لإنهاء التجربة",
            soundKey: sk,
            soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : ""
          }).catch(() => {});
        }
        openAlarmRingingStage({ title: lbl, body: "تجربة رنين المنبّه بالنغمة المختارة", soundKey: sk, soundUrl: tone?.url || "" }, !pl);
      };

      body.querySelectorAll("[data-al-quick]").forEach((qb) => {
        qb.onclick = () => {
          const mins = Number(qb.dataset.alQuick) || 15;
          const dt = new Date(Date.now() + mins * 60000);
          const hh = String(dt.getHours()).padStart(2, "0");
          const mm = String(dt.getMinutes()).padStart(2, "0");
          const tInp = document.getElementById("alNewTime");
          const lInp = document.getElementById("alNewLabel");
          if (tInp) tInp.value = hh + ":" + mm;
          if (lInp && !lInp.value.trim()) lInp.value = "منبّه بعد " + mins + " دقيقة";
          toast("⏰ تم ضبط الوقت على " + formatTime12(hh + ":" + mm) + " — اضغط «حفظ وتفعيل المنبّه»");
        };
      });
      document.getElementById("alTest10sBtn").onclick = async () => {
        stopPreviewSound();
        const sk = document.getElementById("alNewTone").value;
        const lbl = document.getElementById("alNewLabel").value.trim() || "اختبار منبّه منصة تلاوات";
        const vib = document.getElementById("alNewVib")?.checked !== false;
        const grad = document.getElementById("alNewGrad")?.checked !== false;
        const snz = Number(document.getElementById("alNewSnooze")?.value || 5);
        const tone = findToneById(sk);
        const pl = getNativePlugin();
        if (pl && typeof pl.playTestAlarm === "function") {
          await pl.requestPermissions().catch(() => {});
          await cacheToneNativelyIfNeeded(sk);
          await pl.playTestAlarm({
            title: lbl,
            body: "يعمل أوفلاين وفوق شاشة القفل كمنبّه الهاتف الأساسي ✓",
            soundKey: sk,
            soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : "",
            delaySeconds: 10,
            vibrate: vib,
            gradualVolume: grad,
            snoozeMinutes: snz
          }).catch(() => {});
          toast("🧪 ممتاز! اقفل التطبيق الآن واقفل شاشة الهاتف — سيرن المنبّه بعد 10 ثوانٍ أوفلاين ✓");
        } else {
          toast("🧪 سيرن المنبّه التجريبي بعد 10 ثوانٍ...");
          setTimeout(() => openAlarmRingingStage({ title: lbl, body: "تجربة رنين بعد 10 ثوانٍ", soundKey: sk, soundUrl: tone?.url || "" }, true), 10000);
        }
      };
      document.getElementById("alAddForm").onsubmit = async (e) => {
        e.preventDefault();
        const label = document.getElementById("alNewLabel").value.trim();
        const time = document.getElementById("alNewTime").value || "07:00";
        const soundId = document.getElementById("alNewTone").value || defAlarmId;
        const vibrate = document.getElementById("alNewVib")?.checked !== false;
        const gradualVolume = document.getElementById("alNewGrad")?.checked !== false;
        const snoozeMinutes = Number(document.getElementById("alNewSnooze")?.value || 5);
        if (!label) return;
        userAlarms.unshift({ id: "al_" + Date.now().toString(36), label, time, soundId, days: [...draftDays], vibrate, gradualVolume, snoozeMinutes, enabled: true });
        saveAlarms();
        const pl = getNativePlugin();
        if (pl) await pl.requestPermissions().catch(() => {});
        await syncNativeUserAlarms(true);
        renderModalContent();
      };
      body.querySelectorAll("[data-al-prev]").forEach((b) => { b.onclick = () => previewToneById(b.dataset.alPrev); });
      body.querySelectorAll("[data-al-toggle]").forEach((chk) => {
        chk.onchange = () => {
          const item = userAlarms.find((x) => x.id === chk.dataset.alToggle);
          if (!item) return;
          item.enabled = chk.checked;
          saveAlarms();
          syncNativeUserAlarms(false);
          renderModalContent();
        };
      });
      body.querySelectorAll("[data-al-del]").forEach((b) => {
        b.onclick = () => {
          userAlarms = userAlarms.filter((x) => x.id !== b.dataset.alDel);
          saveAlarms();
          syncNativeUserAlarms(false);
          renderModalContent();
          toast("تم حذف المنبّه ✓");
        };
      });
      return;
    }

    // ================== TAB 2: PERIODIC DHIKR ==================
    if (activeModalTab === "dhikr") {
      body.innerHTML = [
        '<div style="display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:16px;background:linear-gradient(145deg,rgba(16,185,129,0.13),rgba(224,190,116,0.08));border:1.5px solid rgba(16,185,129,0.42);">',
        '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
        '    <strong style="font-size:13.5px;color:#6ee7b7;">📿 إشعار الذكر الدوري التلقائي</strong>',
        '    <span style="font-size:11px;padding:3px 9px;border-radius:999px;background:rgba(0,0,0,0.35);color:#e0be74;font-weight:700;">' + (pdConfig.enabled ? formatIntervalLabel(pdConfig.intervalMinutes) : "متوقف") + '</span>',
        '  </div>',
        '  <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#f7f3e8;cursor:pointer;">',
        '    <span>تفعيل إشعار ذكر متجدد تلقائياً بالخلفية</span>',
        '    <input type="checkbox" id="pdEnableChk" ' + (pdConfig.enabled ? "checked" : "") + ' style="width:18px;height:18px;accent-color:#10b981;" />',
        '  </label>',
        '  <label style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#fde68a;cursor:pointer;padding:7px 9px;border-radius:10px;background:rgba(224,190,116,0.1);border:1px solid rgba(224,190,116,0.28);">',
        '    <span>⚡ وضع الدقة القصوى (جدولة 16 إشعاراً مسبقاً بنظام الساعة)</span>',
        '    <input type="checkbox" id="pdExactChk" ' + (pdConfig.exactClockMode !== false ? "checked" : "") + ' style="width:17px;height:17px;accent-color:#e0be74;" />',
        '  </label>',
        '  <label style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#6ee7b7;cursor:pointer;padding:7px 9px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.34);">',
        '    <span>🛡️ حارس الخلفية الدائم (يمنع الهاتف من إيقاف الإشعارات بعد إغلاق التطبيق)</span>',
        '    <input type="checkbox" id="pdGuardianChk" ' + (pdConfig.guardianEnabled !== false ? "checked" : "") + ' style="width:17px;height:17px;accent-color:#10b981;" />',
        '  </label>',
        '  <div style="display:flex;flex-direction:column;gap:5px;">',
        '    <span style="font-size:11.5px;color:#e0be74;font-weight:700;">🔔 صوت إشعار الذكر:</span>',
        '    <div style="display:flex;gap:5px;flex-wrap:wrap;">',
        '      <select id="pdSoundSelect" class="input-select" style="flex:1;min-width:160px;padding:7px;font-size:12px;">' + buildToneOptionsHtml("notif", pdConfig.soundId || getAllNotifTones()[0].id) + '</select>',
        '      <button type="button" id="pdPickDeviceToneBtn" class="tp-action-chip" style="padding:7px 10px;font-size:11px;">📁 من جهازي</button>',
        '      <button type="button" id="pdPrevSoundBtn" class="tp-mini-btn" style="padding:7px 10px;">▶</button>',
        '    </div>',
        '  </div>',
        '  <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;">' +
            [15, 30, 60, 120, 180].map((m) => {
              const lbl = m < 60 ? (m + " د") : (m === 60 ? "ساعة" : (m === 120 ? "ساعتين" : "3 ساعات"));
              const act = pdConfig.intervalMinutes === m;
              return '<button type="button" data-pd-preset="' + m + '" style="border:1px solid ' + (act ? "#10b981" : "rgba(255,255,255,0.12)") + ';background:' + (act ? "rgba(16,185,129,0.28)" : "rgba(255,255,255,0.04)") + ';color:' + (act ? "#6ee7b7" : "#f7f3e8") + ';border-radius:9px;padding:6px 2px;font-family:inherit;font-size:11px;font-weight:' + (act ? "800" : "500") + ';cursor:pointer;">' + lbl + '</button>';
            }).join("") +
        '  </div>',
        '  <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;align-items:center;">',
        '    <input type="number" id="pdCustomNum" min="1" max="720" placeholder="مدة مخصصة..." class="input-search" style="padding:7px 9px;font-size:12px;" />',
        '    <select id="pdCustomUnit" class="input-select" style="padding:7px 6px;font-size:12px;"><option value="min">دقيقة</option><option value="hr">ساعة</option></select>',
        '    <button type="button" id="pdApplyCustomIntBtn" class="tp-mini-btn" style="padding:7px 11px;">تعيين</button>',
        '  </div>',
        '  <div style="display:flex;gap:6px;">',
        '    <input type="text" id="pdAddTextInput" class="input-search" maxlength="120" placeholder="أضف ذكراً خاصاً بك يظهر في الإشعارات..." style="flex:1;padding:7px 10px;font-size:12px;" />',
        '    <button type="button" id="pdAddTextBtn" class="tp-action-chip gold" style="padding:7px 12px;font-size:12px;">+ إضافة</button>',
        '  </div>',
        '  <label style="display:flex;align-items:center;gap:7px;font-size:11.5px;color:rgba(247,243,232,0.78);cursor:pointer;">',
        '    <input type="checkbox" id="pdUseBuiltinsChk" ' + (pdConfig.useBuiltins ? "checked" : "") + ' style="width:15px;height:15px;accent-color:#e0be74;" />',
        '    <span>دمج الـ 20 ذكراً المأثورة الجاهزة مع أذكاري الخاصة</span>',
        '  </label>',
        '  <div style="display:flex;flex-direction:column;gap:5px;max-height:110px;overflow-y:auto;">' +
            (pdConfig.customItems.length
              ? pdConfig.customItems.map((txt, idx) =>
                  '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;border-radius:10px;background:rgba(0,0,0,0.25);border:1px solid rgba(224,190,116,0.2);">' +
                    '<span style="font-size:11.5px;color:#f7f3e8;flex:1;">' + esc(txt) + '</span>' +
                    '<button type="button" data-pd-del="' + idx + '" style="border:none;background:rgba(239,68,68,0.2);color:#fca5a5;border-radius:7px;padding:2px 7px;cursor:pointer;font-size:10.5px;">حذف</button>' +
                  '</div>'
                ).join("")
              : '<div style="font-size:11px;color:rgba(247,243,232,0.52);text-align:center;">يتم التبديل تلقائياً بين 20 ذكراً مأثوراً متنوعاً</div>') +
        '  </div>',
        '  <button type="button" id="pdTestNowBtn" class="tp-mini-btn" style="width:100%;padding:8px;text-align:center;">🔔 تجربة إشعار ذكر بالصوت المختار الآن</button>',
        '</div>'
      ].join("");

      document.getElementById("pdEnableChk").onchange = async (e) => {
        pdConfig.enabled = e.target.checked;
        savePeriodicDhikr();
        const pl = getNativePlugin();
        if (pdConfig.enabled && pl) await pl.requestPermissions().catch(() => {});
        await syncNativePeriodicDhikr(true);
        renderModalContent();
      };
      document.getElementById("pdExactChk").onchange = async (e) => {
        pdConfig.exactClockMode = e.target.checked;
        savePeriodicDhikr();
        await syncNativePeriodicDhikr(true);
      };
      document.getElementById("pdGuardianChk").onchange = async (e) => {
        pdConfig.guardianEnabled = e.target.checked;
        savePeriodicDhikr();
        await syncNativePeriodicDhikr(true);
        toast(pdConfig.guardianEnabled ? "🛡️ تم تشغيل حارس الخلفية الدائم لضمان وصول كل إشعار ✓" : "تم إيقاف حارس الخلفية الدائم");
      };
      document.getElementById("pdSoundSelect").onchange = async (e) => {
        pdConfig.soundId = e.target.value;
        savePeriodicDhikr();
        previewToneById(pdConfig.soundId);
        await syncNativePeriodicDhikr(true);
      };
      document.getElementById("pdPickDeviceToneBtn").onclick = () => {
        pickPersonalToneFromDevice(async (entry) => {
          pdConfig.soundId = entry.id;
          savePeriodicDhikr();
          await syncNativePeriodicDhikr(true);
          renderModalContent();
        });
      };
      document.getElementById("pdPrevSoundBtn").onclick = () => previewToneById(pdConfig.soundId);
      document.getElementById("pdUseBuiltinsChk").onchange = (e) => {
        pdConfig.useBuiltins = e.target.checked;
        savePeriodicDhikr();
        syncNativePeriodicDhikr(false);
      };
      body.querySelectorAll("[data-pd-preset]").forEach((btn) => {
        btn.onclick = () => {
          pdConfig.intervalMinutes = Number(btn.dataset.pdPreset);
          pdConfig.enabled = true;
          savePeriodicDhikr();
          syncNativePeriodicDhikr(true);
          renderModalContent();
        };
      });
      document.getElementById("pdApplyCustomIntBtn").onclick = () => {
        const num = Number(document.getElementById("pdCustomNum")?.value || 0);
        const unit = document.getElementById("pdCustomUnit")?.value || "min";
        if (!num || num < 1) return toast("اكتب رقماً صحيحاً للمدة.");
        pdConfig.intervalMinutes = Math.min(1440, unit === "hr" ? num * 60 : num);
        pdConfig.enabled = true;
        savePeriodicDhikr();
        syncNativePeriodicDhikr(true);
        renderModalContent();
      };
      document.getElementById("pdAddTextBtn").onclick = () => {
        const inp = document.getElementById("pdAddTextInput");
        const val = (inp?.value || "").trim();
        if (!val) return;
        pdConfig.customItems.unshift(val);
        pdConfig.enabled = true;
        savePeriodicDhikr();
        syncNativePeriodicDhikr(true);
        renderModalContent();
      };
      body.querySelectorAll("[data-pd-del]").forEach((btn) => {
        btn.onclick = () => {
          pdConfig.customItems.splice(Number(btn.dataset.pdDel), 1);
          savePeriodicDhikr();
          syncNativePeriodicDhikr(false);
          renderModalContent();
        };
      });
      document.getElementById("pdTestNowBtn").onclick = async () => {
        const pool = getActiveDhikrPool();
        const sample = pool[Math.floor(Math.random() * pool.length)] || DEFAULT_PERIODIC_DHIKR_LIST[0];
        const tone = findToneById(pdConfig.soundId);
        const pl = getNativePlugin();
        if (pl && typeof pl.testDhikrNow === "function") {
          await pl.requestPermissions().catch(() => {});
          await cacheToneNativelyIfNeeded(pdConfig.soundId);
          await pl.testDhikrNow({
            text: sample,
            soundKey: pdConfig.soundId || "notif_soft_chime",
            soundUrl: (tone && tone.url && tone.url.startsWith("http")) ? tone.url : ""
          }).catch(() => {});
          toast("تم إرسال إشعار ذكر تجريبي بالصوت المختار ✓");
        } else {
          previewToneById(pdConfig.soundId);
          toast("📿 " + sample);
          fireSwNotifSafe("📿 ذكر من منصة تلاوات", sample, "tilawat-dhikr");
        }
      };
      return;
    }

    // ================== TAB 3: DAILY REMINDERS ==================
    if (activeModalTab === "reminders") {
      body.innerHTML = [
        '<form id="remAddForm" style="display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:15px;background:rgba(224,190,116,0.08);border:1px dashed rgba(224,190,116,0.4);margin-bottom:10px;">',
        '  <strong style="font-size:12.5px;color:#e0be74;">➕ أضف تذكيراً يومياً بموعد ونغمة مخصصة</strong>',
        '  <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:7px;">',
        '    <input type="text" id="remNewTitle" class="input-search" required maxlength="50" placeholder="مثال: ورد المراجعة / قيام الليل..." style="padding:8px 10px;font-size:12.5px;" />',
        '    <input type="time" id="remNewTime" class="input-search" required value="21:00" style="padding:8px 8px;font-size:12.5px;direction:ltr;" />',
        '  </div>',
        '  <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">',
        '    <select id="remNewMode" class="input-select" style="padding:7px;font-size:11.5px;"><option value="reminder">🔔 إشعار بصوت</option><option value="alarm">⏰ منبّه يرن كامل</option></select>',
        '    <select id="remNewSound" class="input-select" style="flex:1;min-width:140px;padding:7px;font-size:11.5px;">' + buildToneOptionsHtml("notif", getAllNotifTones()[0].id) + '</select>',
        '    <button type="button" id="remPickDevBtn" class="tp-action-chip" style="padding:7px 9px;font-size:11px;">📁 من جهازي</button>',
        '    <button type="button" id="remPrevSndBtn" class="tp-mini-btn" style="padding:7px 9px;">▶</button>',
        '  </div>',
        '  <input type="text" id="remNewBody" class="input-search" maxlength="90" placeholder="رسالة التذكير (اختياري)..." style="padding:7px 10px;font-size:12px;" />',
        '  <button type="submit" class="tp-action-chip gold" style="justify-content:center;padding:9px;">+ حفظ وتفعيل التذكير</button>',
        '</form>',
        '<div style="display:flex;flex-direction:column;gap:8px;">' +
          reminders.map((r) => {
            const isAl = r.mode === "alarm";
            const tObj = findToneById(r.soundId || (isAl ? "tone_fajr_chime" : "notif_soft_chime"));
            return '<div style="display:flex;align-items:center;justify-content:space-between;gap:9px;padding:11px 12px;border-radius:14px;background:rgba(255,255,255,0.045);border:1px solid ' + (r.enabled ? "rgba(16,185,129,0.38)" : "rgba(255,255,255,0.08)") + ';">' +
              '<div style="flex:1;min-width:0;">' +
                '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                  '<strong style="font-size:13px;color:' + (r.enabled ? "#f7f3e8" : "rgba(247,243,232,0.5)") + ';">' + esc(r.title) + '</strong>' +
                  '<span style="font-size:10.5px;color:#e0be74;background:rgba(224,190,116,0.14);padding:2px 8px;border-radius:999px;">' + (isAl ? "⏰ منبّه • " : "🔔 ") + (r.weeklyDay === 5 ? "كل جمعة • " : "يومياً • ") + formatTime12(r.time) + '</span>' +
                '</div>' +
                '<div style="font-size:11px;color:rgba(247,243,232,0.62);margin-top:3px;">🎵 ' + esc(tObj ? tObj.name : "الافتراضي") + '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
                '<input type="time" value="' + r.time + '" data-rem-time="' + r.id + '" style="background:rgba(0,0,0,0.32);color:#e0be74;border:1px solid rgba(224,190,116,0.3);border-radius:8px;padding:3px 5px;font-size:11px;direction:ltr;" />' +
                '<input type="checkbox" ' + (r.enabled ? "checked" : "") + ' data-rem-toggle="' + r.id + '" style="width:18px;height:18px;accent-color:#10b981;cursor:pointer;" />' +
                (r.builtin ? "" : '<button type="button" data-rem-del="' + r.id + '" style="border:none;background:rgba(239,68,68,0.18);color:#fca5a5;border-radius:8px;padding:4px 7px;cursor:pointer;font-size:11px;">حذف</button>') +
              '</div>' +
            '</div>';
          }).join("") +
        '</div>'
      ].join("");

      const modeSel = document.getElementById("remNewMode");
      const sndSel = document.getElementById("remNewSound");
      modeSel.onchange = () => {
        const isAl = modeSel.value === "alarm";
        sndSel.innerHTML = buildToneOptionsHtml(isAl ? "alarm" : "notif", isAl ? getAllAlarmTones()[0].id : getAllNotifTones()[0].id);
      };
      document.getElementById("remPickDevBtn").onclick = () => {
        pickPersonalToneFromDevice((entry) => {
          const isAl = modeSel.value === "alarm";
          sndSel.innerHTML = buildToneOptionsHtml(isAl ? "alarm" : "notif", entry.id);
        });
      };
      document.getElementById("remPrevSndBtn").onclick = () => previewToneById(sndSel.value);
      document.getElementById("remAddForm").onsubmit = async (e) => {
        e.preventDefault();
        const title = document.getElementById("remNewTitle").value.trim();
        const time = document.getElementById("remNewTime").value || "21:00";
        const mode = modeSel.value || "reminder";
        const soundId = sndSel.value || (mode === "alarm" ? "tone_fajr_chime" : "notif_soft_chime");
        const bodyTxt = document.getElementById("remNewBody").value.trim() || "تذكير يومي من منصة تلاوات";
        if (!title) return;
        reminders.unshift({ id: "rem_user_" + Date.now(), title, body: bodyTxt, time, mode, soundId, enabled: true, builtin: false, weeklyDay: null });
        saveReminders();
        const pl = getNativePlugin();
        if (pl) await pl.requestPermissions().catch(() => {});
        await syncNativeReminders(true);
        renderModalContent();
      };
      body.querySelectorAll("[data-rem-toggle]").forEach((chk) => {
        chk.onchange = () => {
          const item = reminders.find((x) => x.id === chk.dataset.remToggle);
          if (!item) return;
          item.enabled = chk.checked;
          saveReminders();
          syncNativeReminders(false);
          renderModalContent();
        };
      });
      body.querySelectorAll("[data-rem-time]").forEach((inp) => {
        inp.onchange = () => {
          const item = reminders.find((x) => x.id === inp.dataset.remTime);
          if (!item || !inp.value) return;
          item.time = inp.value;
          saveReminders();
          syncNativeReminders(false);
          renderModalContent();
          toast("تم تعديل موعد «" + item.title + "» إلى " + formatTime12(item.time) + " ✓");
        };
      });
      body.querySelectorAll("[data-rem-del]").forEach((btn) => {
        btn.onclick = () => {
          reminders = reminders.filter((x) => x.id !== btn.dataset.remDel);
          saveReminders();
          syncNativeReminders(false);
          renderModalContent();
          toast("تم حذف التذكير ✓");
        };
      });
      return;
    }

    // ================== TAB 4: ADMIN TONES MANAGER ==================
    if (activeModalTab === "admin_tones") {
      renderAdminTonesTab(body);
      return;
    }

    // ================== TAB 5: SHIELD ==================
    renderShieldTab(body);
  }

  function openRemindersModal(initialTab) {
    if (initialTab && ["alarms", "dhikr", "reminders", "shield", "admin_tones"].includes(initialTab)) {
      activeModalTab = initialTab;
    }
    const modal = ensureModalShell();
    renderModalContent();
    modal.classList.remove("hidden");
  }

  // نافذة سريعة لتعيين منبّه/تذكير لأي مهمة داخل «جدولي» (مع زر اختيار نغمة من جهاز المستخدم!)
  function openTaskAlarmModal(taskObj, onSaveCb) {
    if (!taskObj) return;
    let bg = document.getElementById("tilTaskAlarmModalBg");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "tilTaskAlarmModalBg";
      bg.className = "tp-modal-backdrop hidden";
      bg.innerHTML = '<div class="tp-modal-sheet" id="tilTaskAlarmSheet" style="max-width:460px;"></div>';
      document.body.appendChild(bg);
      bg.addEventListener("click", (e) => { if (e.target === bg) { stopPreviewSound(); bg.classList.add("hidden"); } });
    }
    const curMode = taskObj.alarmMode || "alarm";
    const curSound = taskObj.alarmSoundId || (curMode === "alarm" ? getAllAlarmTones()[0].id : getAllNotifTones()[0].id);
    const sheet = document.getElementById("tilTaskAlarmSheet");
    sheet.innerHTML = [
      '<div class="tp-modal-head">',
      '  <h3 style="font-size:15px;">⏰ منبّه المهمة</h3>',
      '  <button type="button" class="tp-mini-btn" id="taCloseBtn">✕</button>',
      '</div>',
      '<div style="font-size:13px;font-weight:800;color:#f4d88c;margin-bottom:8px;">' + esc(taskObj.title) + '</div>',
      '<form id="taForm" style="display:flex;flex-direction:column;gap:9px;">',
      '  <label style="font-size:12px;color:#e0be74;">وقت التذكير / الرنين:</label>',
      '  <input type="time" id="taTimeInp" class="input-search" value="' + esc(taskObj.alarmTime || "07:00") + '" required style="padding:9px;font-size:14px;direction:ltr;font-weight:800;color:#e0be74;" />',
      '  <label style="font-size:12px;color:#e0be74;">طريقة التنبيه:</label>',
      '  <select id="taModeSel" class="input-select" style="padding:8px;font-size:12.5px;">',
      '    <option value="alarm" ' + (curMode === "alarm" ? "selected" : "") + '>⏰ منبّه يرن بالنغمة (مثل المنبّه الأساسي)</option>',
      '    <option value="reminder" ' + (curMode === "reminder" ? "selected" : "") + '>🔔 إشعار بصوت خفيف</option>',
      '  </select>',
      '  <label style="font-size:12px;color:#e0be74;">اختر النغمة (أو اختر ملفاً صوتياً من جهازك):</label>',
      '  <div style="display:flex;gap:5px;flex-wrap:wrap;">',
      '    <select id="taSoundSel" class="input-select" style="flex:1;min-width:150px;padding:8px;font-size:12px;">' + buildToneOptionsHtml(curMode === "alarm" ? "alarm" : "notif", curSound) + '</select>',
      '    <button type="button" id="taPickDevBtn" class="tp-action-chip" style="padding:8px 10px;font-size:11.5px;">📁 من جهازي</button>',
      '    <button type="button" id="taPrevBtn" class="tp-mini-btn" style="padding:8px 10px;">▶</button>',
      '  </div>',
      '  <div style="display:flex;gap:7px;margin-top:4px;">',
      '    <button type="submit" class="tp-action-chip gold" style="flex:1;justify-content:center;padding:10px;">✓ حفظ وتفعيل المنبّه</button>',
      (taskObj.alarmTime ? '<button type="button" id="taClearBtn" style="border:1px solid rgba(239,68,68,0.45);background:rgba(239,68,68,0.16);color:#fca5a5;border-radius:12px;padding:10px 13px;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;">إلغاء المنبّه</button>' : ''),
      '  </div>',
      '</form>'
    ].join("");

    document.getElementById("taCloseBtn").onclick = () => { stopPreviewSound(); bg.classList.add("hidden"); };
    const mSel = document.getElementById("taModeSel");
    const sSel = document.getElementById("taSoundSel");
    mSel.onchange = () => {
      const isAl = mSel.value === "alarm";
      sSel.innerHTML = buildToneOptionsHtml(isAl ? "alarm" : "notif", isAl ? getAllAlarmTones()[0].id : getAllNotifTones()[0].id);
    };
    document.getElementById("taPickDevBtn").onclick = () => {
      pickPersonalToneFromDevice((entry) => {
        const isAl = mSel.value === "alarm";
        sSel.innerHTML = buildToneOptionsHtml(isAl ? "alarm" : "notif", entry.id);
      });
    };
    document.getElementById("taPrevBtn").onclick = () => previewToneById(sSel.value);
    document.getElementById("taClearBtn")?.addEventListener("click", () => {
      stopPreviewSound();
      bg.classList.add("hidden");
      if (typeof onSaveCb === "function") onSaveCb({ alarmTime: "", alarmMode: "", alarmSoundId: "" });
    });
    document.getElementById("taForm").onsubmit = async (e) => {
      e.preventDefault();
      stopPreviewSound();
      const pl = getNativePlugin();
      if (pl) await pl.requestPermissions().catch(() => {});
      const out = {
        alarmTime: document.getElementById("taTimeInp").value || "07:00",
        alarmMode: mSel.value || "alarm",
        alarmSoundId: sSel.value || "tone_fajr_chime"
      };
      bg.classList.add("hidden");
      if (typeof onSaveCb === "function") onSaveCb(out);
    };
    bg.classList.remove("hidden");
  }

  function checkWebAlarmsLoop() {
    if (getNativePlugin()) return;
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    const dayTag = now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    const todayDow = now.getDay();

    const triggerItem = (key, title, body, mode, soundId) => {
      if (webFiredSet.has(key)) return;
      webFiredSet.add(key);
      const tone = findToneById(soundId);
      if (mode === "alarm") {
        openAlarmRingingStage({ title, body, soundKey: soundId, soundUrl: tone?.url || "" }, true);
      } else {
        previewToneById(soundId);
        toast("🔔 " + title + ": " + body);
        fireSwNotifSafe(title, body, key);
      }
    };

    userAlarms.forEach((a) => {
      if (!a.enabled || a.time !== hhmm) return;
      if (Array.isArray(a.days) && a.days.length && !a.days.includes(todayDow)) return;
      triggerItem(dayTag + "_al_" + a.id, a.label, "موعد منبّهك الساعة " + formatTime12(a.time), "alarm", a.soundId);
    });

    reminders.forEach((r) => {
      if (!r.enabled || r.time !== hhmm) return;
      if (r.weeklyDay !== null && r.weeklyDay !== undefined && todayDow !== r.weeklyDay) return;
      triggerItem(dayTag + "_rem_" + r.id, r.title, r.body || "تذكير يومي", r.mode || "reminder", r.soundId);
    });

    scheduleTaskAlarms.forEach((t) => {
      if (!t || !t.alarmTime || t.alarmTime !== hhmm) return;
      if (t.freq === "days" && Array.isArray(t.days) && t.days.length && !t.days.includes(todayDow)) return;
      triggerItem(dayTag + "_tsk_" + t.id, "⏰ " + t.title, "موعد مهمتك في جدول الطاعة", t.alarmMode || "alarm", t.alarmSoundId);
    });
  }

  function bindCloudSoundsRealtime() {
    const api = window.__TILAWAT_ALARM_SOUNDS_BRIDGE__;
    if (api && typeof api.subscribeAlarmSounds === "function" && !window.__TILAWAT_ALARM_SOUNDS_UNSUB__) {
      window.__TILAWAT_ALARM_SOUNDS_UNSUB__ = api.subscribeAlarmSounds((data) => {
        if (Array.isArray(data)) {
          cloudState = { items: data, disabledBuiltinIds: cloudState.disabledBuiltinIds || [] };
        } else if (data && typeof data === "object") {
          cloudState = {
            items: Array.isArray(data.items) ? data.items : [],
            disabledBuiltinIds: Array.isArray(data.disabledBuiltinIds) ? data.disabledBuiltinIds : []
          };
        }
        try { localStorage.setItem(CLOUD_SOUNDS_CACHE_KEY, JSON.stringify(cloudState)); } catch {}
        const modal = document.getElementById("tilawatRemindersModal");
        if (modal && !modal.classList.contains("hidden")) renderModalContent();
      });
    }
  }

  function initRemindersAndAlarms() {
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-alarms="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-alarms="1">' +
          '<span class="qh-ico">⏰</span>' +
          '<strong>المنبّه والأذكار</strong><small>منبّهات ونغمات</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-alarms="1"]').onclick = () => openRemindersModal("alarms");
    }

    window.addEventListener("tilawat-native-alarm", (ev) => {
      openAlarmRingingStage(ev?.detail || {}, false);
    });
    if (window.__TILAWAT_PENDING_ALARM__) {
      const d = window.__TILAWAT_PENDING_ALARM__;
      window.__TILAWAT_PENDING_ALARM__ = null;
      openAlarmRingingStage(d, false);
    }

    setTimeout(bindCloudSoundsRealtime, 600);
    window.addEventListener("tilawat-admin-changed", () => {
      const modal = document.getElementById("tilawatRemindersModal");
      if (modal && !modal.classList.contains("hidden")) renderModalContent();
    });

    setTimeout(() => {
      syncNativeReminders(false);
      syncNativePeriodicDhikr(false);
      syncNativeUserAlarms(false);
    }, 3000);

    setInterval(checkWebAlarmsLoop, 15000);
    let lastRemResumeMs = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && Date.now() - lastRemResumeMs > 900000) {
        lastRemResumeMs = Date.now();
        syncNativeReminders(false);
        syncNativePeriodicDhikr(false);
        syncNativeUserAlarms(false);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRemindersAndAlarms);
  } else {
    initRemindersAndAlarms();
  }

  window.openTilawatRemindersModal = openRemindersModal;
  window.openTilawatAlarmClock = () => openRemindersModal("alarms");
  window.openTilawatTaskAlarmModal = openTaskAlarmModal;
  window.syncTilawatReminders = syncNativeReminders;
  window.syncTilawatPeriodicDhikr = syncNativePeriodicDhikr;
  window.syncTilawatUserAlarms = syncNativeUserAlarms;
  window.syncTilawatTaskAlarms = syncScheduleTaskAlarms;
  window.getTilawatAlarmTones = getAllAlarmTones;
  window.getTilawatNotifTones = getAllNotifTones;
})();
