/* ============================================================================
 *  mushaf-pro-addons.js — الإضافات المتقدمة للمصحف الشريف | منصة تلاوات
 *  1) قائمة الثلاث شرط (☰) المنظمة لجميع الأدوات الإضافية والأوفلاين
 *  2) غريب القرآن (معاني الكلمات الصعبة بلمسة واحدة + نطق الكلمة)
 *  3) التظليل المتزامن مع التلاوة الكاملة (آية بآية وكلمة بكلمة + تقليب تلقائي)
 *  4) وضع المحاكاة: سجّل صوتك وقارنه بالشيخ (Shadowing Studio + Waveform)
 *  5) المصحف المعلم التفاعلي (وقفة تلقائية للترديد بعد الشيخ)
 *  6) التكرار التراكمي للربط (طريقة الحصون الخمسة للحفظ)
 * ============================================================================ */

(function () {
  "use strict";

  if (window.__TILAWAT_PRO_ADDONS_LOADED__) return;
  window.__TILAWAT_PRO_ADDONS_LOADED__ = true;

  // ================= 0. INJECT SCOPED STYLES =================
  const PRO_CSS = `
    /* شارة غريب القرآن على الكلمات */
    .mushaf-app.gharib-active .qcf-word[data-gharib="1"] {
      border-bottom: 2px dotted var(--mushaf-accent, #7a561c);
      background: color-mix(in srgb, var(--mushaf-border, #c9a259) 14%, transparent);
    }
    .header-chip-btn.gharib-on {
      background: linear-gradient(135deg, #d97706, #92400e) !important;
      border-color: #fbbf24 !important;
      color: #fff !important;
      box-shadow: 0 0 10px rgba(245, 158, 11, 0.45);
    }
    .header-chip-btn.gharib-on svg { color: #fff !important; }

    /* زر الثلاث شرط النظيف في الشريط العلوي */
    .pro-menu-chip {
      position: relative;
      max-width: 44px !important;
      min-width: 38px;
      padding: 0 !important;
      flex: 0 0 auto !important;
    }
    .pro-menu-chip.has-active-tool {
      border-color: var(--gold, #e0be74) !important;
      background: rgba(224, 190, 116, 0.16) !important;
    }
    .pro-menu-dot {
      position: absolute;
      top: 4px;
      right: 5px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 6px #10b981;
    }

    /* عناصر قائمة الثلاث شرط */
    .pro-drawer-item {
      width: 100%;
      padding: 12px 13px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.09);
      background: rgba(255, 255, 255, 0.045);
      color: var(--ui-text, #f7f3e8);
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 11px;
      text-align: right;
      transition: background 0.16s ease, border-color 0.16s ease;
    }
    .pro-drawer-item:hover {
      background: rgba(224, 190, 116, 0.11);
      border-color: rgba(224, 190, 116, 0.42);
    }
    .pro-drawer-item.is-on {
      border-color: rgba(224, 190, 116, 0.55);
      background: rgba(224, 190, 116, 0.09);
    }
    .pro-drawer-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      background: rgba(224, 190, 116, 0.13);
      border: 1px solid rgba(224, 190, 116, 0.28);
      color: var(--gold, #e0be74);
      display: grid;
      place-items: center;
      font-size: 18px;
      flex-shrink: 0;
    }
    .pro-drawer-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .pro-drawer-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--ui-text, #f7f3e8);
    }
    .pro-drawer-sub {
      font-size: 11px;
      color: var(--ui-muted, rgba(247, 243, 232, 0.64));
      line-height: 1.45;
    }
    .pro-drawer-pill {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: rgba(255, 255, 255, 0.08);
      color: var(--ui-muted, rgba(247, 243, 232, 0.64));
      white-space: nowrap;
      flex-shrink: 0;
    }
    .pro-drawer-item.is-on .pro-drawer-pill {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
    }
    .pro-drawer-item.is-on-green .pro-drawer-pill {
      background: linear-gradient(135deg, #10b981, #047857);
      color: #fff;
    }
    .pro-speed-box {
      padding: 11px 13px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.09);
      background: rgba(255, 255, 255, 0.04);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .pro-speed-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }
    .pro-speed-opt {
      padding: 7px 4px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(0, 0, 0, 0.25);
      color: var(--ui-text, #f7f3e8);
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
      transition: all 0.15s ease;
    }
    .pro-speed-opt.active {
      background: linear-gradient(135deg, #eccd82, #c19442);
      color: #081913;
      border-color: transparent;
    }

    /* التظليل المتزامن (الآية + الكلمة الحالية + دور الترديد) */
    .qcf-word.sync-ayah-active {
      background: rgba(212, 175, 55, 0.24) !important;
      border-radius: 5px;
    }
    .qcf-word.sync-word-active {
      background: rgba(212, 175, 55, 0.56) !important;
      box-shadow: 0 0 0 1.5px rgba(184, 139, 58, 0.85);
      transform: scale(1.04);
      z-index: 3;
    }
    .qcf-word.teacher-wait-active {
      background: rgba(16, 185, 129, 0.28) !important;
      box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.55);
    }

    /* كارت غريب القرآن العائم */
    .gharib-popover {
      position: fixed;
      z-index: 400;
      width: min(350px, calc(100vw - 24px));
      background: linear-gradient(160deg, rgba(14, 42, 32, 0.98), rgba(7, 21, 16, 0.99));
      border: 1.5px solid var(--gold, #e0be74);
      border-radius: 18px;
      padding: 13px 15px;
      box-shadow: 0 18px 46px rgba(0, 0, 0, 0.62);
      color: var(--ui-text, #f7f3e8);
      display: flex;
      flex-direction: column;
      gap: 9px;
      animation: proFadePop 0.18s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes proFadePop {
      from { opacity: 0; transform: translateY(8px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .gharib-pop-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      padding-bottom: 7px;
    }
    .gharib-word-title {
      font-family: "Amiri Quran", "Amiri", serif;
      font-size: 24px;
      color: var(--gold, #e0be74);
      line-height: 1.4;
    }
    .gharib-source-tag {
      font-size: 10px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.16);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #6ee7b7;
    }
    .gharib-meaning-body {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.85;
      color: #fffdf7;
      max-height: 165px;
      overflow-y: auto;
    }
    .gharib-pop-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      padding-top: 4px;
    }

    /* شريط المعلم التفاعلي والتكرار التراكمي العائم */
    .pro-live-bar {
      position: fixed;
      bottom: calc(118px + env(safe-area-inset-bottom, 0px));
      left: 50%;
      transform: translateX(-50%);
      width: min(580px, calc(100% - 20px));
      z-index: 82;
      background: linear-gradient(145deg, rgba(11, 36, 28, 0.97), rgba(6, 19, 14, 0.99));
      backdrop-filter: blur(18px);
      border: 1.5px solid var(--gold, #e0be74);
      border-radius: 18px;
      padding: 11px 13px;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .pro-live-bar.wait-phase {
      border-color: #10b981;
      box-shadow: 0 14px 36px rgba(16, 185, 129, 0.25);
    }
    .pro-live-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .pro-live-badge {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--gold, #e0be74);
    }
    .pro-live-bar.wait-phase .pro-live-badge { color: #6ee7b7; }
    .pro-countdown-track {
      width: 100%;
      height: 6px;
      border-radius: 99px;
      background: rgba(255, 255, 255, 0.12);
      overflow: hidden;
    }
    .pro-countdown-fill {
      height: 100%;
      width: 100%;
      background: linear-gradient(90deg, #10b981, #e0be74);
      transition: width 0.12s linear;
    }
    .pro-live-btns {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    /* استوديو المحاكاة Shadowing */
    .shadow-wave-box {
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid rgba(224, 190, 116, 0.28);
      border-radius: 14px;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    #shadowWaveCanvas {
      width: 100%;
      height: 58px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.03);
    }
    .shadow-rec-btn {
      width: 62px;
      height: 62px;
      border-radius: 50%;
      border: 2px solid rgba(248, 113, 113, 0.7);
      background: linear-gradient(145deg, #ef4444, #991b1b);
      color: #fff;
      font-size: 24px;
      cursor: pointer;
      display: grid;
      place-items: center;
      box-shadow: 0 8px 22px rgba(239, 68, 68, 0.38);
      transition: transform 0.15s ease;
    }
    .shadow-rec-btn.recording {
      animation: shadowRecPulse 1s infinite alternate;
      border-color: #fff;
    }
    @keyframes shadowRecPulse {
      from { transform: scale(1); box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.65); }
      to { transform: scale(1.07); box-shadow: 0 0 0 14px rgba(239, 68, 68, 0); }
    }
    .shadow-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 13px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .shadow-row.active-row {
      border-color: var(--gold, #e0be74);
      background: rgba(224, 190, 116, 0.12);
    }
    .cum-plan-preview {
      margin-top: 6px;
      padding: 9px 11px;
      border-radius: 12px;
      background: rgba(16, 185, 129, 0.09);
      border: 1px dashed rgba(16, 185, 129, 0.45);
      font-size: 11.5px;
      line-height: 1.75;
      color: #a7f3d0;
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.id = "tilawatProAddonsStyles";
  styleEl.textContent = PRO_CSS;
  document.head.appendChild(styleEl);

  // ================= 1. CURATED GHARIB AL-QURAN DICTIONARY =================
  const GHARIB_DICT = {
    "الفلق": "الصبح (أو كل ما ينفلق عنه الليل والعدم).",
    "غاسق": "الليل إذا أقبل بظلامه الشديد.",
    "وقب": "دخل وانتشر ظلامه في كل شيء.",
    "النفاثات": "الساحرات اللاتي ينفثن في عُقَد الخيوط عند السحر.",
    "الصمد": "السيد الذي يُقصد في الحوائج كلها، ولا جوف له ولا يحتاج لأحد.",
    "كفوا": "مثيلًا وشبيهًا ونظيرًا.",
    "تبت": "خسرت وهلكت.",
    "مسد": "حبل مفتول خشن من ليف أو نحوه.",
    "الكوثر": "الخير الكثير، ومنه نهر الكوثر في الجنة.",
    "وانحر": "اذبح الأضحية والهدي خالصاً لله تعالى.",
    "شانئك": "مبغضك ومعاديك.",
    "الابتر": "المقطوع الأثر والذكر والخير.",
    "يدع": "يدفع بعنف وغلظة وقسوة.",
    "الماعون": "ما يتعاطاه الناس بينهم من الأواني والمنافع اليسيرة، أو الزكاة.",
    "لايلاف": "لإلف قريش وتعودهم وأمنهم في رحلتي الشتاء والصيف.",
    "ابابيل": "جماعات متتابعة متفرقة بعضها إثر بعض.",
    "سجيل": "طين متحجر مطبوخ بنار جهنم.",
    "كعصف": "كورق الزرع اليابس المأكول المتفتت.",
    "همزه": "كثير الطعن والغيبة للناس بالفعل والإشارة.",
    "لمزه": "كثير العيب والطعن في الناس باللسان.",
    "الحطمه": "النار التي تحطم وتكسر كل ما يُلقى فيها.",
    "مؤصده": "مغلقة ومطبقة عليهم لا مخرج لهم منها.",
    "العصر": "الدهر والزمان، أو وقت صلاة العصر.",
    "المقابر": "القبور؛ أي استمر تفاخركم حتى متّم ودُفنتم.",
    "القارعه": "القيامة التي تقرع القلوب بأهوالها.",
    "المبثوث": "المنتشر المتفرق في كل اتجاه.",
    "العهن": "الصوف المصبوغ بألوان شتى.",
    "المنفوش": "المتفرق المتطاير كالقطن المندوف.",
    "هاويه": "النار العميقة التي يهوي فيها أهلها على رؤوسهم.",
    "العاديات": "الخيل الجاريات المسرعات في سبيل الله.",
    "ضبحا": "صوت أنفاس الخيل عند اشتداد جريها.",
    "فالموريات": "الخيل التي تقدح النار بحوافرها عند ضرب الصخر.",
    "قدحا": "إخراج الشرر والنار بصك الحوافر.",
    "نقعا": "غباراً ثائراً في ساحة المعركة.",
    "لكنود": "جحود لنعم ربه، يعد المصائب وينسى النعم.",
    "اثقالها": "ما في بطنها من الموتى والكنوز.",
    "اشتاتا": "جماعات متفرقة ليروا أعمالهم.",
    "منفكين": "تاركين ما هم عليه من الكفر حتى تأتيهم الحجة الواضحة.",
    "قيمه": "مستقيمة عادلة لا عوج فيها.",
    "البريه": "الخلق جميعاً.",
    "علق": "قطعة دم جامد غليظ يخلق الله منها الإنسان.",
    "لنسفعا": "لنأخذنّه ولنسحبنّه بقوة إلى النار.",
    "بالناصيه": "مقدم شعر الرأس.",
    "ناديه": "أهل مجلسه وعشيرته الذين يستنصر بهم.",
    "الزبانيه": "ملائكة العذاب الغلاظ الشداد.",
    "ممنون": "مقطوع ومنقوص (أي لهم أجر دائم غير مقطوع).",
    "انقض": "أثقل ظهرك حتى كاد يُسمع له صوت من ثقله.",
    "سجي": "سكن واشتد ظلامه وهدأت فيه الأصوات.",
    "قلي": "أبغضك وهجرك.",
    "عائلا": "فقيراً محتاجاً فأغناك الله.",
    "تردي": "هلك وسقط في النار.",
    "لظي": "نار تتلظى وتتوهج شديدة اللهب.",
    "الاشقي": "شديد الشقاء بالكفر والتكذيب.",
    "طحاها": "بسطها ومدّها ووسّعها.",
    "فدمدم": "أطبق عليهم العذاب ودمّرهم.",
    "عقبها": "عاقبة ذلك وتبعته.",
    "كبد": "مشقة وتعب ومكابدة لشدائد الدنيا.",
    "لبدا": "مالاً كثيراً متراكماً بعضه فوق بعض.",
    "النجدين": "طريقي الخير والشر.",
    "العقبه": "الطريق الشاق الصعب، والمراد مجاهدة النفس في الطاعة.",
    "ذي مسغبه": "وقت مجاعة شديدة.",
    "ذي متربه": "فقير شديد الفقر لصق بالتراب.",
    "الميمنه": "أصحاب اليمين السعداء.",
    "المشئمه": "أصحاب الشمال الأشقياء.",
    "ذي حجر": "ذي عقل ونهى يمنعه عن القبيح.",
    "جابوا": "قطعوا ونحتوا الصخر ليتخذوا منه بيوتاً.",
    "بالمرصاد": "يرقب أعمال العباد ويجازيهم عليها لا يفوته شيء.",
    "اكلا لما": "أكلاً شديداً يجمع فيه الحلال والحرام.",
    "جما": "كثيراً شديداً.",
    "الغاشيه": "القيامة التي تغشى الناس بأهوالها.",
    "ناصبه": "متعبة في الباطل أو في جرّ السلاسل والأغلال.",
    "انيه": "شديدة الحرارة قد انتهى غليانها.",
    "ضريع": "نبت ذو شوك مرّ خبيث في النار.",
    "لاغيه": "كلاماً باطلاً أو فاحشاً لا فائدة فيه.",
    "نمارق": "وسائد يُتكأ عليها.",
    "زرابي": "بسط فاخرة فسيحة مبسوطة.",
    "بمسيطر": "بمتسلط جبار تُكرههم على الإيمان.",
    "غثاء": "هشيماً يابساً متغيراً بعد خضرته.",
    "احوي": "أسود مائلاً إلى السواد من شدة اليبس.",
    "الطارق": "النجم المضيء الثاقب الذي يظهر ليلاً.",
    "الصلب": "عظام الظهر.",
    "الترائب": "عظام الصدر.",
    "الرجع": "المطر المتكرر نزوله.",
    "الصدع": "التشقق بخروج النبات منها.",
    "الاخدود": "الشق العظيم المحفور في الأرض وأوقدت فيه النار.",
    "البروج": "منازل الكواكب والنجوم العظيمة في السماء.",
    "بطش": "أخذ الله للظالمين بالعذاب الشديد.",
    "كدحا": "سعياً وعملًا بجهد ومشقة حتى تلقى ربك.",
    "مطففين": "الذين ينقصون المكيال والميزان عند البيع.",
    "سجين": "مكان ضيق سحيق يُكتب فيه عمل الفجار.",
    "مرقوم": "مكتوب بيّن لا يُمحى ولا يُزاد فيه.",
    "ران": "غطّى وغلب على قلوبهم من كثرة الذنوب.",
    "عليين": "أعلى الجنة ومكان كتاب الأبرار المقربين.",
    "تسنيم": "عين شريفة عالية في الجنة.",
    "انكدرت": "تبعثرت وتساقطت وذهب ضوؤها.",
    "العشار": "النوق الحوامل التي أتى عليها عشرة أشهر وهي أنفس أموال العرب.",
    "سجرت": "أُوقدت فصارت ناراً ملتهبة، أو فُجّرت فاختلطت.",
    "الموؤده": "البنت التي كانت تُدفن حية في الجاهلية.",
    "كشطت": "قُلعت وأُزيلت كما يُكشط الجلد.",
    "بالخنس": "النجوم التي تختفي نهاراً وتظهر ليلاً.",
    "الجوار الكنس": "النجوم التي تجري في أفلاكها وتستتر عند غروبها.",
    "عسعس": "أقبل بظلامه أو أدبر.",
    "تنفس": "أضاء وامتد نوره.",
    "بضنين": "ببخيل ولا متهم في تبليغ الوحي.",
    "الاعمي": "عبد الله بن أم مكتوم رضي الله عنه.",
    "تلهي": "تتشاغل وتعرض.",
    "سفره": "الملائكة الكرام الكتبة.",
    "ابا": "ما ترعاه البهائم والدواب من العشب والكلأ.",
    "الصاخه": "صيحة القيامة التي تصخّ الآذان لشدتها.",
    "مسفره": "مضيئة مشرقة بالسرور.",
    "غبره": "غبار وكآبة.",
    "قتره": "سواد وظلمة.",
    "النازعات": "الملائكة التي تنزع أرواح الكفار بشدة.",
    "غرقا": "نزعاً شديداً من أعماق الجسد.",
    "الناشطات": "الملائكة التي تسل أرواح المؤمنين برفق.",
    "الراجفه": "النفخة الأولى التي ترجف بها الأرض والجبال.",
    "الرادفه": "النفخة الثانية للبعث والنشور.",
    "الحافره": "حالتنا الأولى في الدنيا أحياءً بعد الموت.",
    "نخره": "بالية متفتتة.",
    "الساهره": "وجه الأرض المستوية للبعث والحساب.",
    "دحاها": "بسطها وأخرج منها ماءها ومرعاها.",
    "الطامه": "القيامة التي تطمّ وتعلو على كل أهوال الدنيا.",
    "النبا العظيم": "خبر البعث والقيامة والقرآن.",
    "مهادا": "فراشاً ممهداً للاستقرار عليها.",
    "اوتادا": "كالأوتاد تثبّت الأرض لئلا تميد.",
    "سباتا": "راحة وسكوناً وقطعاً للحركة.",
    "المعصرات": "السحب الممتلئة بالماء المشرفة على الإمطار.",
    "ثجاجا": "منصباً بكثرة وتتابع.",
    "الفافا": "بساتين ملتفة الأشجار لكثرتها.",
    "سرابا": "كالشيء الذي يُظن ماءً وليس بشيء بعد نسفها.",
    "غساقا": "صديد أهل النار البارد المنتن.",
    "دهاقا": "كأساً ممتلئة صافية متتابعة.",
    "المرسلات": "الرياح أو الملائكة المرسلة بأمر الله.",
    "عرفا": "متتابعة كعرف الفرس، أو بالمعروف.",
    "العاصفات": "الرياح الشديدة الهبوب.",
    "كفاتا": "تضم وتجمع الأحياء على ظهرها والأموات في بطنها.",
    "امشاج": "أخلاط من ماء الرجل وماء المرأة.",
    "زمهريرا": "برداً شديداً قارساً.",
    "قمطريرا": "شديد العبوس والهول.",
    "اباريق": "أوانٍ لها خراطيم للشراب.",
    "قواريرا": "أوانٍ في صفاء الزجاج وبياض الفضة.",
    "سلسبيلا": "عيناً سلسة سهلة المساق في الحلق.",
    "قسوره": "الأسد الشديد القوي (أو الرامي).",
    "المدثر": "المتغطي بثيابه.",
    "الرجز": "الأوثان والأصنام والمعاصي.",
    "مستنفره": "نافرة هاربة بشدة.",
    "وذرني": "اتركني وحدي أكفيك أمره.",
    "انكالا": "قيوداً ثقيلة في النار.",
    "مهيلا": "رملاً سائلاً متناثراً بعد تماسكه.",
    "شططا": "قولاً باطلاً جائراً بعيداً عن الحق.",
    "رهقا": "طغياناً وإثماً وذلاً.",
    "غدقا": "ماءً كثيراً هنيئاً.",
    "صعدا": "عذاباً شاقاً يتصاعد عليهم.",
    "الواقعه": "القيامة الواقعة لا محالة.",
    "بسا": "فُتّتت الجبال حتى صارت كالدقيق المبسوس.",
    "هباء منبثا": "غباراً متطايراً متفرقاً.",
    "موضونه": "منسوجة بالذهب والجواهر.",
    "يصدعون": "لا يصيبهم منها صداع في الرأس.",
    "ينزفون": "لا تذهب عقولهم منها.",
    "مخضود": "لا شوك فيه.",
    "منضود": "متراكم الثمر بعضه فوق بعض.",
    "مسكوب": "جارٍ دائماً بلا انقطاع.",
    "عربا": "متحببات إلى أزواجهن.",
    "اترابا": "متساويات في السن والشباب.",
    "يحموم": "دخان أسود شديد الحرارة.",
    "الهيم": "الإبل العطاش التي لا تروى من داء.",
    "الافنان": "الأغصان النضرة الممتدة.",
    "استبرق": "الحرير الغليظ الموشى بالذهب.",
    "جني": "ثمر قريب سهل القطاف.",
    "مدهامتان": "شديدتا الخضرة حتى تميلا إلى السواد من شدة الري.",
    "نضاختان": "فوّارتان بالماء بلا انقطاع.",
    "رفرف": "وسائد وبسط خضر فاخرة.",
    "عبقري": "فُرش وبسط حسان فائقة الجودة.",
    "برزخ": "حاجز من قدرة الله يمنع اختلاط البحرين.",
    "الجوار": "السفن الجاريات في البحر.",
    "المنشات": "المرفوعات الشراع كالجبال.",
    "شواظ": "لهب خالص لا دخان فيه.",
    "نحاس": "دخان عظيم لا لهب فيه (أو صفر مذاب).",
    "كالدهان": "كالزيت المغلي أو الجلد الأحمر المذاب من شدة الحر.",
    "صلصال": "طين يابس يُسمع له صوت إذا نُقر.",
    "مارج": "لهب صافٍ مختلط بألوان النار.",
    "ضيزي": "قسمة جائرة ظالمة غير عادلة.",
    "السدره": "شجرة النبق العظيمة في السماء السابعة.",
    "غواش": "أغطية من النار تغشاهم من فوقهم.",
    "قسطاس": "ميزان عادل مستقيم.",
    "اثاثا": "متاعاً ورياشاً حسناً.",
    "رئيا": "منظراً وهيئة حسنة.",
    "صريما": "كالليل المظلم أو كالزرع المحصود لا شيء فيه.",
    "يتخافتون": "يتسارّون بكلام خفي لئلا يسمعهم المساكين.",
    "حرد": "قصد ومنع للفقراء وغضب.",
    "زنيم": "دعيّ ملصق بالقوم معروف بالشر.",
    "عتل": "غليظ جافٍ شديد الخصومة بالباطل.",
    "المنافقون": "الذين يُظهرون الإيمان ويُبطنون الكفر.",
    "جنه": "وقاية وستراً يحتمون به بأيمانهم الكاذبة.",
    "خشب مسنده": "أجساد بلا عقول ولا نفع كالخشب المسند إلى الجدار.",
    "تفاوت": "اختلاف وخلل وعدم تناسق.",
    "فطور": "شقوق وصدوع.",
    "حسيرا": "كليلًا متعباً منقطعاً عن رؤية أي عيب.",
    "مناقبها": "جوانبها وطرقها.",
    "مناكبها": "نواحي الأرض وجوانبها وطرقها.",
    "غورا": "ذاهباً في أعماق الأرض لا تستطيعون الوصول إليه.",
    "كالمهل": "كالزيت المغلي العكر أو المعدن المذاب.",
    "يزفون": "يسرعون في المشي.",
    "حميم": "ماء شديد الحرارة بلغ غاية الغليان.",
    "غسلين": "ما يسيل من جروح أهل النار وصديدهم.",
    "الوتين": "عرق القلب الرئيسي إذا انقطع مات الإنسان.",
    "السموم": "الريح الحارة الشديدة التي تنفذ في المسام.",
    "مشرقين": "مشرق الصيف ومشرق الشتاء.",
    "السامري": "رجل من بني إسرائيل أضلّهم بصنع العجل.",
    "قبضه": "ملء الكف من تراب أثر حافر فرس جبريل.",
    "اليم": "البحر العظيم.",
    "صفصفا": "أرضاً مستوية ملساء لا نبات فيها ولا بناء.",
    "امتا": "انخفاضاً وارتفاعاً أو اعوجاجاً.",
    "همسا": "صوتاً خفياً كوقع الأقدام.",
    "ضنكا": "عيشاً ضيقاً شاقاً لا طمأنينة فيه.",
    "غيا": "شراً وخسراناً أو وادياً عميقاً في جهنم.",
    "ركزا": "صوتاً خفياً أو حركة.",
    "تؤزهم": "تدفعهم وتزعجهم إلى المعاصي دفعاً شديداً.",
    "وردا": "عطاشاً يُساقون إلى النار كما تُساق الإبل للماء.",
    "ادا": "أمراً عظيماً منكراً فظيعاً.",
    "هدا": "هدماً وسقوطاً شديداً.",
    "موبقا": "مهلكاً أو وادياً في جهنم يفصل بينهم.",
    "سرادقها": "سورها المحيط بأهل النار.",
    "الارائك": "الأسرّة الفاخرة عليها الحِجال والستور.",
    "الردم": "السد العظيم المتين بين الجبلين.",
    "زبر الحديد": "قطع الحديد الضخمة.",
    "الصدفين": "جانبي الجبلين المتقابلين.",
    "قطرا": "نحاساً مذاباً.",
    "الرقيم": "اللوح المكتوب فيه أسماء أصحاب الكهف وقصتهم.",
    "تقرضهم": "تميل عنهم وتجاوزهم لئلا تؤذيهم الشمس.",
    "فجوه": "متسع من الكهف.",
    "بالوصيد": "بفناء الكهف وبابه.",
    "ورقكم": "دراهمكم الفضية.",
    "وليتلطف": "ليكن لطيفاً متخفياً حذراً في الشراء.",
    "سما": "اسم أو شريك؛ (هل تعلم له سمياً: أي مثيلاً أو مسمى باسمه).",
    "عتيا": "يبساً وكبراً في السن.",
    "مخاض": "ألم الولادة وطلْقها.",
    "سريا": "نهراً صغيراً يجري تحتك.",
    "فريا": "أمراً عظيماً منكراً.",
    "نديا": "مجلساً يلتقي فيه القوم.",
    "صليا": "دخولاً واحتراقاً بالنار.",
    "جثيا": "باركين على ركبهم من الهول.",
    "ازواجا": "أصنافاً وألواناً.",
    "ذلولا": "سهلة منقادة لا صعوبة فيها.",
    "لا شيه": "لا لون فيها يخالف الصفرة الخالصة.",
    "فاقع": "شديد الصفرة ناصعها.",
    "البقره": "فذبحوها وما كادوا يفعلون لتشديدهم على أنفسهم.",
    "اماني": "أكاذيب وأباطيل (أو مجرد تلاوة بلا فهم).",
    "بئسما": "بئس الشيء الذي باعوا به أنفسهم.",
    "خلاق": "نصيب وحظ من الخير في الآخرة.",
    "صبغه الله": "دين الله وفطرته التي فطر الناس عليها.",
    "شطر": "جهة وناحية (المسجد الحرام).",
    "الباساء": "الفقر الشديد والمشقة في المال.",
    "الضراء": "المرض والألم في البدن.",
    "رفث": "مباشرة النساء أو فاحش القول.",
    "المشعر الحرام": "مزدلفة.",
    "اللد": "شديد الخصومة والمجادلة بالباطل.",
    "النسل": "الذرية والحيوان.",
    "قروء": "أطهار أو حيضات (عدة المطلقة ثلاثاً).",
    "العضل": "منع المرأة من الزواج ظلماً.",
    "السنه": "النعاس وأول النوم (لا تأخذه سنة ولا نوم).",
    "الكرسي": "موضع قدمي الرب سبحانه، وهو مخلوق عظيم وسع السماوات والأرض.",
    "يؤده": "يثقله ويعجزه (ولا يؤوده حفظهما).",
    "الطاغوت": "كل ما عُبد من دون الله أو تجاوز الحد في الطغيان.",
    "انفصام": "انقطاع وانفكاك.",
    "صنوان": "نخلات يجمعهن أصل واحد.",
    "ابرق": "أصابه البرق.",
    "مقيتا": "حفيظاً شاهداً مقتدراً يعطي كل شيء قوته.",
    "نقيرا": "النقطة الصغيرة في ظهر نواة التمرة (كناية عن أقل القليل).",
    "فتيلا": "الخيط الدقيق في شق نواة التمرة.",
    "قطمير": "القشرة الرقيقة المحيطة بنواة التمرة.",
    "الجبت": "السحر والكهانة وكل باطل.",
    "اثقالهم": "أوزارهم وذنوبهم.",
    "المحصنات": "العفيفات الحرائر المتزوجات.",
    "سفاح": "الزنا المجاهر به.",
    "اخدان": "أخلاء وأصدقاء في السوء سراً.",
    "النشوز": "الاستعلاء والترفع عن الطاعة والحقوق الزوجية.",
    "شح": "البخل الشديد مع الحرص.",
    "كلاله": "من يموت وليس له والد ولا ولد.",
    "الازلام": "قداح وسهام كانوا يستقسمون بها في الجاهلية لمعرفة الحظ.",
    "المنخنقه": "البهيمة التي تموت بالخنق.",
    "الموقوذه": "المضروبة بعصا أو حجر حتى تموت.",
    "المترديه": "الساقطة من مكان عالٍ فتموت.",
    "النطيحه": "التي نطحتها أخرى فماتت.",
    "النصب": "حجارة كانت حول الكعبة يُذبح عليها لغير الله.",
    "مخمصه": "مجاعة شديدة تضطر لأكل الميتة للنجاة.",
    "متجانف": "مائل وقاصد للإثم.",
    "السحت": "المال الحرام الخبيث كالرشوة.",
    "بحيره": "ناقة كانوا يشقون أذنها ويحرمون ركوبها في الجاهلية.",
    "سائبه": "ناقة كانوا يتركونها لآلهتهم لا تُركب ولا يُحمل عليها.",
    "وصيله": "شاة ولدت إناثاً متتابعات فجعلوها لأصنامهم.",
    "حام": "فحل الإبل يُترك لآلهتهم بعد عدد من الأولاد.",
    "الاصباح": "فالق الصبح ومُخرج ضوئه من ظلمة الليل.",
    "النوي": "نوى التمر ونحوه يشقه الله ليخرج النبات.",
    "قنوان": "عناقيد النخل.",
    "دانيه": "قريبة سهلة التناول.",
    "غمر": "ضلال وجهل وغفلة.",
    "الاعراف": "سور مرتفع بين الجنة والنار يقف عليه من تساوت حسناتهم وسيئاتهم.",
    "الريش": "اللباس الفاخر للزينة والجمال.",
    "سم الخياط": "ثقب الإبرة الضيق.",
    "القمل": "حشرة صغيرة مؤذية أرسلها الله آية على آل فرعون.",
    "الجراد": "الحشرات المعروفة التي تأكل الزرع.",
    "الشوكه": "السلاح والقتال والقوة (غير ذات الشوكة: العير لا الجيش).",
    "يشاقق": "يعادي ويخالف في شقّ آخر.",
    "مكاه": "صفيراً عند الكعبة في الجاهلية.",
    "وتصديه": "تصفيقاً بالأيدي.",
    "المكرمون": "الملائكة المكرمون.",
    "النسيء": "تأخير الأشهر الحرم وتغييرها في الجاهلية.",
    "الاعراب": "سكان البادية.",
    "مغرم": "خسارة وغرامة ثقيلة عليهم.",
    "الدوائر": "المصائب والنوائب.",
    "شفا": "طرف وحافة (جرف هار: حافة حفرة مشرفة على السقوط).",
    "هار": "متداعٍ ساقط لا ثبات له.",
    "اواه": "كثير التضرع والدعاء والرحمة والخشية.",
    "ترابا": "فناءً وتفتتاً.",
    "كظيم": "مملوء غيظاً وحزناً يكتمه في صدره.",
    "غياض": "نقص الماء وغار في الأرض.",
    "الجودي": "اسم الجبل الذي استقرت عليه سفينة نوح عليه السلام.",
    "غيابت": "أسفل البئر ومكانها المظلم الخفي.",
    "صواع": "مكيال الملك الذي يُكال به الطعام.",
    "بخس": "ثمن قليل ناقص عن القيمة.",
    "تفتا": "لا تزال (تالله تفتأ تذكر يوسف).",
    "حرضا": "مريضاً مشرفاً على الهلاك من الحزن.",
    "صبار": "كثير الصبر عند البلاء.",
    "المحال": "القوة والبطش والتدبير الشديد.",
    "الزبد": "الرغوة الطافية فوق الماء والذهب المذاب فتذهب جفاءً.",
    "جفاء": "مطروحاً مرمياً لا يُنتفع به.",
    "اواب": "كثير الرجوع والتوبة إلى الله.",
    "حنانا": "رحمة ومحبة وعطفاً.",
    "اثاما": "عقوبة وإثماً عظيماً.",
    "قاصف": "ريح شديدة تكسر وتغرق السفن.",
    "تخوف": "تنقّص تدريجي شيئاً فشيئاً.",
    "العصبه": "الجماعة القوية من الرجال.",
    "شعائر": "معالم دين الله الظاهرة ومناسك الحج.",
    "البدن": "الإبل الضخمة التي تُهدى وتُذبح في الحج.",
    "القانع": "السائل أو المتعفف القانع بما أُعطي.",
    "المعتر": "الذي يتعرض للعطاء دون سؤال، أو السائل.",
    "سوط عذاب": "عذاباً شديداً متواصلاً.",
    "كفورا": "جحوداً لنعم الله.",
    "صياصيهم": "حصونهم وقلاعهم المنيعة.",
    "اشحه": "بخلاء جداً بالخير والنصرة.",
    "العقر": "الذبح وقطع القوائم.",
    "السبيل": "الطريق الواضح.",
    "النور": "الهدى والبيان.",
    "مشكاه": "كوة غير نافذة في الجدار يُوضع فيها المصباح فتجمع نوره.",
    "دري": "مضيء متلألئ كالدرّ.",
    "قيعه": "أرض منبسطة مستوية لا نبات فيها.",
    "لجي": "بحر عميق كثير الماء والأمواج.",
    "ودق": "المطر.",
    "سنا برقه": "ضوء البرق الشديد الخاطف للأبصار.",
    "خلالها": "بين السحب ووسطها.",
    "قسطا": "عدلاً وإنصافاً."
  };

  function normWordKey(w) {
    return (typeof normalizeArabic === "function" ? normalizeArabic(w) : String(w || ""))
      .replace(/[^\u0621-\u064A]/g, "")
      .trim();
  }

  function lookupLocalGharib(rawWord) {
    const k = normWordKey(rawWord);
    if (!k) return null;
    if (GHARIB_DICT[k]) return GHARIB_DICT[k];
    const variants = [];
    if (k.startsWith("و") || k.startsWith("ف") || k.startsWith("ب") || k.startsWith("ل") || k.startsWith("ك")) {
      variants.push(k.slice(1));
    }
    if (k.startsWith("ال")) variants.push(k.slice(2));
    else variants.push("ال" + k);

    for (const v of variants) {
      if (GHARIB_DICT[v]) return GHARIB_DICT[v];
      if (v.startsWith("ال") && GHARIB_DICT[v.slice(2)]) return GHARIB_DICT[v.slice(2)];
      if (!v.startsWith("ال") && GHARIB_DICT["ال" + v]) return GHARIB_DICT["ال" + v];
    }
    return null;
  }

  function markGharibWordsInDom() {
    document.querySelectorAll(".qcf-word").forEach((el) => {
      if (el.dataset.wend === "1") return;
      const wtext = el.dataset.wtext || "";
      if (lookupLocalGharib(wtext)) {
        el.dataset.gharib = "1";
      }
    });
  }

  const jalalaynSurahCache = new Map();
  async function fetchWordMeaningOnline(surahNum, ayahNum, rawWord) {
    const key = `${surahNum}`;
    let map = jalalaynSurahCache.get(key);
    if (!map) {
      try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/ar.jalalayn`);
        if (res.ok) {
          const json = await res.json();
          map = new Map((json.data?.ayahs || []).map((a) => [a.numberInSurah, a.text]));
          jalalaynSurahCache.set(key, map);
        }
      } catch {}
    }

    const jalText = map?.get(ayahNum) || "";
    const normW = normWordKey(rawWord);
    const stem = normW.replace(/^(و|ف|ب|ل|ك)?(ال)?/, "");

    if (jalText && stem.length >= 2) {
      const chunks = jalText.split(/[،؛.]/).map((c) => c.trim()).filter(Boolean);
      for (let i = 0; i < chunks.length; i++) {
        if (normWordKey(chunks[i]).includes(stem)) {
          const snippet = [chunks[i], chunks[i + 1]].filter(Boolean).join("، ");
          return { text: snippet, source: "تفسير الجلالين (بيان المفردات)" };
        }
      }
      return { text: jalText, source: "تفسير الجلالين للآية" };
    }

    try {
      const res2 = await fetch(`https://api.alquran.cloud/v1/ayah/${surahNum}:${ayahNum}/ar.muyassar`);
      if (res2.ok) {
        const j2 = await res2.json();
        if (j2?.data?.text) return { text: j2.data.text, source: "التفسير الميسر" };
      }
    } catch {}

    return { text: "تعذر جلب معنى الكلمة حالياً — تأكد من الاتصال بالإنترنت.", source: "تنبيه" };
  }

  // ================= 2. UNIFIED PRO STATE & STOP COORDINATOR =================
  let gharibMode = false;
  let syncModeEnabled = localStorage.getItem("tilawat_sync_mode") !== "0";
  let isSyncPlaying = false;
  let syncTimestamps = [];
  let syncLastKey = "";
  let syncLastWordIdx = -1;
  let syncRafId = null;
  let currentPlaybackSpeed = 1;

  // Interactive Teacher Mode state
  let teacherActive = false;
  let teacherQueue = [];
  let teacherIdx = 0;
  let teacherWaitMultiplier = 1.25;
  let teacherRepeatEach = 1;
  let teacherCurRep = 1;
  let teacherTimerId = null;
  let teacherPhase = "idle";
  let teacherWaitEndTs = 0;
  let teacherWaitTotalMs = 0;

  // Cumulative Linking (الحصون الخمسة) state
  let cumActive = false;
  let cumSteps = [];
  let cumStepCursor = 0;
  let cumAyahCursor = 0;
  let cumWaitPause = false;
  let cumPauseTimer = null;

  const proAudio = new Audio();
  proAudio.crossOrigin = "anonymous";

  function clearSyncHighlights() {
    document.querySelectorAll(".qcf-word.sync-ayah-active, .qcf-word.sync-word-active, .qcf-word.teacher-wait-active").forEach((el) => {
      el.classList.remove("sync-ayah-active", "sync-word-active", "teacher-wait-active");
    });
  }

  function syncDrawerUIState() {
    const syncItem = document.getElementById("drawerSyncItem");
    const syncPill = document.getElementById("drawerSyncPill");
    if (syncItem && syncPill) {
      syncItem.classList.toggle("is-on", syncModeEnabled);
      syncPill.textContent = syncModeEnabled ? "مفعّل ✓" : "متوقف";
    }

    const teacherItem = document.getElementById("drawerTeacherItem");
    const teacherPill = document.getElementById("drawerTeacherPill");
    if (teacherItem && teacherPill) {
      teacherItem.classList.toggle("is-on-green", teacherActive);
      teacherPill.textContent = teacherActive ? "نشط (إيقاف)" : "بدء ◀";
    }

    document.querySelectorAll("#drawerSpeedGrid [data-pspeed]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.pspeed) === currentPlaybackSpeed);
    });

    const menuBtn = document.getElementById("proMoreMenuBtn");
    const menuDot = document.getElementById("proMenuDot");
    const hasActive = Boolean(teacherActive || cumActive || currentPlaybackSpeed !== 1);
    menuBtn?.classList.toggle("has-active-tool", hasActive);
    menuDot?.classList.toggle("hidden", !hasActive);
  }

  function stopAllProAudioModes(silent = false) {
    if (syncRafId) { cancelAnimationFrame(syncRafId); syncRafId = null; }
    isSyncPlaying = false;
    syncLastKey = "";
    syncLastWordIdx = -1;

    teacherActive = false;
    teacherPhase = "idle";
    if (teacherTimerId) { clearInterval(teacherTimerId); teacherTimerId = null; }

    cumActive = false;
    if (cumPauseTimer) { clearTimeout(cumPauseTimer); cumPauseTimer = null; }

    proAudio.pause();
    proAudio.currentTime = 0;
    proAudio.removeAttribute("src");
    proAudio.onended = null;
    proAudio.onerror = null;

    clearSyncHighlights();
    document.getElementById("proLiveBar")?.classList.add("hidden");
    syncDrawerUIState();

    if (!silent && typeof playBtn !== "undefined" && typeof SVG_PLAY !== "undefined") {
      playBtn.innerHTML = SVG_PLAY;
    }
  }

  const _origStopAudio = window.stopAudio;
  if (typeof _origStopAudio === "function") {
    window.stopAudio = function () {
      if (window.__proKeepAudioOnPageTurn) return;
      stopAllProAudioModes(true);
      return _origStopAudio.apply(this, arguments);
    };
  }

  // ================= 3. CLEAN HEADER & 3-LINES MENU (☰) SETUP =================
  const toolsStrip = document.querySelector(".header-tools-strip");

  // أ) إضافة زر «غريب» في الشريط العلوي
  if (toolsStrip && !document.getElementById("gharibModeBtn")) {
    const gBtn = document.createElement("button");
    gBtn.type = "button";
    gBtn.className = "header-chip-btn";
    gBtn.id = "gharibModeBtn";
    gBtn.title = "غريب القرآن (المس أي كلمة لمعرفة معناها المختصر فوراً)";
    gBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span>غريب</span>`;
    toolsStrip.insertBefore(gBtn, toolsStrip.firstChild);

    gBtn.addEventListener("click", () => {
      gharibMode = !gharibMode;
      gBtn.classList.toggle("gharib-on", gharibMode);
      document.getElementById("mushafApp")?.classList.toggle("gharib-active", gharibMode);
      if (gharibMode) {
        if (typeof hifzActive !== "undefined" && hifzActive && typeof setHifzModeActive === "function") {
          setHifzModeActive(false);
        }
        if (typeof wbwAudioMode !== "undefined" && wbwAudioMode) {
          document.getElementById("wbwAudioModeBtn")?.click();
        }
        markGharibWordsInDom();
        showToast("وضع «غريب القرآن» مفعّل — المس أي كلمة لمعرفة معناها المختصر 📖");
      } else {
        closeGharibPopover();
        showToast("تم إيقاف وضع غريب القرآن");
      }
    });

    document.getElementById("wbwAudioModeBtn")?.addEventListener("click", () => {
      if (gharibMode) gBtn.click();
    });
    document.getElementById("hifzModeBtn")?.addEventListener("click", () => {
      if (gharibMode) gBtn.click();
    });
  }

  // ب) إخفاء زر «أوفلاين» من الشريط العلوي ووضع زر الثلاث شرط (☰) مكانه
  const offlineBtnEl = document.getElementById("offlineManagerBtn");
  if (toolsStrip && !document.getElementById("proMoreMenuBtn")) {
    if (offlineBtnEl) offlineBtnEl.classList.add("hidden");

    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "header-chip-btn pro-menu-chip";
    menuBtn.id = "proMoreMenuBtn";
    menuBtn.title = "المزيد من الأدوات والمزايا";
    menuBtn.setAttribute("aria-label", "القائمة");
    menuBtn.innerHTML = `
      <span class="pro-menu-dot hidden" id="proMenuDot"></span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
        <line x1="4" y1="7" x2="20" y2="7"/>
        <line x1="4" y1="12" x2="20" y2="12"/>
        <line x1="4" y1="17" x2="20" y2="17"/>
      </svg>
    `;
    toolsStrip.appendChild(menuBtn);
  }

  // إزالة أي شريط إضافي أسفل مشغل الصوت إن وُجد للحفاظ على نظافة الشاشة
  document.getElementById("proAudioChips")?.remove();

  // ج) زر المحاكاة داخل قائمة خيارات الآية (#ayahActionModal)
  const actionScroll = document.querySelector("#ayahActionModal .sheet-scroll");
  if (actionScroll && !document.getElementById("actShadowingBtn")) {
    const sBtn = document.createElement("button");
    sBtn.className = "sheet-action-btn";
    sBtn.id = "actShadowingBtn";
    sBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" y1="19" x2="12" y2="23"/>
        <line x1="8" y1="23" x2="16" y2="23"/>
      </svg>
      <span>🎙️ وضع المحاكاة: سجّل تلاوتك وقارن بالشيخ</span>
    `;
    const compareBtn = document.getElementById("actCompareRecitersBtn");
    if (compareBtn && compareBtn.nextSibling) {
      actionScroll.insertBefore(sBtn, compareBtn.nextSibling);
    } else {
      actionScroll.prepend(sBtn);
    }
  }

  // د) إضافة نمط «التكرار التراكمي للربط (الحصون الخمسة)» داخل #repeatModal
  const repeatModeRow = document.getElementById("repeatModeRow");
  if (repeatModeRow && !repeatModeRow.querySelector('[data-rmode="cumulative"]')) {
    const cumBtn = document.createElement("button");
    cumBtn.className = "pill-btn";
    cumBtn.dataset.rmode = "cumulative";
    cumBtn.textContent = "🔗 التكرار التراكمي للربط (الحصون الخمسة)";
    repeatModeRow.appendChild(cumBtn);

    const previewDiv = document.createElement("div");
    previewDiv.id = "cumPlanPreviewBox";
    previewDiv.className = "cum-plan-preview hidden";
    repeatModeRow.parentElement.appendChild(previewDiv);

    const updateCumPreview = () => {
      const isCum = document.querySelector("#repeatModeRow .pill-btn.active")?.dataset.rmode === "cumulative";
      previewDiv.classList.toggle("hidden", !isCum);
      if (!isCum) return;
      const r = (typeof repeatTarget !== "undefined" && repeatTarget > 0) ? repeatTarget : 3;
      const qLen = (typeof ayahQueue !== "undefined" ? ayahQueue.length : 0);
      const firstA = qLen ? Number(ayahQueue[0].split(":")[1]) : 1;
      const secondA = qLen > 1 ? Number(ayahQueue[1].split(":")[1]) : firstA + 1;
      previewDiv.innerHTML = `
        <strong>خطة الحصون الخمسة (${qLen} آيات • ×${r} تكرار):</strong><br/>
        الآية ${firstA} (×${r}) ⟵ الآية ${secondA} (×${r}) ⟵ <b>ربط (${firstA} إلى ${secondA}) (×${r})</b> ⟵ وهكذا تراكمياً حتى إتقان المقطع كاملاً!
        <label style="display:flex; align-items:center; gap:7px; margin-top:6px; color:#f7f3e8; cursor:pointer;">
          <input type="checkbox" id="cumPauseAfterToggle" style="accent-color:#e0be74; width:15px; height:15px;" />
          <span>وقفة ترديد قصيرة (3 ثوانٍ) بعد كل آية</span>
        </label>
      `;
    };

    cumBtn.addEventListener("click", () => {
      repeatModeRow.querySelectorAll("[data-rmode]").forEach((b) => b.classList.remove("active"));
      cumBtn.classList.add("active");
      if (typeof repeatMode !== "undefined") repeatMode = "cumulative";
      updateCumPreview();
    });

    repeatModeRow.querySelectorAll('[data-rmode]:not([data-rmode="cumulative"])').forEach((b) => {
      b.addEventListener("click", updateCumPreview);
    });
    document.getElementById("repeatCountGrid")?.addEventListener("click", () => setTimeout(updateCumPreview, 20));
  }

  // هـ) حقن قائمة الثلاث شرط + النوافذ التفاعلية في DOM
  const injectedHtml = `
    <!-- قائمة الثلاث شرط المنظمة للأدوات والمزايا -->
    <div class="modal-backdrop hidden" id="proToolsDrawerModal">
      <div class="sheet-card">
        <div class="sheet-handle"></div>
        <div class="sheet-head">
          <div class="sheet-head-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="4" y1="7" x2="20" y2="7"/>
              <line x1="4" y1="12" x2="20" y2="12"/>
              <line x1="4" y1="17" x2="20" y2="17"/>
            </svg>
            <div>
              <h3>أدوات التلاوة والحفظ</h3>
              <div style="font-size:11px; color:var(--ui-muted);">مزايا تفاعلية مساعدة للقراءة والمراجعة</div>
            </div>
          </div>
          <button class="ctrl-round-btn" id="closeProDrawerBtn">✕</button>
        </div>

        <div class="sheet-scroll" style="gap:9px;">
          <!-- 1. التظليل المتزامن -->
          <button type="button" class="pro-drawer-item is-on" id="drawerSyncItem">
            <div class="pro-drawer-icon">✨</div>
            <div class="pro-drawer-text">
              <span class="pro-drawer-title">التظليل المتزامن مع التلاوة</span>
              <span class="pro-drawer-sub">تظليل الآية والكلمة لحظياً أثناء تلاوة السورة كاملة وتقليب الصفحات تلقائياً</span>
            </div>
            <span class="pro-drawer-pill" id="drawerSyncPill">مفعّل ✓</span>
          </button>

          <!-- 2. المصحف المعلم التفاعلي -->
          <button type="button" class="pro-drawer-item" id="drawerTeacherItem">
            <div class="pro-drawer-icon">🔁</div>
            <div class="pro-drawer-text">
              <span class="pro-drawer-title">المصحف المعلم التفاعلي</span>
              <span class="pro-drawer-sub">يقرأ الشيخ الآية ثم يتوقف تلقائياً لتردّد خلفه مع عدّاد زمني</span>
            </div>
            <span class="pro-drawer-pill" id="drawerTeacherPill">بدء ◀</span>
          </button>

          <!-- 3. وضع المحاكاة Shadowing -->
          <button type="button" class="pro-drawer-item" id="drawerShadowItem">
            <div class="pro-drawer-icon">🎙️</div>
            <div class="pro-drawer-text">
              <span class="pro-drawer-title">وضع المحاكاة (سجّل وقارن بالشيخ)</span>
              <span class="pro-drawer-sub">سجّل تلاوتك بالمايكروفون واستمع لها مباشرة بعد صوت الشيخ</span>
            </div>
            <span class="pro-drawer-pill">فتح ◀</span>
          </button>

          <!-- 4. التحكم في سرعة التلاوة -->
          <div class="pro-speed-box">
            <div style="display:flex; align-items:center; justify-content:space-between;">
              <span style="font-size:13px; font-weight:700; color:var(--gold);">⚡ سرعة التلاوة الصوتية</span>
              <span style="font-size:11px; color:var(--ui-muted);">يحافظ على نقاء صوت القارئ</span>
            </div>
            <div class="pro-speed-grid" id="drawerSpeedGrid">
              <button type="button" class="pro-speed-opt" data-pspeed="0.75">0.75x بطيء</button>
              <button type="button" class="pro-speed-opt active" data-pspeed="1">1x طبيعي</button>
              <button type="button" class="pro-speed-opt" data-pspeed="1.25">1.25x</button>
              <button type="button" class="pro-speed-opt" data-pspeed="1.5">1.5x سريع</button>
            </div>
          </div>

          <!-- 5. التحميل الأوفلاين -->
          <button type="button" class="pro-drawer-item" id="drawerOfflineItem">
            <div class="pro-drawer-icon">📥</div>
            <div class="pro-drawer-text">
              <span class="pro-drawer-title">حفظ المصحف أوفلاين (604 صفحة)</span>
              <span class="pro-drawer-sub">تنزيل صفحات وخطوط المصحف كاملة للقراءة بدون إنترنت</span>
            </div>
            <span class="pro-drawer-pill">إدارة ◀</span>
          </button>
        </div>
      </div>
    </div>

    <!-- كارت غريب القرآن العائم -->
    <div class="gharib-popover hidden" id="gharibPopover" role="dialog" aria-label="معنى الكلمة">
      <div class="gharib-pop-head">
        <div>
          <div class="gharib-word-title" id="gharibWordTitle">—</div>
          <div style="font-size:11px; color:var(--ui-muted);" id="gharibAyahMeta">—</div>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <span class="gharib-source-tag" id="gharibSourceTag">غريب القرآن</span>
          <button type="button" class="ctrl-round-btn" id="closeGharibPopBtn" style="width:28px; height:28px; font-size:12px;">✕</button>
        </div>
      </div>
      <div class="gharib-meaning-body" id="gharibMeaningBody">جاري البحث عن المعنى...</div>
      <div class="gharib-pop-actions">
        <button type="button" class="jump-tool-btn primary" id="gharibSpeakBtn" style="flex:1; padding:6px;">🔊 نطق الكلمة</button>
        <button type="button" class="jump-tool-btn" id="gharibFullTafsirBtn" style="flex:1; padding:6px;">📖 تفسير الآية</button>
      </div>
    </div>

    <!-- الشريط الحي للمعلم التفاعلي والتكرار التراكمي -->
    <div class="pro-live-bar hidden" id="proLiveBar">
      <div class="pro-live-head">
        <div>
          <div class="pro-live-badge" id="proLiveBadge">المعلم التفاعلي</div>
          <div style="font-size:11.5px; color:var(--ui-muted);" id="proLiveSub">—</div>
        </div>
        <button type="button" class="ctrl-round-btn" id="proLiveCloseBtn" style="width:30px; height:30px; font-size:13px; color:var(--danger);">✕</button>
      </div>
      <div class="pro-countdown-track hidden" id="proCountdownTrack">
        <div class="pro-countdown-fill" id="proCountdownFill"></div>
      </div>
      <div class="pro-live-btns">
        <button type="button" class="jump-tool-btn" id="proLiveReplayBtn" style="flex:1;">↺ إعادة الآية</button>
        <button type="button" class="jump-tool-btn primary" id="proLiveNextBtn" style="flex:1.2;">انتهيت، التالي ⏭️</button>
      </div>
    </div>

    <!-- نافذة إعداد المعلم التفاعلي (وقفة الترديد) -->
    <div class="modal-backdrop center-modal hidden" id="teacherSetupModal">
      <div class="sheet-card">
        <div class="sheet-head">
          <div class="sheet-head-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
            <div>
              <h3>المصحف المعلم التفاعلي</h3>
              <div style="font-size:11px; color:var(--ui-muted);">يقرأ الشيخ الآية ثم يتوقف تلقائياً لتردّد خلفه</div>
            </div>
          </div>
          <button class="ctrl-round-btn" id="closeTeacherModalBtn">✕</button>
        </div>

        <div>
          <div style="font-size:12px; color:var(--gold); font-weight:700; margin-bottom:5px;">القارئ المعلم:</div>
          <select id="teacherReciterSel" class="reciter-select" style="max-width:100%; padding:7px 10px;">
            <option value="husary_muallim">الشيخ محمود خليل الحصري (المصحف المعلم)</option>
            <option value="minsh_muallim">الشيخ محمد صديق المنشاوي (المصحف المعلم)</option>
            <option value="husary">الشيخ محمود خليل الحصري (مرتل)</option>
            <option value="minsh">الشيخ محمد صديق المنشاوي (مرتل)</option>
            <option value="afs">الشيخ مشاري راشد العفاسي</option>
            <option value="basit">الشيخ عبد الباسط عبد الصمد</option>
            <option value="maher">الشيخ ماهر المعيقلي</option>
          </select>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <div style="font-size:12px; color:var(--gold); font-weight:700; margin-bottom:5px;">من آية:</div>
            <select id="teacherStartAyah" class="reciter-select" style="max-width:100%; padding:6px 8px;"></select>
          </div>
          <div>
            <div style="font-size:12px; color:var(--gold); font-weight:700; margin-bottom:5px;">إلى آية:</div>
            <select id="teacherEndAyah" class="reciter-select" style="max-width:100%; padding:6px 8px;"></select>
          </div>
        </div>

        <div>
          <div style="font-size:12px; color:var(--gold); font-weight:700; margin-bottom:5px;">مدة وقفة الترديد بعد كل آية:</div>
          <div class="pills-row" id="teacherWaitRow">
            <button type="button" class="pill-btn" data-twait="1">نفس مدة الآية (1x)</button>
            <button type="button" class="pill-btn active" data-twait="1.25">مريحة (1.25x)</button>
            <button type="button" class="pill-btn" data-twait="1.5">للمبتدئين (1.5x)</button>
            <button type="button" class="pill-btn" data-twait="0">يدوية (حتى أضغط التالي)</button>
          </div>
        </div>

        <div>
          <div style="font-size:12px; color:var(--gold); font-weight:700; margin-bottom:5px;">تكرار كل آية مع الترديد:</div>
          <div class="repeat-grid" id="teacherRepRow">
            <button type="button" class="repeat-chip active" data-trep="1">1</button>
            <button type="button" class="repeat-chip" data-trep="2">2</button>
            <button type="button" class="repeat-chip" data-trep="3">3</button>
            <button type="button" class="repeat-chip" data-trep="5">5</button>
          </div>
        </div>

        <button type="button" class="primary-cta" id="startTeacherModeBtn">▶ بدء جلسة التلقين والترديد</button>
      </div>
    </div>

    <!-- نافذة وضع المحاكاة: سجّل صوتك وقارنه بالشيخ (Shadowing Studio) -->
    <div class="modal-backdrop hidden" id="shadowingModal">
      <div class="sheet-card" style="max-height:90vh;">
        <div class="sheet-handle"></div>
        <div class="sheet-head">
          <div class="sheet-head-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
            <div>
              <h3>وضع المحاكاة (سجّل وقارن بالشيخ)</h3>
              <div id="shadowAyahMeta" style="font-size:11px; color:var(--ui-muted);">—</div>
            </div>
          </div>
          <button class="ctrl-round-btn" id="closeShadowModalBtn">✕</button>
        </div>

        <div class="ayah-preview-box" id="shadowAyahText"></div>

        <div class="sheet-scroll" style="gap:10px;">
          <!-- 1) استماع للشيخ -->
          <div class="shadow-row" id="shadowSheikhRow">
            <div style="flex:1; min-width:0;">
              <div style="font-size:12px; color:var(--gold); font-weight:700; margin-bottom:4px;">1️⃣ تلاوة الشيخ المرجعية</div>
              <select id="shadowReciterSel" class="reciter-select" style="max-width:100%; padding:4px 8px; font-size:11.5px;">
                <option value="husary_muallim">الحصري (المصحف المعلم)</option>
                <option value="husary">الشيخ محمود خليل الحصري</option>
                <option value="minsh">الشيخ محمد صديق المنشاوي</option>
                <option value="basit">الشيخ عبد الباسط عبد الصمد</option>
                <option value="afs">الشيخ مشاري راشد العفاسي</option>
                <option value="maher">الشيخ ماهر المعيقلي</option>
              </select>
            </div>
            <button type="button" class="play-btn" id="shadowPlaySheikhBtn" title="استماع للشيخ">▶</button>
          </div>

          <!-- 2) تسجيل صوت المستخدم -->
          <div class="shadow-wave-box">
            <div style="width:100%; display:flex; justify-content:space-between; font-size:12px;">
              <span style="color:var(--gold); font-weight:700;">2️⃣ سجّل تلاوتك بالمايكروفون</span>
              <span id="shadowRecTimer" style="font-family:monospace; color:#fca5a5;">00:00</span>
            </div>
            <canvas id="shadowWaveCanvas" width="460" height="58"></canvas>
            <button type="button" class="shadow-rec-btn" id="shadowRecordBtn" title="اضغط للتسجيل / الإيقاف">🎙️</button>
            <div id="shadowRecHint" style="font-size:11.5px; color:var(--ui-muted);">اضغط على المايكروفون واقرأ الآية، ثم اضغط مجدداً للإيقاف</div>
          </div>

          <!-- 3) المقارنة المباشرة -->
          <div class="shadow-row hidden" id="shadowUserRow">
            <div style="flex:1;">
              <div style="font-size:12.5px; font-weight:700; color:#6ee7b7;">3️⃣ تسجيلك جاهز للمقارنة ✓</div>
              <div id="shadowDurationCompare" style="font-size:11px; color:var(--ui-muted); margin-top:2px;">—</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="jump-tool-btn" id="shadowPlayMineBtn" style="padding:7px 11px;">▶ صوتي</button>
              <button type="button" class="jump-tool-btn primary" id="shadowCompareAutoBtn" style="padding:7px 11px;">🔁 الشيخ ← صوتي</button>
            </div>
          </div>
        </div>

        <div class="sheet-footer-row">
          <button type="button" class="jump-tool-btn" id="shadowPrevAyahBtn" style="padding:7px 14px;">→ الآية السابقة</button>
          <button type="button" class="jump-tool-btn" id="shadowDownloadMineBtn" style="padding:7px 12px;" disabled>⬇ حفظ صوتي</button>
          <button type="button" class="jump-tool-btn" id="shadowNextAyahBtn" style="padding:7px 14px;">الآية التالية ←</button>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", injectedHtml);
  syncDrawerUIState();

  // ================= 3B. 3-LINES DRAWER EVENTS =================
  const proDrawerModal = document.getElementById("proToolsDrawerModal");

  document.getElementById("proMoreMenuBtn")?.addEventListener("click", () => {
    syncDrawerUIState();
    proDrawerModal?.classList.remove("hidden");
  });

  document.getElementById("closeProDrawerBtn")?.addEventListener("click", () => {
    proDrawerModal?.classList.add("hidden");
  });

  proDrawerModal?.addEventListener("click", (e) => {
    if (e.target === proDrawerModal) proDrawerModal.classList.add("hidden");
  });

  document.getElementById("drawerSyncItem")?.addEventListener("click", () => {
    syncModeEnabled = !syncModeEnabled;
    localStorage.setItem("tilawat_sync_mode", syncModeEnabled ? "1" : "0");
    if (!syncModeEnabled && isSyncPlaying) {
      if (syncRafId) { cancelAnimationFrame(syncRafId); syncRafId = null; }
      isSyncPlaying = false;
      clearSyncHighlights();
    }
    syncDrawerUIState();
    showToast(syncModeEnabled ? "التظليل المتزامن مفعّل ✨" : "تم إيقاف التظليل المتزامن");
  });

  document.getElementById("drawerTeacherItem")?.addEventListener("click", () => {
    proDrawerModal?.classList.add("hidden");
    if (teacherActive) {
      stopAllProAudioModes();
      showToast("تم إيقاف وضع المعلم التفاعلي");
    } else {
      openTeacherSetupModal();
    }
  });

  document.getElementById("drawerShadowItem")?.addEventListener("click", () => {
    proDrawerModal?.classList.add("hidden");
    const firstWord = document.querySelector(`#mpage_${currentPage} .qcf-word[data-vkey]`);
    if (firstWord) {
      const [s, a] = firstWord.dataset.vkey.split(":").map(Number);
      openShadowingModal(s, a);
    } else {
      openShadowingModal(currentSurah.n, 1);
    }
  });

  document.querySelectorAll("#drawerSpeedGrid [data-pspeed]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentPlaybackSpeed = Number(btn.dataset.pspeed) || 1;
      if (mainAudioEl) {
        mainAudioEl.playbackRate = currentPlaybackSpeed;
        mainAudioEl.preservesPitch = true;
      }
      proAudio.playbackRate = currentPlaybackSpeed;
      proAudio.preservesPitch = true;
      syncDrawerUIState();
      showToast(`سرعة التلاوة: ${currentPlaybackSpeed}x`);
    });
  });

  document.getElementById("drawerOfflineItem")?.addEventListener("click", () => {
    proDrawerModal?.classList.add("hidden");
    document.getElementById("offlineManagerBtn")?.click();
  });

  // ================= 4. GHARIB AL-QURAN INTERACTION ENGINE =================
// ================= 4. GHARIB AL-QURAN INTERACTION ENGINE =================
  const gharibPopover = document.getElementById("gharibPopover");
  let activeGharibWordEl = null;
  let activeGharibSurah = 1;
  let activeGharibAyah = 1;

  function closeGharibPopover() {
    gharibPopover?.classList.add("hidden");
    activeGharibWordEl = null;
  }

  function openGharibForWord(wordEl) {
    if (!wordEl || !gharibPopover) return;
    const rawWord = (wordEl.dataset.wtext || wordEl.textContent || "").trim();
    const localMeaning = lookupLocalGharib(rawWord);
    if (!localMeaning) return;

    // إغلاق قائمة خيارات الآية إن وُجدت لمنع تداخلها خلف الكارت
    document.getElementById("ayahActionModal")?.classList.add("hidden");

    activeGharibWordEl = wordEl;
    const vkey = wordEl.dataset.vkey || "1:1";
    const [sNum, aNum] = vkey.split(":").map(Number);
    activeGharibSurah = sNum;
    activeGharibAyah = aNum;
    const sObj = (typeof SURAHS !== "undefined") ? SURAHS.find((s) => s.n === sNum) : null;

    document.getElementById("gharibWordTitle").textContent = rawWord || "كلمة قرآنية";
    document.getElementById("gharibAyahMeta").textContent = `سورة ${sObj ? sObj.name : sNum} • الآية ${aNum}`;
    document.getElementById("gharibSourceTag").textContent = "غريب القرآن";
    document.getElementById("gharibMeaningBody").textContent = localMeaning;

    const rect = wordEl.getBoundingClientRect();
    gharibPopover.classList.remove("hidden");
    const popW = Math.min(350, window.innerWidth - 24);
    const popH = 210;
    let left = rect.left + rect.width / 2 - popW / 2;
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
    let top = rect.top > popH + 24 ? rect.top - popH - 10 : rect.bottom + 12;
    top = Math.max(12, Math.min(window.innerHeight - popH - 12, top));
    gharibPopover.style.left = `${left}px`;
    gharibPopover.style.top = `${top}px`;
  }

  document.getElementById("closeGharibPopBtn")?.addEventListener("click", closeGharibPopover);

  document.getElementById("gharibSpeakBtn")?.addEventListener("click", () => {
    if (activeGharibWordEl && typeof playWordAudio === "function") {
      playWordAudio(activeGharibWordEl);
    }
  });

  document.getElementById("gharibFullTafsirBtn")?.addEventListener("click", () => {
    const s = activeGharibSurah;
    const a = activeGharibAyah;
    closeGharibPopover();
    if (typeof openTafsirModal === "function") openTafsirModal(s, a);
  });

  const sliderEl = document.getElementById("mushafSlider");
  if (sliderEl) {
    let gDownPos = { x: 0, y: 0 };

    // منع بدء تايمر الضغطة المطولة على الكلمات المميزة بخط في وضع غريب القرآن
    sliderEl.addEventListener("pointerdown", (e) => {
      gDownPos = { x: e.clientX, y: e.clientY };
      if (!gharibMode) return;
      if (typeof isPickingEndAyah !== "undefined" && isPickingEndAyah) return;

      const word = e.target.closest(".qcf-word");
      if (word && word.dataset.gharib === "1") {
        e.stopImmediatePropagation();
      }
    }, true);

    sliderEl.addEventListener("pointerup", (e) => {
      if (!gharibMode) return;
      if (typeof isPickingEndAyah !== "undefined" && isPickingEndAyah) return;
      const moved = Math.hypot(e.clientX - gDownPos.x, e.clientY - gDownPos.y) > 12;

      const word = e.target.closest(".qcf-word");
      if (!moved && word && word.dataset.gharib === "1") {
        e.stopImmediatePropagation();
        openGharibForWord(word);
      } else {
        closeGharibPopover();
      }
    }, true);

    const pageObserver = new MutationObserver(() => {
      if (gharibMode) markGharibWordsInDom();
    });
    pageObserver.observe(sliderEl, { childList: true });
  }

  document.addEventListener("pointerdown", (e) => {
    if (gharibPopover && !gharibPopover.classList.contains("hidden")) {
      if (!e.target.closest("#gharibPopover") && !e.target.closest(".qcf-word[data-gharib='1']")) {
        closeGharibPopover();
      }
    }
  });

  // ================= 5. SYNCED FULL-SURAH RECITATION =================
  const QDC_SYNC_RECITER_IDS = {
    minsh: 9,
    husary: 6,
    husary_muallim: 12,
    afs: 7,
    basit: 2,
    shrim: 10
  };
  const syncDataCache = new Map();

  async function fetchSurahSyncAudio(reciterKey, surahNum) {
    const qdcId = QDC_SYNC_RECITER_IDS[reciterKey];
    if (!qdcId) return null;
    const cacheKey = `${qdcId}_${surahNum}`;
    if (syncDataCache.has(cacheKey)) return syncDataCache.get(cacheKey);

    try {
      const url = `https://api.quran.com/api/v4/chapter_recitations/${qdcId}/${surahNum}?segments=true`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = await res.json();
      const af = json?.audio_file;
      if (!af?.audio_url || !Array.isArray(af.timestamps) || !af.timestamps.length) return null;
      const pack = { audioUrl: af.audio_url, timestamps: af.timestamps };
      syncDataCache.set(cacheKey, pack);
      return pack;
    } catch {
      return null;
    }
  }

  async function ensureVerseVisibleOnScreen(vkey) {
    const existingEl = document.querySelector(`.qcf-word[data-vkey="${vkey}"]`);
    if (existingEl) {
      const pageDiv = existingEl.closest(".mushaf-page");
      const targetP = Number(pageDiv?.dataset.page || 0);
      if (targetP && typeof currentPage !== "undefined" && targetP !== currentPage) {
        pageDiv.scrollIntoView({ behavior: "smooth", inline: "start", block: "start" });
      }
      return;
    }

    const vObj = (typeof versesByKey !== "undefined") ? versesByKey.get(vkey) : null;
    let targetPage = vObj?.page || 0;
    if (!targetPage && typeof fullSearchIndex !== "undefined" && Array.isArray(fullSearchIndex)) {
      const [s, a] = vkey.split(":").map(Number);
      const found = fullSearchIndex.find((x) => x.s === s && x.a === a);
      if (found) targetPage = found.p;
    }
    if (!targetPage && typeof currentPage !== "undefined") {
      targetPage = Math.min(604, currentPage + 1);
    }

    if (targetPage && typeof openMushafAtPage === "function" && targetPage !== currentPage) {
      if (typeof loadedPages !== "undefined" && loadedPages.includes(targetPage)) {
        document.getElementById(`mpage_${targetPage}`)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "start" });
      } else {
        window.__proKeepAudioOnPageTurn = true;
        try {
          await openMushafAtPage(targetPage);
        } finally {
          window.__proKeepAudioOnPageTurn = false;
        }
      }
    }
  }

  function highlightSyncedWordAndAyah(vkey, wordPos1Based) {
    if (vkey !== syncLastKey) {
      clearSyncHighlights();
      syncLastKey = vkey;
      syncLastWordIdx = -1;
      ensureVerseVisibleOnScreen(vkey);
    }

    const verseSpans = Array.from(document.querySelectorAll(`.qcf-word[data-vkey="${vkey}"]`));
    if (!verseSpans.length) return;

    verseSpans.forEach((el) => el.classList.add("sync-ayah-active"));

    if (wordPos1Based > 0 && wordPos1Based !== syncLastWordIdx) {
      verseSpans.forEach((el) => el.classList.remove("sync-word-active"));
      const spokenSpans = verseSpans.filter((el) => el.dataset.wend !== "1");
      const targetWord = spokenSpans[wordPos1Based - 1];
      if (targetWord) {
        targetWord.classList.add("sync-word-active");
        syncLastWordIdx = wordPos1Based;
      }
    }
  }

  function findActiveTimestamp(ms) {
    let lo = 0;
    let hi = syncTimestamps.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const t = syncTimestamps[mid];
      if (ms < t.timestamp_from) hi = mid - 1;
      else if (ms > t.timestamp_to) lo = mid + 1;
      else return t;
    }
    return null;
  }

  function runSyncHighlightLoop() {
    if (!isSyncPlaying) return;
    const audioEl = document.getElementById("audioPlayer");
    if (!audioEl || audioEl.paused) return;

    const ms = audioEl.currentTime * 1000;
    const activeTs = findActiveTimestamp(ms);
    if (activeTs && activeTs.verse_key) {
      let wordPos = 0;
      if (Array.isArray(activeTs.segments) && activeTs.segments.length) {
        for (let i = 0; i < activeTs.segments.length; i++) {
          const seg = activeTs.segments[i];
          if (!Array.isArray(seg) || seg.length < 3) continue;
          const pos = seg.length >= 4 ? Number(seg[1]) : Number(seg[0]);
          const sMs = seg.length >= 4 ? Number(seg[2]) : Number(seg[1]);
          const eMs = seg.length >= 4 ? Number(seg[3]) : Number(seg[2]);
          if (ms >= sMs && ms <= eMs) {
            wordPos = pos;
            break;
          }
        }
      }
      highlightSyncedWordAndAyah(activeTs.verse_key, wordPos);
      const statusEl = document.getElementById("audioStatus");
      if (statusEl && typeof currentSurah !== "undefined") {
        const aNum = activeTs.verse_key.split(":")[1];
        statusEl.textContent = `✨ تلاوة متزامنة • سورة ${currentSurah.name} • الآية ${aNum}`;
      }
    }
    syncRafId = requestAnimationFrame(runSyncHighlightLoop);
  }

  const mainPlayBtn = document.getElementById("playBtn");
  const mainAudioEl = document.getElementById("audioPlayer");

  if (mainPlayBtn && mainAudioEl) {
    mainPlayBtn.addEventListener("click", async (e) => {
      if (!syncModeEnabled) return;
      if (typeof ayahQueue !== "undefined" && ayahQueue.length > 0) return;

      if (isSyncPlaying && mainAudioEl.dataset.proSync === "1") {
        e.stopImmediatePropagation();
        if (!mainAudioEl.paused) {
          mainAudioEl.pause();
          isPlaying = false;
          if (syncRafId) { cancelAnimationFrame(syncRafId); syncRafId = null; }
          mainPlayBtn.innerHTML = SVG_PLAY;
          document.getElementById("audioStatus").textContent = "تلاوة متزامنة — متوقفة مؤقتاً";
        } else {
          mainAudioEl.play().then(() => {
            isPlaying = true;
            mainPlayBtn.innerHTML = SVG_PAUSE;
            runSyncHighlightLoop();
          }).catch(() => {});
        }
        return;
      }

      const recKey = typeof currentReciter !== "undefined" ? currentReciter : "minsh";
      const sNum = typeof currentSurah !== "undefined" ? currentSurah.n : 1;
      if (!QDC_SYNC_RECITER_IDS[recKey]) return;

      e.stopImmediatePropagation();
      stopAllProAudioModes(true);
      document.getElementById("audioStatus").textContent = "جاري تجهيز التلاوة المتزامنة والتوقيتات...";

      const pack = await fetchSurahSyncAudio(recKey, sNum);
      if (!pack) {
        document.getElementById("audioStatus").textContent = "تشغيل السورة بالوضع العادي...";
        if (typeof toggleAudio === "function") toggleAudio();
        return;
      }

      syncTimestamps = pack.timestamps;
      syncLastKey = "";
      syncLastWordIdx = -1;

      mainAudioEl.src = pack.audioUrl;
      mainAudioEl.dataset.proSync = "1";
      mainAudioEl.playbackRate = currentPlaybackSpeed;
      mainAudioEl.preservesPitch = true;

      try {
        await mainAudioEl.play();
        isSyncPlaying = true;
        isPlaying = true;
        isPlayingQueue = false;
        mainPlayBtn.innerHTML = SVG_PAUSE;
        runSyncHighlightLoop();
        if (typeof updateMediaSession === "function") {
          updateMediaSession(`سورة ${currentSurah.name} (متزامن)`, MUSHAF_RECITERS[recKey]?.name);
        }
      } catch {
        isSyncPlaying = false;
        mainAudioEl.dataset.proSync = "";
        showToast("تعذر بدء التلاوة المتزامنة حالياً.");
      }
    }, true);

    mainAudioEl.addEventListener("ended", () => {
      if (isSyncPlaying) {
        isSyncPlaying = false;
        mainAudioEl.dataset.proSync = "";
        if (syncRafId) { cancelAnimationFrame(syncRafId); syncRafId = null; }
        clearSyncHighlights();
      }
    });

    mainAudioEl.addEventListener("seeked", () => {
      if (isSyncPlaying) {
        syncLastKey = "";
        runSyncHighlightLoop();
      }
    });
  }

  // ================= 6. INTERACTIVE TEACHER MODE (المصحف المعلم التفاعلي) =================
  const teacherModal = document.getElementById("teacherSetupModal");
  const liveBar = document.getElementById("proLiveBar");
  const liveBadge = document.getElementById("proLiveBadge");
  const liveSub = document.getElementById("proLiveSub");
  const countdownTrack = document.getElementById("proCountdownTrack");
  const countdownFill = document.getElementById("proCountdownFill");

  function openTeacherSetupModal() {
    const sObj = typeof currentSurah !== "undefined" ? currentSurah : { n: 1, name: "الفاتحة", ayat: 7 };
    const startSel = document.getElementById("teacherStartAyah");
    const endSel = document.getElementById("teacherEndAyah");
    const recSel = document.getElementById("teacherReciterSel");

    if (recSel && typeof currentReciter !== "undefined") {
      const optExists = Array.from(recSel.options).some((o) => o.value === currentReciter);
      if (optExists) recSel.value = currentReciter;
    }

    let opts = "";
    for (let a = 1; a <= sObj.ayat; a++) opts += `<option value="${a}">الآية ${a}</option>`;
    startSel.innerHTML = opts;
    endSel.innerHTML = opts;

    const firstSpan = document.querySelector(`#mpage_${currentPage} .qcf-word[data-vkey]`);
    let defaultStart = 1;
    if (firstSpan) {
      const [fs, fa] = firstSpan.dataset.vkey.split(":").map(Number);
      if (fs === sObj.n) defaultStart = fa;
    }
    startSel.value = String(defaultStart);
    endSel.value = String(Math.min(sObj.ayat, defaultStart + 9));

    startSel.onchange = () => {
      if (Number(endSel.value) < Number(startSel.value)) endSel.value = startSel.value;
    };
    endSel.onchange = () => {
      if (Number(endSel.value) < Number(startSel.value)) startSel.value = endSel.value;
    };

    teacherModal.classList.remove("hidden");
  }

  document.getElementById("closeTeacherModalBtn")?.addEventListener("click", () => teacherModal.classList.add("hidden"));
  teacherModal?.addEventListener("click", (e) => { if (e.target === teacherModal) teacherModal.classList.add("hidden"); });

  document.querySelectorAll("#teacherWaitRow [data-twait]").forEach((btn) => {
    btn.addEventListener("click", () => {
      teacherWaitMultiplier = Number(btn.dataset.twait);
      document.querySelectorAll("#teacherWaitRow [data-twait]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.querySelectorAll("#teacherRepRow [data-trep]").forEach((btn) => {
    btn.addEventListener("click", () => {
      teacherRepeatEach = Number(btn.dataset.trep);
      document.querySelectorAll("#teacherRepRow [data-trep]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  document.getElementById("reciterSelect")?.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "minsh_muallim" || val === "husary_muallim") {
      showToast("💡 نصيحة: افتح قائمة (☰) واختر «المصحف المعلم التفاعلي» لإضافة وقفة ترديد!");
    }
  });

  let teacherReciterKey = "husary_muallim";

  async function playTeacherStep() {
    if (!teacherActive) return;
    if (teacherIdx >= teacherQueue.length) {
      stopAllProAudioModes();
      showToast("أحسنت! اكتملت جلسة التلقين والترديد بنجاح ✓");
      return;
    }

    const vkey = teacherQueue[teacherIdx];
    const [sNum, aNum] = vkey.split(":").map(Number);
    const sObj = SURAHS.find((s) => s.n === sNum);
    const url = getAyahAudioUrl(teacherReciterKey, sNum, aNum);
    if (!url) {
      stopAllProAudioModes();
      return showToast("الصوت غير متاح لهذا القارئ.");
    }

    await ensureVerseVisibleOnScreen(vkey);
    clearSyncHighlights();
    document.querySelectorAll(`.qcf-word[data-vkey="${vkey}"]`).forEach((el) => el.classList.add("sync-ayah-active"));

    teacherPhase = "recite";
    liveBar.classList.remove("hidden", "wait-phase");
    countdownTrack.classList.add("hidden");
    liveBadge.textContent = `🎧 استمع للشيخ الآن...`;
    liveSub.textContent = `سورة ${sObj ? sObj.name : ""} • الآية ${aNum} (${teacherIdx + 1}/${teacherQueue.length}) • التكرار ${teacherCurRep}/${teacherRepeatEach}`;

    proAudio.src = url;
    proAudio.playbackRate = currentPlaybackSpeed;
    proAudio.preservesPitch = true;

    proAudio.onended = () => {
      if (!teacherActive) return;
      startTeacherWaitPhase(vkey, proAudio.duration || 4);
    };
    proAudio.onerror = () => {
      if (!teacherActive) return;
      showToast("تعذر تحميل صوت الآية — جاري تخطيها...");
      advanceTeacherQueue();
    };
    proAudio.play().catch(() => {
      showToast("تعذر تشغيل الصوت، تأكد من الاتصال بالإنترنت.");
    });
  }

  function startTeacherWaitPhase(vkey, ayahDurationSec) {
    teacherPhase = "wait";
    clearSyncHighlights();
    document.querySelectorAll(`.qcf-word[data-vkey="${vkey}"]`).forEach((el) => el.classList.add("teacher-wait-active"));
    liveBar.classList.add("wait-phase");

    if (teacherWaitMultiplier === 0) {
      countdownTrack.classList.add("hidden");
      liveBadge.textContent = "🗣️ دورك الآن — ردّد الآية ثم اضغط «التالي»";
      return;
    }

    teacherWaitTotalMs = Math.max(2500, Math.round(ayahDurationSec * 1000 * teacherWaitMultiplier));
    teacherWaitEndTs = Date.now() + teacherWaitTotalMs;
    countdownTrack.classList.remove("hidden");
    countdownFill.style.width = "100%";

    if (teacherTimerId) clearInterval(teacherTimerId);
    teacherTimerId = setInterval(() => {
      if (!teacherActive || teacherPhase !== "wait") {
        clearInterval(teacherTimerId);
        return;
      }
      const leftMs = Math.max(0, teacherWaitEndTs - Date.now());
      const pct = Math.max(0, (leftMs / teacherWaitTotalMs) * 100);
      countdownFill.style.width = `${pct}%`;
      liveBadge.textContent = `🗣️ دورك الآن — ردّد الآية (متبقي ${Math.ceil(leftMs / 1000)} ث)`;
      if (leftMs <= 0) {
        clearInterval(teacherTimerId);
        teacherTimerId = null;
        advanceTeacherQueue();
      }
    }, 100);
  }

  function advanceTeacherQueue() {
    if (teacherTimerId) { clearInterval(teacherTimerId); teacherTimerId = null; }
    if (teacherCurRep < teacherRepeatEach) {
      teacherCurRep++;
    } else {
      teacherCurRep = 1;
      teacherIdx++;
    }
    playTeacherStep();
  }

  document.getElementById("startTeacherModeBtn")?.addEventListener("click", () => {
    const sNum = currentSurah.n;
    const startA = Number(document.getElementById("teacherStartAyah").value || 1);
    const endA = Number(document.getElementById("teacherEndAyah").value || startA);
    teacherReciterKey = document.getElementById("teacherReciterSel").value || "husary_muallim";

    if (typeof stopAudio === "function") stopAudio();
    stopAllProAudioModes(true);

    teacherQueue = [];
    for (let a = startA; a <= endA; a++) teacherQueue.push(`${sNum}:${a}`);
    teacherIdx = 0;
    teacherCurRep = 1;
    teacherActive = true;

    teacherModal.classList.add("hidden");
    syncDrawerUIState();
    playTeacherStep();
  });

  document.getElementById("proLiveCloseBtn")?.addEventListener("click", () => {
    stopAllProAudioModes();
    showToast("تم الإيقاف.");
  });

  document.getElementById("proLiveReplayBtn")?.addEventListener("click", () => {
    if (teacherActive) {
      if (teacherTimerId) { clearInterval(teacherTimerId); teacherTimerId = null; }
      playTeacherStep();
    } else if (cumActive) {
      if (cumPauseTimer) { clearTimeout(cumPauseTimer); cumPauseTimer = null; }
      playCumulativeCurrentAyah();
    }
  });

  document.getElementById("proLiveNextBtn")?.addEventListener("click", () => {
    if (teacherActive) {
      proAudio.pause();
      advanceTeacherQueue();
    } else if (cumActive) {
      proAudio.pause();
      if (cumPauseTimer) { clearTimeout(cumPauseTimer); cumPauseTimer = null; }
      advanceCumulativeCursor();
    }
  });

  // ================= 7. CUMULATIVE LINKING REPEAT (طريقة الحصون الخمسة) =================
  function buildCumulativePlan(keys, repeatCount) {
    const r = repeatCount > 0 ? repeatCount : 3;
    const plan = [];

    for (let i = 0; i < keys.length; i++) {
      const aNum = keys[i].split(":")[1];
      for (let rep = 1; rep <= r; rep++) {
        plan.push({
          label: `حفظ الآية ${aNum} بمفردها (تكرار ${rep}/${r})`,
          ayahs: [keys[i]]
        });
      }
      if (i > 0) {
        const firstA = keys[0].split(":")[1];
        const linkSlice = keys.slice(0, i + 1);
        for (let rep = 1; rep <= r; rep++) {
          plan.push({
            label: `🔗 ربط الآيات (${firstA} إلى ${aNum}) • تكرار ${rep}/${r}`,
            ayahs: linkSlice
          });
        }
      }
    }
    return plan;
  }

  async function playCumulativeCurrentAyah() {
    if (!cumActive) return;
    if (cumStepCursor >= cumSteps.length) {
      if (typeof repeatTarget !== "undefined" && repeatTarget === 0) {
        cumStepCursor = 0;
        cumAyahCursor = 0;
      } else {
        stopAllProAudioModes();
        showToast("ما شاء الله! اكتملت خطة الحصون الخمسة للربط التراكمي ✓");
        return;
      }
    }

    const step = cumSteps[cumStepCursor];
    const vkey = step.ayahs[cumAyahCursor];
    const [sNum, aNum] = vkey.split(":").map(Number);
    const sObj = SURAHS.find((s) => s.n === sNum);
    const url = getAyahAudioUrl(currentReciter, sNum, aNum);
    if (!url) {
      stopAllProAudioModes();
      return showToast("التشغيل آية بآية غير متاح لهذا القارئ.");
    }

    await ensureVerseVisibleOnScreen(vkey);
    clearSyncHighlights();
    document.querySelectorAll(`.qcf-word[data-vkey="${vkey}"]`).forEach((el) => el.classList.add("sync-ayah-active"));

    liveBar.classList.remove("hidden", "wait-phase");
    countdownTrack.classList.add("hidden");
    liveBadge.textContent = `🔗 المرحلة ${cumStepCursor + 1} من ${cumSteps.length}`;
    liveSub.textContent = `${step.label} — سورة ${sObj ? sObj.name : ""} (الآية ${aNum})`;

    proAudio.src = url;
    proAudio.playbackRate = currentPlaybackSpeed;
    proAudio.preservesPitch = true;

    proAudio.onended = () => {
      if (!cumActive) return;
      if (cumWaitPause) {
        liveBar.classList.add("wait-phase");
        liveBadge.textContent = "🗣️ وقفة ترديد قصيرة (3 ثوانٍ)...";
        cumPauseTimer = setTimeout(() => advanceCumulativeCursor(), 3000);
      } else {
        advanceCumulativeCursor();
      }
    };
    proAudio.onerror = () => {
      if (!cumActive) return;
      advanceCumulativeCursor();
    };
    proAudio.play().catch(() => showToast("تعذر تشغيل صوت الآية."));
  }

  function advanceCumulativeCursor() {
    if (!cumActive) return;
    const step = cumSteps[cumStepCursor];
    cumAyahCursor++;
    if (!step || cumAyahCursor >= step.ayahs.length) {
      cumAyahCursor = 0;
      cumStepCursor++;
    }
    playCumulativeCurrentAyah();
  }

  document.getElementById("startRangePlayBtn")?.addEventListener("click", (e) => {
    const activeMode = document.querySelector("#repeatModeRow .pill-btn.active")?.dataset.rmode;
    if (activeMode !== "cumulative") return;

    e.stopImmediatePropagation();
    document.getElementById("repeatModal")?.classList.add("hidden");

    if (!ayahQueue || !ayahQueue.length) return;
    if (typeof stopAudio === "function") stopAudio();
    stopAllProAudioModes(true);

    cumWaitPause = Boolean(document.getElementById("cumPauseAfterToggle")?.checked);
    cumSteps = buildCumulativePlan(ayahQueue, typeof repeatTarget !== "undefined" ? repeatTarget : 3);
    cumStepCursor = 0;
    cumAyahCursor = 0;
    cumActive = true;
    syncDrawerUIState();
    document.getElementById("clearSelWrap")?.classList.remove("hidden");
    playCumulativeCurrentAyah();
  }, true);

  // ================= 8. SHADOWING STUDIO (سجّل صوتك وقارنه بالشيخ) =================
  const shadowModal = document.getElementById("shadowingModal");
  const shadowWaveCanvas = document.getElementById("shadowWaveCanvas");
  const shadowRecBtn = document.getElementById("shadowRecordBtn");
  const shadowSheikhAudio = new Audio();
  const shadowUserAudio = new Audio();

  let shadowSurah = 1;
  let shadowAyah = 1;
  let shadowMediaRecorder = null;
  let shadowStream = null;
  let shadowAudioCtx = null;
  let shadowAnalyser = null;
  let shadowWaveRaf = null;
  let shadowRecTimerId = null;
  let shadowRecStartTs = 0;
  let shadowUserBlob = null;
  let shadowUserUrl = null;
  let shadowUserDurSec = 0;
  let shadowSheikhDurSec = 0;
  let shadowIsRecording = false;
  let shadowCompareChain = false;

  function stopShadowPlayback() {
    shadowCompareChain = false;
    shadowSheikhAudio.pause();
    shadowSheikhAudio.currentTime = 0;
    shadowUserAudio.pause();
    shadowUserAudio.currentTime = 0;
    document.getElementById("shadowSheikhRow")?.classList.remove("active-row");
    document.getElementById("shadowUserRow")?.classList.remove("active-row");
    const spb = document.getElementById("shadowPlaySheikhBtn");
    if (spb) spb.textContent = "▶";
  }

  function stopShadowMicResources() {
    shadowIsRecording = false;
    shadowRecBtn?.classList.remove("recording");
    if (shadowRecBtn) shadowRecBtn.textContent = "🎙️";
    if (shadowRecTimerId) { clearInterval(shadowRecTimerId); shadowRecTimerId = null; }
    if (shadowWaveRaf) { cancelAnimationFrame(shadowWaveRaf); shadowWaveRaf = null; }
    if (shadowStream) {
      shadowStream.getTracks().forEach((t) => t.stop());
      shadowStream = null;
    }
    if (shadowAudioCtx) {
      try { shadowAudioCtx.close(); } catch {}
      shadowAudioCtx = null;
    }
  }

  function clearShadowWaveform() {
    if (!shadowWaveCanvas) return;
    const ctx = shadowWaveCanvas.getContext("2d");
    ctx.clearRect(0, 0, shadowWaveCanvas.width, shadowWaveCanvas.height);
    ctx.strokeStyle = "rgba(224, 190, 116, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, shadowWaveCanvas.height / 2);
    ctx.lineTo(shadowWaveCanvas.width, shadowWaveCanvas.height / 2);
    ctx.stroke();
  }

  function drawShadowWaveform() {
    if (!shadowIsRecording || !shadowAnalyser || !shadowWaveCanvas) return;
    const ctx = shadowWaveCanvas.getContext("2d");
    const W = shadowWaveCanvas.width;
    const H = shadowWaveCanvas.height;
    const data = new Uint8Array(shadowAnalyser.fftSize);
    shadowAnalyser.getByteTimeDomainData(data);

    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = "#e0be74";
    ctx.beginPath();
    const sliceW = W / data.length;
    let x = 0;
    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 128.0;
      const y = (v * H) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceW;
    }
    ctx.lineTo(W, H / 2);
    ctx.stroke();
    shadowWaveRaf = requestAnimationFrame(drawShadowWaveform);
  }

  async function loadShadowAyah(sNum, aNum) {
    stopShadowPlayback();
    stopShadowMicResources();
    shadowSurah = sNum;
    shadowAyah = aNum;
    shadowUserBlob = null;
    if (shadowUserUrl) { URL.revokeObjectURL(shadowUserUrl); shadowUserUrl = null; }
    shadowUserDurSec = 0;
    shadowSheikhDurSec = 0;

    const sObj = SURAHS.find((s) => s.n === sNum);
    document.getElementById("shadowAyahMeta").textContent = `سورة ${sObj ? sObj.name : sNum} — الآية ${aNum}`;
    document.getElementById("shadowUserRow")?.classList.add("hidden");
    document.getElementById("shadowRecTimer").textContent = "00:00";
    document.getElementById("shadowRecHint").textContent = "اضغط على المايكروفون واقرأ الآية، ثم اضغط مجدداً للإيقاف";
    document.getElementById("shadowDownloadMineBtn").disabled = true;
    document.getElementById("shadowPrevAyahBtn").disabled = aNum <= 1;
    document.getElementById("shadowNextAyahBtn").disabled = sObj ? aNum >= sObj.ayat : true;
    clearShadowWaveform();

    const vObj = versesByKey.get(`${sNum}:${aNum}`);
    const textEl = document.getElementById("shadowAyahText");
    if (vObj?.text) {
      textEl.textContent = `﴿ ${vObj.text} ﴾`;
    } else {
      textEl.textContent = "جاري تحميل نص الآية...";
      try {
        const r = await fetch(`https://api.alquran.cloud/v1/ayah/${sNum}:${aNum}/quran-uthmani`);
        const j = await r.json();
        textEl.textContent = `﴿ ${j?.data?.text || `الآية ${aNum}`} ﴾`;
      } catch {
        textEl.textContent = `الآية ${aNum}`;
      }
    }
  }

  function openShadowingModal(sNum, aNum) {
    if (typeof stopAudio === "function") stopAudio();
    stopAllProAudioModes(true);
    shadowModal.classList.remove("hidden");
    loadShadowAyah(sNum, aNum);
  }

  document.getElementById("actShadowingBtn")?.addEventListener("click", () => {
    if (typeof closeAyahActionSheet === "function") closeAyahActionSheet();
    const v = versesByKey.get(activeActionKey);
    if (v) openShadowingModal(v.surah, v.ayah);
  });

  function closeShadowModal() {
    stopShadowPlayback();
    stopShadowMicResources();
    shadowModal.classList.add("hidden");
  }

  document.getElementById("closeShadowModalBtn")?.addEventListener("click", closeShadowModal);
  shadowModal?.addEventListener("click", (e) => { if (e.target === shadowModal) closeShadowModal(); });

  document.getElementById("shadowPlaySheikhBtn")?.addEventListener("click", () => {
    if (!shadowSheikhAudio.paused) {
      stopShadowPlayback();
      return;
    }
    stopShadowPlayback();
    const recKey = document.getElementById("shadowReciterSel").value || "husary_muallim";
    const url = getAyahAudioUrl(recKey, shadowSurah, shadowAyah);
    if (!url) return showToast("صوت هذا القارئ غير متاح.");
    shadowSheikhAudio.src = url;
    shadowSheikhAudio.playbackRate = currentPlaybackSpeed;
    shadowSheikhAudio.onloadedmetadata = () => { shadowSheikhDurSec = shadowSheikhAudio.duration || 0; updateShadowDurationCompare(); };
    shadowSheikhAudio.onended = () => {
      document.getElementById("shadowSheikhRow")?.classList.remove("active-row");
      document.getElementById("shadowPlaySheikhBtn").textContent = "▶";
      if (shadowCompareChain && shadowUserUrl) {
        shadowCompareChain = false;
        setTimeout(() => playShadowMine(), 550);
      }
    };
    document.getElementById("shadowSheikhRow")?.classList.add("active-row");
    document.getElementById("shadowPlaySheikhBtn").textContent = "⏸";
    shadowSheikhAudio.play().catch(() => showToast("تعذر تشغيل صوت الشيخ."));
  });

  function updateShadowDurationCompare() {
    const el = document.getElementById("shadowDurationCompare");
    if (!el) return;
    const myTxt = shadowUserDurSec ? `${shadowUserDurSec.toFixed(1)} ث` : "—";
    const shTxt = shadowSheikhDurSec ? `${shadowSheikhDurSec.toFixed(1)} ث` : "—";
    el.textContent = `مدة تلاوتك: ${myTxt} • مدة الشيخ: ${shTxt}`;
  }

  function playShadowMine() {
    if (!shadowUserUrl) return;
    stopShadowPlayback();
    shadowUserAudio.src = shadowUserUrl;
    document.getElementById("shadowUserRow")?.classList.add("active-row");
    shadowUserAudio.onended = () => {
      document.getElementById("shadowUserRow")?.classList.remove("active-row");
    };
    shadowUserAudio.play().catch(() => showToast("تعذر تشغيل تسجيلك."));
  }

  document.getElementById("shadowPlayMineBtn")?.addEventListener("click", playShadowMine);

  document.getElementById("shadowCompareAutoBtn")?.addEventListener("click", () => {
    if (!shadowUserUrl) return;
    stopShadowPlayback();
    shadowCompareChain = true;
    document.getElementById("shadowPlaySheikhBtn")?.click();
    showToast("مقارنة تلقائية: استمع للشيخ أولاً ثم لصوتك مباشرة 🔁");
  });

  shadowRecBtn?.addEventListener("click", async () => {
    if (shadowIsRecording) {
      try { shadowMediaRecorder?.stop(); } catch {}
      stopShadowMicResources();
      return;
    }

    stopShadowPlayback();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return showToast("المايكروفون غير مدعوم في هذا المتصفح أو يتطلب اتصال HTTPS.");
    }

    try {
      shadowStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      shadowAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = shadowAudioCtx.createMediaStreamSource(shadowStream);
      shadowAnalyser = shadowAudioCtx.createAnalyser();
      shadowAnalyser.fftSize = 1024;
      src.connect(shadowAnalyser);

      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";
      shadowMediaRecorder = mime ? new MediaRecorder(shadowStream, { mimeType: mime }) : new MediaRecorder(shadowStream);
      const chunks = [];
      shadowMediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

      shadowMediaRecorder.onstop = () => {
        shadowUserDurSec = Math.max(0.5, (Date.now() - shadowRecStartTs) / 1000);
        shadowUserBlob = new Blob(chunks, { type: shadowMediaRecorder.mimeType || "audio/webm" });
        if (shadowUserUrl) URL.revokeObjectURL(shadowUserUrl);
        shadowUserUrl = URL.createObjectURL(shadowUserBlob);
        document.getElementById("shadowUserRow")?.classList.remove("hidden");
        document.getElementById("shadowDownloadMineBtn").disabled = false;
        document.getElementById("shadowRecHint").textContent = "تم حفظ تلاوتك محلياً — اضغط «الشيخ ← صوتي» للمقارنة!";
        updateShadowDurationCompare();
      };

      shadowMediaRecorder.start();
      shadowIsRecording = true;
      shadowRecStartTs = Date.now();
      shadowRecBtn.classList.add("recording");
      shadowRecBtn.textContent = "⏹";
      document.getElementById("shadowRecHint").textContent = "جاري التسجيل... اقرأ الآية بصوت واضح ثم اضغط ⏹";

      shadowRecTimerId = setInterval(() => {
        const sec = Math.floor((Date.now() - shadowRecStartTs) / 1000);
        document.getElementById("shadowRecTimer").textContent =
          `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      }, 250);

      drawShadowWaveform();
    } catch (err) {
      stopShadowMicResources();
      showToast("يرجى السماح بصلاحية المايكروفون لتسجيل تلاوتك.");
    }
  });

  document.getElementById("shadowDownloadMineBtn")?.addEventListener("click", () => {
    if (!shadowUserBlob) return;
    const ext = (shadowUserBlob.type || "").includes("mp4") ? "m4a" : "webm";
    const a = document.createElement("a");
    a.download = `tilawati_${shadowSurah}_${shadowAyah}.${ext}`;
    a.href = URL.createObjectURL(shadowUserBlob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    showToast("تم حفظ تسجيل تلاوتك ✓");
  });

  document.getElementById("shadowPrevAyahBtn")?.addEventListener("click", () => {
    if (shadowAyah > 1) loadShadowAyah(shadowSurah, shadowAyah - 1);
  });

  document.getElementById("shadowNextAyahBtn")?.addEventListener("click", () => {
    const sObj = SURAHS.find((s) => s.n === shadowSurah);
    if (sObj && shadowAyah < sObj.ayat) loadShadowAyah(shadowSurah, shadowAyah + 1);
  });

  // إيقاف التكرار التراكمي أو المعلم عند الضغط على زر إلغاء التحديد في الشريط السفلي
  document.getElementById("clearSelBtn")?.addEventListener("click", () => {
    if (cumActive || teacherActive) stopAllProAudioModes();
  });
})();
