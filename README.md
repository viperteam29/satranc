# Açılış Tuzakları

Satranç çalışmak için açılış tuzakları sitesi. Her tuzağın her hamlesi ayrı bir tahtada gösterilir:

- Kırmızı çerçeve: hatanın yapıldığı hamle
- Yeşil çerçeve: tuzağın sonucu (mat ya da taş kazanma)
- Tahtaya tıklayınca büyük görünüm açılır; ← → tuşlarıyla hamleler arasında gezilir.

Tuzaklar `traps.js` dosyasındadır. Yeni tuzak eklemek için listeye bir kayıt ekle (hamleler İngilizce SAN ile yazılır, site Türkçe notasyona çevirir).

Çalıştırmak için `index.html` dosyasını tarayıcıda açman yeterli. Hamle kontrolü için [chess.js](https://github.com/jhlywa/chess.js) (BSD-2) kullanılır, `lib/` klasöründedir.
