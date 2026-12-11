const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// 1. إصلاح .github/workflows/build-offline-apk.yml لإنشاء Release جديد برقمه الفعلي و make_latest: true ورفع versionCode/versionName تلقائياً
patchFile(".github/workflows/build-offline-apk.yml", (yml) => {
  if (!yml.includes("versionCode")) {
    yml = yml.replace("          # إضافة مكتبة androidx.media لدعم MediaSession وإشعار التحكم بشاشة القفل\n          node -e '\n            const fs = require(\"fs\");\n            const gp = \"android/app/build.gradle\";\n            let g = fs.readFileSync(gp, \"utf8\");\n            if (!g.includes(\"androidx.media:media\")) {\n              g = g.replace(\"dependencies {\", \"dependencies {\\n    implementation \\\"androidx.media:media:1.7.0\\\"\");\n              fs.writeFileSync(gp, g);\n            }\n          '", "          # إضافة مكتبة androidx.media + ضبط versionCode و versionName تلقائياً من ota/version.json\n          node -e '\n            const fs = require(\"fs\");\n            const gp = \"android/app/build.gradle\";\n            let g = fs.readFileSync(gp, \"utf8\");\n            if (!g.includes(\"androidx.media:media\")) {\n              g = g.replace(\"dependencies {\", \"dependencies {\\n    implementation \\\"androidx.media:media:1.7.0\\\"\");\n            }\n            try {\n              const vj = JSON.parse(fs.readFileSync(\"ota/version.json\", \"utf8\"));\n              const vStr = String(vj.version || \"v121\").trim();\n              const vNum = parseInt(vStr.replace(/[^0-9]/g, \"\"), 10) || 121;\n              g = g.replace(/versionCode\\s+\\d+/, \"versionCode \" + vNum);\n              g = g.replace(/versionName\\s+\"[^\"]+\"/, \"versionName \\\"\" + vStr + \"\\\"\");\n            } catch {}\n            fs.writeFileSync(gp, g);\n          '");
  }
  if (!yml.includes("make_latest: true")) {
    yml = yml.replace("      - name: Publish Offline APK to GitHub Releases\n        uses: softprops/action-gh-release@v2\n        with:\n          tag_name: v2.1-adhan-offline\n          name: تطبيق منصة تلاوات (المصحف الكامل + الأذان في الخلفية أوفلاين)\n          body: نسخة شاملة تحتوي على المصحف الشريف كاملاً (604 صفحة) + 6 مؤذنين مدمجين أوفلاين + الأذان والتذكيرات والأذكار الدورية في الخلفية + صلاحية المايك للتسميع الصوتي + استمرار التلاوات بين الصفحات وإشعار شاشة القفل.\n          files: tilawat-offline.apk", "      - name: Read Current App Version from ota/version.json\n        id: appver\n        run: |\n          VER=$(node -e 'try{const v=JSON.parse(require(\"fs\").readFileSync(\"ota/version.json\",\"utf8\"));console.log(v.version||\"v121\");}catch{console.log(\"v121\");}')\n          NOTES=$(node -e 'try{const v=JSON.parse(require(\"fs\").readFileSync(\"ota/version.json\",\"utf8\"));console.log((v.notes||\"\").replace(/[\\r\\n]+/g,\" \"));}catch{console.log(\"أحدث إصدار من تطبيق منصة تلاوات\");}')\n          TAG=\"${VER}-apk-$(date +%Y%m%d-%H%M)\"\n          echo \"ver=$VER\" >> \"$GITHUB_OUTPUT\"\n          echo \"tag=$TAG\" >> \"$GITHUB_OUTPUT\"\n          echo \"notes=$NOTES\" >> \"$GITHUB_OUTPUT\"\n          echo \"📦 Release tag: $TAG (App $VER)\"\n\n      - name: Publish Offline APK to GitHub Releases (Always Latest)\n        uses: softprops/action-gh-release@v2\n        with:\n          tag_name: ${{ steps.appver.outputs.tag }}\n          name: تطبيق منصة تلاوات (${{ steps.appver.outputs.ver }}) — النسخة الكاملة أوفلاين\n          body: |\n            الإصدار: ${{ steps.appver.outputs.ver }}\n            ${{ steps.appver.outputs.notes }}\n\n            نسخة شاملة تحتوي على المصحف الشريف كاملاً (604 صفحة) + 6 مؤذنين مدمجين أوفلاين + الأذان في الخلفية + سلسلة معرفة الرسول ﷺ + موسوعة الأنبياء والفتاوى + البودكاستات + التسميع الصوتي.\n          make_latest: true\n          files: tilawat-offline.apk");
  }
  return yml;
});

// 2. تحديث download.html لكسر كاش المتصفح وإظهار رقم أحدث إصدار APK تلقائياً على زر التحميل
patchFile("download.html", (html) => {
  if (!html.includes("bustUrl")) {
    html = html.replace("    const apkBtn = document.getElementById(\"apkDownloadBtn\");\n    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);\n    if (APP_LINKS.apkUrl && !isIOS) {\n      apkBtn.href = APP_LINKS.apkUrl;\n      apkBtn.classList.remove(\"hidden\");\n    }", "    const apkBtn = document.getElementById(\"apkDownloadBtn\");\n    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);\n    if (APP_LINKS.apkUrl && !isIOS) {\n      const bustUrl = APP_LINKS.apkUrl + \"?t=\" + Date.now();\n      apkBtn.href = bustUrl;\n      apkBtn.classList.remove(\"hidden\");\n      // جلب رقم أحدث إصدار وتحديث رابط التحميل لمنع أي كاش قديم في المتصفح\n      fetch(\"./ota/version.json?t=\" + Date.now(), { cache: \"no-store\" })\n        .then((r) => r.ok ? r.json() : null)\n        .then((vj) => {\n          if (vj && vj.version) {\n            const sp = apkBtn.querySelector(\"span\");\n            if (sp) sp.textContent = \"تحميل تطبيق أندرويد APK (\" + vj.version + \" — أحدث نسخة)\";\n            apkBtn.href = APP_LINKS.apkUrl + \"?v=\" + encodeURIComponent(vj.version) + \"&t=\" + Date.now();\n            APP_LINKS.apkUrl = apkBtn.href;\n          }\n        })\n        .catch(() => {});\n    }");
  }
  return html;
});

// 3. ترقية ota/ota-updater.js لجلب التحديثات من سيرفر Vercel أولاً (يعمل حتى لو كان ريبو GitHub خاصاً) ومقارنة الإصدارات رقمياً
patchFile("ota/ota-updater.js", (code) => {
  if (!code.includes("parseVerNum")) {
    code = code.replace("  async function fetchSmartText(relPath) {\n    const clean = String(relPath || \"\").replace(/^\\.?\\//, \"\");\n    const ts = Date.now();\n    try {\n      const r1 = await fetch(GITHUB_RAW_BASE + \"/\" + clean + \"?t=\" + ts, { cache: \"no-store\" });\n      if (r1.ok) return await r1.text();\n    } catch {}\n    try {\n      const r2 = await fetch(LIVE_ORIGIN + \"/\" + clean + \"?t=\" + ts, { cache: \"no-store\" });\n      if (r2.ok) return await r2.text();\n    } catch {}\n    return null;\n  }", "  function parseVerNum(v) {\n    const m = String(v || \"\").match(/(\\d+)/);\n    return m ? parseInt(m[1], 10) : 0;\n  }\n\n  async function fetchSmartText(relPath) {\n    const clean = String(relPath || \"\").replace(/^\\.?\\//, \"\");\n    const ts = Date.now();\n    // جلب التحديث من سيرفر Vercel أولاً (يعمل حتى لو كان ريبو GitHub خاصاً Private وبدون تأخير كاش Raw)\n    try {\n      const r1 = await fetch(LIVE_ORIGIN + \"/\" + clean + \"?t=\" + ts, { cache: \"no-store\" });\n      if (r1.ok) return await r1.text();\n    } catch {}\n    try {\n      const r2 = await fetch(GITHUB_RAW_BASE + \"/\" + clean + \"?t=\" + ts, { cache: \"no-store\" });\n      if (r2.ok) return await r2.text();\n    } catch {}\n    return null;\n  }");
    code = code.replace("      if (localVer === remoteVer) return;", "      if (parseVerNum(bakedVer) > parseVerNum(localVer)) {\n        localVer = bakedVer;\n      }\n      if (localVer === remoteVer || (parseVerNum(localVer) > 0 && parseVerNum(localVer) >= parseVerNum(remoteVer))) return;");
  }
  return code;
});

// 4. رفع الإصدار إلى v121 في sw.js و ota/version.json
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v121"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v121";
  vj.notes = "إصلاح جذري لنشر وتحميل أحدث نسخة APK تلقائياً v121: إنشاء Release جديد بوسم الإصدار الفعلي مع make_latest: true ورفع versionCode/versionName تلقائياً + كسر كاش رابط التحميل في download.html وعرض رقم الإصدار + جلب تحديثات OTA من Vercel أولاً";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ التحديث v121 (إصلاح إصدار الـ APK ورابط download.html والـ OTA) بنجاح 100%!");