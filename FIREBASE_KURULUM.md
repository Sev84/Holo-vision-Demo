# SAFE SIGNAL Firebase etiketi

SAFE SIGNAL, mevcut **Holodivision** (`bioalg0co2`) Firebase projesini kullanır; bütün yeni veriler diğer proje verilerinden ayrılarak aşağıdaki yol altında tutulur:

`safeSignal/v1/pilotRecords`

## Gerekli konsol ayarları

1. Firebase Authentication bölümünde **Anonymous** oturum açmayı etkinleştirin.
2. Realtime Database kurallarını, kullanıcı onayından sonra `firebase-realtime-database-rules-proposed.json` dosyasındaki kurallarla değiştirin.
3. Önerilen kurallar eski `renk` düğümünün mevcut herkese açık çalışma biçimini korur; SAFE SIGNAL okuma ve yazmasını ise doğrulanmış anonim oturumla sınırlar.

> Önemli: Veritabanının kökünde şu anda `.read: true` ve `.write: true` tanımlıdır. Firebase izinleri üst düğümden aşağıya yayıldığı için yalnız `safeSignal` altına daha sıkı kural eklemek bu genel izni geri alamaz. Bu nedenle önerilen tam kural dosyası kökteki genel izni kapatır; eski uygulamanın kullandığı `renk` dalına ayrı izin verir.

## Kaydedilen alanlar

- ilçe: yalnız Başakşehir,
- uygulama alanı türü,
- senaryo kodu,
- toplam katılımcı sayısı,
- ön/son doğru davranış sayısı,
- süre aralığı,
- uygulama tarihi,
- sunucu kayıt zamanı.

Ad, e-posta, telefon, öğrenci numarası, kesin koordinat ve cihaz kimliği uygulama veri alanlarına yazılmaz. Firebase Analytics etkinleştirilmez.
