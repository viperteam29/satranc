// Açılış tuzakları verisi.
// moves: standart İngilizce SAN (chess.js ile oynatılır), sitede Türkçe notasyona çevrilir.
// blunder: hatanın yapıldığı yarım hamlenin sırası (0'dan başlar).
// side: tuzağı kuran taraf ("white" / "black").
// notes: { yarımHamleSırası: "açıklama" }

var TRAPS = [
  {
    id: "coban-mati",
    name: "Çoban Matı",
    opening: "Şah Piyonu Açılışı",
    side: "white",
    level: "Başlangıç",
    moves: "e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#",
    blunder: 5,
    summary: "Vezir ve fil birlikte f7 karesine saldırır. f7'yi sadece şah koruduğu için savunma yapılmazsa 4 hamlede mat gelir.",
    lesson: "f7 (beyaz için f2) açılışın en zayıf karesidir. Vezir erken çıkıp f7'ye bakıyorsa önce onu savun: 3...g6 veya 3...Ve7.",
    notes: {
      2: "Fil c4'e gelip f7'ye nişan alıyor.",
      4: "Vezir de f7'ye bakıyor: artık iki taş f7'ye saldırıyor, sadece şah savunuyor.",
      5: "HATA! At vezire saldırıyor ama f7'yi savunmuyor; beyaz önce mat eder. 3...g6 ya da 3...Ve7 oynanmalıydı.",
      6: "Mat! Vezir f7'de filin koruması altında; şah onu alamıyor."
    }
  },
  {
    id: "aptal-mati",
    name: "Aptal Matı",
    opening: "Bird / Barnes Açılışı",
    side: "black",
    level: "Başlangıç",
    moves: "f3 e5 g4 Qh4#",
    blunder: 2,
    summary: "Satrançtaki en hızlı mat. Beyaz f ve g piyonlarını oynayınca e1–h4 diyagonali açılır ve siyah vezir tek hamlede mat eder.",
    lesson: "Açılışta şahın önündeki f ve g piyonlarını gereksiz yere oynama; şahın diyagonallerini açarsın.",
    notes: {
      0: "Zayıf bir hamle: şahın h4–e1 diyagonali açılmaya başladı.",
      2: "HATA! Diyagonal tamamen açıldı ve hiçbir taş araya giremiyor.",
      3: "Mat! Şahın kaçacak karesi yok, araya da taş giremiyor."
    }
  },
  {
    id: "legal-tuzagi",
    name: "Légal Tuzağı",
    opening: "Philidor Savunması",
    side: "white",
    level: "Başlangıç",
    moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
    blunder: 9,
    summary: "Beyaz, açmazdaki atı oynatıp veziri feda eder. Siyah veziri alırsa küçük taşlarla mat gelir.",
    lesson: "Açmaz her zaman gerçek değildir. Rakip veziri 'bedava' veriyorsa önce şahına ne olacağını hesapla.",
    notes: {
      5: "Fil f3'teki atı vezire açmaza alıyor.",
      7: "Yavaş bir hamle; siyah gelişimini geride bırakıyor.",
      8: "Vezir feda! At açmazda gibi görünüyor ama oynuyor.",
      9: "HATA! Veziri almak mata götürür. 5...dxe5 6.Vxg4 ile siyah sadece bir piyon kaybederdi.",
      10: "Şah! Şah e7'ye gitmek zorunda.",
      12: "Mat! Üç küçük taş (iki at ve fil) şahı kapattı."
    }
  },
  {
    id: "blackburne-shilling",
    name: "Blackburne Shilling Gambiti",
    opening: "İtalyan Oyunu",
    side: "black",
    level: "Başlangıç",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#",
    blunder: 6,
    summary: "Siyah garip görünen 3...Ad4 ile e5 piyonunu bedavaya verir. Beyaz açgözlülükle piyonu ve f7'yi alırsa siyah vezir g2 ve e4'ü yutar, at boğmaca mat yapar.",
    lesson: "Bedava görünen piyon her zaman bedava değildir. Rakip bir piyonu savunmasız bırakıyorsa sebebini sor. Burada 4.Axd4 ya da 4.O-O iyidir.",
    notes: {
      5: "Tuhaf görünen hamle: e5 piyonu artık korumasız.",
      6: "HATA! Piyonu almak doğal ama siyahın planına düşüyor. 4.Axd4 ya da 4.O-O oynanmalıydı.",
      7: "Vezir hem e5'teki ata hem g2'ye saldırıyor.",
      8: "Vezir ve kaleye çatal gibi görünüyor ama g2 düşecek.",
      9: "Vezir g2'yi alıp h1'deki kaleye saldırıyor.",
      11: "Şah! Fil araya girmek zorunda.",
      13: "Mat! e2'deki fil açmazda olduğu için atı alamıyor."
    }
  },
  {
    id: "petrov-tuzagi",
    name: "Petrov Vezir Tuzağı",
    opening: "Petrov Savunması",
    side: "white",
    level: "Başlangıç",
    moves: "e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+",
    blunder: 7,
    summary: "Petrov'da simetriyi bozmayan 3...Axe4 hatalıdır. Beyaz vezir e-hattına gelir ve siyah at geri çekilirse açarak şah ile vezir kazanılır.",
    lesson: "Petrov'da 3.Axe5'ten sonra önce 3...d6 ile atı kovala, sonra e4'ü al. Açık hatta şah varken hatta duran taşına dikkat et.",
    notes: {
      5: "İlk hata: simetriyi sürdürmek kötü. 3...d6 doğruydu.",
      6: "Vezir e-hattından siyah şaha ve e4'teki ata bakıyor.",
      7: "HATA! At çekilince e-hattı açılıyor. 4...Ve7 ile vezir kaybı önlenirdi (yine de piyon kayıp).",
      8: "Açarak şah! At d8'deki veziri vuruyor ve siyah şahtan kurtulmak zorunda. Vezir gider."
    }
  },
  {
    id: "caro-kann-bogmaca",
    name: "Caro-Kann Boğmaca Matı",
    opening: "Caro-Kann Savunması",
    side: "white",
    level: "Başlangıç",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#",
    blunder: 9,
    summary: "Beyaz vezir e2'de e7 piyonunu şaha açmaza alır. Siyah g8'deki atı f6'ya getirirse e4'teki at d6'ya sıçrayıp boğmaca mat yapar.",
    lesson: "Şahının önündeki piyon açmazdaysa o piyon savunma yapamaz. Bu sistemde 5...Agf6 değil 5...Adf6 oynanır.",
    notes: {
      8: "Sinsi hamle: vezir e-hattına geliyor, e7 piyonu açmaza girdi.",
      9: "HATA! Doğal gelişim gibi görünüyor ama d6 karesini kimse koruyamıyor. 5...Adf6 oynanmalıydı.",
      10: "Boğmaca mat! e7 piyonu açmazda, şahın etrafı kendi taşlarıyla dolu."
    }
  },
  {
    id: "fil-kapani-nuh",
    name: "Nuh'un Gemisi Tuzağı",
    opening: "İspanyol Açılışı",
    side: "black",
    level: "Orta",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4",
    blunder: 14,
    summary: "Siyah a6–b5–c5–c4 piyon zinciriyle b3'teki beyaz fili hapseder. Beyaz d4'ü vezirle alırsa vezire tempo kazanılarak fil yakalanır.",
    lesson: "İspanyol'da filin geri çekilme yollarını takip et. 8.Vxd4 yerine 8.c3 ya da 8.Fd5 ile fil kurtarılır.",
    notes: {
      9: "Fili geri çekmeye zorluyor.",
      11: "Ata saldırıp piyonları değişiyor.",
      14: "HATA! Vezir d4'ü alıyor ama c5 ile tempo kazanılacak.",
      15: "Vezire saldırı; ardından c4 tehdidi.",
      17: "Fil vezire saldırıyor.",
      21: "Fil kapana kısıldı! a6–b5–c4 piyonları onu hapsediyor; beyaz fil karşılığında birkaç piyon alabilir ama bir taş kaybeder."
    }
  },
  {
    id: "fishing-pole",
    name: "Olta Tuzağı (Fishing Pole)",
    opening: "İspanyol Açılışı, Berlin",
    side: "black",
    level: "Orta",
    moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Nxe5 Qh4 f3 g3 Nxc6 Qh2#",
    blunder: 10,
    summary: "Siyah atını g4'e 'olta' gibi atar. Beyaz h3 ve hxg4 ile atı alırsa h-hattı açılır, vezir h4'e gelir ve h2'de mat kaçınılmaz olur.",
    lesson: "Rakip bir taşı korumasız bırakıp yanındaki piyonu da öne sürüyorsa açılacak hatta dikkat et. 6.hxg4 yerine 6.d3 gibi sakin bir hamle oynanmalı; atı almak h-hattını açar.",
    notes: {
      7: "Olta atıldı: at g4'te ve h3 ile kovalanmaya davet ediyor.",
      9: "Siyah atı korumuyor, h piyonunu öne sürüyor!",
      10: "HATA! Atı almak h-hattını açıyor.",
      11: "Piyon g4'te; h-hattında siyah kale ve vezir için yol açıldı.",
      13: "Vezir h-hattına geldi: Vh1# ve Vh2# tehdit ediliyor.",
      15: "g3 piyonu f2'yi kontrol ediyor; şahın kaçış karesi kalmadı.",
      17: "Mat! Vezir g3 piyonu tarafından korunuyor."
    }
  },
  {
    id: "siberian-trap",
    name: "Sibirya Tuzağı",
    opening: "Sicilya, Smith-Morra Gambiti",
    side: "black",
    level: "Orta",
    moves: "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4",
    blunder: 16,
    summary: "Smith-Morra'da siyah atını g4'e getirip h2'ye Vh2# tehdidi kurar. Beyaz h3 ile atı kovalarsa 9...Ad4 vezire saldırır ve mat tehdidi nedeniyle vezir kaybedilir.",
    lesson: "Bir tehdidi karşılarken rakibin yeni tehditlerini de kontrol et. 9.h3 yerine 9.g3 ya da 9.Fd2 oynanır.",
    notes: {
      11: "Vezir c7'den h2'ye kadar uzanan diyagonalde.",
      15: "At g4'e gelerek h2'ye ikinci saldıranı ekliyor: Vh2# tehdidi.",
      16: "HATA! Atı kovalamak mantıklı görünüyor ama...",
      17: "At vezire saldırıyor. Vezir kaçarsa Vh2# gelir; beyaz veziri vermek zorunda."
    }
  },
  {
    id: "elephant-trap",
    name: "Fil Tuzağı (Elephant Trap)",
    opening: "Vezir Gambiti Reddi",
    side: "black",
    level: "Orta",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8",
    blunder: 10,
    summary: "Beyaz f6'daki atın açmazda olduğunu düşünüp d5'i alır. Ama açmaz sahtedir: siyah veziri verir, ardından Fb4+ ile vezir geri gelir ve siyah bir taş önde kalır.",
    lesson: "Açmazdaki taşı kazanmaya çalışmadan önce rakibin ara şah hamlelerini (burada Fb4+) kontrol et.",
    notes: {
      7: "At d7'ye geliyor; f6'daki atı destekliyor ve tuzağı hazırlıyor.",
      10: "HATA! At d5'i alıyor; f6'daki at 'açmazda' sanılıyor.",
      11: "Siyah veziri bırakıyor!",
      12: "Beyaz veziri aldı ama...",
      13: "Ara şah! Fil şah çekiyor.",
      15: "Siyah veziri geri aldı.",
      17: "Sonuç: siyah bir taş (at) fazlasıyla kazanan durumda."
    }
  },
  {
    id: "lasker-trap",
    name: "Lasker Tuzağı",
    opening: "Albin Karşı Gambiti",
    side: "black",
    level: "Orta",
    moves: "d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+ Rxg1 Bg4+",
    blunder: 6,
    summary: "Albin'de siyahın d4 piyonu beyazın içine kadar ilerler. Beyaz e3 ile piyonu almaya çalışırsa piyon f2'yi alıp g1'de ata terfi eder ve fil şişlemesiyle vezir kazanılır.",
    lesson: "Albin'de 4.e3? hatadır; 4.Af3 oynanır. İleri piyonlar terfi karesine yaklaştıkça tehlikeli hale gelir.",
    notes: {
      6: "HATA! d4 piyonunu almaya çalışıyor ama zamanlama yanlış.",
      7: "Şah! Fil beyazı rahatsız ediyor.",
      9: "Piyon e3'ü aldı; f2'ye saldırıyor.",
      11: "Piyon şah çekerek f2'yi aldı.",
      12: "Şah e2'ye gitmek zorunda (7.Şxf2 Vxd1 vezir kaybeder).",
      13: "Ata terfi, şah çekerek! Vezire terfi şah çekmezdi.",
      15: "Şiş! Fil şaha şah çekiyor; şah kaçınca d1'deki vezir düşer."
    }
  },
  {
    id: "englund-trap",
    name: "Englund Gambiti Tuzağı",
    opening: "Englund Gambiti",
    side: "black",
    level: "Orta",
    moves: "d4 e5 dxe5 Qe7 Nf3 Nc6 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#",
    blunder: 10,
    summary: "Siyah b2 piyonunu alır. Beyaz Fc3 ile vezire saldırıp kazandığını düşünürse fil açmazı ve Vc1 matı gelir.",
    lesson: "Vezir rakip kampındayken ilk sıranın zayıflığını unutma. 6.Fc3 yerine 6.Ac3 doğrudur.",
    notes: {
      7: "Şah! Hem şah çekiyor hem b2 piyonuna saldırıyor.",
      9: "Vezir b2'yi aldı; a1 kalesi tehdit altında.",
      10: "HATA! Vezire saldırıyor ama c3 filini savunmasız bırakıyor.",
      11: "Fil c3'teki fili açmaza alıyor (arkasında e1'deki şah var).",
      12: "Beyaz fili korumaya çalışıyor.",
      15: "Mat! Vezir c1'de; şahın kaçacak karesi yok."
    }
  },
  {
    id: "kieninger-trap",
    name: "Kieninger Tuzağı",
    opening: "Budapeşte Gambiti",
    side: "black",
    level: "Orta",
    moves: "d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Nc6 Bf4 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4 Nd3#",
    blunder: 14,
    summary: "Budapeşte'de siyah vezir e-hattına gelir ve e2 piyonunu açmaza alır. Beyaz b4'teki fili alırsa at d3'e sıçrayıp boğmaca mat yapar.",
    lesson: "Açmazdaki piyon kare koruyamaz. 8.axb4 yerine 8.e3 oynanırsa beyaz iyi durumdadır.",
    notes: {
      11: "Vezir e-hattında; e2 piyonu şaha açmaza alınmak üzere.",
      13: "At e5 piyonunu geri alıyor; artık e2 piyonu açmazda.",
      14: "HATA! Fili almak doğal ama d3 karesi savunmasız.",
      15: "Boğmaca mat! e2 piyonu açmazda olduğu için atı alamıyor."
    }
  }
];

if (typeof module !== "undefined") module.exports = TRAPS;
