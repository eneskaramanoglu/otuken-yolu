# Ötüken Yolu için gizlilik politikası taslağı

**Yayımlanmamış taslak.** Köşeli parantezli alanlar, destek süreci, saklama süreleri, hizmet sağlayıcıların koşulları ve uygulanacak mevzuat yayıncı tarafından teyit edilmelidir. 0.7.0 sürümünde hesap silme akışı henüz yoktur.

## Ötüken Yolu gizlilik politikası

[Geliştiricinin adı ve iletişim bilgileri] · [Yürürlük tarihi]

Ötüken Yolu’nu hesap açmadan aynı cihazda veya bilgisayara karşı oynayabilirsiniz. Çevrimdışı maçlar, misafir profili, maç geçmişi ve cihaz tercihleri bu cihazda tutulur. Cihazınızın uygulama verilerini temizlemek yerel kayıtları kaldırır. Bu işlem çevrimiçi hesabınızı silmez.

### Çevrimiçi oyun

Hesap açtığınızda kullanıcı adınızı, parolanızı doğrulamaya yarayan tek yönlü özeti ve oturum bilgilerini saklarız. Profilinizi, maç sonuçlarını, hamleleri, tekrarları, arkadaşlık ilişkilerini, davetleri ve turnuva kayıtlarını hesabınızla ilişkilendiririz. Bir yerel maçı hesabınıza aktarırsanız oyuncu adları da aktarılabilir. Hesap açmak için e-posta adresi istemeyiz.

Kullanıcı adınız, profil adınız, çevrimiçi durumunuz ve oyun sonuçlarınız kullandığınız özelliğe göre arkadaşlarınıza, rakiplerinize, turnuva katılımcılarına ve sıralamayı görüntüleyen oyunculara görünebilir. Turnuvada katılımcılar devam eden maçları izleyebilir. Herkese açık ad alanlarına kişisel iletişim bilgilerinizi yazmayın.

Vercel, oyunun çevrimiçi hizmetleri, barındırma, geçici önbellek ve özel veri depolama için kullanılır. Ağ isteklerinde IP adresi ve teknik istek bilgileri işlenebilir. Kötüye kullanımı sınırlamak için bağlantı adresinden oluşturulan bir özet kullanılır. Uygulama ile oyun sunucusu arasındaki trafik HTTPS ile iletilir.

### Mikrofon ve bildirimler

Sesli sohbet isteğe bağlıdır. Mikrofonu etkinleştirdiğinizde sesiniz WebRTC ile sohbetteki diğer oyunculara ve katılan izleyicilere iletilir. Bağlantı kurmak için oyun sunucusu ve Cloudflare STUN hizmeti kullanılır. Bağlantı sırasında ağ adresiniz diğer katılımcılarla ve bağlantı hizmetleriyle paylaşılabilir. Ötüken Yolu sunucusu konuşma sesini kaydetmez. Tek dokunuş modunda yeniden dokunana kadar mikrofon açık kalabilir. Cihaz ayarlarından mikrofon iznini kaldırabilirsiniz.

Telefon bildirimi açarsanız Google Firebase Cloud Messaging ve Firebase Installations cihazınıza bildirim ulaştırmak için uygulama kurulumu ve cihazla ilişkili tanımlayıcıları işler. Sunucu, gönderim adresini, oturumunuzu ve seçtiğiniz bildirim türlerini eşleştirir. Bildirimde davet veya oyuncu bilgileri yer alabilir. Cihaz ayarlarında tüm bildirim seçeneklerini kaldırıp kaydederek bildirimleri kapatabilirsiniz.

### Saklama, silme ve iletişim

Uygulamadaki çevrimiçi oturum için 30 günlük bir geçerlilik süresi kullanılır. Geçici oda önbelleğinin süresi her yazımda 14 gün olarak ayarlanır. Hesaplı maçlar, profil, arkadaşlık, turnuva ve sıralama kayıtları ayrı saklanır. [Bu kayıtların, destek taleplerinin, yedeklerin ve teknik günlüklerin saklama sürelerini belirtin.]

Hesabınızı ve ilişkili verileri silme talebinizi [hesap silme bağlantısı] üzerinden iletebilirsiniz. [Doğrulama yöntemi, tamamlanma süresi, diğer oyunculara ait ortak kayıtların anonimleştirilmesi ve varsa saklanması gereken verilerin gerekçesi ile süresi.] Sorularınız için [destek e-postası] adresine başvurabilirsiniz.

---

## Ayrı web sayfası taslağı · Ötüken Yolu hesap silme

[Geliştirici adı] tarafından sunulan Ötüken Yolu’ndaki hesabınızı silmek için [talep formu veya destek e-postası] üzerinden kullanıcı adınızı belirtin. Uygulamayı tekrar yüklemeniz gerekmez. Parolanızı, oturum kodunuzu veya cihaz bildirim adresinizi e-posta ile göndermeyin.

[Hesap sahipliğinin nasıl kontrol edileceğini ve yanıt süresini açıklayın.] Talep doğrulandıktan sonra [silinecek veriler], [anonimleştirilecek ortak kayıtlar] ve [varsa gerekçe ve süreyle saklanacak veriler] için işlem yapılır. Telefonunuzdaki bağımsız misafir kayıtlarını silmek için cihazınızın uygulama verilerini temizleyebilirsiniz.

### Yayıncı için kabul testi

- Uygulama içinden ve uygulama yüklü olmayan bir tarayıcıdan aynı talep yoluna ulaşılabiliyor.
- Hesap açarken e-posta toplanmadığı için yalnızca kullanıcı adı ve bir e-posta göndermek hesap sahipliğini kanıtlamıyor. Oturumdan doğrulanan istek ve web üzerinden yeniden kimlik doğrulama tasarlanmış.
- Test hesabıyla bütün oturumlar ve bildirim hedefleri iptal edilmiş. Profil, arkadaşlıklar, davetler, sıralama, tekrarlar ve kalıcı oda kayıtları kontrol edilmiş. Ortak maçlar ve fikstürler kişiye tekrar bağlanamıyor.
- Aynı kullanıcı adıyla tekrar kayıt olunduğunda eski kayıtlara erişilemiyor. Destek ekibi işlemi doğrulayıp talep sahibine bildirebiliyor.
