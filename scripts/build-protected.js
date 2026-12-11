// scripts/build-protected.js — بناء نسخة إنتاج مضغوطة ومعمّاة تلقائياً على Vercel بدون المساس بملفاتك الأصلية
const fs = require("fs");
const path = require("path");
let Terser = null;
try { Terser = require("terser"); } catch {}

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");

const SKIP_TOP = new Set([
  "node_modules", ".git", ".github", "dist", "scripts", "api",
  "package.json", "package-lock.json", "vercel.json", "README.md", ".gitignore"
]);

function cleanDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function minifyCssSafe(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*\n\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function stripHtmlCommentsSafe(html) {
  return html.replace(/<!--(?!\s*\[if)[\s\S]*?-->/g, "");
}

async function processFile(srcPath, relPath) {
  const destPath = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const ext = path.extname(srcPath).toLowerCase();

  // ضغط وتعمية ملفات JS داخل js/ و ota/ بـ Terser (مع الحفاظ الكامل على ES Modules وعمل التطبيق 100%)
  if (ext === ".js" && Terser && (relPath.startsWith("js" + path.sep) || relPath.startsWith("ota" + path.sep))) {
    const raw = fs.readFileSync(srcPath, "utf8");
    const isModule = /^\s*(?:import|export)\b/m.test(raw);
    const isProtect = relPath.endsWith("protect.js");
    try {
      const out = await Terser.minify(raw, {
        module: isModule,
        ecma: 2020,
        compress: {
          dead_code: true,
          drop_console: false, // مهم لبقاء فخ الكونسول داخل protect.js شغالاً
          passes: 2
        },
        mangle: {
          toplevel: isProtect
        },
        format: {
          comments: false
        }
      });
      if (out && out.code) {
        fs.writeFileSync(destPath, out.code, "utf8");
        return { kind: "js-min", saved: raw.length - out.code.length };
      }
    } catch (err) {
      console.warn("⚠️ تم نسخ الملف بدون ضغط لتفادي أي تعارض:", relPath, err.message);
    }
    fs.copyFileSync(srcPath, destPath);
    return { kind: "copy", saved: 0 };
  }

  if (ext === ".css") {
    const raw = fs.readFileSync(srcPath, "utf8");
    const min = minifyCssSafe(raw);
    fs.writeFileSync(destPath, min, "utf8");
    return { kind: "css-min", saved: raw.length - min.length };
  }

  if (ext === ".html") {
    const raw = fs.readFileSync(srcPath, "utf8");
    const min = stripHtmlCommentsSafe(raw);
    fs.writeFileSync(destPath, min, "utf8");
    return { kind: "html-min", saved: raw.length - min.length };
  }

  fs.copyFileSync(srcPath, destPath);
  return { kind: "copy", saved: 0 };
}

async function walkAndBuild(currentDir, relBase = "") {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  let stats = { jsMin: 0, cssMin: 0, htmlMin: 0, copied: 0, savedBytes: 0 };

  for (const ent of entries) {
    const relPath = relBase ? path.join(relBase, ent.name) : ent.name;
    if (!relBase) {
      if (SKIP_TOP.has(ent.name)) continue;
      if (/^upgrade_v\d+.*\.js$/i.test(ent.name)) continue;
      if (/\.zip$/i.test(ent.name)) continue;
    }
    const fullPath = path.join(currentDir, ent.name);
    if (ent.isDirectory()) {
      const sub = await walkAndBuild(fullPath, relPath);
      stats.jsMin += sub.jsMin;
      stats.cssMin += sub.cssMin;
      stats.htmlMin += sub.htmlMin;
      stats.copied += sub.copied;
      stats.savedBytes += sub.savedBytes;
    } else if (ent.isFile()) {
      const r = await processFile(fullPath, relPath);
      if (r.kind === "js-min") stats.jsMin++;
      else if (r.kind === "css-min") stats.cssMin++;
      else if (r.kind === "html-min") stats.htmlMin++;
      else stats.copied++;
      stats.savedBytes += Math.max(0, r.saved);
    }
  }
  return stats;
}

(async () => {
  console.log("🛡️ بدء بناء نسخة الإنتاج المحمية والمضغوطة في dist/ ...");
  cleanDir(DIST);
  const stats = await walkAndBuild(ROOT);
  const savedKB = Math.round(stats.savedBytes / 1024);
  console.log(
    `✅ اكتمل البناء المحمي بنجاح! JS مضغوط ومعمّى: ${stats.jsMin} | CSS: ${stats.cssMin} | HTML: ${stats.htmlMin} | ملفات أخرى: ${stats.copied} | تم توفير ~${savedKB} KB`
  );
})();
