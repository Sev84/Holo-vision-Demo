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
    kicker: "Bölüm 1 · Başlangıç",
    title: "Afet değil, riski azaltan davranış öğrenilir",
    text: "Deprem, sel, yangın veya fırtına sonrasında asıl zarar; hasarlı kabloya dokunmak, kapalı geçide girmek ya da dumanlı alana dönmek gibi ikincil risklerle büyüyebilir.",
    items: ["Tehlikeyi çevredeki değişimden fark et.", "Kendini tehlikeye atmadan uzaklaş.", "Yetkili kişiye doğru ve kısa bilgi ver."],
    question: "Düşün: Okulunda veya yakınındaki bir kamu alanında afet sonrasında hangi ikincil risk oluşabilir?"
  },
  {
    kicker: "Bölüm 2 · Ortak dil",
    title: "Renk + biçim + desen + fiil + ses",
    text: "SAFE SIGNAL işaretleri yalnız renge dayanmaz. Her aşama, farklı duyularla aynı anlamı verecek biçimde birden fazla ipucuyla sunulur.",
    items: ["Sarı üçgen ve çizgili doku: FARK ET", "Kırmızı çember ve çapraz doku: DUR", "Mavi daire ve noktalı doku: UYGULA", "Yeşil kare ve ızgara doku: GÜVENDE KAL"],
    question: "Gözlerini kapatarak yalnız kabartmalı biçimleri ayırt etmeyi dene. Hangi ek ipucu sana yardımcı oldu?"
  },
  {
    kicker: "Bölüm 3 · Kamu alanı",
    title: "Her senaryoda aynı dört soru",
    text: "Alan değişse bile karar verme yapısı değişmez. Kartlar ve QR içeriği öğrenciyi tek bir doğru cevabı ezberlemeye değil, aynı düşünme döngüsünü yeni durumlara uygulamaya çağırır.",
    items: ["Ne değişti ve tehlike nedir?", "Neye yaklaşmamalı veya dokunmamalıyım?", "Kime, neyi bildirmeliyim?", "Nerede ve hangi talimatı beklemeliyim?"],
    question: "Bu dört soruyu otobüs durağı, hastane, okul, park ve ticari alan için ayrı ayrı yanıtla."
  },
  {
    kicker: "Bölüm 4 · Akran etkinliği",
    title: "Anla, geri anlat, birlikte doğrula",
    text: "Bir öğrenci senaryo kartını okur veya dinler; diğeri davranış kartlarını sıralar. Sonra roller değişir ve her öğrenci seçiminin nedenini kendi cümlesiyle açıklar.",
    items: ["Senaryo kartını seç.", "Dört davranış kartını sırala.", "Mesajı kendi cümlenle geri anlat.", "Akranınla kontrol et; gerekçeni yaz veya seslendir."],
    question: "Yalnız doğru sırayı değil, nedenini açıklayabildin mi? Akranın farklı bir risk fark etti mi?"
  },
  {
    kicker: "Bölüm 5 · Değerlendirme",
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

  $("#scenario-location").textContent = scenario.location;
  $("#scenario-name").textContent = scenario.name;
  $("#scenario-prompt").textContent = scenario.prompt;
  $("#scenario-image").src = scenario.image;
  $("#scenario-image").alt = `${scenario.label} için önceki projede hazırlanmış fiziksel alan kartı`;
  $("#scenario-audio").src = scenario.audio;
  $("#scenario-panel").setAttribute("aria-labelledby", `tab-${key}`);
  renderSequence();

  if (options.fromScan) {
    $("#senaryolar").scrollIntoView({ behavior: document.body.classList.contains("reduce-motion") ? "auto" : "smooth", block: "start" });
    window.setTimeout(() => {
      const heading = $("#scenario-name");
      heading.tabIndex = -1;
      heading.focus();
    }, 250);
  }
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
  createTabs();
  selectScenario(state.scenarioKey);
  createPrintableBook();
  renderBookPage();
  initEvents();
  initServiceWorker();
  $("#current-year").textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", init);
