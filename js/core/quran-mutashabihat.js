// js/core/quran-mutashabihat.js — v156: موسوعة المتشابهات القرآنية التفاعلية لحفّاظ القرآن (32 قاعدة ذهبية • تلوين تلقائي للفروق اللفظية • وضع اختبار تفاعلي • تتبع الإتقان أوفلاين)
(function () {
  "use strict";
  if (window.__TILAWAT_MUTASHABIHAT_V156__) return;
  window.__TILAWAT_MUTASHABIHAT_V156__ = true;

  const MASTERED_KEY = "tilawat_mutashabihat_mastered_v1";
  const DATA = [{"id":"m01","cat":"additions","title":"خالدين فيها (مع «أبداً» أو بدونها في سورة البقرة وآل عمران والنساء)","verses":[{"surah":"البقرة","ayah":25,"text":"وَلَهُمْ فِيهَا أَزْوَاجٌ مُّطَهَّرَةٌ ۖ وَهُمْ فِيهَا خَالِدُونَ","diff":["وَهُمْ فِيهَا خَالِدُونَ"]},{"surah":"النساء","ayah":57,"text":"لَّهُمْ فِيهَا أَزْوَاجٌ مُّطَهَّرَةٌ ۖ وَنُدْخِلُهُمْ ظِلًّا ظَلِيلًا","diff":["وَنُدْخِلُهُمْ ظِلًّا ظَلِيلًا"]}],"rule":"في البقرة ﴿وَهُمْ فِيهَا خَالِدُونَ﴾ لأنها في سياق النعيم العام، وفي النساء ﴿وَنُدْخِلُهُمْ ظِلًّا ظَلِيلًا﴾ (حرف النون في النساء يناسب «ندخلهم»)."},{"id":"m02","cat":"words","title":"بَلَدًا آمِنًا vs الْبَلَدَ آمِنًا (البقرة وإبراهيم)","verses":[{"surah":"البقرة","ayah":126,"text":"رَبِّ اجْعَلْ هَٰذَا بَلَدًا آمِنًا وَارْزُقْ أَهْلَهُ مِنَ الثَّمَرَاتِ","diff":["بَلَدًا آمِنًا"]},{"surah":"إبراهيم","ayah":35,"text":"رَبِّ اجْعَلْ هَٰذَا الْبَلَدَ آمِنًا وَاجْنُبْنِي وَبَنِيَّ أَن نَّعْبُدَ الْأَصْنَامَ","diff":["الْبَلَدَ آمِنًا"]}],"rule":"في البقرة نكرة ﴿بَلَدًا آمِنًا﴾ لأن مكة لم تكن بلداً مسكوناً بعد؛ وفي إبراهيم معرفة ﴿الْبَلَدَ آمِنًا﴾ بعد أن سكنها الناس وصارت بلداً قائماً (قاعدة: النكرة قبل المعرفة)."},{"id":"m03","cat":"order","title":"خَشْيَةَ إِمْلَاقٍ vs مِنْ إِمْلَاقٍ (الأنعام والإسراء)","verses":[{"surah":"الأنعام","ayah":151,"text":"وَلَا تَقْتُلُوا أَوْلَادَكُم مِّنْ إِمْلَاقٍ ۖ نَّحْنُ نَرْزُقُكُمْ وَإِيَّاهُمْ","diff":["مِّنْ إِمْلَاقٍ","نَرْزُقُكُمْ وَإِيَّاهُمْ"]},{"surah":"الإسراء","ayah":31,"text":"وَلَا تَقْتُلُوا أَوْلَادَكُمْ خَشْيَةَ إِمْلَاقٍ ۖ نَّحْنُ نَرْزُقُهُمْ وَإِيَّاكُمْ","diff":["خَشْيَةَ إِمْلَاقٍ","نَرْزُقُهُمْ وَإِيَّاكُمْ"]}],"rule":"في الأنعام الخطاب للفقراء فعلاً (مِنْ إملاق = بسبب الفقر الواقع) فبدأ برزق الآباء ﴿نَرْزُقُكُمْ وَإِيَّاهُمْ﴾؛ أما في الإسراء فالخطاب للأغنياء الخائفين من الفقر (خَشْيَةَ إملاق) فبدأ برزق الأولاد ﴿نَرْزُقُهُمْ وَإِيَّاكُمْ﴾."},{"id":"m04","cat":"additions","title":"وَمِنَ النَّاسِ مَن يَقُولُ آمَنَّا بِاللَّهِ (البقرة والعنكبوت)","verses":[{"surah":"البقرة","ayah":8,"text":"وَمِنَ النَّاسِ مَن يَقُولُ آمَنَّا بِاللَّهِ وَبِالْيَوْمِ الْآخِرِ وَمَا هُم بِمُؤْمِنِينَ","diff":["وَبِالْيَوْمِ الْآخِرِ وَمَا هُم بِمُؤْمِنِينَ"]},{"surah":"العنكبوت","ayah":10,"text":"وَمِنَ النَّاسِ مَن يَقُولُ آمَنَّا بِاللَّهِ فَإِذَا أُوذِيَ فِي اللَّهِ جَعَلَ فِتْنَةَ النَّاسِ كَعَذَابِ اللَّهِ","diff":["فَإِذَا أُوذِيَ فِي اللَّهِ"]}],"rule":"سورة العنكبوت محورها الابتلاء والفتنة في سبيل الله، فجاء فيها ﴿فَإِذَا أُوذِيَ فِي اللَّهِ﴾؛ بينما البقرة تصف أصل النفاق فذكرت ﴿وَبِالْيَوْمِ الْآخِرِ﴾."},{"id":"m05","cat":"words","title":"ادْخُلُوا هَٰذِهِ الْقَرْيَةَ (البقرة والأعراف)","verses":[{"surah":"البقرة","ayah":58,"text":"وَإِذْ قُلْنَا ادْخُلُوا هَٰذِهِ الْقَرْيَةَ فَكُلُوا مِنْهَا حَيْثُ شِئْتُمْ رَغَدًا وَادْخُلُوا الْبَابَ سُجَّدًا وَقُولُوا حِطَّةٌ نَّغْفِرْ لَكُمْ خَطَايَاكُمْ","diff":["قُلْنَا","فَكُلُوا","رَغَدًا","وَادْخُلُوا الْبَابَ سُجَّدًا وَقُولُوا حِطَّةٌ"]},{"surah":"الأعراف","ayah":161,"text":"وَإِذْ قِيلَ لَهُمُ اسْكُنُوا هَٰذِهِ الْقَرْيَةَ وَكُلُوا مِنْهَا حَيْثُ شِئْتُمْ وَقُولُوا حِطَّةٌ وَادْخُلُوا الْبَابَ سُجَّدًا نَّغْفِرْ لَكُمْ خَطِيئَاتِكُمْ","diff":["قِيلَ لَهُمُ اسْكُنُوا","وَكُلُوا","وَقُولُوا حِطَّةٌ وَادْخُلُوا الْبَابَ سُجَّدًا"]}],"rule":"في البقرة: قُلنا + ادخلوا + فكلوا + رغداً + دخول الباب أولاً ثم قول حطة. وفي الأعراف: قيل لهم اسكنوا + وكلوا (بلا رغداً) + قول حطة أولاً ثم دخول الباب."},{"id":"m06","cat":"words","title":"فَانفَجَرَتْ vs فَانبَجَسَتْ (البقرة والأعراف)","verses":[{"surah":"البقرة","ayah":60,"text":"فَقُلْنَا اضْرِب بِّعَصَاكَ الْحَجَرَ ۖ فَانفَجَرَتْ مِنْهُ اثْنَتَا عَشْرَةَ عَيْنًا","diff":["فَانفَجَرَتْ"]},{"surah":"الأعراف","ayah":160,"text":"أَنِ اضْرِب بِّعَصَاكَ الْحَجَرَ ۖ فَانبَجَسَتْ مِنْهُ اثْنَتَا عَشْرَةَ عَيْنًا","diff":["فَانبَجَسَتْ"]}],"rule":"الإنبجاس أول خروج الماء ثم يشتد فيكون انفجاراً؛ واربط حرف الفاء في «انفجرت» بالبقرة (أول موضع) وحرف الباء في «انبجست» بسورة الأعراف."},{"id":"m07","cat":"additions","title":"حَرَّمَ عَلَيْكُمُ الْمَيْتَةَ (البقرة والنحل)","verses":[{"surah":"البقرة","ayah":173,"text":"إِنَّمَا حَرَّمَ عَلَيْكُمُ الْمَيْتَةَ وَالدَّمَ وَلَحْمَ الْخِنزِيرِ وَمَا أُهِلَّ بِهِ لِغَيْرِ اللَّهِ ۖ فَمَنِ اضْطُرَّ غَيْرَ بَاغٍ وَلَا عَادٍ فَلَا إِثْمَ عَلَيْهِ ۚ إِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ","diff":["بِهِ لِغَيْرِ اللَّهِ","فَلَا إِثْمَ عَلَيْهِ ۚ إِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ"]},{"surah":"النحل","ayah":115,"text":"إِنَّمَا حَرَّمَ عَلَيْكُمُ الْمَيْتَةَ وَالدَّمَ وَلَحْمَ الْخِنزِيرِ وَمَا أُهِلَّ لِغَيْرِ اللَّهِ بِهِ ۖ فَمَنِ اضْطُرَّ غَيْرَ بَاغٍ وَلَا عَادٍ فَإِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ","diff":["لِغَيْرِ اللَّهِ بِهِ","فَإِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ"]}],"rule":"في البقرة: ﴿بِهِ لِغَيْرِ اللَّهِ﴾ (الباء مع البقرة أولاً) وتُختم بـ ﴿فَلَا إِثْمَ عَلَيْهِ﴾؛ وفي النحل: ﴿لِغَيْرِ اللَّهِ بِهِ﴾ (بدون «فلا إثم عليه» بل ﴿فَإِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ﴾ مباشرة)."},{"id":"m08","cat":"endings","title":"تَجْرِي مِن تَحْتِهَا الْأَنْهَارُ vs تَجْرِي تَحْتَهَا الْأَنْهَارُ","verses":[{"surah":"التوبة","ayah":100,"text":"وَأَعَدَّ لَهُمْ جَنَّاتٍ تَجْرِي تَحْتَهَا الْأَنْهَارُ خَالِدِينَ فِيهَا أَبَدًا","diff":["تَجْرِي تَحْتَهَا الْأَنْهَارُ"]},{"surah":"التوبة","ayah":72,"text":"وَعَدَ اللَّهُ الْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ جَنَّاتٍ تَجْرِي مِن تَحْتِهَا الْأَنْهَارُ","diff":["مِن تَحْتِهَا الْأَنْهَارُ"]}],"rule":"الموضع الوحيد في القرآن كله بلفظ ﴿تَجْرِي تَحْتَهَا الْأَنْهَارُ﴾ بدون «مِنْ» هو آية 100 في سورة التوبة (في قراءة حفص)، وما عداها في القرآن كله ﴿مِن تَحْتِهَا الْأَنْهَارُ﴾."},{"id":"m09","cat":"order","title":"أُنزِلَ مِن قَبْلِكَ vs مَا أُنزِلَ مِن قَبْلِكَ (البقرة والنساء)","verses":[{"surah":"البقرة","ayah":4,"text":"وَالَّذِينَ يُؤْمِنُونَ بِمَا أُنزِلَ إِلَيْكَ وَمَا أُنزِلَ مِن قَبْلِكَ وَبِالْآخِرَةِ هُمْ يُوقِنُونَ","diff":["وَمَا أُنزِلَ مِن قَبْلِكَ"]},{"surah":"النساء","ayah":60,"text":"أَلَمْ تَرَ إِلَى الَّذِينَ يَزْعُمُونَ أَنَّهُمْ آمَنُوا بِمَا أُنزِلَ إِلَيْكَ وَمَا أُنزِلَ مِن قَبْلِكَ يُرِيدُونَ أَن يَتَحَاكَمُوا إِلَى الطَّاغُوتِ","diff":["يَزْعُمُونَ أَنَّهُمْ آمَنُوا"]}],"rule":"في البقرة ثناء على المؤمنين الصادقين ﴿وَالَّذِينَ يُؤْمِنُونَ﴾، وفي النساء ذم للمنافقين المدّعين ﴿يَزْعُمُونَ أَنَّهُمْ آمَنُوا﴾."},{"id":"m10","cat":"words","title":"خَتَمَ اللَّهُ عَلَىٰ قُلُوبِهِمْ vs طَبَعَ اللَّهُ عَلَىٰ قُلُوبِهِمْ","verses":[{"surah":"البقرة","ayah":7,"text":"خَتَمَ اللَّهُ عَلَىٰ قُلُوبِهِمْ وَعَلَىٰ سَمْعِهِمْ ۖ وَعَلَىٰ أَبْصَارِهِمْ غِشَاوَةٌ","diff":["خَتَمَ اللَّهُ"]},{"surah":"النحل","ayah":108,"text":"أُولَٰئِكَ الَّذِينَ طَبَعَ اللَّهُ عَلَىٰ قُلُوبِهِمْ وَسَمْعِهِمْ وَأَبْصَارِهِمْ","diff":["طَبَعَ اللَّهُ"]}],"rule":"في البقرة ﴿خَتَمَ اللَّهُ﴾ مع فصل الأبصار بالغطاء ﴿وَعَلَىٰ أَبْصَارِهِمْ غِشَاوَةٌ﴾؛ وفي النحل ﴿طَبَعَ اللَّهُ﴾ وجمع الثلاثة معاً في الطبع."},{"id":"m11","cat":"additions","title":"تِلْكَ حُدُودُ اللَّهِ (البقرة والنساء والطلاق)","verses":[{"surah":"البقرة","ayah":187,"text":"تِلْكَ حُدُودُ اللَّهِ فَلَا تَقْرَبُوهَا","diff":["فَلَا تَقْرَبُوهَا"]},{"surah":"البقرة","ayah":229,"text":"تِلْكَ حُدُودُ اللَّهِ فَلَا تَعْتَدُوهَا","diff":["فَلَا تَعْتَدُوهَا"]}],"rule":"في آية الصيام (187) جاء النهي عن المحرمات فناسبه ﴿فَلَا تَقْرَبُوهَا﴾؛ وفي آية الطلاق (229) جاءت أوامر وأحكام وحدود مشروعية فناسبها ﴿فَلَا تَعْتَدُوهَا﴾."},{"id":"m12","cat":"endings","title":"وَاللَّهُ بِمَا تَعْمَلُونَ بَصِيرٌ vs خَبِيرٌ vs عَلِيمٌ (ضابط سريع)","verses":[{"surah":"البقرة","ayah":233,"text":"وَاعْلَمُوا أَنَّ اللَّهَ بِمَا تَعْمَلُونَ بَصِيرٌ","diff":["بَصِيرٌ"]},{"surah":"البقرة","ayah":234,"text":"وَاللَّهُ بِمَا تَعْمَلُونَ خَبِيرٌ","diff":["خَبِيرٌ"]}],"rule":"في آية الرضاع (233) أعمال ظاهرة تُرى فختمت بـ ﴿بَصِيرٌ﴾؛ وفي آية العدة للمتوفى عنها زوجها (234) أحوال خفية في البيوت والنفوس فختمت بـ ﴿خَبِيرٌ﴾."},{"id":"m13","cat":"prophets","title":"فَإِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ (في قصة إبراهيم ولقمان والحديد)","verses":[{"surah":"لقمان","ayah":26,"text":"لِلَّهِ مَا فِي السَّمَاوَاتِ وَالْأَرْضِ ۚ إِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ","diff":["إِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ"]},{"surah":"الحديد","ayah":24,"text":"وَمَن يَتَوَلَّ فَإِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ","diff":["فَإِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ"]},{"surah":"الممتحنة","ayah":6,"text":"وَمَن يَتَوَلَّ فَإِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ","diff":["فَإِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ"]}],"rule":"في الحديد والممتحنة سبقها شرط ﴿وَمَن يَتَوَلَّ﴾ فدخلت الفاء ﴿فَإِنَّ اللَّهَ هُوَ الْغَنِيُّ الْحَمِيدُ﴾، بينما في لقمان جاءت استئنافية بدون فاء ﴿إِنَّ اللَّهَ﴾."},{"id":"m14","cat":"prophets","title":"يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُ (الأعراف وهود)","verses":[{"surah":"الأعراف","ayah":59,"text":"لَقَدْ أَرْسَلْنَا نُوحًا إِلَىٰ قَوْمِهِ فَقَالَ يَا قَوْمِ اعْبُدُوا اللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُ إِنِّي أَخَافُ عَلَيْكُمْ عَذَابَ يَوْمٍ عَظِيمٍ","diff":["لَقَدْ أَرْسَلْنَا","عَذَابَ يَوْمٍ عَظِيمٍ"]},{"surah":"هود","ayah":25,"text":"وَلَقَدْ أَرْسَلْنَا نُوحًا إِلَىٰ قَوْمِهِ إِنِّي لَكُمْ نَذِيرٌ مُّبِينٌ • أَن لَّا تَعْبُدُوا إِلَّا اللَّهَ ۖ إِنِّي أَخَافُ عَلَيْكُمْ عَذَابَ يَوْمٍ أَلِيمٍ","diff":["وَلَقَدْ أَرْسَلْنَا","عَذَابَ يَوْمٍ أَلِيمٍ"]}],"rule":"في الأعراف (بلا واو في «لقد أرسلنا») وجاء العذاب ﴿يَوْمٍ عَظِيمٍ﴾ (العين مع الأعراف)، وفي هود (بالواو «ولقد أرسلنا») وجاء ﴿يَوْمٍ أَلِيمٍ﴾."},{"id":"m15","cat":"prophets","title":"قَالَ الْمَلَأُ مِن قَوْمِهِ vs قَالَ الْمَلَأُ الَّذِينَ كَفَرُوا (الأعراف)","verses":[{"surah":"الأعراف","ayah":60,"text":"قَالَ الْمَلَأُ مِن قَوْمِهِ إِنَّا لَنَرَاكَ فِي ضَلَالٍ مُّبِينٍ","diff":["مِن قَوْمِهِ","ضَلَالٍ مُّبِينٍ"]},{"surah":"الأعراف","ayah":66,"text":"قَالَ الْمَلَأُ الَّذِينَ كَفَرُوا مِن قَوْمِهِ إِنَّا لَنَرَاكَ فِي سَفَاهَةٍ وَإِنَّا لَنَظُنُّكَ مِنَ الْكَاذِبِينَ","diff":["الَّذِينَ كَفَرُوا مِن قَوْمِهِ","سَفَاهَةٍ"]},{"surah":"الأعراف","ayah":75,"text":"قَالَ الْمَلَأُ الَّذِينَ اسْتَكْبَرُوا مِن قَوْمِهِ لِلَّذِينَ اسْتُضْعِفُوا","diff":["الَّذِينَ اسْتَكْبَرُوا مِن قَوْمِهِ"]}],"rule":"تسلسل تصاعدي مذهل في سورة الأعراف: مع نوح (أولهم) ﴿الْمَلَأُ مِن قَوْمِهِ﴾ فقط، ثم مع هود زادت ﴿الَّذِينَ كَفَرُوا﴾، ثم مع صالح زادت صفة الكبر ﴿الَّذِينَ اسْتَكْبَرُوا﴾!"},{"id":"m16","cat":"prophets","title":"فَإِنَّهُ عَدُوٌّ لِّلَّهِ vs فَأَلْقَىٰ عَصَاهُ (الأعراف والشعراء)","verses":[{"surah":"الأعراف","ayah":107,"text":"فَأَلْقَىٰ عَصَاهُ فَإِذَا هِيَ ثُعْبَانٌ مُّبِينٌ • وَنَزَعَ يَدَهُ فَإِذَا هِيَ بَيْضَاءُ لِلنَّاظِرِينَ","diff":["ثُعْبَانٌ مُّبِينٌ","وَنَزَعَ يَدَهُ"]},{"surah":"طه","ayah":20,"text":"فَأَلْقَاهَا فَإِذَا هِيَ حَيَّةٌ تَسْعَىٰ","diff":["حَيَّةٌ تَسْعَىٰ"]},{"surah":"النمل","ayah":10,"text":"فَلَمَّا رَآهَا تَهْتَزُّ كَأَنَّهَا جَانٌّ وَلَّىٰ مُدْبِرًا وَلَمْ يُعَقِّبْ","diff":["جَانٌّ"]}],"rule":"في مواجهة فرعون (الأعراف والشعراء) كانت ضخمة مخيفة فسُمّيت ﴿ثُعْبَانٌ مُّبِينٌ﴾؛ وعند الطور في طه ﴿حَيَّةٌ تَسْعَىٰ﴾؛ وفي النمل والقصص في سرعة حركتها ﴿كَأَنَّهَا جَانٌّ﴾."},{"id":"m17","cat":"prophets","title":"قَالَ لِلْمَلَإِ حَوْلَهُ vs قَالَ الْمَلَأُ مِن قَوْمِ فِرْعَوْنَ","verses":[{"surah":"الأعراف","ayah":109,"text":"قَالَ الْمَلَأُ مِن قَوْمِ فِرْعَوْنَ إِنَّ هَٰذَا لَسَاحِرٌ عَلِيمٌ • يُرِيدُ أَن يُخْرِجَكُم مِّنْ أَرْضِكُمْ ۖ فَمَاذَا تَأْمُرُونَ","diff":["قَالَ الْمَلَأُ مِن قَوْمِ فِرْعَوْنَ","فَمَاذَا تَأْمُرُونَ"]},{"surah":"الشعراء","ayah":34,"text":"قَالَ لِلْمَلَإِ حَوْلَهُ إِنَّ هَٰذَا لَسَاحِرٌ عَلِيمٌ • يُرِيدُ أَن يُخْرِجَكُم مِّنْ أَرْضِكُم بِسِحْرِهِ فَمَاذَا تَأْمُرُونَ","diff":["قَالَ لِلْمَلَإِ حَوْلَهُ","بِسِحْرِهِ فَمَاذَا تَأْمُرُونَ"]}],"rule":"في الأعراف المتكلم هو الملأ (بدون «بسحره»)، وفي الشعراء المتكلم هو فرعون لملئه مع زيادة ﴿بِسِحْرِهِ﴾ (اربط حرف الشين/السين في الشعراء بـ «بسحره»)."},{"id":"m18","cat":"additions","title":"وَلَا يُقْبَلُ مِنْهَا شَفَاعَةٌ vs وَلَا يُؤْخَذُ مِنْهَا عَدْلٌ (البقرة 48 و 123)","verses":[{"surah":"البقرة","ayah":48,"text":"وَاتَّقُوا يَوْمًا لَّا تَجْزِي نَفْسٌ عَن نَّفْسٍ شَيْئًا وَلَا يُقْبَلُ مِنْهَا شَفَاعَةٌ وَلَا يُؤْخَذُ مِنْهَا عَدْلٌ وَلَا هُمْ يُنصَرُونَ","diff":["يُقْبَلُ مِنْهَا شَفَاعَةٌ وَلَا يُؤْخَذُ مِنْهَا عَدْلٌ"]},{"surah":"البقرة","ayah":123,"text":"وَاتَّقُوا يَوْمًا لَّا تَجْزِي نَفْسٌ عَن نَّفْسٍ شَيْئًا وَلَا يُقْبَلُ مِنْهَا عَدْلٌ وَلَا تَنفَعُهَا شَفَاعَةٌ وَلَا هُمْ يُنصَرُونَ","diff":["يُقْبَلُ مِنْهَا عَدْلٌ وَلَا تَنفَعُهَا شَفَاعَةٌ"]}],"rule":"في الموضع الأول (48) تقديم «الشفاعة» ثم «العدل» (يُقبل شفاعة / يُؤخذ عدل)؛ وفي الثاني (123) تقديم «العدل» ثم «الشفاعة» (يُقبل عدل / تنفعها شفاعة)."},{"id":"m19","cat":"words","title":"فَإِنَّهُمْ عَدُوٌّ لِّي vs مَا لَكُم مِّن دُونِ اللَّهِ مِن وَلِيٍّ وَلَا نَصِيرٍ","verses":[{"surah":"البقرة","ayah":107,"text":"وَمَا لَكُم مِّن دُونِ اللَّهِ مِن وَلِيٍّ وَلَا نَصِيرٍ","diff":["وَمَا لَكُم"]},{"surah":"العنكبوت","ayah":22,"text":"وَمَا لَكُم مِّن دُونِ اللَّهِ مِن وَلِيٍّ وَلَا نَصِيرٍ","diff":["وَمَا لَكُم"]},{"surah":"التوبة","ayah":116,"text":"وَمَا لَكُم مِّن دُونِ اللَّهِ مِن وَلِيٍّ وَلَا نَصِيرٍ","diff":["وَمَا لَكُم"]},{"surah":"الشورى","ayah":31,"text":"وَمَا لَكُم مِّن دُونِ اللَّهِ مِن وَلِيٍّ وَلَا نَصِيرٍ","diff":["وَمَا لَكُم"]}],"rule":"احفظها في عبارة واحدة: «بَتَعَش» — البقرة (107)، التوبة (116)، العنكبوت (22)، الشورى (31)؛ كلها بنفس اللفظ ﴿وَمَا لَكُم مِّن دُونِ اللَّهِ مِن وَلِيٍّ وَلَا نَصِيرٍ﴾."},{"id":"m20","cat":"order","title":"السَّمْعَ وَالْأَبْصَارَ وَالْأَفْئِدَةَ (دائماً السمع مفرد والأبصار جمع)","verses":[{"surah":"النحل","ayah":78,"text":"وَجَعَلَ لَكُمُ السَّمْعَ وَالْأَبْصَارَ وَالْأَفْئِدَةَ ۙ لَعَلَّكُمْ تَشْكُرُونَ","diff":["لَعَلَّكُمْ تَشْكُرُونَ"]},{"surah":"السجدة","ayah":9,"text":"وَجَعَلَ لَكُمُ السَّمْعَ وَالْأَبْصَارَ وَالْأَفْئِدَةَ ۚ قَلِيلًا مَّا تَشْكُرُونَ","diff":["قَلِيلًا مَّا تَشْكُرُونَ"]},{"surah":"الملك","ayah":23,"text":"وَجَعَلَ لَكُمُ السَّمْعَ وَالْأَبْصَارَ وَالْأَفْئِدَةَ ۖ قَلِيلًا مَّا تَشْكُرُونَ","diff":["قَلِيلًا مَّا تَشْكُرُونَ"]}],"rule":"سورة النحل هي سورة النِّعم فجاء فيها الترجي اللطيف ﴿لَعَلَّكُمْ تَشْكُرُونَ﴾، بينما السجدة والمؤمنون والملك جاءت فيها ﴿قَلِيلًا مَّا تَشْكُرُونَ﴾."},{"id":"m21","cat":"words","title":"وَلَئِن سَأَلْتَهُم مَّنْ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ","verses":[{"surah":"لقمان","ayah":25,"text":"وَلَئِن سَأَلْتَهُم مَّنْ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ لَيَقُولُنَّ اللَّهُ ۚ قُلِ الْحَمْدُ لِلَّهِ ۚ بَلْ أَكْثَرُهُمْ لَا يَعْلَمُونَ","diff":["قُلِ الْحَمْدُ لِلَّهِ"]},{"surah":"الزمر","ayah":38,"text":"وَلَئِن سَأَلْتَهُم مَّنْ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ لَيَقُولُنَّ اللَّهُ ۚ قُلْ أَفَرَأَيْتُم مَّا تَدْعُونَ مِن دُونِ اللَّهِ","diff":["قُلْ أَفَرَأَيْتُم"]},{"surah":"الزخرف","ayah":9,"text":"وَلَئِن سَأَلْتَهُم مَّنْ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ لَيَقُولُنَّ خَلَقَهُنَّ الْعَزِيزُ الْعَلِيمُ","diff":["خَلَقَهُنَّ الْعَزِيزُ الْعَلِيمُ"]}],"rule":"في لقمان: «لَيَقُولُنَّ اللَّهُ قُلِ الْحَمْدُ لِلَّهِ» (الحمد مع لقمان كما في أولها ﴿وَلَقَدْ آتَيْنَا لُقْمَانَ الْحِكْمَةَ أَنِ اشْكُرْ لِلَّهِ﴾)؛ وفي الزخرف انفردت بـ ﴿خَلَقَهُنَّ الْعَزِيزُ الْعَلِيمُ﴾."},{"id":"m22","cat":"endings","title":"خاتمة آيات الصدق والمنافقين: فَإِنَّ اللَّهَ vs إِنَّ اللَّهَ","verses":[{"surah":"آل عمران","ayah":132,"text":"وَأَطِيعُوا اللَّهَ وَالرَّسُولَ لَعَلَّكُمْ تُرْحَمُونَ","diff":["وَأَطِيعُوا اللَّهَ وَالرَّسُولَ"]},{"surah":"المائدة","ayah":92,"text":"وَأَطِيعُوا اللَّهَ وَأَطِيعُوا الرَّسُولَ وَاحْذَرُوا","diff":["وَأَطِيعُوا الرَّسُولَ وَاحْذَرُوا"]},{"surah":"التغابن","ayah":12,"text":"وَأَطِيعُوا اللَّهَ وَأَطِيعُوا الرَّسُولَ ۚ فَإِن تَوَلَّيْتُمْ فَإِنَّمَا عَلَىٰ رَسُولِنَا الْبَلَاغُ الْمُبِينُ","diff":["فَإِن تَوَلَّيْتُمْ"]}],"rule":"في آل عمران طاعة واحدة جمعت الله والرسول (لعلّكم ترحمون)؛ وفي المائدة والتغابن تكرّرت «وأطيعوا» للتوكيد مع التحذير بعدها."},{"id":"m23","cat":"additions","title":"أَفَلَمْ يَسِيرُوا فِي الْأَرْضِ vs أَوَلَمْ يَسِيرُوا فِي الْأَرْضِ","verses":[{"surah":"يوسف","ayah":109,"text":"أَفَلَمْ يَسِيرُوا فِي الْأَرْضِ فَيَنظُرُوا كَيْفَ كَانَ عَاقِبَةُ الَّذِينَ مِن قَبْلِهِمْ ۗ وَلَدَارُ الْآخِرَةِ خَيْرٌ لِّلَّذِينَ اتَّقَوْا","diff":["أَفَلَمْ يَسِيرُوا"]},{"surah":"الروم","ayah":9,"text":"أَوَلَمْ يَسِيرُوا فِي الْأَرْضِ فَيَنظُرُوا كَيْفَ كَانَ عَاقِبَةُ الَّذِينَ مِن قَبْلِهِمْ ۚ كَانُوا أَشَدَّ مِنْهُمْ قُوَّةً","diff":["أَوَلَمْ يَسِيرُوا"]},{"surah":"فاطر","ayah":44,"text":"أَوَلَمْ يَسِيرُوا فِي الْأَرْضِ فَيَنظُرُوا كَيْفَ كَانَ عَاقِبَةُ الَّذِينَ مِن قَبْلِهِمْ وَكَانُوا أَشَدَّ مِنْهُمْ قُوَّةً","diff":["أَوَلَمْ يَسِيرُوا","وَكَانُوا"]}],"rule":"«أَوَلَمْ يسيروا» (بالواو) في الروم وفاطر وغافر (21)، أما «أَفَلَمْ يسيروا» (بالفاء) ففي يوسف والحج وغافر (82) ومحمد! وفي فاطر تزيد الواو ﴿وَكَانُوا أَشَدَّ﴾."},{"id":"m24","cat":"words","title":"فَأَخَذَتْهُمُ الرَّجْفَةُ vs وَأَخَذَ الَّذِينَ ظَلَمُوا الصَّيْحَةُ (هود 67 و 94)","verses":[{"surah":"هود","ayah":67,"text":"وَأَخَذَ الَّذِينَ ظَلَمُوا الصَّيْحَةُ فَأَصْبَحُوا فِي دِيَارِهِمْ جَاثِمِينَ","diff":["وَأَخَذَ الَّذِينَ ظَلَمُوا الصَّيْحَةُ"]},{"surah":"هود","ayah":94,"text":"وَأَخَذَتِ الَّذِينَ ظَلَمُوا الصَّيْحَةُ فَأَصْبَحُوا فِي دِيَارِهِمْ جَاثِمِينَ","diff":["وَأَخَذَتِ الَّذِينَ ظَلَمُوا الصَّيْحَةُ"]}],"rule":"دقيقة جداً في سورة هود! في قصة ثمود (آية 67) بدون تاء التأنيث ﴿وَأَخَذَ﴾، وفي قصة مدين (آية 94) بتاء التأنيث ﴿وَأَخَذَتِ﴾ — والقاعدة المشهورة: التذكير أولاً ثم التأنيث (أو الزيادة للموضع المتأخر)."},{"id":"m25","cat":"order","title":"لَا يَضُرُّهُمْ وَلَا يَنفَعُهُمْ vs لَا يَنفَعُهُمْ وَلَا يَضُرُّهُمْ","verses":[{"surah":"يونس","ayah":18,"text":"وَيَعْبُدُونَ مِن دُونِ اللَّهِ مَا لَا يَضُرُّهُمْ وَلَا يَنفَعُهُمْ وَيَقُولُونَ هَٰؤُلَاءِ شُفَعَاؤُنَا عِندَ اللَّهِ","diff":["لَا يَضُرُّهُمْ وَلَا يَنفَعُهُمْ"]},{"surah":"الفرقان","ayah":55,"text":"وَيَعْبُدُونَ مِن دُونِ اللَّهِ مَا لَا يَنفَعُهُمْ وَلَا يَضُرُّهُمْ","diff":["لَا يَنفَعُهُمْ وَلَا يَضُرُّهُمْ"]}],"rule":"في سورة يونس قدّم الضر ﴿لَا يَضُرُّهُمْ وَلَا يَنفَعُهُمْ﴾، وفي سورة الفرقان قدّم النفع ﴿لَا يَنفَعُهُمْ وَلَا يَضُرُّهُمْ﴾ (اربط «يَضُرُّ» بحرف الياء والضاد أولاً في يونس، و«الفاء» في «ينفعهم» مع الفرقان)."},{"id":"m26","cat":"prophets","title":"قُلْ سِيرُوا فِي الْأَرْضِ ثُمَّ انظُرُوا vs فَانظُرُوا","verses":[{"surah":"الأنعام","ayah":11,"text":"قُلْ سِيرُوا فِي الْأَرْضِ ثُمَّ انظُرُوا كَيْفَ كَانَ عَاقِبَةُ الْمُكَذِّبِينَ","diff":["ثُمَّ انظُرُوا","الْمُكَذِّبِينَ"]},{"surah":"النمل","ayah":69,"text":"قُلْ سِيرُوا فِي الْأَرْضِ فَانظُرُوا كَيْفَ كَانَ عَاقِبَةُ الْمُجْرِمِينَ","diff":["فَانظُرُوا","الْمُجْرِمِينَ"]},{"surah":"الروم","ayah":42,"text":"قُلْ سِيرُوا فِي الْأَرْضِ فَانظُرُوا كَيْفَ كَانَ عَاقِبَةُ الَّذِينَ مِن قَبْلُ","diff":["فَانظُرُوا","الَّذِينَ مِن قَبْلُ"]}],"rule":"الموضع الوحيد في القرآن بلفظ ﴿ثُمَّ انظُرُوا﴾ هو في سورة الأنعام (آية 11)، وباقي مواضع ﴿قُلْ سِيرُوا فِي الْأَرْضِ﴾ جاءت بـ ﴿فَانظُرُوا﴾!"},{"id":"m27","cat":"words","title":"فَإِنَّ اللَّهَ سَرِيعُ الْحِسَابِ vs وَاللَّهُ سَرِيعُ الْحِسَابِ","verses":[{"surah":"آل عمران","ayah":19,"text":"وَمَن يَكْفُرْ بِآيَاتِ اللَّهِ فَإِنَّ اللَّهَ سَرِيعُ الْحِسَابِ","diff":["فَإِنَّ اللَّهَ سَرِيعُ الْحِسَابِ"]},{"surah":"البقرة","ayah":202,"text":"أُولَٰئِكَ لَهُمْ نَصِيبٌ مِّمَّا كَسَبُوا ۚ وَاللَّهُ سَرِيعُ الْحِسَابِ","diff":["وَاللَّهُ سَرِيعُ الْحِسَابِ"]}],"rule":"إذا سبقها أسلوب شرط (وَمَن يَكْفُرْ) جاءت بالفاء ﴿فَإِنَّ اللَّهَ سَرِيعُ الْحِسَابِ﴾؛ وإذا لم يسبقها شرط جاءت بالواو ﴿وَاللَّهُ سَرِيعُ الْحِسَابِ﴾."},{"id":"m28","cat":"additions","title":"وَمَا أُهِلَّ بِهِ لِغَيْرِ اللَّهِ — قاعدة سورة المائدة والأنعام","verses":[{"surah":"المائدة","ayah":3,"text":"حُرِّمَتْ عَلَيْكُمُ الْمَيْتَةُ وَالدَّمُ وَلَحْمُ الْخِنزِيرِ وَمَا أُهِلَّ لِغَيْرِ اللَّهِ بِهِ","diff":["حُرِّمَتْ","لِغَيْرِ اللَّهِ بِهِ"]},{"surah":"الأنعام","ayah":145,"text":"أَوْ لَحْمَ خِنزِيرٍ فَإِنَّهُ رِجْسٌ أَوْ فِسْقًا أُهِلَّ لِغَيْرِ اللَّهِ بِهِ","diff":["أَوْ فِسْقًا أُهِلَّ لِغَيْرِ اللَّهِ بِهِ"]}],"rule":"البقرة وحدها هي التي تقدّمت فيها «بِهِ» ﴿وَمَا أُهِلَّ بِهِ لِغَيْرِ اللَّهِ﴾ (الباء في البقرة أولاً!)، أما المائدة والأنعام والنحل فكلها ﴿لِغَيْرِ اللَّهِ بِهِ﴾."},{"id":"m29","cat":"endings","title":"قُلْ إِنَّ الْهُدَىٰ هُدَى اللَّهِ vs قُلْ إِنَّ هُدَى اللَّهِ هُوَ الْهُدَىٰ","verses":[{"surah":"البقرة","ayah":120,"text":"قُلْ إِنَّ هُدَى اللَّهِ هُوَ الْهُدَىٰ ۗ وَلَئِنِ اتَّبَعْتَ أَهْوَاءَهُم","diff":["إِنَّ هُدَى اللَّهِ هُوَ الْهُدَىٰ"]},{"surah":"آل عمران","ayah":73,"text":"قُلْ إِنَّ الْهُدَىٰ هُدَى اللَّهِ أَن يُؤْتَىٰ أَحَدٌ مِّثْلَ مَا أُوتِيتُمْ","diff":["إِنَّ الْهُدَىٰ هُدَى اللَّهِ"]},{"surah":"الأنعام","ayah":71,"text":"قُلْ إِنَّ هُدَى اللَّهِ هُوَ الْهُدَىٰ ۖ وَأُمِرْنَا لِنُسْلِمَ لِرَبِّ الْعَالَمِينَ","diff":["إِنَّ هُدَى اللَّهِ هُوَ الْهُدَىٰ"]}],"rule":"انفردت آل عمران بلفظ ﴿قُلْ إِنَّ الْهُدَىٰ هُدَى اللَّهِ﴾ (الألف واللام مع آل عمران!)، أما البقرة والأنعام فكلتاهما ﴿قُلْ إِنَّ هُدَى اللَّهِ هُوَ الْهُدَىٰ﴾."},{"id":"m30","cat":"prophets","title":"وَجَاءَ مِنْ أَقْصَى الْمَدِينَةِ رَجُلٌ يَسْعَىٰ vs وَجَاءَ رَجُلٌ مِّنْ أَقْصَا الْمَدِينَةِ يَسْعَىٰ","verses":[{"surah":"القصص","ayah":20,"text":"وَجَاءَ رَجُلٌ مِّنْ أَقْصَا الْمَدِينَةِ يَسْعَىٰ قَالَ يَا مُوسَىٰ إِنَّ الْمَلَأَ يَأْتَمِرُونَ بِكَ لِيَقْتُلُوكَ","diff":["وَجَاءَ رَجُلٌ مِّنْ أَقْصَا الْمَدِينَةِ"]},{"surah":"يس","ayah":20,"text":"وَجَاءَ مِنْ أَقْصَى الْمَدِينَةِ رَجُلٌ يَسْعَىٰ قَالَ يَا قَوْمِ اتَّبِعُوا الْمُرْسَلِينَ","diff":["وَجَاءَ مِنْ أَقْصَى الْمَدِينَةِ رَجُلٌ"]}],"rule":"كلاهما في الآية رقم 20! في القصص جاءت «رجل» مباشرة بعد «جاء» لأن المهم هو الخبر العاجل الذي جاء به لموسى؛ وفي يس تقدّمت «مِن أقصى المدينة» لإظهار بُعد المسافة التي قطعها شوقاً لنصرة الرسل."},{"id":"m31","cat":"words","title":"فَلَا تَكُونَنَّ مِنَ الْجَاهِلِينَ vs الْمُمْتَرِينَ vs الْمُشْرِكِينَ","verses":[{"surah":"الأنعام","ayah":35,"text":"وَلَوْ شَاءَ اللَّهُ لَجَمَعَهُمْ عَلَى الْهُدَىٰ ۚ فَلَا تَكُونَنَّ مِنَ الْجَاهِلِينَ","diff":["مِنَ الْجَاهِلِينَ"]},{"surah":"الأنعام","ayah":114,"text":"فَلَا تَكُونَنَّ مِنَ الْمُمْتَرِينَ","diff":["مِنَ الْمُمْتَرِينَ"]},{"surah":"يونس","ayah":105,"text":"وَلَا تَكُونَنَّ مِنَ الْمُشْرِكِينَ","diff":["وَلَا تَكُونَنَّ مِنَ الْمُشْرِكِينَ"]}],"rule":"في الأنعام (35) في سياق العلم بهداية الله جاءت ﴿الْجَاهِلِينَ﴾، وفي الأنعام (114) وبقرة (147) ويونس (94) بعد ذكر الحق والكتاب جاءت ﴿الْمُمْتَرِينَ﴾ (أي الشاكّين)."},{"id":"m32","cat":"endings","title":"خواتيم سورة الكهف: لَا يُشْرِكْ vs مَا كَانَ لَهُمْ","verses":[{"surah":"الكهف","ayah":110,"text":"فَمَن كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا وَلَا يُشْرِكْ بِعِبَادَةِ رَبِّهِ أَحَدًا","diff":["وَلَا يُشْرِكْ بِعِبَادَةِ رَبِّهِ أَحَدًا"]},{"surah":"العنكبوت","ayah":5,"text":"مَن كَانَ يَرْجُو لِقَاءَ اللَّهِ فَإِنَّ أَجَلَ اللَّهِ لَآتٍ ۚ وَهُوَ السَّمِيعُ الْعَلِيمُ","diff":["لِقَاءَ اللَّهِ فَإِنَّ أَجَلَ اللَّهِ لَآتٍ"]}],"rule":"في الكهف ﴿لِقَاءَ رَبِّهِ﴾ (أضيفت للرب) وتكملتها العمل الصالح والإخلاص؛ وفي العنكبوت ﴿لِقَاءَ اللَّهِ﴾ (بلفظ الجلالة) وتكملتها قرب الأجل ﴿فَإِنَّ أَجَلَ اللَّهِ لَآتٍ﴾."}];

  const CATS = [
    { id: "all", label: "الكل (32)", icon: "✨" },
    { id: "additions", label: "زيادات وحروف", icon: "➕" },
    { id: "words", label: "إبدال ألفاظ", icon: "🔄" },
    { id: "order", label: "تقديم وتأخير", icon: "↔️" },
    { id: "endings", label: "خواتيم الآيات", icon: "🏁" },
    { id: "prophets", label: "قصص الأنبياء", icon: "📜" },
    { id: "mastered", label: "أتقنتها ✓", icon: "⭐" }
  ];

  let masteredSet = new Set();
  try {
    const sv = JSON.parse(localStorage.getItem(MASTERED_KEY) || "[]");
    if (Array.isArray(sv)) masteredSet = new Set(sv);
  } catch {}

  let mode = "browse"; // "browse" | "quiz"
  let activeCat = "all";
  let searchQ = "";

  // حالة وضع الاختبار التفاعلي لحفّاظ القرآن
  let quizQuestions = [];
  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let quizSelectedOpt = -1;

  function saveMastered() {
    try { localStorage.setItem(MASTERED_KEY, JSON.stringify(Array.from(masteredSet))); } catch {}
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }

  function highlightDiffHtml(text, diffs) {
    let html = esc(text);
    const list = Array.isArray(diffs) ? diffs.slice().sort((a, b) => b.length - a.length) : [];
    for (let i = 0; i < list.length; i++) {
      const target = esc(list[i]);
      if (!target) continue;
      html = html.split(target).join('<mark class="mt-diff-pill">' + target + '</mark>');
    }
    return html;
  }

  function buildQuizBank() {
    const qList = [];
    DATA.forEach((grp) => {
      const distinctDiffs = [];
      grp.verses.forEach((v) => {
        const d0 = v.diff && v.diff[0];
        if (d0 && !distinctDiffs.includes(d0)) distinctDiffs.push(d0);
      });
      if (distinctDiffs.length < 2) return;
      grp.verses.forEach((v) => {
        const ans = v.diff && v.diff[0];
        if (!ans) return;
        const opts = distinctDiffs.slice();
        for (let i = opts.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
        }
        qList.push({
          surah: v.surah,
          ayah: v.ayah,
          maskedText: v.text.replace(ans, " [ ـــــــــــ ] "),
          fullText: v.text,
          answer: ans,
          options: opts,
          rule: grp.rule,
          title: grp.title
        });
      });
    });
    for (let i = qList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = qList[i]; qList[i] = qList[j]; qList[j] = tmp;
    }
    return qList.slice(0, 15);
  }

  function startQuiz() {
    quizQuestions = buildQuizBank();
    quizIdx = 0;
    quizScore = 0;
    quizAnswered = false;
    quizSelectedOpt = -1;
    mode = "quiz";
    render();
  }

  function injectStyles() {
    if (document.getElementById("tilawatMutashabihatCss")) return;
    const css = [
      ".mt-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 56px; max-width: 980px; margin: 0 auto; }",
      ".mt-hero { padding: 20px 18px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.22), transparent 56%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 46%, var(--border)); display: flex; flex-direction: column; gap: 11px; }",
      ".mt-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.5rem, 4vw, 2.05rem); color: var(--gold, #e0be74); }",
      ".mt-hero p { margin: 2px 0 0; font-size: 0.83rem; color: var(--muted); line-height: 1.65; }",
      ".mt-mode-bar { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 5px; border-radius: 15px; background: color-mix(in srgb, var(--bg) 56%, var(--surface)); border: 1px solid var(--border); }",
      ".mt-mode-btn { padding: 10px 8px; border-radius: 11px; border: none; background: transparent; color: var(--muted); font-family: inherit; font-size: 0.85rem; font-weight: 800; cursor: pointer; }",
      ".mt-mode-btn.active { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; }",
      ".mt-pills { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }",
      ".mt-pills::-webkit-scrollbar { display: none; }",
      ".mt-pill { flex-shrink: 0; padding: 7px 12px; border-radius: 999px; font-family: inherit; font-size: 0.77rem; font-weight: 800; cursor: pointer; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); }",
      ".mt-pill.active { background: rgba(16,185,129,0.2); border-color: #10b981; color: #6ee7b7; }",
      ".mt-group-card { padding: 16px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 11px; }",
      ".mt-group-card.is-done { border-color: rgba(16,185,129,0.52); }",
      ".mt-verses-table { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 9px; }",
      ".mt-verse-cell { padding: 13px 14px; border-radius: 15px; background: color-mix(in srgb, var(--bg) 54%, var(--surface)); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 7px; }",
      ".mt-surah-tag { display: inline-flex; align-items: center; gap: 5px; align-self: flex-start; padding: 3px 10px; border-radius: 999px; font-size: 0.72rem; font-weight: 900; background: rgba(224,190,116,0.18); color: var(--gold, #e0be74); }",
      ".mt-verse-txt { font-family: 'Amiri', serif; font-size: 1.24rem; line-height: 2; color: var(--text); }",
      ".mt-diff-pill { background: linear-gradient(135deg, rgba(236,205,130,0.3), rgba(16,185,129,0.26)); color: var(--gold, #f3d27a); padding: 1px 7px; border-radius: 8px; border: 1px solid rgba(224,190,116,0.55); font-weight: 700; }",
      ".mt-rule-box { padding: 11px 13px; border-radius: 14px; background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.38); font-size: 0.82rem; line-height: 1.75; color: var(--text); }",
      ".mt-btn { padding: 7px 12px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; }",
      ".mt-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".mt-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".mt-quiz-opt { width: 100%; padding: 13px 15px; border-radius: 14px; border: 1.5px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: 'Amiri', serif; font-size: 1.2rem; font-weight: 700; cursor: pointer; text-align: right; transition: all 0.14s ease; }",
      ".mt-quiz-opt:hover:not(:disabled) { border-color: var(--gold, #e0be74); }",
      ".mt-quiz-opt.ok { border-color: #10b981; background: rgba(16,185,129,0.2); color: #6ee7b7; }",
      ".mt-quiz-opt.bad { border-color: #ef4444; background: rgba(239,68,68,0.16); color: #fca5a5; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatMutashabihatCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function renderQuizHtml() {
    if (!quizQuestions.length) return '<div class="mt-group-card">جاري تجهيز الاختبار...</div>';
    if (quizIdx >= quizQuestions.length) {
      const pct = Math.round((quizScore / quizQuestions.length) * 100);
      return [
        '<div class="mt-group-card" style="text-align:center;align-items:center;padding:30px 18px;">',
        '  <div style="font-size:48px;">' + (pct >= 80 ? "🏆" : (pct >= 50 ? "🌟" : "📖")) + '</div>',
        '  <h3 style="margin:0;font-family:\'Amiri\',serif;font-size:1.7rem;color:var(--gold);">انتهى اختبار المتشابهات القرآنية!</h3>',
        '  <div style="font-size:1.3rem;font-weight:900;color:#6ee7b7;">نتيجتك: ' + quizScore + ' من ' + quizQuestions.length + ' (' + pct + '%)</div>',
        '  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px;">',
        '    <button type="button" class="mt-btn gold" id="mtQuizRestartBtn">↻ جولة جديدة (15 سؤالاً)</button>',
        '    <button type="button" class="mt-btn" id="mtBackBrowseBtn">📖 العودة للجدول والمراجعة</button>',
        '  </div>',
        '</div>'
      ].join("\n");
    }

    const q = quizQuestions[quizIdx];
    return [
      '<div class="mt-group-card">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
      '    <span class="mt-surah-tag">سؤال ' + (quizIdx + 1) + ' من ' + quizQuestions.length + ' • سورة ' + esc(q.surah) + ' (آية ' + q.ayah + ')</span>',
      '    <strong style="font-size:0.84rem;color:#6ee7b7;">النقاط: ' + quizScore + '</strong>',
      '  </div>',
      '  <div class="mt-verse-cell">',
      '    <div style="font-size:0.76rem;color:var(--muted);">أكمل اللفظ الصحيح في سورة <strong>' + esc(q.surah) + '</strong>:</div>',
      '    <div class="mt-verse-txt">﴿' + (quizAnswered ? highlightDiffHtml(q.fullText, [q.answer]) : esc(q.maskedText)) + '﴾</div>',
      '  </div>',
      '  <div style="display:flex;flex-direction:column;gap:8px;">' +
          q.options.map((opt, oi) => {
            let cls = "";
            if (quizAnswered) {
              if (opt === q.answer) cls = "ok";
              else if (oi === quizSelectedOpt) cls = "bad";
            }
            return '<button type="button" class="mt-quiz-opt ' + cls + '" data-mt-qopt="' + oi + '" ' + (quizAnswered ? "disabled" : "") + '>' + esc(opt) + '</button>';
          }).join("") +
      '  </div>',
      (quizAnswered
        ? '<div class="mt-rule-box"><strong>💡 ضابط الحفظ الذهبي:</strong> ' + esc(q.rule) + '</div>' +
          '<button type="button" class="mt-btn gold" id="mtQuizNextBtn" style="align-self:flex-start;padding:10px 20px;">' + (quizIdx + 1 >= quizQuestions.length ? "عرض النتيجة النهائية 🏆" : "السؤال التالي ←") + '</button>'
        : ''),
      '</div>'
    ].join("\n");
  }

  function render() {
    const root = document.getElementById("mutashabihatRoot");
    if (!root) return;

    const q = searchQ.trim().toLowerCase();
    const list = DATA.filter((g) => {
      if (activeCat === "mastered" && !masteredSet.has(g.id)) return false;
      else if (activeCat !== "all" && activeCat !== "mastered" && g.cat !== activeCat) return false;
      if (q) {
        const hay = (g.title + " " + g.rule + " " + g.verses.map((v) => v.surah + " " + v.text).join(" ")).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pct = Math.round((masteredSet.size / DATA.length) * 100);

    root.innerHTML = [
      '<div class="mt-hero">',
      '  <div>',
      '    <h2>موسوعة المتشابهات القرآنية التفاعلية 🧠</h2>',
      '    <p>كنز لحفّاظ كتاب الله (أوفلاين 100%) — جدول مقارنة تفاعلي لأشهر <strong>32 قاعدة متشابهات قرآنية</strong> مع <strong>تلوين تلقائي للفروق اللفظية</strong> وضابط الحفظ الذهبي واختبار تفاعلي.</p>',
      '  </div>',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:0.8rem;color:var(--muted);">',
      '    <span>⭐ تقدمك في الإتقان: <strong style="color:var(--gold);">' + masteredSet.size + ' / ' + DATA.length + ' (' + pct + '%)</strong></span>',
      '  </div>',
      '  <div class="mt-mode-bar">',
      '    <button type="button" class="mt-mode-btn ' + (mode === "browse" ? "active" : "") + '" data-mt-mode="browse">📖 جدول المتشابهات والمقارنة</button>',
      '    <button type="button" class="mt-mode-btn ' + (mode === "quiz" ? "active" : "") + '" data-mt-mode="quiz">🎯 اختبر نفسك في المتشابهات</button>',
      '  </div>',
      (mode === "browse"
        ? '<input type="search" id="mtSearchInp" class="input-search" value="' + esc(searchQ) + '" placeholder="ابحث باسم السورة (مثل البقرة، الأعراف، هود) أو كلمة من الآية..." autocomplete="off" />' +
          '<div class="mt-pills">' +
            CATS.map((c) => '<button type="button" class="mt-pill ' + (activeCat === c.id ? "active" : "") + '" data-mt-cat="' + c.id + '">' + c.icon + ' ' + c.label + '</button>').join("") +
          '</div>'
        : ''),
      '</div>',

      (mode === "quiz"
        ? renderQuizHtml()
        : (list.length
            ? list.map((g, gi) => {
                const done = masteredSet.has(g.id);
                return '<article class="mt-group-card ' + (done ? "is-done" : "") + '">' +
                  '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
                    '<strong style="font-size:0.96rem;color:var(--gold);">' + (gi + 1) + '. ' + esc(g.title) + '</strong>' +
                    '<div style="display:flex;gap:6px;">' +
                      '<button type="button" class="mt-btn ' + (done ? "emerald" : "") + '" data-mt-master="' + g.id + '">' + (done ? "✓ أتقنتها" : "☐ علّم كمتقَن") + '</button>' +
                      '<button type="button" class="mt-btn" data-mt-copy="' + g.id + '">📋 نسخ</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="mt-verses-table">' +
                    g.verses.map((v) =>
                      '<div class="mt-verse-cell">' +
                        '<span class="mt-surah-tag">📖 سورة ' + esc(v.surah) + ' • آية ' + v.ayah + '</span>' +
                        '<div class="mt-verse-txt">﴿' + highlightDiffHtml(v.text, v.diff) + '﴾</div>' +
                      '</div>'
                    ).join("") +
                  '</div>' +
                  '<div class="mt-rule-box"><strong>💡 ضابط الحفظ الذهبي:</strong> ' + esc(g.rule) + '</div>' +
                '</article>';
              }).join("\n")
            : '<div style="text-align:center;padding:28px;color:var(--muted);">لا توجد متشابهات مطابقة لبحثك.</div>'))
    ].join("\n");

    root.querySelectorAll("[data-mt-mode]").forEach((b) => {
      b.onclick = () => {
        if (b.dataset.mtMode === "quiz") startQuiz();
        else { mode = "browse"; render(); }
      };
    });

    if (mode === "browse") {
      const sInp = document.getElementById("mtSearchInp");
      if (sInp) {
        sInp.oninput = (e) => {
          searchQ = e.target.value;
          const pos = sInp.selectionStart || searchQ.length;
          render();
          const fresh = document.getElementById("mtSearchInp");
          if (fresh) { fresh.focus(); try { fresh.setSelectionRange(pos, pos); } catch {} }
        };
      }
      root.querySelectorAll("[data-mt-cat]").forEach((b) => {
        b.onclick = () => { activeCat = b.dataset.mtCat; render(); };
      });
      root.querySelectorAll("[data-mt-master]").forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.mtMaster;
          if (masteredSet.has(id)) masteredSet.delete(id);
          else { masteredSet.add(id); toast("✅ بارك الله في حفظك! تم التعليم كمتقَن ✓"); }
          saveMastered();
          render();
        };
      });
      root.querySelectorAll("[data-mt-copy]").forEach((b) => {
        b.onclick = () => {
          const g = DATA.find((x) => x.id === b.dataset.mtCopy);
          if (!g) return;
          const txt = "🧠 *" + g.title + "*\n\n" +
            g.verses.map((v) => "📖 " + v.surah + " (" + v.ayah + "): ﴿" + v.text + "﴾").join("\n") +
            "\n\n💡 ضابط الحفظ:\n" + g.rule + "\n— منصة تلاوات";
          navigator.clipboard?.writeText(txt).then(() => toast("✅ تم نسخ المتشابهة وضابطها ✓")).catch(() => {});
        };
      });
    } else {
      root.querySelectorAll("[data-mt-qopt]").forEach((b) => {
        b.onclick = () => {
          if (quizAnswered) return;
          const oi = Number(b.dataset.mtQopt);
          const qObj = quizQuestions[quizIdx];
          quizSelectedOpt = oi;
          quizAnswered = true;
          if (qObj.options[oi] === qObj.answer) quizScore += 1;
          render();
        };
      });
      document.getElementById("mtQuizNextBtn")?.addEventListener("click", () => {
        quizIdx += 1;
        quizAnswered = false;
        quizSelectedOpt = -1;
        render();
      });
      document.getElementById("mtQuizRestartBtn")?.addEventListener("click", startQuiz);
      document.getElementById("mtBackBrowseBtn")?.addEventListener("click", () => { mode = "browse"; render(); });
    }
  }

  function mount() {
    injectStyles();
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-mutashabihat="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-mutashabihat="1">' +
          '<span class="qh-ico">🧠</span>' +
          '<strong>المتشابهات القرآنية</strong><small>32 قاعدة + اختبار للحفاظ</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-mutashabihat="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="mutashabihat"]')?.click();
      };
    }
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mount, 180));
  } else {
    setTimeout(mount, 180);
  }
})();
