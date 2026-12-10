// js/core/admin-super-control.js — تبويب المشرف الشامل (مختارات الخشوع + نبض الأمة + حملات الصدقة الجارية + إدارة موسوعة اسأل فقيهاً v90)
(function () {
  "use strict";
  if (window.__TILAWAT_ADMIN_SUPER_V90__) return;
  window.__TILAWAT_ADMIN_SUPER_V90__ = true;

  const FATWA_CATS = [
    ["salah", "الصلاة"],
    ["salah_mistakes", "أخطاء يقع فيها المصلي"],
    ["tahara", "الطهارة"],
    ["siyam", "الصيام"],
    ["zakah", "الزكاة"],
    ["quran", "القرآن والذكر"],
    ["muamalat", "المعاملات"],
    ["hajj", "الحج والعمرة"],
    ["aqeedah", "العقيدة"],
    ["family", "الأسرة والزواج"],
    ["adab", "الآداب والنوازل"]
  ];

  let activeSub = "khashia"; // "khashia" | "pulse" | "sadaqah" | "fatwa"
  let cachedKhashia = [];
  let cachedCampaigns = [];
  let cachedFatwaOverrides = { customFatwas: [], hiddenQuestions: [] };
  let cachedKhashiaCfg = { mode: "auto", pick1: "", pick2: "", hidden: false };
  let cachedPulseCfg = { useCustom: false, hidden: false, dhikr: "", title: "", virtue: "", target: 100000 };
  let unsubs = [];

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function getBridge() {
    return window.__TILAWAT_ADMIN_SUPER_BRIDGE__ || null;
  }
  function getTodayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function getCatLabel(key) {
    const f = FATWA_CATS.find((x) => x[0] === key);
    return f ? f[1] : key;
  }

  function injectAdminStyles() {
    if (document.getElementById("tilawatAdminSuperCss")) return;
    const css = [
      ".asc-wrap { display: flex; flex-direction: column; gap: 16px; }",
      ".asc-tabs { display: flex; gap: 7px; flex-wrap: wrap; padding: 6px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 50%, var(--surface)); border: 1px solid var(--border); }",
      ".asc-tab { flex: 1; min-width: 135px; padding: 9px 12px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.82rem; font-weight: 800; cursor: pointer; transition: all 0.16s ease; }",
      ".asc-tab.active { background: linear-gradient(135deg, #eccd82, #c19442); color: #061b14; }",
      ".asc-pane { display: none; flex-direction: column; gap: 14px; }",
      ".asc-pane.active { display: flex; }",
      ".asc-card { padding: 16px; border-radius: 18px; border: 1px solid color-mix(in srgb, var(--gold, #d4af64) 30%, var(--border)); background: var(--surface); display: flex; flex-direction: column; gap: 12px; }",
      ".asc-card h3 { margin: 0; font-size: 1rem; color: var(--gold, #d4af64); }",
      ".asc-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }",
      ".asc-field { display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 200px; }",
      ".asc-field span { font-size: 0.78rem; font-weight: 700; color: var(--muted); }",
      ".asc-inp { width: 100%; padding: 9px 12px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 65%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.86rem; outline: none; }",
      ".asc-inp:focus { border-color: var(--gold, #d4af64); }",
      ".asc-chk { display: inline-flex; align-items: center; gap: 8px; font-size: 0.84rem; font-weight: 700; cursor: pointer; }",
      ".asc-chk input { width: 17px; height: 17px; accent-color: var(--gold, #d4af64); }",
      ".asc-list { display: flex; flex-direction: column; gap: 8px; max-height: 460px; overflow-y: auto; }",
      ".asc-item { padding: 11px 13px; border-radius: 13px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 42%, var(--surface)); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".asc-item.is-hidden { opacity: 0.62; border-style: dashed; }",
      ".asc-item-info { flex: 1; min-width: 190px; display: flex; flex-direction: column; gap: 3px; }",
      ".asc-item-info strong { font-size: 0.86rem; line-height: 1.5; }",
      ".asc-item-info small { font-size: 0.74rem; color: var(--muted); }",
      ".asc-pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.7rem; font-weight: 800; background: rgba(16,185,129,0.16); color: #34d399; }",
      ".asc-pill.warn { background: rgba(239,68,68,0.16); color: #f87171; }",
      ".asc-pill.gold { background: rgba(224,190,116,0.18); color: #e0be74; }",
      ".asc-btn-del { padding: 6px 12px; border-radius: 9px; border: 1px solid rgba(239,68,68,0.42); background: rgba(239,68,68,0.14); color: #f87171; font-family: inherit; font-size: 0.76rem; font-weight: 800; cursor: pointer; }",
      ".asc-btn-ok { padding: 6px 12px; border-radius: 9px; border: 1px solid rgba(16,185,129,0.45); background: rgba(16,185,129,0.16); color: #34d399; font-family: inherit; font-size: 0.76rem; font-weight: 800; cursor: pointer; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatAdminSuperCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function populateKhashiaSelects() {
    const s1 = document.getElementById("ascKhPick1");
    const s2 = document.getElementById("ascKhPick2");
    if (!s1 || !s2) return;
    const list = cachedKhashia.length ? cachedKhashia : (Array.isArray(window.__TILAWAT_KHASHIA_LIST__) ? window.__TILAWAT_KHASHIA_LIST__ : []);
    const opts = '<option value="">— تلقائي (اختيار عشوائي يومي) —</option>' +
      list.map((k) => '<option value="' + esc(k.id) + '">' + esc((k.reciter || "قارئ") + " — " + (k.title || "تلاوة")) + '</option>').join("");
    s1.innerHTML = opts;
    s2.innerHTML = opts;
    s1.value = cachedKhashiaCfg.pick1 || "";
    s2.value = cachedKhashiaCfg.pick2 || "";
    const modeSel = document.getElementById("ascKhModeSel");
    if (modeSel) modeSel.value = cachedKhashiaCfg.mode === "manual" ? "manual" : "auto";
    const hideChk = document.getElementById("ascKhHideChk");
    if (hideChk) hideChk.checked = Boolean(cachedKhashiaCfg.hidden);
  }

  function syncPulseFormUI() {
    const chkCust = document.getElementById("ascPulseUseCustomChk");
    const chkHide = document.getElementById("ascPulseHideChk");
    const dh = document.getElementById("ascPulseDhikrInp");
    const ti = document.getElementById("ascPulseTitleInp");
    const vi = document.getElementById("ascPulseVirtueInp");
    const tg = document.getElementById("ascPulseTargetInp");
    if (chkCust) chkCust.checked = Boolean(cachedPulseCfg.useCustom);
    if (chkHide) chkHide.checked = Boolean(cachedPulseCfg.hidden);
    if (dh) dh.value = cachedPulseCfg.dhikr || "";
    if (ti) ti.value = cachedPulseCfg.title || "";
    if (vi) vi.value = cachedPulseCfg.virtue || "";
    if (tg) tg.value = String(cachedPulseCfg.target || 100000);
  }

  async function loadAndRenderCampaigns() {
    const listEl = document.getElementById("ascCampaignsList");
    if (!listEl) return;
    const bridge = getBridge();
    if (!bridge || typeof bridge.fetchAllGroupKhatmahs !== "function") {
      listEl.innerHTML = '<p class="muted">جاري تجهيز اتصال قاعدة البيانات...</p>';
      return;
    }
    listEl.innerHTML = '<p class="muted">جاري تحميل حملات الصدقة الجارية والختمات...</p>';
    try {
      cachedCampaigns = await bridge.fetchAllGroupKhatmahs();
      renderCampaignsList();
    } catch {
      listEl.innerHTML = '<p class="muted">تعذر جلب الحملات — تأكد من تسجيل الدخول بحساب المشرف.</p>';
    }
  }

  function renderCampaignsList() {
    const listEl = document.getElementById("ascCampaignsList");
    if (!listEl) return;
    const q = (document.getElementById("ascCampSearchInp")?.value || "").trim().toLowerCase();
    const filtered = cachedCampaigns.filter((c) => {
      if (!q) return true;
      const hay = ((c.deceasedName || "") + " " + (c.title || "") + " " + (c.dhikrText || "") + " " + (c.typeLabel || "")).toLowerCase();
      return hay.includes(q);
    });

    const cntBadge = document.getElementById("ascCampCountBadge");
    if (cntBadge) cntBadge.textContent = String(filtered.length);

    if (!filtered.length) {
      listEl.innerHTML = '<p class="muted" style="text-align:center;padding:14px;">لا توجد حملات صدقة جارية أو ختمات حالياً.</p>';
      return;
    }

    listEl.innerHTML = filtered.map((c) => {
      const isDhikr = c.kind === "dhikr" || Boolean(c.dhikrText);
      const name = c.deceasedName || c.title || "حملة بدون اسم";
      const meta = isDhikr
        ? ((c.typeLabel || "حملة ذكر") + " • العداد: " + Number(c.count || 0).toLocaleString("ar-EG") + " / " + Number(c.target || 10000).toLocaleString("ar-EG"))
        : ("ختمة قرآن جماعية • أنشأها: " + (c.creatorName || "مشارك"));
      return '<div class="asc-item">' +
        '<div class="asc-item-info">' +
          '<div><span class="asc-pill ' + (isDhikr ? "" : "gold") + '">' + (isDhikr ? "ذكر / صلاة على النبي" : "ختمة قرآن") + '</span></div>' +
          '<strong>' + esc(name) + '</strong>' +
          '<small>' + esc(meta) + (c.dhikrText ? (" — «" + esc(c.dhikrText.slice(0, 60)) + "»") : "") + '</small>' +
        '</div>' +
        '<div class="asc-row">' +
          '<button type="button" class="asc-btn-del" data-asc-del-camp="' + esc(c.id) + '">حذف نهائي 🗑️</button>' +
        '</div>' +
      '</div>';
    }).join("");

    listEl.querySelectorAll("[data-asc-del-camp]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.ascDelCamp;
        if (!confirm("هل تريد حذف هذه الحملة نهائياً من السحابة؟")) return;
        const bridge = getBridge();
        btn.disabled = true;
        try {
          await bridge.deleteGroupKhatmahItem(id);
          cachedCampaigns = cachedCampaigns.filter((x) => x.id !== id);
          renderCampaignsList();
          notify("تم حذف الحملة نهائياً بنجاح ✓");
        } catch {
          btn.disabled = false;
          notify("تعذر حذف الحملة — تأكد من صلاحيات المشرف.");
        }
      };
    });
  }

  function renderAdminFatwasList() {
    const listEl = document.getElementById("ascFatwaManageList");
    if (!listEl) return;
    const catFilter = document.getElementById("ascFatwaFilterCat")?.value || "all";
    const q = (document.getElementById("ascFatwaSearchInp")?.value || "").trim().toLowerCase();

    const hiddenSet = new Set(Array.isArray(cachedFatwaOverrides.hiddenQuestions) ? cachedFatwaOverrides.hiddenQuestions : []);
    const customList = Array.isArray(cachedFatwaOverrides.customFatwas) ? cachedFatwaOverrides.customFatwas : [];
    const baseList = Array.isArray(window.TILAWAT_FATWA_BANK_100) ? window.TILAWAT_FATWA_BANK_100 : [];

    const combined = [
      ...customList.map((f, idx) => ({ ...f, _isCustom: true, _cIdx: idx })),
      ...baseList.map((f) => ({ ...f, _isCustom: false }))
    ].filter((f) => {
      if (catFilter !== "all" && f.cat !== catFilter) return false;
      if (q && !(String(f.q || "") + " " + String(f.ruling || "")).toLowerCase().includes(q)) return false;
      return true;
    });

    const cntEl = document.getElementById("ascFatwaTotalBadge");
    if (cntEl) cntEl.textContent = "المعروض: " + combined.length + " | مضاف من المشرف: " + customList.length + " | مخفي: " + hiddenSet.size;

    if (!combined.length) {
      listEl.innerHTML = '<p class="muted" style="text-align:center;padding:12px;">لا توجد أسئلة مطابقة لبحثك.</p>';
      return;
    }

    listEl.innerHTML = combined.slice(0, 80).map((f) => {
      const isHidden = !f._isCustom && hiddenSet.has(f.q);
      return '<div class="asc-item ' + (isHidden ? "is-hidden" : "") + '">' +
        '<div class="asc-item-info">' +
          '<div class="asc-row" style="gap:5px;">' +
            '<span class="asc-pill gold">' + esc(getCatLabel(f.cat)) + '</span>' +
            (f._isCustom ? '<span class="asc-pill">مضاف من المشرف</span>' : '') +
            (isHidden ? '<span class="asc-pill warn">مخفي عن المستخدمين</span>' : '') +
          '</div>' +
          '<strong>' + esc(f.q) + '</strong>' +
          '<small>' + esc(String(f.ruling || "").replace(/\*\*/g, "").slice(0, 110)) + '...</small>' +
        '</div>' +
        '<div>' +
          (f._isCustom
            ? '<button type="button" class="asc-btn-del" data-asc-del-custom-fatwa="' + f._cIdx + '">حذف نهائي</button>'
            : (isHidden
              ? '<button type="button" class="asc-btn-ok" data-asc-toggle-hide="' + esc(f.q) + '">إظهار مجدداً</button>'
              : '<button type="button" class="asc-btn-del" data-asc-toggle-hide="' + esc(f.q) + '">إخفاء / حذف</button>'
            )
          ) +
        '</div>' +
      '</div>';
    }).join("");

    listEl.querySelectorAll("[data-asc-del-custom-fatwa]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("حذف هذه الفتوى المضافة نهائياً؟")) return;
        const idx = Number(btn.dataset.ascDelCustomFatwa);
        const nextCustom = [...(cachedFatwaOverrides.customFatwas || [])];
        nextCustom.splice(idx, 1);
        await persistFatwaOverrides({ ...cachedFatwaOverrides, customFatwas: nextCustom }, "تم حذف الفتوى بنجاح ✓");
      };
    });

    listEl.querySelectorAll("[data-asc-toggle-hide]").forEach((btn) => {
      btn.onclick = async () => {
        const qText = btn.dataset.ascToggleHide;
        const nextHidden = new Set(cachedFatwaOverrides.hiddenQuestions || []);
        let msg = "";
        if (nextHidden.has(qText)) {
          nextHidden.delete(qText);
          msg = "تم إظهار السؤال للمستخدمين مجدداً ✓";
        } else {
          nextHidden.add(qText);
          msg = "تم إخفاء السؤال من «اسأل فقيهاً» للجميع ✓";
        }
        await persistFatwaOverrides({ ...cachedFatwaOverrides, hiddenQuestions: Array.from(nextHidden) }, msg);
      };
    });
  }

  async function persistFatwaOverrides(nextObj, okMsg) {
    const bridge = getBridge();
    if (!bridge || typeof bridge.saveFatwaAdminOverrides !== "function") {
      return notify("تعذر الاتصال بالسحابة.");
    }
    try {
      await bridge.saveFatwaAdminOverrides(nextObj);
      cachedFatwaOverrides = nextObj;
      renderAdminFatwasList();
      notify(okMsg || "تم الحفظ ✓");
    } catch {
      notify("تعذر الحفظ — تأكد من تسجيل الدخول بحساب المشرف.");
    }
  }

  function bindRealtimeAdminSync() {
    const bridge = getBridge();
    if (!bridge) return;
    unsubs.forEach((u) => { try { u(); } catch {} });
    unsubs = [];

    if (typeof bridge.subscribeDailyKhashiaConfig === "function") {
      unsubs.push(bridge.subscribeDailyKhashiaConfig((cfg) => {
        if (cfg) cachedKhashiaCfg = { mode: "auto", pick1: "", pick2: "", hidden: false, ...cfg };
        populateKhashiaSelects();
      }));
    }
    if (typeof bridge.subscribeUmmahPulseConfig === "function") {
      unsubs.push(bridge.subscribeUmmahPulseConfig((cfg) => {
        if (cfg) cachedPulseCfg = { useCustom: false, hidden: false, dhikr: "", title: "", virtue: "", target: 100000, ...cfg };
        syncPulseFormUI();
      }));
    }
    if (typeof bridge.subscribeFatwaAdminOverrides === "function") {
      unsubs.push(bridge.subscribeFatwaAdminOverrides((ov) => {
        cachedFatwaOverrides = {
          customFatwas: Array.isArray(ov?.customFatwas) ? ov.customFatwas : [],
          hiddenQuestions: Array.isArray(ov?.hiddenQuestions) ? ov.hiddenQuestions : []
        };
        renderAdminFatwasList();
      }));
    }
    if (typeof bridge.fetchKhashiaList === "function") {
      bridge.fetchKhashiaList().then((arr) => {
        if (Array.isArray(arr)) {
          cachedKhashia = arr;
          populateKhashiaSelects();
        }
      }).catch(() => {});
    }
  }

  function mountSuperAdminTab() {
    const subNav = document.getElementById("adminSubNav");
    const dashSec = document.getElementById("tab-dashboard");
    if (!subNav || !dashSec) return;
    injectAdminStyles();

    // 1) زر التبويب في شريط لوحة التحكم
    if (!subNav.querySelector('[data-atab="super-control"]')) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lib-sub-btn";
      btn.dataset.atab = "super-control";
      btn.textContent = "التحكم الشامل (الخشوع • النبض • الصدقة • الفتاوى)";
      subNav.insertBefore(btn, subNav.firstChild);
    }

    // 2) محتوى التبويب apane-super-control
    if (!document.getElementById("apane-super-control")) {
      const catOpts = FATWA_CATS.map(([k, l]) => '<option value="' + k + '">' + l + '</option>').join("");
      const pane = document.createElement("div");
      pane.className = "admin-pane hidden";
      pane.id = "apane-super-control";
      pane.innerHTML = [
        '<div class="asc-wrap">',
        '  <div class="asc-tabs" id="ascSubTabs">',
        '    <button type="button" class="asc-tab active" data-asc-sub="khashia">مختارات الخشوع اليومية</button>',
        '    <button type="button" class="asc-tab" data-asc-sub="pulse">نبض الأمة اليومي</button>',
        '    <button type="button" class="asc-tab" data-asc-sub="sadaqah">حملات الصدقة الجارية (<span id="ascCampCountBadge">0</span>)</button>',
        '    <button type="button" class="asc-tab" data-asc-sub="fatwa">إدارة «اسأل فقيهاً»</button>',
        '  </div>',

        // أ) التحكم في مختارات الخشوع اليومية
        '  <div class="asc-pane active" id="ascPane-khashia">',
        '    <div class="asc-card">',
        '      <h3>التحكم في «مختارات الخشوع اليومية» أعلى الرئيسية</h3>',
        '      <p class="muted">يمكنك تثبيت تلاوتين محددتين يظهران لجميع المستخدمين، وإذا تركت الوضع على «تلقائي» يختار النظام تلاوتين عشوائيتين يومياً من تلاواتك الخاشعة.</p>',
        '      <div class="asc-row">',
        '        <label class="asc-field"><span>وضع العرض</span><select id="ascKhModeSel" class="asc-inp"><option value="auto">تلقائي يومي عشوائي (الافتراضي)</option><option value="manual">اختيار يدوي ثابت من المشرف</option></select></label>',
        '      </div>',
        '      <div class="asc-row">',
        '        <label class="asc-field"><span>التلاوة المختارة الأولى</span><select id="ascKhPick1" class="asc-inp"></select></label>',
        '        <label class="asc-field"><span>التلاوة المختارة الثانية</span><select id="ascKhPick2" class="asc-inp"></select></label>',
        '      </div>',
        '      <label class="asc-chk"><input type="checkbox" id="ascKhHideChk" /><span>إخفاء قسم «مختارات الخشوع اليومية» مؤقتاً من الرئيسية</span></label>',
        '      <div class="asc-row">',
        '        <button type="button" class="btn-primary" id="ascSaveKhashiaCfgBtn">حفظ إعدادات مختارات الخشوع ✓</button>',
        '        <button type="button" class="btn-outline" id="ascResetKhashiaAutoBtn">العودة للوضع التلقائي العشوائي</button>',
        '      </div>',
        '    </div>',
        '  </div>',

        // ب) التحكم في نبض الأمة اليومي
        '  <div class="asc-pane" id="ascPane-pulse">',
        '    <div class="asc-card">',
        '      <h3>التحكم الكامل في «نبض الأمة اليومي»</h3>',
        '      <p class="muted">غيّر نص الذكر والهدف والعداد فوراً لجميع المستخدمين حول العالم أو اتركه يتبدل تلقائياً كل يوم.</p>',
        '      <label class="asc-chk"><input type="checkbox" id="ascPulseUseCustomChk" /><span>تفعيل ذكر وهدف مخصص من المشرف (بدلاً من التلقائي اليومي)</span></label>',
        '      <div class="asc-row">',
        '        <label class="asc-field"><span>نص الذكر</span><input type="text" id="ascPulseDhikrInp" class="asc-inp" placeholder="مثال: اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ" /></label>',
        '        <label class="asc-field"><span>وسام / عنوان الهدف</span><input type="text" id="ascPulseTitleInp" class="asc-inp" placeholder="مثال: حملة الجمعة للصلاة على النبي ﷺ" /></label>',
        '      </div>',
        '      <div class="asc-row">',
        '        <label class="asc-field"><span>فضل الذكر (سطر تشجيعي)</span><input type="text" id="ascPulseVirtueInp" class="asc-inp" placeholder="من صلى عليّ واحدة صلى الله عليه بها عشراً" /></label>',
        '        <label class="asc-field"><span>الهدف الرقمي</span><input type="number" id="ascPulseTargetInp" class="asc-inp" min="100" value="100000" /></label>',
        '      </div>',
        '      <label class="asc-chk"><input type="checkbox" id="ascPulseHideChk" /><span>إخفاء قسم «نبض الأمة» من الرئيسية</span></label>',
        '      <div class="asc-row">',
        '        <button type="button" class="btn-primary" id="ascSavePulseCfgBtn">حفظ إعدادات نبض الأمة ✓</button>',
        '        <button type="button" class="btn-outline" id="ascResetPulseAutoBtn">العودة للتلقائي اليومي</button>',
        '      </div>',
        '    </div>',
        '    <div class="asc-card">',
        '      <h3>تعديل أو تصفير عداد نبض الأمة لليوم (' + getTodayKey() + ')</h3>',
        '      <div class="asc-row">',
        '        <input type="number" id="ascPulseSetValInp" class="asc-inp" min="0" placeholder="أدخل القيمة الجديدة للعداد (أو 0 للتصفير)" style="flex:1;" />',
        '        <button type="button" class="btn-primary" id="ascPulseSetCountBtn">تعيين العداد</button>',
        '        <button type="button" class="asc-btn-del" id="ascPulseZeroCountBtn">تصفير العداد (0)</button>',
        '      </div>',
        '    </div>',
        '  </div>',

        // ج) إدارة وحذف حملات الصدقة الجارية والختمات الجماعية
        '  <div class="asc-pane" id="ascPane-sadaqah">',
        '    <div class="asc-card">',
        '      <div class="asc-row" style="justify-content:space-between;">',
        '        <h3>إدارة حملات الصدقة الجارية والختمات الجماعية</h3>',
        '        <button type="button" class="btn-outline" id="ascRefreshCampsBtn">تحديث القائمة ↻</button>',
        '      </div>',
        '      <input type="search" id="ascCampSearchInp" class="asc-inp" placeholder="ابحث باسم المتوفى أو عنوان الحملة أو الذكر..." />',
        '      <div id="ascCampaignsList" class="asc-list"></div>',
        '    </div>',
        '  </div>',

        // د) إدارة موسوعة «اسأل فقيهاً» (إضافة فتوى جديدة + حذف/إخفاء أي سؤال)
        '  <div class="asc-pane" id="ascPane-fatwa">',
        '    <div class="asc-card">',
        '      <h3>إضافة سؤال وفتوى جديدة إلى «اسأل فقيهاً» (تظهر فوراً لجميع المستخدمين)</h3>',
        '      <form id="ascAddFatwaForm" class="asc-wrap" style="gap:10px;">',
        '        <div class="asc-row">',
        '          <label class="asc-field"><span>التبويب / القسم</span><select id="ascNewFatwaCat" class="asc-inp">' + catOpts + '</select></label>',
        '          <label class="asc-field" style="flex:2;"><span>السؤال الفقهي</span><input type="text" id="ascNewFatwaQ" class="asc-inp" required placeholder="مثال: ما حكم ..." /></label>',
        '        </div>',
        '        <label class="asc-field"><span>الحكم الشرعي المختصر</span><textarea id="ascNewFatwaRuling" class="asc-inp" rows="2" required placeholder="خلاصة الحكم بوضوح..."></textarea></label>',
        '        <label class="asc-field"><span>الدليل من الكتاب والسنة</span><textarea id="ascNewFatwaEvidence" class="asc-inp" rows="2" required placeholder="الآية أو الحديث الصحيح وتخريجه..."></textarea></label>',
        '        <label class="asc-field"><span>التفصيل وأقوال أهل العلم (اختياري)</span><textarea id="ascNewFatwaDetail" class="asc-inp" rows="2" placeholder="تفصيل المسألة..."></textarea></label>',
        '        <div class="asc-row">',
        '          <label class="asc-field"><span>المصادر (مفصولة بفاصلة)</span><input type="text" id="ascNewFatwaSources" class="asc-inp" value="إسلام ويب، الإسلام سؤال وجواب، فتاوى ابن باز" /></label>',
        '          <label class="asc-field"><span>كلمات بحث مفتاحية (اختياري)</span><input type="text" id="ascNewFatwaTags" class="asc-inp" placeholder="كلمة1، كلمة2..." /></label>',
        '        </div>',
        '        <button type="submit" class="btn-primary" id="ascAddFatwaSubmitBtn">نشر الفتوى فوراً للجميع ✓</button>',
        '      </form>',
        '    </div>',
        '    <div class="asc-card">',
        '      <h3>التحكم في الأسئلة الموجودة (حذف أو إخفاء / استعادة)</h3>',
        '      <div class="asc-row">',
        '        <select id="ascFatwaFilterCat" class="asc-inp" style="max-width:220px;"><option value="all">جميع الأقسام</option>' + catOpts + '</select>',
        '        <input type="search" id="ascFatwaSearchInp" class="asc-inp" placeholder="ابحث في كل الفتاوى لحذف أو إخفاء أي سؤال..." style="flex:1;" />',
        '      </div>',
        '      <small class="muted" id="ascFatwaTotalBadge">—</small>',
        '      <div id="ascFatwaManageList" class="asc-list"></div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join("\n");
      dashSec.appendChild(pane);
    }

    // ربط تبديل التبويب مع بقية تبويبات لوحة التحكم
    const superBtn = subNav.querySelector('[data-atab="super-control"]');
    if (superBtn && superBtn.dataset.bound !== "1") {
      superBtn.dataset.bound = "1";
      subNav.addEventListener("click", (e) => {
        const b = e.target.closest("[data-atab]");
        if (!b) return;
        const target = b.dataset.atab;
        subNav.querySelectorAll("[data-atab]").forEach((x) => x.classList.toggle("active", x === b));
        dashSec.querySelectorAll(".admin-pane").forEach((p) => {
          const on = p.id === "apane-" + target;
          p.classList.toggle("active", on);
          p.classList.toggle("hidden", !on);
        });
        if (target === "super-control") {
          populateKhashiaSelects();
          syncPulseFormUI();
          renderAdminFatwasList();
          loadAndRenderCampaigns();
        }
      });
    }

    // التبويبات الفرعية الأربعة داخل التحكم الشامل
    document.querySelectorAll("#ascSubTabs [data-asc-sub]").forEach((btn) => {
      btn.onclick = () => {
        activeSub = btn.dataset.ascSub;
        document.querySelectorAll("#ascSubTabs [data-asc-sub]").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll("#apane-super-control .asc-pane").forEach((p) => p.classList.toggle("active", p.id === "ascPane-" + activeSub));
        if (activeSub === "sadaqah") loadAndRenderCampaigns();
        if (activeSub === "fatwa") renderAdminFatwasList();
        if (activeSub === "khashia") populateKhashiaSelects();
      };
    });

    // أحداث حفظ مختارات الخشوع
    document.getElementById("ascSaveKhashiaCfgBtn").onclick = async () => {
      const bridge = getBridge();
      if (!bridge?.saveDailyKhashiaConfig) return notify("تعذر الاتصال بالسحابة.");
      const payload = {
        mode: document.getElementById("ascKhModeSel").value,
        pick1: document.getElementById("ascKhPick1").value,
        pick2: document.getElementById("ascKhPick2").value,
        hidden: document.getElementById("ascKhHideChk").checked
      };
      try {
        await bridge.saveDailyKhashiaConfig(payload);
        notify("تم حفظ إعدادات مختارات الخشوع للجميع ✓");
      } catch { notify("تعذر الحفظ — تأكد من تسجيل الدخول بحساب المشرف."); }
    };
    document.getElementById("ascResetKhashiaAutoBtn").onclick = async () => {
      const bridge = getBridge();
      if (!bridge?.saveDailyKhashiaConfig) return;
      try {
        await bridge.saveDailyKhashiaConfig({ mode: "auto", pick1: "", pick2: "", hidden: false });
        notify("تم التفعيل التلقائي اليومي لمختارات الخشوع ✓");
      } catch { notify("تعذر التحديث."); }
    };

    // أحداث حفظ نبض الأمة والعداد
    document.getElementById("ascSavePulseCfgBtn").onclick = async () => {
      const bridge = getBridge();
      if (!bridge?.saveUmmahPulseConfig) return notify("تعذر الاتصال بالسحابة.");
      const payload = {
        useCustom: document.getElementById("ascPulseUseCustomChk").checked,
        hidden: document.getElementById("ascPulseHideChk").checked,
        dhikr: document.getElementById("ascPulseDhikrInp").value.trim(),
        title: document.getElementById("ascPulseTitleInp").value.trim(),
        virtue: document.getElementById("ascPulseVirtueInp").value.trim(),
        target: Math.max(100, Number(document.getElementById("ascPulseTargetInp").value) || 100000)
      };
      try {
        await bridge.saveUmmahPulseConfig(payload);
        notify("تم حفظ إعدادات نبض الأمة لجميع المستخدمين ✓");
      } catch { notify("تعذر الحفظ — تأكد من صلاحيات المشرف."); }
    };
    document.getElementById("ascResetPulseAutoBtn").onclick = async () => {
      const bridge = getBridge();
      if (!bridge?.saveUmmahPulseConfig) return;
      try {
        await bridge.saveUmmahPulseConfig({ useCustom: false, hidden: false, dhikr: "", title: "", virtue: "", target: 100000 });
        notify("تمت إعادة نبض الأمة للوضع التلقائي اليومي ✓");
      } catch { notify("تعذر التحديث."); }
    };
    document.getElementById("ascPulseSetCountBtn").onclick = async () => {
      const bridge = getBridge();
      const val = Math.max(0, Number(document.getElementById("ascPulseSetValInp").value || 0));
      if (!bridge?.setUmmahPulseCount) return;
      try {
        await bridge.setUmmahPulseCount(getTodayKey(), val, { adminResetAt: Date.now() });
        notify("تم ضبط عداد نبض الأمة اليوم على " + val.toLocaleString("ar-EG") + " ✓");
      } catch { notify("تعذر تعديل العداد."); }
    };
    document.getElementById("ascPulseZeroCountBtn").onclick = async () => {
      if (!confirm("تصفير عداد نبض الأمة لليوم إلى 0؟")) return;
      const bridge = getBridge();
      if (!bridge?.setUmmahPulseCount) return;
      try {
        await bridge.setUmmahPulseCount(getTodayKey(), 0, { adminResetAt: Date.now() });
        document.getElementById("ascPulseSetValInp").value = "0";
        notify("تم تصفير العداد بنجاح ✓");
      } catch { notify("تعذر التصفير."); }
    };

    // أحداث الحملات
    document.getElementById("ascRefreshCampsBtn").onclick = loadAndRenderCampaigns;
    document.getElementById("ascCampSearchInp").oninput = renderCampaignsList;

    // أحداث إدارة الفتاوى
    document.getElementById("ascFatwaFilterCat").onchange = renderAdminFatwasList;
    document.getElementById("ascFatwaSearchInp").oninput = renderAdminFatwasList;
    document.getElementById("ascAddFatwaForm").onsubmit = async (e) => {
      e.preventDefault();
      const cat = document.getElementById("ascNewFatwaCat").value;
      const q = document.getElementById("ascNewFatwaQ").value.trim();
      const ruling = document.getElementById("ascNewFatwaRuling").value.trim();
      const evidence = document.getElementById("ascNewFatwaEvidence").value.trim();
      const detail = document.getElementById("ascNewFatwaDetail").value.trim() || "معتمدة ومراجعة من إدارة منصة تلاوات.";
      const sources = document.getElementById("ascNewFatwaSources").value.split(/[،,•]+/).map((s) => s.trim()).filter(Boolean);
      const rawTags = document.getElementById("ascNewFatwaTags").value.split(/[،,]+/).map((s) => s.trim()).filter(Boolean);
      const tags = rawTags.length ? rawTags : q.split(/\s+/).filter((w) => w.length >= 3).slice(0, 6);
      if (!q || !ruling || !evidence) return notify("أكمل السؤال والحكم والدليل أولاً.");

      const newEntry = {
        cat,
        q,
        tags,
        ruling,
        evidence,
        detail,
        sources: sources.length ? sources : ["إسلام ويب", "الإسلام سؤال وجواب"],
        addedAt: Date.now()
      };
      const nextCustom = [newEntry, ...(cachedFatwaOverrides.customFatwas || [])];
      await persistFatwaOverrides({ ...cachedFatwaOverrides, customFatwas: nextCustom }, "تم نشر الفتوى الجديدة فوراً لجميع المستخدمين ✓");
      e.target.reset();
      document.getElementById("ascNewFatwaSources").value = "إسلام ويب، الإسلام سؤال وجواب، فتاوى ابن باز";
    };

    bindRealtimeAdminSync();
    window.addEventListener("tilawat-khashia-ready", () => {
      populateKhashiaSelects();
      bindRealtimeAdminSync();
    });
    setTimeout(bindRealtimeAdminSync, 1400);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mountSuperAdminTab, 220));
  } else {
    setTimeout(mountSuperAdminTab, 220);
  }
})();
