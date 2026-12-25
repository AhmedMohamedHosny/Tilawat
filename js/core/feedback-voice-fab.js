// js/core/feedback-voice-fab.js — v104: الزر العائم يسار الشاشة في الرئيسية فقط (اقتراحات + إبلاغ عن مشكلة بالكتابة أو التسجيل الصوتي للمشرف)
(function () {
  "use strict";
  if (window.__TILAWAT_FEEDBACK_FAB_V104__) return;
  window.__TILAWAT_FEEDBACK_FAB_V104__ = true;

  const SVG = {
    msgMic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1"/><path d="M12 18v4M8 22h8"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  let activeTab = "compose"; // "compose" | "inbox"
  let activeType = "suggestion"; // "suggestion" | "bug" | "note"
  let inboxFilter = "all";
  let feedbackList = [];
  let inboxUnsub = null;

  // حالة التسجيل الصوتي
  let mediaRecorder = null;
  let recStream = null;
  let recChunks = [];
  let recordedBlob = null;
  let recordedPreviewUrl = "";
  let isRecording = false;
  let recSeconds = 0;
  let recTimer = null;

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function isAdmin() {
    return Boolean(window.__TILAWAT_IS_ADMIN__);
  }
  function getApi() {
    return window.__TILAWAT_FEEDBACK_BRIDGE__ || null;
  }
  function fmtMMSS(sec) {
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  }

  function injectStyles() {
    if (document.getElementById("tilawatFeedbackFabCss")) return;
    const css = [
      ".fb-fab {",
      "  position: fixed; left: 14px; bottom: calc(20px + env(safe-area-inset-bottom, 0px)); z-index: 94;",
      "  height: 46px; padding: 0 7px 0 14px; border-radius: 999px; direction: rtl;",
      "  display: inline-flex; align-items: center; gap: 8px; cursor: pointer;",
      "  background: linear-gradient(135deg, rgba(10,36,28,0.96), rgba(5,18,14,0.98));",
      "  border: 1.5px solid rgba(224,190,116,0.58); color: #f7e6b7;",
      "  font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  box-shadow: 0 10px 28px rgba(0,0,0,0.45); backdrop-filter: blur(12px);",
      "  transition: transform 0.16s ease, border-color 0.18s ease;",
      "}",
      ".fb-fab:hover { transform: translateY(-2px); border-color: #f4d88c; }",
      ".fb-fab:active { transform: scale(0.94); }",
      ".fb-fab.fb-home-hidden { display: none !important; }",
      ".fb-fab-seal {",
      "  width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;",
      "  background: linear-gradient(135deg, #34d399, #059669); color: #051c14;",
      "  display: grid; place-items: center;",
      "}",
      ".fb-fab-seal svg { width: 16px; height: 16px; }",
      ".fb-unread-badge {",
      "  position: absolute; top: -6px; right: -4px; min-width: 20px; height: 20px; padding: 0 6px;",
      "  border-radius: 999px; background: #ef4444; color: #fff; font-size: 0.7rem; font-weight: 900;",
      "  display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(239,68,68,0.55);",
      "}",
      ".fb-unread-badge.hidden { display: none !important; }",
      "body.fpro-has-player .fb-fab { bottom: calc(108px + env(safe-area-inset-bottom, 0px)); }",
      "@media (max-width: 768px) {",
      "  .fb-fab { bottom: calc(74px + env(safe-area-inset-bottom, 0px)); height: 44px; padding: 0 7px 0 12px; font-size: 0.78rem; }",
      "  body.fpro-has-player .fb-fab { bottom: calc(150px + env(safe-area-inset-bottom, 0px)); }",
      "}",
      "",
      ".fb-bg {",
      "  position: fixed; inset: 0; z-index: 9850; background: rgba(2,10,8,0.8);",
      "  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);",
      "  display: flex; align-items: flex-end; justify-content: center; padding: 10px; direction: rtl;",
      "}",
      ".fb-bg.hidden { display: none !important; }",
      ".fb-sheet {",
      "  width: min(540px, 100%); max-height: 88vh; overflow-y: auto; padding: 17px; border-radius: 22px;",
      "  background: var(--surface, #0c1f19); color: var(--text, #f5f1e6);",
      "  border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border));",
      "  box-shadow: 0 24px 62px rgba(0,0,0,0.65); display: flex; flex-direction: column; gap: 12px;",
      "}",
      ".fb-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
      ".fb-hd h3 { margin: 0; font-size: 1.02rem; color: var(--gold, #e0be74); }",
      ".fb-subnav { display: flex; gap: 6px; padding: 5px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); }",
      ".fb-sub-btn { flex: 1; padding: 8px 10px; border-radius: 10px; border: none; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.8rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }",
      ".fb-sub-btn.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; }",
      ".fb-type-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }",
      ".fb-type-btn { padding: 8px 6px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 50%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.77rem; font-weight: 800; cursor: pointer; }",
      ".fb-type-btn.active { border-color: var(--gold, #d4af64); background: rgba(224,190,116,0.18); color: var(--gold, #e0be74); }",
      ".fb-inp, .fb-ta { width: 100%; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.86rem; outline: none; }",
      ".fb-ta { min-height: 92px; resize: vertical; line-height: 1.65; }",
      ".fb-rec-box {",
      "  padding: 12px; border-radius: 14px; border: 1px dashed color-mix(in srgb, var(--gold, #d4af64) 44%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 52%, var(--surface)); display: flex; flex-direction: column; gap: 8px;",
      "}",
      ".fb-rec-dot { width: 10px; height: 10px; border-radius: 50%; background: #ef4444; display: inline-block; animation: fbPulse 0.9s infinite alternate; }",
      "@keyframes fbPulse { from { opacity: 0.3; transform: scale(0.85); } to { opacity: 1; transform: scale(1.2); } }",
      ".fb-btn {",
      "  min-height: 38px; padding: 8px 13px; border-radius: 12px; font-family: inherit; font-size: 0.82rem; font-weight: 800;",
      "  cursor: pointer; border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 38%, var(--border));",
      "  background: color-mix(in srgb, var(--bg) 48%, var(--surface)); color: var(--text);",
      "  display: inline-flex; align-items: center; justify-content: center; gap: 6px;",
      "}",
      ".fb-btn svg { width: 15px; height: 15px; }",
      ".fb-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".fb-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".fb-btn.danger { background: rgba(239,68,68,0.16); border-color: rgba(239,68,68,0.44); color: #f87171; }",
      ".fb-msg-card { padding: 12px 13px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 52%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }",
      ".fb-msg-card.is-new { border-right: 4px solid #ef4444; }",
      ".fb-msg-card.is-done { border-right: 4px solid #10b981; opacity: 0.82; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatFeedbackFabCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function uploadVoiceToCloudinary(blob, onProgress) {
    return new Promise((resolve, reject) => {
      const fd = new FormData();
      const ext = blob.type && blob.type.includes("mp4") ? "m4a" : "webm";
      fd.append("file", blob, "tilawat-voice-" + Date.now() + "." + ext);
      fd.append("upload_preset", "tilawat");
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/ng39glhi/video/upload");
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === "function") {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        try {
          const j = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && j.secure_url) resolve(j.secure_url);
          else reject(new Error(j?.error?.message || "فشل رفع التسجيل الصوتي"));
        } catch { reject(new Error("استجابة غير صالحة")); }
      };
      xhr.onerror = () => reject(new Error("تعذر الاتصال أثناء رفع الصوت"));
      xhr.send(fd);
    });
  }

  function cleanupRecording(clearBlob = true) {
    isRecording = false;
    clearInterval(recTimer);
    recTimer = null;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.stop(); } catch {}
    }
    if (recStream) {
      recStream.getTracks().forEach((t) => { try { t.stop(); } catch {} });
      recStream = null;
    }
    if (clearBlob) {
      recordedBlob = null;
      if (recordedPreviewUrl) { URL.revokeObjectURL(recordedPreviewUrl); recordedPreviewUrl = ""; }
      recSeconds = 0;
    }
  }

  async function toggleVoiceRecording() {
    if (isRecording) {
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        try { mediaRecorder.stop(); } catch {}
      }
      isRecording = false;
      clearInterval(recTimer);
      recTimer = null;
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      notify("التسجيل الصوتي غير مدعوم في هذا المتصفح — يمكنك الكتابة مباشرة.");
      return;
    }

    try {
      cleanupRecording(true);
      recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
      mediaRecorder = mime ? new MediaRecorder(recStream, { mimeType: mime }) : new MediaRecorder(recStream);
      recChunks = [];
      recSeconds = 0;

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        if (recStream) { recStream.getTracks().forEach((t) => { try { t.stop(); } catch {} }); recStream = null; }
        isRecording = false;
        clearInterval(recTimer);
        if (recChunks.length) {
          recordedBlob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
          recordedPreviewUrl = URL.createObjectURL(recordedBlob);
        }
        renderFeedbackModalBody();
      };

      mediaRecorder.start(250);
      isRecording = true;
      renderFeedbackModalBody();
      recTimer = setInterval(() => {
        recSeconds++;
        const tEl = document.getElementById("fbRecTimer");
        if (tEl) tEl.textContent = fmtMMSS(recSeconds);
        if (recSeconds >= 120) toggleVoiceRecording(); // حد أقصى دقيقتين
      }, 1000);
    } catch {
      notify("يرجى السماح بصلاحية المايكروفون لتسجيل رسالتك الصوتية.");
    }
  }

  function updateUnreadBadge() {
    const badge = document.getElementById("fbFabUnreadBadge");
    if (!badge) return;
    if (!isAdmin()) { badge.classList.add("hidden"); return; }
    const newCnt = feedbackList.filter((m) => m.status !== "done").length;
    badge.textContent = String(newCnt);
    badge.classList.toggle("hidden", newCnt === 0);
  }

  function syncAdminInboxSubscription() {
    if (inboxUnsub) { try { inboxUnsub(); } catch {} inboxUnsub = null; }
    if (!isAdmin()) { feedbackList = []; updateUnreadBadge(); return; }
    const api = getApi();
    if (api && typeof api.subscribeUserFeedback === "function") {
      inboxUnsub = api.subscribeUserFeedback((items) => {
        feedbackList = Array.isArray(items) ? items : [];
        updateUnreadBadge();
        const bg = document.getElementById("fbModalBg");
        if (bg && !bg.classList.contains("hidden") && activeTab === "inbox") {
          renderFeedbackModalBody();
        }
      });
    }
  }

  function renderFeedbackModalBody() {
    const body = document.getElementById("fbModalBody");
    if (!body) return;
    const adm = isAdmin();
    const newCnt = feedbackList.filter((m) => m.status !== "done").length;

    const subNavHtml = adm
      ? '<div class="fb-subnav">' +
          '<button type="button" class="fb-sub-btn ' + (activeTab === "inbox" ? "active" : "") + '" data-fb-tab="inbox">📥 رسائل المستخدمين (' + newCnt + ' جديد)</button>' +
          '<button type="button" class="fb-sub-btn ' + (activeTab === "compose" ? "active" : "") + '" data-fb-tab="compose">✍️ نموذج الإرسال</button>' +
        '</div>'
      : '';

    if (activeTab === "inbox" && adm) {
      const list = feedbackList.filter((m) => {
        if (inboxFilter === "new") return m.status !== "done";
        if (inboxFilter === "done") return m.status === "done";
        if (inboxFilter === "suggestion" || inboxFilter === "bug") return m.type === inboxFilter;
        return true;
      });

      const typeLabel = (t) => t === "bug" ? "🛠️ إبلاغ عن مشكلة" : (t === "suggestion" ? "💡 اقتراح إضافة" : "🤍 رسالة / استفسار");

      body.innerHTML = [
        subNavHtml,
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">',
        '  <button type="button" class="pill ' + (inboxFilter === "all" ? "active" : "") + '" data-fbf="all">الكل (' + feedbackList.length + ')</button>',
        '  <button type="button" class="pill ' + (inboxFilter === "new" ? "active" : "") + '" data-fbf="new">جديد (' + newCnt + ')</button>',
        '  <button type="button" class="pill ' + (inboxFilter === "suggestion" ? "active" : "") + '" data-fbf="suggestion">مقترحات</button>',
        '  <button type="button" class="pill ' + (inboxFilter === "bug" ? "active" : "") + '" data-fbf="bug">مشاكل</button>',
        '  <button type="button" class="pill ' + (inboxFilter === "done" ? "active" : "") + '" data-fbf="done">تمت المراجعة</button>',
        '</div>',
        (list.length
          ? list.map((m) => {
              const dt = m.createdAt?.seconds ? new Date(m.createdAt.seconds * 1000).toLocaleString("ar-EG") : "حديثاً";
              const isDone = m.status === "done";
              return '<article class="fb-msg-card ' + (isDone ? "is-done" : "is-new") + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                  '<strong style="font-size:0.82rem;color:var(--gold);">' + typeLabel(m.type) + '</strong>' +
                  '<span style="font-size:0.72rem;color:var(--muted);">' + esc(dt) + '</span>' +
                '</div>' +
                (m.senderName ? '<div style="font-size:0.78rem;color:var(--muted);">المُرسِل: <strong style="color:var(--text);">' + esc(m.senderName) + '</strong></div>' : '') +
                (m.message ? '<p style="margin:0;font-size:0.86rem;line-height:1.7;">' + esc(m.message).replace(/\n/g, "<br/>") + '</p>' : '') +
                (m.audioUrl ? '<audio controls preload="none" src="' + esc(m.audioUrl) + '" style="width:100%;height:38px;"></audio>' : '') +
                '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
                  '<button type="button" class="fb-btn ' + (isDone ? "" : "emerald") + '" style="flex:1;" data-fb-toggle-done="' + esc(m.id) + '">' + SVG.check + '<span>' + (isDone ? "إعادة كـ جديد" : "تم الاطلاع ✓") + '</span></button>' +
                  '<button type="button" class="fb-btn danger" data-fb-del="' + esc(m.id) + '">' + SVG.trash + '<span>حذف</span></button>' +
                '</div>' +
              '</article>';
            }).join("")
          : '<div style="text-align:center;padding:24px 12px;color:var(--muted);font-size:0.86rem;">لا توجد رسائل في هذا التصنيف حالياً.</div>')
      ].join("\n");

      body.querySelectorAll("[data-fb-tab]").forEach((b) => { b.onclick = () => { activeTab = b.dataset.fbTab; renderFeedbackModalBody(); }; });
      body.querySelectorAll("[data-fbf]").forEach((b) => { b.onclick = () => { inboxFilter = b.dataset.fbf; renderFeedbackModalBody(); }; });
      body.querySelectorAll("[data-fb-toggle-done]").forEach((b) => {
        b.onclick = async () => {
          const item = feedbackList.find((x) => x.id === b.dataset.fbToggleDone);
          if (!item) return;
          const nextSt = item.status === "done" ? "new" : "done";
          try { await getApi()?.updateFeedbackStatus?.(item.id, nextSt); notify("تم تحديث الحالة ✓"); } catch { notify("تعذر التحديث."); }
        };
      });
      body.querySelectorAll("[data-fb-del]").forEach((b) => {
        b.onclick = async () => {
          if (!confirm("حذف هذه الرسالة نهائياً؟")) return;
          try { await getApi()?.deleteFeedbackItem?.(b.dataset.fbDel); notify("تم الحذف ✓"); } catch { notify("تعذر الحذف."); }
        };
      });
      return;
    }

    // واجهة إرسال اقتراح أو إبلاغ عن مشكلة (كتابة + تسجيل صوتي)
    body.innerHTML = [
      subNavHtml,
      '<p style="margin:0;font-size:0.81rem;color:var(--muted);line-height:1.65;">واجهتك مشكلة أو عندك فكرة وإضافة جديدة للتطبيق؟ اكتبها هنا أو سجّل رسالة صوتية وستصل مباشرة إلى المشرف.</p>',
      '<div class="fb-type-row">',
      '  <button type="button" class="fb-type-btn ' + (activeType === "suggestion" ? "active" : "") + '" data-fbtype="suggestion">💡 اقتراح إضافة</button>',
      '  <button type="button" class="fb-type-btn ' + (activeType === "bug" ? "active" : "") + '" data-fbtype="bug">🛠️ إبلاغ عن مشكلة</button>',
      '  <button type="button" class="fb-type-btn ' + (activeType === "note" ? "active" : "") + '" data-fbtype="note">🤍 رسالة / شكر</button>',
      '</div>',
      '<form id="fbSendForm" style="display:flex;flex-direction:column;gap:9px;">',
      '  <input type="text" id="fbSenderInp" class="fb-inp" placeholder="اسمك أو وسيلة تواصل (اختياري)..." />',
      '  <textarea id="fbMessageTa" class="fb-ta" placeholder="اكتب تفاصيل المشكلة أو الاقتراح هنا (أو اكتفِ بتسجيل صوتي بالأسفل)..."></textarea>',
      '  <div class="fb-rec-box">',
      '    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
      '      <span style="font-size:0.8rem;font-weight:800;color:var(--gold);display:inline-flex;align-items:center;gap:6px;">' + (isRecording ? '<span class="fb-rec-dot"></span><span>جاري التسجيل... <b id="fbRecTimer">' + fmtMMSS(recSeconds) + '</b></span>' : (SVG.mic + '<span>تسجيل رسالة صوتية (اختياري)</span>')) + '</span>',
      '      <div style="display:flex;gap:6px;">',
      '        <button type="button" class="fb-btn ' + (isRecording ? "danger" : "emerald") + '" id="fbRecToggleBtn" style="min-height:34px;padding:5px 11px;">' + (isRecording ? (SVG.stop + '<span>إيقاف التسجيل</span>') : (SVG.mic + '<span>' + (recordedBlob ? "إعادة التسجيل" : "ابدأ التسجيل") + '</span>')) + '</button>',
      (recordedBlob && !isRecording ? '<button type="button" class="fb-btn danger" id="fbRecClearBtn" style="min-height:34px;padding:5px 9px;">' + SVG.trash + '</button>' : ''),
      '      </div>',
      '    </div>',
      (recordedPreviewUrl && !isRecording ? '<audio controls src="' + recordedPreviewUrl + '" style="width:100%;height:38px;"></audio>' : ''),
      '  </div>',
      '  <div id="fbUploadStatus" style="display:none;font-size:0.78rem;color:#34d399;font-weight:700;"></div>',
      '  <button type="submit" class="fb-btn gold" id="fbSubmitBtn" style="padding:11px;font-size:0.9rem;">' + SVG.send + '<span>إرسال للمشرف الآن</span></button>',
      '</form>'
    ].join("\n");

    body.querySelectorAll("[data-fb-tab]").forEach((b) => { b.onclick = () => { activeTab = b.dataset.fbTab; renderFeedbackModalBody(); }; });
    body.querySelectorAll("[data-fbtype]").forEach((b) => { b.onclick = () => { activeType = b.dataset.fbtype; renderFeedbackModalBody(); }; });
    document.getElementById("fbRecToggleBtn").onclick = toggleVoiceRecording;
    document.getElementById("fbRecClearBtn")?.addEventListener("click", () => { cleanupRecording(true); renderFeedbackModalBody(); });

    document.getElementById("fbSendForm").onsubmit = async (e) => {
      e.preventDefault();
      if (isRecording) return notify("أوقف التسجيل الصوتي أولاً قبل الإرسال.");
      const msgTxt = document.getElementById("fbMessageTa").value.trim();
      const sender = document.getElementById("fbSenderInp").value.trim();
      if (!msgTxt && !recordedBlob) {
        return notify("اكتب رسالتك أو سجّل رسالة صوتية أولاً.");
      }
      const api = getApi();
      if (!api || typeof api.submitUserFeedback !== "function") {
        return notify("خدمة الإرسال غير جاهزة حالياً.");
      }

      const btn = document.getElementById("fbSubmitBtn");
      const stEl = document.getElementById("fbUploadStatus");
      btn.disabled = true;

      try {
        let audioUrl = "";
        if (recordedBlob) {
          if (stEl) { stEl.style.display = "block"; stEl.textContent = "⏳ جاري رفع التسجيل الصوتي 0%..."; }
          audioUrl = await uploadVoiceToCloudinary(recordedBlob, (pct) => {
            if (stEl) stEl.textContent = "⏳ جاري رفع التسجيل الصوتي " + pct + "%...";
          });
        }
        if (stEl) { stEl.style.display = "block"; stEl.textContent = "⏳ جاري إرسال الرسالة للمشرف..."; }
        await api.submitUserFeedback({
          type: activeType,
          senderName: sender,
          message: msgTxt,
          audioUrl,
          audioDurationSec: recSeconds || 0,
          status: "new"
        });
        cleanupRecording(true);
        document.getElementById("fbModalBg").classList.add("hidden");
        notify("🤍 تم إرسال رسالتك للمشرف بنجاح — جزاك الله خيراً!");
      } catch (err) {
        notify("❌ تعذر الإرسال: " + (err?.message || "تأكد من تحديث قواعد Firestore للـ user_feedback"));
      } finally {
        btn.disabled = false;
        if (stEl) stEl.style.display = "none";
      }
    };
  }

  function openFeedbackModal() {
    ensureModal();
    activeTab = isAdmin() ? "inbox" : "compose";
    renderFeedbackModalBody();
    document.getElementById("fbModalBg").classList.remove("hidden");
  }

  function ensureModal() {
    if (document.getElementById("fbModalBg")) return;
    document.body.insertAdjacentHTML("beforeend", [
      '<div class="fb-bg hidden" id="fbModalBg">',
      '  <div class="fb-sheet" role="dialog" aria-label="تواصل واقترح للمشرف">',
      '    <div class="fb-hd"><h3>تواصل مع المشرف • اقتراح أو مشكلة</h3><button type="button" class="fb-btn" id="fbCloseModalBtn" style="min-height:32px;padding:4px 9px;">' + SVG.close + '</button></div>',
      '    <div id="fbModalBody" style="display:flex;flex-direction:column;gap:11px;"></div>',
      '  </div>',
      '</div>'
    ].join("\n"));

    const closeFn = () => {
      cleanupRecording(false);
      document.getElementById("fbModalBg").classList.add("hidden");
    };
    document.getElementById("fbCloseModalBtn").onclick = closeFn;
    document.getElementById("fbModalBg").addEventListener("click", (e) => { if (e.target.id === "fbModalBg") closeFn(); });
  }

  function watchHomeOnlyVisibility() {
    const isOverlayOpen = () => {
      const ids = ["fullPlayerModal", "reelsViewerModal", "driveModeModal", "ui85LauncherBackdrop", "ui85SearchBackdrop", "settingsModal"];
      return ids.some((id) => {
        const el = document.getElementById(id);
        return Boolean(el && !el.classList.contains("hidden"));
      });
    };
    const sync = () => {
      const homeTab = document.getElementById("tab-home");
      const fab = document.getElementById("fbFabBtn");
      if (fab && homeTab) {
        const hide = !homeTab.classList.contains("active") || isOverlayOpen();
        fab.classList.toggle("fb-home-hidden", hide);
      }
    };
    sync();
    ["tab-home", "fullPlayerModal", "reelsViewerModal", "driveModeModal", "settingsModal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ["class"] });
    });
    document.addEventListener("click", () => setTimeout(sync, 35));
    window.addEventListener("wc88-overlay-changed", sync);
  }

  function mountFeedbackFab() {
    injectStyles();
    document.getElementById("fbFabBtn")?.remove();

    const fab = document.createElement("button");
    fab.type = "button";
    fab.id = "fbFabBtn";
    fab.className = "fb-fab";
    fab.title = "اقترح إضافة أو أبلغ عن مشكلة بالكتابة أو الصوت";
    fab.innerHTML =
      '<span class="fb-fab-seal">' + SVG.msgMic + '</span>' +
      '<span>تواصل واقترح</span>' +
      '<span class="fb-unread-badge hidden" id="fbFabUnreadBadge">0</span>';
    document.body.appendChild(fab);
    fab.onclick = openFeedbackModal;

    watchHomeOnlyVisibility();
    setTimeout(syncAdminInboxSubscription, 500);
    window.addEventListener("tilawat-admin-changed", () => setTimeout(syncAdminInboxSubscription, 120));
    window.openTilawatFeedbackModal = openFeedbackModal;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountFeedbackFab, 170));
  } else {
    setTimeout(mountFeedbackFab, 170);
  }
})();
