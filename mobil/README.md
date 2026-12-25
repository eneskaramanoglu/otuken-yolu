# Ötüken Yolu · Android 0.1.0

Bu paket telefonda denemek içindir. Android 8.0 veya üzerini ve güncel bir Android System WebView sürümünü kullan. Üç boyutlu masa için cihazın WebGL 2 desteği gerekir. Sade masa da uygulamada bulunur.

## Telefona kurulum

1. `cikti/Otuken-Yolu-0.1.0-debug.apk` dosyasını telefona kopyala ve Dosyalar uygulamasında aç.
2. Android izin isterse yalnız kurulumda kullandığın uygulamaya bu kaynaktan yükleme izni ver. Kurulumdan sonra izni kapatabilirsin.
3. Ötüken Yolu'nu aç. Aynı ekranda veya bilgisayara karşı çevrimdışı oynayabilirsin. Çevrimiçi özellikler için internete bağlan ve hesabınla giriş yap. Mikrofon iznini sesli sohbeti açarken verebilirsin.

Tarayıcıdaki yerel kayıtlar ve oturum telefondaki uygulamaya otomatik aktarılmaz. Aynı imzayla hazırlanan güncellemeleri eski APK'nın üzerine kurabilirsin. Uygulamayı kaldırdığında yalnız cihazda saklanan maçlar silinebilir.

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
