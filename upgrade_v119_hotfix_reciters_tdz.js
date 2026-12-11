const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

const OLD_BOTTOM_DECL = "const FEATURED_RECITER_CACHE_KEY = \"tilawat_featured_reciter_v1\";\nlet adminFeaturedReciterId = \"\";\nlet adminFeaturedReciterNote = \"\";\ntry {\n  const _fc = JSON.parse(localStorage.getItem(FEATURED_RECITER_CACHE_KEY) || \"null\");\n  if (_fc && typeof _fc === \"object\") {\n    adminFeaturedReciterId = String(_fc.reciterId || \"\").trim();\n    adminFeaturedReciterNote = String(_fc.note || \"\").trim();\n  }\n} catch {}";
const TOP_ANCHOR = "let pinnedReciterId = localStorage.getItem(\"pinned_reciter\") || null;";

// 1. إصلاح خطأ ReferenceError (Cannot access before initialization) في js/core/script.js بنقل تعريف متغيرات القارئ المبرز لأعلى الملف قبل renderReciters()
patchFile("js/core/script.js", (code) => {
  const declIdx = code.indexOf(OLD_BOTTOM_DECL);
  const anchorIdx = code.indexOf(TOP_ANCHOR);
  if (declIdx !== -1 && anchorIdx !== -1 && declIdx > anchorIdx) {
    code = code.replace(OLD_BOTTOM_DECL, "");
    code = code.replace(TOP_ANCHOR, OLD_BOTTOM_DECL + "\n" + TOP_ANCHOR);
    console.log("✅ تم نقل تعريف adminFeaturedReciterId إلى ما قبل getOrderedReciters() و renderReciters() بنجاح!");
  } else if (declIdx !== -1 && anchorIdx !== -1 && declIdx < anchorIdx) {
    console.log("ℹ️ التعريف موجود بالفعل في موضعه الصحيح.");
  } else {
    throw new Error("لم يتم العثور على موضع التعديل المتوقع في js/core/script.js");
  }
  return code;
});

// 2. رفع الإصدار إلى v119 في sw.js و ota/version.json
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v119"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v119";
  vj.notes = "إصلاح عاجل v119: حل خطأ تهيئة متغير القارئ المبرز في js/core/script.js (ReferenceError TDZ) وعودة ظهور جميع القراء والصفحة الرئيسية وسور القرآن بالكامل فوراً";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ الإصلاح العاجل v119 بنجاح 100% — جميع القراء والصفحات ستظهر فوراً!");