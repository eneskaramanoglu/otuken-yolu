# Ötüken Yolu · Google Play yayın dosyası

## 0.7.0 · İç test adayı

İmzalı paket `mobil/cikti/play/Otuken-Yolu-0.7.0.aab`. Paket adı `com.eneskaramanoglu.otukenyolu`, sürüm kodu 7, Android API 26–37 (37 hedef sürüm). Yüklemeden önce paket adını kesinleştir. Play’e gönderilmiş her koddan sonra daha büyük bir sürüm kodu kullan.

| Dosya | Kullanım |
|---|---|
| `cikti/play/*.aab` | Play Console’da iç test sürümüne yüklenir. Telefona doğrudan kurulmaz. |
| `cikti/play/upload.pem` | Açık yükleme sertifikası. Google isterse kullanılabilir. |
| `cikti/play/*-mapping.txt` | İlgili derlemenin hata izlerini çözmek için sürümle birlikte özel arşivde sakla. |
| `cikti/play/magaza/` | 512 × 512 ikon, 1024 × 500 vitrin, altı telefon ve dört tablet ekran görüntüsü. Önce hamle, masa, harita ve kartları göster. |
| [Mağaza metinleri](magaza-tr.md) | Türkçe kısa açıklama, tam açıklama ve ilk sürüm notları. |
| [Gizlilik ve hesap silme taslağı](gizlilik-taslagi.md) | Destek ve veri yönetimi kararları henüz eksik. Bu taslağı olduğu gibi yayımlama. |

### Hesap ve ilk sürüm

1. [Play Console](https://play.google.com/console/signup) kaydında gerçek kişi veya kuruluş bilgilerini kullan. [Kayıt ve doğrulama](https://support.google.com/googleplay/android-developer/answer/6112435?hl=tr) için tek seferlik ücret 25 ABD doları. Yeni kişisel hesapta Android cihaz doğrulamasını tamamla.
2. Geliştirici adını, kamuya açık destek e-postasını, hedef ülkeleri, hedef yaş grubunu ve fiyatlandırmayı belirle. Oyun ve kart kategorisini, Türkçeyi ve uygulama adını seç. Mağaza görselleri, yazı tipleri, ses ve müziğin dağıtım haklarını kontrol et.
3. Play App Signing ile uygulama imza anahtarını Google’ın yönetmesini seç. AAB yerel yükleme anahtarıyla imzalandı. İlk yüklemeyi iç test kanalında yap. Google’ın imzaladığı sürüm debug APK üzerine kurulamayabilir. Yerel misafir kayıtlarını kaybetmemek için ilk testi ayrı cihaz veya Android profiliyle yap.
4. Play’den kurulmuş sürümde gerçek telefonla giriş, ses izinleri, bildirim, uçak modu, yeniden bağlanma, dikey/yatay dönüş ve düşük bellek testi yap. İki test hesabıyla davet, arkadaşlık ve turnuva akışlarını kontrol et. Play’in lansman öncesi raporunu incele.
5. Aşağıdaki politika işlemlerinden sonra [kapalı testi](https://support.google.com/googleplay/android-developer/answer/14151465?hl=tr) başlat. Yeni kişisel hesap için en az 12 kişinin aralıksız 14 gün kapalı teste kayıtlı olması gerekiyor. Katılımcılardan geri bildirim topla ve düzeltilen sorunları kaydet. İç test bu sürenin yerine geçmez. Ardından üretim erişimine başvur. Sürenin dolması otomatik yayın anlamına gelmez.

### Kapalı test ve üretim öncesinde açık işler

- [Gizlilik politikası](https://support.google.com/googleplay/android-developer/answer/10144311?hl=tr) için yayımcı, amaçlar, saklama, silme ve iletişim bilgilerini kesinleştir. Herkese açık, oturum gerektirmeyen HTTPS sayfası yayımla. Bağlantıyı uygulama içine ve mağazaya ekle. Bu projede yeni web sayfalarının dağıtılması için `.vercelignore` listesini de güncelle.
- [Hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111?hl=tr) için uygulamada ve ayrı web adresinde talep başlatma yolunu, doğrulamayı ve verilerin gerçekten silinmesini test et. Çıkış yapmak verileri silmez.
- [Kullanıcı içeriği](https://support.google.com/googleplay/android-developer/answer/9876937?hl=tr) için oyuncu adları, turnuva adları, sesli sohbet ve davetleri kapsayan kuralları kabul ettir. Uygulama içinde şikâyet ve kullanıcı engelleme ekle. Moderasyon sorumlusunu ve işlem sürelerini belirle. Mikrofonu kapatmak tek başına engelleme sağlamaz.
- [Uygulama içeriği](https://support.google.com/googleplay/android-developer/answer/9859455?hl=tr) sayfasında reklam, hedef kitle, içerik derecelendirmesi ve erişim beyanlarını doldur. Savaş tasvirleri ve kullanıcı etkileşimleri dahil gerçek özellikleri bildir. Çocukların hedef kitleye dahil edilip edilmediğini doğrula. İnceleme için kişisel verisiz, süre kısıtı olmayan test hesapları ve İngilizce gezinme adımlarını yalnızca Console’a gir.
- [Veri güvenliği](https://support.google.com/googleplay/android-developer/answer/10787469?hl=tr) için aşağıdaki envanteri hizmet sağlayıcıların gerçek yapılandırmalarıyla karşılaştır. Yeni işlevler eklenince AAB’yi yeni sürüm koduyla tekrar üret ve test et.

### Veri güvenliği çalışma tablosu

| Veri veya işlev | Koddaki kullanım ve kontrol |
|---|---|
| Hesap ve profil | Kullanıcı adı, görünen ad, parola doğrulama özeti, oturum ve tercihler. Hesap ve kimlik doğrulama amaçlı. |
| Etkinlik ve sosyal veriler | Arkadaş ilişkileri, davetler, çevrimiçi durum, maç, tekrar, sıralama ve turnuva kayıtları. Diğer oyunculara görünen alanları ayır. |
| Ses ve ağ | İsteğe bağlı mikrofon, WebRTC ve Cloudflare STUN. Ses akışının diğer kullanıcılara aktarımını, geçici bağlantı bilgilerini ve sağlayıcı kayıtlarını değerlendir. |
| Bildirimler | FCM adresi, kurulum kimliği, teknik cihaz ve uygulama bilgileri. [Firebase beyanını](https://firebase.google.com/docs/android/play-data-disclosure) ve Firebase Installations bağımlılığını kontrol et. |
| Altyapı | Vercel üzerinde özel depolama, önbellek, istek günlükleri ve kötüye kullanım sınırları. Veri saklama, sağlayıcı rolleri ve aktarımları doğrula. |
| Yerel mod | Cihaz üzerinde kalan kayıtlarla oyuncunun sunucuya aktarmayı seçtiği maçları ayrı değerlendir. |

### İmza ve tekrar derleme

Özel yükleme anahtarı `%LOCALAPPDATA%\OtukenSigning\upload.p12`. Parolası aynı klasörde Windows DPAPI ile mevcut kullanıcıya bağlı korunur. Bu iki dosyayı kopyalamak başka bir bilgisayarda kullanılabilecek yedek sağlamaz. Parola ve özel anahtar depoya, mesaja ya da mağaza görsellerine eklenmez.

Windows hesabını değiştirmeden önce şifreli harici diskte yeni, boş bir hedef seç. Örnek komutta sürücü harfini uyarlayıp bağımsız yedek parolasını doğrudan terminalde belirle. Yedeği ve parolayı ayrı güvenli yerlerde sakla.

```powershell
pwsh.exe -NoProfile -File mobil/play.ps1 -Yedek "E:\Otuken-upload-yedek.p12"
```

Windows’ta PowerShell 7, JDK, SDK, yerel Firebase yapılandırması ve [bundletool 1.18.3](https://github.com/google/bundletool/releases/tag/1.18.3) kullanılır. Araç `%LOCALAPPDATA%\OtukenBuild\bundletool-all-1.18.3.jar` konumunda olmalı. Betik dosyanın SHA-256 değerini kontrol eder. Mevcut yükleme anahtarıyla proje kökünde çalıştır.

```powershell
npm.cmd --prefix mobil run play
node mobil/play/tanitim.cjs
```

Tanıtım betiği Playwright Chromium veya CHROME_PATH kullanır. İlk oluşturma seçeneği olan `-IlkAnahtar` bu projede tekrar kullanılmaz. Bir sürümü Play’e göndermeden önce AAB, eşleme dosyası, SHA-256 özeti ve açık sertifikayı birlikte arşivle. Aynı sürümü yeniden derlemek çıktı dosyalarını değiştirir.
