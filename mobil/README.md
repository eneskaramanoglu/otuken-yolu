# Ötüken Yolu · Android 0.4.0

Bu paket telefonda denemek içindir. Android 8.0 veya üzerini ve güncel bir Android System WebView sürümünü kullan. Üç boyutlu masa için cihazın WebGL 2 desteği gerekir. Sade masa da uygulamada bulunur.

## Telefona kurulum

1. `cikti/Otuken-Yolu-0.4.0-debug.apk` dosyasını telefona kopyala ve Dosyalar uygulamasında aç.
2. Android izin isterse yalnız kurulumda kullandığın uygulamaya bu kaynaktan yükleme izni ver. Kurulumdan sonra izni kapatabilirsin.
3. Ötüken Yolu'nu aç. Aynı ekranda veya bilgisayara karşı çevrimdışı oynayabilirsin. Çevrimiçi özellikler için internete bağlan ve hesabınla giriş yap. Mikrofon iznini sesli sohbeti açarken verebilirsin.

Tarayıcıdaki yerel kayıtlar ve oturum telefondaki uygulamaya otomatik aktarılmaz. Aynı imzayla hazırlanan güncellemeleri eski APK'nın üzerine kurabilirsin. Uygulamayı kaldırdığında yalnız cihazda saklanan maçlar silinebilir.

## Dokunmatik kontroller

- Açık bir karta veya yapıya yarım saniye basılı tutarak görselini, etkisini ve sırası gelen oyuncunun maliyetini incele. **Seç** düğmesi hamle seçeneklerini açar. Çevrimiçi maçta bir kartı işaretlemek için **Rakibe göster** düğmesini kullan.
- 3B masada iki parmağını açarak 3 kata kadar yakınlaştır. Yakınlaşınca tek parmakla kaydır. **Sıfırla** ile ilk görünüme dön.
- Üstteki masa menüsünden kurallara, görünümlere ve cihaz ayarlarına ulaşabilirsin. Yatay ekranda hamleler sağda, dikey ekranda altta görünür.
- Android geri tuşu önce açık paneli kapatır, ardından varsa yakınlaştırmayı, seçimi veya tam ekranı kaldırır. Masadayken başka bir işlem yoksa masa menüsünü açar.

## Bağlantı ve yarım kalan maçlar

- Uygulama kapanırsa ana menüde **Maça dön** ile son yarım kalan maçı aç. Bilerek masadan çıktığında bu kısayol kaldırılır. Kayıtlı maçlara mevcut devam düğmelerinden veya oda listesinden de ulaşabilirsin.
- Yerel maçlar cihazda, çevrimiçi maçlar sunucuda tutulur. Hesapla açtığın kayıtlar için aynı hesaba giriş yap. Misafir odasına dönebilmek için uygulamanın verilerini koru.
- Bağlantı kesilince çevrimiçi masada yeni hamle alınmaz. Bağlantı geri geldiğinde sunucu kontrol edilir. Beklemek istemezsen **Şimdi bağlan** düğmesine dokun. Uygulama tamamen kapandıysa kaydedilmemiş bir hamleyi yeniden seçmen gerekebilir.
- Arka planda bilgisayar rakibi ve oda sorguları duraklar. Çevrimiçi rakip kendi sırasında oynamaya devam edebilir. Dönüşte geçerli masa sunucudan kontrol edilir.
- Mikrofon arka plana geçerken kapanır. Bağlantısı kopan sesli sohbet geri geldiğinde konuşmak için mikrofonu kendin aç. Uygulama tamamen kapanmışsa sesli sohbete yeniden katıl.

## Grafikler ve titreşim

Ana ekrandan veya masa menüsünden **Cihaz ayarları** bölümünü aç. Seçimler bu cihazda saklanır.

- **Otomatik** donanıma göre bir profil seçer. Telefonda başlangıç profili Dengeli, sınırlı donanımda Pil tasarrufu olur.
- **Pil tasarrufu** 3B çizimi en fazla 30 kare/sn ile sınırlar. Gölge hesapları ve durağan sahnedeki ortam hareketleri kapanır. Dokunmatik ekranda kart büyütülürken kartın yüzü ayrı bir katmanda hareket eder.
- **Dengeli** ve **Yüksek** hareketlerde 60 kare/sn hedefler. Yüksek daha ayrıntılı gölgeler ve daha yüksek çözünürlük kullanır. Gerçek hız cihaza göre değişir.
- Android güç tasarrufu açıkken veya Android 10 ve üzeri cihazlarda sistem en az orta düzey ısınma bildirdiğinde geçici olarak Pil tasarrufu kullanılır. Bu sırada ekranı açık tutma isteği bırakılır. Koşullar normale dönünce önceki tercihler uygulanır.
- Hamle ve savaş titreşimlerini kart ve yapı seçimlerinden bağımsız açabilirsin. **Titreşimi dene** ayarları değiştirmeden bir deneme yapar. Android sistemindeki dokunsal geri bildirim ayarları geçerlidir.

## Derleme

Node.js 24 veya üzeri, JDK 21, Android SDK Platform 37.0, Build Tools 36.0.0 ve Platform Tools kullanılır. Android Studio'da `mobil/android` klasörü açılabilir. SDK yolunu `ANDROID_HOME`, JDK yolunu `JAVA_HOME` ile belirt. Bu bilgisayarda `%LOCALAPPDATA%\OtukenBuild` altında bulunan proje araçlarını `apk.cjs` otomatik tanır.

Depo kökünden ilk kurulumda çalıştır.

```sh
npm --prefix otuken-yolu-kaynak install
npm --prefix mobil ci
npm --prefix mobil run apk
npm --prefix mobil test
```

Sonraki derlemelerde son iki komut yeterlidir. Android Studio ile çalışırken oyun dosyalarını güncellemek için `npm --prefix mobil run sync` kullan. APK ile SHA-256 özeti `mobil/cikti/` altında oluşturulur. Derleme çıktıları ve imza anahtarları Git'e eklenmez. Bu sürüm yerel Android debug anahtarıyla imzalanır. Mağaza dağıtımı için ayrıca yayın anahtarı ve imzalı AAB hazırlanmalıdır.

## Web ile ortak kod

- `hazirla.cjs` her derlemede web istemcisini yeniden üretir. Sadece masa dosyalarını, oyun sayfasını, Three.js'i ve lisanslarıyla birlikte yerel yazı tiplerini alır. Sunucu kodu pakete girmez.
- Capacitor, dosyaları yerel olarak `https://otuken-yolu.vercel.app` kökeninde sunar. `MainActivity` yalnızca oyun API'sine yapılan `POST /api/oda` isteklerini WebView'ın ağ katmanına bırakır. Böylece mevcut sunucunun oturum çerezleri ve kaynak adresi kontrolleri korunur.
- Web önbelleği uygulamada devreye girmez. Vercel'e yüklenen yeni istemci değişiklikleri telefona yeni APK kurulduğunda gelir.
- Paket kimliği `com.eneskaramanoglu.otukenyolu`. Mağazaya ilk yüklemeden önce kimliği ve imzalama planını kesinleştir.
