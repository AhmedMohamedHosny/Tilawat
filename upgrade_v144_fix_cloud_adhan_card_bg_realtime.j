const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// 1. إضافة المزامنة اللحظية subscribeCloudAdhanConfig في js/core/firebase.js
patchFile("js/core/firebase.js", (code) => {
  if (!code.includes("subscribeCloudAdhanConfig")) {
    code = code.replace("export async function saveCloudAdhanConfig(data) {\n  await setDoc(doc(db, \"settings\", \"adhan_muezzins\"), { ...data, updatedAt: serverTimestamp() }, { merge: true });\n}", "export async function saveCloudAdhanConfig(data) {\n  await setDoc(doc(db, \"settings\", \"adhan_muezzins\"), { ...data, updatedAt: serverTimestamp() }, { merge: true });\n}\n\nexport function subscribeCloudAdhanConfig(callback) {\n  return onSnapshot(\n    doc(db, \"settings\", \"adhan_muezzins\"),\n    (snap) => callback(snap.exists() ? snap.data() : null),\n    () => {}\n  );\n}");
  }
  return code;
});

// 2. إصلاح استيراد fetchCloudAdhanConfig و saveCloudAdhanConfig و subscribeCloudAdhanConfig في js/core/script.js
patchFile("js/core/script.js", (code) => {
  if (!code.includes("saveCloudAdhanConfig\n} from") && !code.includes("subscribeCloudAdhanConfig")) {
    code = code.replace("  subscribeAlarmSounds,\n  saveAlarmSounds\n} from \"./firebase.js\";", "  subscribeAlarmSounds,\n  saveAlarmSounds,\n  fetchCloudAdhanConfig,\n  saveCloudAdhanConfig,\n  subscribeCloudAdhanConfig\n} from \"./firebase.js\";");
  }
  if (!code.includes("subscribe: (cb) => subscribeCloudAdhanConfig(cb)")) {
    code = code.replace("window.__TILAWAT_CLOUD_ADHAN__ = {\n  load: () => fetchCloudAdhanConfig(),\n  save: (data) => saveCloudAdhanConfig(data),", "window.__TILAWAT_CLOUD_ADHAN__ = {\n  load: () => fetchCloudAdhanConfig(),\n  save: (data) => saveCloudAdhanConfig(data),\n  subscribe: (cb) => subscribeCloudAdhanConfig(cb),");
  }
  return code;
});

// 3. تفعيل الاستماع اللحظي لتغيير خلفية بطاقة الصلاة وأصوات الأذان للجميع في js/core/prayer-adhan-pro.js
patchFile("js/core/prayer-adhan-pro.js", (code) => {
  if (!code.includes("applyCloudAdhanSnapshot")) {
    code = code.replace("  async function syncCloudAdhanFromFirestore() {\n    const api = window.__TILAWAT_CLOUD_ADHAN__;\n    if (!api || typeof api.load !== \"function\") return;\n    try {\n      const data = await api.load();\n      if (data && (data.overrides || data.extra || data.stageConfig)) {\n        cloudAdhanConfig = {\n          overrides: data.overrides || {},\n          extra: Array.isArray(data.extra) ? data.extra : [],\n          stageConfig: data.stageConfig || {}\n        };\n        try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}\n        rebuildMuezzinsList();\n        if (typeof syncModalState === \"function\") syncModalState();\n        if (typeof applyHomeCardBgFromCloud === \"function\") applyHomeCardBgFromCloud();\n      }\n    } catch {}\n  }", "  let cloudAdhanUnsub = null;\n  function applyCloudAdhanSnapshot(data) {\n    if (!data || typeof data !== \"object\") return;\n    if (data.overrides || data.extra || data.stageConfig) {\n      cloudAdhanConfig = {\n        overrides: data.overrides || {},\n        extra: Array.isArray(data.extra) ? data.extra : [],\n        stageConfig: data.stageConfig || {}\n      };\n      try { localStorage.setItem(CLOUD_ADHAN_CACHE_KEY, JSON.stringify(cloudAdhanConfig)); } catch {}\n      rebuildMuezzinsList();\n      if (typeof syncModalState === \"function\") syncModalState();\n      if (typeof applyHomeCardBgFromCloud === \"function\") applyHomeCardBgFromCloud();\n    }\n  }\n  async function syncCloudAdhanFromFirestore() {\n    const api = window.__TILAWAT_CLOUD_ADHAN__;\n    if (!api) return;\n    if (typeof api.subscribe === \"function\" && !cloudAdhanUnsub) {\n      try {\n        cloudAdhanUnsub = api.subscribe((data) => applyCloudAdhanSnapshot(data));\n      } catch {}\n    }\n    if (typeof api.load !== \"function\") return;\n    try {\n      const data = await api.load();\n      applyCloudAdhanSnapshot(data);\n    } catch {}\n  }");
  }
  return code;
});

// 4. منع ظهور نافذة إذن الحافظة المزعجة تلقائياً في js/core/downloader.js (تعمل فقط عند الضغط على زر «لصق ذكي» أو عند منح الإذن مسبقاً)
if (fs.existsSync("js/core/downloader.js")) {
  patchFile("js/core/downloader.js", (code) => {
    if (code.includes("checkClipboardForLink") && !code.includes("clipboard-read")) {
      code = code.replace("  async function checkClipboardForLink(autoRunIfEmpty = false) {\n    if (!navigator.clipboard || typeof navigator.clipboard.readText !== \"function\") return;\n    try {\n      const txt = (await navigator.clipboard.readText() || \"\").trim();", "  async function checkClipboardForLink(autoRunIfEmpty = false) {\n    if (!navigator.clipboard || typeof navigator.clipboard.readText !== \"function\") return;\n    try {\n      // لا نقرأ الحافظة تلقائياً إلا إذا كان الإذن ممنوحاً مسبقاً حتى لا تزعج نافذة المتصفح المستخدم!\n      if (navigator.permissions && typeof navigator.permissions.query === \"function\") {\n        const perm = await navigator.permissions.query({ name: \"clipboard-read\" }).catch(() => null);\n        if (!perm || perm.state !== \"granted\") return;\n      } else {\n        return;\n      }\n      const txt = (await navigator.clipboard.readText() || \"\").trim();");
    }
    return code;
  });
}

// 5. رفع الإصدار إلى v144 في sw.js و ota/version.json (ينزل فوراً عبر OTA بدون إعادة بناء APK)
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v144"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v144";
  vj.notes = "إصلاح جذري v144: إصلاح خطأ saveCloudAdhanConfig is not defined عند تغيير خلفية بطاقة الصلاة وأصوات الأذان لتُحفظ في Firestore وتظهر لجميع المستخدمين لحظياً بدون ريفريش + منع نافذة إذن الحافظة المزعجة تلقائياً";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ الإصلاح v144 (حفظ ومزامنة خلفية بطاقة الصلاة وأصوات الأذان للجميع لحظياً) بنجاح 100%!");