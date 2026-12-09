// js/core/pro-ux-suite.js — حزمة الميزات الإيمانية وتحسين الـ UI/UX الشامل (v80)
(function () {
  "use strict";
  if (window.__TILAWAT_PRO_UX_V80__) return;
  window.__TILAWAT_PRO_UX_V80__ = true;

  const ASMA_99 = [
    ["الله", "الاسم الأعظم الجامع لصفات الكمال والجلال والجمال"],
    ["الرحمن", "ذو الرحمة الواسعة الشاملة لجميع الخلق في الدنيا"],
    ["الرحيم", "المنعم بالرحمة الخاصة على المؤمنين في الدنيا والآخرة"],
    ["الملك", "المالك لجميع الملك المتصرف في الكون كيف يشاء"],
    ["القدوس", "المنزه عن كل نقص وعيب، الموصوف بكل كمال"],
    ["السلام", "السالم من كل عيب، والمانح للأمان والسكينة لعباده"],
    ["المؤمن", "المصدق لرسله بالآيات، والواهب للأمن لمن آمن به"],
    ["المهيمن", "الرقيب الحافظ المطلع على خفايا القلوب وأعمال العباد"],
    ["العزيز", "القوي الغالب الذي لا يُقهر ولا يُغلب"],
    ["الجبار", "العالي القاهر، وجابر قلوب المنكسرين والمستضعفين"],
    ["المتكبر", "المتعالي عن صفات الخلق، المنفرد بالعظمة والكبرياء"],
    ["الخالق", "المبدع لكل شيء من العدم على غير مثال سابق"],
    ["البارئ", "الموجد للخلق السالم من التفاوت والخلل"],
    ["المصور", "الذي أعطى كل مخلوق صورته وهيئته المميزة بحكمة"],
    ["الغفار", "كثير المغفرة والستر لذنوب عباده التائبين مهما عظمت"],
    ["القهار", "الذي خضعت له الرقاب وذلّت لعظمته جميع المخلوقات"],
    ["الوهاب", "كثير العطاء والمنح بغير عوض ولا مقابل"],
    ["الرزاق", "المتكفل بأرزاق جميع المخلوقات من إنس وجن وطير ودواب"],
    ["الفتاح", "الذي يفتح أبواب الرحمة والرزق والنصر ويحكم بالحق"],
    ["العليم", "المحيط علمه بكل شيء ظاهراً وباطناً، ماضياً وحاضراً ومستقبلاً"],
    ["القابض", "الذي يقبض الأرواح والأرزاق بحكمته وعدله"],
    ["الباسط", "الذي يوسع الرزق والرحمة لمن يشاء من عباده بفضله"],
    ["الخافض", "الذي يخفض الجبارين والمتكبرين وأهل الباطل"],
    ["الرافع", "الذي يرفع أولياءه وأهل الإيمان والعلم درجاتٍ عالية"],
    ["المعز", "الذي يهب العزة والرفعة لمن يشاء من عباده المؤمنين"],
    ["المذل", "الذي يذل من طغى وتكبر وعاند أمره"],
    ["السميع", "الذي يسمع جميع الأصوات على اختلاف اللغات وتعدد الحاجات"],
    ["البصير", "الذي يرى كل شيء دقيقاً كان أو جليلاً في ظلمات البر والبحر"],
    ["الحكم", "الحاكم العدل الذي لا راد لقضائه ولا معقب لحكمه"],
    ["العدل", "المنزه عن الظلم، الذي يضع كل شيء في موضعه الحق"],
    ["اللطيف", "البرّ بعباده، يوصل إليهم الخير والفرج من حيث لا يشعرون"],
    ["الخبير", "العالم ببواطن الأمور وخفايا النفوس وحقائق الأشياء"],
    ["الحليم", "الذي لا يعاجل العصاة بالعقوبة، ويمهلهم ليتوبوا"],
    ["العظيم", "ذو العظمة المطلقة في ذاته وصفاته وأفعاله"],
    ["الغفور", "الساتر للذنوب، المتجاوز عن سيئات التائبين"],
    ["الشكور", "الذي يقبل اليسير من العمل الصالح ويجازي عليه بالكثير"],
    ["العلي", "المرتفع فوق خلقه بذاته وقدره وقهره"],
    ["الكبير", "الأكبر من كل شيء، الذي يصغر دونه كل عظيم"],
    ["الحفيظ", "الحافظ للكون والمخلوقات، والحافظ لأعمال العباد وأوليائه"],
    ["المقيت", "المتكفل بأقوات العباد وقدير على حفظهم وإمدادهم"],
    ["الحسيب", "الكافي لعباده، والمحاسب لهم على أعمالهم بالعدل"],
    ["الجليل", "المتصف بصفات الجلال والكمال والعظمة"],
    ["الكريم", "كثير الخير والجود، يعطي قبل السؤال ويعفو عند المقدرة"],
    ["الرقيب", "المطلع الدائم على كل حركة وسكون وخطرة قلب"],
    ["المجيب", "الذي يجيب دعوة المضطرين والداعين إذا دعوه بصدق"],
    ["الواسع", "الذي وسعت رحمته وعلمه ورزقه ومغفرته كل شيء"],
    ["الحكيم", "الذي يضع الأشياء في مواضعها بأكمل حكمة وإتقان"],
    ["الودود", "المحب لعباده الصالحين والمحبوب في قلوب أوليائه"],
    ["المجيد", "ذو المجد والشرف العظيم وكثرة الإحسان والفضل"],
    ["الباعث", "الذي يبعث الموتى يوم القيامة للحساب، ويبعث الرسل بالهدى"],
    ["الشهيد", "الحاضر المطلع الذي لا يغيب عنه شيء في السماوات والأرض"],
    ["الحق", "الثابت وجوده، وقوله حق ووعده حق ولقاؤه حق"],
    ["الوكيل", "الكفيل بأمور من توكل عليه وفوّض أمره إليه"],
    ["القوي", "ذو القوة الكاملة التي لا يعتريها ضعف ولا عجز"],
    ["المتين", "شديد القوة والثبات الذي لا يلحقه تعب ولا مشقة"],
    ["الولي", "الناصر والمعين والمحب لعباده المؤمنين"],
    ["الحميد", "المحمود على كل حال لكمال صفاته وعظيم نعمه"],
    ["المحصي", "الذي أحصى كل شيء عدداً فلا يفوته مثقال ذرة"],
    ["المبدئ", "الذي بدأ خلق الأشياء كلها من غير مثال سابق"],
    ["المعيد", "الذي يعيد الخلق بعد فنائهم يوم البعث والنشور"],
    ["المحيي", "الذي يهب الحياة للأجساد والأرواح والأرض بعد موتها"],
    ["المميت", "الذي يقدّر الموت على كل حي عند انتهاء أجله"],
    ["الحي", "ذو الحياة الكاملة الأزلية الأبدية التي لا يعتريها موت ولا سنة"],
    ["القيوم", "القائم بنفسه الغني عن خلقه، والمقيم لأمر السماوات والأرض"],
    ["الواجد", "الغني الذي لا يعوزه شيء ولا يفتقر إلى أحد"],
    ["الماجد", "عظيم الشرف والفضل والكرم والجلال"],
    ["الواحد", "المنفرد بالألوهية والربوبية، لا شريك له ولا نظير"],
    ["الصمد", "السيد المقصود في جميع الحوائج، الغني عن كل ما سواه"],
    ["القادر", "ذو القدرة التامة على كل شيء بلا عجز"],
    ["المقتدر", "التام القدرة، الذي لا يمتنع عليه شيء أراده"],
    ["المقدم", "الذي يقدم من يشاء من خلقه بفضله وحكمته"],
    ["المؤخر", "الذي يؤخر ما يشاء ومن يشاء بمقتضى عدله وحكمته"],
    ["الأول", "الذي ليس قبله شيء، الموجود أزلاً قبل كل مخلوق"],
    ["الآخر", "الذي ليس بعده شيء، الباقي بعد فناء جميع الخلق"],
    ["الظاهر", "العالي فوق كل شيء، الظاهر بآياته ودلائل قدرته"],
    ["الباطن", "القريب المحيط بكل شيء، الذي لا تدركه الأبصار في الدنيا"],
    ["الوالي", "المتولي لأمور الكون والمدبر لشؤون الخلائق جميعاً"],
    ["المتعالي", "المنزه عن صفات المخلوقين وعن كل نقص"],
    ["البر", "العطوف المحسن الذي يفيض ببره وإحسانه على عباده"],
    ["التواب", "الذي يوفق عباده للتوبة ويقبلها منهم مهما تكررت"],
    ["المنتقم", "الذي يأخذ بحق المظلومين ويعاقب الطغاة والمعتدين بعدله"],
    ["العفو", "الذي يمحو الذنوب ويزيل أثرها تماماً ويتجاوز عنها"],
    ["الرؤوف", "شديد الرحمة والرأفة واللطف بعباده"],
    ["مالك الملك", "المالك المطلق للملك كله يؤتيه من يشاء وينزعه ممن يشاء"],
    ["ذو الجلال والإكرام", "صاحب العظمة والهيبة، وصاحب الفضل والإكرام لأوليائه"],
    ["المقسط", "العادل في حكمه، المنتصف للمظلوم من الظالم"],
    ["الجامع", "الذي يجمع الخلائق يوم القيامة ليوم لا ريب فيه"],
    ["الغني", "المستغني بذاته عن جميع خلقه، وكل الخلق فقراء إليه"],
    ["المغني", "الذي يغني من يشاء من عباده بفضله ويرزقهم القناعة"],
    ["المانع", "الذي يمنع الضر عن أوليائه ويمنع العطاء بحكمة وابتلاء"],
    ["الضار", "الذي لا يقع ضر في الكون إلا بإذنه وحكمته"],
    ["النافع", "الذي يقدّر النفع والخير كله بيده وحده لا شريك له"],
    ["النور", "نور السماوات والأرض، والهادي لقلوب المؤمنين إلى الحق"],
    ["الهادي", "الذي يهدي القلوب إلى الصراط المستقيم ويدل خلقه على مصالحهم"],
    ["البديع", "الذي أبدع الكون بجمال وإتقان على غير مثال سبق"],
    ["الباقي", "الدائم وجوده أبدياً، الذي لا يفنى ولا يزول"],
    ["الوارث", "الباقي بعد فناء الخلق، الذي ترجع إليه الأملاك كلها"],
    ["الرشيد", "المرشد لعباده إلى مصالحهم، الحكيم في كل أفعاله"],
    ["الصبور", "الذي لا يعاجل العصاة بالعقوبة، بل يحلم ويعفو ويمهل"]
  ];

  const MOODS_GUIDE = {
    sad: {
      ico: "🌧️", label: "مهموم / حزين",
      ayah: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا", ref: "التوبة: ٤٠",
      hadith: "«مَا يُصِيبُ الْمُسْلِمَ مِنْ نَصَبٍ وَلَا وَصَبٍ وَلَا هَمٍّ وَلَا حُزْنٍ إِلَّا كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ» (متفق عليه)",
      dua: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَأَسْأَلُكَ أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي وَجَلَاءَ حُزْنِي."
    },
    anxious: {
      ico: "🌊", label: "قلق / متوتر",
      ayah: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", ref: "الرعد: ٢٨",
      hadith: "«وَاعْلَمْ أَنَّ النَّصْرَ مَعَ الصَّبْرِ، وَأَنَّ الْفَرَجَ مَعَ الْكَرْبِ، وَأَنَّ مَعَ الْعُسْرِ يُسْرًا» (صحيح الجامع)",
      dua: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ — يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ."
    },
    grateful: {
      ico: "☀️", label: "شاكر / فرحان",
      ayah: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ", ref: "إبراهيم: ٧",
      hadith: "«عَجَبًا لِأَمْرِ الْمُؤْمِنِ، إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ» (رواه مسلم)",
      dua: "الْحَمْدُ لِلَّهِ الَّذِي بِنِعْمَتِهِ تَتِمُّ الصَّالِحَاتُ، اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ."
    },
    tired: {
      ico: "🌿", label: "متعب / فاتر",
      ayah: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", ref: "البقرة: ٢٨٦",
      hadith: "«أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ» (متفق عليه)",
      dua: "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا، وَبَارِكْ لِي فِي قُوَّتِي وَوَقْتِي."
    },
    repent: {
      ico: "🤍", label: "تائب / راجٍ",
      ayah: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا", ref: "الزمر: ٥٣",
      hadith: "«التَّائِبُ مِنَ الذَّنْبِ كَمَنْ لَا ذَنْبَ لَهُ» (رواه ابن ماجه وحسّنه الألباني)",
      dua: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ."
    },
    confused: {
      ico: "🧭", label: "محتار / أستخير",
      ayah: "فَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَيَجْعَلَ اللَّهُ فِيهِ خَيْرًا كَثِيرًا", ref: "النساء: ١٩",
      hadith: "«مَا نَدِمَ مَنِ اسْتَخَارَ الْخَالِقَ، وَشَاوَرَ الْمَخْلُوقِينَ»",
      dua: "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، فَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ رَضِّنِي بِهِ."
    }
  };

  const DAILY_DEEDS_LIST = [
    { id: "fajr", label: "الفجر", ico: "🌙" },
    { id: "dhuhr", label: "الظهر", ico: "☀️" },
    { id: "asr", label: "العصر", ico: "🌤️" },
    { id: "maghrib", label: "المغرب", ico: "🌆" },
    { id: "isha", label: "العشاء", ico: "🌌" },
    { id: "sabah", label: "أذكار الصباح", ico: "🌅" },
    { id: "masa", label: "أذكار المساء", ico: "🌃" },
    { id: "wird", label: "ورد القرآن", ico: "📖" },
    { id: "witr", label: "الوتر", ico: "✨" }
  ];

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function notify(msg) {
    if (typeof showToast === "function") showToast(msg);
  }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // ================= 1. إضافة «أسماء الله الحسنى 99» داخل تبويب الإسلاميات =================
  function mountAsma99IntoIslamic() {
    const subNav = document.getElementById("islamicSubNav");
    const tabIslamic = document.getElementById("tab-islamic");
    if (!subNav || !tabIslamic) return;

    if (!subNav.querySelector('[data-isub="asma99"]')) {
      subNav.insertAdjacentHTML("beforeend", '<button class="lib-sub-btn" data-isub="asma99">✨ أسماء الله الحسنى</button>');
    }
    if (!document.getElementById("ipane-asma99")) {
      tabIslamic.insertAdjacentHTML("beforeend", [
        '<div class="islamic-pane hidden" id="ipane-asma99">',
        '  <div class="card asma99-head-card">',
        '    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">',
        '      <div>',
        '        <h3 style="margin:0; color:var(--gold);">✨ أسماء الله الحسنى (99 اسماً)</h3>',
        '        <p class="muted" style="margin-top:2px;">«إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ» — تعمل أوفلاين بالكامل</p>',
        '      </div>',
        '      <span class="badge-soft" id="asma99CountBadge">99 اسماً</span>',
        '    </div>',
        '    <input type="search" id="asma99SearchInput" class="input-search" placeholder="ابحث باسم من أسماء الله أو معناه (مثال: اللطيف، الرزق، الرحمة)..." autocomplete="off" />',
        '  </div>',
        '  <div class="asma99-grid" id="asma99Grid"></div>',
        '</div>'
      ].join("\n"));
    }

    const renderAsma = () => {
      const grid = document.getElementById("asma99Grid");
      const cnt = document.getElementById("asma99CountBadge");
      if (!grid) return;
      const q = (document.getElementById("asma99SearchInput")?.value || "").trim().toLowerCase();
      const list = ASMA_99.map((item, i) => ({ num: i + 1, name: item[0], meaning: item[1] }))
        .filter((x) => !q || x.name.includes(q) || x.meaning.includes(q) || String(x.num) === q);
      if (cnt) cnt.textContent = list.length + " اسماً";
      grid.innerHTML = list.map((x) =>
        '<article class="asma99-card">' +
          '<div class="asma99-top">' +
            '<span class="asma99-num">' + x.num + '</span>' +
            '<button type="button" class="chip-btn asma99-copy-btn" data-asma-copy="' + x.num + '" title="نسخ">نسخ</button>' +
          '</div>' +
          '<div class="asma99-name">' + esc(x.name) + '</div>' +
          '<p class="asma99-meaning">' + esc(x.meaning) + '</p>' +
        '</article>'
      ).join("");

      grid.querySelectorAll("[data-asma-copy]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.asmaCopy) - 1;
          const it = ASMA_99[idx];
          if (!it) return;
          try {
            await navigator.clipboard.writeText("✨ من أسماء الله الحسنى: «" + it[0] + "»\n" + it[1] + "\n— منصة تلاوات");
            notify("تم نسخ «" + it[0] + "» ✓");
          } catch {}
        });
      });
    };

    document.getElementById("asma99SearchInput")?.addEventListener("input", renderAsma);
    const asmaBtn = subNav.querySelector('[data-isub="asma99"]');
    if (asmaBtn && asmaBtn.dataset.asmaBound !== "1") {
      asmaBtn.dataset.asmaBound = "1";
      asmaBtn.addEventListener("click", () => {
        subNav.querySelectorAll("[data-isub]").forEach((b) => b.classList.toggle("active", b.dataset.isub === "asma99"));
        tabIslamic.querySelectorAll(".islamic-pane").forEach((p) => {
          const on = p.id === "ipane-asma99";
          p.classList.toggle("active", on);
          p.classList.toggle("hidden", !on);
        });
        renderAsma();
      });
    }
    renderAsma();
  }

  // ================= 2. إضافة «متابع العبادات اليومي» + «حالتك اليوم؟» في الرئيسية =================
  function mountHomeWellnessAndTracker() {
    const anchor = document.getElementById("homeDailyAyahCard") || document.getElementById("homeQuickHub") || document.querySelector("#tab-home .home-hero");
    if (!anchor || document.getElementById("homeProInteractiveWrap")) return;

    // إضافة زر «أسماء الله» و«خطة الختمة» في شريط الاختصارات إن وُجد
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-islamic="asma99"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-islamic="asma99">' +
          '<span class="qh-ico">✨</span><strong>أسماء الله</strong><small>99 اسماً</small>' +
        '</button>' +
        '<button type="button" class="qh-tile" data-go-tab="schedule">' +
          '<span class="qh-ico">📅</span><strong>جدولي</strong><small>خطة الختمة</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-islamic="asma99"]')?.addEventListener("click", () => {
        document.querySelector('[data-tab="islamic"]')?.click();
        if (typeof switchTab === "function") switchTab("islamic");
        setTimeout(() => document.querySelector('#islamicSubNav [data-isub="asma99"]')?.click(), 90);
      });
      hub.querySelector('[data-go-tab="schedule"]')?.addEventListener("click", () => {
        if (typeof switchTab === "function") switchTab("schedule");
      });
    }

    const wrap = document.createElement("div");
    wrap.id = "homeProInteractiveWrap";
    wrap.className = "home-pro-dual-wrap";
    wrap.innerHTML = [
      // أ) متابع العبادات والورد اليومي
      '<div class="card daily-tracker-card">',
      '  <div class="dtc-head">',
      '    <div>',
      '      <strong>🌿 وردك وعباداتك اليوم</strong>',
      '      <span class="surah-meta">اضغط على كل طاعة بعد إتمامها (يتجدد تلقائياً يومياً)</span>',
      '    </div>',
      '    <span class="badge-soft" id="dtcPctBadge">0 / 9</span>',
      '  </div>',
      '  <div class="stat-bar-track"><div class="stat-bar-fill" id="dtcBarFill" style="width:0%"></div></div>',
      '  <div class="dtc-pills-grid" id="dtcPillsGrid"></div>',
      '</div>',
      // ب) حالتك اليوم (سكينة القلب من القرآن والسنة)
      '<div class="card mood-serenity-card">',
      '  <div class="dtc-head">',
      '    <div>',
      '      <strong>💭 كيف حال قلبك اليوم؟</strong>',
      '      <span class="surah-meta">اختر شعورك ليظهر لك هدي من القرآن والسنة ودعاء مناسب</span>',
      '    </div>',
      '  </div>',
      '  <div class="mood-chips-row" id="homeMoodChips"></div>',
      '  <div class="mood-result-panel hidden" id="homeMoodResult"></div>',
      '</div>'
    ].join("\n");

    anchor.insertAdjacentElement("afterend", wrap);

    // منطق متابع العبادات اليومي
    const DEED_KEY = "tilawat_daily_deeds_v1";
    let state = { date: todayKey(), done: {} };
    try {
      const saved = JSON.parse(localStorage.getItem(DEED_KEY) || "null");
      if (saved && saved.date === todayKey() && saved.done) state = saved;
    } catch {}

    const renderDeeds = () => {
      const grid = document.getElementById("dtcPillsGrid");
      const badge = document.getElementById("dtcPctBadge");
      const fill = document.getElementById("dtcBarFill");
      if (!grid) return;
      const doneCnt = DAILY_DEEDS_LIST.filter((d) => state.done[d.id]).length;
      const pct = Math.round((doneCnt / DAILY_DEEDS_LIST.length) * 100);
      if (badge) badge.textContent = doneCnt + " / " + DAILY_DEEDS_LIST.length + " (" + pct + "%)";
      if (fill) fill.style.width = pct + "%";

      grid.innerHTML = DAILY_DEEDS_LIST.map((d) => {
        const ok = Boolean(state.done[d.id]);
        return '<button type="button" class="dtc-pill ' + (ok ? "done" : "") + '" data-deed-id="' + d.id + '">' +
          '<span>' + (ok ? "✅" : d.ico) + '</span><span>' + d.label + '</span>' +
        '</button>';
      }).join("");

      grid.querySelectorAll("[data-deed-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.deedId;
          state.done[id] = !state.done[id];
          state.date = todayKey();
          try { localStorage.setItem(DEED_KEY, JSON.stringify(state)); } catch {}
          renderDeeds();
          const nowDone = DAILY_DEEDS_LIST.filter((d) => state.done[d.id]).length;
          if (state.done[id] && nowDone === DAILY_DEEDS_LIST.length) {
            notify("🎉 ما شاء الله! أتممت وردك وعباداتك اليوم بالكامل — تقبّل الله منك!");
          }
        });
      });
    };
    renderDeeds();

    // منطق حالتك اليوم
    const chipsWrap = document.getElementById("homeMoodChips");
    const resPanel = document.getElementById("homeMoodResult");
    if (chipsWrap && resPanel) {
      chipsWrap.innerHTML = Object.entries(MOODS_GUIDE).map(([k, m]) =>
        '<button type="button" class="mood-chip-btn" data-mood-key="' + k + '">' +
          '<span>' + m.ico + '</span><span>' + m.label + '</span>' +
        '</button>'
      ).join("");

      chipsWrap.querySelectorAll("[data-mood-key]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.moodKey;
          const m = MOODS_GUIDE[k];
          if (!m) return;
          const alreadyActive = btn.classList.contains("active");
          chipsWrap.querySelectorAll("[data-mood-key]").forEach((b) => b.classList.remove("active"));
          if (alreadyActive) {
            resPanel.classList.add("hidden");
            return;
          }
          btn.classList.add("active");
          resPanel.innerHTML =
            '<div class="mrp-ayah">﴿ ' + esc(m.ayah) + ' ﴾ <small>(' + esc(m.ref) + ')</small></div>' +
            '<div class="mrp-hadith">📜 ' + esc(m.hadith) + '</div>' +
            '<div class="mrp-dua">🤲 <strong>دعاء مأثور:</strong> ' + esc(m.dua) + '</div>' +
            '<div class="mrp-actions">' +
              '<button type="button" class="chip-btn" id="mrpCopyBtn">نسخ الرسالة</button>' +
              '<button type="button" class="chip-btn" id="mrpShareBtn">مشاركة ↗</button>' +
            '</div>';
          resPanel.classList.remove("hidden");

          const shareText = "﴿ " + m.ayah + " ﴾ [" + m.ref + "]\n\n" + m.hadith + "\n\n🤲 " + m.dua + "\n— منصة تلاوات";
          document.getElementById("mrpCopyBtn")?.addEventListener("click", async () => {
            try { await navigator.clipboard.writeText(shareText); notify("تم النسخ ✓"); } catch {}
          });
          document.getElementById("mrpShareBtn")?.addEventListener("click", async () => {
            if (navigator.share) { try { await navigator.share({ title: m.label, text: shareText }); return; } catch {} }
            try { await navigator.clipboard.writeText(shareText); notify("تم النسخ للمشاركة ✓"); } catch {}
          });
        });
      });
    }
  }

  // ================= 3. زر الصعود السلس للأعلى (Scroll-to-Top UX) =================
  function mountScrollToTopButton() {
    if (document.getElementById("tilawatScrollTopBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "tilawatScrollTopBtn";
    btn.className = "scroll-top-fab hidden";
    btn.title = "العودة للأعلى";
    btn.setAttribute("aria-label", "العودة للأعلى");
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
    document.body.appendChild(btn);

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        btn.classList.toggle("hidden", window.scrollY < 420);
        ticking = false;
      });
    }, { passive: true });
  }

  function bootProUxSuite() {
    mountAsma99IntoIslamic();
    mountHomeWellnessAndTracker();
    mountScrollToTopButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(bootProUxSuite, 140));
  } else {
    setTimeout(bootProUxSuite, 140);
  }
})();
