# SAFE SIGNAL

SAFE SIGNAL, HOLO-VISION takımının Afet QR-Dinasyon çalışmasındaki gerçek QR okuma, beş kamu alanı, mevcut kart/yönerge görselleri ve alan seslerini; kamu alanlarında afet riskini tanımaya, erişilebilir sinyali anlamaya ve doğru davranışı uygulamaya yönelik bir eğitim materyaline dönüştüren web destekli prototiptir.

## Lise düzeyi ve yarışma konumlandırması

- **Geliştiren grup:** Lise öğrencileri.
- **İlk pilot:** Kayaşehir'de okul ve okul çevresindeki bir durak; 9–12. sınıf akran grubu.
- **Başvuru ürünü:** Basılı saha ve akran eğitimi kiti. Web ve QR; dijital oyun ya da teknoloji ürünü olarak değil, sesli yönerge, erişilebilir içerik, yazdırma ve uygulama desteği olarak kullanılır.
- **Öğrenci çalışması:** Yerel risk yürüyüşü, kart üretimi, akran uygulaması, isimsiz ön–son ölçüm ve materyal iyileştirme.
- **Başarı göstergeleri:** Doğru ilk davranış, doğru kart sırası, gerekçe puanı ve tamamlama süresi. Pilot yapılmadan sonuç yüzdesi yazılmaz.

TJV'nin dört eşit değerlendirme alanı şu karşılıklarla ele alınır: yerel risk için okul–durak pilotu; özgünlük için anlama teyidi ve erişilebilir çoklu işaret dili; öğrenme için oyunlaştırma ve akran paylaşımı; yaygınlaştırma için düşük maliyetli, basılabilir ve çevrimdışı kit.

Ana ürün fiziksel ve basılabilir eğitim kitidir. Web uygulaması dört aşamalı öğrenme rotasını destekler:

1. **Riski Tanı:** Tehlike, maruziyet, zarar görebilirlik ve kapasiteyi gerekçeli olarak değerlendirir.
2. **Sinyali Anla:** Renk, biçim, desen, piktogram, kısa metin ve sesi birlikte kullanır.
3. **Eyleme Dönüştür:** Davranış kartlarını sıralatır, gerekçe ve akran doğrulaması ister.
4. **Paylaş ve Uygula:** Etkileşimli kitap, yerel risk eylem kartı ve baskı desteği sağlar.

Yarışma kitinde yeni SAFE SIGNAL kart kimlikleri ve içerikleri kullanılacaktır. 2024 Afet QR-Dinasyon bağlantılarının tanınması yalnız geliştirme arşivindeki kartlarla geriye uyumluluk içindir. Önceki render, kart ve yönerge görselleri yeni proje sonucu olarak sunulmaz; SAFE SIGNAL'in özgün çıktıları yeni eğitim yöntemi, fiziksel kit, anlama teyidi, ölçme rubriği ve yeni pilot verileridir.

`downloads/SAFE_SIGNAL_Baskiya_Hazir_Calisma_Kitabi.pdf` içindeki 20 sayfalık paket; riskin dört bileşenini, yerel risk eylem formunu, öğrenci çalışma kitabını, öğretmen uygulama rehberini, isimsiz gözlem formunu ve beş kamu alanına ait kesilebilir kart sayfalarını birlikte içerir.

Webdeki `(tehlike × maruziyet × zarar görebilirlik) / kapasite` işlemi yalnız sınıf içi karşılaştırma ve gerekçelendirme modelidir. Resmî risk puanı, saha güvenlik değerlendirmesi veya afet tahmini değildir.

TJV'nin son üç dönem lise yarı final ve sonuç listelerinden çıkarılan yarışma konumlandırması için [`docs/TJV_Lise_Proje_Karsilastirmasi.md`](docs/TJV_Lise_Proje_Karsilastirmasi.md) dosyasına bakın.

## Tasarım sınırları

- Arduino, akıllı ayakkabı, renk sensörü veya başka bir özel donanım yoktur.
- Canlı GPS, yapay zekâ çevre analizi, kullanıcıdan API anahtarı alma ve Firebase Analytics yoktur.
- Firebase'e yalnız uygulayıcının onayladığı toplu pilot sonucu yazılır; ad, iletişim bilgisi, kesin koordinat ve cihaz kimliği kaydedilmez.
- Rastgele ya da doğrulanmamış tarama/ziyaretçi istatistiği gösterilmez.
- Kamera ve yüklenen QR resmi yalnız tarayıcı içinde işlenir.
- Renk hiçbir zaman tek başına anlam taşımaz; biçim, desen, kısa fiil ve yazılı/sesli açıklamayla birlikte kullanılır.
- Mevcut görseller ve ses dosyaları değiştirilmeden korunur; yeni görsel üretilmez.

## Firebase veri dalı

Web uygulaması mevcut **Holodivision** Firebase projesine bağlanır. SAFE SIGNAL verileri eski `renk` düğümünden ayrılarak yalnız şu yol altında tutulur:

`safeSignal/v1/pilotRecords`

Kaydedilen veri; yaklaşık alan türü, senaryo kodu, katılımcı sayısı, ön/son doğru davranış sayısı, süre aralığı ve uygulama tarihinden oluşur. Konum dağılımı toplam katılımcı sayısı 10'a ulaşmadan gösterilmez. Kurulum ve önerilen güvenlik kuralları için [`FIREBASE_KURULUM.md`](FIREBASE_KURULUM.md) dosyasına bakın.

## Tanınan QR içerikleri

Uygulama aşağıdaki içerikleri beş iç senaryoya eşler:

- Eski `scanqr.to` bağlantıları
- `DURAK`, `HASTANE`, `OKUL`, `PARK`, `TICARI`
- `SS-DURAK`, `SS-HASTANE`, `SS-OKUL`, `SS-PARK`, `SS-TICARI`
- `SAFE-SIGNAL:DURAK`, `SAFE-SIGNAL:HASTANE`, `SAFE-SIGNAL:OKUL`, `SAFE-SIGNAL:PARK`, `SAFE-SIGNAL:TICARI`

## Yerel önizleme

Kamera erişimi için `localhost` veya HTTPS gerekir.

```bash
python3 -m http.server 8080
```

Ardından `http://localhost:8080` adresini açın.

## Proje sınırı

Bu eğitim materyali resmî afet uyarılarının, kurum tahliye planlarının veya yetkili personel talimatlarının yerini tutmaz.
