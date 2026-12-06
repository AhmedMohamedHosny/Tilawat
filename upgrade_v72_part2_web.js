const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. ترقية قارئ PDF الوقفية (قراءة فورية بدون CORS + تحميل أوفلاين أصلي في APK)
//    js/library/waqfeya-library.js
// ============================================================================
const WAQFEYA_PDF_ENGINE_V72 = String.raw`  let activePdfDoc = null;
  let activePdfZoom = 1.25;
  let activePdfObserver = null;
  let pdfJsLoadingPromise = null;
  let nativeSavedPdfIds = new Set();

  function getOtaPdfPlugin() {
    return window.Capacitor?.Plugins?.TilawatOta || null;
  }

  function ensurePdfJsLoaded() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsLoadingPromise) return pdfJsLoadingPromise;
    pdfJsLoadingPromise = new Promise((resolve, reject) => {
      const urls = [
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"
      ];
      let idx = 0;
      function tryLoad() {
        if (idx >= urls.length) {
          pdfJsLoadingPromise = null;
          return reject(new Error("تعذر تحميل محرك PDF.js — تأكد من الإنترنت لأول مرة"));
        }
        const s = document.createElement("script");
        s.src = urls[idx++];
        s.onload = () => {
          if (window.pdfjsLib) resolve(window.pdfjsLib);
          else tryLoad();
        };
        s.onerror = tryLoad;
        document.head.appendChild(s);
      }
      tryLoad();
    });
    return pdfJsLoadingPromise;
  }

  async function renderPdfPageCanvas(pageNum, slotEl) {
    if (!activePdfDoc || slotEl.dataset.rendered === "1") return;
    slotEl.dataset.rendered = "1";
    try {
      const page = await activePdfDoc.getPage(pageNum);
      const wrap = document.getElementById("wqPdfFrameWrap");
      const maxW = Math.max(280, Math.min(820, (wrap?.clientWidth || window.innerWidth) - 24));
      const baseVp = page.getViewport({ scale: 1 });
      const scale = (maxW / baseVp.width) * activePdfZoom;
      const vp = page.getViewport({ scale });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(vp.width * dpr);
      canvas.height = Math.round(vp.height * dpr);
      canvas.style.cssText = "width:100%;max-width:" + Math.round(vp.width) + "px;height:auto;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,0.45);background:#fff;display:block;";
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      slotEl.innerHTML = "";
      slotEl.appendChild(canvas);
      const badge = document.createElement("div");
      badge.textContent = "صفحة " + pageNum + " من " + activePdfDoc.numPages;
      badge.style.cssText = "font-size:10.5px;color:#9bb6ab;text-align:center;margin-top:4px;";
      slotEl.appendChild(badge);
    } catch {
      slotEl.dataset.rendered = "0";
    }
  }

  function rebuildPdfPageSlots() {
    if (!activePdfDoc) return;
    const listEl = document.getElementById("wqPdfCanvasList");
    const counterEl = document.getElementById("wqPdfPageCounter");
    if (!listEl) return;
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} }
    listEl.innerHTML = "";
    const total = activePdfDoc.numPages;
    if (counterEl) counterEl.textContent = "صفحة 1 / " + total;

    activePdfObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const pNum = Number(en.target.dataset.pageNum);
          if (counterEl) counterEl.textContent = "صفحة " + pNum + " / " + total;
          renderPdfPageCanvas(pNum, en.target);
        }
      });
    }, { root: document.getElementById("wqPdfFrameWrap"), rootMargin: "500px 0px" });

    for (let p = 1; p <= total; p++) {
      const slot = document.createElement("div");
      slot.dataset.pageNum = String(p);
      slot.style.cssText = "width:100%;min-height:380px;display:flex;flex-direction:column;align-items:center;justify-content:center;";
      slot.innerHTML = '<div style="padding:18px;color:#9bb6ab;font-size:12px;">جاري تحميل صفحة ' + p + '...</div>';
      listEl.appendChild(slot);
      activePdfObserver.observe(slot);
    }
  }

  function renderOnlineEmbeddedPdf(url, title, identifier) {
    const statusBar = document.getElementById("wqPdfStatusBar");
    const listEl = document.getElementById("wqPdfCanvasList");
    const counterEl = document.getElementById("wqPdfPageCounter");
    if (statusBar) statusBar.style.display = "none";
    if (counterEl) counterEl.textContent = "قراءة مباشرة";
    if (!listEl) return;

    const archiveEmbed = identifier ? ("https://archive.org/embed/" + encodeURIComponent(identifier)) : "";
    const googleEmbed = "https://docs.google.com/gview?embedded=true&url=" + encodeURIComponent(url);
    const defaultSrc = archiveEmbed || googleEmbed;

    listEl.innerHTML = [
      '<div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:4px 0;">',
      archiveEmbed ? '  <button type="button" class="chip-btn active" id="wqEmbArchiveBtn">📖 عارض أرشيف السريع</button>' : '',
      '  <button type="button" class="chip-btn ' + (archiveEmbed ? '' : 'active') + '" id="wqEmbGoogleBtn">📄 عارض Google PDF</button>',
      '  <a href="' + url + '" target="_blank" rel="noopener" class="chip-btn" style="text-decoration:none;color:#6ee7b7;">🌐 فتح / تنزيل بالمتصفح ↗</a>',
      '</div>',
      '<iframe id="wqOnlinePdfFrame" src="' + defaultSrc + '" style="width:100%;height:78vh;border:none;border-radius:12px;background:#fff;" allowfullscreen></iframe>'
    ].join("");

    const ifr = document.getElementById("wqOnlinePdfFrame");
    const bArc = document.getElementById("wqEmbArchiveBtn");
    const bGoo = document.getElementById("wqEmbGoogleBtn");
    bArc?.addEventListener("click", () => {
      if (ifr) ifr.src = archiveEmbed;
      bArc.classList.add("active");
      bGoo?.classList.remove("active");
    });
    bGoo?.addEventListener("click", () => {
      if (ifr) ifr.src = googleEmbed;
      bGoo.classList.add("active");
      bArc?.classList.remove("active");
    });
  }

  async function openPdfInViewer(blobOrUrl, title, metaOpt = {}) {
    document.getElementById("wqPdfModalTitle").textContent = title || "قارئ الكتاب PDF";
    document.getElementById("wqPdfReaderModal").classList.remove("hidden");
    const statusBar = document.getElementById("wqPdfStatusBar");
    const listEl = document.getElementById("wqPdfCanvasList");
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} activePdfObserver = null; }
    if (activePdfDoc) { try { activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
    if (listEl) listEl.innerHTML = "";

    // 1) الروابط الخارجية الأونلاين: فتح فوري داخل العارض المدمج بدون أي حظر CORS
    const isRemoteHttp = typeof blobOrUrl === "string" && /^https?:\/\//i.test(blobOrUrl) && !blobOrUrl.includes("/__local_pdf__/");
    if (isRemoteHttp) {
      renderOnlineEmbeddedPdf(blobOrUrl, title, metaOpt.identifier || "");
      return;
    }

    // 2) الملفات المحلية الأوفلاين (IndexedDB أو ذاكرة الـ APK): عرض بـ PDF.js بدون Worker خارجي
    if (statusBar) { statusBar.style.display = "block"; statusBar.textContent = "⏳ جاري فتح الكتاب الأوفلاين داخل القارئ المدمج..."; }
    try {
      const pdfjs = await ensurePdfJsLoaded();
      let ab;
      if (typeof blobOrUrl === "string") {
        const resp = await fetch(blobOrUrl);
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        ab = await resp.arrayBuffer();
      } else {
        ab = await blobOrUrl.arrayBuffer();
      }
      // disableWorker: true يضمن العمل 100% داخل Android WebView أوفلاين دون أي خطأ SecurityError
      activePdfDoc = await pdfjs.getDocument({ data: new Uint8Array(ab), disableWorker: true }).promise;
      if (statusBar) statusBar.style.display = "none";
      rebuildPdfPageSlots();
    } catch (err) {
      if (statusBar) {
        statusBar.style.display = "block";
        statusBar.innerHTML = "⚠️ تعذر عرض الملف محلياً (" + esc(err.message || "") + ")<br><small>تأكد من فتح التطبيق مرة مع الإنترنت لتخزين محرك PDF.js أو أعد تحميل الكتاب.</small>";
      }
    }
  }

  function closePdfViewer() {
    document.getElementById("wqPdfReaderModal")?.classList.add("hidden");
    if (activePdfObserver) { try { activePdfObserver.disconnect(); } catch {} activePdfObserver = null; }
    if (activePdfDoc) { try { activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
    const listEl = document.getElementById("wqPdfCanvasList");
    if (listEl) listEl.innerHTML = "";
    if (activePdfBlobUrl) { URL.revokeObjectURL(activePdfBlobUrl); activePdfBlobUrl = null; }
  }

  async function fetchArchivePdfsForBook(bookTitle) {
    const cleanQ = cleanBookTitleForSearch(bookTitle).split(/\s+/).slice(0, 5).join(" ");
    const api = "https://archive.org/advancedsearch.php?q=" + encodeURIComponent("(" + cleanQ + ") AND mediatype:texts") + "&fl[]=identifier&fl[]=title&rows=6&output=json";
    const r = await fetch(api);
    if (!r.ok) return [];
    const j = await r.json();
    const docs = j?.response?.docs || [];
    const results = [];
    for (const d of docs.slice(0, 4)) {
      try {
        const mr = await fetch("https://archive.org/metadata/" + encodeURIComponent(d.identifier) + "/files");
        if (!mr.ok) continue;
        const mj = await mr.json();
        const pdfs = (mj.result || []).filter((f) => f.name && f.name.toLowerCase().endsWith(".pdf") && !f.name.toLowerCase().includes("_text.pdf"));
        pdfs.slice(0, 3).forEach((f) => {
          const mb = f.size ? (Number(f.size) / (1024 * 1024)).toFixed(1) + " MB" : "";
          results.push({
            identifier: d.identifier,
            title: (d.title || cleanQ) + (pdfs.length > 1 ? (" — " + f.name.replace(/\.pdf$/i, "")) : ""),
            size: mb,
            url: "https://archive.org/download/" + encodeURIComponent(d.identifier) + "/" + encodeURIComponent(f.name)
          });
        });
        if (results.length >= 6) break;
      } catch {}
    }
    return results;
  }

  async function openSmartPdfPicker(book) {
    if (!book) return;
    if (nativeSavedPdfIds.has(book.id)) {
      openPdfInViewer("https://localhost/__local_pdf__/" + book.id + ".pdf", book.title);
      return;
    }
    const localRec = await getLocalPdf(book.id);
    if (localRec?.blob) {
      openPdfInViewer(localRec.blob, book.title);
      return;
    }

    let modal = document.getElementById("wqSmartPdfModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "wqSmartPdfModal";
      modal.className = "modal-backdrop hidden";
      modal.innerHTML = [
        '<div class="modal-card" style="max-width:520px;">',
        '  <div class="modal-head" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">',
        '    <h3 id="wqSmartTitle" style="font-family:\'Amiri\',serif;color:var(--gold);font-size:19px;">جلب ملفات PDF</h3>',
        '    <button type="button" class="round-btn" id="closeWqSmartModal">✕</button>',
        '  </div>',
        '  <div id="wqSmartBody" style="display:flex;flex-direction:column;gap:8px;max-height:58vh;overflow-y:auto;margin-top:10px;"></div>',
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);">',
        '    <a id="wqSmartExtLink" href="#" target="_blank" rel="noopener" class="act-btn" style="text-decoration:none;flex:1;justify-content:center;">🌐 فتح صفحة الوقفية ↗</a>',
        '    <button type="button" id="wqSmartAttachBtn" class="act-btn primary" style="flex:1;justify-content:center;">📁 ربط PDF من جهازك</button>',
        '  </div>',
        '</div>'
      ].join("");
      document.body.appendChild(modal);
      document.getElementById("closeWqSmartModal")?.addEventListener("click", () => modal.classList.add("hidden"));
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
    }

    document.getElementById("wqSmartTitle").textContent = "📕 " + book.title;
    document.getElementById("wqSmartExtLink").href = buildWaqfeyaUrl(book.title);
    document.getElementById("wqSmartAttachBtn").onclick = () => {
      modal.classList.add("hidden");
      pendingUploadBookId = book.id;
      document.getElementById("wqPdfFileInput")?.click();
    };
    const bodyEl = document.getElementById("wqSmartBody");
    bodyEl.innerHTML = '<div style="text-align:center;padding:24px;color:var(--gold);font-size:13px;">⏳ جاري البحث عن نسخ PDF المباشرة من المكتبة الوقفية وأرشيف الإنترنت...</div>';
    modal.classList.remove("hidden");

    try {
      const files = await fetchArchivePdfsForBook(book.title);
      if (!files.length) {
        bodyEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px;line-height:1.8;">لم يتم العثور على رابط مباشر تلقائياً — اضغط «🌐 فتح صفحة الوقفية» لتنزيل الكتاب ثم اربطه من جهازك ليفتح أوفلاين دائماً داخل التطبيق.</div>';
        return;
      }
      bodyEl.innerHTML = files.map((f, idx) =>
        '<div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:7px;">' +
          '<div style="font-size:13px;font-weight:700;color:var(--text);">' + esc(f.title) + (f.size ? (' <span style="color:#6ee7b7;font-size:11px;">(' + f.size + ')</span>') : '') + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="act-btn primary" data-sm-read="' + idx + '" style="flex:1;justify-content:center;">📖 قراءة الآن داخل التطبيق</button>' +
            '<button type="button" class="act-btn" data-sm-dl="' + idx + '" style="flex:1;justify-content:center;border-color:rgba(16,185,129,0.5);color:#6ee7b7;">⬇️ تحميل وحفظ أوفلاين</button>' +
          '</div>' +
        '</div>'
      ).join("");

      bodyEl.querySelectorAll("[data-sm-read]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = files[Number(btn.dataset.smRead)];
          modal.classList.add("hidden");
          openPdfInViewer(item.url, book.title, { identifier: item.identifier });
        });
      });

      bodyEl.querySelectorAll("[data-sm-dl]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = files[Number(btn.dataset.smDl)];
          btn.disabled = true;
          btn.textContent = "⏳ جاري التحميل والحفظ أوفلاين...";
          const otaPlugin = getOtaPdfPlugin();
          if (otaPlugin && typeof otaPlugin.downloadPdf === "function") {
            try {
              const res = await otaPlugin.downloadPdf({ bookId: book.id, url: item.url });
              await renderWaqfeyaGrid();
              modal.classList.add("hidden");
              openPdfInViewer(res.localUrl || ("https://localhost/__local_pdf__/" + book.id + ".pdf"), book.title);
              return;
            } catch (err) {
              btn.disabled = false;
              btn.textContent = "⚠️ تعذر التنزيل المباشر — اضغط للقراءة";
              return;
            }
          }
          try {
            const resp = await fetch(item.url);
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            const blob = await resp.blob();
            const pdfFile = new File([blob], book.id + ".pdf", { type: "application/pdf" });
            await saveLocalPdf(book.id, pdfFile);
            await renderWaqfeyaGrid();
            modal.classList.add("hidden");
            openPdfInViewer(pdfFile, book.title);
          } catch {
            btn.disabled = false;
            btn.textContent = "🌐 فتح رابط التنزيل المباشر ↗";
            window.open(item.url, "_blank", "noopener");
          }
        });
      });
    } catch {
      bodyEl.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:13px;">تأكد من الاتصال بالإنترنت للبحث عن نسخ PDF المباشرة، أو اربط ملف PDF من جهازك.</div>';
    }
  }

  async function renderWaqfeyaGrid() {`;

patchFile("js/library/waqfeya-library.js", (code) => {
  const reViewer = /  let activePdfDoc = null;[\s\S]*?  async function renderWaqfeyaGrid\(\) \{/;
  if (!reViewer.test(code)) throw new Error("لم يتم العثور على كتلة activePdfDoc في waqfeya-library.js");
  code = code.replace(reViewer, WAQFEYA_PDF_ENGINE_V72);

  // دمج الملفات المحفوظة في ذاكرة الـ APK مع IndexedDB
  code = code.replace(
    "    const keys = await getAllLocalPdfKeys();\n    savedPdfIds = new Set(keys);",
    `    const keys = await getAllLocalPdfKeys();
    nativeSavedPdfIds = new Set();
    try {
      const otaPlug = getOtaPdfPlugin();
      if (otaPlug && typeof otaPlug.listLocalPdfs === "function") {
        const res = await otaPlug.listLocalPdfs();
        (res?.ids || []).forEach((id) => nativeSavedPdfIds.add(id));
      }
    } catch {}
    savedPdfIds = new Set([...keys, ...nativeSavedPdfIds]);`
  );

  // تحديث فتح وحذف الكتاب الأوفلاين ليدعم ذاكرة الـ APK و IndexedDB معاً
  const reLocalHandlers = /    grid\.querySelectorAll\("\[data-wq-open-local\]"\)\.forEach\(\(btn\) => \{[\s\S]*?    \}\);\n  \}/;
  if (!reLocalHandlers.test(code)) throw new Error("لم يتم العثور على data-wq-open-local في waqfeya-library.js");
  code = code.replace(
    reLocalHandlers,
    `    grid.querySelectorAll("[data-wq-open-local]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const bid = btn.dataset.wqOpenLocal;
        const meta = WAQFEYA_BOOKS.find((x) => x.id === bid);
        if (nativeSavedPdfIds.has(bid)) {
          openPdfInViewer("https://localhost/__local_pdf__/" + bid + ".pdf", meta?.title || bid);
          return;
        }
        const rec = await getLocalPdf(bid);
        if (rec?.blob) openPdfInViewer(rec.blob, meta?.title || rec.name);
        else alert("لم يتم العثور على الملف المحفوظ.");
      });
    });

    grid.querySelectorAll("[data-wq-del-local]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm("هل تريد حذف نسخة الـ PDF المحفوظة لهذا الكتاب لتوفير المساحة؟")) return;
        const bid = btn.dataset.wqDelLocal;
        await delLocalPdf(bid);
        try { await getOtaPdfPlugin()?.deleteLocalPdf?.({ bookId: bid }); } catch {}
        renderWaqfeyaGrid();
      });
    });
  }`
  );
  return code;
});

// ============================================================================
// 2. ترقية المايك الأصلي (addListener الرسمي + زر «🎙️ مايك جوجل») في mushaf-voice-hifz.js
// ============================================================================
const NATIVE_SPEECH_JS_V72 = String.raw`  const getNativeSpeechPlugin = () => window.Capacitor?.Plugins?.TilawatSpeech || null;
  let vhUsingNativeSpeech = false;
  let vhNativeListenerAdded = false;
  let vhWebErrorStreak = 0;

  function handleNativeSpeechEvent(d) {
    if (!d || !vhActive || vhPausedForAudio || vhTransitioningPage) return;

    if (d.type === "start") {
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      const hint = document.getElementById("vhMicLevelHint");
      if (hint) { hint.textContent = "🎙️ يستمع الآن..."; hint.style.color = "#6ee7b7"; }
      return;
    }
    if (d.type === "speech_start") {
      vhIsSpeaking = true;
      vhLastActivityTs = Date.now();
      return;
    }
    if (d.type === "speech_end") {
      vhIsSpeaking = false;
      vhLastActivityTs = Date.now();
      return;
    }
    if (d.type === "rms") {
      const rmsDb = Number(d.rms);
      const fill = document.getElementById("vhMicLevelFill");
      const hint = document.getElementById("vhMicLevelHint");
      const pct = Math.min(100, Math.max(6, Math.round(((rmsDb + 2) / 12) * 100)));
      if (fill) fill.style.width = pct + "%";
      if (rmsDb > 2.5) {
        vhQuietSince = Date.now();
        if (hint) { hint.textContent = "🎙️ صوت واضح"; hint.style.color = "#6ee7b7"; }
      } else if (Date.now() - vhQuietSince > 5500) {
        if (hint) { hint.textContent = "🔊 ارفع صوتك قليلاً"; hint.style.color = "#fcd34d"; }
      }
      return;
    }
    if (d.type === "error") {
      vhListening = false;
      vhIsSpeaking = false;
      syncDockHeaderUI();
      const msg = d.message || (d.code === 9
        ? "يرجى السماح بصلاحية المايكروفون من زر 💡"
        : "تعذر المايك الخلفي — اضغط زر «🎙️» الذهبي (مايك جوجل)");
      const stripEl = document.getElementById("vhTranscriptStrip");
      if (stripEl) stripEl.textContent = msg;
      if (typeof showToast === "function") showToast(msg);
      return;
    }
    if (d.type === "partial" || d.type === "final") {
      const isFinal = d.type === "final";
      const altsRaw = Array.isArray(d.alternatives) ? d.alternatives.filter(Boolean) : [];
      if (!altsRaw.length) return;
      vhLastActivityTs = Date.now();
      const bestTxt = altsRaw[0];
      const stripEl = document.getElementById("vhTranscriptStrip");
      if (stripEl && bestTxt) {
        stripEl.textContent = "« " + bestTxt.trim().split(/\s+/).slice(-7).join(" ") + " »";
      }
      const altsNorm = altsRaw
        .map((t) => normalizeQuranic(t).split(" ").filter(Boolean))
        .filter((arr) => arr.length > 0);
      if (!altsNorm.length) return;

      enqueueVhTask(async () => {
        if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
        if (isFinal) {
          const hash = normalizeQuranic(bestTxt);
          const now = Date.now();
          if (hash && hash === vhLastFinalHash && (now - vhLastFinalTs) < 1500) return;
          vhLastFinalHash = hash;
          vhLastFinalTs = now;
          if (vhLocatingMode) {
            await processSpokenTokens(bestTxt.split(/\s+/).filter(Boolean), true, altsNorm);
          } else {
            const normFinals = altsNorm[0];
            const unconsumed = stripAlreadyMatchedPrefix(normFinals);
            const unconsumedAlts = altsNorm.map((toks) => stripAlreadyMatchedPrefix(toks)).filter((t) => t.length > 0);
            vhUtteranceStartCursor = vhCursorIdx;
            if (unconsumed.length > 0) {
              await processSpokenTokens(unconsumed, true, unconsumedAlts);
              vhUtteranceStartCursor = vhCursorIdx;
            }
          }
        } else {
          const normPartial = altsNorm[0];
          const fresh = vhLocatingMode ? normPartial : stripAlreadyMatchedPrefix(normPartial);
          const partialAlts = altsNorm.map((toks) => (vhLocatingMode ? toks : stripAlreadyMatchedPrefix(toks))).filter((t) => t.length > 0);
          if (fresh.length > 0) {
            await processSpokenTokens(fresh, false, partialAlts);
          }
        }
      });
    }
  }

  if (!window.__TILAWAT_NATIVE_SPEECH_BOUND__) {
    window.__TILAWAT_NATIVE_SPEECH_BOUND__ = true;
    window.addEventListener("tilawat-native-speech", (ev) => handleNativeSpeechEvent(ev?.detail));
  }

  function ensureNativeSpeechListener(nativeSpeech) {
    if (vhNativeListenerAdded || !nativeSpeech || typeof nativeSpeech.addListener !== "function") return;
    vhNativeListenerAdded = true;
    try {
      nativeSpeech.addListener("speech", (data) => handleNativeSpeechEvent(data));
    } catch {}
  }

  async function triggerGoogleSpeechDialog() {
    const nativeSpeech = getNativeSpeechPlugin();
    if (!nativeSpeech || typeof nativeSpeech.startDialog !== "function") {
      if (typeof showToast === "function") showToast("هذه الميزة مخصصة لنسخة تطبيق الأندرويد (APK).");
      return;
    }
    stopSpeechEngine();
    vhUsingNativeSpeech = true;
    try {
      const res = await nativeSpeech.startDialog({ lang: vhConfig.lang || "ar-SA" });
      if (res && Array.isArray(res.alternatives) && res.alternatives.length) {
        handleNativeSpeechEvent({ type: "final", alternatives: res.alternatives });
      }
    } catch {
      if (typeof showToast === "function") showToast("اسمح بصلاحية المايكروفون وتأكد من وجود تطبيق Google على الهاتف.");
    }
  }

  function startSpeechEngine() {
    if (!vhActive || vhPausedForAudio || vhTransitioningPage) return;
    const nativeSpeech = getNativeSpeechPlugin();
    if (nativeSpeech && typeof nativeSpeech.start === "function") {
      ensureNativeSpeechListener(nativeSpeech);
      stopSpeechEngine();
      vhUsingNativeSpeech = true;
      vhListening = true;
      vhLastActivityTs = Date.now();
      syncDockHeaderUI();
      nativeSpeech.start({ lang: vhConfig.lang || "ar-SA" }).then((res) => {
        if (res && res.started === false) {
          vhListening = false;
          syncDockHeaderUI();
          if (res.reason === "permission_required" && typeof showToast === "function") {
            showToast("اسمح بصلاحية المايكروفون ثم اضغط زر المايك مرة أخرى 🎙️");
          } else if (typeof showToast === "function") {
            showToast("اضغط الزر الذهبي «🎙️» (مايك جوجل) للتسميع فوراً.");
          }
        }
      }).catch(() => {
        vhListening = false;
        syncDockHeaderUI();
      });
      return;
    }
    vhUsingNativeSpeech = false;
    if (!SpeechRecClass) return;`;

patchFile("js/mushaf/mushaf-voice-hifz.js", (code) => {
  const reNative = /  const getNativeSpeechPlugin = \(\) => window\.Capacitor\?\.Plugins\?\.TilawatSpeech \|\| null;[\s\S]*?    vhUsingNativeSpeech = false;\n    if \(!SpeechRecClass\) return;/;
  if (!reNative.test(code)) throw new Error("لم يتم العثور على كتلة getNativeSpeechPlugin في mushaf-voice-hifz.js");
  code = code.replace(reNative, NATIVE_SPEECH_JS_V72);

  // إضافة زر مايك جوجل المضمون (🎙️) داخل الكبسولة الحية
  if (!code.includes('id="vhGoogleDialogBtn"')) {
    code = code.replace(
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhHelpGuideBtn\" title=\"دليل التسميع الصوتي وتفعيل المايك\" style=\"font-size:14px;font-weight:800;\">💡</button>',",
      "    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhGoogleDialogBtn\" title=\"التسميع عبر نافذة مايك جوجل الرسمية\" style=\"font-size:13px;background:rgba(224,190,116,0.22);border-color:rgba(224,190,116,0.65);color:#f7e2a8;\">🎙️</button>',\n    '    <button type=\"button\" class=\"vh-icon-circle\" id=\"vhHelpGuideBtn\" title=\"دليل التسميع الصوتي وتفعيل المايك\" style=\"font-size:14px;font-weight:800;\">💡</button>',"
    );
    code = code.replace(
      '  document.getElementById("vhHelpGuideBtn")?.addEventListener("click", openVhHelpGuideModal);',
      '  document.getElementById("vhHelpGuideBtn")?.addEventListener("click", openVhHelpGuideModal);\n  document.getElementById("vhGoogleDialogBtn")?.addEventListener("click", triggerGoogleSpeechDialog);'
    );
  }

  // عدم تشويش مقياس RMS الحقيقي القادم من أندرويد بمؤشر عشوائي
  code = code.replace(
    "    if (isNativeAndroidApk) {\n      // في أندرويد نترك المايك حصرياً لـ SpeechRecognition لمنع أي توقف مفاجئ، ونحرّك المؤشر من أحداث الكلام",
    "    if (isNativeAndroidApk) {\n      if (vhUsingNativeSpeech) return; // في المحرك الأصلي v72 يصلنا مقياس RMS الحقيقي مباشرة من أندرويد\n      // احتياطي إذا لم يعمل المحرك الأصلي"
  );
  return code;
});

// ============================================================================
// 3. توحيد المؤذنين + إضافة الشيخ ناصر القطامي + حذف شريط الصلوات الخمس من شاشة الأذان
//    js/core/prayer-adhan-pro.js
// ============================================================================
const VERIFIED_MUEZZINS_JS = String.raw`  const MUEZZINS = [
    {
      id: "adhan_makkah",
      name: "أذان المسجد الحرام (مكة المكرمة)",
      short: "المسجد الحرام • مكة",
      local: "assets/adhan/adhan_makkah.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a1.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a1.mp3", "https://www.islamcan.com/audio/adhan/azan1.mp3"]
    },
    {
      id: "adhan_madinah",
      name: "أذان المسجد النبوي الشريف",
      short: "المسجد النبوي",
      local: "assets/adhan/adhan_madinah.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a2.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a2.mp3", "https://www.islamcan.com/audio/adhan/azan2.mp3"]
    },
    {
      id: "adhan_afasy",
      name: "الشيخ مشاري راشد العفاسي",
      short: "مشاري العفاسي",
      local: "assets/adhan/adhan_afasy.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a9.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a9.mp3", "https://www.islamcan.com/audio/adhan/azan19.mp3"]
    },
    {
      id: "adhan_qatami",
      name: "الشيخ ناصر القطامي",
      short: "ناصر القطامي",
      local: "assets/adhan/adhan_qatami.mp3",
      online: "https://www.islamcan.com/audio/adhan/azan20.mp3",
      urls: ["https://www.islamcan.com/audio/adhan/azan20.mp3"]
    },
    {
      id: "adhan_egypt",
      name: "الأذان المصري الخاشع",
      short: "الأذان المصري",
      local: "assets/adhan/adhan_egypt.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a4.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a4.mp3"]
    },
    {
      id: "adhan_aqsa",
      name: "أذان المسجد الأقصى المبارك",
      short: "المسجد الأقصى",
      local: "assets/adhan/adhan_aqsa.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a7.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a7.mp3"]
    },
    {
      id: "adhan_tilawat_calm",
      name: "أذان قناة تلاوات الخاشع",
      short: "قناة تلاوات الخاشع",
      local: "assets/adhan/adhan_tilawat_calm.mp3",
      online: "https://cdn.aladhan.com/audio/adhans/a3.mp3",
      urls: ["https://cdn.aladhan.com/audio/adhans/a3.mp3"]
    }
  ];

  const CALC_METHODS = {`;

patchFile("js/core/prayer-adhan-pro.js", (code) => {
  const reMuezzins = /  const MUEZZINS = \[[\s\S]*?  \];\n\n  const CALC_METHODS = \{/;
  if (!reMuezzins.test(code)) throw new Error("لم يتم العثور على MUEZZINS في prayer-adhan-pro.js");
  code = code.replace(reMuezzins, VERIFIED_MUEZZINS_JS);

  if (!code.includes("adhan_qatami:")) {
    code = code.replace(
      "    adhan_afasy: 175,",
      "    adhan_afasy: 175,\n    adhan_qatami: 185,"
    );
  }

  // حذف شريط أزرار الصلوات الخمس (الفجر/الظهر/العصر/المغرب/العشاء) من أسفل شاشة الأذان
  const reSwitcher = /            <div class="tca-scene-switcher" id="tcaSceneSwitcher">[\s\S]*?            <\/div>\n/;
  if (reSwitcher.test(code)) {
    code = code.replace(reSwitcher, "");
  }
  return code;
});

// ============================================================================
// 4. رفع إصدار الكاش والتحديث الحي إلى v72
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v72"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v72";
  vj.notes = "إصلاح قارئ PDF الوقفية أونلاين وأوفلاين + إصلاح المايك الأصلي وإضافة زر مايك جوجل + توحيد المؤذنين وإضافة ناصر القطامي + عرض الصلاة الحالية فقط في الأذان";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ الجزء 2/2 (v72) بنجاح 100% — جاهز للرفع وبناء الـ APK النهائي!");