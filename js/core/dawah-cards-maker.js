// js/core/dawah-cards-maker.js — v159: استوديو البطاقات الدعوية والتهاني (8 قوالب جرافيك حقيقية مختلفة كلياً عن استوديو الريلز • سحب أي آية بالتفسير من الـ 114 سورة • تمييز كلمات *باللون* • 5 خطوط عربية فنية • شعار/صورة شخصية • تاريخ هجري • نسخ للحافظة وحفظ للمعرض)
(function () {
  "use strict";
  if (window.__TILAWAT_DAWAH_CARDS_V159__) return;
  window.__TILAWAT_DAWAH_CARDS_V159__ = true;
  window.__TILAWAT_DAWAH_CARDS_V156__ = true;

  const SAVED_PRESETS_KEY = "tilawat_dawah_card_presets_v2";
  const B = {"presets":{"ayahs":[{"badge":"آية وتدبّر","text":"﴿أَلَا بِذِكْرِ اللَّهِ *تَطْمَئِنُّ الْقُلُوبُ*﴾","sub":"كلما ضاق صدرك فأكثر من ذكر الله يبدّل الله وحشتك أُنساً وسكينة.","src":"سورة الرعد • آية 28"},{"badge":"آية وتدبّر","text":"﴿فَإِنَّ مَعَ الْعُسْرِ *يُسْرًا* • إِنَّ مَعَ الْعُسْرِ *يُسْرًا*﴾","sub":"لن يغلب عُسرٌ واحدٌ يُسرين؛ فالمخرج يولد من قلب الشدة.","src":"سورة الشرح • آية 5–6"},{"badge":"آية وتدبّر","text":"﴿وَمَن يَتَّقِ اللَّهَ *يَجْعَل لَّهُ مَخْرَجًا* • وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ﴾","sub":"التقوى مفتاح الفرج والرزق من أبواب لم تخطر ببالك.","src":"سورة الطلاق • آية 2–3"},{"badge":"آية وتدبّر","text":"﴿لَا تَحْزَنْ *إِنَّ اللَّهَ مَعَنَا*﴾","sub":"من كان الله معه فمن يغلبه؟ ومَن كان الله عليه فمن ينصره؟","src":"سورة التوبة • آية 40"},{"badge":"آية وتدبّر","text":"﴿وَلَسَوْفَ يُعْطِيكَ رَبُّكَ *فَتَرْضَىٰ*﴾","sub":"عطاء الله لا يُفرحك فحسب، بل يُرضيك حتى يطمئن قلبك تماماً.","src":"سورة الضحى • آية 5"},{"badge":"آية وتدبّر","text":"﴿وَاصْبِرْ لِحُكْمِ رَبِّكَ *فَإِنَّكَ بِأَعْيُنِنَا*﴾","sub":"أعظم مواساة لقلب المؤمن أنه في حفظ الله ورعايته في كل لحظة.","src":"سورة الطور • آية 48"},{"badge":"آية وتدبّر","text":"﴿لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ *إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا*﴾","sub":"مهما عظم ذنبك فباب التوبة مفتوح ورحمة الله أوسع.","src":"سورة الزمر • آية 53"},{"badge":"آية وتدبّر","text":"﴿وَقَالَ رَبُّكُمُ ادْعُونِي *أَسْتَجِبْ لَكُمْ*﴾","sub":"الدعاء عبادة مضمونة الثمرة؛ إما إجابة عاجلة أو دفع بلاء أو أجر مدّخر.","src":"سورة غافر • آية 60"}],"hadiths":[{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «كَلِمَتَانِ خَفِيفَتَانِ عَلَى اللِّسَانِ، ثَقِيلَتَانِ فِي المِيزَانِ: *سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ العَظِيمِ*».","sub":"","src":"متفق عليه (البخاري ومسلم)"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ *أَدْوَمُهَا وَإِنْ قَلَّ*».","sub":"قليلٌ مستمرٌ خيرٌ من كثيرٍ منقطع.","src":"متفق عليه (البخاري ومسلم)"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «عَجَباً لِأَمْرِ المُؤْمِنِ، إِنَّ أَمْرَهُ *كُلَّهُ خَيْرٌ*؛ إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ».","sub":"","src":"صحيح مسلم"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «مَنْ صَلَّى عَلَيَّ صَلَاةً *صَلَّى اللَّهُ عَلَيْهِ بِهَا عَشْراً*».","sub":"اللهم صلِّ وسلِّم وبارك على نبينا محمد.","src":"صحيح مسلم"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «خَيْرُكُمْ مَنْ *تَعَلَّمَ القُرْآنَ وَعَلَّمَهُ*».","sub":"","src":"صحيح البخاري"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «الدَّالُّ عَلَى الخَيْرِ *كَفَاعِلِهِ*».","sub":"شارك الخير ولو بآية؛ فربّ قارئ ينتفع بها وتُكتب لك.","src":"صحيح مسلم"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ *الحَسَنَةَ تَمْحُهَا*، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ».","sub":"","src":"سنن الترمذي (حسن صحيح)"},{"badge":"حديث شريف","text":"قال رسول الله ﷺ: «يَسِّرُوا وَلَا تُعَسِّرُوا، *وَبَشِّرُوا وَلَا تُنَفِّرُوا*».","sub":"","src":"متفق عليه"}],"friday":[{"badge":"جمعة مباركة","text":"﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِينَ آمَنُوا *صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا*﴾","sub":"أكثروا من الصلاة على النبي ﷺ يوم الجمعة ولا تنسوا سورة الكهف وساعة الإجابة.","src":"سورة الأحزاب • آية 56"},{"badge":"سنن يوم الجمعة","text":"اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى *نَبِيِّنَا مُحَمَّدٍ* عَدَدَ مَا ذَكَرَهُ الذَّاكِرُونَ وَغَفَلَ عَنْ ذِكْرِهِ الغَافِلُونَ.","sub":"لا تنسَ: سورة الكهف • الغسل والتطيب • التبكير للصلاة • الدعاء آخر ساعة قبل المغرب.","src":"طابت جمعتكم بذكر الله"},{"badge":"ساعة الإجابة","text":"في يوم الجمعة *ساعةٌ لا يُوافقها عبدٌ مسلمٌ* يسأل الله فيها شيئاً إلا أعطاه إياه — وهي أرجى ما تكون *آخر ساعة بعد العصر*.","sub":"ارفع يديك قبل الغروب وادعُ لنفسك ولأهلك ولمن تحب.","src":"متفق عليه"},{"badge":"نور سورة الكهف","text":"«مَنْ قَرَأَ *سُورَةَ الكَهْفِ* يَوْمَ الجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الجُمُعَتَيْنِ».","sub":"اجعل لها وقتاً ثابتاً كل جمعة.","src":"الحاكم والبيهقي (صحيح)"}],"duas":[{"badge":"دعاء مأثور","text":"اللَّهُمَّ إِنَّكَ *عَفُوٌّ تُحِبُّ الْعَفْوَ* فَاعْفُ عَنَّا، وَاغْفِرْ لَنَا وَارْحَمْنَا، وَارْزُقْنَا الرِّضَا وَالطُّمَأْنِينَةَ.","sub":"","src":"دعاء نبوي جامع"},{"badge":"دعاء الفرج","text":"﴿لَّا إِلَٰهَ إِلَّا أَنتَ *سُبْحَانَكَ* إِنِّي كُنتُ مِنَ الظَّالِمِينَ﴾","sub":"ما دعا بها مسلم في كربٍ قط إلا استجاب الله له وفرّج همّه.","src":"دعوة ذي النون • الأنبياء 87"},{"badge":"دعاء الثبات","text":"يَا مُقَلِّبَ الْقُلُوبِ *ثَبِّتْ قَلْبِي عَلَى دِينِكَ*، وَيَا مُصَرِّفَ الْقُلُوبِ صَرِّفْ قَلْبِي عَلَى طَاعَتِكَ.","sub":"","src":"أكثر دعاء النبي ﷺ"},{"badge":"دعاء التيسير","text":"﴿رَبِّ اشْرَحْ لِي صَدْرِي • *وَيَسِّرْ لِي أَمْرِي* • وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي﴾","sub":"","src":"سورة طه • آية 25–28"},{"badge":"دعاء الصباح والمساء","text":"اللَّهُمَّ إِنِّي أَسْأَلُكَ *العَفْوَ وَالعَافِيَةَ* فِي الدُّنْيَا وَالآخِرَةِ، فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي.","sub":"","src":"سنن أبي داود وابن ماجه (صحيح)"},{"badge":"دعاء للوالدين","text":"﴿رَّبِّ ارْحَمْهُمَا *كَمَا رَبَّيَانِي صَغِيرًا*﴾","sub":"اللهم أطل أعمارهم في طاعتك، واشفِ مريضهم، وارحم من توفّيت منهم يا أرحم الراحمين.","src":"سورة الإسراء • آية 24"}],"occasions":[{"badge":"رمضان كريم","text":"مباركٌ عليكم *شهر رمضان المبارك*، أعاده الله علينا وعليكم بالخير واليُمن والبركات، وأعاننا فيه على الصيام والقيام وتلاوة القرآن.","sub":"كل عام وأنتم إلى الله أقرب","src":"تهنئة من القلب"},{"badge":"عيد مبارك","text":"*تقبّل الله منا ومنكم* صالح الأعمال، وجعل عيدكم فرحةً لا تزول وطمأنينةً تملأ بيوتكم وقلوبكم.","sub":"عيد فطر / أضحى مبارك • عساكم من عواده","src":"كل عام وأنتم بخير"},{"badge":"تهنئة حج وعمرة","text":"*حجّاً مبروراً* وسعياً مشكوراً وذنباً مغفوراً وتجارةً لن تبور — تقبّل الله طاعتكم وردّكم سالمين غانمين.","sub":"نسأل الله أن يكتبها لكل مشتاق","src":"تهنئة بقبول النسك"},{"badge":"تهنئة زواج","text":"*بَارَكَ اللَّهُ لَكُمَا* وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ.","sub":"أسأل الله أن يجعل بيتكما عامراً بالمودة والرحمة والبركة.","src":"دعاء النبي ﷺ للمتزوجين"}],"memorial":[{"badge":"صدقة جارية عن متوفى","text":"اللَّهُمَّ اغْفِرْ لـ *[اكتب اسم الفقيد هنا]* وَارْحَمْهُ، وَاجْعَلْ قَبْرَهُ *رَوْضَةً مِنْ رِيَاضِ الجَنَّةِ*، وَأَسْكِنْهُ الفِرْدَوْسَ الأَعْلَى بِغَيْرِ حِسَابٍ.","sub":"اذكروه بدعوة صادقة واستغفار؛ فلعلّها تكون نوراً له في قبره.","src":"صدقة جارية • لا تنسوه من دعائكم"},{"badge":"دعاء لموتى المسلمين","text":"اللَّهُمَّ آنِسْ وَحْشَةَ *مَوْتَانَا وَمَوْتَى المُسْلِمِينَ*، وَنَوِّرْ قُبُورَهُمْ، وَاغْسِلْهُمْ بِالمَاءِ وَالثَّلْجِ وَالبَرَدِ، وَاجْمَعْنَا بِهِمْ فِي جَنَّاتِ النَّعِيمِ.","sub":"آمين يا رب العالمين","src":"ذكرى ودعاء"}],"wisdom":[{"badge":"رقائق وطمأنينة","text":"ما أُغلق بابٌ بصدقِ *اللجوء إلى الله* إلا فُتِح لك خيرٌ منه؛ فطِبْ نفساً بما يُدبّره الله لك.","sub":"الخيرة دائماً فيما يختاره الله لك لا فيما تختاره لنفسك.","src":"همسة إيمانية"},{"badge":"حكمة السلف","text":"أصلِح *ما بينك وبين الله* يُصلحِ اللهُ لك ما بينك وبين الناس، ويكفِك ما أهمّك من أمر الدنيا والآخرة.","sub":"","src":"من درر السلف الصالح"},{"badge":"همسة قرآنية","text":"القرآنُ إذا صاحبتَه في *رَخائِك*، أنارَ لكَ ظلماتِ شِدّتك؛ فلا تَمرّنّ عليك ليلةٌ بلا وردٍ ولو صفحةً.","sub":"اقرأ ولو عشر آيات قبل النوم.","src":"مع القرآن"},{"badge":"أثر باقٍ","text":"الاستغفارُ يُسقِطُ الهمومَ من القلبِ كما تُسقِطُ الريحُ ورقَ الشجر؛ *أستغفرُ اللهَ العظيمَ وأتوبُ إليه*.","sub":"","src":"أثر الذكر"}]},"palettes":[{"id":"ivory_emerald","name":"عاجي زمردي","bg1":"#fbf8f1","bg2":"#efe6d4","mesh1":"#d1fae5","mesh2":"#fef3c7","card":"#ffffff","accent":"#065f46","accent2":"#b47d23","text":"#17231d","muted":"#52635a","dark":false},{"id":"mushaf_gold","name":"مصحف مذهّب","bg1":"#faf2df","bg2":"#e8d5b0","mesh1":"#fde68a","mesh2":"#e7cfa0","card":"#fffbf0","accent":"#8a5a14","accent2":"#0e5e44","text":"#1f1509","muted":"#6b5437","dark":false},{"id":"sage_minimal","name":"أخضر هادئ","bg1":"#eef5f0","bg2":"#d7e8dc","mesh1":"#a7f3d0","mesh2":"#fef9c3","card":"#ffffff","accent":"#047857","accent2":"#b07d2b","text":"#0f241b","muted":"#4b6659","dark":false},{"id":"sky_fajr","name":"فجر سماوي","bg1":"#eef6fc","bg2":"#d6e8f7","mesh1":"#bae6fd","mesh2":"#fef3c7","card":"#ffffff","accent":"#0369a1","accent2":"#b47d23","text":"#0f1e2e","muted":"#476078","dark":false},{"id":"rose_pearl","name":"لؤلؤي وردي","bg1":"#fdf2f5","bg2":"#f3dce4","mesh1":"#fbcfe8","mesh2":"#fde68a","card":"#fffafc","accent":"#9d174d","accent2":"#b47d23","text":"#2a121d","muted":"#754c5e","dark":false},{"id":"haram_noir","name":"ليالي الحرم","bg1":"#081c15","bg2":"#020906","mesh1":"#10b981","mesh2":"#d4af64","card":"#0e2920","accent":"#eccb78","accent2":"#34d399","text":"#f8f4ea","muted":"#a7c4b8","dark":true},{"id":"royal_sapphire","name":"كحلي ملكي","bg1":"#0f1e3d","bg2":"#050b18","mesh1":"#38bdf8","mesh2":"#eab308","card":"#16284d","accent":"#f3d177","accent2":"#7dd3fc","text":"#f1f6fc","muted":"#9cb3cf","dark":true},{"id":"desert_amber","name":"عنبر وغروب","bg1":"#2e160d","bg2":"#100604","mesh1":"#f97316","mesh2":"#eab308","card":"#3b1d12","accent":"#fdba74","accent2":"#fde047","text":"#fff7ed","muted":"#d6b097","dark":true},{"id":"plum_velvet","name":"مخملي داكن","bg1":"#2a1026","bg2":"#0e050d","mesh1":"#ec4899","mesh2":"#f59e0b","card":"#391734","accent":"#f9a8d4","accent2":"#fde047","text":"#fdf2f8","muted":"#d4a6c2","dark":true},{"id":"slate_gold","name":"فحمي مذهب","bg1":"#17181c","bg2":"#070709","mesh1":"#d4af64","mesh2":"#10b981","card":"#202228","accent":"#e6c67c","accent2":"#6ee7b7","text":"#f4f4f6","muted":"#a1a5b0","dark":true}],"surahs":[[1,"الفاتحة",7],[2,"البقرة",286],[3,"آل عمران",200],[4,"النساء",176],[5,"المائدة",120],[6,"الأنعام",165],[7,"الأعراف",206],[8,"الأنفال",75],[9,"التوبة",129],[10,"يونس",109],[11,"هود",123],[12,"يوسف",111],[13,"الرعد",43],[14,"إبراهيم",52],[15,"الحجر",99],[16,"النحل",128],[17,"الإسراء",111],[18,"الكهف",110],[19,"مريم",98],[20,"طه",135],[21,"الأنبياء",112],[22,"الحج",78],[23,"المؤمنون",118],[24,"النور",64],[25,"الفرقان",77],[26,"الشعراء",227],[27,"النمل",93],[28,"القصص",88],[29,"العنكبوت",69],[30,"الروم",60],[31,"لقمان",34],[32,"السجدة",30],[33,"الأحزاب",73],[34,"سبأ",54],[35,"فاطر",45],[36,"يس",83],[37,"الصافات",182],[38,"ص",88],[39,"الزمر",75],[40,"غافر",85],[41,"فصلت",54],[42,"الشورى",53],[43,"الزخرف",89],[44,"الدخان",59],[45,"الجاثية",37],[46,"الأحقاف",35],[47,"محمد",38],[48,"الفتح",29],[49,"الحجرات",18],[50,"ق",45],[51,"الذاريات",60],[52,"الطور",49],[53,"النجم",62],[54,"القمر",55],[55,"الرحمن",78],[56,"الواقعة",96],[57,"الحديد",29],[58,"المجادلة",22],[59,"الحشر",24],[60,"الممتحنة",13],[61,"الصف",14],[62,"الجمعة",11],[63,"المنافقون",11],[64,"التغابن",18],[65,"الطلاق",12],[66,"التحريم",12],[67,"الملك",30],[68,"القلم",52],[69,"الحاقة",52],[70,"المعارج",44],[71,"نوح",28],[72,"الجن",28],[73,"المزمل",20],[74,"المدثر",56],[75,"القيامة",40],[76,"الإنسان",31],[77,"المرسلات",50],[78,"النبأ",40],[79,"النازعات",46],[80,"عبس",42],[81,"التكوير",29],[82,"الانفطار",19],[83,"المطففين",36],[84,"الانشقاق",25],[85,"البروج",22],[86,"الطارق",17],[87,"الأعلى",19],[88,"الغاشية",26],[89,"الفجر",30],[90,"البلد",20],[91,"الشمس",15],[92,"الليل",21],[93,"الضحى",11],[94,"الشرح",8],[95,"التين",8],[96,"العلق",19],[97,"القدر",5],[98,"البينة",8],[99,"الزلزلة",8],[100,"العاديات",11],[101,"القارعة",11],[102,"التكاثر",8],[103,"العصر",3],[104,"الهمزة",9],[105,"الفيل",5],[106,"قريش",4],[107,"الماعون",7],[108,"الكوثر",3],[109,"الكافرون",6],[110,"النصر",3],[111,"المسد",5],[112,"الإخلاص",4],[113,"الفلق",5],[114,"الناس",6]]};

  // تحميل 3 خطوط عربية فنية إضافية للتصاميم (خط الرقعة + الكوفي العصري + كايرو) مع بديل أوفلاين سلس
  function loadArtisticFonts() {
    if (document.getElementById("tilawatCardArtFonts")) return;
    const lk = document.createElement("link");
    lk.id = "tilawatCardArtFonts";
    lk.rel = "stylesheet";
    lk.href = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@600;700;800&family=Reem+Kufi:wght@600;700&display=swap";
    document.head.appendChild(lk);
  }

  const LAYOUTS = [
    { id: "editorial", name: "مجلة واقتباس عصري", icon: "📰" },
    { id: "mushaf", name: "صفحة مصحف مذهّبة", icon: "📜" },
    { id: "split_photo", name: "صورة علوية + نص", icon: "🌅" },
    { id: "post_card", name: "بطاقة منشور/تغريدة", icon: "📱" },
    { id: "occasion", name: "تهنئة ومناسبات وهلال", icon: "🌙" },
    { id: "mesh_glass", name: "تدرج مائي + زجاجي", icon: "💎" },
    { id: "memorial", name: "صدقة جارية ودعاء", icon: "🕊️" },
    { id: "poster_art", name: "بوستر خط وزخرفة", icon: "🏛️" }
  ];

  const FONTS = [
    { id: "amiri", label: "📜 أميري قرآني كلاسيكي", stack: "'Amiri', serif" },
    { id: "ruqaa", label: "✒️ رقعة فني (Aref Ruqaa)", stack: "'Aref Ruqaa', 'Amiri', serif" },
    { id: "kufi", label: "🕌 كوفي عصري (Reem Kufi)", stack: "'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif" },
    { id: "cairo", label: "📰 كايرو جرافيك (Cairo)", stack: "'Cairo', 'IBM Plex Sans Arabic', sans-serif" },
    { id: "plex", label: "✍️ حديث نظيف (IBM Plex)", stack: "'IBM Plex Sans Arabic', sans-serif" }
  ];

  const BADGE_CHIPS = [
    "آية وتدبّر", "حديث شريف", "جمعة مباركة", "دعاء اليوم",
    "أذكار الصباح", "أذكار المساء", "رمضان كريم", "عيد مبارك",
    "صدقة جارية", "رقائق وطمأنينة", ""
  ];

  // حالة التصميم
  let layoutId = "editorial";
  let paletteId = "ivory_emerald";
  let ratio = "portrait"; // portrait (1080x1350 إنستجرام) | story (1080x1920 واتساب) | square (1080x1080) | wide (1920x1080)
  let fontId = "amiri";
  let fontScale = 1.0;
  let lineSpacing = 1.72;
  let alignMode = "auto"; // auto | center | right
  let showGrain = true;
  let showPattern = true;
  let showHijri = true;
  let customAccent = "";
  let exportFormat = "png"; // png | jpg

  // محتوى البطاقة
  let activeCat = "ayahs";
  let badgeText = "آية وتدبّر";
  let mainText = B.presets.ayahs[0].text;
  let subText = B.presets.ayahs[0].sub;
  let sourceText = B.presets.ayahs[0].src;
  let brandText = "منصة تلاوات • صدقة جارية";
  let handleText = "@tilawat_app";

  // صور مرفوعة (خلفية + شعار/أفاتار)
  let customBgImg = null;
  let bgDimmer = 0.45;
  let customLogoImg = null;

  // حالة سحب آية من المصحف
  let pickerSurah = 13;
  let pickerAyah = 28;
  let includeTafsirFetch = true;
  let includeEnFetch = false;
  let isFetchingAyah = false;

  // ملمس ورقي خفيف يُنشأ مرة واحدة للأداء الفائق
  let grainCanvas = null;
  function getGrainPatternCanvas() {
    if (grainCanvas) return grainCanvas;
    const c = document.createElement("canvas");
    c.width = 160; c.height = 160;
    const g = c.getContext("2d");
    const imgData = g.createImageData(160, 160);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      d[i] = v; d[i + 1] = v; d[i + 2] = v;
      d[i + 3] = 11;
    }
    g.putImageData(imgData, 0, 0);
    grainCanvas = c;
    return c;
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }
  function getHijriToday() {
    try {
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch {
      return "";
    }
  }
  function getDims() {
    if (ratio === "story") return { W: 1080, H: 1920 };
    if (ratio === "square") return { W: 1080, H: 1080 };
    if (ratio === "wide") return { W: 1920, H: 1080 };
    return { W: 1080, H: 1350 }; // portrait 4:5 (الأجمل لإنستجرام وفيسبوك!)
  }

  // تحليل النص لدعم تلوين الكلمات بين *نجمتين* داخل أي سطر باللغة العربية (RTL)
  function tokenizeHighlighted(rawText) {
    const paragraphs = String(rawText || "").split(/\r?\n/);
    const out = [];
    for (let p = 0; p < paragraphs.length; p++) {
      const tokens = [];
      const parts = paragraphs[p].split(/(\*[^*]+\*)/g);
      for (let i = 0; i < parts.length; i++) {
        const seg = parts[i];
        if (!seg) continue;
        const isHl = seg.startsWith("*") && seg.endsWith("*") && seg.length > 2;
        const clean = isHl ? seg.slice(1, -1) : seg;
        const words = clean.split(/\s+/).filter(Boolean);
        for (let w = 0; w < words.length; w++) {
          tokens.push({ w: words[w], hl: isHl });
        }
      }
      out.push(tokens);
    }
    return out;
  }

  function wrapRichTokens(ctx, rawText, maxW) {
    const paras = tokenizeHighlighted(rawText);
    const lines = [];
    const spW = ctx.measureText(" ").width;
    for (let p = 0; p < paras.length; p++) {
      const toks = paras[p];
      if (!toks.length) { lines.push([]); continue; }
      let cur = [];
      let curW = 0;
      for (let i = 0; i < toks.length; i++) {
        const ww = ctx.measureText(toks[i].w).width;
        const nextW = cur.length ? (curW + spW + ww) : ww;
        if (nextW > maxW && cur.length) {
          lines.push(cur);
          cur = [toks[i]];
          curW = ww;
        } else {
          cur.push(toks[i]);
          curW = nextW;
        }
      }
      if (cur.length) lines.push(cur);
    }
    return lines;
  }

  function drawRichRtlLines(ctx, lines, anchorX, startY, lineH, align, normalColor, hlColor, hlBg) {
    const spW = ctx.measureText(" ").width;
    ctx.save();
    ctx.direction = "rtl";
    ctx.textBaseline = "middle";
    for (let li = 0; li < lines.length; li++) {
      const row = lines[li];
      if (!row.length) continue;
      const widths = row.map((t) => ctx.measureText(t.w).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + spW * Math.max(0, row.length - 1);
      let rightX = align === "right" ? anchorX : (anchorX + totalW / 2);
      const y = startY + li * lineH;

      for (let i = 0; i < row.length; i++) {
        const tok = row[i];
        const w = widths[i];
        const cx = rightX - w / 2;
        if (tok.hl && hlBg) {
          ctx.save();
          ctx.fillStyle = hlBg;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(rightX - w - 10, y - lineH * 0.36, w + 20, lineH * 0.72, 12);
          else ctx.rect(rightX - w - 10, y - lineH * 0.36, w + 20, lineH * 0.72);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = tok.hl ? hlColor : normalColor;
        ctx.textAlign = "center";
        ctx.fillText(tok.w, cx, y);
        rightX -= (w + spW);
      }
    }
    ctx.restore();
  }

  function wrapPlainLines(ctx, text, maxW) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const test = cur ? (cur + " " + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width || w;
    const ih = img.naturalHeight || img.height || h;
    const sc = Math.max(w / iw, h / ih);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(img, x + (w - iw * sc) / 2, y + (h - ih * sc) / 2, iw * sc, ih * sc);
    ctx.restore();
  }

  function drawCircularAvatar(ctx, img, cx, cy, r, borderCol, fallbackChar) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (img) {
      drawCoverImage(ctx, img, cx - r, cy - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = borderCol;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 " + Math.round(r * 0.95) + "px 'Amiri', serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(fallbackChar || "ت", cx, cy + 4);
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawIslamicStarGeo(ctx, cx, cy, r, color, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36);
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawCrescentArt(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.25 * Math.PI, 1.85 * Math.PI, false);
    ctx.arc(cx + r * 0.34, cy - r * 0.14, r * 0.82, 1.8 * Math.PI, 0.3 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    // نجمة صغيرة بجانب الهلال
    ctx.translate(cx + r * 0.72, cy - r * 0.28);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rr = i % 2 === 0 ? r * 0.22 : r * 0.09;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ================= محرك الرسم الجرافيكي للـ 8 قوالب المختلفة كلياً =================
  function drawCardToCanvas(canvas) {
    if (!canvas) return;
    const { W, H } = getDims();
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const pal = B.palettes.find((x) => x.id === paletteId) || B.palettes[0];
    const acc = customAccent || pal.accent;
    const acc2 = pal.accent2;
    const fontStack = (FONTS.find((f) => f.id === fontId) || FONTS[0]).stack;
    const isStory = ratio === "story";
    const isWide = ratio === "wide";
    const hijriStr = showHijri ? getHijriToday() : "";

    // ---- رسم الخلفية الأساسية ----
    const drawBaseBg = () => {
      if (customBgImg && layoutId !== "split_photo") {
        drawCoverImage(ctx, customBgImg, 0, 0, W, H);
        ctx.fillStyle = "rgba(4,12,9," + bgDimmer.toFixed(2) + ")";
        ctx.fillRect(0, 0, W, H);
        return true;
      }
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, pal.bg1);
      g.addColorStop(1, pal.bg2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (layoutId === "mesh_glass" || layoutId === "post_card") {
        const b1 = ctx.createRadialGradient(W * 0.18, H * 0.2, 20, W * 0.18, H * 0.2, W * 0.68);
        b1.addColorStop(0, pal.mesh1); b1.addColorStop(1, "transparent");
        ctx.save(); ctx.globalAlpha = pal.dark ? 0.34 : 0.72; ctx.fillStyle = b1; ctx.fillRect(0, 0, W, H); ctx.restore();

        const b2 = ctx.createRadialGradient(W * 0.85, H * 0.78, 20, W * 0.85, H * 0.78, W * 0.65);
        b2.addColorStop(0, pal.mesh2); b2.addColorStop(1, "transparent");
        ctx.save(); ctx.globalAlpha = pal.dark ? 0.3 : 0.68; ctx.fillStyle = b2; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
      if (showPattern) {
        drawIslamicStarGeo(ctx, W * 0.88, H * 0.14, Math.min(W, H) * 0.22, acc, pal.dark ? 0.09 : 0.08);
        drawIslamicStarGeo(ctx, W * 0.12, H * 0.86, Math.min(W, H) * 0.24, acc2, pal.dark ? 0.08 : 0.07);
      }
      return false;
    };

    const hasFullPhoto = drawBaseBg();
    const effText = hasFullPhoto ? "#ffffff" : pal.text;
    const effMuted = hasFullPhoto ? "rgba(255,255,255,0.8)" : pal.muted;
    const effAcc = hasFullPhoto ? "#f3d47d" : acc;

    // دالة مساعدة لقياس النص الرئيسي بدقة
    const fitMainText = (maxW, maxH, baseSz) => {
      let sz = Math.round(baseSz * fontScale);
      let lines = [];
      let lh = 0;
      while (sz >= 26) {
        ctx.font = "700 " + sz + "px " + fontStack;
        lines = wrapRichTokens(ctx, mainText || "اكتب نصك هنا...", maxW);
        lh = Math.round(sz * lineSpacing);
        if (lines.length * lh <= maxH) break;
        sz -= 3;
      }
      return { sz, lines, lh };
    };

    // ==================== القالب 1: مجلة واقتباس عصري (Editorial / Pinterest) ====================
    if (layoutId === "editorial") {
      const pad = Math.round(Math.min(W, H) * 0.085);
      // شريط جانبي أيمن أنيق
      ctx.fillStyle = effAcc;
      ctx.fillRect(W - pad, pad, 10, H - pad * 2);

      // علامة اقتباس ضخمة شفافة في الخلفية
      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.globalAlpha = 0.12;
      ctx.font = "700 " + (isStory ? 340 : 260) + "px 'Amiri', serif";
      ctx.textAlign = "left";
      ctx.fillText("“", pad, pad + (isStory ? 260 : 200));
      ctx.restore();

      // شارة علوية + التاريخ الهجري
      const rightEdge = W - pad - 44;
      if (badgeText) {
        ctx.save();
        ctx.font = "800 28px 'IBM Plex Sans Arabic', sans-serif";
        const bw = ctx.measureText(badgeText).width + 48;
        ctx.fillStyle = effAcc;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(rightEdge - bw, pad + 10, bw, 52, 999);
        else ctx.rect(rightEdge - bw, pad + 10, bw, 52);
        ctx.fill();
        ctx.fillStyle = pal.dark || hasFullPhoto ? "#061b14" : "#ffffff";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(badgeText, rightEdge - bw / 2, pad + 37);
        ctx.restore();
      }
      if (hijriStr) {
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "600 24px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText(hijriStr, pad, pad + 37);
        ctx.restore();
      }

      // النص الرئيسي بمحاذاة يمين (أو وسط حسب الاختيار)
      const useAlign = alignMode === "center" ? "center" : "right";
      const anchorX = useAlign === "center" ? (W / 2) : rightEdge;
      const maxTW = W - pad * 2 - 70;
      const fit = fitMainText(maxTW, H * 0.48, isStory ? 72 : (isWide ? 56 : 60));
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      const startY = H * 0.44 - (fit.lines.length * fit.lh) / 2;
      drawRichRtlLines(ctx, fit.lines, anchorX, startY, fit.lh, useAlign, effText, effAcc, "rgba(224,190,116,0.18)");

      // النص الفرعي (التفسير/التأمل)
      let curY = startY + fit.lines.length * fit.lh + 26;
      if (subText.trim()) {
        ctx.save();
        ctx.font = "500 " + (isStory ? 32 : 27) + "px 'IBM Plex Sans Arabic', sans-serif";
        ctx.fillStyle = effMuted;
        ctx.textAlign = useAlign; ctx.direction = "rtl";
        const sLines = wrapPlainLines(ctx, subText, maxTW).slice(0, 4);
        sLines.forEach((ln) => { ctx.fillText(ln, anchorX, curY); curY += (isStory ? 48 : 40); });
        ctx.restore();
      }

      // المصدر والخط الفاصل بالأسفل
      const footY = H - pad - 44;
      ctx.strokeStyle = effAcc; ctx.globalAlpha = 0.35; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pad, footY - 46); ctx.lineTo(rightEdge, footY - 46); ctx.stroke();
      ctx.globalAlpha = 1;

      if (sourceText.trim()) {
        ctx.save();
        ctx.fillStyle = effAcc;
        ctx.font = "800 30px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "right"; ctx.direction = "rtl";
        ctx.fillText(sourceText.trim(), rightEdge, footY);
        ctx.restore();
      }
      if (brandText.trim()) {
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "600 24px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "left"; ctx.direction = "rtl";
        ctx.fillText(brandText.trim(), pad + (customLogoImg ? 74 : 0), footY);
        ctx.restore();
      }
      if (customLogoImg) drawCircularAvatar(ctx, customLogoImg, pad + 30, footY - 6, 28, effAcc, "ت");

    // ==================== القالب 2: صفحة مصحف عثماني مذهّبة (Mushaf Folio) ====================
    } else if (layoutId === "mushaf") {
      const mPad = Math.round(Math.min(W, H) * 0.055);
      // إطار مصحفي مزدوج مزخرف
      ctx.save();
      ctx.strokeStyle = effAcc;
      ctx.lineWidth = 10;
      ctx.strokeRect(mPad, mPad, W - mPad * 2, H - mPad * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeRect(mPad + 18, mPad + 18, W - (mPad + 18) * 2, H - (mPad + 18) * 2);
      ctx.setLineDash([8, 8]);
      ctx.globalAlpha = 0.65;
      ctx.strokeRect(mPad + 30, mPad + 30, W - (mPad + 30) * 2, H - (mPad + 30) * 2);
      ctx.restore();

      // شريط عنوان السورة العلوي (خرطوشة مصحف)
      const headY = mPad + 86;
      const cartW = Math.min(W - mPad * 2 - 120, 620);
      ctx.save();
      ctx.fillStyle = pal.dark || hasFullPhoto ? "rgba(230,198,124,0.16)" : "rgba(138,90,20,0.12)";
      ctx.strokeStyle = effAcc;
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect((W - cartW) / 2, headY - 38, cartW, 76, 38);
      else ctx.rect((W - cartW) / 2, headY - 38, cartW, 76);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = effAcc;
      ctx.font = "700 36px 'Amiri', serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
      ctx.fillText("✦  " + (sourceText.trim() || badgeText || "القرآن الكريم") + "  ✦", W / 2, headY + 2);
      ctx.restore();

      // سطور مصحف خفيفة خلف النص
      const maxTW = W - mPad * 2 - 150;
      const fit = fitMainText(maxTW, H * 0.50, isStory ? 74 : 58);
      const startY = H * 0.47 - (fit.lines.length * fit.lh) / 2;

      ctx.save();
      ctx.strokeStyle = effAcc; ctx.globalAlpha = 0.12; ctx.lineWidth = 1.5;
      for (let i = 0; i < fit.lines.length; i++) {
        const ly = startY + i * fit.lh + fit.lh * 0.48;
        ctx.beginPath(); ctx.moveTo(mPad + 70, ly); ctx.lineTo(W - mPad - 70, ly); ctx.stroke();
      }
      ctx.restore();

      ctx.font = "700 " + fit.sz + "px " + fontStack;
      drawRichRtlLines(ctx, fit.lines, W / 2, startY, fit.lh, "center", effText, effAcc, "");

      if (subText.trim()) {
        let sy = startY + fit.lines.length * fit.lh + 46;
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "500 " + (isStory ? 30 : 25) + "px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => {
          ctx.fillText(ln, W / 2, sy); sy += (isStory ? 44 : 38);
        });
        ctx.restore();
      }

      // تذييل الصفحة (التاريخ الهجري + اسم المنصة)
      const fy = H - mPad - 64;
      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.font = "700 26px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText([brandText.trim(), hijriStr].filter(Boolean).join("  •  "), W / 2, fy);
      ctx.restore();

    // ==================== القالب 3: بطاقة صورة علوية مقسومة (Split Photo Magazine) ====================
    } else if (layoutId === "split_photo") {
      const splitH = Math.round(H * (isWide ? 0.42 : 0.40));
      if (customBgImg) {
        drawCoverImage(ctx, customBgImg, 0, 0, W, splitH + 40);
        ctx.fillStyle = "rgba(5,18,13,0.28)";
        ctx.fillRect(0, 0, W, splitH + 40);
      } else {
        // منظر غروب وقباب إسلامية مرسومة بالـ Canvas عند عدم رفع صورة
        const sky = ctx.createLinearGradient(0, 0, 0, splitH);
        sky.addColorStop(0, pal.dark ? "#0b2e22" : pal.accent);
        sky.addColorStop(1, pal.dark ? "#1b4332" : pal.accent2);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, splitH + 40);
        drawCrescentArt(ctx, W * 0.22, splitH * 0.36, 52, "rgba(255,244,210,0.88)");
        drawIslamicStarGeo(ctx, W * 0.82, splitH * 0.35, 130, "#ffffff", 0.14);
        // ظل قباب ومئذنة ناعم
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath();
        ctx.arc(W * 0.5, splitH + 10, 150, Math.PI, 0);
        ctx.arc(W * 0.72, splitH + 20, 95, Math.PI, 0);
        ctx.arc(W * 0.28, splitH + 20, 95, Math.PI, 0);
        ctx.fill();
      }

      // قوس علوي ناعم يفصل الصورة عن مساحة النص السفلية
      ctx.save();
      ctx.fillStyle = pal.card;
      ctx.beginPath();
      ctx.moveTo(0, splitH + 30);
      ctx.quadraticCurveTo(W / 2, splitH - 65, W, splitH + 30);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // شارة عائمة على نقطة الالتقاء
      if (badgeText) {
        ctx.save();
        ctx.font = "800 28px 'IBM Plex Sans Arabic', sans-serif";
        const bw = ctx.measureText(badgeText).width + 58;
        ctx.fillStyle = acc;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect((W - bw) / 2, splitH - 46, bw, 56, 999);
        else ctx.rect((W - bw) / 2, splitH - 46, bw, 56);
        ctx.fill();
        ctx.fillStyle = pal.dark ? "#061b14" : "#ffffff";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(badgeText, W / 2, splitH - 17);
        ctx.restore();
      }

      // مساحة النص السفلية النظيفة
      const bodyTop = splitH + 55;
      const bodyH = H - bodyTop - 135;
      const maxTW = W - 150;
      const fit = fitMainText(maxTW, bodyH * 0.68, isStory ? 66 : 52);
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      const startY = bodyTop + Math.max(40, (bodyH * 0.62 - fit.lines.length * fit.lh) / 2);
      drawRichRtlLines(ctx, fit.lines, W / 2, startY, fit.lh, "center", pal.text, acc, "");

      if (subText.trim()) {
        let sy = startY + fit.lines.length * fit.lh + 26;
        ctx.save();
        ctx.fillStyle = pal.muted;
        ctx.font = "500 " + (isStory ? 30 : 24) + "px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => {
          ctx.fillText(ln, W / 2, sy); sy += (isStory ? 42 : 34);
        });
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = acc;
      ctx.font = "800 28px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText([sourceText.trim(), brandText.trim()].filter(Boolean).join("  •  "), W / 2, H - 58);
      ctx.restore();

    // ==================== القالب 4: بطاقة منشور / تغريدة فاخرة (Social Post Card) ====================
    } else if (layoutId === "post_card") {
      const cw = Math.round(W * (isWide ? 0.72 : 0.86));
      const ch = Math.round(H * (isStory ? 0.56 : 0.74));
      const cx = (W - cw) / 2;
      const cy = (H - ch) / 2;

      // الكارت العائم مع ظل عميق
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.32)";
      ctx.shadowBlur = 55;
      ctx.shadowOffsetY = 24;
      ctx.fillStyle = pal.card;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(cx, cy, cw, ch, 42);
      else ctx.rect(cx, cy, cw, ch);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = acc; ctx.globalAlpha = 0.28; ctx.lineWidth = 3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(cx, cy, cw, ch, 42);
      else ctx.rect(cx, cy, cw, ch);
      ctx.stroke();
      ctx.restore();

      // رأس البطاقة (أفاتار + اسم الحساب + علامة توثيق + اسم المستخدم)
      const hPad = 56;
      const avR = 44;
      const avX = cx + cw - hPad - avR;
      const avY = cy + hPad + avR;
      drawCircularAvatar(ctx, customLogoImg, avX, avY, avR, acc, (brandText.trim()[0] || "ت"));

      ctx.save();
      ctx.direction = "rtl"; ctx.textAlign = "right";
      ctx.fillStyle = pal.text;
      ctx.font = "800 32px 'IBM Plex Sans Arabic', sans-serif";
      const dispBrand = brandText.trim() || "منصة تلاوات";
      ctx.fillText(dispBrand + " ✓", avX - avR - 22, avY - 8);
      ctx.fillStyle = pal.muted;
      ctx.font = "500 24px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText(handleText.trim() || "@tilawat_app", avX - avR - 22, avY + 28);
      ctx.restore();

      // النص الرئيسي بمحاذاة يمين مريحة كالتغريدة الاحترافية
      const textTop = avY + avR + 54;
      const maxTW = cw - hPad * 2;
      const fit = fitMainText(maxTW, ch - 290, isStory ? 56 : 48);
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      drawRichRtlLines(ctx, fit.lines, cx + cw - hPad, textTop, fit.lh, "right", pal.text, acc, "rgba(16,185,129,0.14)");

      if (subText.trim()) {
        let sy = textTop + fit.lines.length * fit.lh + 22;
        ctx.save();
        ctx.fillStyle = pal.muted;
        ctx.font = "500 26px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "right"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => {
          ctx.fillText(ln, cx + cw - hPad, sy); sy += 38;
        });
        ctx.restore();
      }

      // تذييل الكارت (المصدر + التاريخ الهجري)
      const fy = cy + ch - 46;
      ctx.strokeStyle = acc; ctx.globalAlpha = 0.2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + hPad, fy - 38); ctx.lineTo(cx + cw - hPad, fy - 38); ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.font = "700 24px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillStyle = acc; ctx.textAlign = "right"; ctx.direction = "rtl";
      ctx.fillText(sourceText.trim() || badgeText, cx + cw - hPad, fy);
      if (hijriStr) {
        ctx.fillStyle = pal.muted; ctx.textAlign = "left";
        ctx.fillText(hijriStr, cx + hPad, fy);
      }
      ctx.restore();

    // ==================== القالب 5: تهنئة ومناسبات إسلامية (هلال + قوس + نجوم) ====================
    } else if (layoutId === "occasion") {
      const pad = 62;
      // قوس محراب مذهب
      ctx.save();
      ctx.strokeStyle = effAcc; ctx.lineWidth = 5; ctx.globalAlpha = 0.78;
      const aw = W - pad * 2, ah = H - pad * 2;
      const rTop = Math.min(aw / 2, isWide ? 240 : 420);
      ctx.beginPath();
      ctx.moveTo(pad, pad + ah);
      ctx.lineTo(pad, pad + rTop);
      ctx.quadraticCurveTo(pad, pad, W / 2, pad);
      ctx.quadraticCurveTo(pad + aw, pad, pad + aw, pad + rTop);
      ctx.lineTo(pad + aw, pad + ah);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // هلال ونجوم فنية بالأعلى
      drawCrescentArt(ctx, W / 2, pad + (isStory ? 185 : 135), isStory ? 66 : 50, effAcc);

      // عنوان المناسبة البارز
      if (badgeText) {
        ctx.save();
        ctx.fillStyle = effAcc;
        ctx.font = "700 " + (isStory ? 62 : 48) + "px 'Aref Ruqaa', 'Amiri', serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        ctx.fillText(badgeText, W / 2, pad + (isStory ? 315 : 235));
        ctx.restore();
      }

      const maxTW = W - pad * 2 - 120;
      const fit = fitMainText(maxTW, H * 0.42, isStory ? 64 : 50);
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      const startY = H * 0.54 - (fit.lines.length * fit.lh) / 2;
      drawRichRtlLines(ctx, fit.lines, W / 2, startY, fit.lh, "center", effText, effAcc, "");

      if (subText.trim()) {
        let sy = startY + fit.lines.length * fit.lh + 30;
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "600 " + (isStory ? 32 : 25) + "px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => { ctx.fillText(ln, W / 2, sy); sy += 42; });
        ctx.restore();
      }

      // شريط توقيع المهدي بالأسفل
      const fy = H - pad - 58;
      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.font = "800 30px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText([sourceText.trim(), brandText.trim()].filter(Boolean).join("  ✦  "), W / 2, fy);
      ctx.restore();

    // ==================== القالب 6: تدرج مائي + بطاقة زجاجية عصرية (Mesh Glass) ====================
    } else if (layoutId === "mesh_glass") {
      const gw = Math.round(W * 0.86);
      const gh = Math.round(H * (isStory ? 0.68 : 0.78));
      const gx = (W - gw) / 2, gy = (H - gh) / 2;

      ctx.save();
      ctx.fillStyle = (pal.dark || hasFullPhoto) ? "rgba(10, 28, 22, 0.56)" : "rgba(255, 255, 255, 0.68)";
      ctx.strokeStyle = (pal.dark || hasFullPhoto) ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.88)";
      ctx.lineWidth = 4;
      ctx.shadowColor = "rgba(0,0,0,0.22)";
      ctx.shadowBlur = 45;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(gx, gy, gw, gh, 48);
      else ctx.rect(gx, gy, gw, gh);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      if (badgeText) {
        ctx.save();
        ctx.font = "800 28px 'IBM Plex Sans Arabic', sans-serif";
        const bw = ctx.measureText(badgeText).width + 52;
        ctx.fillStyle = effAcc;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect((W - bw) / 2, gy + 54, bw, 52, 999);
        else ctx.rect((W - bw) / 2, gy + 54, bw, 52);
        ctx.fill();
        ctx.fillStyle = pal.dark || hasFullPhoto ? "#061b14" : "#ffffff";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(badgeText, W / 2, gy + 81);
        ctx.restore();
      }

      const maxTW = gw - 120;
      const fit = fitMainText(maxTW, gh * 0.52, isStory ? 68 : 54);
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      const startY = H * 0.49 - (fit.lines.length * fit.lh) / 2;
      drawRichRtlLines(ctx, fit.lines, W / 2, startY, fit.lh, "center", effText, effAcc, "rgba(224,190,116,0.16)");

      if (subText.trim()) {
        let sy = startY + fit.lines.length * fit.lh + 26;
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "500 28px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => { ctx.fillText(ln, W / 2, sy); sy += 40; });
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.font = "800 28px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText(sourceText.trim(), W / 2, gy + gh - 96);
      ctx.fillStyle = effMuted;
      ctx.font = "600 23px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText([brandText.trim(), hijriStr].filter(Boolean).join("  •  "), W / 2, gy + gh - 46);
      ctx.restore();

    // ==================== القالب 7: صدقة جارية ودعاء لمتوفى (Memorial) ====================
    } else if (layoutId === "memorial") {
      const pad = 64;
      ctx.save();
      ctx.strokeStyle = effAcc; ctx.lineWidth = 4; ctx.globalAlpha = 0.65;
      ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
      ctx.lineWidth = 1.5; ctx.globalAlpha = 0.3;
      ctx.strokeRect(pad + 18, pad + 18, W - (pad + 18) * 2, H - (pad + 18) * 2);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.font = "700 " + (isStory ? 46 : 36) + "px 'Amiri', serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText("🕊️  " + (badgeText || "صدقة جارية عن روح") + "  🕊️", W / 2, pad + (isStory ? 135 : 95));
      ctx.restore();

      // خط مزخرف
      ctx.strokeStyle = effAcc; ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W * 0.28, pad + (isStory ? 185 : 135)); ctx.lineTo(W * 0.72, pad + (isStory ? 185 : 135)); ctx.stroke();
      ctx.globalAlpha = 1;

      const maxTW = W - pad * 2 - 120;
      const fit = fitMainText(maxTW, H * 0.48, isStory ? 64 : 52);
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      const startY = H * 0.49 - (fit.lines.length * fit.lh) / 2;
      drawRichRtlLines(ctx, fit.lines, W / 2, startY, fit.lh, "center", effText, effAcc, "");

      if (subText.trim()) {
        let sy = startY + fit.lines.length * fit.lh + 36;
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "600 28px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => { ctx.fillText(ln, W / 2, sy); sy += 42; });
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.font = "700 28px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText(sourceText.trim() || "لا تنسوه من صالح دعائكم", W / 2, H - pad - 96);
      ctx.fillStyle = effMuted;
      ctx.font = "600 23px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText([brandText.trim(), hijriStr].filter(Boolean).join("  •  "), W / 2, H - pad - 48);
      ctx.restore();

    // ==================== القالب 8: بوستر خط عربي وزخرفة هندسية (Calligraphy Poster) ====================
    } else {
      drawIslamicStarGeo(ctx, W / 2, H / 2, Math.min(W, H) * 0.44, effAcc, pal.dark || hasFullPhoto ? 0.14 : 0.12);
      const pad = 74;
      ctx.save();
      ctx.strokeStyle = effAcc; ctx.lineWidth = 3; ctx.globalAlpha = 0.65;
      // أربع زوايا هندسية حديثة (Corner Brackets)
      const cl = 78;
      [[pad, pad, 1, 1], [W - pad, pad, -1, 1], [pad, H - pad, 1, -1], [W - pad, H - pad, -1, -1]].forEach(([x, y, dx, dy]) => {
        ctx.beginPath(); ctx.moveTo(x + dx * cl, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * cl); ctx.stroke();
      });
      ctx.restore();

      if (badgeText) {
        ctx.save();
        ctx.fillStyle = effAcc;
        ctx.font = "700 32px 'Reem Kufi', 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        ctx.fillText("◈   " + badgeText + "   ◈", W / 2, pad + 62);
        ctx.restore();
      }

      const maxTW = W - pad * 2 - 90;
      const fit = fitMainText(maxTW, H * 0.52, isStory ? 76 : 60);
      ctx.font = "700 " + fit.sz + "px " + fontStack;
      const startY = H * 0.49 - (fit.lines.length * fit.lh) / 2;
      drawRichRtlLines(ctx, fit.lines, W / 2, startY, fit.lh, "center", effText, effAcc, "");

      if (subText.trim()) {
        let sy = startY + fit.lines.length * fit.lh + 30;
        ctx.save();
        ctx.fillStyle = effMuted;
        ctx.font = "500 28px 'IBM Plex Sans Arabic', sans-serif";
        ctx.textAlign = "center"; ctx.direction = "rtl";
        wrapPlainLines(ctx, subText, maxTW).slice(0, 3).forEach((ln) => { ctx.fillText(ln, W / 2, sy); sy += 42; });
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = effAcc;
      ctx.font = "800 30px 'IBM Plex Sans Arabic', sans-serif";
      ctx.textAlign = "center"; ctx.direction = "rtl";
      ctx.fillText(sourceText.trim(), W / 2, H - pad - 74);
      ctx.fillStyle = effMuted;
      ctx.font = "600 23px 'IBM Plex Sans Arabic', sans-serif";
      ctx.fillText([brandText.trim(), hijriStr].filter(Boolean).join("  •  "), W / 2, H - pad - 30);
      ctx.restore();
    }

    // ملمس ورقي/سينمائي ناعم فوق البطاقة (Grain Texture)
    if (showGrain) {
      ctx.save();
      const pat = ctx.createPattern(getGrainPatternCanvas(), "repeat");
      if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
      ctx.restore();
    }
  }

  // ================= جلب آية قرآنية بالتشكيل + التفسير الميسّر / الترجمة الإنجليزية =================
  async function fetchQuranAyahForCard() {
    if (isFetchingAyah) return;
    const sObj = B.surahs.find((x) => x[0] === pickerSurah) || B.surahs[0];
    const maxA = sObj[2] || 7;
    const aNum = Math.max(1, Math.min(maxA, Number(pickerAyah) || 1));
    pickerAyah = aNum;
    isFetchingAyah = true;
    const btn = document.getElementById("dcFetchAyahBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ جاري جلب الآية..."; }

    try {
      const editions = ["quran-uthmani"];
      if (includeTafsirFetch) editions.push("ar.muyassar");
      if (includeEnFetch) editions.push("en.sahih");
      const url = "https://api.alquran.cloud/v1/ayah/" + sObj[0] + ":" + aNum + "/editions/" + editions.join(",");
      const res = await fetch(url);
      if (!res.ok) throw new Error("network");
      const j = await res.json();
      const arr = Array.isArray(j?.data) ? j.data : [];
      const uth = arr.find((x) => x.edition?.identifier === "quran-uthmani");
      const taf = arr.find((x) => x.edition?.identifier === "ar.muyassar");
      const eng = arr.find((x) => x.edition?.identifier === "en.sahih");
      if (!uth?.text) throw new Error("empty");

      badgeText = "آية وتدبّر";
      mainText = "﴿" + String(uth.text).trim() + "﴾";
      const subs = [];
      if (taf?.text) subs.push(String(taf.text).trim());
      if (eng?.text) subs.push(String(eng.text).trim());
      subText = subs.join(" — ");
      sourceText = "سورة " + sObj[1] + " • آية " + aNum;
      toast("✅ تم جلب الآية " + aNum + " من سورة " + sObj[1] + " بنجاح ✓");
      render();
    } catch {
      toast("❌ تعذر جلب الآية — تأكد من الإنترنت أو اختر من النصوص الجاهزة أوفلاين.");
    } finally {
      isFetchingAyah = false;
      const b2 = document.getElementById("dcFetchAyahBtn");
      if (b2) { b2.disabled = false; b2.textContent = "📥 جلب الآية للبطاقة"; }
    }
  }

  // ================= قوالبي المحفوظة + تصدير PNG/JPG + نسخ الصورة للحافظة =================
  function loadSavedPresets() {
    try { return JSON.parse(localStorage.getItem(SAVED_PRESETS_KEY) || "[]"); } catch { return []; }
  }
  function saveCurrentAsPreset() {
    const nm = prompt("اكتب اسماً لحفظ هذا التصميم كقالب جاهز:");
    if (!nm || !nm.trim()) return;
    const arr = loadSavedPresets();
    arr.unshift({
      name: nm.trim().slice(0, 22),
      layoutId, paletteId, ratio, fontId, fontScale, lineSpacing, alignMode,
      showGrain, showPattern, showHijri, customAccent, brandText, handleText
    });
    try { localStorage.setItem(SAVED_PRESETS_KEY, JSON.stringify(arr.slice(0, 8))); } catch {}
    toast("💾 تم حفظ القالب «" + nm.trim() + "» ✓");
    render();
  }

  async function exportCard(mode) {
    const cv = document.getElementById("dcPreviewCanvas");
    if (!cv) return;
    drawCardToCanvas(cv);
    const mime = exportFormat === "jpg" ? "image/jpeg" : "image/png";
    const ext = exportFormat === "jpg" ? "jpg" : "png";
    const blob = await new Promise((res) => cv.toBlob(res, mime, 0.95));
    if (!blob) return toast("تعذر توليد الصورة — جرّب مرة أخرى.");
    const fname = "tilawat_card_" + layoutId + "_" + Date.now().toString(36).slice(-4) + "." + ext;

    if (mode === "copy") {
      try {
        const pngBlob = ext === "png" ? blob : await new Promise((res) => cv.toBlob(res, "image/png"));
        if (navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
          toast("📋 تم نسخ البطاقة كصورة — الصقها مباشرةً في واتساب أو تيليجرام ✓");
          return;
        }
      } catch {}
      toast("متصفحك لا يدعم نسخ الصور مباشرة — استخدم زر «حفظ البطاقة».");
      return;
    }

    if (mode === "share") {
      try {
        const f = new File([blob], fname, { type: mime });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: "بطاقة دعوية • منصة تلاوات" });
          return;
        }
      } catch {}
    }

    if (typeof window.tilawatSaveBlobNative === "function") {
      const r = await window.tilawatSaveBlobNative(blob, fname, mime);
      if (r && r.ok) {
        toast("✅ تم حفظ البطاقة فعلياً في المعرض (" + (r.folder || "Pictures/Tilawat") + ") ✓");
        return;
      }
    }

    const a = document.createElement("a");
    const u = URL.createObjectURL(blob);
    a.href = u;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(u); }, 4500);
    toast("✅ تم تحميل البطاقة بجودة عالية (" + ext.toUpperCase() + ") ✓");
  }

  function injectStyles() {
    const old = document.getElementById("tilawatDawahCardsCss");
    if (old) old.remove();
    const css = [
      ".dc-shell { display: flex; flex-direction: column; gap: 14px; direction: rtl; padding-bottom: 60px; max-width: 1080px; margin: 0 auto; }",
      ".dc-hero { padding: 18px; border-radius: 22px; background: radial-gradient(circle at top left, rgba(224,190,116,0.24), transparent 56%), linear-gradient(155deg, color-mix(in srgb, var(--surface) 88%, #072017), var(--surface)); border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border)); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }",
      ".dc-hero h2 { margin: 0; font-family: 'Amiri', serif; font-size: clamp(1.5rem, 3.8vw, 2.02rem); color: var(--gold, #e0be74); }",
      ".dc-hero p { margin: 2px 0 0; font-size: 0.81rem; color: var(--muted); line-height: 1.6; }",
      ".dc-layout { display: grid; grid-template-columns: minmax(290px, 380px) 1fr; gap: 14px; align-items: start; }",
      "@media (max-width: 860px) { .dc-layout { grid-template-columns: 1fr; } .dc-preview-box { position: static !important; } }",
      ".dc-card { padding: 15px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 11px; }",
      ".dc-preview-box { display: flex; flex-direction: column; align-items: center; gap: 10px; position: sticky; top: 14px; }",
      ".dc-canvas-stage { width: 100%; border-radius: 18px; overflow: hidden; background: repeating-conic-gradient(rgba(128,128,128,0.08) 0% 25%, transparent 0% 50%) 50% / 18px 18px; border: 1.5px solid color-mix(in srgb, var(--gold, #d4af64) 48%, var(--border)); display: flex; align-items: center; justify-content: center; padding: 10px; }",
      "#dcPreviewCanvas { max-width: 100%; max-height: 490px; width: auto; height: auto; border-radius: 12px; display: block; box-shadow: 0 16px 40px rgba(0,0,0,0.42); }",
      ".dc-btn { padding: 8px 12px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 5px; transition: transform 0.12s ease, border-color 0.14s ease; white-space: nowrap; }",
      ".dc-btn:active { transform: scale(0.96); }",
      ".dc-btn.gold { background: linear-gradient(135deg, #eccd82, #b88b3a); color: #061b14; border-color: transparent; }",
      ".dc-btn.emerald { background: linear-gradient(135deg, #10b981, #047857); color: #fff; border-color: transparent; }",
      ".dc-btn.danger { background: rgba(239,68,68,0.14); border-color: rgba(239,68,68,0.42); color: #fca5a5; }",
      ".dc-btn.active { border-color: #10b981; background: rgba(16,185,129,0.18); color: #6ee7b7; }",
      ".dc-layouts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(126px, 1fr)); gap: 7px; }",
      ".dc-layout-tile { padding: 10px 8px; border-radius: 13px; border: 1.5px solid var(--border); background: color-mix(in srgb, var(--bg) 56%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.75rem; font-weight: 800; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }",
      ".dc-layout-tile.active { border-color: var(--gold, #e0be74); background: rgba(224,190,116,0.18); color: var(--gold, #e0be74); }",
      ".dc-themes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 7px; }",
      ".dc-theme-chip { padding: 9px 7px; border-radius: 12px; cursor: pointer; font-family: inherit; font-size: 0.72rem; font-weight: 800; text-align: center; border: 2px solid transparent; transition: transform 0.14s ease; }",
      ".dc-theme-chip.active { border-color: #10b981; transform: scale(1.03); box-shadow: 0 0 0 2px rgba(16,185,129,0.3); }",
      ".dc-inp, .dc-textarea, .dc-sel { width: 100%; padding: 9px 11px; border-radius: 11px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 62%, var(--surface)); color: var(--text); font-family: inherit; font-size: 0.84rem; outline: none; }",
      ".dc-presets-list { display: flex; flex-direction: column; gap: 6px; max-height: 185px; overflow-y: auto; }",
      ".dc-preset-item { padding: 9px 11px; border-radius: 12px; border: 1px solid var(--border); background: color-mix(in srgb, var(--bg) 52%, var(--surface)); color: var(--text); text-align: right; font-family: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 2px; }",
      ".dc-preset-item:hover { border-color: var(--gold, #e0be74); }",
      ".dc-preset-item strong { font-family: 'Amiri', serif; font-size: 0.96rem; line-height: 1.5; }",
      ".dc-preset-item small { font-size: 0.7rem; color: var(--muted); }",
      ".dc-sec-hd { font-size: 0.9rem; font-weight: 900; color: var(--gold, #e0be74); display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }",
      ".dc-chips-scroll { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }",
      ".dc-chips-scroll::-webkit-scrollbar { display: none; }",
      ".dc-toggle { display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; color: var(--text); cursor: pointer; font-weight: 700; }"
    ].join("\n");
    const st = document.createElement("style");
    st.id = "tilawatDawahCardsCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function render() {
    const root = document.getElementById("dawahCardsRoot");
    if (!root) return;

    const presets = B.presets[activeCat] || B.presets.ayahs;
    const savedPresets = loadSavedPresets();
    const curSurahObj = B.surahs.find((x) => x[0] === pickerSurah) || B.surahs[0];

    root.innerHTML = [
      '<div class="dc-hero">',
      '  <div>',
      '    <h2>استوديو البطاقات الدعوية والتهاني 🎨</h2>',
      '    <p><strong>8 قوالب تصميم جرافيكي عصرية مختلفة كلياً عن استوديو الريلز</strong> (مجلة واقتباس • مصحف مذهب • صورة مقسومة • تغريدة • تهاني ومناسبات • زجاجي مائي • صدقة جارية • بوستر خط) + سحب أي آية بالتفسير من الـ 114 سورة.</p>',
      '  </div>',
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;">',
      '    <button type="button" class="dc-btn gold" id="dcRandomDesignBtn">🎲 تصميم عشوائي</button>',
      '    <button type="button" class="dc-btn" id="dcSavePresetBtn">💾 احفظ قالبي</button>',
      '  </div>',
      '</div>',

      '<div class="dc-layout">',
      '  <!-- عمود المعاينة الثابت + أزرار التصدير -->',
      '  <div class="dc-card dc-preview-box">',
      '    <div class="dc-canvas-stage"><canvas id="dcPreviewCanvas"></canvas></div>',
      '    <div style="display:flex;gap:6px;width:100%;">',
      '      <button type="button" class="dc-btn emerald" id="dcDownloadBtn" style="flex:1;padding:11px;font-size:0.88rem;">⬇️ حفظ البطاقة (' + exportFormat.toUpperCase() + ')</button>',
      '      <button type="button" class="dc-btn gold" id="dcCopyImgBtn" style="padding:11px 12px;" title="نسخ الصورة مباشرة للصقها في واتساب">📋 نسخ</button>',
      '      <button type="button" class="dc-btn" id="dcShareBtn" style="padding:11px 12px;">📤</button>',
      '    </div>',
      (savedPresets.length
        ? '<div style="width:100%;display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
            '<span style="font-size:0.72rem;color:var(--muted);">قوالبي:</span>' +
            savedPresets.map((sp, i) =>
              '<span style="display:inline-flex;align-items:center;gap:2px;">' +
                '<button type="button" class="dc-btn" data-dc-apply-sp="' + i + '" style="padding:4px 8px;font-size:0.71rem;color:var(--gold);">⭐ ' + esc(sp.name) + '</button>' +
                '<button type="button" data-dc-del-sp="' + i + '" style="background:none;border:none;color:#fca5a5;cursor:pointer;font-size:13px;">×</button>' +
              '</span>'
            ).join("") +
          '</div>'
        : ''),
      '  </div>',

      '  <!-- عمود التصميم والمحتوى -->',
      '  <div style="display:flex;flex-direction:column;gap:12px;">',

      '    <!-- 1) اختيار قالب التصميم الجرافيكي (8 قوالب) -->',
      '    <div class="dc-card">',
      '      <div class="dc-sec-hd"><span>📐 1. اختر قالب التصميم الجرافيكي (8 قوالب حقيقية):</span></div>',
      '      <div class="dc-layouts-grid">' +
              LAYOUTS.map((l) =>
                '<button type="button" class="dc-layout-tile ' + (l.id === layoutId ? "active" : "") + '" data-dc-layout="' + l.id + '">' +
                  '<span style="font-size:20px;">' + l.icon + '</span>' +
                  '<span>' + l.name + '</span>' +
                '</button>'
              ).join("") +
      '      </div>',
      '    </div>',

      '    <!-- 2) سحب أي آية من المصحف مباشرةً (114 سورة) + التفسير الميسّر -->',
      '    <div class="dc-card">',
      '      <div class="dc-sec-hd"><span>📖 2. اسحب أي آية من المصحف مباشرةً (بالتشكيل والتفسير):</span></div>',
      '      <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">',
      '        <select id="dcSurahSel" class="dc-sel" style="flex:1;min-width:150px;">' +
                B.surahs.map((s) => '<option value="' + s[0] + '"' + (s[0] === pickerSurah ? " selected" : "") + '>' + s[0] + '. سورة ' + esc(s[1]) + ' (' + s[2] + ')</option>').join("") +
      '        </select>',
      '        <input type="number" id="dcAyahNumInp" class="dc-inp" min="1" max="' + curSurahObj[2] + '" value="' + pickerAyah + '" style="width:92px;" title="رقم الآية" />',
      '        <button type="button" class="dc-btn gold" id="dcFetchAyahBtn">📥 جلب الآية للبطاقة</button>',
      '      </div>',
      '      <div style="display:flex;gap:14px;flex-wrap:wrap;">',
      '        <label class="dc-toggle"><input type="checkbox" id="dcChkTafsir"' + (includeTafsirFetch ? " checked" : "") + ' style="accent-color:#10b981;" /><span>مع التفسير الميسّر</span></label>',
      '        <label class="dc-toggle"><input type="checkbox" id="dcChkEn"' + (includeEnFetch ? " checked" : "") + ' style="accent-color:#10b981;" /><span>مع الترجمة الإنجليزية</span></label>',
      '      </div>',
      '    </div>',

      '    <!-- 3) مكتبة النصوص والتهاني الجاهزة أوفلاين (7 أقسام) -->',
      '    <div class="dc-card">',
      '      <div class="dc-sec-hd"><span>✨ 3. أو اختر من مكتبة البطاقات والتهاني الجاهزة (أوفلاين):</span></div>',
      '      <div class="dc-chips-scroll">' +
              [
                ["ayahs", "📖 آيات"], ["hadiths", "📚 أحاديث"], ["friday", "🕌 جمعة مباركة"],
                ["duas", "🤲 أدعية"], ["occasions", "🌙 تهاني ومناسبات"], ["memorial", "🕊️ صدقة جارية"], ["wisdom", "💎 رقائق"]
              ].map(([cid, clbl]) =>
                '<button type="button" class="dc-btn ' + (activeCat === cid ? "active" : "") + '" data-dc-pcat="' + cid + '">' + clbl + '</button>'
              ).join("") +
      '      </div>',
      '      <div class="dc-presets-list">' +
              presets.map((p, idx) =>
                '<button type="button" class="dc-preset-item" data-dc-pick="' + idx + '">' +
                  '<strong>' + esc(p.text.replace(/\*/g, "").slice(0, 96)) + (p.text.length > 96 ? "..." : "") + '</strong>' +
                  '<small>' + esc(p.src) + '</small>' +
                '</button>'
              ).join("") +
      '      </div>',
      '    </div>',

      '    <!-- 4) تحرير النصوص + ميزة التلوين بـ *نجمتين* -->',
      '    <div class="dc-card">',
      '      <div class="dc-sec-hd"><span>✍️ 4. تحرير النص والشارة والتوقيع:</span><small style="font-size:0.71rem;color:#6ee7b7;">💡 ضع *نجمتين* حول أي كلمة لتلوينها تلقائياً!</small></div>',
      '      <div class="dc-chips-scroll">' +
              BADGE_CHIPS.map((b) =>
                '<button type="button" class="dc-btn ' + (badgeText === b ? "active" : "") + '" data-dc-badge="' + esc(b) + '" style="padding:5px 10px;font-size:0.72rem;">' + (b ? esc(b) : "بدون شارة") + '</button>'
              ).join("") +
      '      </div>',
      '      <textarea id="dcTextInp" class="dc-textarea" rows="3" placeholder="اكتب النص وضع *كلمة* بين نجمتين لإبرازها بلون مختلف...">' + esc(mainText) + '</textarea>',
      '      <input type="text" id="dcSubInp" class="dc-inp" value="' + esc(subText) + '" placeholder="سطر فرعي (تفسير مختصر / تأمل / تهنئة إضافية — اختياري)" />',
      '      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:7px;">',
      '        <input type="text" id="dcSrcInp" class="dc-inp" value="' + esc(sourceText) + '" placeholder="المصدر أو اسم المهدي" />',
      '        <input type="text" id="dcBrandInp" class="dc-inp" value="' + esc(brandText) + '" placeholder="التوقيع / اسم الصفحة" />',
      (layoutId === "post_card" ? '<input type="text" id="dcHandleInp" class="dc-inp" dir="ltr" value="' + esc(handleText) + '" placeholder="@username" />' : ''),
      '      </div>',
      '    </div>',

      '    <!-- 5) لوحة الألوان (فاتحة + داكنة) + الخطوط الفنية + المقاس والزخارف -->',
      '    <div class="dc-card">',
      '      <div class="dc-sec-hd"><span>🎨 5. الألوان والخطوط والصور والزخارف:</span></div>',
      '      <div class="dc-themes-grid">' +
              B.palettes.map((p) =>
                '<button type="button" class="dc-theme-chip ' + (p.id === paletteId ? "active" : "") + '" data-dc-pal="' + p.id + '" style="background:linear-gradient(135deg,' + p.bg1 + ',' + p.bg2 + ');color:' + p.accent + ';border-color:' + (p.id === paletteId ? "#10b981" : "rgba(128,128,128,0.22)") + ';">' + esc(p.name) + '</button>'
              ).join("") +
      '      </div>',
      '      <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">',
      '        <input type="file" id="dcBgFileInp" accept="image/*" class="hidden" />',
      '        <button type="button" class="dc-btn" id="dcPickBgBtn" style="flex:1;">🖼️ رفع صورة خلفية</button>',
      (customBgImg ? '<button type="button" class="dc-btn danger" id="dcClearBgBtn">✕</button>' : ''),
      '        <input type="file" id="dcLogoFileInp" accept="image/*" class="hidden" />',
      '        <button type="button" class="dc-btn" id="dcPickLogoBtn" style="flex:1;">🏷️ رفع شعار / صورتك</button>',
      (customLogoImg ? '<button type="button" class="dc-btn danger" id="dcClearLogoBtn">✕</button>' : ''),
      '      </div>',
      (customBgImg && layoutId !== "split_photo"
        ? '<label style="display:flex;align-items:center;gap:8px;font-size:0.77rem;color:var(--muted);"><span>تغميق الخلفية:</span><input type="range" id="dcDimSlider" min="0.1" max="0.82" step="0.05" value="' + bgDimmer + '" style="flex:1;accent-color:var(--gold);" /></label>'
        : ''),
      '      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:7px;">',
      '        <select id="dcRatioSel" class="dc-sel">',
      '          <option value="portrait"' + (ratio === "portrait" ? " selected" : "") + '>📸 إنستجرام وفيسبوك (4:5)</option>',
      '          <option value="story"' + (ratio === "story" ? " selected" : "") + '>📱 ستوري واتساب (9:16)</option>',
      '          <option value="square"' + (ratio === "square" ? " selected" : "") + '>🟦 مربع (1:1)</option>',
      '          <option value="wide"' + (ratio === "wide" ? " selected" : "") + '>🖥️ غلاف عريض (16:9)</option>',
      '        </select>',
      '        <select id="dcFontSel" class="dc-sel">' +
                FONTS.map((f) => '<option value="' + f.id + '"' + (f.id === fontId ? " selected" : "") + '>' + f.label + '</option>').join("") +
      '        </select>',
      '        <select id="dcFmtSel" class="dc-sel">',
      '          <option value="png"' + (exportFormat === "png" ? " selected" : "") + '>🖼️ صيغة PNG (أنقى جودة)</option>',
      '          <option value="jpg"' + (exportFormat === "jpg" ? " selected" : "") + '>⚡ صيغة JPG (أخف حجماً)</option>',
      '        </select>',
      '      </div>',
      '      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
      '        <label style="display:flex;align-items:center;gap:6px;font-size:0.76rem;color:var(--muted);"><span>حجم الخط:</span><input type="range" id="dcFontScaleSlider" min="0.7" max="1.35" step="0.05" value="' + fontScale + '" style="flex:1;accent-color:var(--gold);" /></label>',
      '        <label style="display:flex;align-items:center;gap:6px;font-size:0.76rem;color:var(--muted);"><span>تباعد السطور:</span><input type="range" id="dcLineSpSlider" min="1.35" max="2.2" step="0.05" value="' + lineSpacing + '" style="flex:1;accent-color:var(--gold);" /></label>',
      '      </div>',
      '      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">',
      '        <label class="dc-toggle"><input type="checkbox" id="dcChkGrain"' + (showGrain ? " checked" : "") + ' style="accent-color:#10b981;" /><span>ملمس ورقي فخم</span></label>',
      '        <label class="dc-toggle"><input type="checkbox" id="dcChkPattern"' + (showPattern ? " checked" : "") + ' style="accent-color:#10b981;" /><span>زخرفة إسلامية</span></label>',
      '        <label class="dc-toggle"><input type="checkbox" id="dcChkHijri"' + (showHijri ? " checked" : "") + ' style="accent-color:#10b981;" /><span>التاريخ الهجري</span></label>',
      '        <label class="dc-toggle"><span>لون التمييز:</span><input type="color" id="dcAccentPicker" value="' + esc(customAccent || (B.palettes.find((x) => x.id === paletteId)?.accent || "#065f46")) + '" style="width:28px;height:24px;border:none;background:none;cursor:pointer;" />' + (customAccent ? '<button type="button" id="dcRstAccentBtn" style="background:none;border:none;color:#fca5a5;cursor:pointer;font-size:12px;">↺</button>' : '') + '</label>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");

    const cv = document.getElementById("dcPreviewCanvas");
    drawCardToCanvas(cv);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => drawCardToCanvas(document.getElementById("dcPreviewCanvas"))).catch(() => {});
    }

    // ربط الأحداث
    root.querySelectorAll("[data-dc-layout]").forEach((b) => {
      b.onclick = () => { layoutId = b.dataset.dcLayout; render(); };
    });
    root.querySelectorAll("[data-dc-pal]").forEach((b) => {
      b.onclick = () => { paletteId = b.dataset.dcPal; customAccent = ""; render(); };
    });
    root.querySelectorAll("[data-dc-pcat]").forEach((b) => {
      b.onclick = () => { activeCat = b.dataset.dcPcat; render(); };
    });
    root.querySelectorAll("[data-dc-pick]").forEach((b) => {
      b.onclick = () => {
        const p = presets[Number(b.dataset.dcPick)];
        if (!p) return;
        badgeText = p.badge || "";
        mainText = p.text;
        subText = p.sub || "";
        sourceText = p.src || "";
        if (activeCat === "occasions" || activeCat === "friday") layoutId = "occasion";
        else if (activeCat === "memorial") layoutId = "memorial";
        render();
      };
    });
    root.querySelectorAll("[data-dc-badge]").forEach((b) => {
      b.onclick = () => { badgeText = b.dataset.dcBadge; render(); };
    });

    document.getElementById("dcSurahSel")?.addEventListener("change", (e) => {
      pickerSurah = Number(e.target.value) || 1;
      pickerAyah = 1;
      render();
    });
    document.getElementById("dcAyahNumInp")?.addEventListener("input", (e) => { pickerAyah = Number(e.target.value) || 1; });
    document.getElementById("dcChkTafsir")?.addEventListener("change", (e) => { includeTafsirFetch = e.target.checked; });
    document.getElementById("dcChkEn")?.addEventListener("change", (e) => { includeEnFetch = e.target.checked; });
    document.getElementById("dcFetchAyahBtn")?.addEventListener("click", fetchQuranAyahForCard);

    document.getElementById("dcTextInp")?.addEventListener("input", (e) => { mainText = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcSubInp")?.addEventListener("input", (e) => { subText = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcSrcInp")?.addEventListener("input", (e) => { sourceText = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcBrandInp")?.addEventListener("input", (e) => { brandText = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcHandleInp")?.addEventListener("input", (e) => { handleText = e.target.value; drawCardToCanvas(cv); });

    document.getElementById("dcPickBgBtn")?.addEventListener("click", () => document.getElementById("dcBgFileInp")?.click());
    document.getElementById("dcBgFileInp")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { const im = new Image(); im.onload = () => { customBgImg = im; render(); toast("🖼️ تم تطبيق صورة الخلفية ✓"); }; im.src = rd.result; };
      rd.readAsDataURL(f);
    });
    document.getElementById("dcClearBgBtn")?.addEventListener("click", () => { customBgImg = null; render(); });
    document.getElementById("dcDimSlider")?.addEventListener("input", (e) => { bgDimmer = Number(e.target.value); drawCardToCanvas(cv); });

    document.getElementById("dcPickLogoBtn")?.addEventListener("click", () => document.getElementById("dcLogoFileInp")?.click());
    document.getElementById("dcLogoFileInp")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => { const im = new Image(); im.onload = () => { customLogoImg = im; render(); toast("🏷️ تم إضافة الشعار / الصورة الشخصية ✓"); }; im.src = rd.result; };
      rd.readAsDataURL(f);
    });
    document.getElementById("dcClearLogoBtn")?.addEventListener("click", () => { customLogoImg = null; render(); });

    document.getElementById("dcRatioSel")?.addEventListener("change", (e) => { ratio = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcFontSel")?.addEventListener("change", (e) => { fontId = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcFmtSel")?.addEventListener("change", (e) => { exportFormat = e.target.value; render(); });
    document.getElementById("dcFontScaleSlider")?.addEventListener("input", (e) => { fontScale = Number(e.target.value); drawCardToCanvas(cv); });
    document.getElementById("dcLineSpSlider")?.addEventListener("input", (e) => { lineSpacing = Number(e.target.value); drawCardToCanvas(cv); });
    document.getElementById("dcChkGrain")?.addEventListener("change", (e) => { showGrain = e.target.checked; drawCardToCanvas(cv); });
    document.getElementById("dcChkPattern")?.addEventListener("change", (e) => { showPattern = e.target.checked; drawCardToCanvas(cv); });
    document.getElementById("dcChkHijri")?.addEventListener("change", (e) => { showHijri = e.target.checked; drawCardToCanvas(cv); });
    document.getElementById("dcAccentPicker")?.addEventListener("input", (e) => { customAccent = e.target.value; drawCardToCanvas(cv); });
    document.getElementById("dcRstAccentBtn")?.addEventListener("click", () => { customAccent = ""; render(); });

    document.getElementById("dcRandomDesignBtn")?.addEventListener("click", () => {
      const pick = (a) => a[Math.floor(Math.random() * a.length)];
      layoutId = pick(LAYOUTS).id;
      paletteId = pick(B.palettes).id;
      fontId = pick(FONTS).id;
      customAccent = "";
      render();
    });
    document.getElementById("dcSavePresetBtn")?.addEventListener("click", saveCurrentAsPreset);
    root.querySelectorAll("[data-dc-apply-sp]").forEach((b) => {
      b.onclick = () => {
        const sp = loadSavedPresets()[Number(b.dataset.dcApplySp)];
        if (!sp) return;
        layoutId = sp.layoutId || layoutId; paletteId = sp.paletteId || paletteId;
        ratio = sp.ratio || ratio; fontId = sp.fontId || fontId;
        fontScale = sp.fontScale || 1; lineSpacing = sp.lineSpacing || 1.72;
        showGrain = Boolean(sp.showGrain); showPattern = Boolean(sp.showPattern); showHijri = Boolean(sp.showHijri);
        customAccent = sp.customAccent || ""; brandText = sp.brandText || brandText; handleText = sp.handleText || handleText;
        render(); toast("⭐ تم تطبيق قالب «" + sp.name + "» ✓");
      };
    });
    root.querySelectorAll("[data-dc-del-sp]").forEach((b) => {
      b.onclick = () => {
        const arr = loadSavedPresets();
        arr.splice(Number(b.dataset.dcDelSp), 1);
        try { localStorage.setItem(SAVED_PRESETS_KEY, JSON.stringify(arr)); } catch {}
        render();
      };
    });

    document.getElementById("dcDownloadBtn")?.addEventListener("click", () => exportCard("download"));
    document.getElementById("dcCopyImgBtn")?.addEventListener("click", () => exportCard("copy"));
    document.getElementById("dcShareBtn")?.addEventListener("click", () => exportCard("share"));
  }

  function mount() {
    loadArtisticFonts();
    injectStyles();
    const hub = document.getElementById("homeQuickHub");
    if (hub && !hub.querySelector('[data-qh-cards="1"]')) {
      hub.insertAdjacentHTML("beforeend",
        '<button type="button" class="qh-tile" data-qh-cards="1">' +
          '<span class="qh-ico">🎨</span>' +
          '<strong>بطاقات دعوية</strong><small>8 قوالب جرافيك + سحب آيات</small>' +
        '</button>'
      );
      hub.querySelector('[data-qh-cards="1"]').onclick = () => {
        document.querySelector('.nav-btn[data-tab="cards"]')?.click();
      };
    } else if (hub) {
      const sub = hub.querySelector('[data-qh-cards="1"] small');
      if (sub) sub.textContent = "8 قوالب جرافيك + سحب آيات";
    }
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(mount, 170));
  } else {
    setTimeout(mount, 170);
  }
})();
