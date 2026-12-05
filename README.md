# Açılış Tuzakları

Satranç çalışmak için açılış tuzakları sitesi. Her tuzağın her hamlesi ayrı bir tahtada gösterilir:

- Kırmızı çerçeve: hatanın yapıldığı hamle
- Yeşil çerçeve: tuzağın sonucu (mat ya da taş kazanma)
- Tahtaya tıklayınca büyük görünüm açılır; ← → tuşlarıyla hamleler arasında gezilir.

## Test modu (`test.html`)

- **Saldırı:** Tuzağı sen kurarsın. Rakip tuzağa düşen hamleleri oynar, sen tuzağın doğru hamlelerini bulursun. Yanlış hamle geri alınır.
- **Savunma (Stockfish):** Rakip tuzağı kurmaya çalışır; hattan çıkınca Stockfish oynar. Tuzağın hatası ya da Stockfish'e göre 1,5 piyondan fazla kaybettiren hamle geri alınır. Tuzak hattının uzunluğu kadar hamle dayanırsan kazanırsın.
- **Serbest:** Rengini seçersin. Rakip, oyun hangi tuzağın hattındaysa onu oynar (birden fazla uyarsa rastgele seçer); hiçbir tuzak uymayınca Stockfish oynar. 15 hamle boyunca mat olmazsan kazanırsın. Tuzağa düşersen hangisi olduğu ve dersi gösterilir; "Geri al" ile tekrar deneyebilirsin.

Tuzaklar `traps.js` dosyasındadır. Yeni tuzak eklemek için listeye bir kayıt ekle (hamleler İngilizce SAN ile yazılır, site Türkçe notasyona çevirir).

Çalıştırmak için `index.html` dosyasını tarayıcıda açman yeterli. Hamle kontrolü için [chess.js](https://github.com/jhlywa/chess.js) (BSD-2) kullanılır, `lib/` klasöründedir. Savunma modunda [Stockfish.js](https://github.com/nmrugg/stockfish.js) 10 (GPL-3) kullanılır, `lib/stockfish/` klasöründedir.
