/* YDS Defteri — konu anlatımları, taktikler ve örnek sorular
   Not: Soru havuzu bilinçli olarak boş bırakıldı; her konuya kendi sorularını ekleyeceksin.
   Aşağıdaki tek sorular, mekanizmayı görmen için konmuş "ÖRNEK"lerdir. */
window.YDS_TOPICS = [
  {
    id: 'kelime', group: 'main', no: '1–6', name: 'Kelime Bilgisi', tag: '6 soru · boşluk doldurma',
    lead: 'Tek cümle içinde boşluğa en uygun kelimeyi seçersin. Burada ölçülen şey çeviri bilgisi değil, kelimenin cümledeki komşularıyla (collocation) ve tonuyla uyumu.',
    body: [
      'YDS kelime sorularında doğru şık çoğu zaman "en güzel" kelime değil, o cümlenin kalıbına en doğal oturan kelimedir. Bu yüzden önce boşluğun ne olduğunu belirle: isim mi, fiil mi, sıfat mı? Sonra boşluğun önündeki ve arkasındaki kelimeye bak. "be ______ as", "a ______ increase", "______ a claim" gibi kalıplar cevabı neredeyse tek başına verir.',
      'İkinci adım ton kontrolü: cümle olumlu mu olumsuz mu? "The new policy was widely ______ by experts" cümlesinde boşluğa olumsuz bir fiil (condemned) de, olumlu bir fiil (praised) de dilbilgisel olarak uyar; kararı cümlenin geri kalanı verir. Zıtlık bağlacı (however, despite, whereas) varsa, boşluk çoğu zaman cümlenin geri kalanının tersi yönündedir.'
    ],
    steps: [
      'Cümlenin tamamını, özellikle boşluktan sonraki 5-6 kelimeyi oku. Yarısını okumak en sık yapılan hata.',
      'Boşluğun türünü işaretle: isim / fiil / sıfat / zarf. Yanlış türdeki şıkları hemen çiz.',
      'Boşluğun hemen öncesi ve sonrasıyla kalıp kuruyor mu diye bak (edat, "as", "to", "of").',
      'Kalan iki şıkta ton testi yap: cümle olumluysa olumlu, olumsuzsa olumsuz kelimeyi seç.'
    ],
    tactics: [
      'Şıklarda aynı kökten üç kelime varsa (consume / consumption / consumer) soru büyük ihtimalle dilbilgisi tuzağıdır; türü belirleyip tek adımda çöz.',
      'Tanımadığın kelimeyi boş bırakma: kök + önek (+un-, dis-, mis-, over-, under-) ve sonek (-less, -ful, -ive, -ous) kelimenin yönünü verir.',
      'Zıt anlamlı iki şık varsa (rise / decline) cevap genellikle o ikisinden biridir; cümlenin yönüne göre seç.',
      'Sınavda bu bölüm ilk 6 soru; 3-4 dakikadan fazla oyalanma, dönüp kontrol edersin.'
    ],
    traps: [
      '"Kulağa tanıdık gelen" kelime tuzağı: cümleye anlamca uymayan ama sık görülen kelimeler şık olarak konur.',
      'Deyimsel fiilin edatını değiştirmek: "put off" (ertelemek) ile "put out" (söndürmek) birbirinin yerine kullanılamaz.'
    ],
    patterns: [
      { k: 'be hailed / condemned / regarded as', v: '… olarak selamlanmak / kınanmak / görülmek' },
      { k: 'a dramatic / sharp / slight increase in', v: '…-de çarpıcı / keskin / hafif artış' },
      { k: 'raise / voice / dismiss concerns', v: 'endişe dile getirmek / endişeyi reddetmek' },
      { k: 'play a crucial role in', v: '…-de kilit rol oynamak' },
      { k: 'be subject to', v: '…-e tabi olmak, maruz kalmak' }
    ],
    example: {
      en: 'The minister’s remarks were widely ______ as a turning point in the negotiations.',
      tr: 'Bakanın sözleri, müzakerelerde bir dönüm noktası olarak geniş ölçüde övgüyle karşılandı.',
      note: '“be hailed as” kalıbı + olumlu ton (turning point) → hailed.'
    },
    questions: [{
      id: 'q_kelime_1', demo: true,
      stem: 'The minister’s remarks were widely ______ as a turning point in the negotiations.',
      opts: ['condemned', 'hailed', 'withdrawn', 'postponed', 'underestimated'],
      answer: 1,
      key: { title: 'Kalıp', items: ['be hailed as sth = bir şey olarak övgüyle karşılanmak, selamlanmak'] },
      grammar: 'Cümle edilgen (were + V3). Boşluktan sonra gelen “as” edatı, “regard / describe / hail / condemn … as” ailesinden bir fiil beklediğimizi söylüyor. Bu aileden iki şık var (condemned, hailed); kararı ton veriyor: “turning point” olumlu bir ifade, dolayısıyla olumlu fiil gerekir.',
      wrongs: [
        'condemned — kalıp olarak uyar (“be condemned as”) ama “turning point”i kınamak anlamca çelişir; cümle olumlu.',
        'withdrawn — “remarks were withdrawn” (sözler geri çekildi) denebilir, ancak “as” ile kalıp kurmaz.',
        'postponed — sözler ertelenmez; ayrıca “as” almaz.',
        'underestimated — “be underestimated as” İngilizcede kalıp değildir; ayrıca anlam bozulur.'
      ]
    }]
  },

  {
    id: 'grammar', group: 'main', no: '7–16', name: 'Dil Bilgisi (Grammar)', tag: '10 soru · yapı + zaman + edat',
    lead: 'On sorunun çoğu zaman uyumu, edilgen yapı, koşul, isim/sıfat cümlecikleri ve edat-kalıp bilgisinden gelir. Kural bilmek yetmez; cümlenin iskeletini görmek gerekir.',
    body: [
      'Dil bilgisi sorusunda üç şeyi sırayla kontrol et: (1) cümlede kaç fiil var, kaç bağlaç var — yani kaç cümlecik? (2) boşluk hangi cümleciğin içinde? (3) o cümleciğin öznesi ve zamanı ne? Bu üç soru, şıkların yarısını kendiliğinden eler.',
      'YDS’de son yıllarda “ zaman uyumu + edat” paket soruları ağırlıkta. “By the time”, “no sooner … than”, “hardly … when”, “since”, “until” gibi zaman bağlaçları hangi zamanı zorunlu kıldığını bilirsen cevap mekanik olarak çıkar. Ayrıca boşluktan önce/sonra gelen edat, isim veya sıfat tamlamasının yönünü belirler.'
    ],
    steps: [
      'Cümledeki fiilleri ve bağlaçları işaretle; cümlecik sayısını çıkar.',
      'Boşluk bir yan cümlecikte mi, ana cümlede mi? Yan cümlecikteyse bağlacın zorunlu kıldığı zamanı uygula.',
      'Özne-fiil uyumu ve edilgen/etken tercihini kontrol et (özne işi yapıyor mu, işe maruz mu kalıyor?).',
      'Son iki şıkta edat ve kalıp testi yap.'
    ],
    tactics: [
      '“______” boşluktan hemen sonra bir isim geliyorsa, şıklarda sıfat/isim tamlaması arıyorsun; fiil çekimi arama.',
      'Zaman uyumu: geçmiş anlatan bir cümlede “has/have” görürsen şüphelen, “had” ara.',
      'Edilgen sorularda nesnesiz fiilleri (happen, occur, appear, seem, consist of) ele: bunlar edilgen olmaz.',
      '“which / that / who” şıkları varsa önce isim mi fiil mi geldiğine bak; isim → sıfat cümleciği, fiil → isim cümleciği.'
    ],
    traps: [
      '“Since” hem “-den beri” (perfect) hem “çünkü” (sebep) olabilir; cümlenin yapısı ayırt eder.',
      '“For” edatı süre bildirir, “during” isimle gelir: during the war / for three years.'
    ],
    patterns: [
      { k: 'By the time + past, had + V3', v: 'Geçmişteki bir andan önce bitmiş iş' },
      { k: 'No sooner had S V3 than …', v: '… yapar yapmaz' },
      { k: 'Hardly had S V3 when …', v: '… neredeyse … -dığında' },
      { k: 'It is the first time S have/has V3', v: '… ilk kez …' },
      { k: 'S is said to have V3', v: '… -dığı söyleniyor' }
    ],
    example: {
      en: 'By the time the delegation arrived, the negotiations had been going on for nearly six hours.',
      tr: 'Heyet vardığında müzakereler yaklaşık altı saattir sürüyordu.',
      note: '“By the time” + geçmiş an → yan cümle simple past, ana cümle had been Ving.'
    },
    questions: [{
      id: 'q_grammar_1', demo: true,
      stem: 'By the time the delegation ______, the negotiations had been going on for nearly six hours.',
      opts: ['arrives', 'arrived', 'has arrived', 'would arrive', 'is arriving'],
      answer: 1,
      key: { title: 'Kalıp', items: ['By the time + simple past, … had + V3 / had been Ving'] },
      grammar: 'Ana cümlede “had been going on” var: bu, geçmişteki bir referans anına kadar süren bir eylemdir. O referans anını veren yan cümle bu yüzden geçmiş zaman olmak zorundadır. “By the time” gelecekten bahsederken present (By the time you arrive…) alır; burada bağlam geçmiş.',
      wrongs: [
        'arrives — present; geçmişteki “had been” ile uyuşmaz.',
        'has arrived — present perfect; geçmişteki bir ana referans veremez.',
        'would arrive — “would” burada gelecek-geçmiş anlatımı katar, “by the time” ile kurulmaz.',
        'is arriving — şimdiki zaman; zaman çizgisi tamamen kayar.'
      ]
    }]
  },

  {
    id: 'cloze', group: 'main', no: '17–26', name: 'Cloze Test', tag: '10 soru · 2 paragraf × 5',
    lead: 'İki paragrafta beşer boşluk. Dil bilgisi + kelime + bağlaç aynı anda ölçülür; en çok puan kaybedilen yer burasıdır çünkü adaylar boşluk boşluk okur, paragrafı okumaz.',
    body: [
      'Cloze’un altın kuralı: önce paragrafın tamamını, boşlukları yok sayarak bir kez oku. Metnin konusunu ve yönünü (artıyor mu, azalıyor mu, karşılaştırma mı, örnek mi) anladığın anda beş boşluğun üçü kendiliğinden düşer.',
      'Sonra sırayla git. Her boşlukta üç şeyi kontrol et: (1) dilbilgisi — boşluğa isim mi fiil mi sıfat mı gelir, tekil mi çoğul mu; (2) bağlaç yönü — olumlu/olumsuz, sebep/sonuç, zıtlık/ekleme; (3) kelime tekrarı — paragrafta geçen bir kavramın eş anlamlısı çoğu zaman cevaptır.'
    ],
    steps: [
      'Paragrafın ilk cümlesini ve son cümlesini oku: konu ve sonuç genelde oradadır.',
      'Boşlukları sırayla çöz; ama bir boşlukta 30 saniyeyi geçersen işaretle, geç, sonra dön.',
      'Zamirleri takip et: “this / these / such a method” bir önceki cümleye bağlanır; boşluk o bağın içindeyse cevap önceki cümlededir.',
      'Seçtiğin kelimeyi boşluğa koyup cümleyi içinden bir kez oku. Kulağa tuhaf geliyorsa tekrar bak.'
    ],
    tactics: [
      'Boşluk cümle başındaysa ve arkasından virgül geliyorsa, cevap neredeyse her zaman bir geçiş ifadesidir (However, Therefore, Similarly, For instance).',
      'Aynı paragrafta iki boşluk birbirine bağlıysa (ör. hem isim hem fiil), birini çözünce diğeri kilitlenir; önce kolay olanı çöz.',
      'Zıtlık sinyalleri: however, yet, whereas, despite, in contrast. Sebep-sonuç: therefore, thus, consequently, hence. Ekleme: moreover, furthermore, in addition. Örnek: for instance, such as.',
      '“Olmazsa olmaz” bir kelime varsa (the, of, in) onu da kontrol et: bazen boşluk sadece edat sorusudur.'
    ],
    traps: [
      'Anlamca doğru ama dilbilgisel olarak uymayan şık (tekil/çoğul, fiil/isim) en sık tuzak.',
      'Paragrafın tamamına uyan genel bir kelime yerine, sadece o cümleye uyan kelimeyi seçmek.'
    ],
    patterns: [
      { k: 'However / Nevertheless / Yet', v: 'zıtlık' },
      { k: 'Therefore / Thus / Consequently', v: 'sonuç' },
      { k: 'Moreover / Furthermore / In addition', v: 'ekleme' },
      { k: 'For instance / such as / namely', v: 'örnek' },
      { k: 'In other words / that is', v: 'açıklama' }
    ],
    example: {
      en: 'The deep sea was long assumed to be almost lifeless. ______, expeditions around hydrothermal vents have revealed dense communities of organisms.',
      tr: 'Derin denizin neredeyse hayatsız olduğu uzun süre varsayıldı. Buna karşılık, hidrotermal bacalar çevresindeki keşifler yoğun canlı toplulukları ortaya çıkardı.',
      note: 'İki cümle zıt yönde → “By contrast”.'
    },
    questions: [{
      id: 'q_cloze_1', demo: true,
      stem: 'The deep sea was long assumed to be almost lifeless. ______, expeditions around hydrothermal vents have revealed dense communities of organisms that thrive without sunlight.',
      opts: ['Consequently', 'By contrast', 'Similarly', 'In addition', 'For instance'],
      answer: 1,
      key: { title: 'Bağlaç', items: ['by contrast = buna karşılık, tam tersine (zıtlık)'] },
      grammar: 'Cümle başında ve arkasından virgül gelen boşluk, geçiş ifadesi ister. Birinci cümle “hayatsız sanılırdı”, ikinci cümle “yoğun canlı toplulukları bulundu” → iki cümle birbirinin zıddı. Zıtlık bağlacı gerekir.',
      wrongs: [
        'Consequently — sonuç bağlacı; ikinci cümle birinci cümlenin sonucu değil, onun tersi.',
        'Similarly — benzerlik; oysa içerikler çelişiyor.',
        'In addition — ekleme; aynı yönde bilgi eklenmiyor.',
        'For instance — birinci cümledeki genel ifadeyi örneklemiyor, aksine onu çürütüyor.'
      ]
    }]
  },

  {
    id: 'tamamlama', group: 'main', no: '27–36', name: 'Cümle Tamamlama', tag: '10 soru · yarım cümle',
    lead: 'Yarım bırakılmış bir cümlenin başını ya da sonunu beş şıktan tamamlarsın. Burada ölçülen şey “hangi şık güzel duruyor” değil, hangi şık yapıyı ve anlamı birlikte tamamlıyor.',
    body: [
      'Cümle tamamlamada iki şey aynı anda aranır: yapı (bağlaç, özne-fiil, paralellik) ve anlam (sebep-sonuç, zıtlık, koşul). Şıkların çoğu dilbilgisel olarak uyar; ayırt edici olan anlam yönüdür. Bu yüzden önce verilen kısmın “hangi yönde” bittiğini belirle.',
      'Verilen kısımda bir bağlaç varsa (although, because, so … that, unless), şıkkın o bağlacın mantığına uyması zorunludur. Bağlaç yoksa, şıkkın kendi bağlacıyla anlam kurması gerekir. Bir de paralel yapı kuralı: “not only … but also”, “either … or”, “neither … nor” gibi kalıplarda iki taraf aynı türde olmalı.'
    ],
    steps: [
      'Verilen kısımdaki bağlacı ve zamanı işaretle.',
      'Şıkları türlerine göre ayır: bağlaçla başlayanlar, -ing/-ed ile başlayanlar, tam cümle olanlar.',
      'Anlam testi: verilen kısım olumluysa tamamlayan kısım olumsuz mu olmalı?',
      'Seçtiğin şıkkı yerine koy, cümleyi baştan sona oku. Anlam akışı bozuluyorsa ele.'
    ],
    tactics: [
      '“______ , the new regulation was welcomed…” gibi virgülle biten boşluklarda, şıkkın bir zarf/ulaç öbeği olması gerekir; tam cümle şıklar elenir.',
      '“Although / Even though / While” ile başlayan şık, ana cümlenin tersini anlatmalı. “Because / Since” ile başlayan şık, ana cümlenin sebebi olmalı.',
      '“Unless” olumsuz koşuldur: “unless X” = “if X değilse”. Şıkkın anlamını ters çevirip kontrol et.',
      'İki şık neredeyse aynı anlamdaysa, genellikle ikisi de yanlıştır; cevap farklı açıdan gelen üçüncü şıktır.'
    ],
    traps: [
      'Dilbilgisi uyan ama anlamı zorlama şık (en sık tuzak).',
      '“So … that” ile “such … that” karışıklığı: so + sıfat/zarf, such + isim.'
    ],
    patterns: [
      { k: 'Although + cümle, cümle', v: 'zıtlık' },
      { k: 'Once + cümle, cümle', v: '… -dığında / -dıktan sonra' },
      { k: 'Unless + cümle, cümle', v: '… olmadıkça' },
      { k: 'Having + V3, cümle', v: '… -dıktan sonra (aynı özne)' },
      { k: 'The more …, the more …', v: '… -dıkça … artar' }
    ],
    example: {
      en: 'Once its long-term benefits became apparent, the new regulation was welcomed even by the companies that had lobbied against it.',
      tr: 'Uzun vadeli faydaları ortaya çıkınca, yeni düzenleme ona karşı lobi yapmış şirketler tarafından bile olumlu karşılandı.',
      note: '“even by the companies that had lobbied against it” bir dönüşüm anlatıyor → “Once … became apparent”.'
    },
    questions: [{
      id: 'q_tamamlama_1', demo: true,
      stem: '______, the new regulation was welcomed even by the companies that had lobbied against it.',
      opts: [
        'Having been drafted in great haste',
        'Because it imposed additional costs on exporters',
        'Once its long-term benefits became apparent',
        'Unless the ministry revises its position',
        'Although it was never put into practice'
      ],
      answer: 2,
      key: { title: 'Kalıp', items: ['once + cümle = … -dığı anda / -dıktan sonra'] },
      grammar: 'Ana cümle olumlu ve bir değişim bildiriyor: muhalifler bile kabul etmiş. Bunu açıklayan tek zaman/koşul ifadesi “once … became apparent”. “Having been drafted” yapı olarak uyar ama anlam katmaz (taslak hâle getirilmiş olması kabulü açıklamaz).',
      wrongs: [
        'Having been drafted in great haste — dilbilgisel olarak uyar, ancak “aceleyle hazırlanmış olması” kabul edilmeyi açıklamaz; hatta tersini düşündürür.',
        'Because it imposed additional costs on exporters — sebep bildiriyor ama maliyet artışı tepkiyi artırır, kabulü açıklamaz.',
        'Unless the ministry revises its position — koşul; ana cümledeki olumlu sonucu koşula bağlar, anlam kayar.',
        'Although it was never put into practice — uygulanmamış bir düzenlemenin “kabul edilmesi” çelişir.'
      ]
    }]
  },

  {
    id: 'ceviri', group: 'main', no: '37–42', name: 'Çeviri', tag: '6 soru · 3 İng→Tür, 3 Türk→İng',
    lead: 'Doğru çeviri, kelime kelime karşılık değil; zaman, edilgenlik, olumsuzluk ve bağlaç yönünün aynen korunmasıdır. Şıkların çoğu “neredeyse doğru”dur; tek bir yapı hatası onları yanlış yapar.',
    body: [
      'Çeviri sorusunda cümleyi önce iskeletine indir: kim, ne yapıyor, hangi zamanda, hangi kipte (kesinlik, olasılık, zorunluluk), olumlu mu olumsuz mu, etken mi edilgen mi? Sonra şıkları bu beş kontrol noktasından geçir. Bir şık bu beşinden birinde hata yapıyorsa, ne kadar akıcı olursa olsun yanlıştır.',
      'En sık tuzaklar: “-meliydi” (should have) yerine “-malı” (must) yazmak; “olabilirdi” (might have been) yerine “oldu” (was) yazmak; edilgeni etkene çevirmek; olumsuzluğu bir kelimeye kaydırmak; “rağmen” ile “dolayısıyla”yı karıştırmak. Bu yüzden çeviri, kelime bilgisinden çok dikkat sorusudur.'
    ],
    steps: [
      'Cümlenin zamanını ve kipini belirle (had been Ving, might have been, should have, is said to…).',
      'Olumlu/olumsuz yönü işaretle; olumsuzluk nereye bağlı, onu çiz.',
      'Şıkları bu iki kritere göre ele; kalan iki şıkta edilgenlik ve bağlaç yönüne bak.',
      'Son kontrol: çeviriyi tekrar İngilizceye çevir, orijinal cümleye dönüyor mu?'
    ],
    tactics: [
      'Aşırı uzun ve süslü şık genellikle yanlıştır; sınav çevirisi sade ve yapıya bağlıdır.',
      '“Had + özne + V3” devrik yapısı “eğer …-seydi” demektir; “-dığı için” diye çeviren şık anında elenir.',
      'Türkçe→İngilizce sorularında önce özneyi ve fiili yerleştir, sonra zamanı, en son ayrıntıları ekle.',
      '“-mek yerine” (instead of), “-e rağmen” (despite), “-dığı sürece” (as long as) gibi kalıpları önceden ezberle; soruda bunlar kilitlenir.'
    ],
    traps: [
      'Bir kelimeyi yanlış çeviren ama cümlenin geri kalanı kusursuz olan şık.',
      'Türkçede doğal duran ama İngilizcede yapıyı bozan serbest çeviri.'
    ],
    patterns: [
      { k: 'might / could / must have V3', v: '…-mış olabilir / -mış olabilirdi / -mış olmalı' },
      { k: 'need not have V3', v: '…-masına gerek yoktu (ama yaptı)' },
      { k: 'is believed to have V3', v: '…-dığına inanılıyor' },
      { k: 'rather than / instead of', v: '…-mek yerine' },
      { k: 'as long as / provided that', v: '…-dığı sürece / şartıyla' }
    ],
    example: {
      en: 'Had the researchers controlled for age, the results might have been far more convincing.',
      tr: 'Araştırmacılar yaşı hesaba katsaydı, sonuçlar çok daha ikna edici olabilirdi.',
      note: 'Devrik koşul (Had … V3) + might have been → “-saydı … olabilirdi”.'
    },
    questions: [{
      id: 'q_ceviri_1', demo: true,
      stem: 'Had the researchers controlled for age, the results might have been far more convincing.',
      opts: [
        'Araştırmacılar yaşı hesaba katsaydı, sonuçlar çok daha ikna edici olabilirdi.',
        'Araştırmacılar yaşı hesaba kattığı için sonuçlar çok daha ikna edici oldu.',
        'Araştırmacıların yaşı hesaba katmaması, sonuçları daha az ikna edici kılmadı.',
        'Araştırmacılar yaşı hesaba kattıkça sonuçlar daha da ikna edici hâle geldi.',
        'Sonuçların daha ikna edici olması için araştırmacıların yaşı hesaba katması gerekir.'
      ],
      answer: 0,
      key: { title: 'Kalıp', items: ['Had + S + V3 = If S had V3 → “…-saydı”', 'might have been = “…olabilirdi”'] },
      grammar: 'Cümle devrik (inversion) üçüncü tip koşuldur: gerçekleşmemiş bir varsayım. “might have been” ise geçmişe dönük olasılık. İkisi birlikte “-saydı … olabilirdi” anlamını zorunlu kılar; kesinlik bildiren “oldu” ya da zorunluluk bildiren “gerekir” yanlıştır.',
      wrongs: [
        '“kattığı için … oldu” — koşulu sebebe, olasılığı kesinliğe çeviriyor; iki yapı hatası.',
        '“katmaması … kılmadı” — olumsuzluk ekliyor; orijinalde olumsuzluk yok.',
        '“kattıkça … hâle geldi” — “the more … the more” yapısıyla karıştırmış; orijinalde böyle bir kademelenme yok.',
        '“gerekir” — “must / need” anlamı katar; oysa cümle geçmişe dönük bir olasılık bildiriyor.'
      ]
    }]
  },

  {
    id: 'okuma', group: 'main', no: '43–62', name: 'Okuma Parçaları', tag: '20 soru · 5 parça × 4',
    lead: 'Sınavın en büyük puan kalemi. Soru tipleri: ana fikir, detay, çıkarım, sözcük/cümle anlamı, referans ve yazarın tutumu. Parçayı baştan sona okumadan soruya geçmek zaman kazandırmaz, kaybettirir.',
    body: [
      'Verimli sıra şudur: önce soru köklerini (şıkları değil) oku, sonra parçayı bir kez hızlıca oku, sonra soruları sırayla çöz ve her soruda parçaya dön. Soru kökü sana ne arayacağını söyler; parça da bunun nerede durduğunu. Şıkları baştan okumak seni yanlış cevaplara çeken tuzaklara açar.',
      'Soru tiplerine göre davranış değişir: ana fikir sorusunda ilk ve son cümle ile tekrar eden kavramlar; detay sorusunda parçadaki isim/tarih/sayı; çıkarım sorusunda “söylenmeyen ama zorunlu olarak doğru olan”; referans sorusunda bir önceki cümledeki isim; tutum sorusunda ise sıfatlar ve zarflar (surprisingly, unfortunately, rightly) belirleyicidir.'
    ],
    steps: [
      'Soru köklerini 20 saniyede tara: kaç ana fikir, kaç detay sorusu var?',
      'Parçayı bir kez, durmadan oku; bilmediğin kelimeyi atla, bağlamdan yürü.',
      'Her soruda cevabın geçtiği cümleyi parmakla bul; hafızadan cevaplama.',
      '“According to the passage” = parçada yazıyor; “It can be inferred” = parçadan çıkıyor; “The author implies” = yazarın iması. Üçü farklı kanıt ister.'
    ],
    tactics: [
      '“EXCEPT” ve “NOT mentioned” sorularında dört şık parçada geçer, biri geçmez; geçenleri işaretleyerek ele.',
      'Ana fikir şıkkı çok kapsamlı (“the history of science”) ya da çok dar (“one experiment in 1998”) ise yanlıştır; parçanın tamamını kapsayan orta genişlik doğrudur.',
      'Zıt anlamlı iki şık varsa cevap genellikle onlardan biridir.',
      'Süre yönetimi: 5 parça için ~55-60 dakika. Bir parçada 12 dakikayı geçersen kalan soruları işaretleyip geç.'
    ],
    traps: [
      'Parçada geçen bir kelimeyi aynen tekrar eden şık (doğru gibi görünür, genelde yanlış).',
      'Genel kültürle doğru ama parçada söylenmemiş şık.'
    ],
    patterns: [
      { k: 'The main purpose of the passage is to …', v: 'ana amaç' },
      { k: 'It can be inferred from the passage that …', v: 'çıkarım' },
      { k: 'The word “X” in line … is closest in meaning to …', v: 'sözcük anlamı' },
      { k: 'The author’s attitude towards X is …', v: 'tutum' },
      { k: 'Which of the following is NOT mentioned …', v: 'olumsuz detay' }
    ],
    example: {
      en: 'Urban beekeeping has grown rapidly across European cities. Supporters say rooftop hives pollinate garden plants; ecologists warn that managed colonies may outcompete wild pollinators for limited floral resources.',
      tr: 'Şehirde arıcılık Avrupa kentlerinde hızla yaygınlaştı. Destekleyenler çatı kovanlarının bahçe bitkilerini tozlaştırdığını söylüyor; ekologlar ise yönetilen kolonilerin sınırlı çiçek kaynakları için yabani tozlaştırıcılarla rekabet edebileceği uyarısında bulunuyor.',
      note: 'İki tarafın görüşü zıt verilmiş; soru “ekologların endişesi” diye sorarsa ikinci cümleye gidilir.'
    },
    questions: [{
      id: 'q_okuma_1', demo: true,
      stem: 'Urban beekeeping has grown rapidly in European cities over the past decade. Supporters argue that rooftop hives help pollinate garden plants and reconnect city dwellers with nature. Ecologists, however, warn that managed honeybee colonies may outcompete wild pollinators for limited floral resources, and that enthusiasm for hives can draw attention away from the more urgent task of protecting wild bee habitats.\n\nAccording to the passage, one concern raised by ecologists is that ______.',
      opts: [
        'urban hives produce honey of lower quality than rural ones',
        'city dwellers are reluctant to take up beekeeping',
        'managed colonies may consume resources that wild pollinators depend on',
        'rooftop hives have failed to increase pollination in gardens',
        'European cities have banned beekeeping in residential areas'
      ],
      answer: 2,
      key: { title: 'Kalıp', items: ['outcompete sb for sth = bir şey için birinin önüne geçmek, rekabette ezmek'] },
      grammar: 'Soru “ekologların endişesi”ni soruyor; parçada “Ecologists, however, warn that …” cümlesi tek kanıt. Bu cümledeki “may outcompete wild pollinators for limited floral resources” ifadesi, yönetilen kolonilerin yabani tozlaştırıcıların kaynaklarını tüketebileceği anlamına gelir.',
      wrongs: [
        'Bal kalitesi — parçada bal kalitesine dair tek kelime yok.',
        'Şehirlilerin isteksizliği — parça tam tersini söylüyor: ilgi hızla artıyor.',
        'Tozlaşmanın artmadığı — destekleyenlerin görüşü aktarılıyor, başarısızlık iddiası yok.',
        'Yasak — parçada yasaktan söz edilmiyor.'
      ]
    }]
  },

  {
    id: 'diyalog', group: 'main', no: '63–67', name: 'Diyalog Tamamlama', tag: '5 soru · konuşma akışı',
    lead: 'İki kişi konuşuyor, bir replik boş. Doğru cevap, bir önceki repliğe mantıklı karşılık veren ve bir sonraki repliği hazırlayan cümledir.',
    body: [
      'Diyaloğu bir tiyatro sahnesi gibi oku: kim konuşuyor, ne istiyor, nasıl bir ruh hâlinde? Karşılık cümlesinin türü bellidir — soruya cevap, öneriye tepki, kötü habere teselli, ricaya kabul/ret. Bu yüzden önce repliğin işlevini etiketle: soru mu, öneri mi, yakınma mı, rica mı?',
      'Sonra boşluktan sonraki repliğe bak: “That’s exactly what I was afraid of” gibi bir cümle, önceki repliğin bir uyarı ya da olumsuz tahmin içerdiğini söyler. Bu geriye dönük okuma, diyalog sorularının en hızlı çözüm yoludur.'
    ],
    steps: [
      'Her repliğin işlevini yaz: soru / öneri / rica / yakınma / bilgi verme.',
      'Boşluktan önceki ve sonraki repliği birlikte oku; ikisini birbirine bağlayan tek şık vardır.',
      'Zamirlere dikkat et: “it, that, there” neyi kastediyor?',
      'Nezaket ve ton kontrolü: kaba bir cevap genelde yanlıştır.'
    ],
    tactics: [
      'Şıklarda soru cümlesi varsa, cevap veren replikle uyumuna bak; cevap “No, not really” ise soru “Do you mind…?” olamaz.',
      '“Why don’t you / How about / You’d better” öneri getirir; karşılık kabul, ret veya tereddüt olur.',
      'Boşlukta bir şaşkınlık ifadesi varsa (Really? You’re kidding), önceki replik beklenmedik bir bilgi içermelidir.'
    ],
    traps: [
      'Konuyla ilgili ama akışı sürdürmeyen şık.',
      'Soruyu tekrarlayan, bilgi eklemeyen şık.'
    ],
    patterns: [
      { k: 'Why don’t you …? / How about …?', v: 'öneri' },
      { k: 'I’d rather not.', v: 'nazik ret' },
      { k: 'That’s exactly what I was afraid of.', v: 'olumsuz tahminin doğrulanması' },
      { k: 'It’s not that …, it’s just that …', v: 'itiraz / açıklama' }
    ],
    example: {
      en: '— I’ve been trying to finish this report all week, but I keep getting interrupted.\n— ______\n— I suppose so, but I’d rather not fall behind.',
      tr: '— Bütün hafta bu raporu bitirmeye çalışıyorum ama sürekli bölünüyorum.\n— …\n— Sanırım öyle, ama geride kalmayı hiç istemem.',
      note: 'Son replik bir öneriye temkinli katılım bildiriyor → “Why don’t you ask for an extension?”'
    },
    questions: [{
      id: 'q_diyalog_1', demo: true,
      stem: '— I’ve been trying to finish this report all week, but I keep getting interrupted.\n— ______\n— I suppose so, but I’d rather not fall behind.',
      opts: [
        'Why don’t you ask for a short extension?',
        'You’ve already sent it to the manager, haven’t you?',
        'You could always work from home, couldn’t you?',
        'The manager read it yesterday, I think.',
        'I never read those reports myself.'
      ],
      answer: 0,
      key: { title: 'Kalıp', items: ['fall behind = geride kalmak', 'I’d rather not = tercih etmem'] },
      grammar: 'Boşluktan sonraki “I suppose so, but I’d rather not fall behind” cümlesi, kendisine bir öneri yapıldığını ve bunun “geride kalma” riski taşıdığını gösteriyor. “Uzatma istemek” tam olarak bu tanıma uyar. Diğer şıklar ya bilgi sorusudur ya da konuyu değiştirir.',
      wrongs: [
        '“already sent it … haven’t you?” — raporun bitmediği ilk replikte söylenmiş; çelişki.',
        '“work from home” — bölünmeye çözüm değil; ayrıca “fall behind” ile ilgisi yok.',
        '“The manager read it yesterday” — rapor henüz bitmemiş, imkânsız.',
        '“I never read those reports” — akışı tamamen koparır, ilgisiz.'
      ]
    }]
  },

  {
    id: 'restatement', group: 'main', no: '68–71', name: 'Anlamca En Yakın Cümle', tag: '4 soru · restatement',
    lead: 'Verilen cümleyi anlamca en iyi karşılayan şıkkı bulursun. Kelimeler değişir, anlam çekirdeği aynı kalır. Burada ölçülen şey parafraz yeteneği.',
    body: [
      'Cümlenin “anlam çekirdeğini” çıkar: kim, ne, hangi koşulda, hangi sonuçla. Sonra üç değişkeni kontrol et — olumsuzluk, yön (artma/azalma), derece (biraz/çok/neredeyse hiç). Bu üçünden biri değişen şık yanlıştır.',
      'YDS’nin en sevdiği dönüşümler: although ↔ despite / even though; because ↔ due to; so … that ↔ such … that; only if ↔ unless; not … until ↔ … ancak … -da. Ayrıca edilgen-etken dönüşümü (Researchers found that X → X was found to) sıkça kullanılır.'
    ],
    steps: [
      'Cümlenin olumsuzluk ve derece kelimelerini işaretle (not, only, hardly, merely, all).',
      'Sebep-sonuç yönünü çiz: ne sebep, ne sonuç?',
      'Şıklarda bu iki şeyi bozanı ele.',
      'Kalan şıkta zaman ve kişi uyumunu kontrol et.'
    ],
    tactics: [
      'Aynı kelimeleri tekrar eden şık genelde yanlıştır; doğru şık eş anlamlılarla kurulur.',
      '“Despite + isim” ↔ “Although + cümle” dönüşümünü görürsen yapı farkına takılma, anlam aynıysa doğrudur.',
      '“Not all X are Y” ile “No X is Y” aynı şey değildir; niceleyici tuzağına dikkat.'
    ],
    traps: [
      'Aşırı genelleme (“all”, “never”, “always”) ekleyen şık.',
      'Sebep ile sonucun yerini değiştiren şık.'
    ],
    patterns: [
      { k: 'Although it rained, the match went on.', v: 'Despite the rain, the match went on.' },
      { k: 'He failed because he was careless.', v: 'His carelessness led to his failure.' },
      { k: 'Not until he arrived did we start.', v: 'We started only when he arrived.' }
    ],
    example: {
      en: 'Although the film received poor reviews, it became one of the year’s biggest box-office successes.',
      tr: 'Film kötü eleştiriler almasına rağmen yılın en büyük gişe başarılarından biri oldu.',
      note: 'Zıtlık + olumlu sonuç korunmalı: “Critics disliked it, yet it made a lot of money.”'
    },
    questions: [{
      id: 'q_restatement_1', demo: true,
      stem: 'Although the film received poor reviews, it became one of the year’s biggest box-office successes.',
      opts: [
        'The film was a box-office success because critics praised it.',
        'Critics disliked the film, yet it still made a great deal of money.',
        'The film failed at the box office despite the critics’ enthusiasm.',
        'Neither the critics nor the audience liked the film.',
        'The film’s success was due entirely to favourable reviews.'
      ],
      answer: 1,
      key: { title: 'Kalıp', items: ['although + cümle = …-e rağmen', 'poor reviews = critics disliked it', 'box-office success = made a great deal of money'] },
      grammar: 'Cümlede iki bilgi var: eleştirmenler olumsuzdu, sonuç olumluydu. Doğru şık ikisini de koruyup zıtlık bağlacıyla birleştirmeli. “Yet” bu işi yapar.',
      wrongs: [
        '“success because critics praised it” — hem sebep uyduruyor hem olumluyu olumluya bağlıyor.',
        '“failed … despite enthusiasm” — iki bilgiyi de ters çeviriyor.',
        '“Neither … nor” — seyircinin sevmediği söylenmemiş, gişe başarısı tersini gösteriyor.',
        '“due entirely to favourable reviews” — eleştirilerin olumlu olduğu iddiası yanlış.'
      ]
    }]
  },

  {
    id: 'paragraf-tamamlama', group: 'main', no: '72–75', name: 'Paragraf Tamamlama', tag: '4 soru · boşluk tamamlama',
    lead: 'Bir paragrafta boş bırakılan yere, akışı bozmayan cümleyi seçersin. Cevap paragrafın içinde saklı: önceki cümlede kurulan beklenti, boşlukta karşılanmalı.',
    body: [
      'Boşluktan bir önceki cümleyi ve bir sonraki cümleyi ayrı ayrı oku. Boşluk cümlesi, birincisinin devamı olmalı ve ikincisine zemin hazırlamalı. Genellikle bir bağlaç ya da işaret sözcüğü (this, such, these, therefore) iki tarafı birbirine bağlar.',
      'Şıkları tek tek denemek yerine “beklenti” kur: “X’in üç nedeni var.” → boşlukta bu nedenlerden biri gelmeli. “Ancak bugün durum değişti.” → boşluk, değişimin ne olduğunu anlatmalı. Bu beklenti testi, konuyla ilgili ama işlevsiz şıkları hemen eler.'
    ],
    steps: [
      'Önceki cümlede kurulan beklentiyi yaz (ör. “örnek verilecek”, “sonuç açıklanacak”).',
      'Sonraki cümlede geçen zamir ve bağlaçları işaretle.',
      'Şıkları beklentiye göre ele; kalan iki şıkta konu tekrarına bak.',
      'Seçtiğin cümleyi yerine koy ve üç cümleyi birlikte oku.'
    ],
    tactics: [
      'Boşluktan sonra “This …” ile başlayan cümle varsa, boşlukta o “this”in gönderme yapacağı bir isim/kavram bulunmalı.',
      'Sayı, sıralama ve listeler ipucudur: “first”, “another”, “finally” varsa boşluk o zincirin halkasıdır.',
      'Genel kültür bilgisi doğru olsa bile paragrafın akışına uymayan şık yanlıştır.'
    ],
    traps: [
      'Paragrafın son cümlesindeki fikri tekrar eden şık (döngü yaratır).',
      'Konuyla ilgili ama bağlaç yönü ters şık.'
    ],
    patterns: [
      { k: 'This / These / Such a …', v: 'bir önceki cümleye gönderme' },
      { k: 'In other words / That is', v: 'açıklama' },
      { k: 'Not only … but also', v: 'ekleme' }
    ],
    example: {
      en: 'Salt has been used to preserve food for thousands of years. ______. Today, however, refrigeration has made this function largely unnecessary.',
      tr: 'Tuz binlerce yıldır yiyecekleri korumak için kullanılıyor. … Bugün ise soğutma bu işlevi büyük ölçüde gereksiz kıldı.',
      note: 'Boşluk, tuzun nasıl koruduğunu açıklamalı → “The technique drew water out of bacteria…”'
    },
    questions: [{
      id: 'q_paragraf_1', demo: true,
      stem: 'Salt has been used to preserve food for thousands of years. ______. Today, however, refrigeration has made this function largely unnecessary, and health concerns have turned salt from a lifesaver into something to be limited.',
      opts: [
        'In cold climates, food was dried instead.',
        'The technique drew water out of bacteria, preventing them from multiplying.',
        'Most modern diets already contain too much sodium.',
        'Sea salt is often preferred for its texture.',
        'Governments now tax salty products in several countries.'
      ],
      answer: 1,
      key: { title: 'Kalıp', items: ['preserve = bozulmadan saklamak, korumak', 'the technique = önceki cümledeki koruma yöntemi'] },
      grammar: 'Boşluk, “tuz yiyeceği nasıl korur?” beklentisini karşılamalı; ayrıca sonraki cümledeki “this function” (bu işlev) ifadesi boşlukta bir işlev tarif edildiğini doğruluyor. Bakterilerin çoğalmasını engelleme tanımı tam olarak bu işlevdir.',
      wrongs: [
        '“food was dried” — konu tuz değil, kurutma; ayrıca bir işlev tarif etmiyor.',
        '“too much sodium” — sonraki cümlenin (sağlık endişeleri) fikrini tekrar ediyor, boşluğa değil sona ait.',
        '“Sea salt … texture” — ayrıntı; koruma işleviyle ilgisiz.',
        '“Governments tax …” — paragrafta vergiden söz edilmiyor, akışı koparır.'
      ]
    }]
  },

  {
    id: 'akicilik', group: 'main', no: '76–80', name: 'Anlam Bütünlüğünü Bozan Cümle', tag: '5 soru · konu dışı cümle',
    lead: 'Beş cümlelik bir parçada anlam akışını bozan bir cümleyi bulursun. Diğer dört cümle tek bir konu çizgisi oluşturur; bozan cümle bu çizginin dışına çıkar.',
    body: [
      'Yöntem basit ama disiplin ister: parçanın konusunu tek cümleyle yaz. Sonra her cümleye “bu konuya hizmet ediyor mu?” diye sor. Cevap “hayır” olan cümle genellikle cevaptır. Ancak dikkat: konuyla ilgili görünen ama işlevi farklı olan cümleler de tuzaktır.',
      'Akışı bozan cümlelerin tipik özellikleri: (1) parçada geçmeyen yeni bir kavram sokar, (2) bir önceki cümledeki zamirin göndermesini bozar, (3) genel bir yargı yerine çok özel bir ayrıntıya dalar, (4) zaman/kişi uyumunu bozar.'
    ],
    steps: [
      'Parçanın konusunu ve yönünü tek cümleyle not et.',
      'Her cümleyi “destekliyor / ayrıntı veriyor / sonuç veriyor / kopuk” diye etiketle.',
      'Kopuk etiketli cümleyi işaretle; ardından o cümleyi çıkarıp parçayı tekrar oku.',
      'Emin olamadıysan iki şık kaldıysa, hangisinin parçada karşılığı yoksa onu seç.'
    ],
    tactics: [
      'Zamir zincirini takip et: “they, these, such” bir önceki cümlede karşılığını bulmalı. Bulamıyorsan o cümle bozuk olabilir.',
      'Parçada baskın bir nedensellik varsa (X → Y → Z), o zincire katılmayan cümle cevaptır.',
      'Aşırı özel ayrıntı (tarih, sayı, marka) çoğu zaman bozan cümledir; ama parçanın tamamı tarih anlatıyorsa bu kural tersine döner.'
    ],
    traps: [
      'Konuyla ilgili ama parçanın iddiasını zayıflatan cümle.',
      'İki farklı cümleyi birleştirebilen, bu yüzden “akışa uyuyor” gibi görünen cümle.'
    ],
    patterns: [
      { k: 'Parça: tanım → mekanizma → sonuç', v: 'bu zincire girmeyen cümle cevaptır' }
    ],
    example: {
      en: 'Matbaa bilginin yayılmasını değiştirdi → kitaplar çoğaldı → okuryazarlık arttı → ucuz basılı malzeme dini tartışmayı körükledi. Araya “erken dönem kitaplar el işiyle süslendi” cümlesi girerse akış bozulur.',
      tr: 'Akış: icat → üretim → okuryazarlık → toplumsal etki. Süsleme ayrıntısı bu zincirin dışında.',
      note: 'Doğru cevap genellikle “ilginç ama işlevsiz” cümledir.'
    },
    questions: [{
      id: 'q_akicilik_1', demo: true,
      stem: '(I) The invention of the printing press in the fifteenth century transformed the spread of knowledge in Europe. (II) Books that once took months to copy by hand could now be produced in large numbers. (III) As a result, literacy rates rose steadily over the following centuries. (IV) Many early printed books were decorated by hand, imitating the appearance of manuscripts. (V) Cheap printed material also fuelled religious debate and, ultimately, profound political change.\n\nCümlelerden hangisi parçanın anlam bütünlüğünü bozmaktadır?',
      opts: ['I', 'II', 'III', 'IV', 'V'],
      answer: 3,
      key: { title: 'Kalıp', items: ['fuel = körüklemek, beslemek', 'literacy = okuryazarlık'] },
      grammar: 'Parçanın zinciri: matbaa icat edildi → kitaplar çoğaldı → okuryazarlık arttı → dini ve siyasi etki doğdu. Dört cümle bu nedensellik zincirinin halkalarıdır. (IV) ise estetik bir ayrıntıdır; ne önceki cümleyi sürdürür ne de sonraki cümleye zemin hazırlar.',
      wrongs: [
        '(I) — parçanın tezi; konuyu açan cümle.',
        '(II) — icadın doğrudan sonucu; akışın ikinci halkası.',
        '(III) — “As a result” ile nedenselliği sürdürüyor.',
        '(V) — “also” ile zinciri genişletip sonuca bağlıyor.'
      ]
    }]
  },

  /* ---------------- dil bilgisi alt konuları ---------------- */
  {
    id: 'g-tenses', group: 'grammar', no: 'G1', name: 'Zamanlar ve Zaman Uyumu', tag: 'temel taş',
    lead: 'YDS’de dil bilgisi sorularının yaklaşık üçte biri zamanlardan gelir. Kural ezberi değil, “cümledeki zaman işaretçisi”ni görme işi.',
    body: [
      'Her zamanın bir “işaretçisi” vardır. Şimdiki perfect: since, for, already, yet, so far, recently. Past perfect: by the time, before, after, when (geçmişteki bir andan önce). Future: by the time + present, by 2030, next year. Past continuous: while, at that time, all day yesterday. Bu işaretçiyi gördüğün an şıkları daraltabilirsin.',
      'Zaman uyumu kuralı: ana cümle geçmişse, yan cümle de geçmişe çekilir — ancak genel doğrular (The earth revolves around the sun) ve hâlâ süren durumlar bu kuralın dışında kalır.'
    ],
    patterns: [
      { k: 'since + nokta zaman / for + süre', v: 'present perfect' },
      { k: 'By the time + past, had V3', v: 'geçmişte tamamlanma' },
      { k: 'While + past continuous, simple past', v: 'bir iş sürerken olan' },
      { k: 'It is the first time + present perfect', v: 'ilk kez' },
      { k: 'Hardly … when / No sooner … than', v: 'arka arkaya olaylar' }
    ],
    tactics: [
      'Şıklarda aynı fiilin farklı zamanları varsa soru tamamen zaman sorusudur; cümledeki işaretçiyi bul, gerisi gelir.',
      '“When” iki farklı iş yapar: “when he arrived” (nokta) ve “when he was working” (süre). Hangisinin mantıklı olduğunu cümlenin geri kalanı söyler.'
    ],
    traps: ['“Since” ile present perfect yerine simple past kullanmak: “Since 2010, the number rose” yanlış, “has risen” doğru.']
  },
  {
    id: 'g-passive', group: 'grammar', no: 'G2', name: 'Edilgen Yapı (Passive)', tag: 'yüksek getiri',
    lead: 'YDS edilgeni üç biçimde sorar: boşlukta doğru edilgen zaman, edilgen-causative (have sth done) ve “it is said / believed that” kalıpları.',
    body: [
      'Edilgen, işi yapanın değil işin öne çıktığı yapıdır: be + V3. Zamanı “be” taşır: is done, was done, has been done, will be done, is being done, had been done. Bu altı biçimi tanırsan şıkları hızla elersin.',
      'Nesne almayan fiiller edilgen olamaz: happen, occur, appear, seem, belong, consist of, resemble, lack, suit. Şıklarda bunların edilgeni varsa anında çiz.'
    ],
    patterns: [
      { k: 'It is said / believed / reported that S V', v: '…-dığı söylenir / inanılır' },
      { k: 'S is said to have V3', v: '…-dığı söyleniyor (geçmiş)' },
      { k: 'have / get sth done', v: 'bir işi başkasına yaptırmak' },
      { k: 'be supposed to V', v: '…-ması bekleniyor / gerekiyor' }
    ],
    tactics: ['Öznenin işi yapıp yapmadığını sor. Özne işi yapıyorsa etken, işe maruz kalıyorsa edilgen.'],
    traps: ['“consist of” edilgen görünümlü ama etkendir: “is consisted of” yanlıştır.']
  },
  {
    id: 'g-modals', group: 'grammar', no: 'G3', name: 'Modallar', tag: 'anlam farkı',
    lead: 'must / have to / should / ought to / may / might / could / need. Soru çoğu zaman “hangi kip bu anlama uyar” diye sorar: zorunluluk, tavsiye, olasılık, çıkarım, geçmişe dönük pişmanlık.',
    body: [
      'Geçmişe dönük modallar en çok çıkan konudur: must have V3 (kesin çıkarım: eminim olmuştur), might/could have V3 (olasılık), should have V3 (yapmalıydım, yapmadım), needn’t have V3 (gerek yoktu ama yaptım), couldn’t have V3 (imkânsız).',
      'Bu kalıpları ayırt eden şey sonuç değil, konuşanın tutumudur. “The road is wet, it ______ last night.” → must have rained (kanıt var). “It ______ last night, but the road is dry” → can’t have rained.'
    ],
    patterns: [
      { k: 'must have V3', v: '…-mış olmalı (kanıtla çıkarım)' },
      { k: 'can’t / couldn’t have V3', v: '…-mış olamaz' },
      { k: 'should / ought to have V3', v: '…-malıydı (yapmadı)' },
      { k: 'needn’t have V3', v: '…-masına gerek yoktu (ama yaptı)' },
      { k: 'may / might have V3', v: '…-mış olabilir' }
    ],
    tactics: ['Cümlede kanıt varsa (the road is wet, he looks tired) → must have. Kanıt yoksa → may/might have.'],
    traps: ['“mustn’t” yasak, “don’t have to / needn’t” gerek yok. YDS bu ikisini sık karşılaştırır.']
  },
  {
    id: 'g-conditionals', group: 'grammar', no: 'G4', name: 'Koşul Cümleleri, Wish / If Only', tag: 'devrik yapı',
    lead: 'Dört tip koşul + wish/if only. Sınavda genellikle devrik yapı (Had I known…) ve karışık koşul (geçmiş koşul + şimdiki sonuç) çıkar.',
    body: [
      'Tip 0: genel doğru (If you heat ice, it melts). Tip 1: gelecek (If it rains, we will cancel). Tip 2: şimdiki gerçek dışı (If I were you, I would…). Tip 3: geçmiş gerçek dışı (If I had studied, I would have passed). Karışık: If I had studied medicine, I would be a doctor now (geçmiş koşul, şimdiki sonuç).',
      'Wish / if only: şimdi için past simple (I wish I knew), geçmiş için past perfect (I wish I had known), gelecek için would (I wish he would stop). “It’s time / would rather” da benzer mantıkla past kullanır.'
    ],
    patterns: [
      { k: 'Had I known = If I had known', v: 'devrik 3. tip' },
      { k: 'Were I you = If I were you', v: 'devrik 2. tip' },
      { k: 'Unless = if … not', v: 'olumsuz koşul' },
      { k: 'provided / as long as / on condition that', v: 'şartıyla' },
      { k: 'otherwise / or else', v: 'aksi hâlde' }
    ],
    tactics: ['Koşul cümlesinde iki yarıyı ayır, her birinin zamanını işaretle; uyuşmayan şık yanlıştır.'],
    traps: ['“Unless” ile “if not” çift olumsuz yapmaya iter: “unless you don’t come” yanlış.']
  },
  {
    id: 'g-nounclause', group: 'grammar', no: 'G5', name: 'İsim Cümlecikleri (Noun Clauses)', tag: 'that / what / whether',
    lead: '“that, what, whether, if, how, why” ile başlayan cümlecikler cümlede özne ya da nesne olur. YDS’de en çok “what” ile “that” ayrımı ve “whether” sorulur.',
    body: [
      '“That” tek başına anlam taşımaz, sadece bağlar: I know that he is right. “What” ise “şey” anlamı taşır ve kendi başına isim görevi görür: What he said surprised me (= söylediği şey). Boşlukta “the thing that” anlamı gerekiyorsa cevap “what”tır.',
      '“Whether” iki seçenek sunar (… olup olmadığı). “If” de aynı işi görür ama cümle başında ve edat sonrasında kullanılmaz: Whether he comes is uncertain (doğru), If he comes is uncertain (yanlış).'
    ],
    patterns: [
      { k: 'What matters is …', v: 'önemli olan şey' },
      { k: 'The fact that …', v: '…-dığı gerçeği' },
      { k: 'It is unclear whether …', v: '… olup olmadığı belirsiz' },
      { k: 'wh- + S + V (düz cümle) ', v: 'I don’t know where he lives' }
    ],
    tactics: ['Boşluktan sonra tam bir cümle (özne+fiil) geliyorsa ve boşluk cümlenin öznesiyse, “what” güçlü adaydır.'],
    traps: ['“I don’t know where does he live” yanlış; gömülü soruda devrik olmaz.']
  },
  {
    id: 'g-relative', group: 'grammar', no: 'G6', name: 'Sıfat Cümlecikleri (Relative Clauses)', tag: 'virgül kuralı',
    lead: 'who / which / that / whose / where / when / why. Ayırt edici kural: defining (tanımlayıcı) mi, non-defining (virgüllü) mi?',
    body: [
      'Tanımlayıcı cümlecikte “that” kullanılabilir ve virgül yoktur: The book that I bought is here. Virgüllü (non-defining) yapıda “that” kullanılamaz, cümlecik çıkarılabilir: My brother, who lives in Ankara, is a doctor.',
      'Edat + relative: “the house in which he lives” = “the house which he lives in”. “Whose” iyelik: the writer whose novel won the prize. “Where” yer, “when” zaman, “why” sebep (the reason why).'
    ],
    patterns: [
      { k: ', which …', v: 'tüm cümleyi işaret eder' },
      { k: 'the extent to which', v: '…-me derecesi' },
      { k: 'all / the only / the first + that', v: 'that tercih edilir' }
    ],
    tactics: ['Virgül varsa “that” şıkkını anında çiz.'],
    traps: ['“whose” ile “who’s” karışıklığı; “where” ile “which”in yer değiştirmesi.']
  },
  {
    id: 'g-gerund', group: 'grammar', no: 'G7', name: 'Gerund & Infinitive', tag: 'fiil listeleri',
    lead: 'Bazı fiiller -ing, bazıları to + V alır; bazıları ikisini de alır ama anlam değişir. YDS bu listeleri doğrudan sorar.',
    body: [
      'to + V alanlar: decide, refuse, promise, offer, manage, fail, tend, afford, hope, plan, seem, appear. -ing alanlar: avoid, enjoy, mind, suggest, recommend, consider, involve, risk, postpone, deny, admit, keep.',
      'Anlam değiştirenler: stop smoking (bırakmak) / stop to smoke (sigara içmek için durmak); remember doing (yaptığını hatırlamak) / remember to do (yapmayı hatırlamak); try doing (denemek) / try to do (çabalamak).'
    ],
    patterns: [
      { k: 'be used to + Ving', v: 'alışkın olmak' },
      { k: 'used to + V', v: 'eskiden yapardı' },
      { k: 'look forward to + Ving', v: 'dört gözle beklemek' },
      { k: 'prefer A to B / would rather V', v: 'tercih' },
      { k: 'It is no use / worth + Ving', v: 'faydasız / değer' }
    ],
    tactics: ['Edattan sonra gelen fiil her zaman -ing: interested in doing, good at doing, instead of doing.'],
    traps: ['“to” hem edat hem mastar olabilir: look forward to seeing (edat) vs want to see (mastar).']
  },
  {
    id: 'g-connectors', group: 'grammar', no: 'G8', name: 'Bağlaçlar ve Geçiş İfadeleri', tag: 'en yüksek getiri',
    lead: 'Cloze, cümle tamamlama ve paragraf sorularının ortak anahtarı. Yönü bilirsen cevap mekanik çıkar: zıtlık, sebep, sonuç, ekleme, örnek, koşul, amaç.',
    body: [
      'Dört grubu ayır: (1) cümle bağlaçları (although, because, whereas) — iki cümleciği bağlar, aralarında virgül olabilir; (2) geçiş zarfları (however, therefore, moreover) — nokta veya noktalı virgülden sonra gelir; (3) edatlar (despite, because of, in spite of) — isim alır; (4) kalıplar (not only … but also, both … and, either … or).',
      'En sık tuzak: “despite” ile “although” yer değiştirmek. Despite + isim/Ving, although + tam cümle. “Because of” + isim, “because” + cümle.'
    ],
    patterns: [
      { k: 'although / even though / though', v: '+ cümle, zıtlık' },
      { k: 'despite / in spite of', v: '+ isim veya Ving, zıtlık' },
      { k: 'because / since / as', v: '+ cümle, sebep' },
      { k: 'because of / due to / owing to', v: '+ isim, sebep' },
      { k: 'so that / in order that', v: '+ cümle, amaç' },
      { k: 'whereas / while', v: 'karşılaştırma-zıtlık' }
    ],
    tactics: ['Boşluktan sonra isim varsa edat grubunu, tam cümle varsa bağlaç grubunu seç. Bu tek kural birçok soruyu çözer.'],
    traps: ['“Nevertheless” zıtlık, “therefore” sonuç; ikisi de cümle başında görünür, yönü karıştırmak kolay.']
  },
  {
    id: 'g-prepositions', group: 'grammar', no: 'G9', name: 'Edatlar ve Edat Öbekleri', tag: 'ezber + bağlam',
    lead: 'YDS’de her oturumda 2-4 edat sorusu çıkar. Kural yok, kalıp var: kelimenin edatı birlikte ezberlenir.',
    body: [
      'Fiil + edat: depend on, result in (sonuçlanmak), result from (kaynaklanmak), account for, lead to, cope with, comply with, object to, insist on, apologize for, attribute to. Sıfat + edat: responsible for, capable of, aware of, dependent on, similar to, interested in. İsim + edat: increase in, decrease in, reason for, solution to, effect on, access to.',
      'Bu çiftlerin yönü anlamı belirler: “result in + sonuç”, “result from + sebep”. Sınav bu ikisini sürekli karşılaştırır.'
    ],
    patterns: [
      { k: 'result in / result from', v: 'yol açmak / kaynaklanmak' },
      { k: 'account for', v: 'açıklamak, oluşturmak (oran)' },
      { k: 'be subject to', v: 'tabi olmak' },
      { k: 'in terms of', v: 'açısından' },
      { k: 'on the grounds that', v: 'gerekçesiyle' }
    ],
    tactics: ['Edat sorusunda şıkları cümleye tek tek oku; kulak yabancılığı çoğu zaman doğru cevabı gösterir.'],
    traps: ['“discuss about”, “explain me” gibi Türkçeden taşınan hatalar YDS’de çeldirici olarak kullanılır.']
  },
  {
    id: 'g-adjadv', group: 'grammar', no: 'G10', name: 'Sıfat, Zarf ve Karşılaştırma', tag: 'derecelendirme',
    lead: 'Karşılaştırma yapıları (the more…the more, as…as, much/far + comparative) ve sıfat-zarf ayrımı sık sorulur.',
    body: [
      'Karşılaştırma: much / far / a lot / slightly + comparative (much higher). “As … as” eşitlik, “not as … as” eksiklik. “The more X, the more Y” paralel kademelenme. “Twice as high as”, “three times more than” nicelik.',
      'Sıfat ismi, zarf fiili niteler. “He works hard” (zarf) / “a hard worker” (sıfat). “Hardly” ise “neredeyse hiç” demektir; “hard” ile karıştırılmamalı.'
    ],
    patterns: [
      { k: 'the more …, the more …', v: '…-dıkça … artar' },
      { k: 'far / much + comparative', v: 'çok daha' },
      { k: 'by far the best', v: 'açık ara en iyi' },
      { k: 'no sooner … than', v: '… yapar yapmaz' }
    ],
    tactics: ['“than” görürsen comparative, “as” görürsen positive degree ara.'],
    traps: ['“more better” gibi çift karşılaştırma; “less people” yerine “fewer people”.']
  },
  {
    id: 'g-quant', group: 'grammar', no: 'G11', name: 'Niceleyiciler ve Belirteçler', tag: 'sayılabilirlik',
    lead: 'much/many, few/little, a number of / the number of, each/every/all, both/either/neither. Kural sayılabilir-sayılamaz ayrımına dayanır.',
    body: [
      'Sayılabilir: many, few, a few, number of, each, every, both, several. Sayılamaz: much, little, a little, amount of, a great deal of. “The number of X is” (tekil fiil) / “a number of X are” (çoğul fiil) klasik tuzaktır.',
      '“Each / every” tekil fiil alır: Each of the students has a book. “All / most / some of the” çoğul veya sayılamaz alabilir.'
    ],
    patterns: [
      { k: 'a number of + çoğul + are', v: 'birçok' },
      { k: 'the number of + çoğul + is', v: '… sayısı' },
      { k: 'little / much + sayılamaz', v: 'az / çok' },
      { k: 'few / many + sayılabilir', v: 'az / çok' }
    ],
    tactics: ['Boşluktan sonraki ismin sayılabilir olup olmadığına bak; yarısı elenir.'],
    traps: ['“less” ile “fewer”: sayılabilir çoğulda “fewer”.']
  },
  {
    id: 'g-inversion', group: 'grammar', no: 'G12', name: 'Devrik Yapı, Causative ve Vurgu', tag: 'ileri seviye',
    lead: '“Never have I seen…”, “Not only did he…”, “Had I known…”, “have sth done”. YDS bu yapıları son yıllarda artırdı.',
    body: [
      'Olumsuz/zıtlık zarfları cümle başına gelirse yardımcı fiil özneye göre devrik olur: Never have I seen such a thing. Not only did he refuse, but he also complained. Hardly had we sat down when the phone rang. No sooner had she left than it started to rain.',
      'Causative: have/get + nesne + V3 (bir işi yaptırmak), have + kişi + V (birine yaptırmak), get + kişi + to V, make + kişi + V. “I had my car repaired” ≠ “I repaired my car”.'
    ],
    patterns: [
      { k: 'Never / Rarely / Seldom + aux + S', v: 'devrik' },
      { k: 'Not only + aux + S + V, but also', v: 'devrik' },
      { k: 'Only when / Only if + cümle, aux + S', v: 'devrik ana cümle' },
      { k: 'have sth done', v: 'yaptırtmak' },
      { k: 'It was X that …', v: 'vurgu (cleft)' }
    ],
    tactics: ['Cümle “Never / Hardly / Not only / Only” ile başlıyorsa şıklarda devrik yapı ara.'],
    traps: ['“Hardly … when”, “No sooner … than” eşleşmesi; “than” yerine “when” koymak yanlış.']
  }
];
