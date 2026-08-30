# SAFE SIGNAL

SAFE SIGNAL, HOLO-VISION takımının Afet QR-Dinasyon çalışmasındaki gerçek QR okuma, beş kamu alanı, mevcut kart/yönerge görselleri ve alan seslerini; afet kaynaklı ikincil riskleri azaltmaya yönelik erişilebilir bir eğitim materyaline dönüştüren web destekli prototiptir.

Ana ürün fiziksel ve basılabilir eğitim kitidir. Web uygulaması QR tanıma, senaryo seçme, davranış sıralama, etkileşimli kitap ve baskı desteği sağlar.

`downloads/SAFE_SIGNAL_Baskiya_Hazir_Calisma_Kitabi.pdf` içindeki 18 sayfalık paket; öğrenci çalışma kitabını, öğretmen uygulama rehberini, isimsiz gözlem formunu ve beş kamu alanına ait kesilebilir kart sayfalarını birlikte içerir.

TJV'nin son üç dönem lise yarı final ve sonuç listelerinden çıkarılan yarışma konumlandırması için [`docs/TJV_Lise_Proje_Karsilastirmasi.md`](docs/TJV_Lise_Proje_Karsilastirmasi.md) dosyasına bakın.

## Tasarım sınırları

- Arduino, akıllı ayakkabı, renk sensörü veya başka bir özel donanım yoktur.
- Canlı konum, yapay zekâ çevre analizi, API anahtarı ve analitik yoktur.
- Rastgele ya da doğrulanmamış tarama/ziyaretçi istatistiği gösterilmez.
- Kamera ve yüklenen QR resmi yalnız tarayıcı içinde işlenir.
- Renk hiçbir zaman tek başına anlam taşımaz; biçim, desen, kısa fiil ve yazılı/sesli açıklamayla birlikte kullanılır.
- Mevcut görseller ve ses dosyaları değiştirilmeden korunur; yeni görsel üretilmez.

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
