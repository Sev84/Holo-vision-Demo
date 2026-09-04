"use strict";

const SCENARIOS = {
  durak: {
    label: "Otobüs durağı",
    icon: "🚌",
    code: "DURAK",
    location: "Toplu taşıma alanı",
    name: "Deprem sonrası hasarlı durak",
    prompt: "Depremden sonra durağın camı çatlamış, levhası eğilmiş ve kalabalık taşıt yoluna yönelmiştir. Güvenli davranış sırasını kur.",
    image: "DURAK.png",
    audio: "Otobüs Durağı.mp3",
    actions: [
      "Hasarlı camı ve eğik direği fark et.",
      "Hasarlı durağa ve taşıt yoluna yaklaşma.",
      "Yapılardan uzak güvenli noktaya geç ve yetkiliye bildir.",
      "Güvenli noktada kal; resmî yönlendirmeyi bekle."
    ]
  },
  hastane: {
    label: "Hastane",
    icon: "✚",
    code: "HASTANE",
    location: "Sağlık hizmeti alanı",
    name: "Deprem sonrası hastane koridoru",
    prompt: "Depremden sonra koridorda tavandan parçalar düşmüş ve bir geçiş şeridi kapatılmıştır. Güvenli davranış sırasını kur.",
    image: "HASTANE.png",
    audio: "Hastane Alanı.mp3",
    actions: [
      "Düşen parçaları ve kapatılmış geçişi fark et.",
      "Şeridi aşma, hasarlı bölgeye girme ve asansörü kullanma.",
      "Sağlık personeline bildir; açık tutulan güvenli koridoru kullan.",
      "Belirlenen bekleme alanında kal ve personel talimatını izle."
    ]
  },
  okul: {
    label: "Okul",
    icon: "▥",
    code: "OKUL",
    location: "Eğitim alanı",
    name: "Artçı sarsıntı ve yeniden giriş",
    prompt: "Artçı sarsıntıdan sonra okul geçidinde devrilmiş malzemeler vardır ve bazı öğrenciler eşyalarını almak için geri dönmek istemektedir. Güvenli davranış sırasını kur.",
    image: "OKUL.png",
    audio: "Okul Alanı.mp3",
    actions: [
      "Devrilmiş malzemeyi ve kullanıma kapatılan geçidi fark et.",
      "Eşya almak için binaya geri dönme ve malzemeleri kaldırmaya çalışma.",
      "Öğretmenin gösterdiği güvenli rotayı izle.",
      "Toplanma alanında kal; yetkili izin vermeden binaya dönme."
    ]
  },
  park: {
    label: "Park",
    icon: "♣",
    code: "PARK",
    location: "Açık kamusal alan",
    name: "Şiddetli yağış ve ani su yükselmesi",
    prompt: "Şiddetli yağıştan sonra parkın alt bölümünde su hızla yükselmiş, alışılmış geçiş kapanmıştır. Güvenli davranış sırasını kur.",
    image: "PARK.png",
    audio: "Park Alanı.mp3",
    actions: [
      "Yükselen suyu, uyarıyı ve kapanan yolu fark et.",
      "Su basmış yolu veya alt geçidi kullanma.",
      "Sudan uzak, işaretli yüksek güvenli rotaya yönel.",
      "Güvenli alanda kal; resmî duyuruyu takip et."
    ]
  },
  ticari: {
    label: "Ticari alan",
    icon: "▦",
    code: "TİCARİ",
    location: "Alışveriş ve hizmet alanı",
    name: "Deprem sonrası duman ve kalabalık",
    prompt: "Deprem sonrasında ticari alanda duman, kırık cam, devrilmiş raf ve kalabalıkta yanlış yönelme riski vardır. Güvenli davranış sırasını kur.",
    image: "TİCARİ.png",
    audio: "Ticari Alan.mp3",
    actions: [
      "Alarmı, dumanı, kırık camı ve kapanan geçişi fark et.",
      "Dumanlı bölgeye girme, asansör kullanma veya eşya almak için geri dönme.",
      "Kullanılabilir işaretli çıkışı ve görevli yönlendirmesini izle.",
      "Toplanma alanında kal; yetkili izin vermeden binaya dönme."
    ]
  }
};

const RISK_MODELS = {
  durak: {
    components: {
      hazard: "Deprem ve artçı sarsıntı sonrasında çatlamış cam ile eğilmiş durak elemanları.",
      exposure: "Yolcular, yayalar, çocuklar, yaşlılar ve erişilebilir yönlendirmeye ihtiyaç duyan kişiler.",
      vulnerability: "Kalabalık bekleme alanı, taşıt yoluna yakınlık ve tek kanallı yönlendirme.",
      capacity: "Açık güvenli alan, görevli bildirimi ve renk-biçim-ses destekli alternatif bekleme işareti."
    },
    actions: [
      {
        label: "Hasarlı alanı sınırla; erişilebilir alternatif bekleme noktasını işaretle ve yetkiliye bildir.",
        explanation: "Maruziyeti ve zarar görebilirliği azaltırken yönlendirme kapasitesini güçlendirir.",
        effect: { exposure: -1, vulnerability: -1, capacity: 1 },
        recommended: true
      },
      {
        label: "Yalnız QR etiketi yerleştir; fiziksel işaret ve görevli desteği ekleme.",
        explanation: "QR bazı kullanıcılara bilgi sağlar; ancak telefon, internet veya görsel erişim olmadığında tek başına yeterli değildir.",
        effect: { capacity: 0 },
        recommended: false
      },
      {
        label: "Hasar küçük görünüyorsa alanı kullanmaya devam et.",
        explanation: "Görsel tahmin güvenli değerlendirme yerine geçmez ve maruziyeti azaltmaz.",
        effect: {},
        recommended: false
      }
    ],
    check: "Alternatif bekleme noktası, telefonu olmayan ve görsel işareti okuyamayan bir kişi tarafından da bulunabiliyor mu?"
  },
  hastane: {
    components: {
      hazard: "Deprem sonrası düşen parçalar, devrilen ekipman ve kullanıma kapatılmış koridor.",
      exposure: "Hastalar, refakatçiler, sağlık çalışanları ve hareket kısıtlılığı bulunan kişiler.",
      vulnerability: "Acil hareket ihtiyacı, yoğunluk, asansöre yönelme ve karmaşık koridor düzeni.",
      capacity: "Sağlık personeli, bariyerler, açık alternatif koridor ve çok kanallı yönlendirme."
    },
    actions: [
      {
        label: "Hasarlı geçidi kapat; erişilebilir alternatif koridoru piktogram, ses ve görevli desteğiyle belirt.",
        explanation: "Tehlikeli alana girişi azaltır ve farklı gereksinimleri olan kullanıcıların güvenli yönlendirmeye erişimini artırır.",
        effect: { exposure: -1, vulnerability: -1, capacity: 1 },
        recommended: true
      },
      {
        label: "Yalnız zemine renkli bir ok çiz.",
        explanation: "Renkli ok görmeyen, rengi ayırt edemeyen veya zemini takip edemeyen kullanıcılar için yeterli değildir.",
        effect: { capacity: 0 },
        recommended: false
      },
      {
        label: "Geçişi açmak için devrilen ekipmanı kullanıcıların kaldırmasını iste.",
        explanation: "Hasarlı alanda uzman olmayan müdahaleyi artırır.",
        effect: { vulnerability: 1 },
        recommended: false
      }
    ],
    check: "Alternatif koridor; sedye, tekerlekli sandalye ve görme yetersizliği bulunan kullanıcılar için sınandı mı?"
  },
  okul: {
    components: {
      hazard: "Artçı sarsıntı, devrilen dolaplar ve düşebilecek atölye malzemeleri.",
      exposure: "Öğrenciler, öğretmenler, ziyaretçiler ve destek gereksinimi bulunan okul kullanıcıları.",
      vulnerability: "Eşya almak için geri dönme, sabitlenmemiş malzeme ve kapanmış geçişler.",
      capacity: "Toplanma planı, öğretmen rehberliği, yoklama ve önceden uygulanmış erişilebilir eğitim."
    },
    actions: [
      {
        label: "Yapısal olmayan tehlikeleri azalt; kontrollü yeniden giriş ve erişilebilir toplanma eğitimini uygula.",
        explanation: "Afet öncesi zarar görebilirliği azaltır, afet sonrasında güvenli davranış kapasitesini artırır.",
        effect: { vulnerability: -1, capacity: 1 },
        recommended: true
      },
      {
        label: "Yalnız toplanma alanının QR bağlantısını paylaş.",
        explanation: "Öğrenci davranışı prova edilmezse bağlantıyı bilmek doğru ilk eylemi garanti etmez.",
        effect: { capacity: 0 },
        recommended: false
      },
      {
        label: "Artçı sarsıntı bitince öğrencilerin eşyalarını sırayla almasına izin ver.",
        explanation: "Yetkili hasar değerlendirmesi olmadan yeniden giriş güvenli değildir.",
        effect: { exposure: 1 },
        recommended: false
      }
    ],
    check: "Toplanma ve geri dönmeme davranışı, renk ipucu olmadan yeni bir senaryoda uygulanabiliyor mu?"
  },
  park: {
    components: {
      hazard: "Şiddetli yağış sonrasında alt bölümde ani su yükselmesi ve kapanan geçiş.",
      exposure: "Park kullanıcıları, çocuklar, bisikletliler ve hareket/duyu desteğine ihtiyaç duyan kişiler.",
      vulnerability: "Çukur alan, alışılmış kısa yola yönelme ve su derinliğinin yanlış değerlendirilmesi.",
      capacity: "Yüksek güvenli rota, fiziksel bariyer, erişilebilir uyarı ve resmî duyuru."
    },
    actions: [
      {
        label: "Suya girişi fiziksel olarak sınırla; yüksek güvenli rotayı biçim, metin ve sesle işaretle.",
        explanation: "Suya maruziyeti azaltır ve güvenli rotayı farklı duyusal kanallarla anlaşılır kılar.",
        effect: { exposure: -1, vulnerability: -1, capacity: 1 },
        recommended: true
      },
      {
        label: "Yalnız sosyal medyada uyarı yayımla.",
        explanation: "Alanda bulunan ve çevrim içi olmayan kişilere ulaşmayabilir.",
        effect: { capacity: 0 },
        recommended: false
      },
      {
        label: "Su sığ görünüyorsa alışılmış geçişi açık bırak.",
        explanation: "Suyun hızı, derinliği ve zemindeki tehlikeler gözle güvenilir biçimde değerlendirilemez.",
        effect: {},
        recommended: false
      }
    ],
    check: "Yüksek güvenli rota, yağış altında ve düşük görüş koşulunda da anlaşılabiliyor mu?"
  },
  ticari: {
    components: {
      hazard: "Deprem sonrası duman, kırık cam, devrilmiş raf ve kapanan geçiş.",
      exposure: "Müşteriler, çalışanlar, çocuklar, yaşlılar ve engelli kullanıcılar.",
      vulnerability: "Kalabalıkta yanlış yönelme, asansör kullanma isteği ve eşya için geri dönme.",
      capacity: "Görevli yönlendirmesi, kullanılabilir çıkışlar, erişilebilir alarm ve açık toplanma alanı."
    },
    actions: [
      {
        label: "Kullanılabilir çıkışı çok kanallı işaretle; kapalı geçidi sınırla ve görevli yönlendirmesini prova et.",
        explanation: "Yanlış yönelmeyi azaltır ve farklı kullanıcıların güvenli çıkış bilgisine erişimini güçlendirir.",
        effect: { exposure: -1, vulnerability: -1, capacity: 1 },
        recommended: true
      },
      {
        label: "Yalnız tavandaki renkli yön levhalarını kullan.",
        explanation: "Duman, kalabalık veya görme farklılığı durumunda yalnız görsel ve renkli işaret yeterli olmayabilir.",
        effect: { capacity: 0 },
        recommended: false
      },
      {
        label: "Kalabalığın çoğunluğunu izleyerek çıkışa yönel.",
        explanation: "Kalabalığın seçimi güvenli rotayı doğrulamaz; görevli ve güncel işaret izlenmelidir.",
        effect: {},
        recommended: false
      }
    ],
    check: "Alarm ve çıkış bilgisi; işitme veya görme yetersizliği bulunan kullanıcılar tarafından da algılanabiliyor mu?"
  }
};

const PAYLOAD_MAP = new Map([
  ["https://scanqr.to/bb21e661", "durak"],
  ["https://scanqr.to/a09a589f", "hastane"],
  ["https://scanqr.to/49c2c4f6", "okul"],
  ["https://scanqr.to/50366d18", "park"],
  ["https://scanqr.to/473fbabe", "ticari"],
  ["DURAK", "durak"],
  ["HASTANE", "hastane"],
  ["OKUL", "okul"],
  ["PARK", "park"],
  ["TICARI", "ticari"],
  ["SS-DURAK", "durak"],
  ["SS-HASTANE", "hastane"],
  ["SS-OKUL", "okul"],
  ["SS-PARK", "park"],
  ["SS-TICARI", "ticari"],
  ["SAFE-SIGNAL:DURAK", "durak"],
  ["SAFE-SIGNAL:HASTANE", "hastane"],
  ["SAFE-SIGNAL:OKUL", "okul"],
  ["SAFE-SIGNAL:PARK", "park"],
  ["SAFE-SIGNAL:TICARI", "ticari"]
]);

const BOOK_PAGES = [
  {
    kicker: "Bölüm 1 · Riski tanı",
    title: "Afet ile risk aynı şey değildir",
    text: "Bir tehlike; insanlar, yapılar ve hizmetlerle karşılaştığında, zarar görebilirlik yüksek ve kapasite yetersiz olduğunda kayıp riski büyür. SAFE SIGNAL geleceği tahmin etmez; riski oluşturan koşulları tartışmayı öğretir.",
    items: ["Tehlikeyi adlandır.", "Kimlerin ve nelerin maruz kaldığını belirle.", "Zararı büyüten koşulları bul.", "Riski azaltan kapasiteyi görünür kıl."],
    question: "Düşün: Aynı deprem tehlikesi iki farklı kamu alanında neden farklı sonuçlar doğurabilir?"
  },
  {
    kicker: "Bölüm 2 · Dört bileşen",
    title: "Tehlike ve maruziyeti ayır",
    text: "Tehlike zarar verme potansiyelidir. Maruziyet ise tehlike alanında bulunan insanlar, yapılar, hizmetler ve çevresel değerlerdir. Bu ikisini birbirine karıştırmadan gözlemlemek doğru soruyu kurmayı kolaylaştırır.",
    items: ["Tehlike: Ne olabilir?", "Maruziyet: Kim veya ne etkilenebilir?", "Mekânı ve zamanı dikkate al.", "Varsayımı gözlem ve güvenilir kaynakla ayır."],
    question: "Seçtiğin kamu alanında bir tehlike ve en az üç maruz unsur yaz."
  },
  {
    kicker: "Bölüm 3 · Dört bileşen",
    title: "Zarar görebilirlik ve kapasiteyi birlikte düşün",
    text: "Zarar görebilirlik kaybı büyüten koşulları; kapasite ise riski azaltan bilgi, beceri, araç, plan ve dayanışmayı anlatır. Güçlü kapasite, aynı tehlike karşısında daha güvenli kararlar alınmasını destekler.",
    items: ["Fiziksel engelleri belirle.", "Bilgi ve iletişim engellerini belirle.", "Mevcut plan ve insan desteğini bul.", "Kapasiteyi herkes için erişilebilir hâle getir."],
    question: "Aynı alanda bir zarar görebilirlik ve onu azaltabilecek bir kapasite eşleştir."
  },
  {
    kicker: "Bölüm 4 · Sinyali anla",
    title: "Renk + biçim + desen + fiil + ses",
    text: "SAFE SIGNAL işaretleri yalnız renge dayanmaz. Her aşama, farklı duyularla aynı anlamı verecek biçimde birden fazla ipucuyla sunulur.",
    items: ["Sarı üçgen ve çizgili doku: FARK ET", "Kırmızı çember ve çapraz doku: DUR", "Mavi daire ve noktalı doku: UYGULA", "Yeşil kare ve ızgara doku: GÜVENDE KAL"],
    question: "Gözlerini kapatarak yalnız kabartmalı biçimleri ayırt etmeyi dene. Hangi ek ipucu sana yardımcı oldu?"
  },
  {
    kicker: "Bölüm 5 · Kamu alanı",
    title: "Her senaryoda aynı dört soru",
    text: "Alan değişse bile karar verme yapısı değişmez. Kartlar ve QR içeriği öğrenciyi tek bir doğru cevabı ezberlemeye değil, aynı düşünme döngüsünü yeni durumlara uygulamaya çağırır.",
    items: ["Ne değişti ve tehlike nedir?", "Neye yaklaşmamalı veya dokunmamalıyım?", "Kime, neyi bildirmeliyim?", "Nerede ve hangi talimatı beklemeliyim?"],
    question: "Bu dört soruyu otobüs durağı, hastane, okul, park ve ticari alan için ayrı ayrı yanıtla."
  },
  {
    kicker: "Bölüm 6 · Akran etkinliği",
    title: "Anla, geri anlat, birlikte doğrula",
    text: "Bir öğrenci senaryo kartını okur veya dinler; diğeri davranış kartlarını sıralar. Sonra roller değişir ve her öğrenci seçiminin nedenini kendi cümlesiyle açıklar.",
    items: ["Senaryo kartını seç.", "Dört davranış kartını sırala.", "Mesajı kendi cümlenle geri anlat.", "Akranınla kontrol et; gerekçeni yaz veya seslendir."],
    question: "Yalnız doğru sırayı değil, nedenini açıklayabildin mi? Akranın farklı bir risk fark etti mi?"
  },
  {
    kicker: "Bölüm 7 · Riski azalt",
    title: "Önlem seç, değişimi yeniden değerlendir",
    text: "İyi bir eylem yalnız bir işaret eklemekle kalmaz; maruziyeti veya zarar görebilirliği azaltır ya da kapasiteyi güçlendirir. Seçtiğin önlemin kimler için işe yaradığını ve nasıl doğrulanacağını açıkla.",
    items: ["Uygulanabilir bir önlem seç.", "Hangi risk bileşenini değiştirdiğini belirt.", "Erişilebilirlik engellerini kontrol et.", "Aynı ölçekle yeniden değerlendir."],
    question: "Seçtiğin önlem riski hangi yolla azaltıyor? Etkisini hangi gözlemle doğrulayabilirsin?"
  },
  {
    kicker: "Bölüm 8 · Değerlendirme",
    title: "Teknoloji sonucu değil, davranış değişimini ölç",
    text: "Başarı; QR kodun açılmasıyla değil, öğrencinin ilk güvenli davranışı doğru seçmesi, tehlikeli müdahaleden kaçınması ve yetkili bildirimini doğru kurmasıyla değerlendirilir.",
    items: ["Ön uygulamada ilk davranışı kaydet.", "Öğrenme etkinliğini uygula.", "Yeni senaryoyla son uygulama yap.", "İsimsiz sonuçları karşılaştır; gerçek veriyi olduğu gibi raporla."],
    question: "Son uygulamada hangi davranış gelişti? Hangi kartın ya da erişilebilirlik ipucunun yeniden tasarlanması gerekiyor?"
  }
];

const state = {
  scenarioKey: "durak",
  mode: "pre",
  selected: [],
  choiceOrder: [],
  bookIndex: 0,
  riskScenarioKey: "durak",
  riskFactors: { hazard: null, exposure: null, vulnerability: null, capacity: null },
  mitigationIndex: null,
  stream: null,
  animationFrame: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function announce(message) {
  const announcer = $("#app-announcer");
  announcer.textContent = "";
  window.setTimeout(() => { announcer.textContent = message; }, 30);
}

function normalizeText(value) {
  return String(value || "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/[İIı]/g, "I")
    .replace(/Ş/g, "S")
    .replace(/Ğ/g, "G")
    .replace(/Ü/g, "U")
    .replace(/Ö/g, "O")
    .replace(/Ç/g, "C")
    .toUpperCase();
}

function resolvePayload(value) {
  const trimmed = String(value || "").trim().replace(/\/+$/, "");
  let exactUrlKey = trimmed.toLowerCase();
  try {
    const parsed = new URL(trimmed);
    exactUrlKey = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "").toLowerCase();
  } catch (_) {
    // Kısa kart kodları URL değildir; aşağıdaki yerel eşleştirmeye devam edilir.
  }
  for (const [payload, key] of PAYLOAD_MAP.entries()) {
    if (payload.startsWith("http") && payload.toLowerCase() === exactUrlKey) return key;
  }
  return PAYLOAD_MAP.get(normalizeText(trimmed)) || null;
}

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createTabs() {
  const tabs = $("#area-tabs");
  tabs.innerHTML = "";
  Object.entries(SCENARIOS).forEach(([key, scenario], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "area-tab";
    button.id = `tab-${key}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "scenario-panel");
    button.setAttribute("aria-selected", key === state.scenarioKey ? "true" : "false");
    button.tabIndex = key === state.scenarioKey ? 0 : -1;
    button.dataset.scenario = key;
    button.innerHTML = `<span class="tab-icon" aria-hidden="true">${scenario.icon}</span><span>${scenario.label}</span>`;
    button.addEventListener("click", () => selectScenario(key));
    button.addEventListener("keydown", event => handleTabKeys(event, index));
    tabs.appendChild(button);
  });
}

function createRiskTabs() {
  const tabs = $("#risk-area-tabs");
  tabs.innerHTML = "";
  Object.entries(SCENARIOS).forEach(([key, scenario], index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "risk-area-tab";
    button.id = `risk-tab-${key}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "risk-panel");
    button.setAttribute("aria-selected", key === state.scenarioKey ? "true" : "false");
    button.tabIndex = key === state.scenarioKey ? 0 : -1;
    button.dataset.scenario = key;
    button.innerHTML = `<span aria-hidden="true">${scenario.icon}</span><span>${scenario.label}</span>`;
    button.addEventListener("click", () => {
      selectScenario(key);
      $("#risk-scene-title").focus();
    });
    button.addEventListener("keydown", event => handleRiskTabKeys(event, index));
    tabs.appendChild(button);
  });
}

function handleRiskTabKeys(event, index) {
  const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  const scenarioKeys = Object.keys(SCENARIOS);
  let nextIndex = index;
  if (event.key === "ArrowRight") nextIndex = (index + 1) % scenarioKeys.length;
  if (event.key === "ArrowLeft") nextIndex = (index - 1 + scenarioKeys.length) % scenarioKeys.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = scenarioKeys.length - 1;
  selectScenario(scenarioKeys[nextIndex]);
  $(`#risk-tab-${scenarioKeys[nextIndex]}`).focus();
}

function handleTabKeys(event, index) {
  const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
  if (!keys.includes(event.key)) return;
  event.preventDefault();
  const scenarioKeys = Object.keys(SCENARIOS);
  let nextIndex = index;
  if (event.key === "ArrowRight") nextIndex = (index + 1) % scenarioKeys.length;
  if (event.key === "ArrowLeft") nextIndex = (index - 1 + scenarioKeys.length) % scenarioKeys.length;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = scenarioKeys.length - 1;
  selectScenario(scenarioKeys[nextIndex]);
  $(`#tab-${scenarioKeys[nextIndex]}`).focus();
}

function selectScenario(key, options = {}) {
  if (!SCENARIOS[key]) return;
  stopScenarioAudio();
  state.scenarioKey = key;
  state.selected = [];
  const scenario = SCENARIOS[key];

  $$(".area-tab").forEach(tab => {
    const isActive = tab.dataset.scenario === key;
    tab.setAttribute("aria-selected", isActive ? "true" : "false");
    tab.tabIndex = isActive ? 0 : -1;
  });
  $$(".risk-area-tab").forEach(tab => {
    const isActive = tab.dataset.scenario === key;
    tab.setAttribute("aria-selected", isActive ? "true" : "false");
    tab.tabIndex = isActive ? 0 : -1;
  });

  $("#scenario-location").textContent = scenario.location;
  $("#scenario-name").textContent = scenario.name;
  $("#scenario-prompt").textContent = scenario.prompt;
  $("#scenario-image").src = scenario.image;
  $("#scenario-image").alt = `${scenario.label} için önceki projede hazırlanmış fiziksel alan kartı`;
  $("#scenario-audio").src = scenario.audio;
  $("#scenario-panel").setAttribute("aria-labelledby", `tab-${key}`);
  renderSequence();
  renderRiskArea();

  if (options.fromScan) {
    $("#eylem").scrollIntoView({ behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => {
      const heading = $("#scenario-name");
      heading.tabIndex = -1;
      heading.focus();
    }, 250);
  }
}

function resetRiskAssessment(options = {}) {
  state.riskFactors = { hazard: null, exposure: null, vulnerability: null, capacity: null };
  state.mitigationIndex = null;
  $$(".risk-scale button").forEach(button => {
    button.classList.remove("is-selected");
    button.setAttribute("aria-pressed", "false");
  });
  $("#priority-score").textContent = "—";
  $("#priority-title").textContent = "Dört bileşeni seç";
  $("#priority-explanation").textContent = "Sonuç, hangi koşulların riski büyüttüğünü tartışmak için kullanılacak.";
  $("#mitigation-feedback").textContent = "";
  $("#mitigation-feedback").className = "feedback";
  $("#create-risk-sheet").disabled = true;
  $("#risk-action-sheet").hidden = true;
  if (!options.silent) announce("Risk değerlendirmesi sıfırlandı.");
}

function riskScore(factors) {
  const { hazard, exposure, vulnerability, capacity } = factors;
  if (![hazard, exposure, vulnerability, capacity].every(Number.isFinite)) return null;
  return (hazard * exposure * vulnerability) / capacity;
}

function priorityLevel(score) {
  if (score >= 12) return {
    name: "Yüksek öğrenme önceliği",
    className: "high",
    explanation: "Birden fazla koşul riski büyütüyor. Önce maruziyeti ve zarar görebilirliği azaltan, ardından kapasiteyi güçlendiren eylemleri tartış."
  };
  if (score >= 5) return {
    name: "Orta öğrenme önceliği",
    className: "medium",
    explanation: "Risk bileşenlerinden en az biri belirgin. Seçilecek önlemin hangi bileşeni değiştirdiğini açıkla."
  };
  return {
    name: "İzleme ve geliştirme önceliği",
    className: "low",
    explanation: "Mevcut kapasite riski sınırlıyor olabilir. Yine de erişilebilirlik ve yeni koşullar için önlemleri sınamaya devam et."
  };
}

function adjustedFactors(action) {
  const result = { ...state.riskFactors };
  Object.entries(action.effect || {}).forEach(([factor, change]) => {
    result[factor] = Math.max(1, Math.min(3, result[factor] + change));
  });
  return result;
}

function renderRiskArea() {
  const key = state.scenarioKey;
  const scenario = SCENARIOS[key];
  const model = RISK_MODELS[key];
  if (!scenario || !model) return;

  if (state.riskScenarioKey !== key) {
    state.riskScenarioKey = key;
    resetRiskAssessment({ silent: true });
  }

  const title = $("#risk-scene-title");
  title.tabIndex = -1;
  title.textContent = scenario.name;
  $("#risk-scene-location").textContent = scenario.location;
  $("#risk-scene-prompt").textContent = scenario.prompt;
  $("#risk-scene-image").src = scenario.image;
  $("#risk-scene-image").alt = `${scenario.label} için önceki projede hazırlanmış alan kartı; risk bileşenlerini inceleme görseli`;
  $("#risk-panel").setAttribute("aria-labelledby", `risk-tab-${key}`);

  const labels = {
    hazard: "Tehlike",
    exposure: "Maruziyet",
    vulnerability: "Zarar görebilirlik",
    capacity: "Kapasite"
  };
  $("#risk-components").innerHTML = Object.entries(model.components)
    .map(([keyName, value]) => `<div><dt>${labels[keyName]}</dt><dd>${value}</dd></div>`)
    .join("");

  const factorsComplete = Object.values(state.riskFactors).every(Number.isFinite);
  const options = $("#mitigation-options");
  options.innerHTML = "";
  model.actions.forEach((action, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mitigation-option";
    button.disabled = !factorsComplete;
    button.dataset.index = String(index);
    button.setAttribute("aria-pressed", state.mitigationIndex === index ? "true" : "false");
    button.innerHTML = `<span>${String.fromCharCode(65 + index)}</span>${action.label}`;
    button.addEventListener("click", () => selectMitigation(index));
    options.appendChild(button);
  });
}

function updateRiskAssessment() {
  const score = riskScore(state.riskFactors);
  if (score === null) {
    $("#priority-score").textContent = "—";
    $("#priority-title").textContent = "Dört bileşeni seç";
    $("#priority-explanation").textContent = "Sonuç, hangi koşulların riski büyüttüğünü tartışmak için kullanılacak.";
    state.mitigationIndex = null;
    renderRiskArea();
    return;
  }
  const level = priorityLevel(score);
  const panel = $(".priority-panel");
  panel.dataset.level = level.className;
  $("#priority-score").textContent = score.toFixed(1);
  $("#priority-title").textContent = level.name;
  $("#priority-explanation").textContent = level.explanation;
  renderRiskArea();
  announce(`${level.name}. Eğitim önceliği değeri ${score.toFixed(1)}.`);
}

function chooseRiskFactor(button) {
  const fieldset = button.closest(".risk-factor");
  const factor = fieldset.dataset.factor;
  const value = Number(button.dataset.value);
  state.riskFactors[factor] = value;
  $$(".risk-scale button", fieldset).forEach(option => {
    const selected = option === button;
    option.classList.toggle("is-selected", selected);
    option.setAttribute("aria-pressed", selected ? "true" : "false");
  });
  state.mitigationIndex = null;
  $("#mitigation-feedback").textContent = "";
  $("#create-risk-sheet").disabled = true;
  $("#risk-action-sheet").hidden = true;
  updateRiskAssessment();
}

function selectMitigation(index) {
  const model = RISK_MODELS[state.scenarioKey];
  const action = model.actions[index];
  if (!action) return;
  state.mitigationIndex = index;
  $$(".mitigation-option").forEach((button, buttonIndex) => {
    button.setAttribute("aria-pressed", buttonIndex === index ? "true" : "false");
  });
  const before = riskScore(state.riskFactors);
  const after = riskScore(adjustedFactors(action));
  const feedback = $("#mitigation-feedback");
  feedback.textContent = action.recommended
    ? `${action.explanation} Eğitim modelinde öncelik ${before.toFixed(1)} değerinden ${after.toFixed(1)} değerine iner.`
    : `${action.explanation} Bu seçim tek başına yeterli bir risk azaltma eylemi değildir.`;
  feedback.className = `feedback ${action.recommended ? "success" : "error"}`;
  $("#create-risk-sheet").disabled = false;
  announce(feedback.textContent);
}

function createRiskActionSheet() {
  const scenario = SCENARIOS[state.scenarioKey];
  const model = RISK_MODELS[state.scenarioKey];
  const action = model.actions[state.mitigationIndex];
  if (!action) return;
  const before = riskScore(state.riskFactors);
  const after = riskScore(adjustedFactors(action));
  const levelNames = { 1: "1 · düşük/sınırlı", 2: "2 · orta", 3: "3 · yüksek/güçlü" };
  $("#risk-sheet-title").textContent = `${scenario.label}: ${scenario.name}`;
  $("#risk-sheet-summary").textContent = action.recommended
    ? "Seçilen eylem, risk bileşenlerini değiştiren uygulanabilir bir azaltma önerisidir."
    : "Seçilen eylem tek başına yeterli değildir; kartı akranınla inceleyip daha kapsayıcı bir önlem geliştir.";
  const rows = [
    ["Tehlike", levelNames[state.riskFactors.hazard]],
    ["Maruziyet", levelNames[state.riskFactors.exposure]],
    ["Zarar görebilirlik", levelNames[state.riskFactors.vulnerability]],
    ["Kapasite", levelNames[state.riskFactors.capacity]],
    ["Eğitim önceliği", `${before.toFixed(1)} → eylem sonrası model ${after.toFixed(1)}`],
    ["Seçilen eylem", action.label],
    ["Doğrulama sorusu", model.check]
  ];
  $("#risk-sheet-details").innerHTML = rows.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("");
  const sheet = $("#risk-action-sheet");
  sheet.hidden = false;
  sheet.focus();
  announce("Yerel risk eylem kartı oluşturuldu.");
}

function printRiskSheet() {
  document.body.classList.add("print-risk-only");
  const cleanup = () => {
    document.body.classList.remove("print-risk-only");
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  window.setTimeout(() => window.print(), 80);
}

function setMode(mode) {
  if (!["pre", "learn", "post"].includes(mode)) return;
  state.mode = mode;
  state.selected = [];
  $$(".mode-button").forEach(button => {
    const isActive = button.dataset.mode === mode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
  const descriptions = {
    pre: "İpucu olmadan dört kartı sırayla seç.",
    learn: "Kartlar doğru öğrenme sırasındadır; her aşamayı sesli olarak gerekçelendir.",
    post: "Yeni duruma aktarımı görmek için kartları yeniden, ipucu olmadan sırala."
  };
  $("#mode-description").textContent = descriptions[mode];
  renderSequence();
  announce(`${$(".mode-button.is-active").textContent} aşaması seçildi.`);
}

function renderSequence() {
  const scenario = SCENARIOS[state.scenarioKey];
  const indices = scenario.actions.map((_, index) => index);
  state.choiceOrder = state.mode === "learn" ? indices : shuffle(indices);
  state.selected = [];
  $("#sequence-feedback").textContent = "";
  $("#sequence-feedback").className = "feedback";
  $("#check-sequence").disabled = true;

  const choices = $("#action-choices");
  choices.innerHTML = "";
  state.choiceOrder.forEach(actionIndex => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `action-choice phase-${actionIndex}`;
    button.dataset.actionIndex = String(actionIndex);
    button.dataset.symbol = ["!", "×", "→", "✓"][actionIndex];
    button.setAttribute("aria-pressed", "false");
    const phaseText = state.mode === "learn" ? `${actionIndex + 1}. aşama` : "Davranış kartı";
    button.innerHTML = `<span class="choice-step">${phaseText}</span>${scenario.actions[actionIndex]}`;
    button.addEventListener("click", () => chooseAction(button, actionIndex));
    choices.appendChild(button);
  });
  updateSelectionList();
}

function chooseAction(button, actionIndex) {
  if (state.selected.includes(actionIndex) || state.selected.length >= 4) return;
  state.selected.push(actionIndex);
  button.disabled = true;
  button.setAttribute("aria-pressed", "true");
  updateSelectionList();
  announce(`${state.selected.length}. sıraya eklendi: ${SCENARIOS[state.scenarioKey].actions[actionIndex]}`);
}

function updateSelectionList() {
  const list = $("#selected-actions");
  list.innerHTML = "";
  state.selected.forEach(actionIndex => {
    const item = document.createElement("li");
    item.textContent = SCENARIOS[state.scenarioKey].actions[actionIndex];
    list.appendChild(item);
  });
  $("#selection-count").textContent = `${state.selected.length}/4`;
  $("#check-sequence").disabled = state.selected.length !== 4;
}

function resetSequence() {
  state.selected = [];
  $$(".action-choice").forEach(button => {
    button.disabled = false;
    button.setAttribute("aria-pressed", "false");
  });
  $("#sequence-feedback").textContent = "";
  $("#sequence-feedback").className = "feedback";
  updateSelectionList();
  announce("Seçim sırası sıfırlandı.");
}

function checkSequence() {
  const isCorrect = state.selected.every((value, index) => value === index);
  const feedback = $("#sequence-feedback");
  if (isCorrect) {
    feedback.textContent = "Doğru sıra: Fark et → Dur → Uygula → Güvende kal. Şimdi nedenini kendi cümlenle anlat.";
    feedback.className = "feedback success";
  } else {
    const firstError = state.selected.findIndex((value, index) => value !== index);
    feedback.textContent = `${firstError + 1}. kartı yeniden düşün. Önce tehlikeyi fark et; sonra tehlikeli müdahaleyi durdur.`;
    feedback.className = "feedback error";
  }
  announce(feedback.textContent);
}

function playScenarioAudio() {
  const audio = $("#scenario-audio");
  audio.play().then(() => {
    $("#play-audio").textContent = "Sesi duraklat";
    announce("Mevcut alan kartının sesi çalıyor.");
  }).catch(() => announce("Ses dosyası oynatılamadı."));
}

function stopScenarioAudio() {
  const audio = $("#scenario-audio");
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
  const button = $("#play-audio");
  if (button) button.textContent = "Mevcut kart sesini dinle";
}

function toggleScenarioAudio() {
  const audio = $("#scenario-audio");
  if (audio.paused) playScenarioAudio();
  else {
    audio.pause();
    $("#play-audio").textContent = "Sese devam et";
    announce("Ses duraklatıldı.");
  }
}

function setScanResult(message, status = "neutral") {
  const result = $("#scan-result");
  const prefix = status === "success" ? "Kod eşleşti" : status === "error" ? "Kod eşleşmedi" : "Tarama sonucu";
  result.innerHTML = "";
  const strong = document.createElement("strong");
  const paragraph = document.createElement("p");
  strong.textContent = prefix;
  paragraph.textContent = message;
  result.append(strong, paragraph);
  result.focus();
  announce(`${prefix}. ${message}`);
}

function handleQrValue(value) {
  const key = resolvePayload(value);
  if (!key) {
    setScanResult("Bu kod SAFE SIGNAL senaryolarıyla eşleşmedi. Karttaki kısa kodu elle yazmayı dene.", "error");
    return false;
  }
  const scenario = SCENARIOS[key];
  setScanResult(`${scenario.label} kartı tanındı. ${scenario.name} senaryosu açıldı.`, "success");
  selectScenario(key, { fromScan: true });
  return true;
}

function stopQrCamera() {
  if (state.animationFrame) window.cancelAnimationFrame(state.animationFrame);
  state.animationFrame = null;
  if (state.stream) state.stream.getTracks().forEach(track => track.stop());
  state.stream = null;
  const video = $("#qr-video");
  if (video) video.srcObject = null;
  $(".video-shell")?.classList.remove("is-scanning");
  const button = $("#camera-toggle");
  if (button) {
    button.textContent = "Kamerayı aç";
    button.setAttribute("aria-pressed", "false");
  }
}

function scanFrame() {
  const video = $("#qr-video");
  const canvas = $("#qr-canvas");
  if (!state.stream || !state.stream.active) return;
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && window.jsQR) {
    const maxWidth = 960;
    const scale = Math.min(1, maxWidth / video.videoWidth);
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = window.jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: "attemptBoth" });
    if (code && handleQrValue(code.data)) {
      stopQrCamera();
      return;
    }
  }
  state.animationFrame = window.requestAnimationFrame(scanFrame);
}

async function startQrCamera() {
  if (!window.isSecureContext && location.hostname !== "localhost") {
    setScanResult("Kamera yalnız HTTPS bağlantısında açılabilir. QR resmi seçebilir veya kısa kodu yazabilirsin.", "error");
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    setScanResult("Bu tarayıcı kamera erişimini desteklemiyor. QR resmi seçebilir veya kısa kodu yazabilirsin.", "error");
    return;
  }
  if (!window.jsQR) {
    setScanResult("QR çözümleyici yüklenemedi. İnternet bağlantısını kontrol et veya kısa kodu yaz.", "error");
    return;
  }
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    const video = $("#qr-video");
    video.srcObject = state.stream;
    await video.play();
    $(".video-shell").classList.add("is-scanning");
    $("#camera-toggle").textContent = "Kamerayı kapat";
    $("#camera-toggle").setAttribute("aria-pressed", "true");
    setScanResult("Kamera açık. QR kodunu çerçevenin içine getir.");
    state.animationFrame = window.requestAnimationFrame(scanFrame);
  } catch (error) {
    stopQrCamera();
    const denied = error?.name === "NotAllowedError";
    setScanResult(denied ? "Kamera izni verilmedi. QR resmi seçebilir veya kısa kodu yazabilirsin." : "Kamera açılamadı. Başka bir yöntemle devam edebilirsin.", "error");
  }
}

function toggleQrCamera() {
  if (state.stream?.active) stopQrCamera();
  else startQrCamera();
}

function scanImageFile(file) {
  if (!file) return;
  if (!window.jsQR) {
    setScanResult("QR çözümleyici yüklenemedi. Kısa kodu yazarak devam edebilirsin.", "error");
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => setScanResult("Seçilen resim okunamadı.", "error");
  reader.onload = event => {
    const image = new Image();
    image.onerror = () => setScanResult("Seçilen dosya geçerli bir resim değil.", "error");
    image.onload = () => {
      const maxSide = 1800;
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = $("#qr-canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = window.jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: "attemptBoth" });
      if (code) handleQrValue(code.data);
      else setScanResult("Bu resimde okunabilir bir QR kod bulunamadı.", "error");
      $("#qr-file").value = "";
    };
    image.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function renderBookPage(options = {}) {
  const page = BOOK_PAGES[state.bookIndex];
  const pageEl = $("#book-page");
  pageEl.innerHTML = `
    <p class="book-kicker">${page.kicker}</p>
    <h3>${page.title}</h3>
    <p>${page.text}</p>
    <ul>${page.items.map(item => `<li>${item}</li>`).join("")}</ul>
    <div class="book-question">${page.question}</div>
  `;
  $("#book-page-number").textContent = String(state.bookIndex + 1);
  $("#book-page-total").textContent = String(BOOK_PAGES.length);
  $("#book-progress-bar").style.width = `${((state.bookIndex + 1) / BOOK_PAGES.length) * 100}%`;
  $("#book-prev").disabled = state.bookIndex === 0;
  $("#book-next").disabled = state.bookIndex === BOOK_PAGES.length - 1;
  if (options.focus) {
    pageEl.focus();
    announce(`${state.bookIndex + 1}. sayfa: ${page.title}`);
  }
}

function changeBookPage(direction) {
  state.bookIndex = Math.max(0, Math.min(BOOK_PAGES.length - 1, state.bookIndex + direction));
  renderBookPage({ focus: true });
}

function createPrintableBook() {
  const container = $("#print-book-pages");
  container.innerHTML = BOOK_PAGES.map((page, index) => `
    <article class="print-book-page">
      <p class="book-kicker">SAFE SIGNAL · ${page.kicker}</p>
      <h2>${page.title}</h2>
      <p>${page.text}</p>
      <ul>${page.items.map(item => `<li>${item}</li>`).join("")}</ul>
      <div class="book-question"><strong>Etkinlik:</strong> ${page.question}</div>
      <p class="print-page-no">${index + 1} / ${BOOK_PAGES.length}</p>
    </article>
  `).join("");
}

function printBook() {
  document.body.classList.add("print-book-only");
  $("#print-book-pages").setAttribute("aria-hidden", "false");
  const cleanup = () => {
    document.body.classList.remove("print-book-only");
    $("#print-book-pages").setAttribute("aria-hidden", "true");
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  window.setTimeout(() => window.print(), 80);
}

function initAccessibilityControls() {
  const settings = [
    { id: "contrast-toggle", className: "high-contrast", storage: "safeSignalContrast" },
    { id: "text-size-toggle", className: "large-text", storage: "safeSignalLargeText" },
    { id: "motion-toggle", className: "reduce-motion", storage: "safeSignalReducedMotion" }
  ];
  settings.forEach(setting => {
    const button = $(`#${setting.id}`);
    const saved = localStorage.getItem(setting.storage) === "true";
    document.body.classList.toggle(setting.className, saved);
    button.setAttribute("aria-pressed", saved ? "true" : "false");
    button.addEventListener("click", () => {
      const active = !document.body.classList.contains(setting.className);
      document.body.classList.toggle(setting.className, active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
      localStorage.setItem(setting.storage, String(active));
      announce(`${button.textContent.trim()} ${active ? "açıldı" : "kapatıldı"}.`);
    });
  });
}

function initMenu() {
  const button = $("#menu-toggle");
  const menu = $("#primary-menu");
  button.addEventListener("click", () => {
    const open = !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("a", menu).forEach(link => link.addEventListener("click", () => {
    menu.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
  }));
}

function initEvents() {
  $$(".risk-scale button").forEach(button => button.addEventListener("click", () => chooseRiskFactor(button)));
  $("#reset-risk").addEventListener("click", () => resetRiskAssessment());
  $("#create-risk-sheet").addEventListener("click", createRiskActionSheet);
  $("#print-risk-sheet").addEventListener("click", printRiskSheet);
  $("#continue-to-signal").addEventListener("click", () => {
    $("#sinyal").scrollIntoView({ behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth", block: "start" });
    $("#method-title").tabIndex = -1;
    $("#method-title").focus({ preventScroll: true });
  });
  $$(".mode-button").forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));
  $("#reset-sequence").addEventListener("click", resetSequence);
  $("#check-sequence").addEventListener("click", checkSequence);
  $("#play-audio").addEventListener("click", toggleScenarioAudio);
  $("#stop-audio").addEventListener("click", stopScenarioAudio);
  $("#scenario-audio").addEventListener("ended", () => { $("#play-audio").textContent = "Mevcut kart sesini dinle"; });
  $("#camera-toggle").addEventListener("click", toggleQrCamera);
  $("#qr-file-button").addEventListener("click", () => $("#qr-file").click());
  $("#qr-file").addEventListener("change", event => scanImageFile(event.target.files?.[0]));
  $("#manual-code-form").addEventListener("submit", event => {
    event.preventDefault();
    handleQrValue($("#manual-code").value);
  });
  $$('[data-manual-code]').forEach(button => button.addEventListener("click", () => {
    $("#manual-code").value = button.dataset.manualCode;
    handleQrValue(button.dataset.manualCode);
  }));
  $("#book-prev").addEventListener("click", () => changeBookPage(-1));
  $("#book-next").addEventListener("click", () => changeBookPage(1));
  $("#print-book").addEventListener("click", printBook);
  $$(".print-trigger").forEach(button => button.addEventListener("click", printBook));
  $$(".is-placeholder").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    announce("Bu PDF dosyası henüz hazırlanıyor. Etkileşimli kitabı tarayıcıdan PDF olarak kaydedebilirsin.");
  }));
  window.addEventListener("pagehide", stopQrCamera);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopQrCamera(); });
}

function initServiceWorker() {
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

function init() {
  initAccessibilityControls();
  initMenu();
  createRiskTabs();
  createTabs();
  selectScenario(state.scenarioKey);
  createPrintableBook();
  renderBookPage();
  initEvents();
  initServiceWorker();
  $("#current-year").textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", init);
