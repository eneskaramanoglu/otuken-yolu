# Ötüken Yolu

682 yılında bozkırda geçen iki kişilik kart ve harita oyunu. Aynı ekranda veya bir oda koduyla iki ayrı cihazda oynanabilir. Sade ve 3B masalar aynı oyun kurallarını kullanır.

## Android deneme sürümü

Android projesi `mobil/` klasöründe. [APK derleme ve telefona kurulum](mobil/README.md) adımlarını izleyebilirsin. Uygulama, web sürümüyle aynı oyun kurallarını ve çevrimiçi sunucuyu kullanır.

## Çevrimiçi hesap

[Oyunu aç](https://otuken-yolu.vercel.app) ve **Profil ve maçlar → Kayıt ol** seçeneğini kullan. Başka bir cihazda aynı kullanıcı adı ve parolayla giriş yap. Profil, başarımlar, maç geçmişi, tekrarlar ve katıldığın turnuvalar hesabınla açılır. E-posta ile parola sıfırlama yoktur.

- Genel sıralamaya iki hesap arasındaki sunucu onaylı karşılaşmalar girer. Geçmişteki yerel maçları profil ekranından isteğe bağlı olarak aktarabilirsin. Bu aktarım genel puanı değiştirmez.
- Turnuva sekmesinden lig oluştur ve 10 karakterli kodu katılımcılara ilet. Herkes kendi hesabından katılsın. Kurucu ligi başlattığında eşleşmeler belirlenir. Masayı açmak için iki oyuncu da kendi fikstüründe aynı karşılaşmayı seçer.
- Oturum açmadan cihazdaki maçlara ve yerel turnuvana devam edebilirsin. Çevrimiçi turnuvalar yeni bir fikstürle başlar.

## Yol ödülleri

İlerlerken ödül aldığın taş kısa süre altın çerçeveyle işaretlenir. 3. adımda 1 yarmak kazanırsın, 6. adımda yedekten bir birlik yerleştirebilirsin, 9. adımda ek tur alırsın ve 12. adımda rakibin bir kalesini yıkabilirsin. Tek hamlede birkaç adım geçersen bildirimde ödülü aldığın adımı görürsün. Oyun günlüğünden de kimin hangi ödülü kullandığına bakabilirsin.

## Boy ittifakları ve yapılar

Bir ittifak gücü kullandığında masada oyuncunun adı, boyun simgesi ve kazanılan fayda kısa süre görünür. Seçim gerektiren güçlerde boyun adını karar çubuğunda da görebilirsin. Geçtiğin seçimler kazanç olarak gösterilmez. Kaçırdığın bildirimler için 3B masada oyuncu paneline dokunarak oyun günlüğünü açabilirsin.

Bir yapı kurduğunda yapı resmiyle birlikte kalenin bölgesi ve o anda aldığın birlik, yarmak veya yol adımı görünür. Seçim isteyen bir etkiyi kullandığında sonucu ayrıca gösterilir. Örneğin Demir Ocakları kurulduğunda 5 yarmak alırsın. Hareket hakkını kullanırsan gittiğin bölgeyi de görürsün.

Maça başlamadan **Nasıl oynanır?** düğmesini, masa açıkken **Kurallar** düğmesini kullan. **Boy ittifakları** sekmesinde her boyun yeşil kartlarını, geldikleri bölümleri ve üç jetonunun etkilerini görebilirsin. **Yapılar** sekmesinde yapıların resimleri, bölgeleri, maliyetleri ve kurulduğunda sağladıkları etkiler bulunur.

## Arkadaşlar ve doğrudan davet

- Hesabına giriş yapıp ana menüde **Arkadaşlar** düğmesini aç. Arkadaşının profilindeki @ ile başlayan kullanıcı adını yaz ve **İstek gönder** düğmesine bas.
- Arkadaşın isteğini kabul edince birbirinizin çevrimiçi, oyunda veya çevrimdışı olduğunu görebilirsiniz. Arkadaşlık ve bekleyen istekler hesabınızla diğer cihazlarda da görünür.
- Tarafını seç ve çevrimiçi arkadaşının yanındaki **Davet et** düğmesine bas. Arkadaşın iki dakika içinde **Katıl** dediğinde özel masa açılır. İkiniz de **Hazırım** dediğinizde oyun başlar. Davetler oyun açıkken ana menüde görünür.
- **Turnuva** sekmesinde kurduğun açık bir turnuvayı aç. **Arkadaşlarını davet et** bölümünde arkadaşının yanındaki **Davet et** düğmesine bas. Bekleyen davetini **Geri çek** ile iptal edebilirsin.
- Arkadaşın **Arkadaşlar** veya **Turnuva** sekmesinde **Katıl** ile kod girmeden turnuvaya girebilir ya da daveti reddedebilir. Çevrimdışı oyuncular da geri döndüklerinde bekleyen davetleri görür. Davet yer ayırmaz. Lig başlayınca veya sekiz oyuncuya ulaşınca davetler kapanır.
- Lig başladıktan sonra **Fikstür** bölümünde kendi eşleşmeni bul. Rakibin arkadaş listendeyse ve menüde çevrimiçiyse **Maça davet et** düğmesine bas. İki dakika içinde fikstürden veya **Arkadaşlar** bölümünden **Katıl** dediğinde aynı turnuva masasında buluşursunuz. Taraflar seçilen maçın sırasına göre belirlenir. İkiniz de **Hazırım** dediğinizde maç başlar.
- Aynı turnuvadaki diğer oyuncuların başlamış maçlarını **Fikstür** bölümündeki **Canlı izle** düğmesiyle takip edebilirsin. İzlerken hamle yapamazsın. Sesli sohbet için mikrofon düğmesinden **Sohbete katıl** seçeneğini kullan. **Fikstüre dön** ile izlemeyi ve sesli sohbeti sonlandırabilirsin.
- Daveti veya arkadaşlık isteğini geri çekebilirsin. Bir arkadaşını listeden çıkarmak için yanındaki **×** düğmesini ve ardından **Çıkar** seçeneğini kullan.

## Yerel oyun

Depoyu indirdikten sonra kökteki `index.html` dosyasını açın. Aynı ekranda oyun için sunucu gerekmez. Görsel ve ses dosyaları için `masa/` klasörü ve `three.min.js` sayfanın yanında kalmalıdır.

## Bilgisayara karşı

Tarafını seç. Her iki taraf için de kurallar, başlangıç kaynakları ve zafer hedefleri aynıdır. Er bazen daha zayıf hamleleri seçer. Tarkan maliyetleri, zincirleri ve yakın tehditleri değerlendirir. Kağan görünen kartlarla rakibin yanıtını ve devam hamlelerini de inceler. Oyun tarzı seçimi rakibin yol, boy, bölge ve ekonomi önceliklerini etkiler. Hesaplar cihazda yapılır. Bilgisayarlı ve aynı ekran maçlarının ayrı devam kayıtları vardır.

## Uygulamalı eğitim

Ana menüde **Uygulamalı eğitim** ile on bağımsız alıştırma açılır. Her adımda vurgulanan kartı veya yapı düğmesini seçip hamleyi kendin yap. Alıştırmalar kayıtlı maçları değiştirmez.

## İki ayrı cihazda

Web sürümünde odanı kur, davet bağlantısını veya QR kodu paylaş. İkiniz de **Hazırım** seçeneğine dokunduğunuzda geri sayım başlar. Sesli sohbete hazırlık sırasında da katılabilirsin. Oyun sırasında bağlantı düğmesinden kısa ifadeler gönder. Açık bir karta ya da bölgeye basılı tutarak rakibine işaret et. Rövanş için rakibinin onayı gerekir. İsterseniz tarafları değiştirebilirsiniz.

Yeni Vercel odalarında sunucu sırayı, sürümü ve her hamleyi aynı oyun motoruyla doğrular. Oda verileri süreli önbellekte saklanır. Eski odalar ve ayrı Cloudflare KV sürümü önceki bağlantı biçimini kullanır.

## Telefona yükleme

Siteyi internet bağlantısıyla aç. **Cihaz ayarları** ekranında çevrimdışı dosyaların hazır olduğunu gördüğünde tarayıcının yükleme veya ana ekrana ekleme seçeneğini kullanabilirsin. Aynı ekran, bilgisayar ve eğitim modları çevrimdışı çalışır. İnternet üzerinden iki cihazla oynama bağlantı gerektirir. Otomatik grafik ayarını değiştirebilir, desteklenen cihazlarda titreşimi veya ekranı açık tutmayı seçebilirsin.

## Hamle önizlemesi

Sıra sendeyken yeşil tik ücretsiz kartları, turkuaz zincir elindeki bir kart sayesinde ücretsiz oynayabileceklerini gösterir. Altın ve kırmızı sayılar toplam yarmak bedelidir. Kırmızı, kesenin yetmediğini belirtir.

Açık bir kart ya da yapı seçip **Önizle** düğmesine dokun. Bölge seçeneklerini karşılaştırabilir, çarpışma sonrası birlikleri ve kese değişimini görebilirsin. Birden fazla karar gerektiren hamlelerde hesap bir sonraki seçime kadar ilerler. Kapalı kartların yalnızca konumları gösterilir.

Oyuncu panellerinde yol, boy ve bölge hedefleri yer alır. Zafere iki adım, bir boy veya bir bölge kaldığında çıkan uyarıyı **Kurallar** ekranından kapatabilirsin.

## Oyun ekranı

Üst çubuktaki dört köşe düğmesi tam ekranı açar ve kapatır. Tarayıcı tam ekrana izin vermezse odak modu ikincil düğmeleri gizler. Yatay telefonda oyuncular ve hamleler masanın sağında yer alır. Ayrıntılar için oyuncu paneline dokunun.

İki cihazda maç bittiğinde her oyuncu kendi sonucunu görür. Aynı ekranda iki tarafın sonucu birlikte gösterilir. **Tahtaya bak** ile son konumu inceleyebilir, **Sonucu gör** ile geri dönebilirsiniz.

## Mikrofon ve sesli sohbet

Ana menüde **Mikrofon** düğmesinden veya masada mikrofonun yanındaki oktan konuşma modunu seçebilirsiniz. Odanın üst çubuğunda mikrofon düğmesine, ardından **Sohbete katıl** seçeneğine dokunun. İlk konuşmada tarayıcı mikrofon izni ister.

Turnuvada her maçın ayrı bir sesli sohbeti vardır. Sohbete katılan oyuncular ve canlı izleyiciler birbirlerini duyabilir. İzlemeye başladığınızda sesli sohbete otomatik katılmazsınız. Mikrofonun yanındaki sayı kendiniz dahil bağlı kişi sayısını gösterir. Ok düğmesiyle katılımcıların rollerini ve konuşanları görebilir, **Sohbetten ayrıl** ile izlemeye sessiz devam edebilirsiniz.

- **Bas konuş** varsayılan moddur. Mikrofon düğmesini veya **V** tuşunu basılı tutarken konuşun. Bırakınca mikrofon kapanır.
- **Tek dokunuş** modunda düğmeye veya **V** tuşuna bir kez basarak mikrofonu açın. Tekrar basarak kapatın. Kırmızı düğme mikrofonun açık olduğunu gösterir.

Tarayıcı mod seçiminizi hatırlar. Her sohbet mikrofon kapalı başlar. Mod değiştirdiğinizde, pencere odağı kaybettiğinde, **Esc** tuşuna bastığınızda veya odadan çıktığınızda mikrofon kapanır. Konuşma sırasında müzik kısılır. Ses doğrudan tarayıcılar arasında WebRTC ile iletilir. Oyun sunucusu ses kaydetmez. Bağlantı bilgileri geçici olarak saklanır. Normal odalarda 90 saniye, turnuva sohbetinde son bağlantı sinyalinden itibaren 20 saniye geçerlidir. Bağlantı kurulurken Cloudflare STUN kullanılır ve diğer katılımcılar IP adresinizi görebilir. HTTPS veya localhost gerekir. Doğrudan bağlantıya izin vermeyen ağlarda ses çalışmayabilir.

`otuken-yolu-kaynak` dizininde bağımlılıkları yükledikten sonra `npm run derle` ve `npm run test:ses` ve `npm run test:lig-ses` ile yapay mikrofon testlerini çalıştırın. Chromium için Playwright kurulumu veya `CHROME_PATH` ortam değişkeni kullanılabilir.

## Harita ve çarpışma

Turkuaz halka Göktürk, kızıl halka Tabgaç varlığını gösterir. Bir tarafın kalesiyle diğerinin birliği aynı bölgedeyse iki rengi birlikte görürsün. 3B masada her bölgede en fazla üç süvari figürü bulunur. Bölge adının yanındaki sayı gerçek birlik sayısıdır.

Çarpışmada iki tarafın kaybı ve kalan birlik sayısı kısa süreyle görünür. 3B masada kamera bölgeye yaklaşır ve sağ kalan birlikler yerleşir. Sade masada çarpışma bölgesinde kılıçlar belirir. Nota düğmesindeki **Hızlı animasyonlar** seçeneği kamera geçişini ve hücumu atlar, diğer hamleleri hızlandırır.

## Müzik ve ses

**Tuğun Peşinde** oyun başlayınca düşük sesle çalar. Bölüm ilerledikçe davullar ve yaylılar güçlenir. Zafer yaklaşınca tempo artar. Nota düğmesinden müzik, efekt ve karşı oyuncunun sesini ayrı ayrı ayarlayabilirsin. Konuşma sırasında müzik ve efektler kısılır. Tercihler bu tarayıcıda saklanır. Müzik sekme arka plana geçtiğinde durur.

## Geliştirme

Node.js 20 veya daha yeni bir sürümle depo kökünden çalıştırın.

```sh
node otuken-yolu-kaynak/derle.js --yerel
node otuken-yolu-kaynak/test/rakip.js
node otuken-yolu-kaynak/test/sahne.js
node otuken-yolu-kaynak/test/strateji.js
node otuken-yolu-kaynak/test/kurallar.js
```

`--yerel` tarayıcı sayfasını ve masa dosyalarını üretir. Oda sunucusunu da derlemek için [kaynak kılavuzuna](otuken-yolu-kaynak/OKU.md) bakın. Müziği yeniden üretmek için FFmpeg kurulu bir ortamda `node otuken-yolu-kaynak/beste.cjs` komutunu, ardından yerel derlemeyi çalıştırın.

## Yayın

Kökteki `index.html`, `oyun.webmanifest`, `oyun-sw.js`, `masa/`, `three.min.js`, `favicon.svg`, `og.jpg`, `api/oda.js` ve `vercel.json` birlikte dağıtılır. İki cihazlı oyun `/api/oda` işlevini kullanır. Mevcut Vercel projesinde önce bir önizleme dağıtımında oda oluşturma ve katılma denenmelidir.

Depoda oyunun kullandığı 69 kartın WebP dosyaları bulunur. Baskı boyutundaki kart arşivi, Excel dosyaları ve önceki ZIP sürümleri yerel çalışma klasöründe tutulur.
