const fs = require("fs");

function patchFile(filePath, mutator) {
  let content = fs.readFileSync(filePath, "utf8");
  const updated = mutator(content);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. إضافة تبويب "إدارة رمضانيات" + زر لوحة قناة البث في index.html
// ============================================================================
patchFile("index.html", (html) => {
  if (!html.includes('data-atab="ramadaniyat-admin"')) {
    const navAnchor = '<button class="lib-sub-btn" data-atab="site-banner">شريط التنبيهات</button>';
    if (!html.includes(navAnchor)) throw new Error("لم يتم العثور على زر site-banner في index.html");
    html = html.replace(
      navAnchor,
      navAnchor +
        '\n        <button class="lib-sub-btn" data-atab="ramadaniyat-admin">إدارة رمضانيات</button>' +
        '\n        <a class="lib-sub-btn" href="channel-admin.html" style="text-decoration:none;">لوحة قناة البث ↗</a>'
    );
  }

  if (!html.includes('id="apane-ramadaniyat-admin"')) {
    const paneAnchor = /(<\/section>\s*<section class="tab-section" id="tab-ramadaniyat">)/;
    if (!paneAnchor.test(html)) throw new Error("لم يتم العثور على موضع نهاية لوحة المشرف في index.html");

    const ramadanPaneHtml = `      <!-- 7. إدارة سلسلة رمضانيات تلاوات -->
      <div class="admin-pane hidden" id="apane-ramadaniyat-admin">
        <div class="admin-two-col" style="align-items:start;">
          <div class="card">
            <h3>إضافة / تعديل تلاوة في رمضانيات</h3>
            <p class="muted" style="margin-bottom:14px;">أي إضافة أو تعديل هنا يُحفظ مباشرة في Firebase ويظهر فوراً لكل المستخدمين في تبويب «رمضانيات» وعلى قناة تلاوات.</p>
            <form id="adminRamadanForm" class="form-stack">
              <label class="sleep-toggle">
                <input type="checkbox" id="admRamadanEnabled" checked />
                <span>تفعيل إظهار سلسلة «رمضانيات تلاوات» للمستخدمين</span>
              </label>

              <div class="admin-two-col">
                <label class="field">
                  <span>رقم اليوم (1 - 30)</span>
                  <input type="number" id="admRamadanDay" min="1" max="30" value="1" required />
                </label>
                <label class="field">
                  <span>التصنيف</span>
                  <select id="admRamadanCategory" class="input-select">
                    <option value="heritage">دولة التلاوة والتراث</option>
                    <option value="khashia">تلاوات خاشعة</option>
                    <option value="taraweeh">أجواء التراويح والحرمين</option>
                    <option value="last10">العشر الأواخر</option>
                  </select>
                </label>
              </div>

              <div class="admin-two-col">
                <label class="field">
                  <span>التاريخ الهجري</span>
                  <input type="text" id="admRamadanHijri" placeholder="مثال: 1 رمضان 1448 هـ" />
                </label>
                <label class="field">
                  <span>التاريخ الميلادي</span>
                  <input type="text" id="admRamadanGreg" placeholder="مثال: الخميس 18 فبراير 2027" />
                </label>
              </div>

              <div class="admin-two-col">
                <label class="field">
                  <span>اسم القارئ</span>
                  <input type="text" id="admRamadanReciter" placeholder="مثال: الشيخ محمد رفعت" required />
                </label>
                <label class="field">
                  <span>اسم السورة / التلاوة</span>
                  <input type="text" id="admRamadanSurah" placeholder="مثال: سورة مريم" required />
                </label>
              </div>

              <div class="admin-two-col">
                <label class="field">
                  <span>موعد النشر</span>
                  <input type="text" id="admRamadanTime" value="05:30 م" placeholder="مثال: 05:30 م" />
                </label>
                <label class="field">
                  <span>وصف أو ملاحظة مختصرة</span>
                  <input type="text" id="admRamadanNote" placeholder="مثال: تلاوة نادرة خاشعة..." />
                </label>
              </div>

              <label class="field">
                <span>رابط الصوت المباشر (MP3) — أو ارفع ملفاً من جهازك بالأسفل</span>
                <input type="url" id="admRamadanAudioUrl" placeholder="https://server14.mp3quran.net/..." style="direction:ltr;" />
              </label>

              <label class="field">
                <span>أو رفع ملف صوتي MP3 مباشرة (Cloudinary)</span>
                <input type="file" id="admRamadanAudioFile" accept="audio/*" />
              </label>

              <div id="admRamadanUploadProg" class="hidden" style="font-size:12px; color:var(--gold); font-weight:700;">جاري الرفع 0%...</div>

              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="submit" class="btn-primary" id="admRamadanSubmitBtn">حفظ وإضافة التلاوة للجميع</button>
                <button type="button" class="chip-btn hidden" id="admRamadanCancelEditBtn">إلغاء التعديل</button>
              </div>
            </form>
          </div>

          <div class="card">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
              <h3 style="margin:0;">جدول تلاوات رمضان الحالية (<span id="admRamadanCount">0</span>)</h3>
              <button type="button" class="chip-btn" id="admRamadanRestoreBtn">استعادة الـ 15 الافتراضية</button>
            </div>
            <div id="admRamadanList" class="admin-list"></div>
          </div>
        </div>
      </div>
    `;

    html = html.replace(paneAnchor, ramadanPaneHtml + "$1");
  }

  return html;
});

// ============================================================================
// 2. برمجة لوحة إدارة رمضانيات داخل js/core/dashboard.js (رفع + تعديل + حذف + حفظ Firebase)
// ============================================================================
patchFile("js/core/dashboard.js", (code) => {
  if (!code.includes("../channel/channel-core.js")) {
    const impAnchor = '} from "./firebase.js";';
    if (!code.includes(impAnchor)) throw new Error("لم يتم العثور على استيراد firebase.js في dashboard.js");
    code = code.replace(
      impAnchor,
      impAnchor +
        '\nimport { DEFAULT_CHANNEL_CONFIG, subscribeChannelConfig, saveChannelConfig } from "../channel/channel-core.js";'
    );
  }

  if (!code.includes("initRamadanAdminPanel(showToast)")) {
    const initEndAnchor = /renderAdminLists\(showToast,\s*onContentUpdated\);\s*\}/;
    if (!initEndAnchor.test(code)) throw new Error("لم يتم العثور على نهاية initDashboard في dashboard.js");
    code = code.replace(
      initEndAnchor,
      "initRamadanAdminPanel(showToast);\n  renderAdminLists(showToast, onContentUpdated);\n}"
    );
  }

  if (!code.includes("function initRamadanAdminPanel(")) {
    const ramadanAdminJs = `

// ================= 7. إدارة سلسلة رمضانيات تلاوات (من لوحة المشرف مباشرة) =================
function initRamadanAdminPanel(showToast) {
  const form = document.getElementById("adminRamadanForm");
  const listWrap = document.getElementById("admRamadanList");
  const countEl = document.getElementById("admRamadanCount");
  const enabledChk = document.getElementById("admRamadanEnabled");
  const submitBtn = document.getElementById("admRamadanSubmitBtn");
  const cancelBtn = document.getElementById("admRamadanCancelEditBtn");
  const restoreBtn = document.getElementById("admRamadanRestoreBtn");
  const progEl = document.getElementById("admRamadanUploadProg");
  if (!form || !listWrap) return;

  let ramadanEnabled = true;
  let ramadanItems = Array.isArray(DEFAULT_CHANNEL_CONFIG.ramadaniyatList)
    ? [...DEFAULT_CHANNEL_CONFIG.ramadaniyatList]
    : [];
  let editingIndex = -1;

  function normItem(raw, idx) {
    const d = Number(raw.day || raw.dayNum || idx + 1);
    return {
      id: raw.id || "ramadan_" + Date.now() + "_" + idx,
      day: d,
      dayNum: d,
      category: raw.category || "heritage",
      hijriDate: raw.hijriDate || (d + " رمضان 1448 هـ"),
      gregDate: raw.gregDate || raw.gregorianDate || "",
      gregorianDate: raw.gregorianDate || raw.gregDate || "",
      releaseTime: raw.releaseTime || "05:30 م",
      reciterName: raw.reciterName || "",
      surahName: raw.surahName || "",
      note: raw.note || "",
      audioUrl: raw.audioUrl || ""
    };
  }

  function resetFormMode() {
    editingIndex = -1;
    form.reset();
    if (enabledChk) enabledChk.checked = ramadanEnabled;
    document.getElementById("admRamadanDay").value = String(Math.min(30, ramadanItems.length + 1));
    document.getElementById("admRamadanTime").value = "05:30 م";
    submitBtn.textContent = "حفظ وإضافة التلاوة للجميع";
    cancelBtn?.classList.add("hidden");
  }

  async function persistRamadan(msg) {
    const sorted = ramadanItems.map(normItem).sort((a, b) => a.day - b.day);
    ramadanItems = sorted;
    await saveChannelConfig({
      ramadaniyatEnabled: ramadanEnabled,
      ramadaniyatList: sorted
    });
    renderList();
    if (msg) showToast(msg);
  }

  function renderList() {
    if (countEl) countEl.textContent = String(ramadanItems.length);
    if (enabledChk) enabledChk.checked = ramadanEnabled;
    if (!ramadanItems.length) {
      listWrap.innerHTML = '<p class="muted">لا توجد تلاوات مضافة في جدول رمضان حالياً.</p>';
      return;
    }

    listWrap.innerHTML = ramadanItems
      .map((item, idx) => \`
        <div class="admin-row">
          <div style="min-width:0; flex:1;">
            <strong>اليوم \${item.day || item.dayNum || idx + 1} — \${escapeHtml(item.reciterName)}</strong>
            <div class="surah-meta">\${escapeHtml(item.surahName)} • \${escapeHtml(item.hijriDate || "")}</div>
          </div>
          <div style="display:flex; gap:6px; flex-shrink:0;">
            <button type="button" class="chip-btn" data-edit-rm="\${idx}">تعديل</button>
            <button type="button" class="btn-danger" data-del-rm="\${idx}">حذف</button>
          </div>
        </div>\`)
      .join("");

    listWrap.querySelectorAll("[data-edit-rm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.editRm);
        const it = ramadanItems[idx];
        if (!it) return;
        editingIndex = idx;
        document.getElementById("admRamadanDay").value = String(it.day || it.dayNum || idx + 1);
        document.getElementById("admRamadanCategory").value = it.category || "heritage";
        document.getElementById("admRamadanHijri").value = it.hijriDate || "";
        document.getElementById("admRamadanGreg").value = it.gregorianDate || it.gregDate || "";
        document.getElementById("admRamadanReciter").value = it.reciterName || "";
        document.getElementById("admRamadanSurah").value = it.surahName || "";
        document.getElementById("admRamadanTime").value = it.releaseTime || "05:30 م";
        document.getElementById("admRamadanNote").value = it.note || "";
        document.getElementById("admRamadanAudioUrl").value = it.audioUrl || "";
        submitBtn.textContent = "حفظ تعديل التلاوة ✓";
        cancelBtn?.classList.remove("hidden");
        form.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    listWrap.querySelectorAll("[data-del-rm]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.dataset.delRm);
        const it = ramadanItems[idx];
        if (!it) return;
        if (!(await window.appConfirm(\`هل تريد حذف تلاوة "\${it.reciterName} — \${it.surahName}" من رمضانيات؟\`, "حذف التلاوة", "حذف"))) return;
        ramadanItems.splice(idx, 1);
        try {
          await persistRamadan("تم حذف التلاوة من رمضانيات ✓");
        } catch {
          showToast("تعذر الحفظ في Firebase — تأكد من صلاحية المشرف.");
        }
      });
    });
  }

  enabledChk?.addEventListener("change", async () => {
    ramadanEnabled = enabledChk.checked;
    try {
      await persistRamadan(ramadanEnabled ? "تم تفعيل رمضانيات للجميع ✓" : "تم إخفاء رمضانيات مؤقتاً.");
    } catch {
      showToast("تعذر تحديث حالة رمضانيات في Firebase.");
    }
  });

  cancelBtn?.addEventListener("click", resetFormMode);

  restoreBtn?.addEventListener("click", async () => {
    if (!(await window.appConfirm("هل تريد استعادة الـ 15 تلاوة الرمضانية الافتراضية وحفظها للجميع؟", "استعادة الجدول الافتراضي", "استعادة"))) return;
    ramadanItems = (DEFAULT_CHANNEL_CONFIG.ramadaniyatList || []).map(normItem);
    try {
      await persistRamadan("تمت استعادة الـ 15 تلاوة الرمضانية وحفظها ✓");
      resetFormMode();
    } catch {
      showToast("تعذر الحفظ في Firebase.");
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const day = Math.max(1, Math.min(30, Number(document.getElementById("admRamadanDay").value) || 1));
    const category = document.getElementById("admRamadanCategory").value || "heritage";
    const hijriDate = document.getElementById("admRamadanHijri").value.trim() || (day + " رمضان 1448 هـ");
    const gregDate = document.getElementById("admRamadanGreg").value.trim();
    const reciterName = document.getElementById("admRamadanReciter").value.trim();
    const surahName = document.getElementById("admRamadanSurah").value.trim();
    const releaseTime = document.getElementById("admRamadanTime").value.trim() || "05:30 م";
    const note = document.getElementById("admRamadanNote").value.trim();
    let audioUrl = document.getElementById("admRamadanAudioUrl").value.trim();
    const audioFile = document.getElementById("admRamadanAudioFile").files?.[0];

    if (!reciterName || !surahName) {
      showToast("يرجى إدخال اسم القارئ واسم السورة.");
      return;
    }
    if (!audioUrl && !audioFile) {
      showToast("أدخل رابط صوت MP3 مباشر أو اختر ملفاً صوتياً للرفع.");
      return;
    }

    submitBtn.disabled = true;
    try {
      if (audioFile) {
        progEl?.classList.remove("hidden");
        audioUrl = await uploadToCloudinary(audioFile, "auto", (pct) => {
          if (progEl) progEl.textContent = \`جاري رفع الصوت \${pct}%...\`;
        });
      }

      const itemObj = normItem({
        id: editingIndex >= 0 ? ramadanItems[editingIndex].id : "ramadan_" + Date.now(),
        day,
        dayNum: day,
        category,
        hijriDate,
        gregDate,
        gregorianDate: gregDate,
        releaseTime,
        reciterName,
        surahName,
        note,
        audioUrl
      }, editingIndex >= 0 ? editingIndex : ramadanItems.length);

      if (editingIndex >= 0) {
        ramadanItems[editingIndex] = itemObj;
        await persistRamadan("تم حفظ تعديل التلاوة الرمضانية ✓");
      } else {
        ramadanItems.push(itemObj);
        await persistRamadan("تمت إضافة التلاوة إلى رمضانيات ونشرها للجميع ✓");
      }
      resetFormMode();
    } catch (err) {
      showToast(err?.message || "تعذر حفظ التلاوة — تأكد من الاتصال وصلاحية الحساب.");
    } finally {
      submitBtn.disabled = false;
      progEl?.classList.add("hidden");
    }
  });

  try {
    subscribeChannelConfig((cfg) => {
      if (typeof cfg?.ramadaniyatEnabled === "boolean") ramadanEnabled = cfg.ramadaniyatEnabled;
      if (Array.isArray(cfg?.ramadaniyatList) && cfg.ramadaniyatList.length) {
        const remote = cfg.ramadaniyatList.map(normItem);
        if (remote.length <= 1 && (DEFAULT_CHANNEL_CONFIG.ramadaniyatList || []).length > 1) {
          const seen = new Set(remote.map((x) => x.audioUrl));
          const merged = [...remote];
          DEFAULT_CHANNEL_CONFIG.ramadaniyatList.map(normItem).forEach((b) => {
            if (!seen.has(b.audioUrl)) merged.push(b);
          });
          ramadanItems = merged.sort((a, b) => a.day - b.day);
        } else {
          ramadanItems = remote.sort((a, b) => a.day - b.day);
        }
      }
      renderList();
    });
  } catch {
    renderList();
  }
}
`;
    code = code + ramadanAdminJs;
  }

  return code;
});

// ============================================================================
// 3. ربط وتفعيل القسم 7 (سلسلة رمضانيات) داخل channel-admin.html
// ============================================================================
patchFile("channel-admin.html", (code) => {
  if (code.includes("function renderChannelRamadanList()")) {
    console.log("ℹ️ ربط رمضانيات مضاف مسبقاً في channel-admin.html");
    return code;
  }

  const rePop = /(renderThemeChips\(\);\s*renderRotationChips\(\);\s*\})/;
  if (!rePop.test(code)) throw new Error("لم يتم العثور على نهاية populateFormFromConfig في channel-admin.html");
  code = code.replace(
    rePop,
    `document.getElementById("cfgRamadanEnabled").checked = currentConfig.ramadaniyatEnabled !== false;
      channelRamadanList = Array.isArray(currentConfig.ramadaniyatList) && currentConfig.ramadaniyatList.length
        ? currentConfig.ramadaniyatList.map((x, idx) => ({ ...x, day: Number(x.day || x.dayNum || idx + 1), dayNum: Number(x.dayNum || x.day || idx + 1), gregorianDate: x.gregorianDate || x.gregDate || "", gregDate: x.gregDate || x.gregorianDate || "" }))
        : [...(DEFAULT_CHANNEL_CONFIG.ramadaniyatList || [])];
      renderChannelRamadanList();
      $1`
  );

  const rePayload = /(customCardNotes:\s*document\.getElementById\("cfgCustomCardNotes"\)\.value\s*\.split\("\\n"\)\.map\(\(x\)\s*=>\s*x\.trim\(\)\)\.filter\(Boolean\))(\s*\})/;
  if (!rePayload.test(code)) throw new Error("لم يتم العثور على customCardNotes في readFormPayload داخل channel-admin.html");
  code = code.replace(
    rePayload,
    `$1,
        ramadaniyatEnabled: document.getElementById("cfgRamadanEnabled").checked,
        ramadaniyatList: channelRamadanList$2`
  );

  const reMonitor = /(document\.getElementById\("btnReloadMonitor"\)\.addEventListener)/;
  if (!reMonitor.test(code)) throw new Error("لم يتم العثور على btnReloadMonitor في channel-admin.html");
  const channelRamadanScript = `let channelRamadanList = [...(DEFAULT_CHANNEL_CONFIG.ramadaniyatList || [])];

    function renderChannelRamadanList() {
      const wrap = document.getElementById("ramadanScheduleListWrap");
      if (!wrap) return;
      if (!channelRamadanList.length) {
        wrap.innerHTML = '<div style="font-size:12px; opacity:0.7;">لا توجد تلاوات مضافة حالياً.</div>';
        return;
      }
      wrap.innerHTML = channelRamadanList.map((it, idx) => \`
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:10px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);">
          <div style="min-width:0;">
            <strong style="font-size:12.5px; color:#f4d88c;">اليوم \${it.day || it.dayNum || idx + 1} • \${it.reciterName || ""}</strong>
            <div style="font-size:11.5px; opacity:0.8;">\${it.surahName || ""} — \${it.hijriDate || ""}</div>
          </div>
          <button type="button" class="btn" data-ch-del-rm="\${idx}" style="padding:4px 10px; font-size:11px; background:rgba(239,68,68,0.18); border-color:rgba(239,68,68,0.45); color:#fecaca;">حذف</button>
        </div>
      \`).join("");

      wrap.querySelectorAll("[data-ch-del-rm]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          channelRamadanList.splice(Number(btn.dataset.chDelRm), 1);
          renderChannelRamadanList();
          await publishAllSettings("تم حذف التلاوة من جدول رمضانيات وحفظ التغيير ✓");
        });
      });
    }

    document.getElementById("btnAddRamadanItem")?.addEventListener("click", async () => {
      const day = Math.max(1, Math.min(30, Number(document.getElementById("ramadanDayNum").value) || 1));
      const hijriDate = document.getElementById("ramadanHijri").value.trim() || (day + " رمضان 1448 هـ");
      const gregDate = document.getElementById("ramadanGreg").value.trim();
      const releaseTime = document.getElementById("ramadanTime").value.trim() || "05:30 م";
      const reciterName = document.getElementById("ramadanReciter").value.trim();
      const surahName = document.getElementById("ramadanSurah").value.trim();
      const note = document.getElementById("ramadanNote").value.trim();
      const audioUrl = document.getElementById("ramadanAudioUrl").value.trim();
      if (!reciterName || !surahName || !audioUrl) {
        showToast("أكمل اسم القارئ واسم السورة ورابط MP3 المباشر.");
        return;
      }
      channelRamadanList.push({
        id: "ramadan_" + Date.now(),
        day, dayNum: day, category: "heritage",
        hijriDate, gregDate, gregorianDate: gregDate,
        releaseTime, reciterName, surahName, note, audioUrl
      });
      channelRamadanList.sort((a, b) => (a.day || 0) - (b.day || 0));
      renderChannelRamadanList();
      document.getElementById("ramadanReciter").value = "";
      document.getElementById("ramadanSurah").value = "";
      document.getElementById("ramadanNote").value = "";
      document.getElementById("ramadanAudioUrl").value = "";
      await publishAllSettings("🌙 تمت إضافة التلاوة إلى رمضانيات ونشرها فوراً ✓");
    });

    `;
  code = code.replace(reMonitor, channelRamadanScript + "$1");
  return code;
});

// ============================================================================
// 4. رفع إصدار الكاش إلى v47
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v47"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v47";
  vj.notes = "إضافة تبويب إدارة رمضانيات الكامل في لوحة المشرف (مع رفع Cloudinary) وربط لوحة قناة البث";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تمت إضافة لوحة تحكم رمضانيات الشاملة (v47) بنجاح 100%!");