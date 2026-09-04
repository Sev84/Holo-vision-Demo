#!/usr/bin/env python3
"""Build the print-ready SAFE SIGNAL student/teacher workbook.

The workbook deliberately reuses the original HOLO-VISION / QR-Dinasyon
renders and cards.  The new vector elements are functional learning cards,
not replacement project renders.
"""

from __future__ import annotations

import os
from pathlib import Path

from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "downloads" / "SAFE_SIGNAL_Baskiya_Hazir_Calisma_Kitabi.pdf"
W, H = A4

NAVY = colors.HexColor("#0C1B33")
INK = colors.HexColor("#172033")
MUTED = colors.HexColor("#526174")
PAPER = colors.HexColor("#F7F4EC")
PALE = colors.HexColor("#EAF0F6")
YELLOW = colors.HexColor("#F4C542")
RED = colors.HexColor("#B4232C")
BLUE = colors.HexColor("#145DA0")
GREEN = colors.HexColor("#257A3E")
WHITE = colors.white


SCENARIOS = [
    {
        "id": "DURAK",
        "manual": "SS-DURAK",
        "title": "Otobüs Durağı",
        "subtitle": "Deprem sonrası hasarlı durak",
        "image": "DURAK.png",
        "risk": "Çatlamış cam, eğilmiş levha ve kalabalığın taşıt yoluna yönelmesi.",
        "steps": [
            ("FARK ET", "Hasarlı camı ve eğik direği fark et."),
            ("YAKLAŞMA", "Hasarlı durağa ve taşıt yoluna yaklaşma."),
            ("UZAKLAŞ", "Yapılardan uzak güvenli noktaya geç; yetkiliye bildir."),
            ("GÜVENDE KAL", "Resmî yönlendirmeyi güvenli noktada bekle."),
        ],
        "audio": (
            "Depremden sonra durağın camı çatlamış ve levhası eğilmiştir. "
            "Durağa yaklaşma, taşıt yoluna çıkma. Çevredeki yapılardan uzak "
            "güvenli noktaya geç ve durumu yetkili kişiye bildir."
        ),
        "question": "Artçı sarsıntıdan sonra çatlak cam gördün. İlk iki doğru kararın nedir?",
        "answer": "Hasarı fark etmek; durağa ve taşıt yoluna yaklaşmamak.",
    },
    {
        "id": "HASTANE",
        "manual": "SS-HASTANE",
        "title": "Hastane",
        "subtitle": "Deprem sonrası kapanan koridor",
        "image": "HASTANE.png",
        "risk": "Düşen parça veya devrilen ekipman nedeniyle kapanan koridor.",
        "steps": [
            ("FARK ET", "Hasarlı veya kapatılmış koridoru fark et."),
            ("GİRME", "Bariyeri geçme; ekipmanı kendin kaldırma."),
            ("İZLE", "Personelin gösterdiği güvenli alternatif rotayı izle."),
            ("BEKLE", "Belirlenen güvenli alanda personel talimatını bekle."),
        ],
        "audio": (
            "Depremden sonra hastane koridoru hasar nedeniyle kapatılmıştır. "
            "Bariyeri geçme ve düşen ekipmanı kaldırmaya çalışma. Hastane "
            "personeline bilgi ver ve gösterilen alternatif rotayı izle."
        ),
        "question": "İşaretli yol kapalıysa ne yaparsın?",
        "answer": "Hasarlı alana girmeden personele bildirir ve gösterilen alternatif rotayı izlerim.",
    },
    {
        "id": "OKUL",
        "manual": "SS-OKUL",
        "title": "Okul",
        "subtitle": "Artçı sarsıntı ve yeniden giriş",
        "image": "OKUL.png",
        "risk": "Devrilmiş dolaplar, düşebilecek malzemeler ve kapanan geçit.",
        "steps": [
            ("FARK ET", "Hasarlı geçidi ve düşme riskini fark et."),
            ("GERİ DÖNME", "Eşya almak için binaya girme."),
            ("İZLE", "Öğretmenle birlikte güvenli alternatif rotayı izle."),
            ("TOPLAN", "Toplanma alanında yoklama ve talimat için kal."),
        ],
        "audio": (
            "Artçı sarsıntıdan sonra okul geçidinde devrilmiş malzemeler vardır. "
            "Eşya almak için binaya geri dönme. Öğretmenin gösterdiği güvenli "
            "rotayı izle ve toplanma alanına geç."
        ),
        "question": "Arkadaşın telefonunu almak için binaya dönmek istiyor. Ne söylersin?",
        "answer": "Yetkili izin vermeden hasarlı binaya geri dönülmez.",
    },
    {
        "id": "PARK",
        "manual": "SS-PARK",
        "title": "Park",
        "subtitle": "Şiddetli yağış ve ani su yükselmesi",
        "image": "PARK.png",
        "risk": "Alt geçit veya çukur alanda yükselen su; düşme ve mahsur kalma.",
        "steps": [
            ("FARK ET", "Yükselen suyu, uyarıyı ve kapanan yolu fark et."),
            ("SUYA GİRME", "Su basmış yolu veya alt geçidi kullanma."),
            ("YÜKSEĞE GEÇ", "Sudan uzak, işaretli yüksek güvenli rotaya yönel."),
            ("BEKLE", "Güvenli alanda resmî duyuruyu takip et."),
        ],
        "audio": (
            "Şiddetli yağıştan sonra parkın alt bölümünde su hızla yükselmektedir. "
            "Suya girme ve su basmış yolu geçmeye çalışma. Sudan uzaklaşarak "
            "işaretli yüksek güvenli alana yönel."
        ),
        "question": "Her zamanki çıkış suyla kaplandı. Hangi yolu seçersin, neden?",
        "answer": "İşaretli yüksek rotayı seçerim; su basmış yola girmem.",
    },
    {
        "id": "TICARI",
        "manual": "SS-TICARI",
        "title": "Ticari Alan",
        "subtitle": "Deprem sonrası duman ve kalabalık",
        "image": "TİCARİ.png",
        "risk": "Duman, kırık cam, devrilmiş raf ve kalabalıkta yanlış yönelme.",
        "steps": [
            ("FARK ET", "Alarmı, dumanı, kırık camı ve kapalı geçidi fark et."),
            ("GERİ DÖNME", "Asansörü kullanma; eşya almak için geri dönme."),
            ("TAHLİYE OL", "Kullanılabilir işaretli çıkışı ve görevliyi izle."),
            ("TOPLAN", "Belirlenen dış güvenli alanda kal."),
        ],
        "audio": (
            "Deprem sonrasında ticari alanda duman ve kırık cam vardır. Asansörü "
            "kullanma ve eşya almak için geri dönme. Kullanılabilir işaretli çıkışı, "
            "görevli yönlendirmesine uyarak ve itmeden izle."
        ),
        "question": "Duman nedeniyle kullandığın çıkış kapatılmışsa ne yaparsın?",
        "answer": "Kapalı geçide yönelmeden görevlinin gösterdiği kullanılabilir çıkışı izlerim.",
    },
]


def font_setup() -> None:
    regular = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    if not (os.path.exists(regular) and os.path.exists(bold)):
        raise FileNotFoundError("DejaVu Sans fonts are required")
    pdfmetrics.registerFont(TTFont("SafeSans", regular))
    pdfmetrics.registerFont(TTFont("SafeSans-Bold", bold))


BODY = ParagraphStyle(
    "Body",
    fontName="SafeSans",
    fontSize=9.2,
    leading=12.4,
    textColor=INK,
    alignment=TA_LEFT,
)
SMALL = ParagraphStyle(
    "Small",
    parent=BODY,
    fontSize=7.6,
    leading=10,
    textColor=MUTED,
)
CARD = ParagraphStyle(
    "Card",
    parent=BODY,
    fontSize=9,
    leading=11.5,
)
CENTER = ParagraphStyle(
    "Center",
    parent=BODY,
    alignment=TA_CENTER,
)


def para(c: canvas.Canvas, text: str, x: float, y_top: float, width: float, style=BODY) -> float:
    p = Paragraph(text, style)
    _, height = p.wrap(width, H)
    p.drawOn(c, x, y_top - height)
    return height


def footer(c: canvas.Canvas, page: int) -> None:
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.line(18 * mm, 14 * mm, W - 18 * mm, 14 * mm)
    c.setFont("SafeSans", 7)
    c.setFillColor(MUTED)
    c.drawString(18 * mm, 9 * mm, "SAFE SIGNAL - eğitim materyali / sürüm 2.0")
    c.drawRightString(W - 18 * mm, 9 * mm, str(page))


def page_title(c: canvas.Canvas, title: str, kicker: str, page: int) -> None:
    c.setFillColor(NAVY)
    c.rect(0, H - 36 * mm, W, 36 * mm, fill=1, stroke=0)
    c.setFillColor(YELLOW)
    c.roundRect(18 * mm, H - 19 * mm, 42 * mm, 7 * mm, 3.5 * mm, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.setFont("SafeSans-Bold", 8)
    c.drawCentredString(39 * mm, H - 16.7 * mm, kicker)
    c.setFillColor(WHITE)
    c.setFont("SafeSans-Bold", 19)
    c.drawString(18 * mm, H - 29 * mm, title)
    footer(c, page)


def fit_image(c: canvas.Canvas, path: Path, x: float, y: float, w: float, h: float) -> None:
    from PIL import Image

    with Image.open(path) as im:
        iw, ih = im.size
    ratio = min(w / iw, h / ih)
    rw, rh = iw * ratio, ih * ratio
    c.drawImage(str(path), x + (w - rw) / 2, y + (h - rh) / 2, rw, rh, preserveAspectRatio=True, mask="auto")


def signal_shape(c: canvas.Canvas, idx: int, cx: float, cy: float, size: float) -> None:
    palette = [YELLOW, RED, BLUE, GREEN]
    c.setFillColor(palette[idx])
    c.setStrokeColor(INK)
    c.setLineWidth(1.2)
    if idx == 0:
        c.setFillColor(YELLOW)
        p = c.beginPath()
        p.moveTo(cx, cy + size * 0.62)
        p.lineTo(cx - size * 0.62, cy - size * 0.48)
        p.lineTo(cx + size * 0.62, cy - size * 0.48)
        p.close()
        c.drawPath(p, fill=1, stroke=1)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", size * 0.65)
        c.drawCentredString(cx, cy - size * 0.22, "!")
    elif idx == 1:
        c.circle(cx, cy, size * 0.55, fill=1, stroke=1)
        c.setStrokeColor(WHITE)
        c.setLineWidth(size * 0.14)
        c.line(cx - size * 0.37, cy + size * 0.37, cx + size * 0.37, cy - size * 0.37)
    elif idx == 2:
        c.circle(cx, cy, size * 0.55, fill=1, stroke=1)
        c.setFillColor(WHITE)
        c.setFont("SafeSans-Bold", size * 0.62)
        c.drawCentredString(cx, cy - size * 0.2, "→")
    else:
        c.roundRect(cx - size * 0.55, cy - size * 0.55, size * 1.1, size * 1.1, size * 0.12, fill=1, stroke=1)
        c.setFillColor(WHITE)
        c.setFont("SafeSans-Bold", size * 0.5)
        c.drawCentredString(cx, cy - size * 0.16, "✓")


def draw_qr(c: canvas.Canvas, payload: str, x: float, y: float, size: float) -> None:
    widget = qr.QrCodeWidget(payload)
    bounds = widget.getBounds()
    bw, bh = bounds[2] - bounds[0], bounds[3] - bounds[1]
    drawing = Drawing(size, size, transform=[size / bw, 0, 0, size / bh, 0, 0])
    drawing.add(widget)
    drawing.drawOn(c, x, y)


def cover(c: canvas.Canvas, page: int) -> None:
    c.setFillColor(NAVY)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    image_path = ROOT / "assets" / "original-project" / "city-render-perspective.jpeg"
    fit_image(c, image_path, 0, H * 0.40, W, H * 0.52)
    c.setFillColor(colors.Color(0.047, 0.106, 0.2, alpha=0.82))
    c.rect(0, H * 0.40, W, H * 0.52, fill=1, stroke=0)
    c.setFillColor(YELLOW)
    c.roundRect(18 * mm, H - 31 * mm, 55 * mm, 9 * mm, 4.5 * mm, fill=1, stroke=0)
    c.setFillColor(NAVY)
    c.setFont("SafeSans-Bold", 10)
    c.drawCentredString(45.5 * mm, H - 27.8 * mm, "HOLO-VISION ARŞİVİNDEN")
    c.setFillColor(WHITE)
    c.setFont("SafeSans-Bold", 32)
    c.drawString(18 * mm, H - 54 * mm, "SAFE SIGNAL")
    c.setFont("SafeSans-Bold", 16)
    c.drawString(18 * mm, H - 66 * mm, "Lise Düzeyinde Yerel Afet Riskini")
    c.drawString(18 * mm, H - 75 * mm, "Tanı - Sinyali Anla - Eyleme Geç")
    c.setFillColor(PAPER)
    c.roundRect(18 * mm, 44 * mm, W - 36 * mm, 68 * mm, 5 * mm, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 14)
    c.drawString(26 * mm, 98 * mm, "Etkileşimli ve baskıya hazır çalışma kitabı")
    para(
        c,
        "Riskin dört bileşeni, beş kamusal alan senaryosu, fiziksel davranış kartları, QR destekli sesli metin, "
        "yerel risk eylem formu, akran doğrulama ve öğretmen gözlem formu. İlk pilot 9-12. sınıf akranlarıyla "
        "Kayaşehir'de okul ve okul çevresindeki bir durakta uygulanır. Web ve QR destekleyicidir; tüm etkinlikler "
        "telefon veya internet olmadan da yürütülebilir.",
        26 * mm,
        88 * mm,
        W - 52 * mm,
        BODY,
    )
    c.setFillColor(MUTED)
    c.setFont("SafeSans", 8)
    c.drawString(26 * mm, 52 * mm, "Temsili 3B görsel: Afet QR-Dinasyon / HOLO-VISION proje arşivi")
    footer(c, page)
    c.showPage()


def intro_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Lise uygulaması ve öğrenme akışı", "BAŞLANGIÇ", page)
    y = H - 48 * mm
    blocks = [
        ("1. Riski tanı", "Tehlike, maruziyet, zarar görebilirlik ve kapasiteyi birbirinden ayırır."),
        ("2. Sinyali anla", "Renk, biçim, piktogram, metin, ses ve dokunsal ipucunu birlikte kullanır."),
        ("3. Eyleme dönüştür", "Dört fiziksel kartı sıralar, kararını kendi cümlesiyle geri anlatır."),
        ("4. Paylaş ve uygula", "Yerel risk eylem kartını tamamlar; akranıyla doğrular ve yeni duruma aktarır."),
    ]
    for i, (title, body) in enumerate(blocks):
        x = 18 * mm + (i % 2) * 88 * mm
        yy = y - (i // 2) * 48 * mm
        c.setFillColor(PALE)
        c.roundRect(x, yy - 36 * mm, 82 * mm, 38 * mm, 4 * mm, fill=1, stroke=0)
        c.setFillColor(BLUE)
        c.setFont("SafeSans-Bold", 11)
        c.drawString(x + 6 * mm, yy - 9 * mm, title)
        para(c, body, x + 6 * mm, yy - 14 * mm, 70 * mm, BODY)
    c.setFillColor(colors.HexColor("#FFF5D7"))
    c.roundRect(18 * mm, 66 * mm, W - 36 * mm, 52 * mm, 4 * mm, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 12)
    c.drawString(24 * mm, 106 * mm, "Başvuru ürünü ve teknolojinin sınırı")
    para(
        c,
        "Başvuru ürünü basılı saha ve akran eğitimi kitidir. SAFE SIGNAL bir resmî uyarı, rota garantisi, "
        "dijital oyun veya teknoloji yoğun güvenlik sistemi değildir. QR okuyucu yalnız eğitim modülünü açar; "
        "sesli metin, büyük yazı ve yazdırma erişimi destekler. Kurum planı ve yetkili talimatı her zaman önceliklidir.",
        24 * mm,
        99 * mm,
        W - 48 * mm,
        BODY,
    )
    para(
        c,
        "<b>Özgünlük sınırı:</b> 2024 HOLO-VISION / Afet QR-Dinasyon render ve kartları yalnız arşiv/referans "
        "olarak gösterilir; yeni çıktı sayılmaz. Yeni SAFE SIGNAL yöntemi, kart içerikleri, saha kiti, anlama teyidi, "
        "ölçme rubriği ve 2026-2027 pilot verileri bu yarışma için ayrıca üretilir.",
        24 * mm,
        79 * mm,
        W - 48 * mm,
        SMALL,
    )
    c.showPage()


def risk_model_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Riskin dört bileşeni", "RİSKİ TANI", page)
    cards = [
        ("TEHLİKE", "Ne zarar verebilir?", "Deprem, artçı sarsıntı, şiddetli yağış, duman veya düşen parça."),
        ("MARUZİYET", "Kim ve ne etkilenebilir?", "İnsanlar, yapılar, ulaşım, sağlık ve eğitim hizmetleri."),
        ("ZARAR GÖREBİLİRLİK", "Zararı ne büyütür?", "Kalabalık, sabitlenmemiş eşya, kapalı geçiş veya erişilemeyen bilgi."),
        ("KAPASİTE", "Riski ne azaltır?", "Bilgi, plan, erişilebilir işaret, görevli desteği ve güvenli alan."),
    ]
    positions = [
        (18 * mm, H - 104 * mm),
        (108 * mm, H - 104 * mm),
        (18 * mm, H - 173 * mm),
        (108 * mm, H - 173 * mm),
    ]
    palette = [YELLOW, BLUE, RED, GREEN]
    for (title, question, example), (x, y), color in zip(cards, positions, palette):
        c.setFillColor(WHITE)
        c.setStrokeColor(color)
        c.setLineWidth(2)
        c.roundRect(x, y, 84 * mm, 57 * mm, 4 * mm, fill=1, stroke=1)
        c.setFillColor(color)
        c.roundRect(x + 5 * mm, y + 42 * mm, 74 * mm, 9 * mm, 3 * mm, fill=1, stroke=0)
        c.setFillColor(INK if color == YELLOW else WHITE)
        c.setFont("SafeSans-Bold", 8.5)
        c.drawCentredString(x + 42 * mm, y + 45 * mm, title)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 10)
        c.drawString(x + 6 * mm, y + 33 * mm, question)
        para(c, example, x + 6 * mm, y + 27 * mm, 72 * mm, SMALL)

    c.setFillColor(PALE)
    c.roundRect(18 * mm, 56 * mm, W - 36 * mm, 48 * mm, 4 * mm, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 11)
    c.drawString(24 * mm, 93 * mm, "Basitleştirilmiş sınıf içi düşünme modeli")
    para(
        c,
        "<b>Eğitim önceliği = (tehlike x maruziyet x zarar görebilirlik) / kapasite</b><br/>"
        "Her bileşen 1-3 arasında tartışılır. Sonuç yalnız karşılaştırma ve gerekçelendirme içindir; "
        "resmî risk hesabı, güvenlik değerlendirmesi veya afet tahmini değildir.",
        24 * mm,
        86 * mm,
        W - 48 * mm,
        BODY,
    )
    c.showPage()


def risk_action_form_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Yerel risk eylem kartı", "RİSK EYLEM FORMU", page)
    c.setFillColor(INK)
    c.setFont("SafeSans", 9)
    c.drawString(18 * mm, H - 48 * mm, "Kamu alanı / senaryo: _________________________________________________")
    c.drawString(18 * mm, H - 59 * mm, "Gözlem tarihi: ____________________   Grup kodu: ____________________")

    fields = [
        ("TEHLİKE", "Ne zarar verebilir?"),
        ("MARUZİYET", "Kimler veya neler etkilenebilir?"),
        ("ZARAR GÖREBİLİRLİK", "Zararı büyüten koşul nedir?"),
        ("KAPASİTE", "Riski azaltan hangi bilgi, araç veya destek var?"),
    ]
    y = H - 76 * mm
    palette = [YELLOW, BLUE, RED, GREEN]
    for index, ((label, question), color) in enumerate(zip(fields, palette)):
        c.setFillColor(WHITE)
        c.setStrokeColor(color)
        c.setLineWidth(1.5)
        c.roundRect(18 * mm, y - 30 * mm, W - 36 * mm, 33 * mm, 3 * mm, fill=1, stroke=1)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 9)
        c.drawString(24 * mm, y - 7 * mm, f"{index + 1}. {label} - {question}")
        c.setFont("SafeSans", 8)
        c.drawString(24 * mm, y - 17 * mm, "Açıklama: _________________________________________________________________")
        c.drawString(24 * mm, y - 27 * mm, "Düzey:   □ 1   □ 2   □ 3       Gerekçe: __________________________________________")
        y -= 39 * mm

    c.setFillColor(PALE)
    c.roundRect(18 * mm, 20 * mm, W - 36 * mm, 46 * mm, 4 * mm, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 9)
    c.drawString(24 * mm, 57 * mm, "Seçilen risk azaltma eylemi")
    c.setFont("SafeSans", 8)
    c.drawString(24 * mm, 47 * mm, "____________________________________________________________________________")
    c.drawString(24 * mm, 37 * mm, "Hangi bileşeni değiştirir? __________________  Nasıl doğrulanır? __________________")
    c.drawString(24 * mm, 27 * mm, "Önceki eğitim önceliği: ________   Eylem sonrası yeniden değerlendirme: ________")
    c.showPage()


def legend_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Renk tek başına değildir", "ERİŞİLEBİLİR KART DİLİ", page)
    labels = [
        ("FARK ET", "Sarı üçgen", "Tehlikeyi açıkça adlandır."),
        ("YAKLAŞMA", "Kırmızı yasak dairesi", "Riskli davranışı durdur."),
        ("DOĞRU EYLEM", "Mavi yön dairesi", "Güvenli eylemi uygula."),
        ("GÜVENDE KAL", "Yeşil kare", "Güvenli durumda talimatı bekle."),
    ]
    for i, (title, shape, desc) in enumerate(labels):
        y = H - 58 * mm - i * 43 * mm
        c.setFillColor(WHITE)
        c.setStrokeColor(colors.HexColor("#CBD5E1"))
        c.roundRect(18 * mm, y - 28 * mm, W - 36 * mm, 33 * mm, 4 * mm, fill=1, stroke=1)
        signal_shape(c, i, 36 * mm, y - 11 * mm, 12 * mm)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 13)
        c.drawString(57 * mm, y - 7 * mm, title)
        c.setFont("SafeSans", 8)
        c.setFillColor(MUTED)
        c.drawString(57 * mm, y - 14 * mm, shape)
        para(c, desc, 108 * mm, y - 7 * mm, 77 * mm, BODY)
    para(
        c,
        "Kartı rengine göre değil; <b>biçim + piktogram + kısa fiil + sıra numarası + metin</b> "
        "birlikte kullanılarak seçin. Dokunsal/Braille katmanları uzman doğrulaması yapılana kadar prototip olarak adlandırılır.",
        24 * mm,
        64 * mm,
        W - 48 * mm,
        BODY,
    )
    c.showPage()


def scenario_page(c: canvas.Canvas, s: dict, page: int) -> None:
    page_title(c, s["title"], "KAMUSAL ALAN SENARYOSU", page)
    c.setFillColor(MUTED)
    c.setFont("SafeSans-Bold", 10)
    c.drawString(18 * mm, H - 45 * mm, s["subtitle"])
    image_path = ROOT / s["image"]
    c.setFillColor(PALE)
    c.roundRect(18 * mm, H - 115 * mm, 68 * mm, 61 * mm, 4 * mm, fill=1, stroke=0)
    fit_image(c, image_path, 20 * mm, H - 112 * mm, 64 * mm, 55 * mm)
    c.setFillColor(colors.HexColor("#FFF5D7"))
    c.roundRect(91 * mm, H - 115 * mm, 101 * mm, 61 * mm, 4 * mm, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 10)
    c.drawString(97 * mm, H - 65 * mm, "İkincil risk")
    para(c, s["risk"], 97 * mm, H - 71 * mm, 87 * mm, BODY)
    c.setFont("SafeSans-Bold", 9)
    c.drawString(97 * mm, H - 91 * mm, "QR / kısa kod")
    draw_qr(c, f"SAFE-SIGNAL:{s['id']}", 153 * mm, H - 109 * mm, 28 * mm)
    c.setFont("SafeSans-Bold", 8)
    c.drawString(97 * mm, H - 100 * mm, s["manual"])

    card_y = H - 132 * mm
    for idx, (verb, desc) in enumerate(s["steps"]):
        x = 18 * mm + (idx % 2) * 88 * mm
        y = card_y - (idx // 2) * 43 * mm
        c.setFillColor(WHITE)
        c.setStrokeColor([YELLOW, RED, BLUE, GREEN][idx])
        c.setLineWidth(2)
        c.roundRect(x, y - 34 * mm, 82 * mm, 37 * mm, 4 * mm, fill=1, stroke=1)
        signal_shape(c, idx, x + 14 * mm, y - 14 * mm, 9 * mm)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 10)
        c.drawString(x + 27 * mm, y - 10 * mm, f"{idx + 1}. {verb}")
        para(c, desc, x + 27 * mm, y - 15 * mm, 50 * mm, CARD)

    c.setFillColor(PALE)
    c.roundRect(18 * mm, 47 * mm, W - 36 * mm, 43 * mm, 4 * mm, fill=1, stroke=0)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 9.5)
    c.drawString(24 * mm, 81 * mm, "Sesli metnin yazılı karşılığı")
    para(c, s["audio"], 24 * mm, 75 * mm, W - 48 * mm, SMALL)
    c.setFont("SafeSans-Bold", 8.5)
    c.setFillColor(BLUE)
    c.drawString(24 * mm, 58 * mm, "Kendini değerlendir")
    para(c, f"{s['question']}  <b>Beklenen:</b> {s['answer']}", 64 * mm, 62 * mm, 120 * mm, SMALL)
    c.showPage()


def archive_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "2024 tasarım arşivinin kullanımı", "PROJE GEÇMİŞİ", page)
    items = [
        ("assets/original-project/city-render-top.jpeg", "2024 arşivi: üst görünüş 3B kent/rota renderı"),
        ("assets/original-project/qr-card-family.jpeg", "2024 arşivi: beşli QR kart ailesi"),
        ("assets/original-project/qr-card-anatomy.jpeg", "2024 arşivi: QR/Braille kart anatomisi"),
    ]
    x_positions = [18 * mm, 77 * mm, 136 * mm]
    for (path, caption), x in zip(items, x_positions):
        c.setFillColor(PALE)
        c.roundRect(x, H - 174 * mm, 54 * mm, 120 * mm, 4 * mm, fill=1, stroke=0)
        fit_image(c, ROOT / path, x + 3 * mm, H - 155 * mm, 48 * mm, 93 * mm)
        para(c, caption, x + 4 * mm, H - 160 * mm, 46 * mm, SMALL)
    para(
        c,
        "Bu görseller yeni proje çıktısı olarak sunulmaz; HOLO-VISION / Afet QR-Dinasyon çalışma geçmişini "
        "şeffafça belgelemek için kullanılır. Yarışma kitinde yeni SAFE SIGNAL kart kimlikleri ve içerikleri yer alır. "
        "Yeni eğitim yöntemi; yerel risk gözlemi, erişilebilir çoklu işaret dili, geri anlatım, akran doğrulama ve "
        "ön-son ölçüm döngüsüdür.",
        24 * mm,
        79 * mm,
        W - 48 * mm,
        BODY,
    )
    c.showPage()


def teacher_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Öğretmen uygulama rehberi", "20-30 DAKİKALIK DERS", page)
    stages = [
        ("Ön durum", "Yeni bir sahne gösterin; öğrenciden tehlikeyi ve ilk kararını açıklamasını isteyin."),
        ("Riski tanı", "Tehlike, maruziyet, zarar görebilirlik ve kapasiteyi 1-3 düzeyinde gerekçelendirin."),
        ("Sinyali anla", "Renk, biçim, metin, ses ve dokunsal ipuçlarını birlikte inceleyin."),
        ("Eyleme dönüştür", "Öğrenci dört fiziksel kartı sıralar ve seçiminin nedenini geri anlatır."),
        ("Akranla doğrula", "Akran; risk bileşenini, kart sırasını ve gerekçeyi kontrol eder."),
        ("Yeniden değerlendir", "Bir azaltma eylemi seçin; aynı ölçekle değişimi tartışıp isimsiz kaydedin."),
    ]
    y = H - 54 * mm
    for i, (name, desc) in enumerate(stages, 1):
        c.setFillColor(BLUE if i % 2 else NAVY)
        c.circle(28 * mm, y - 5 * mm, 7 * mm, fill=1, stroke=0)
        c.setFillColor(WHITE)
        c.setFont("SafeSans-Bold", 9)
        c.drawCentredString(28 * mm, y - 8 * mm, str(i))
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 10)
        c.drawString(42 * mm, y, name)
        para(c, desc, 42 * mm, y - 5 * mm, 144 * mm, BODY)
        y -= 30 * mm
    c.setFillColor(colors.HexColor("#FFE8E8"))
    c.roundRect(18 * mm, 40 * mm, W - 36 * mm, 38 * mm, 4 * mm, fill=1, stroke=0)
    c.setFillColor(RED)
    c.setFont("SafeSans-Bold", 10)
    c.drawString(24 * mm, 68 * mm, "Güvenlik sınırı")
    para(
        c,
        "Gerçek duman, elektrik, kırık cam, sel suyu veya panik canlandırılmaz. Rota adı, kurumun güncel "
        "acil durum planıyla karşılaştırılmadan kitaba eklenmez. Pilot yapılmadan başarı yüzdesi yazılmaz.",
        24 * mm,
        62 * mm,
        W - 48 * mm,
        SMALL,
    )
    c.showPage()


def observation_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Ön test - son test gözlem formu", "İSİMSİZ ÖLÇME", page)
    c.setFillColor(INK)
    c.setFont("SafeSans", 9)
    c.drawString(18 * mm, H - 47 * mm, "Senaryo kodu: ____________________")
    c.drawString(105 * mm, H - 47 * mm, "Tarih: ____________________")
    c.drawString(18 * mm, H - 58 * mm, "Uygulama:  □ Ön test   □ Son test   □ Aktarım görevi")
    headers = ["Gösterge", "Bağımsız", "İpucuyla", "Henüz değil", "Not"]
    rows = [
        "Tehlikeyi açıkça adlandırdı",
        "Maruziyet ile zarar görebilirliği ayırdı",
        "Mevcut kapasiteyi belirledi",
        "Riskli davranıştan kaçındı",
        "Doğru güvenli eylemi seçti",
        "Kartları doğru sıraya dizdi",
        "Kararının nedenini açıkladı",
        "Yeni sahneye aktarım yaptı",
    ]
    x0, y0 = 18 * mm, H - 75 * mm
    widths = [74 * mm, 24 * mm, 24 * mm, 25 * mm, 28 * mm]
    row_h = 14 * mm
    x = x0
    c.setFillColor(NAVY)
    for label, width in zip(headers, widths):
        c.rect(x, y0 - row_h, width, row_h, fill=1, stroke=0)
        para(c, f"<b><font color='#FFFFFF'>{label}</font></b>", x + 2 * mm, y0 - 4 * mm, width - 4 * mm, SMALL)
        x += width
    for r_idx, label in enumerate(rows):
        y = y0 - (r_idx + 2) * row_h
        x = x0
        for col_idx, width in enumerate(widths):
            c.setFillColor(WHITE if r_idx % 2 == 0 else PALE)
            c.rect(x, y, width, row_h, fill=1, stroke=1)
            if col_idx == 0:
                para(c, label, x + 2 * mm, y + row_h - 4 * mm, width - 4 * mm, SMALL)
            elif col_idx < 4:
                c.setFont("SafeSans", 14)
                c.setFillColor(INK)
                c.drawCentredString(x + width / 2, y + 5.5 * mm, "□")
            x += width
    para(
        c,
        "Sonuçlar kişisel veri olmadan, yalnız sınıf düzeyinde öğrenme gelişimini görmek için kullanılır. "
        "Eski proje testleri SAFE SIGNAL sonucu olarak yazılamaz; yeni pilot ve gerekli onamlar gerekir.",
        24 * mm,
        56 * mm,
        W - 48 * mm,
        SMALL,
    )
    c.showPage()


def local_map_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Kayaşehir lise yerel risk pilotu", "OKUL + DURAK", page)
    image_path = ROOT / "assets" / "original-project" / "city-render-top.jpeg"
    c.setFillColor(PALE)
    c.roundRect(18 * mm, H - 177 * mm, 112 * mm, 125 * mm, 4 * mm, fill=1, stroke=0)
    fit_image(c, image_path, 22 * mm, H - 171 * mm, 104 * mm, 113 * mm)
    c.setFillColor(WHITE)
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.roundRect(136 * mm, H - 177 * mm, 56 * mm, 125 * mm, 4 * mm, fill=1, stroke=1)
    c.setFillColor(INK)
    c.setFont("SafeSans-Bold", 10)
    c.drawString(142 * mm, H - 64 * mm, "Görev")
    tasks = [
        "1. Alanı ve afet türünü seç.",
        "2. Tehlike ve maruziyeti işaretle.",
        "3. Zarar görebilirlik ve kapasiteyi yaz.",
        "4. Azaltma eylemini seç.",
        "5. Sinyal ve davranış kartını sırala.",
        "6. Yetkili/plan kaynağını doğrula.",
    ]
    y = H - 74 * mm
    for task in tasks:
        para(c, task, 142 * mm, y, 43 * mm, SMALL)
        y -= 15 * mm
    c.setFillColor(colors.HexColor("#FFF5D7"))
    c.roundRect(18 * mm, 49 * mm, W - 36 * mm, 48 * mm, 4 * mm, fill=1, stroke=0)
    para(
        c,
        "<b>Hedef:</b> Lise öğrencileri 9-12. sınıf akranlarıyla okul ve okul çevresindeki durağı inceler. "
        "Coğrafyada yerel afet riski; bilişimde erişilebilir arayüz/QR; tasarım ve mesleki çalışmalarda prototip, "
        "güvenli davranış ve kullanıcı testiyle ilişki kurulur.<br/><br/>"
        "<b>Dört ölçüt:</b> yerel risk - okul/durak; özgünlük - anlama teyidi ve çoklu işaret dili; öğrenme - "
        "oyunlaştırma ve akran paylaşımı; yaygınlaştırma - düşük maliyetli basılı/çevrimdışı kit. Harita resmî "
        "tahliye planı değildir.",
        24 * mm,
        87 * mm,
        W - 48 * mm,
        SMALL,
    )
    c.showPage()


def cut_card_page(c: canvas.Canvas, s: dict, page: int) -> None:
    page_title(c, f"Kesilebilir kartlar - {s['title']}", "A4 / %100 ÖLÇEKTE BAS", page)
    positions = [
        (18 * mm, H - 144 * mm),
        (108 * mm, H - 144 * mm),
        (18 * mm, H - 237 * mm),
        (108 * mm, H - 237 * mm),
    ]
    for idx, ((verb, desc), (x, y)) in enumerate(zip(s["steps"], positions)):
        c.saveState()
        c.setDash(3, 2)
        c.setStrokeColor(MUTED)
        c.rect(x, y, 84 * mm, 84 * mm, fill=0, stroke=1)
        c.restoreState()
        c.setFillColor([YELLOW, RED, BLUE, GREEN][idx])
        c.rect(x, y + 68 * mm, 84 * mm, 16 * mm, fill=1, stroke=0)
        signal_shape(c, idx, x + 13 * mm, y + 50 * mm, 11 * mm)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 14)
        c.drawString(x + 8 * mm, y + 73 * mm, f"{idx + 1}. {verb}")
        para(c, desc, x + 8 * mm, y + 37 * mm, 68 * mm, CARD)
        c.setStrokeColor(colors.HexColor("#CBD5E1"))
        c.line(x + 8 * mm, y + 18 * mm, x + 76 * mm, y + 18 * mm)
        c.setFillColor(MUTED)
        c.setFont("SafeSans", 7)
        c.drawString(x + 8 * mm, y + 10 * mm, f"{s['manual']} / kart {idx + 1}")
        c.drawRightString(x + 76 * mm, y + 10 * mm, "renk + biçim + metin")
    c.showPage()


def sources_page(c: canvas.Canvas, page: int) -> None:
    page_title(c, "Kaynaklar ve kullanım notu", "DOĞRULANABİLİRLİK", page)
    sources = [
        ("Türk Japon Vakfı - 2026 yarışma çağrısı", "https://www.tjv.org.tr/ilkokul-ortaokul-ve-lise-ogrencilerine-yonelik-5-afet-risk-azaltma-proje-yarismasi/"),
        ("AFAD - İl Afet Risk Azaltma Planları (İRAP)", "https://www.afad.gov.tr/il-afet-risk-azaltma-pl"),
        ("UNDRR - Sendai Afet Risk Azaltma Çerçevesi 2015-2030", "https://www.undrr.org/publication/sendai-framework-disaster-risk-reduction-2015-2030"),
        ("JICA - afet risk azaltma öğretmen el kitabı", "https://openjicareport.jica.go.jp/pdf/12037271_02.pdf"),
        ("WCAG 2.2 - renk, klavye, kontrast ve medya erişilebilirliği", "https://www.w3.org/TR/WCAG22/"),
        ("HOLO-VISION GitHub arşivi", "https://github.com/Sev84/Holo-vision-Demo"),
    ]
    y = H - 55 * mm
    for name, url in sources:
        c.setFillColor(PALE)
        c.roundRect(18 * mm, y - 25 * mm, W - 36 * mm, 28 * mm, 3 * mm, fill=1, stroke=0)
        c.setFillColor(INK)
        c.setFont("SafeSans-Bold", 9)
        c.drawString(24 * mm, y - 7 * mm, name)
        para(c, url, 24 * mm, y - 12 * mm, W - 48 * mm, SMALL)
        y -= 33 * mm
    para(
        c,
        "<b>Uygulama notu:</b> İçerikler genel eğitim senaryosudur; güncel resmî duyuru, kurum acil durum planı, "
        "yetkili yönlendirmesi veya profesyonel güvenlik değerlendirmesinin yerini almaz. Görsel ve ses dosyaları "
        "HOLO-VISION proje arşivinden yeniden kullanılmıştır. Başarı yüzdesi, saha kurulumu veya güvenlik garantisi iddiası yoktur.",
        24 * mm,
        45 * mm,
        W - 48 * mm,
        SMALL,
    )
    c.showPage()


def build() -> None:
    font_setup()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(OUTPUT), pagesize=A4)
    c.setTitle("SAFE SIGNAL - Baskıya Hazır Çalışma Kitabı")
    c.setAuthor("HOLO-VISION Takımı")
    page = 1
    cover(c, page)
    page += 1
    intro_page(c, page)
    page += 1
    risk_model_page(c, page)
    page += 1
    risk_action_form_page(c, page)
    page += 1
    legend_page(c, page)
    page += 1
    for scenario in SCENARIOS:
        scenario_page(c, scenario, page)
        page += 1
    archive_page(c, page)
    page += 1
    teacher_page(c, page)
    page += 1
    observation_page(c, page)
    page += 1
    local_map_page(c, page)
    page += 1
    for scenario in SCENARIOS:
        cut_card_page(c, scenario, page)
        page += 1
    sources_page(c, page)
    c.save()
    print(OUTPUT)


if __name__ == "__main__":
    build()
