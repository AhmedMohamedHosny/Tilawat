// dashboard.js — Super Admin Dashboard (Bulk Smart Upload, Edit/Delete, Comments, Banner)
import {
  addKhashiaItem,
  updateKhashiaItem,
  deleteKhashiaItem,
  addReelItem,
  updateReelItem,
  deleteReelItem,
  fetchKhashiaList,
  fetchReelsList,
  fetchCustomReciters,
  addCustomReciter,
  deleteCustomReciter,
  fetchReelCommentsOnce,
  deleteReelComment,
  saveSiteBanner,
  subscribeSiteBanner
} from "./firebase.js";
import { DEFAULT_CHANNEL_CONFIG, subscribeChannelConfig, saveChannelConfig } from "../channel/channel-core.js";

const CLOUDINARY_CLOUD_NAME = "ng39glhi";
const CLOUDINARY_UPLOAD_PRESET = "tilawat";

let dashboardInitialized = false;
let khashiaQueue = [];
let reelQueue = [];
let cachedKhashia = [];
let cachedReels = [];

function uploadToCloudinary(file, resourceType = "auto", onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    // استخدام auto يتيح لكلودينيري التعرف التلقائي على الصوت (mp3) والصورة والفيديو بدون إجبار مسار محدد
    const endpointType = resourceType === "image" ? "image" : "auto";
    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${endpointType}/upload`;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        onProgress(percent);
      }
    });

    xhr.onload = () => {
      let res = null;
      try { res = JSON.parse(xhr.responseText); } catch {}

      if (xhr.status >= 200 && xhr.status < 300 && res?.secure_url) {
        resolve(res.secure_url);
      } else {
        // إظهار سبب الرفض الصريح القادم من سيرفر كلودينيري مباشرة
        const cldError = res?.error?.message || `خطأ ${xhr.status}: تعذر الرفع على Cloudinary`;
        reject(new Error(cldError));
      }
    };

    xhr.onerror = () => reject(new Error("تعذر الاتصال بسيرفر Cloudinary، تأكد من اتصال الإنترنت."));
    xhr.send(formData);
  });
}

// قراءة مدة الصوت أو الفيديو من الملف محلياً قبل الرفع
function readMediaDuration(file, isVideo = false) {
  return new Promise((resolve) => {
    const el = document.createElement(isVideo ? "video" : "audio");
    const objUrl = URL.createObjectURL(file);
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      const dur = isFinite(el.duration) ? el.duration : 0;
      URL.revokeObjectURL(objUrl);
      const m = Math.floor(dur / 60);
      const s = Math.floor(dur % 60);
      resolve(dur > 0 ? `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : "");
    };
    el.onerror = () => {
      URL.revokeObjectURL(objUrl);
      resolve("");
    };
    el.src = objUrl;
  });
}

// استنتاج ذكي لعنوان التلاوة واسم السورة من اسم الملف
function smartDetectTitleFromFilename(filename = "") {
  const base = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const surahs = window.TILAWAT_SURAHS || [];

  // 1) لو اسم الملف عبارة عن رقم سورة (مثل 019 أو 18)
  const pureNum = base.match(/^0*(\d{1,3})$/);
  if (pureNum) {
    const s = surahs.find((x) => x.id === Number(pureNum[1]));
    if (s) return `تلاوة خاشعة من سورة ${s.name}`;
  }

  // 2) البحث عن اسم سورة داخل اسم الملف
  const norm = (t) => t.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  const normBase = norm(base);
  const foundSurah = surahs.find((s) => s.name.length >= 3 && normBase.includes(norm(s.name)));
  if (foundSurah && !base.includes("سورة")) {
    return `${base} (سورة ${foundSurah.name})`;
  }

  return base || "تلاوة مختارة";
}

function populateAdminReciterSelects() {
  const reciters = window.TILAWAT_RECITERS || [];
  const kSel = document.getElementById("khashiaReciter");
  const rSel = document.getElementById("reelReciter");

  if (kSel && reciters.length) {
    const prev = kSel.value;
    kSel.innerHTML = reciters.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    if (prev) kSel.value = prev;
  }
  if (rSel && reciters.length) {
    const prev = rSel.value;
    rSel.innerHTML =
      reciters.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("") +
      `<option value="عام">تلاوة عامة</option>`;
    if (prev) rSel.value = prev;
  }
}

function getReciterAvatarByName(reciterName) {
  const reciters = window.TILAWAT_RECITERS || [];
  const found = reciters.find((r) => r.name === reciterName || r.short === reciterName);
  return found?.avatar || "";
}

export function initDashboard({ showToast, onContentUpdated }) {
  populateAdminReciterSelects();
  if (dashboardInitialized) {
    renderAdminLists(showToast, onContentUpdated);
    return;
  }
  dashboardInitialized = true;

  // --- التبديل بين تبويبات لوحة التحكم ---
  document.querySelectorAll("#adminSubNav [data-atab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.atab;
      document.querySelectorAll("#adminSubNav [data-atab]").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".admin-pane").forEach((p) => {
        const active = p.id === `apane-${target}`;
        p.classList.toggle("active", active);
        p.classList.toggle("hidden", !active);
      });
      populateAdminReciterSelects();
    });
  });

  // --- 1) الرفع الجماعي الذكي للتلاوات الخاشعة ---
  const kAudioInput = document.getElementById("khashiaAudioFile");
  const kQueueWrap = document.getElementById("khashiaQueueWrap");
  const kQueueList = document.getElementById("khashiaQueueList");
  const kQueueCount = document.getElementById("khashiaQueueCount");

  function renderKhashiaQueue() {
    if (!khashiaQueue.length) {
      kQueueWrap?.classList.add("hidden");
      return;
    }
    kQueueWrap?.classList.remove("hidden");
    kQueueCount.textContent = `الملفات الجاهزة للرفع (${khashiaQueue.length})`;
    kQueueList.innerHTML = khashiaQueue
      .map(
        (item, idx) => `
      <div class="admin-queue-row">
        <span class="badge-soft">${idx + 1}</span>
        <input type="text" class="admin-inline-input" data-kq-title="${idx}" value="${escapeHtml(item.title)}" placeholder="عنوان التلاوة" />
        <input type="text" class="admin-inline-input" data-kq-sub="${idx}" value="${escapeHtml(item.subtitle)}" placeholder="وصف مختصر (اختياري)" />
        <span class="muted" style="white-space:nowrap;">${item.duration || ""}</span>
        <button type="button" class="btn-danger" data-kq-del="${idx}">✕</button>
      </div>`
      )
      .join("");

    kQueueList.querySelectorAll("[data-kq-title]").forEach((inp) => {
      inp.addEventListener("input", () => { khashiaQueue[Number(inp.dataset.kqTitle)].title = inp.value; });
    });
    kQueueList.querySelectorAll("[data-kq-sub]").forEach((inp) => {
      inp.addEventListener("input", () => { khashiaQueue[Number(inp.dataset.kqSub)].subtitle = inp.value; });
    });
    kQueueList.querySelectorAll("[data-kq-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        khashiaQueue.splice(Number(btn.dataset.kqDel), 1);
        renderKhashiaQueue();
      });
    });
  }

  kAudioInput?.addEventListener("change", async () => {
    const files = Array.from(kAudioInput.files || []);
    const globalSub = document.getElementById("khashiaSubtitle")?.value.trim() || "";
    for (const file of files) {
      const duration = await readMediaDuration(file, false);
      khashiaQueue.push({
        file,
        title: smartDetectTitleFromFilename(file.name),
        subtitle: globalSub,
        duration
      });
    }
    renderKhashiaQueue();
  });

  document.getElementById("clearKhashiaQueueBtn")?.addEventListener("click", () => {
    khashiaQueue = [];
    if (kAudioInput) kAudioInput.value = "";
    renderKhashiaQueue();
  });

  const khashiaForm = document.getElementById("khashiaForm");
  const khashiaSubmitBtn = document.getElementById("khashiaSubmitBtn");
  const kProgWrap = document.getElementById("khashiaProgressWrap");
  const kProgBar = document.getElementById("khashiaProgressBar");
  const kProgText = document.getElementById("khashiaProgressText");

  khashiaForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const reciterName = document.getElementById("khashiaReciter").value;
    const globalSub = document.getElementById("khashiaSubtitle").value.trim();
    const imageFile = document.getElementById("khashiaImageFile").files[0];
    const directUrl = document.getElementById("khashiaAudioUrl").value.trim();
    const singleTitle = document.getElementById("khashiaTitle").value.trim();

    if (!khashiaQueue.length && !directUrl) {
      return showToast("اختر ملف صوت (أو عدة ملفات) أو ضع رابطاً مباشراً.");
    }

    try {
      khashiaSubmitBtn.disabled = true;
      kProgWrap.classList.remove("hidden");

      // استخدام صورة الغلاف المرفوعة أو صورة الشيخ التلقائية
      let coverUrl = getReciterAvatarByName(reciterName);
      if (imageFile) {
        kProgText.textContent = "جاري رفع صورة الغلاف...";
        coverUrl = await uploadToCloudinary(imageFile, "image", (p) => {
          kProgBar.style.width = `${p}%`;
        });
      }

      if (khashiaQueue.length) {
        const total = khashiaQueue.length;
        let successCount = 0;
        for (let i = 0; i < total; i++) {
          const item = khashiaQueue[i];
          kProgText.textContent = `جاري رفع (${i + 1} / ${total}): ${item.title}`;
          const audioUrl = await uploadToCloudinary(item.file, "auto", (p) => {
            const overall = Math.round(((i + p / 100) / total) * 100);
            kProgBar.style.width = `${overall}%`;
            kProgText.textContent = `(${i + 1}/${total}) ${item.title} — ${p}%`;
          });
const sub = (item.subtitle || globalSub).trim();
          const targetRec = (window.TILAWAT_RECITERS || []).find((r) => r.name === reciterName || r.short === reciterName);
          await addKhashiaItem({
            title: item.title.trim() || "تلاوة خاشعة",
            subtitle: sub ? `${reciterName} • ${sub}` : reciterName,
            reciter: reciterName,
            reciterId: targetRec ? targetRec.id : "",
            coverUrl,
            audioUrl,
            duration: item.duration || ""
          });
          successCount++;
        }
        khashiaQueue = [];
        renderKhashiaQueue();
        khashiaForm.reset();
        showToast(`تم رفع ونشر ${successCount} تلاوة بنجاح ✓`);
      } else {
const targetRec = (window.TILAWAT_RECITERS || []).find((r) => r.name === reciterName || r.short === reciterName);
        await addKhashiaItem({
          title: singleTitle || "تلاوة خاشعة",
          subtitle: globalSub ? `${reciterName} • ${globalSub}` : reciterName,
          reciter: reciterName,
          reciterId: targetRec ? targetRec.id : "",
          coverUrl,
          audioUrl: directUrl
        });
        khashiaForm.reset();
        showToast("تم نشر التلاوة بنجاح ✓");
      }

      await renderAdminLists(showToast, onContentUpdated);
      await onContentUpdated();
    } catch (err) {
      showToast(err.message || "تعذر نشر التلاوات.");
    } finally {
      khashiaSubmitBtn.disabled = false;
      kProgWrap.classList.add("hidden");
      kProgBar.style.width = "0%";
    }
  });

  // --- 2) الرفع الجماعي للريلز ---
  const rVideoInput = document.getElementById("reelVideoFile");
  const rQueueWrap = document.getElementById("reelQueueWrap");
  const rQueueList = document.getElementById("reelQueueList");
  const rQueueCount = document.getElementById("reelQueueCount");

  function renderReelQueue() {
    if (!reelQueue.length) {
      rQueueWrap?.classList.add("hidden");
      return;
    }
    rQueueWrap?.classList.remove("hidden");
    rQueueCount.textContent = `الفيديوهات الجاهزة للرفع (${reelQueue.length})`;
    rQueueList.innerHTML = reelQueue
      .map(
        (item, idx) => `
      <div class="admin-queue-row">
        <span class="badge-soft">${idx + 1}</span>
        <input type="text" class="admin-inline-input" data-rq-title="${idx}" value="${escapeHtml(item.title)}" placeholder="عنوان الريلز" />
        <span class="muted" style="white-space:nowrap;">${item.duration || ""}</span>
        <button type="button" class="btn-danger" data-rq-del="${idx}">✕</button>
      </div>`
      )
      .join("");

    rQueueList.querySelectorAll("[data-rq-title]").forEach((inp) => {
      inp.addEventListener("input", () => { reelQueue[Number(inp.dataset.rqTitle)].title = inp.value; });
    });
    rQueueList.querySelectorAll("[data-rq-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        reelQueue.splice(Number(btn.dataset.rqDel), 1);
        renderReelQueue();
      });
    });
  }

  rVideoInput?.addEventListener("change", async () => {
    const files = Array.from(rVideoInput.files || []);
    for (const file of files) {
      const duration = await readMediaDuration(file, true);
      reelQueue.push({
        file,
        title: smartDetectTitleFromFilename(file.name),
        duration
      });
    }
    renderReelQueue();
  });

  document.getElementById("clearReelQueueBtn")?.addEventListener("click", () => {
    reelQueue = [];
    if (rVideoInput) rVideoInput.value = "";
    renderReelQueue();
  });

  const reelForm = document.getElementById("reelForm");
  const reelSubmitBtn = document.getElementById("reelSubmitBtn");
  const rProgWrap = document.getElementById("reelProgressWrap");
  const rProgBar = document.getElementById("reelProgressBar");
  const rProgText = document.getElementById("reelProgressText");

  reelForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const reciter = document.getElementById("reelReciter")?.value || "عام";
    if (!reelQueue.length) return showToast("اختر فيديو واحداً أو أكثر أولاً.");

    try {
      reelSubmitBtn.disabled = true;
      rProgWrap.classList.remove("hidden");
      const total = reelQueue.length;

      for (let i = 0; i < total; i++) {
        const item = reelQueue[i];
        const videoUrl = await uploadToCloudinary(item.file, "video", (p) => {
          const overall = Math.round(((i + p / 100) / total) * 100);
          rProgBar.style.width = `${overall}%`;
          rProgText.textContent = `جاري رفع فيديو (${i + 1}/${total}) — ${p}%`;
        });
        await addReelItem({
          title: item.title.trim() || "مقطع قرآني",
          reciter,
          videoUrl
        });
      }

      reelQueue = [];
      renderReelQueue();
      reelForm.reset();
      showToast(`تم رفع ونشر ${total} فيديو ريلز بنجاح ✓`);
      await renderAdminLists(showToast, onContentUpdated);
      await onContentUpdated();
    } catch (err) {
      showToast(err.message || "تعذر رفع الريلز.");
    } finally {
      reelSubmitBtn.disabled = false;
      rProgWrap.classList.add("hidden");
      rProgBar.style.width = "0%";
    }
  });

  // --- 3) البحث داخل المحتوى المنشور ---
  document.getElementById("adminContentSearch")?.addEventListener("input", () => {
    drawManageContentLists(showToast, onContentUpdated);
  });

  // --- 4) إدارة تعليقات الريلز ---
  async function loadSelectedReelComments() {
    const sel = document.getElementById("adminCommentsReelSelect");
    const listEl = document.getElementById("adminCommentsList");
    if (!sel || !listEl || !sel.value) return;
    listEl.innerHTML = `<p class="muted">جاري تحميل التعليقات...</p>`;
    try {
      const comments = await fetchReelCommentsOnce(sel.value);
      if (!comments.length) {
        listEl.innerHTML = `<p class="muted">لا توجد تعليقات على هذا الريلز.</p>`;
        return;
      }
      listEl.innerHTML = comments
        .map(
          (c) => `
        <div class="admin-row">
          <div>
            <strong>${escapeHtml(c.authorName || "زائر")}</strong>
            <div class="surah-meta">${escapeHtml(c.text)}</div>
          </div>
          <button class="btn-danger" data-del-cmt="${c.id}" data-cmt-reel="${c.reelId}">حذف</button>
        </div>`
        )
        .join("");

      listEl.querySelectorAll("[data-del-cmt]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!(await window.appConfirm("حذف هذا التعليق نهائياً؟", "حذف تعليق", "حذف"))) return;
          await deleteReelComment(btn.dataset.cmtReel, btn.dataset.delCmt);
          showToast("تم حذف التعليق.");
          loadSelectedReelComments();
        });
      });
    } catch {
      listEl.innerHTML = `<p class="muted">تعذر جلب التعليقات، تأكد من قواعد Firestore.</p>`;
    }
  }

  document.getElementById("adminCommentsReelSelect")?.addEventListener("change", loadSelectedReelComments);
  document.getElementById("refreshAdminCommentsBtn")?.addEventListener("click", loadSelectedReelComments);

  // --- 5) نموذج إضافة قارئ جديد ---
  const reciterForm = document.getElementById("reciterForm");
  const reciterSubmitBtn = document.getElementById("reciterSubmitBtn");
  const recProgWrap = document.getElementById("reciterProgressWrap");
  const recProgBar = document.getElementById("reciterProgressBar");
  const recProgText = document.getElementById("reciterProgressText");

  reciterForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("reciterName").value.trim();
    const short = document.getElementById("reciterShort").value.trim() || name;
    const style = document.getElementById("reciterStyle").value.trim() || "المصحف المرتل";
    const school = document.getElementById("reciterSchool").value;
    const country = document.getElementById("reciterCountry").value.trim() || "مصر";
    const bio = document.getElementById("reciterBio").value.trim() || "قارئ للقرآن الكريم.";
    let server = document.getElementById("reciterServer").value.trim();
    const avatarFile = document.getElementById("reciterAvatarFile").files[0];
    const avatarUrlInput = document.getElementById("reciterAvatarUrl").value.trim();

    if (!server) return showToast("أدخل رابط سيرفر السور.");
    if (!server.endsWith("/")) server += "/";

    try {
      reciterSubmitBtn.disabled = true;
      let avatar = avatarUrlInput;
      if (avatarFile) {
        recProgWrap?.classList.remove("hidden");
        avatar = await uploadToCloudinary(avatarFile, "image", (p) => {
          if (recProgBar) recProgBar.style.width = `${p}%`;
          if (recProgText) recProgText.textContent = `جاري رفع الصورة ${p}%`;
        });
      }
      const initials = short.replace("الشيخ", "").trim().slice(0, 2) || "قر";
      await addCustomReciter({ name, short, style, school, country, bio, server, avatar, initials });
      reciterForm.reset();
      showToast("تمت إضافة القارئ بنجاح ✓");
      await renderAdminLists(showToast, onContentUpdated);
      await onContentUpdated();
      populateAdminReciterSelects();
    } catch (err) {
      showToast(err.message || "تعذر إضافة القارئ.");
    } finally {
      reciterSubmitBtn.disabled = false;
      recProgWrap?.classList.add("hidden");
      if (recProgBar) recProgBar.style.width = "0%";
    }
  });

  // --- 6) شريط الإعلان والتنبيه الفوري ---
  subscribeSiteBanner((banner) => {
    if (!banner) return;
    const en = document.getElementById("bannerEnabled");
    const tx = document.getElementById("bannerText");
    const ln = document.getElementById("bannerLink");
    if (en) en.checked = Boolean(banner.enabled);
    if (tx && !tx.value) tx.value = banner.text || "";
    if (ln && !ln.value) ln.value = banner.link || "";
  });

  document.getElementById("bannerForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const enabled = document.getElementById("bannerEnabled").checked;
    const text = document.getElementById("bannerText").value.trim();
    const link = document.getElementById("bannerLink").value.trim();
    try {
      await saveSiteBanner({ enabled, text, link });
      showToast(enabled ? "تم تفعيل شريط التنبيه للجميع ✓" : "تم إخفاء شريط التنبيه.");
    } catch {
      showToast("تعذر حفظ الإعدادات، تأكد من قواعد Firestore.");
    }
  });

  initRamadanAdminPanel(showToast);
  renderAdminLists(showToast, onContentUpdated);
}

async function renderAdminLists(showToast, onContentUpdated) {
  const [khashiaItems, reelItems, customReciters] = await Promise.all([
    fetchKhashiaList().catch(() => []),
    fetchReelsList().catch(() => []),
    fetchCustomReciters().catch(() => [])
  ]);

  cachedKhashia = khashiaItems;
  cachedReels = reelItems;

  // ملخص الأرقام
  const kpi = document.getElementById("adminKpiStrip");
  if (kpi) {
    const totalHearts = reelItems.reduce((s, r) => s + (r.hearts || 0), 0);
    kpi.innerHTML = `
      <div class="kpi-card"><span class="kpi-label">التلاوات الخاشعة</span><span class="kpi-value">${khashiaItems.length}</span></div>
      <div class="kpi-card"><span class="kpi-label">فيديوهات الريلز</span><span class="kpi-value">${reelItems.length}</span></div>
      <div class="kpi-card"><span class="kpi-label">إجمالي القلوب</span><span class="kpi-value">${totalHearts}</span></div>
      <div class="kpi-card"><span class="kpi-label">القراء المضافون</span><span class="kpi-value">${customReciters.length}</span></div>`;
  }

  // تعبئة قائمة اختيار الريلز لإدارة التعليقات
  const cmtSel = document.getElementById("adminCommentsReelSelect");
  if (cmtSel) {
    const prev = cmtSel.value;
    cmtSel.innerHTML =
      `<option value="">— اختر مقطع ريلز لعرض تعليقاته —</option>` +
      reelItems.map((r) => `<option value="${r.id}">${escapeHtml(r.title)} (${r.commentsCount || 0} تعليق)</option>`).join("");
    if (prev) cmtSel.value = prev;
  }

  drawManageContentLists(showToast, onContentUpdated);

  // إدارة القراء المضافين
  const recitersContainer = document.getElementById("adminRecitersList");
  if (recitersContainer) {
    recitersContainer.innerHTML = customReciters.length
      ? customReciters
          .map(
            (r) => `
          <div class="admin-row">
            <span>${escapeHtml(r.name)} (${escapeHtml(r.style || "")})</span>
            <button class="btn-danger" data-del-reciter="${r.docId}">حذف</button>
          </div>`
          )
          .join("")
      : `<p class="muted">لا يوجد قراء مضافون من لوحة التحكم بعد.</p>`;

    recitersContainer.querySelectorAll("[data-del-reciter]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!(await window.appConfirm("هل تريد حذف هذا القارئ؟", "حذف قارئ", "حذف"))) return;
        await deleteCustomReciter(btn.dataset.delReciter);
        showToast("تم حذف القارئ.");
        await renderAdminLists(showToast, onContentUpdated);
        await onContentUpdated();
        populateAdminReciterSelects();
      });
    });
  }
}

function drawManageContentLists(showToast, onContentUpdated) {
  const q = (document.getElementById("adminContentSearch")?.value || "").trim().toLowerCase();
  const kList = cachedKhashia.filter((x) => !q || (x.title + " " + (x.reciter || "")).toLowerCase().includes(q));
  const rList = cachedReels.filter((x) => !q || (x.title + " " + (x.reciter || "")).toLowerCase().includes(q));

  const khashiaContainer = document.getElementById("adminKhashiaList");
  const reelsContainer = document.getElementById("adminReelsList");

  if (khashiaContainer) {
    khashiaContainer.innerHTML = kList.length
      ? kList
          .map(
            (item) => `
          <div class="admin-row">
            <div style="min-width:0; flex:1;">
              <strong>${escapeHtml(item.title)}</strong>
              <div class="surah-meta">${escapeHtml(item.reciter || item.subtitle || "")}</div>
            </div>
            <div style="display:flex; gap:6px; flex-shrink:0;">
              <button class="chip-btn" data-edit-khashia="${item.id}">تعديل</button>
              <button class="btn-danger" data-del-khashia="${item.id}">حذف</button>
            </div>
          </div>`
          )
          .join("")
      : `<p class="muted">لا توجد تلاوات مطابقة.</p>`;

    khashiaContainer.querySelectorAll("[data-edit-khashia]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const item = cachedKhashia.find((x) => x.id === btn.dataset.editKhashia);
        if (!item) return;
        const newTitle = prompt("تعديل عنوان التلاوة:", item.title);
        if (newTitle === null || !newTitle.trim()) return;
        const newSub = prompt("تعديل الوصف:", item.subtitle || "");
        await updateKhashiaItem(item.id, {
          title: newTitle.trim(),
          subtitle: newSub !== null ? newSub.trim() : item.subtitle
        });
        showToast("تم تحديث التلاوة ✓");
        await renderAdminLists(showToast, onContentUpdated);
        await onContentUpdated();
      });
    });

    khashiaContainer.querySelectorAll("[data-del-khashia]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!(await window.appConfirm("هل تريد حذف هذه التلاوة؟", "حذف التلاوة", "حذف"))) return;
        await deleteKhashiaItem(btn.dataset.delKhashia);
        showToast("تم حذف التلاوة.");
        await renderAdminLists(showToast, onContentUpdated);
        await onContentUpdated();
      });
    });
  }

  if (reelsContainer) {
    reelsContainer.innerHTML = rList.length
      ? rList
          .map(
            (item) => `
          <div class="admin-row">
            <div style="min-width:0; flex:1;">
              <strong>${escapeHtml(item.title)}</strong>
              <div class="surah-meta">${escapeHtml(item.reciter || "")} • ❤ ${item.hearts || 0} • 💬 ${item.commentsCount || 0}</div>
            </div>
            <div style="display:flex; gap:6px; flex-shrink:0;">
              <button class="chip-btn" data-edit-reel="${item.id}">تعديل</button>
              <button class="btn-danger" data-del-reel="${item.id}">حذف</button>
            </div>
          </div>`
          )
          .join("")
      : `<p class="muted">لا توجد فيديوهات ريلز مطابقة.</p>`;

    reelsContainer.querySelectorAll("[data-edit-reel]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const item = cachedReels.find((x) => x.id === btn.dataset.editReel);
        if (!item) return;
        const newTitle = prompt("تعديل عنوان الريلز:", item.title);
        if (newTitle === null || !newTitle.trim()) return;
        await updateReelItem(item.id, { title: newTitle.trim() });
        showToast("تم تحديث عنوان الريلز ✓");
        await renderAdminLists(showToast, onContentUpdated);
        await onContentUpdated();
      });
    });

    reelsContainer.querySelectorAll("[data-del-reel]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!(await window.appConfirm("هل تريد حذف هذا الريلز؟", "حذف الريلز", "حذف"))) return;
        await deleteReelItem(btn.dataset.delReel);
        showToast("تم حذف الريلز.");
        await renderAdminLists(showToast, onContentUpdated);
        await onContentUpdated();
      });
    });
  }
}

function escapeHtml(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}


// ================= 7. إدارة سلسلة رمضانيات تلاوات 2027 (القراء والصور + التلاوات) =================
function initRamadanAdminPanel(showToast) {
  const enabledChk = document.getElementById("admRamadanEnabled");
  const headlineInp = document.getElementById("admRamadanHeadline");
  const saveMetaBtn = document.getElementById("admRamadanSaveMetaBtn");

  const recForm = document.getElementById("adminRamadanReciterForm");
  const recListWrap = document.getElementById("admRmRecitersList");
  const recCountEl = document.getElementById("admRmRecCount");
  const recSubmitBtn = document.getElementById("admRmRecSubmitBtn");
  const recCancelBtn = document.getElementById("admRmRecCancelBtn");
  const recProgEl = document.getElementById("admRmRecUploadProg");

  const trackForm = document.getElementById("adminRamadanForm");
  const recSelect = document.getElementById("admRamadanReciterSelect");
  const listWrap = document.getElementById("admRamadanList");
  const countEl = document.getElementById("admRamadanCount");
  const submitBtn = document.getElementById("admRamadanSubmitBtn");
  const cancelBtn = document.getElementById("admRamadanCancelEditBtn");
  const clearTracksBtn = document.getElementById("admRamadanClearTracksBtn");
  const progEl = document.getElementById("admRamadanUploadProg");
  if (!recForm || !trackForm) return;

  let ramadanEnabled = true;
  let ramadanHeadline = DEFAULT_CHANNEL_CONFIG.ramadaniyatHeadline || "انتظروا تلاوات رمضان 2027 (1448 هـ) الحصرية";
  let ramadanReciters = Array.isArray(DEFAULT_CHANNEL_CONFIG.ramadaniyatReciters)
    ? [...DEFAULT_CHANNEL_CONFIG.ramadaniyatReciters]
    : [];
  let ramadanTracks = [];
  let editingRecIndex = -1;
  let editingTrackIndex = -1;

  async function persistAll(msg) {
    await saveChannelConfig({
      ramadaniyatEnabled: ramadanEnabled,
      ramadaniyatHeadline: ramadanHeadline,
      ramadaniyatReciters: ramadanReciters,
      ramadaniyatList: ramadanTracks
    });
    renderAll();
    if (msg) showToast(msg);
  }

  function resetRecForm() {
    editingRecIndex = -1;
    recForm.reset();
    if (recSubmitBtn) recSubmitBtn.textContent = "إضافة القارئ إلى رمضانيات";
    recCancelBtn?.classList.add("hidden");
  }

  function resetTrackForm() {
    editingTrackIndex = -1;
    trackForm.reset();
    document.getElementById("admRamadanDay").value = String(Math.min(30, ramadanTracks.length + 1));
    if (submitBtn) submitBtn.textContent = "إضافة التلاوة للقارئ";
    cancelBtn?.classList.add("hidden");
  }

  function renderAll() {
    if (enabledChk) enabledChk.checked = ramadanEnabled;
    if (headlineInp && document.activeElement !== headlineInp) headlineInp.value = ramadanHeadline;
    if (recCountEl) recCountEl.textContent = String(ramadanReciters.length);
    if (countEl) countEl.textContent = String(ramadanTracks.length);

    // تعبئة قائمة اختيار القارئ
    if (recSelect) {
      const prev = recSelect.value;
      recSelect.innerHTML = ramadanReciters.length
        ? ramadanReciters.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}</option>`).join("")
        : '<option value="">— أضف قارئاً أولاً من القسم 1 —</option>';
      if (prev && ramadanReciters.some((r) => r.id === prev)) recSelect.value = prev;
    }

    // عرض قائمة قراء رمضانيات وصورهم
    if (recListWrap) {
      recListWrap.innerHTML = ramadanReciters.length
        ? ramadanReciters.map((r, idx) => {
            const cnt = ramadanTracks.filter((t) => t.reciterId === r.id || t.reciterName === r.name).length;
            const thumb = r.avatar
              ? `<img src="${escapeHtml(r.avatar)}" alt="" style="width:38px;height:38px;border-radius:50%;object-fit:cover;border:1.5px solid var(--gold);flex-shrink:0;" onerror="this.style.display='none'" />`
              : '<span style="width:38px;height:38px;border-radius:50%;background:rgba(224,190,116,0.16);border:1.5px solid rgba(224,190,116,0.45);display:grid;place-items:center;font-size:13px;color:var(--gold);flex-shrink:0;">🌙</span>';
            return `
              <div class="admin-row">
                <div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">
                  ${thumb}
                  <div style="min-width:0;">
                    <strong>${escapeHtml(r.name)}</strong>
                    <div class="surah-meta">${cnt ? cnt + " تلاوة" : "بدون تلاوات (ستُضاف قريباً)"} ${r.title ? "• " + escapeHtml(r.title) : ""}</div>
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-shrink:0;">
                  <button type="button" class="chip-btn" data-edit-rm-rec="${idx}">تعديل</button>
                  <button type="button" class="btn-danger" data-del-rm-rec="${idx}">حذف</button>
                </div>
              </div>`;
          }).join("")
        : '<p class="muted">لا يوجد قراء مضافون بعد في رمضانيات.</p>';

      recListWrap.querySelectorAll("[data-edit-rm-rec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.editRmRec);
          const r = ramadanReciters[idx];
          if (!r) return;
          editingRecIndex = idx;
          document.getElementById("admRmRecName").value = r.name || "";
          document.getElementById("admRmRecTitle").value = r.title || "";
          document.getElementById("admRmRecAvatarUrl").value = r.avatar || "";
          recSubmitBtn.textContent = "حفظ تعديل القارئ ✓";
          recCancelBtn?.classList.remove("hidden");
        });
      });

      recListWrap.querySelectorAll("[data-del-rm-rec]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.delRmRec);
          const r = ramadanReciters[idx];
          if (!r) return;
          if (!(await window.appConfirm(`هل تريد حذف القارئ "${r.name}" من رمضانيات؟`, "حذف القارئ", "حذف"))) return;
          ramadanReciters.splice(idx, 1);
          try { await persistAll("تم حذف القارئ من رمضانيات ✓"); }
          catch { showToast("تعذر الحفظ في Firebase."); }
        });
      });
    }

    // عرض قائمة التلاوات المضافة
    if (listWrap) {
      listWrap.innerHTML = ramadanTracks.length
        ? ramadanTracks.map((t, idx) => `
            <div class="admin-row">
              <div style="min-width:0; flex:1;">
                <strong>${escapeHtml(t.reciterName || "قارئ")} — ${escapeHtml(t.surahName || "")}</strong>
                <div class="surah-meta">اليوم ${t.day || t.dayNum || idx + 1} ${t.hijriDate ? "• " + escapeHtml(t.hijriDate) : ""}</div>
              </div>
              <div style="display:flex; gap:6px; flex-shrink:0;">
                <button type="button" class="chip-btn" data-edit-rm-tr="${idx}">تعديل</button>
                <button type="button" class="btn-danger" data-del-rm-tr="${idx}">حذف</button>
              </div>
            </div>`).join("")
        : '<p class="muted">لا توجد تلاوات مضافة حالياً — سيظهر للزوار «ستُضاف قريباً» تحت كل قارئ.</p>';

      listWrap.querySelectorAll("[data-edit-rm-tr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.editRmTr);
          const t = ramadanTracks[idx];
          if (!t) return;
          editingTrackIndex = idx;
          if (recSelect && t.reciterId) recSelect.value = t.reciterId;
          document.getElementById("admRamadanDay").value = String(t.day || t.dayNum || 1);
          document.getElementById("admRamadanSurah").value = t.surahName || "";
          document.getElementById("admRamadanHijri").value = t.hijriDate || "";
          document.getElementById("admRamadanNote").value = t.note || "";
          document.getElementById("admRamadanAudioUrl").value = t.audioUrl || "";
          submitBtn.textContent = "حفظ تعديل التلاوة ✓";
          cancelBtn?.classList.remove("hidden");
        });
      });

      listWrap.querySelectorAll("[data-del-rm-tr]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.delRmTr);
          const t = ramadanTracks[idx];
          if (!t) return;
          if (!(await window.appConfirm(`هل تريد حذف "${t.surahName}"؟`, "حذف التلاوة", "حذف"))) return;
          ramadanTracks.splice(idx, 1);
          try { await persistAll("تم حذف التلاوة ✓"); }
          catch { showToast("تعذر الحفظ في Firebase."); }
        });
      });
    }
  }

  enabledChk?.addEventListener("change", async () => {
    ramadanEnabled = enabledChk.checked;
    try { await persistAll(ramadanEnabled ? "تم تفعيل رمضانيات للجميع ✓" : "تم إخفاء رمضانيات مؤقتاً."); }
    catch { showToast("تعذر الحفظ في Firebase."); }
  });

  saveMetaBtn?.addEventListener("click", async () => {
    ramadanHeadline = headlineInp?.value.trim() || "انتظروا تلاوات رمضان 2027 (1448 هـ) الحصرية";
    try { await persistAll("تم حفظ عنوان موسم رمضانيات 2027 ✓"); }
    catch { showToast("تعذر الحفظ في Firebase."); }
  });

  recCancelBtn?.addEventListener("click", resetRecForm);
  cancelBtn?.addEventListener("click", resetTrackForm);

  clearTracksBtn?.addEventListener("click", async () => {
    if (!(await window.appConfirm("سيتم مسح التلاوات الحالية مع الإبقاء على القراء وصورهم ليظهر تحت كل قارئ «ستُضاف قريباً» لموسم 2027. هل تريد المتابعة؟", "تفريغ التلاوات", "تأكيد"))) return;
    ramadanTracks = [];
    try { await persistAll("تم تفعيل وضع «ستُضاف قريباً» لكل القراء ✓"); resetTrackForm(); }
    catch { showToast("تعذر الحفظ في Firebase."); }
  });

  // حفظ / رفع صورة قارئ في رمضانيات
  recForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("admRmRecName").value.trim();
    const title = document.getElementById("admRmRecTitle").value.trim() || "تلاوات رمضانية حصرية • موسم 2027";
    let avatar = document.getElementById("admRmRecAvatarUrl").value.trim();
    const avatarFile = document.getElementById("admRmRecAvatarFile").files?.[0];
    if (!name) return showToast("أدخل اسم القارئ.");

    recSubmitBtn.disabled = true;
    try {
      if (avatarFile) {
        recProgEl?.classList.remove("hidden");
        avatar = await uploadToCloudinary(avatarFile, "image", (pct) => {
          if (recProgEl) recProgEl.textContent = `جاري رفع صورة القارئ ${pct}%...`;
        });
      }
      const recObj = {
        id: editingRecIndex >= 0 ? ramadanReciters[editingRecIndex].id : "rm_rec_" + Date.now(),
        name,
        title,
        avatar
      };
      if (editingRecIndex >= 0) {
        ramadanReciters[editingRecIndex] = recObj;
        await persistAll("تم حفظ تعديل القارئ وصورته ✓");
      } else {
        ramadanReciters.push(recObj);
        await persistAll("تمت إضافة القارئ إلى رمضانيات 2027 ✓");
      }
      resetRecForm();
    } catch (err) {
      showToast(err?.message || "تعذر حفظ القارئ.");
    } finally {
      recSubmitBtn.disabled = false;
      recProgEl?.classList.add("hidden");
    }
  });

  // حفظ / رفع تلاوة تحت قارئ محدد
  trackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const recId = recSelect?.value || "";
    const recObj = ramadanReciters.find((r) => r.id === recId);
    if (!recObj) return showToast("أضف قارئاً أولاً ثم اختره من القائمة.");

    const day = Math.max(1, Math.min(30, Number(document.getElementById("admRamadanDay").value) || 1));
    const surahName = document.getElementById("admRamadanSurah").value.trim();
    const hijriDate = document.getElementById("admRamadanHijri").value.trim() || (day + " رمضان 1448 هـ");
    const note = document.getElementById("admRamadanNote").value.trim();
    let audioUrl = document.getElementById("admRamadanAudioUrl").value.trim();
    const audioFile = document.getElementById("admRamadanAudioFile").files?.[0];
    if (!surahName) return showToast("أدخل اسم السورة أو التلاوة.");
    if (!audioUrl && !audioFile) return showToast("أدخل رابط MP3 أو ارفع ملفاً صوتياً.");

    submitBtn.disabled = true;
    try {
      if (audioFile) {
        progEl?.classList.remove("hidden");
        audioUrl = await uploadToCloudinary(audioFile, "auto", (pct) => {
          if (progEl) progEl.textContent = `جاري رفع الصوت ${pct}%...`;
        });
      }
      const trObj = {
        id: editingTrackIndex >= 0 ? ramadanTracks[editingTrackIndex].id : "rm_tr_" + Date.now(),
        day,
        dayNum: day,
        reciterId: recObj.id,
        reciterName: recObj.name,
        surahName,
        hijriDate,
        note,
        audioUrl
      };
      if (editingTrackIndex >= 0) {
        ramadanTracks[editingTrackIndex] = trObj;
        await persistAll("تم تحديث التلاوة ✓");
      } else {
        ramadanTracks.push(trObj);
        await persistAll("تمت إضافة التلاوة تحت القارئ " + recObj.name + " ✓");
      }
      resetTrackForm();
    } catch (err) {
      showToast(err?.message || "تعذر حفظ التلاوة.");
    } finally {
      submitBtn.disabled = false;
      progEl?.classList.add("hidden");
    }
  });

  try {
    subscribeChannelConfig((cfg) => {
      if (typeof cfg?.ramadaniyatEnabled === "boolean") ramadanEnabled = cfg.ramadaniyatEnabled;
      if (cfg?.ramadaniyatHeadline) ramadanHeadline = cfg.ramadaniyatHeadline;
      if (Array.isArray(cfg?.ramadaniyatReciters)) ramadanReciters = cfg.ramadaniyatReciters;
      if (Array.isArray(cfg?.ramadaniyatList)) ramadanTracks = cfg.ramadaniyatList;
      renderAll();
    });
  } catch {
    renderAll();
  }
}
