# Ötüken Yolu · Gizlilik ve hesap işlemleri

## Play Console adresleri

- [Gizlilik politikası](https://otuken-yolu.vercel.app/gizlilik.html)
- [Hesap ve ilişkili verileri silme](https://otuken-yolu.vercel.app/hesap-silme.html)
- [Kullanım koşulları](https://otuken-yolu.vercel.app/kullanim-kosullari.html)
- [Gizlilik talep formu](https://otuken-yolu.vercel.app/gizlilik.html#talep)

Metinlerin ana kaynağı `otuken-yolu-kaynak/kaynak/haklar.html`. Web ve Android aynı kaynaktan derlenir. İnternet olmadan uygulama içinden metinler okunur. Form gönderimi ve hesap silme bağlantı gerektirir. Kayıt olurken koşulların 1. sürümüne verilen onay ve tarih kaydedilir. Önceki üyeler adına geriye dönük onay kaydı oluşturulmaz.

## Gelen talepleri takip etme

1. Vercel’de Ötüken Yolu projesinin bağlı özel Blob deposunu aç. Canlı talepler `oyun-v1/gizlilik/` altında, önizleme talepleri `deneme-v1/gizlilik/` altında yer alır. Yalnız yetkili destek görevlileri erişmelidir. Form bildirim e-postası göndermez. Gelen kayıtları düzenli kontrol et.
2. Dosya adı başvuru numarasıdır. Kayıtta başvuru tarihi, yanıt e-postası ve mesaj bulunur. Talep sahibine yazarken başvuru numarasını kullan. Özel dosyaların bağlantılarını herkese açık paylaşma.
3. E-posta tek başına kullanıcı adıyla açılmış hesapta sahiplik kanıtı değildir. Parola isteme. Hesap silme için kişiyi güvenli hesap silme sayfasına yönlendir. Erişim kaybında sahiplik doğrulanmadan hesap verisi paylaşma veya hesap üzerinde işlem yapma.
4. Gerekli yanıt verildikten sonra saklama zorunluluğu yoksa talep dosyasını özel depodan kaldır. Talep yönetimi ve yanıtlar manueldir.

## Silmenin kapsamı

Parola doğrulanır ve hesap yeni girişlere kapatılır. Oturumlar, bildirim hedefleri, sosyal bağlantılar, hesaplı odalar, genel sıralama satırı, kişisel arşiv ve tekrarlar temizlenir. Tamamlanan ortak karşılaşmalarda rakibin sonucu korunur. Oyuncunun kullanıcı adı yerine ayrıldığını belirten bir etiket görünür. Devam eden eşleşmeler puan verilmeden kapatılır. Geçici bağlantı ve ses sinyalleri önbellek süreleri sonunda düşer. Kullanıcı adının tek yönlü özeti, eski kayıtlara başka bir hesabın bağlanmaması için ayrılır.

Sunucu temizliği kesilirse giriş kapalı kalır. Doğrulama özeti ve oturum iptal bilgileri işlemi yeniden başlatmak için geçici olarak tutulur. Kullanıcı aynı ad ve parola ile silme sayfasını yeniden kullanabilir. Kalıcı hesap dosyasını elle kaldırmak kalan verilerin temizliğini engeller. İşlem başarısızlıklarını ve yarım kalan silmeleri takip et.

## Yayın öncesi doğrulama

Ötüken Yolu adı ve iletişim formu kullanıldı. Gerçek veri sorumlusunun kimliği, veri işleme hukuki sebepleri, yurt dışı aktarım şartları, hizmet sağlayıcı saklama süreleri ve destek süreci kesinleştirildiğinde aydınlatma metnini doğrula. [KVKK aydınlatma yükümlülüğü](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-) ve [Google Play kullanıcı verileri politikası](https://support.google.com/googleplay/android-developer/answer/10144311?hl=tr) geçerlidir. Bu sürüm bağımsız bir hukuki uygunluk incelemesinden geçmedi.
