const fs = require("fs");

function patchFile(filePath, mutator) {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const updated = mutator(normalized);
  fs.writeFileSync(filePath, updated, "utf8");
  console.log("✅ تم تحديث:", filePath);
}

// ============================================================================
// 1. نصوص الآيات القرآنية الكاملة وبيانات الأذكار المحدّثة (مع الحديث والمصدر)
// ============================================================================
const AYAT_KURSI =
  "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ";
const SURAH_IKHLAS =
  "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ";
const SURAH_FALAQ =
  "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ";
const SURAH_NAS =
  "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ";
const BAQARAH_LAST_TWO =
  "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ";
const IMRAN_LAST_TEN =
  "إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ وَاخْتِلَافِ اللَّيْلِ وَالنَّهَارِ لَآيَاتٍ لِّأُولِي الْأَلْبَابِ ۝ الَّذِينَ يَذْكُرُونَ اللَّهَ قِيَامًا وَقُعُودًا وَعَلَىٰ جُنُوبِهِمْ وَيَتَفَكَّرُونَ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ رَبَّنَا مَا خَلَقْتَ هَٰذَا بَاطِلًا سُبْحَانَكَ فَقِنَا عَذَابَ النَّارِ ۝ رَبَّنَا إِنَّكَ مَن تُدْخِلِ النَّارَ فَقَدْ أَخْزَيْتَهُ ۖ وَمَا لِلظَّالِمِينَ مِنْ أَنصَارٍ ۝ رَبَّنَا إِنَّنَا سَمِعْنَا مُنَادِيًا يُنَادِي لِلْإِيمَانِ أَنْ آمِنُوا بِرَبِّكُمْ فَآمَنَّا ۚ رَبَّنَا فَاغْفِرْ لَنَا ذُنُوبَنَا وَكَفِّرْ عَنَّا سَيِّئَاتِنَا وَتَوَفَّنَا مَعَ الْأَبْرَارِ ۝ رَبَّنَا وَآتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ الْقِيَامَةِ ۗ إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ ۝ فَاسْتَجَابَ لَهُمْ رَبُّهُمْ أَنِّي لَا أُضِيعُ عَمَلَ عَامِلٍ مِّنكُم مِّن ذَكَرٍ أَوْ أُنثَىٰ ۖ بَعْضُكُم مِّن بَعْضٍ ۖ فَالَّذِينَ هَاجَرُوا وَأُخْرِجُوا مِن دِيَارِهِمْ وَأُوذُوا فِي سَبِيلِي وَقَاتَلُوا وَقُتِلُوا لَأُكَفِّرَنَّ عَنْهُمْ سَيِّئَاتِهِمْ وَلَأُدْخِلَنَّهُمْ جَنَّاتٍ تَجْرِي مِن تَحْتِهَا الْأَنْهَارُ ثَوَابًا مِّنْ عِندِ اللَّهِ ۗ وَاللَّهُ عِندَهُ حُسْنُ الثَّوَابِ ۝ لَا يَغُرَّنَّكَ تَقَلُّبُ الَّذِينَ كَفَرُوا فِي الْبِلَادِ ۝ مَتَاعٌ قَلِيلٌ ثُمَّ مَأْوَاهُمْ جَهَنَّمُ ۚ وَبِئْسَ الْمِهَادُ ۝ لَٰكِنِ الَّذِينَ اتَّقَوْا رَبَّهُمْ لَهُمْ جَنَّاتٍ تَجْرِي مِن تَحْتِهَا الْأَنْهَارُ خَالِدِينَ فِيهَا نُزُلًا مِّنْ عِندِ اللَّهِ ۗ وَمَا عِندَ اللَّهِ خَيْرٌ لِّلْأَبْرَارِ ۝ وَإِنَّ مِنْ أَهْلِ الْكِتَابِ لَمَن يُؤْمِنُ بِاللَّهِ وَمَا أُنزِلَ إِلَيْكُمْ وَمَا أُنزِلَ إِلَيْهِمْ خَاشِعِينَ لِلَّهِ لَا يَشْتَرُونَ بِآيَاتِ اللَّهِ ثَمَنًا قَلِيلًا ۗ أُولَٰئِكَ لَهُمْ أَجْرُهُمْ عِندَ رَبِّهِمْ ۗ إِنَّ اللَّهَ سَرِيعُ الْحِسَابِ ۝ يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ";

const NEW_ADHKAR_DATA = {
  morning: {
    title: "أذكار الصباح",
    audioUrl: "https://archive.org/download/1434-mishari-alafasy-azkar-sabah-1434-a-h/%23%D9%85%D8%B4%D8%A7%D8%B1%D9%8A_%D8%B1%D8%A7%D8%B4%D8%AF_%D8%A7%D9%84%D8%B9%D9%81%D8%A7%D8%B3%D9%8A%20%D8%A3%D8%B0%D9%83%D8%A7%D8%B1%20%D8%A7%D9%84%D8%B5%D8%A8%D8%A7%D8%AD%20%D9%84%D8%B9%D8%A7%D9%85%201434%D9%87%D9%80%20-%20Mishari%20Alafasy%20Azkar%20Sabah%201434A%20H.mp3",
    items: [
      { title: "آية الكرسي (البقرة: ٢٥٥)", isQuran: true, text: AYAT_KURSI, count: 1, note: "من قرأها حين يصبح أُجير من الجن حتى يمسي.", source: "رواه الحاكم والنسائي في الكبرى" },
      { title: "سورة الإخلاص", isQuran: true, text: SURAH_IKHLAS, count: 3, note: "من قرأ المعوذات والإخلاص ثلاث مرات صباحاً ومساءً كفته من كل شيء.", source: "رواه أبو داود والترمذي" },
      { title: "سورة الفلق", isQuran: true, text: SURAH_FALAQ, count: 3, note: "حفظ وتحصين من شر المخلوقات والحسد والسحر.", source: "رواه أبو داود والترمذي" },
      { title: "سورة الناس", isQuran: true, text: SURAH_NAS, count: 3, note: "تعوّذ كامل من وساوس الشيطان من الجنة والناس.", source: "رواه أبو داود والترمذي" },
      { title: "أصبحنا وأصبح الملك لله", text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.", count: 1, note: "من أجمع أذكار استفتاح اليوم بالتوحيد وطلب الخير.", source: "رواه مسلم" },
      { title: "دعاء الصباح", text: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.", count: 1, note: "كان النبي ﷺ يعلّمه أصحابه إذا أصبحوا.", source: "رواه الترمذي وأبو داود" },
      { title: "سيد الاستغفار", text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.", count: 1, note: "من قاله صباحاً موقناً به فمات من يومه دخل الجنة.", source: "رواه البخاري" },
      { title: "شهادة التوحيد صباحاً", text: "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.", count: 4, note: "من قالها أربع مرات أعتقه الله من النار.", source: "رواه أبو داود" },
      { title: "شكر نعم اليوم", text: "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.", count: 1, note: "من قالها صباحاً فقد أدّى شكر يومه.", source: "رواه أبو داود" },
      { title: "سؤال العافية في البدن", text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ.", count: 3, note: "يُقال ثلاث مرات صباحاً ومساءً.", source: "رواه أبو داود وأحمد" },
      { title: "بسم الله الذي لا يضر مع اسمه شيء", text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.", count: 3, note: "من قالها ثلاثاً لم يضرّه شيء بإذن الله.", source: "رواه أبو داود والترمذي" },
      { title: "الرضا بالله وبالإسلام", text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.", count: 3, note: "من قالها ثلاثاً كان حقاً على الله أن يُرضيه يوم القيامة.", source: "رواه أحمد والترمذي" },
      { title: "دعاء العفو والعافية والستر", text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.", count: 1, note: "لم يكن النبي ﷺ يدع هؤلاء الدعوات صباحاً ولا مساءً.", source: "رواه أبو داود وابن ماجه" },
      { title: "يا حي يا قيوم برحمتك أستغيث", text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ.", count: 1, note: "دعاء الاستعانة والتفويض الكامل لله.", source: "رواه النسائي والحاكم" },
      { title: "أصبحنا على فطرة الإسلام", text: "أَصْبَحْنَا عَلَىٰ فِطْرَةِ الْإِسْلَامِ، وَعَلَىٰ كَلِمَةِ الْإِخْلَاصِ، وَعَلَىٰ دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَىٰ مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.", count: 1, note: "تجديد العهد على الفطرة والتوحيد.", source: "رواه أحمد" },
      { title: "حسبي الله لا إله إلا هو", text: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.", count: 7, note: "من قالها سبع مرات صباحاً ومساءً كفاه الله ما أهمه.", source: "رواه أبو داود" },
      { title: "دعاء العلم والرزق والعمل", text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.", count: 1, note: "يُقال بعد السلام من صلاة الفجر.", source: "رواه ابن ماجه" },
      { title: "تسبيح مضاعف الأجر", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.", count: 3, note: "كلمات يسيرة تعدل ساعات من الذكر.", source: "رواه مسلم" },
      { title: "التهليل عشر مرات", text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.", count: 10, note: "تُكتب له مئة حسنة وتُمحى مئة سيئة وتكون حرزاً من الشيطان.", source: "رواه البخاري ومسلم" },
      { title: "الصلاة على النبي ﷺ", text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ.", count: 10, note: "من صلى على النبي ﷺ عشراً أدركته شفاعته يوم القيامة.", source: "رواه الطبراني" },
      { title: "سبحان الله وبحمده", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.", count: 100, note: "من قالها مئة مرة لم يأتِ أحد يوم القيامة بأفضل مما جاء به إلا من زاد.", source: "رواه مسلم" },
      { title: "الاستغفار والتوبة", text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ.", count: 100, note: "كان النبي ﷺ يستغفر الله ويتوب إليه في اليوم مئة مرة.", source: "رواه البخاري ومسلم" }
    ]
  },
  evening: {
    title: "أذكار المساء",
    audioUrl: "https://archive.org/download/1434-mishari-alafasy-azkar-sabah-1434-a-h/%23%D9%85%D8%B4%D8%A7%D8%B1%D9%8A_%D8%B1%D8%A7%D8%B4%D8%AF_%D8%A7%D9%84%D8%B9%D9%81%D8%A7%D8%B3%D9%8A%20%D8%A3%D8%B0%D9%83%D8%A7%D8%B1%20%D8%A7%D9%84%D9%85%D8%B3%D8%A7%D8%A1%20%D9%84%D8%B9%D8%A7%D9%85%201434%D9%87%D9%80%20-%20Mishari%20Alafasy%20Azkar%20Almasa%27%201434A%20H.mp3",
    items: [
      { title: "آية الكرسي (البقرة: ٢٥٥)", isQuran: true, text: AYAT_KURSI, count: 1, note: "من قرأها حين يمسي أُجير من الجن حتى يصبح.", source: "رواه الحاكم والنسائي" },
      { title: "سورة الإخلاص", isQuran: true, text: SURAH_IKHLAS, count: 3, note: "من قرأها مع المعوذتين ثلاثاً مساءً كفته من كل شيء.", source: "رواه أبو داود والترمذي" },
      { title: "سورة الفلق", isQuran: true, text: SURAH_FALAQ, count: 3, note: "حصن من شر الليل إذا أقبل ومن الحاسدين.", source: "رواه أبو داود والترمذي" },
      { title: "سورة الناس", isQuran: true, text: SURAH_NAS, count: 3, note: "حفظ للقلب من وساوس الشيطان.", source: "رواه أبو داود والترمذي" },
      { title: "أمسينا وأمسى الملك لله", text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا.", count: 1, note: "استفتاح الليل بحمد الله وطلب خيره.", source: "رواه مسلم" },
      { title: "دعاء المساء", text: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.", count: 1, note: "دعاء نبوي ثابت عند المساء.", source: "رواه الترمذي" },
      { title: "سيد الاستغفار", text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.", count: 1, note: "من قاله مساءً موقناً به فمات من ليلته دخل الجنة.", source: "رواه البخاري" },
      { title: "أعوذ بكلمات الله التامات", text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.", count: 3, note: "من قالها ثلاثاً حين يمسي لم تضره هوام تلك الليلة.", source: "رواه مسلم" },
      { title: "بسم الله الذي لا يضر مع اسمه شيء", text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.", count: 3, note: "حفظ وأمان حتى الصباح.", source: "رواه أبو داود والترمذي" },
      { title: "شكر نعم الليلة", text: "اللَّهُمَّ مَا أَمْسَىٰ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.", count: 1, note: "من قالها مساءً فقد أدّى شكر ليلته.", source: "رواه أبو داود" },
      { title: "سؤال العافية في البدن", text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ.", count: 3, note: "تُقال ثلاث مرات مساءً.", source: "رواه أبو داود" },
      { title: "الرضا بالله وبالإسلام", text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.", count: 3, note: "سبب لرضا الله يوم القيامة.", source: "رواه أحمد وأبو داود" },
      { title: "دعاء العفو والعافية والستر", text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي.", count: 1, note: "دعاء الأمان والحفظ الشامل.", source: "رواه أبو داود" },
      { title: "يا حي يا قيوم", text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ.", count: 1, note: "التجاء كامل لرحمة الله.", source: "رواه الحاكم" },
      { title: "حسبي الله لا إله إلا هو", text: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.", count: 7, note: "كفاية من هموم الدنيا والآخرة.", source: "رواه أبو داود" },
      { title: "التهليل عشر مرات", text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.", count: 10, note: "حرز عظيم ومضاعفة للحسنات.", source: "رواه النسائي" },
      { title: "الصلاة على النبي ﷺ", text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ.", count: 10, note: "أولى الناس بالنبي ﷺ أكثرهم عليه صلاة.", source: "رواه مسلم والترمذي" },
      { title: "سبحان الله وبحمده", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.", count: 100, note: "تُحط بها الخطايا وإن كانت مثل زبد البحر.", source: "رواه البخاري ومسلم" }
    ]
  },
  sleep: {
    title: "أذكار النوم",
    items: [
      { title: "آية الكرسي (البقرة: ٢٥٥)", isQuran: true, text: AYAT_KURSI, count: 1, note: "لا يزال عليك من الله حافظ ولا يقربك شيطان حتى تصبح.", source: "رواه البخاري" },
      { title: "الآيتان الأخيرتان من سورة البقرة (٢٨٥-٢٨٦)", isQuran: true, text: BAQARAH_LAST_TWO, count: 1, note: "من قرأ بهما في ليلة كفتاه من كل شر وآفة.", source: "رواه البخاري ومسلم" },
      { title: "سورة الإخلاص (مع النفث في الكفين والمسح)", isQuran: true, text: SURAH_IKHLAS, count: 3, note: "يجمع كفيه وينفث فيهما ويقرأ الإخلاص والفلق والناس ويمسح جسده.", source: "رواه البخاري" },
      { title: "سورة الفلق (مع المسح على الجسد)", isQuran: true, text: SURAH_FALAQ, count: 3, note: "سنة نبوية ثابتة كل ليلة عند النوم.", source: "رواه البخاري" },
      { title: "سورة الناس (مع المسح على الجسد)", isQuran: true, text: SURAH_NAS, count: 3, note: "تحصين كامل للجسد والقلب طوال النوم.", source: "رواه البخاري" },
      { title: "باسمك اللهم أموت وأحيا", text: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.", count: 1, note: "كان النبي ﷺ يقولها إذا أوى إلى فراشه.", source: "رواه البخاري" },
      { title: "باسمك ربي وضعت جنبي", text: "بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.", count: 1, note: "يُقال بعد نفض الفراش والاضطجاع.", source: "رواه البخاري ومسلم" },
      { title: "اللهم قني عذابك", text: "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.", count: 3, note: "كان النبي ﷺ يضع يده اليمنى تحت خده ويقولها ثلاثاً.", source: "رواه أبو داود" },
      { title: "الحمد لله الذي أطعمنا وسقانا", text: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا، وَكَفَانَا وَآوَانَا، فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ.", count: 1, note: "استشعار نعم الله قبل المنام.", source: "رواه مسلم" },
      { title: "اللهم أسلمت نفسي إليك", text: "اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ.", count: 1, note: "اجعلهن آخر ما تتكلم به؛ فإن متّ من ليلتك متّ على الفطرة.", source: "رواه البخاري ومسلم" },
      { title: "التسبيح قبل النوم", text: "سُبْحَانَ اللَّهِ.", count: 33, note: "وصية النبي ﷺ لعلي وفاطمة رضي الله عنهما: هي خير لكما من خادم.", source: "رواه البخاري ومسلم" },
      { title: "التحميد قبل النوم", text: "الْحَمْدُ لِلَّهِ.", count: 33, note: "ثلاث وثلاثون تحميدة.", source: "رواه البخاري ومسلم" },
      { title: "التكبير قبل النوم", text: "اللَّهُ أَكْبَرُ.", count: 34, note: "أربع وثلاثون تكبيرة لتمام المئة.", source: "رواه البخاري ومسلم" }
    ]
  },
  wakeup: {
    title: "أذكار الاستيقاظ",
    items: [
      { title: "الحمد لله الذي أحيانا", text: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.", count: 1, note: "أول ما كان يقوله النبي ﷺ حين يستيقظ من نومه.", source: "رواه البخاري" },
      { title: "الحمد لله الذي عافاني في جسدي", text: "الْحَمْدُ لِلَّهِ الَّذِي عَافَانِي فِي جَسَدِي، وَرَدَّ عَلَيَّ رُوحِي، وَأَذِنَ لِي بِذِكْرِهِ.", count: 1, note: "شكر الله على تجدد العافية والحياة.", source: "رواه الترمذي" },
      { title: "دعاء من تعارّ من الليل", text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، الْحَمْدُ لِلَّهِ، وَسُبْحَانَ اللَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، اللَّهُمَّ اغْفِرْ لِي.", count: 1, note: "من قاله ثم دعا استُجيب له، فإن توضأ وصلى قُبلت صلاته.", source: "رواه البخاري" },
      { title: "آية الكرسي (البقرة: ٢٥٥)", isQuran: true, text: AYAT_KURSI, count: 1, note: "حصن ومفتاح بركة وحفظ في بداية اليوم.", source: "رواه الحاكم والنسائي" },
      { title: "العشر الأواخر من سورة آل عمران (١٩٠-٢٠٠)", isQuran: true, text: IMRAN_LAST_TEN, count: 1, note: "كان النبي ﷺ إذا استيقظ ليلاً مسح النوم عن وجهه وتلا هذه الآيات العشر.", source: "رواه البخاري ومسلم" }
    ]
  },
  prayer: {
    title: "أذكار بعد الصلاة",
    items: [
      { title: "الاستغفار بعد السلام", text: "أَسْتَغْفِرُ اللَّهَ.", count: 3, note: "كان النبي ﷺ إذا انصرف من صلاته استغفر ثلاثاً.", source: "رواه مسلم" },
      { title: "اللهم أنت السلام", text: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.", count: 1, note: "يُقال مباشرة بعد الاستغفار ثلاثاً.", source: "رواه مسلم" },
      { title: "التهليل دبر الفريضة", text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ وَلَا مُعْطِيَ لِمَا مَنَعْتَ وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.", count: 1, note: "إقرار بتفرد الله بالعطاء والمنع.", source: "رواه البخاري ومسلم" },
      { title: "التهليل والثناء الحسن", text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ.", count: 1, note: "كان ابن الزبير يقول: كان رسول الله ﷺ يهلّل بهن دبر كل صلاة.", source: "رواه مسلم" },
      { title: "وصية النبي ﷺ لمعاذ", text: "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.", count: 1, note: "أوصى النبي ﷺ معاذ بن جبل ألا يدعه دبر كل صلاة.", source: "رواه أبو داود والنسائي" },
      { title: "آية الكرسي (البقرة: ٢٥٥)", isQuran: true, text: AYAT_KURSI, count: 1, note: "من قرأها دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا أن يموت.", source: "رواه النسائي" },
      { title: "سورة الإخلاص", isQuran: true, text: SURAH_IKHLAS, count: 1, note: "تُقرأ مرة بعد كل صلاة (وثلاثاً بعد الفجر والمغرب).", source: "رواه أبو داود والترمذي" },
      { title: "سورة الفلق", isQuran: true, text: SURAH_FALAQ, count: 1, note: "تُقرأ مرة بعد كل صلاة (وثلاثاً بعد الفجر والمغرب).", source: "رواه أبو داود والترمذي" },
      { title: "سورة الناس", isQuran: true, text: SURAH_NAS, count: 1, note: "تُقرأ مرة بعد كل صلاة (وثلاثاً بعد الفجر والمغرب).", source: "رواه أبو داود والترمذي" },
      { title: "التسبيح دبر الصلاة", text: "سُبْحَانَ اللَّهِ.", count: 33, note: "ثلاثاً وثلاثين مرة.", source: "رواه مسلم" },
      { title: "التحميد دبر الصلاة", text: "الْحَمْدُ لِلَّهِ.", count: 33, note: "ثلاثاً وثلاثين مرة.", source: "رواه مسلم" },
      { title: "التكبير دبر الصلاة", text: "اللَّهُ أَكْبَرُ.", count: 33, note: "ثلاثاً وثلاثين مرة.", source: "رواه مسلم" },
      { title: "تمام المئة", text: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ.", count: 1, note: "غُفرت خطاياه وإن كانت مثل زبد البحر.", source: "رواه مسلم" }
    ]
  },
  misc: {
    title: "أذكار متفرقة",
    items: [
      { title: "دعاء الكرب (دعوة ذي النون)", text: "لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ.", count: 3, note: "ما دعا بها مسلم في شيء قط إلا استجاب الله له.", source: "رواه الترمذي" },
      { title: "الخروج من المنزل", text: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَىٰ اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.", count: 1, note: "يُقال له: هُديت وكُفيت ووُقيت وتنحّى عنه الشيطان.", source: "رواه أبو داود والترمذي" },
      { title: "دخول المنزل", text: "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَىٰ اللَّهِ رَبِّنَا تَوَكَّلْنَا.", count: 1, note: "ثم يسلّم على أهله فتعمّ البركة البيت.", source: "رواه أبو داود" },
      { title: "دخول المسجد", text: "بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.", count: 1, note: "يُقدّم رجله اليمنى عند الدخول.", source: "رواه مسلم" },
      { title: "الخروج من المسجد", text: "بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَىٰ رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ.", count: 1, note: "يُقدّم رجله اليسرى عند الخروج.", source: "رواه مسلم" },
      { title: "دعاء الهم والحزن والدين", text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ.", count: 1, note: "كان النبي ﷺ يكثر من الاستعاذة بهن.", source: "رواه البخاري" },
      { title: "بعد الفراغ من الطعام", text: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.", count: 1, note: "من قالها غُفر له ما تقدم من ذنبه.", source: "رواه الترمذي وأبو داود" },
      { title: "كفارة المجلس", text: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ.", count: 1, note: "تُكفّر ما كان في المجلس من لغو.", source: "رواه الترمذي" },
      { title: "دعاء الثبات على الدين", text: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ.", count: 3, note: "كان أكثر دعاء النبي ﷺ.", source: "رواه الترمذي" },
      { title: "دعاء تيسير الأمور", text: "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا.", count: 1, note: "يُقال عند الصعاب والمهام.", source: "رواه ابن حبان" },
      { title: "من جوامع الدعاء", text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.", count: 1, note: "أكثر دعاء النبي ﷺ شمولاً لخيري الدنيا والآخرة.", source: "متفق عليه" }
    ]
  }
};

// ============================================================================
// 2. تحديث js/core/script.js (ADHKAR_DATA + renderAdhkar + مشغّل الأذكار + إغلاق الشريط الصوتي)
// ============================================================================
const NEW_RENDER_ADHKAR_JS = String.raw`let adhkarAudioEl = null;
let adhkarAudioPlayingCat = "";

function stopAdhkarVoiceBar() {
  if (adhkarAudioEl) {
    try { adhkarAudioEl.pause(); } catch {}
  }
  adhkarAudioPlayingCat = "";
  const btn = document.getElementById("adhkarAudioPlayBtn");
  const st = document.getElementById("adhkarAudioStatus");
  if (btn) btn.textContent = "▶";
  if (st) st.textContent = "اضغط للاستماع بصوت الشيخ مشاري العفاسي";
}

function renderAdhkar() {
  const listEl = document.getElementById("adhkarCardsList");
  if (!listEl) return;

  const cat = ADHKAR_DATA[activeAdhkarCat] || ADHKAR_DATA.morning;
  document.getElementById("adhkarCatTitle").textContent = cat.title;

  // إظهار شريط الاستماع الصوتي لقسم الصباح والمساء فقط
  const audioWrap = document.getElementById("adhkarVoiceAudioWrap");
  if (audioWrap) {
    if (cat.audioUrl) {
      audioWrap.classList.remove("hidden");
      const titleEl = document.getElementById("adhkarAudioTitle");
      if (titleEl) titleEl.textContent = "🎧 " + cat.title + " صوتياً (الشيخ مشاري العفاسي)";
      if (adhkarAudioPlayingCat && adhkarAudioPlayingCat !== activeAdhkarCat) {
        stopAdhkarVoiceBar();
      }
    } else {
      audioWrap.classList.add("hidden");
      stopAdhkarVoiceBar();
    }
  }

  const catState = adhkarProgress[activeAdhkarCat] || {};
  let doneCount = 0;

  listEl.innerHTML = cat.items
    .map((item, idx) => {
      const current = catState[idx] || 0;
      const remaining = Math.max(0, item.count - current);
      const isDone = remaining === 0;
      const itemPct = Math.round((current / item.count) * 100);
      if (isDone) doneCount++;
      const textCls = item.isQuran ? "dhikr-text is-quran" : "dhikr-text";

      return (
        '<article class="dhikr-card ' + (isDone ? "completed" : "") + '" data-dhikr-tap="' + idx + '">' +
          '<div class="dhikr-card-bar" style="width:' + itemPct + '%"></div>' +
          '<div class="dhikr-body-wrap">' +
            '<div class="dhikr-top-meta">' +
              '<div class="dhikr-title-group">' +
                '<span class="dhikr-index-badge">ذكر ' + (idx + 1) + '</span>' +
                (item.title ? '<strong class="dhikr-card-title">' + escapeSafe(item.title) + '</strong>' : '') +
              '</div>' +
              (isDone
                ? '<span class="dhikr-done-badge">تم بحمد الله ✓</span>'
                : '<span class="dhikr-rem-tag">المتبقي: ' + remaining + '</span>') +
            '</div>' +
            '<p class="' + textCls + '">' + escapeSafe(item.text) + '</p>' +
            (item.note || item.source
              ? '<div class="dhikr-hadith-box">' +
                  (item.note ? '<div class="dhikr-hadith-txt">' + escapeSafe(item.note) + '</div>' : '') +
                  (item.source ? '<div class="dhikr-hadith-src">' + escapeSafe(item.source) + '</div>' : '') +
                '</div>'
              : '') +
          '</div>' +
          '<div class="dhikr-footer">' +
            '<span class="dhikr-counter-pill">' + (isDone ? "مكتمل ✓" : (remaining + " / " + item.count)) + '</span>' +
            '<div class="dhikr-footer-btns">' +
              '<button type="button" class="chip-btn" data-dhikr-share="' + idx + '" title="مشاركة الذكر">مشاركة</button>' +
              '<button type="button" class="chip-btn" data-dhikr-copy="' + idx + '" title="نسخ الذكر">نسخ</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    })
    .join("");

  const total = cat.items.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  document.getElementById("adhkarProgressText").textContent = doneCount + " / " + total;
  document.getElementById("adhkarProgressFill").style.width = pct + "%";

  listEl.querySelectorAll("[data-dhikr-tap]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-dhikr-copy]") || e.target.closest("[data-dhikr-share]")) return;
      const idx = Number(card.dataset.dhikrTap);
      const item = cat.items[idx];
      adhkarProgress[activeAdhkarCat] ||= {};
      const cur = adhkarProgress[activeAdhkarCat][idx] || 0;
      if (cur < item.count) {
        const nextVal = cur + 1;
        adhkarProgress[activeAdhkarCat][idx] = nextVal;
        localStorage.setItem("adhkar_progress_v1", JSON.stringify(adhkarProgress));
        playSoftTick(nextVal === item.count);
        if (typeof triggerHaptic === "function") triggerHaptic(nextVal === item.count ? 28 : 10);

        const allDoneNow = cat.items.every((it, i) => (adhkarProgress[activeAdhkarCat][i] || 0) >= it.count);
        renderAdhkar();
        if (allDoneNow) {
          recordAdhkarCompletion(activeAdhkarCat, cat.title, cat.items.length);
        }
      }
    });
  });

  listEl.querySelectorAll("[data-dhikr-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = cat.items[Number(btn.dataset.dhikrCopy)];
      if (!item) return;
      const full = (item.title ? item.title + "\n" : "") + item.text + (item.source ? "\n[" + item.source + "]" : "");
      try {
        await navigator.clipboard.writeText(full);
        showToast("تم نسخ الذكر ✓");
      } catch {
        showToast("تعذر النسخ.");
      }
    });
  });

  listEl.querySelectorAll("[data-dhikr-share]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = cat.items[Number(btn.dataset.dhikrShare)];
      if (!item) return;
      const full = (item.title ? "📿 " + item.title + "\n\n" : "") + item.text + (item.note ? "\n\n• " + item.note : "") + (item.source ? "\n(" + item.source + ")" : "") + "\n— منصة تلاوات";
      if (navigator.share) {
        try { await navigator.share({ title: item.title || "ذكر من منصة تلاوات", text: full }); return; } catch {}
      }
      try {
        await navigator.clipboard.writeText(full);
        showToast("تم نسخ الذكر للمشاركة ✓");
      } catch {}
    });
  });
}

document.getElementById("adhkarAudioPlayBtn")?.addEventListener("click", () => {
  const cat = ADHKAR_DATA[activeAdhkarCat];
  if (!cat?.audioUrl) return;
  if (!adhkarAudioEl) {
    adhkarAudioEl = new Audio();
    adhkarAudioEl.addEventListener("ended", stopAdhkarVoiceBar);
  }
  const btn = document.getElementById("adhkarAudioPlayBtn");
  const st = document.getElementById("adhkarAudioStatus");
  if (!adhkarAudioEl.paused && adhkarAudioPlayingCat === activeAdhkarCat) {
    adhkarAudioEl.pause();
    if (btn) btn.textContent = "▶";
    if (st) st.textContent = "متوقف مؤقتاً";
    return;
  }
  try { audioEl.pause(); } catch {}
  if (adhkarAudioEl.src !== cat.audioUrl) adhkarAudioEl.src = cat.audioUrl;
  adhkarAudioPlayingCat = activeAdhkarCat;
  if (st) st.textContent = "جاري تشغيل الأذكار...";
  adhkarAudioEl.play().then(() => {
    if (btn) btn.textContent = "⏸";
    if (st) st.textContent = "يُشغّل الآن — كرّر مع الشيخ ✨";
  }).catch(() => {
    if (st) st.textContent = "تعذر التشغيل — تأكد من الإنترنت";
  });
});

// إغلاق وإخفاء المشغّل الصوتي العائم بالكامل (حتى لا يظل ثابتاً على الشاشة)
function dismissFloatingPlayerCompletely() {
  try { audioEl.pause(); audioEl.currentTime = 0; } catch {}
  try { window.Capacitor?.Plugins?.TilawatMedia?.stop?.().catch?.(() => {}); } catch {}
  localStorage.removeItem("last_played_track");
  localStorage.removeItem("tilawat_global_audio_state_v1");
  currentPlaylist = [];
  currentTrackIndex = 0;
  playerBar?.classList.add("hidden");
  playerBar?.classList.remove("collapsed", "is-playing");
  ambientWidget?.classList.add("hidden");
  if (typeof syncPlayingStateUI === "function") syncPlayingStateUI(false);
}
document.getElementById("closePlayerBarBtn")?.addEventListener("click", dismissFloatingPlayerCompletely);
document.getElementById("amwCloseBtn")?.addEventListener("click", dismissFloatingPlayerCompletely);`;

patchFile("js/core/script.js", (code) => {
  const reData = /const ADHKAR_DATA = \{[\s\S]*?\n\};\nlet activeAdhkarCat = "morning";/;
  if (!reData.test(code)) throw new Error("لم يتم العثور على ADHKAR_DATA في js/core/script.js");
  code = code.replace(reData, "const ADHKAR_DATA = " + JSON.stringify(NEW_ADHKAR_DATA, null, 2) + ';\nlet activeAdhkarCat = "morning";');

  const reRender = /function renderAdhkar\(\) \{[\s\S]*?\n\}\n\n\/\/ أزرار خط الأذكار/;
  if (!reRender.test(code)) throw new Error("لم يتم العثور على renderAdhkar في js/core/script.js");
  code = code.replace(reRender, NEW_RENDER_ADHKAR_JS + "\n\n// أزرار خط الأذكار");

  return code;
});

// ============================================================================
// 3. تحديث index.html (إضافة شريط الأذكار الصوتي + ضمان وجود زر ✕ على المشغّل العائم)
// ============================================================================
patchFile("index.html", (html) => {
  if (!html.includes('id="adhkarVoiceAudioWrap"')) {
    const audioBarHtml =
      '        <div class="card adhkar-audio-bar hidden" id="adhkarVoiceAudioWrap">\n' +
      '          <button type="button" class="adhkar-audio-play" id="adhkarAudioPlayBtn" aria-label="تشغيل الأذكار الصوتية">▶</button>\n' +
      '          <div class="adhkar-audio-info">\n' +
      '            <strong id="adhkarAudioTitle">🎧 الأذكار الصوتية (الشيخ مشاري العفاسي)</strong>\n' +
      '            <div class="surah-meta" id="adhkarAudioStatus">اضغط للاستماع بصوت الشيخ مشاري العفاسي</div>\n' +
      '          </div>\n' +
      '        </div>\n\n';
    html = html.replace(
      '        <div class="adhkar-list" id="adhkarCardsList"></div>',
      audioBarHtml + '        <div class="adhkar-list" id="adhkarCardsList"></div>'
    );
  }

  // ضمان وجود زر الإغلاق (✕) داخل المشغل العائم والودجت المصغر
  if (!html.includes('id="closePlayerBarBtn"')) {
    html = html.replace(
      '<button class="ghost-ctrl hide-btn" id="hidePlayerBtn" title="تصغير المشغل" aria-label="إخفاء">\n          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>\n        </button>',
      '<button class="ghost-ctrl hide-btn" id="hidePlayerBtn" title="تصغير المشغل" aria-label="إخفاء">\n          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>\n        </button>\n        <button class="ghost-ctrl close-player-btn" id="closePlayerBarBtn" title="إيقاف وإخفاء المشغل" aria-label="إغلاق المشغل">\n          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>\n        </button>'
    );
  }
  if (!html.includes('id="amwCloseBtn"')) {
    html = html.replace(
      '<button type="button" class="amw-icon-btn" id="amwExpandBtn" title="استعادة المشغل">\n        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/></svg>\n      </button>',
      '<button type="button" class="amw-icon-btn" id="amwExpandBtn" title="استعادة المشغل">\n        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/></svg>\n      </button>\n      <button type="button" class="amw-icon-btn amw-close-btn" id="amwCloseBtn" title="إغلاق المشغل">\n        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>\n      </button>'
    );
  }
  return html;
});

// ============================================================================
// 4. إصلاح وتجميل CSS الأذكار على الموبايل + زر ✕ للمشغل في css/style.css
// ============================================================================
const ADHKAR_CSS_V71 = String.raw`
/* ================= ADHKAR PRO MOBILE-FIRST FIX + PLAYER CLOSE BTN (v71) ================= */
#tab-adhkar,
#adhkarPane {
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
}

.adhkar-cats-bar {
  display: flex !important;
  flex-wrap: nowrap !important;
  overflow-x: auto !important;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  gap: 8px !important;
  padding: 2px 2px 8px !important;
  width: 100%;
  max-width: 100%;
}
.adhkar-cats-bar::-webkit-scrollbar { display: none; }
.adhkar-cats-bar .pill {
  flex: 0 0 auto !important;
  white-space: nowrap !important;
}

.adhkar-audio-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  margin-bottom: 14px;
  border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--gold) 40%, var(--border));
  background: linear-gradient(145deg, color-mix(in srgb, var(--gold-soft) 50%, var(--surface)), var(--surface));
}
.adhkar-audio-play {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #eccd82, #c4953d);
  color: #081711;
  font-size: 16px;
  font-weight: 900;
  cursor: pointer;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
}
.adhkar-audio-info {
  flex: 1;
  min-width: 0;
}
.adhkar-audio-info strong {
  display: block;
  font-size: 0.9rem;
  color: var(--gold);
  margin-bottom: 2px;
}

.adhkar-list {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)) !important;
  gap: 14px !important;
  width: 100% !important;
  max-width: 100% !important;
  padding-bottom: 135px;
  box-sizing: border-box;
}

.dhikr-card {
  width: 100% !important;
  max-width: 100% !important;
  min-width: 0 !important;
  box-sizing: border-box !important;
  padding: 16px 16px 14px !important;
  border-radius: 18px !important;
  border: 1px solid color-mix(in srgb, var(--gold) 26%, var(--border)) !important;
  gap: 12px !important;
}

.dhikr-body-wrap {
  width: 100%;
  min-width: 0;
}

.dhikr-top-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px !important;
}

.dhikr-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.dhikr-card-title {
  font-size: 0.92rem;
  font-weight: 800;
  color: var(--gold);
  line-height: 1.4;
}

.dhikr-rem-tag {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text);
  opacity: 0.85;
  white-space: nowrap;
}

.dhikr-text {
  font-family: "Amiri", serif !important;
  font-size: var(--adhkar-font, 1.32rem) !important;
  line-height: 2.15 !important;
  color: var(--text) !important;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
  overflow-wrap: anywhere;
  margin: 0 0 12px 0 !important;
}

.dhikr-text.is-quran {
  font-family: "Amiri Quran", "Amiri", serif !important;
  line-height: 2.35 !important;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--gold-soft) 35%, transparent);
  border: 1px solid color-mix(in srgb, var(--gold) 22%, transparent);
}

.dhikr-hadith-box {
  padding: 10px 12px;
  border-radius: 12px;
  border-right: 3px solid var(--gold);
  background: color-mix(in srgb, var(--surface-2, rgba(255,255,255,0.05)) 75%, transparent);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.dhikr-hadith-txt {
  font-size: 0.88rem !important;
  line-height: 1.75 !important;
  color: var(--text) !important;
  opacity: 0.92 !important;
  font-weight: 500;
}

.dhikr-hadith-src {
  font-size: 0.78rem !important;
  font-weight: 700 !important;
  color: #34d399 !important;
}
body.light-theme .dhikr-hadith-src,
[data-theme="light"] .dhikr-hadith-src {
  color: #047857 !important;
}

.dhikr-footer {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px !important;
  flex-wrap: wrap;
}

.dhikr-footer-btns {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dhikr-counter-pill {
  min-width: 92px !important;
  padding: 7px 16px !important;
  font-size: 0.9rem !important;
  font-weight: 800 !important;
}

/* زر إغلاق المشغّل العائم (✕) ظاهر دائماً على الموبايل والكمبيوتر */
#closePlayerBarBtn,
.close-player-btn {
  display: inline-grid !important;
  place-items: center;
  color: #fca5a5 !important;
  background: rgba(239, 68, 68, 0.14) !important;
  border: 1px solid rgba(239, 68, 68, 0.35) !important;
  border-radius: 50% !important;
  width: 30px !important;
  height: 30px !important;
  padding: 0 !important;
  flex-shrink: 0 !important;
}
#closePlayerBarBtn svg,
.amw-close-btn svg {
  width: 15px;
  height: 15px;
}
.amw-close-btn {
  color: #fca5a5 !important;
  background: rgba(239, 68, 68, 0.16) !important;
}

@media (max-width: 768px) {
  .adhkar-list {
    grid-template-columns: 1fr !important;
    gap: 12px !important;
  }
  .adhkar-prog-top {
    flex-direction: column;
    align-items: flex-start !important;
  }
  .adhkar-prog-tools {
    width: 100%;
    justify-content: flex-start;
  }
  .dhikr-card {
    padding: 14px 13px !important;
  }
  .dhikr-text {
    font-size: var(--adhkar-font, 1.24rem) !important;
  }
  .player-extras #closePlayerBarBtn {
    display: inline-grid !important;
  }
}
`;

patchFile("css/style.css", (css) => {
  css = css.replace(
    "grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)) !important;",
    "grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)) !important;"
  );
  if (!css.includes("ADHKAR PRO MOBILE-FIRST FIX")) {
    css = css + "\n" + ADHKAR_CSS_V71;
  }
  return css;
});

// ============================================================================
// 5. رفع إصدار الكاش والتحديث الحي إلى v71
// ============================================================================
patchFile("sw.js", (code) => code.replace(/tilawat-app-shell-v\d+/, "tilawat-app-shell-v71"));
patchFile("ota/version.json", (code) => {
  const vj = JSON.parse(code);
  vj.version = "v71";
  vj.notes = "تطوير صفحة الأذكار بالكامل بالآيات القرآنية الكاملة والحديث والمصدر + إصلاح مقاس الكروت على الموبايل + زر إغلاق دائم للشريط الصوتي";
  return JSON.stringify(vj, null, 2) + "\n";
});

console.log("🎉 تم تنفيذ تحديث الأذكار الكامل وإصلاح الموبايل وزر إغلاق المشغل (v71) بنجاح 100%!");