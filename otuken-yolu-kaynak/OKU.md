# Ötüken Yolu, kaynak dosyaları

## Kural rehberi

`kaynak/ittifak.js` ve `kaynak/ittifak.css` gerçekleşen ittifak ve yapı etkilerini, ayrıca yol ödüllerini gösterir. Karar kuyruğundaki `boy`, `yapi` ve `odul` bilgileri, etki uygulandığında günlük satırının isteğe bağlı üçüncü alanına aktarılır. Suyab’ın jeton seçimi yapı kaynağını korur. Seçilen jetonun kendi etkileri ve yol ödülleri ayrı değerlendirilir. `yol.js` içindeki `odulTasi`, iki görünüm için de ödül adımını taş konumuna çevirir. Eski iki alanlı satırlar da okunur. `sahne.js` yalnızca yeni satırları bildirir. `test/ittifak.js` bildirimlerin doğru oyuncu için ve gerçek kazanç olduğunda çıktığını da denetler.

`kaynak/kilavuz.js` ve `kaynak/kilavuz.css` ana menüden ve oyun masasından açılan kuralları düzenler. Boylar, yeşil kartlar, jetonlar ve yapı maliyetleri için sabit oyun tanımlarını kullanır. Jeton açıklamalarını değiştirirken `TOK` ile rehberdeki açıklamaları birlikte kontrol et. `node test/ittifak.js` her iki tarafla 18 jetonu, 7 yapıyı ve birleşik etkileri sınar. Bu kontroller `npm test` içinde de çalışır.

## Oyuncu defteri
Ana menüden **Profil ve maçlar** düğmesini aç. Misafir kayıtları bu tarayıcıda kalır. Hesap açan oyuncuların maç geçmişi ve tercihleri sunucuda saklanır. Misafir maçları açık onayla kişisel arşive kopyalanabilir.

### Sunucu ve hesaplar
- `sunucu/hesap.js` hesap, oturum, genel sıralama ve davet kodlu turnuva işlemlerini yürütür. `sunucu/depo.js` projeye bağlı özel Vercel Blob deposuna erişir. Bağlantı değişkenlerini yalnızca sunucu kullanır. Üretim ve deneme verileri ayrı dizinlerdedir.
- Kullanıcı adları çevrimiçi masada ve genel sıralamada görünür. Parola özeti scrypt ile oluşturulur. Cihaza özel oturumlar 30 gün geçerlidir. Çıkış yalnızca o cihazın oturumunu sonlandırır. E-posta kurtarması yoktur.
- Sunucu, iki hesap arasındaki sonucu tek maç kimliğiyle sıralamaya işler. İstemci aktarımları kişisel arşive gider. Tamamlanmayan cihaz yüklemeleri IndexedDB kuyruğunda bekler. Yarım kalan aynı ekran ve bilgisayar maçları oynandığı cihazdan sürdürülür.
- `npm test` ile hesap ve kural testlerini, `npm run derle` sonrasında `npm run test:sunucu` ile oda kontrollerini çalıştır. Derleme sonrasında kökteki `api/oda.js` dosyasını `site/api/oda.js` çıktısıyla eşitle.

### Arkadaşlık ve davetler
`sunucu/arkadas.js` karşılıklı ilişkileri ve kısa süreli oyun davetlerini özel depoda koşullu olarak günceller. İstemci yalnızca kendi isteklerini ve arkadaşlarını alır. Varlık bilgisi geçicidir. Sekmeler ayrı sinyal gönderir ve 40 saniyeyi aşan sinyaller sayılmaz. Son cihaz da ayrıldığında oyuncu çevrimdışı görünür. Liste önbelleği 10 saniyeliktir.

Davet kabul edildiğinde iki koltuk sunucuda hesaplara ayrılır. İki cihazdan aynı anda gelen kabul istekleri aynı özel masayı açar. Hazırlık, maç sonucu, rövanş ve sıralama mevcut oda akışını kullanır. `node test/arkadas.js` bu akışın yetki, eşzamanlılık, süre ve gizlilik kontrollerini çalıştırır.

Turnuva kurucusu, kabul edilmiş arkadaşlık kaydına birden fazla farklı turnuva için davet ekleyebilir. Alıcıya yalnızca davetin kimliği ve turnuva adı iletilir. Sunucu kabul sırasında kodu davetten alır ve kodla katılımın kullandığı üyelik denetimini uygular. Manuel katılım, doluluk, başlatma veya arkadaşlıktan çıkarma ilgili davetleri kapatır. `node test/lig-davet.js` ile bu işlemleri ve son kontenjan yarışını doğrulayabilirsin.

Fikstür daveti normal maç davetinin iki dakikalık süresini ve uygunluk kontrolünü kullanır. Sunucu göndereni ve rakibi maç satırından doğrular. Davet kabulünde ve davet eden masayı açtığında aynı `oyna` işlemi çalışır. Turnuva kodu ve maç sırası sunucudaki davetten alınır. `node test/fikstur-davet.js` tarafları, aynı odaya yeniden girişi ve geçersiz davetleri sınar.

Canlı izleme yalnızca turnuvanın diğer katılımcılarına açıktır. `seyir` işlemi, maç ve üyelik doğrulamasından sonra yalnızca görünür masa bilgisini gönderir. İstemci yaklaşık 1,8 saniyede bir sürümü kontrol eder ve sekme gizliyken durur. Kayıt, oyuncu koltukları, özel seçimler ve ses bağlantısı bu akışa dahil edilmez. `node test/seyir.js` yetki, bilgi gizleme, değişmeyen sürüm ve bitiş kontrollerini çalıştırır.

Turnuvada sesli sohbet ayrı bir `ligSes` işlemiyle ve açık katılım ile başlar. Sunucu, aynı fikstürdeki oyuncuların koltuklarını veya izleyicilerin canlı izleme iznini kontrol eder. Bağlantı bilgisi yalnızca hedef hesaba ve oturuma iletilir. Ses doğrudan katılımcılar arasında taşınır. `npm run test:lig-ses` ile iki oyuncu ve iki izleyiciyi yapay mikrofonlarla sınayabilirsiniz.

### Misafir olarak oyun

- **Profil ve sıralama** aynı ekrandaki iki oyuncuyu adlarına göre gruplar. Bilgisayara karşı ve çevrimiçi maçlarda yalnızca yerel oyuncu sayılır. Eğitim maçları sayılmaz. Sekiz başarım birer unvan açar.
- **Maçlar** bölümünde tür filtresi, karşılaştırmalı özet ve önemli anlara geçiş bulunur. Tekrar, ilk dağıtımı ve onaylanan hamleleri kullanır. Yeni çevrimiçi maçlarda sunucu bu bilgiyi maçın sonunda iki oyuncuya verir. Mikrofon sesi kaydedilmez. Eski yerel kayıtlarda tekrar devam edilen noktada başlar.
- **Turnuva** aynı cihazdaki 2–8 oyuncu için çift devreli lig kurar. Her rakiple iki taraf da oynanır. Galibiyet 3, beraberlik 1, mağlubiyet 0 puan getirir. Puan eşitse galibiyet sayısı karşılaştırılır. İkisi de eşitse şampiyonluk paylaşılır. Yarım kalan her maçın kaydı ayrıdır.
- **Masalar** bölümünde beş temadan ve üç kart arkasından birini seçebilirsin. Görünüm, başarımlar ve lig puanları maç kurallarına etki etmez.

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
    npm run test:dokunma
    npm run test:performans
    npm run test:kurtarma
    npm run test:bildirim

`test:dokunma` dikey ve yatay ekranlarda kart incelemeyi, 3B masada yakınlaştırıp kaydırmayı ve geri dönüşü denetler.

`test:performans` üç grafik profilinde bekleme çizimlerini sayar. Kart geçişindeki ara konumları, sabit masa boyutunu ve titreşim tercihlerini kontrol eder. Fiziksel pil tüketimini ölçmez.

`test:kurtarma` yerel sunucuda iki tarayıcıyla kaybolan istek ve yanıtları, arka plana geçişi, sayfa yeniden açıldığında maçın kurtarılmasını ve bilgisayar rakibinin duraklamasını sınar. `test:ses` yapay mikrofonla bağlantı kesildikten sonra mikrofonun kapalı kaldığını da kontrol eder.

`test:bildirim` ağ kullanmadan sahte Firebase yanıtlarıyla teslimat hedeflerini, izinleri ve süresi dolan kayıtları denetler. Üretimde `bildirimHazir` işlemi FCM doğrulama modunu kullanır. Gerçek cihaza gönderim yapmaz. `sunucu/bildirim.js` içindeki Google Cloud kimlik havuzu yalnızca Vercel'deki bu projenin production ortamına yetkilidir. Takım veya proje adı değişirse Google Cloud sağlayıcısının koşulunu ve hizmet hesabındaki kimlik bağını güncelle.

Kart listesini değiştirirsen `npm test` orijinal listeyle uyuşmadığını söyler. Değişiklik bilinçliyse `veri/kartlar.json` dosyasını da güncelle.

Site adresin değişirse `derle.js` içindeki `otuken-yolu.vercel.app` adreslerini de değiştir.
