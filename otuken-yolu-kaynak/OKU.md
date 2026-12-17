# Ötüken Yolu, kaynak dosyaları

## Klasörler
- `kaynak/menu.css` menünün masaüstü ve mobil düzenini tanımlar. Derleme `kaynak/susleme/ulak.webp` ve `armalar.webp` dosyalarını `masa/` dizinine kopyalar.
- `kaynak/hamle.js` yarmak hareketlerini, tozu ve taşların yerleşme efektlerini yönetir. `kaynak/view3d.js` kartların hareketlerini ve kamera konumunu belirler. Yolun önündeki alanı ayarlamak için aynı dosyadaki `roadBack` konumunu kullan. Sistem hareket azaltma tercihi açıkken taşlar doğrudan son konuma yerleşir.
- Menü ve masa dokusunun özgün çizimleri `kaynak/susleme/ulak.png` ve `kaynak/susleme/deri.png` dosyalarındadır. Üretim istemleri `kaynak/susleme/menu-istemleri.txt` içindedir.
- `kaynak/engine.js`: kurallar, kartlar, yapılar ve jetonlar. Kart adı, maliyeti ve etkisi buradaki `RAW`, `LM` ve `TOK` listelerinden değişir.
- `kaynak/ui.js`: ekran, düğmeler, "Nasıl oynanır?" dışındaki metinler ve oda bağlantısı.
- `kaynak/view3d.js`, `models.js` ve `art.js` 3B masayı, modelleri ve yedek kart çizimlerini içerir.
- `kaynak/harita.js` araziyi, bölge işaretlerini ve yolları oluşturur. `kaynak/yol.js` üstteki ilerleme yolunu, köprüyü ve ödül taşlarını çizer.
- `kaynak/susleme.js` üç kart arkasını, kilimi ve yedi yapı levhasını 3B masaya aktarır. Yapı bilgilerini `engine.js` içindeki `LM` listesinden alır. `kaynak/paneller.css` 3B oyuncu panellerini ve oyuncu ayrıntılarını biçimlendirir.
- `kaynak/susleme/` altındaki PNG dosyaları özgün çizimlerdir. Derleme bunların WebP sürümlerini `masa/susleme.js` içinde toplar. `yapilar.webp` üst sırada Suyab, Ergenekon, Demir Ocakları ve Kağan Otağı, alt sırada Beşbalık, Bin Buda, Çang’an ve yarmak olacak şekilde dört sütunludur. Çizimlerin üretim istemleri aynı dizindeki `istemler.txt` dosyasındadır.
- `kaynak/bozkir.png` ve `kaynak/yol.png` özgün çizimlerdir. Derleme aynı dizindeki `bozkir.webp` ve `yol.webp` dosyalarını kullanır. İstemler her çizimin yanındaki `-istem.txt` dosyasındadır.
- `kaynak/head.html`, `body.html`, `sprites.html`: sayfa, stiller, "Nasıl oynanır?" metni ve simgeler.
- `sunucu/oda.js`: iki ayrı cihazda oynarken odayı tutan Vercel fonksiyonu.
- `veri/`: kart listesi (Excel ve JSON). Oyun bunları okumaz; JSON yalnızca testte karşılaştırma için kullanılır.
- `yayin/`: önizleme görseli, simge ve Vercel ayarı.

## Derleme
Node.js 20 ya da daha yenisi gerekir.

Her iki derleme de kart görsellerini bu klasörün yanındaki `../kart-tasarimlari/onizleme/` klasöründen okur. Her bölümde 23 WebP dosyası bulunur. Kart çizimleri güncellendiğinde önce bu dosyaları yenile.

Yerel oyunun sayfasını ve doku paketlerini bu klasörden güncelleyebilirsin.

    node derle.js --yerel

Üst dizindeki `index.html` dosyasını aç. Oyunu taşırken `masa/` klasörünü ve `three.min.js` dosyasını sayfayla birlikte taşı. Doku paketleri tarayıcıda yerel dosyadan da açılır.

Yayın için tüm siteyi oluşturmak üzere aşağıdaki komutları çalıştır.

    npm install
    npm run derle

Çıkan `site` klasörünü vercel.com/drop sayfasına bırak ve mevcut `otuken-yolu` projesini seç. Aynı ekranda oynamak için `site/index.html` dosyasına çift tıklaman yeterli.

## Test
    npm test
    npx playwright install chromium
    npm run test:oda

Kart listesini değiştirirsen `npm test` orijinal listeyle uyuşmadığını söyler. Değişiklik bilinçliyse `veri/kartlar.json` dosyasını da güncelle.

Site adresin değişirse `derle.js` içindeki `otuken-yolu.vercel.app` adreslerini de değiştir.
