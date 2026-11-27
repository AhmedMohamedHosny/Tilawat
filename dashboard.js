// dashboard.js
import {
  addKhashiaItem,
  deleteKhashiaItem,
  addReelItem,
  deleteReelItem,
  fetchKhashiaList,
  fetchReelsList
} from "./firebase.js";

// استبدل القيم التالية ببيانات حسابك في Cloudinary (Unsigned Upload Preset)
const CLOUDINARY_CLOUD_NAME = "ng39glhi";
const CLOUDINARY_UPLOAD_PRESET = "tilawat";

let dashboardInitialized = false;

/**
 * رفع ملف إلى Cloudinary مع تتبع نسبة التقدم
 * resourceType: "image" للصور | "video" للفيديوهات والملفات الصوتية (Cloudinary يتعامل مع الصوت كـ video)
 */
function uploadToCloudinary(file, resourceType = "auto", onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    if (
      CLOUDINARY_CLOUD_NAME === "YOUR_CLOUD_NAME" ||
      CLOUDINARY_UPLOAD_PRESET === "YOUR_UNSIGNED_UPLOAD_PRESET"
    ) {
      reject(new Error("يرجى ضبط CLOUDINARY_CLOUD_NAME و CLOUDINARY_UPLOAD_PRESET في ملف dashboard.js"));
      return;
    }

    const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;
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
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText);
        resolve(res.secure_url);
      } else {
        reject(new Error("فشل الرفع على Cloudinary تأكد من إعدادات Upload Preset."));
      }
    };

    xhr.onerror = () => reject(new Error("حدث خطأ في الاتصال بـ Cloudinary."));
    xhr.send(formData);
  });
}

export function initDashboard({ showToast, onContentUpdated }) {
  if (dashboardInitialized) {
    renderAdminLists(showToast, onContentUpdated);
    return;
  }
  dashboardInitialized = true;

  // --- 1) نموذج إضافة تلاوة خاشعة ---
  const khashiaForm = document.getElementById("khashiaForm");
  const khashiaSubmitBtn = document.getElementById("khashiaSubmitBtn");
  const kProgWrap = document.getElementById("khashiaProgressWrap");
  const kProgBar = document.getElementById("khashiaProgressBar");
  const kProgText = document.getElementById("khashiaProgressText");

  khashiaForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("khashiaTitle").value.trim();
    const subtitle = document.getElementById("khashiaSubtitle").value.trim();
    const imageFile = document.getElementById("khashiaImageFile").files[0];
    const audioFile = document.getElementById("khashiaAudioFile").files[0];
    const audioUrlInput = document.getElementById("khashiaAudioUrl").value.trim();

    if (!imageFile) return showToast("اختر صورة الغلاف أولاً.");
    if (!audioFile && !audioUrlInput) return showToast("ارفع ملف صوت أو ضع رابط صوت مباشر.");

    try {
      khashiaSubmitBtn.disabled = true;
      kProgWrap.classList.remove("hidden");
      kProgText.textContent = "جاري رفع الصورة...";

      const coverUrl = await uploadToCloudinary(imageFile, "image", (p) => {
        kProgBar.style.width = `${Math.round(p / 2)}%`;
        kProgText.textContent = `الصورة ${p}%`;
      });

      let finalAudioUrl = audioUrlInput;
      if (audioFile) {
        kProgText.textContent = "جاري رفع الصوت...";
        finalAudioUrl = await uploadToCloudinary(audioFile, "video", (p) => {
          kProgBar.style.width = `${50 + Math.round(p / 2)}%`;
          kProgText.textContent = `الصوت ${p}%`;
        });
      }

const reciterName = document.getElementById("khashiaReciter").value;
      await addKhashiaItem({
        title,
        subtitle: subtitle ? `${reciterName} • ${subtitle}` : reciterName,
        reciter: reciterName,
        coverUrl,
        audioUrl: finalAudioUrl
      });

      khashiaForm.reset();
      showToast("تم نشر التلاوة الخاشعة بنجاح.");
      await renderAdminLists(showToast, onContentUpdated);
      await onContentUpdated();
    } catch (err) {
      showToast(err.message || "تعذر نشر التلاوة.");
    } finally {
      khashiaSubmitBtn.disabled = false;
      kProgWrap.classList.add("hidden");
      kProgBar.style.width = "0%";
    }
  });

  // --- 2) نموذج إضافة ريلز ---
  const reelForm = document.getElementById("reelForm");
  const reelSubmitBtn = document.getElementById("reelSubmitBtn");
  const rProgWrap = document.getElementById("reelProgressWrap");
  const rProgBar = document.getElementById("reelProgressBar");
  const rProgText = document.getElementById("reelProgressText");

reelForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("reelTitle").value.trim();
    const reciter = document.getElementById("reelReciter") ? document.getElementById("reelReciter").value : "الشيخ ياسر الدوسري";
    const videoFile = document.getElementById("reelVideoFile").files[0];

    if (!videoFile) return showToast("اختر ملف الفيديو أولاً.");

    try {
      reelSubmitBtn.disabled = true;
      rProgWrap.classList.remove("hidden");

      const videoUrl = await uploadToCloudinary(videoFile, "video", (p) => {
        rProgBar.style.width = `${p}%`;
        rProgText.textContent = `جاري رفع الفيديو ${p}%`;
      });

      await addReelItem({ title, reciter, videoUrl });

      reelForm.reset();
      showToast("تم رفع ونشر الريلز بنجاح.");
      await renderAdminLists(showToast, onContentUpdated);
      await onContentUpdated();
    } catch (err) {
      showToast(err.message || "تعذر رفع الفيديو.");
    } finally {
      reelSubmitBtn.disabled = false;
      rProgWrap.classList.add("hidden");
      rProgBar.style.width = "0%";
    }
  });

  renderAdminLists(showToast, onContentUpdated);
}

async function renderAdminLists(showToast, onContentUpdated) {
  const khashiaContainer = document.getElementById("adminKhashiaList");
  const reelsContainer = document.getElementById("adminReelsList");

  const [khashiaItems, reelItems] = await Promise.all([
    fetchKhashiaList(),
    fetchReelsList()
  ]);

  khashiaContainer.innerHTML = khashiaItems.length
    ? khashiaItems
        .map(
          (item) => `
        <div class="admin-row">
          <span>${escapeHtml(item.title)}</span>
          <button class="btn-danger" data-del-khashia="${item.id}">حذف</button>
        </div>`
        )
        .join("")
    : `<p class="muted">لا توجد تلاوات مضافة بعد.</p>`;

  reelsContainer.innerHTML = reelItems.length
    ? reelItems
        .map(
          (item) => `
        <div class="admin-row">
          <span>${escapeHtml(item.title)}</span>
          <button class="btn-danger" data-del-reel="${item.id}">حذف</button>
        </div>`
        )
        .join("")
    : `<p class="muted">لا توجد فيديوهات ريلز بعد.</p>`;

  khashiaContainer.querySelectorAll("[data-del-khashia]").forEach((btn) => {
    btn.addEventListener("click", async () => {
     if (!(await window.appConfirm("هل تريد حذف هذه التلاوة؟", "حذف التلاوة", "حذف"))) return;
      await deleteKhashiaItem(btn.dataset.delKhashia);
      showToast("تم حذف التلاوة.");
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

function escapeHtml(str = "") {
  return str.replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[m]));
}
