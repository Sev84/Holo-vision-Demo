import { getApps, initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { get, getDatabase, onValue, push, ref, serverTimestamp, set } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-database.js";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC6bzCWUnA52vsrtOL4dWKTX6QIkUDxy8I",
  authDomain: "bioalg0co2.firebaseapp.com",
  databaseURL: "https://bioalg0co2-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "bioalg0co2",
  storageBucket: "bioalg0co2.firebasestorage.app",
  messagingSenderId: "486466941413",
  appId: "1:486466941413:web:6f5afcd08edc863c57bf0c"
};

const ROOT_PATH = "safeSignal/v1";
const RECORDS_PATH = `${ROOT_PATH}/pilotRecords`;
const LOCATION_LABELS = {
  kayasehir_okul: "Kayaşehir · okul",
  kayasehir_durak: "Kayaşehir · otobüs durağı",
  park: "Park / açık alan",
  hastane: "Sağlık hizmeti alanı",
  ticari: "Ticari alan",
  diger_okul: "Diğer okul"
};
const SCENARIO_KEYS = new Set(["durak", "okul", "park", "hastane", "ticari"]);
const DURATION_BANDS = new Set(["0-15", "16-30", "31-45", "46-60", "60+"]);

let database = null;
let recordsReference = null;
let authenticatedWriteReady = false;

const byId = id => document.getElementById(id);

function setConnectionStatus(kind, title, detail) {
  const card = document.querySelector(".firebase-status-card");
  const titleElement = byId("firebase-status-title");
  const detailElement = byId("firebase-status-detail");
  if (!card || !titleElement || !detailElement) return;
  card.dataset.status = kind;
  titleElement.textContent = title;
  detailElement.textContent = detail;
}

function setFormFeedback(message, kind = "neutral") {
  const feedback = byId("pilot-form-feedback");
  if (!feedback) return;
  feedback.textContent = message;
  feedback.className = `feedback${kind === "neutral" ? "" : ` ${kind}`}`;
}

function normalizeRecord(value) {
  if (!value || typeof value !== "object") return null;
  const participants = Number(value.participants);
  const preCorrect = Number(value.preCorrect);
  const postCorrect = Number(value.postCorrect);
  if (!Object.hasOwn(LOCATION_LABELS, value.location)) return null;
  if (!SCENARIO_KEYS.has(value.scenario)) return null;
  if (!Number.isInteger(participants) || participants < 1 || participants > 60) return null;
  if (!Number.isInteger(preCorrect) || preCorrect < 0 || preCorrect > participants) return null;
  if (!Number.isInteger(postCorrect) || postCorrect < 0 || postCorrect > participants) return null;
  if (!DURATION_BANDS.has(value.durationBand)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value.date || ""))) return null;
  return {
    location: value.location,
    scenario: value.scenario,
    participants,
    preCorrect,
    postCorrect,
    durationBand: value.durationBand,
    date: value.date
  };
}

function renderLocationStats(records, totalParticipants) {
  const container = byId("location-stat-list");
  if (!container) return;
  container.replaceChildren();

  if (totalParticipants < 10) {
    const note = document.createElement("p");
    note.className = "empty-state";
    note.textContent = records.length
      ? "Gizlilik eşiği için en az 10 toplam katılımcı gerekir."
      : "Henüz doğrulanmış pilot kaydı yok.";
    container.appendChild(note);
    return;
  }

  const totals = new Map();
  records.forEach(record => {
    totals.set(record.location, (totals.get(record.location) || 0) + record.participants);
  });

  [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .forEach(([location, participants]) => {
      const row = document.createElement("div");
      const label = document.createElement("span");
      const value = document.createElement("strong");
      const bar = document.createElement("i");
      label.textContent = LOCATION_LABELS[location];
      value.textContent = `${participants} katılımcı`;
      bar.style.setProperty("--share", `${Math.max(4, Math.round((participants / totalParticipants) * 100))}%`);
      row.append(label, value, bar);
      container.appendChild(row);
    });
}

function renderDashboard(rawValue) {
  const records = Object.values(rawValue || {}).map(normalizeRecord).filter(Boolean);
  const sessions = records.length;
  const participants = records.reduce((sum, record) => sum + record.participants, 0);
  const preCorrect = records.reduce((sum, record) => sum + record.preCorrect, 0);
  const postCorrect = records.reduce((sum, record) => sum + record.postCorrect, 0);
  const preRate = participants ? Math.round((preCorrect / participants) * 100) : null;
  const postRate = participants ? Math.round((postCorrect / participants) * 100) : null;
  const improvement = preRate === null || postRate === null ? null : postRate - preRate;

  byId("stat-sessions").textContent = String(sessions);
  byId("stat-participants").textContent = String(participants);
  byId("stat-pre-rate").textContent = preRate === null ? "—" : `%${preRate}`;
  byId("stat-post-rate").textContent = postRate === null ? "—" : `%${postRate}`;
  byId("stat-improvement").textContent = improvement === null
    ? "Veri bekleniyor"
    : `${improvement >= 0 ? "+" : ""}${improvement} yüzde puan`;
  renderLocationStats(records, participants);
}

function validateForm(form) {
  const formData = new FormData(form);
  const participants = Number(formData.get("participants"));
  const preCorrect = Number(formData.get("preCorrect"));
  const postCorrect = Number(formData.get("postCorrect"));
  const location = String(formData.get("location") || "");
  const scenario = String(formData.get("scenario") || "");
  const durationBand = String(formData.get("durationBand") || "");
  const date = String(formData.get("date") || "");

  if (!Object.hasOwn(LOCATION_LABELS, location) || !SCENARIO_KEYS.has(scenario) || !DURATION_BANDS.has(durationBand)) {
    throw new Error("Alan, senaryo ve süre seçimlerini tamamlayın.");
  }
  if (!Number.isInteger(participants) || participants < 1 || participants > 60) {
    throw new Error("Katılımcı sayısı 1–60 arasında olmalıdır.");
  }
  if (!Number.isInteger(preCorrect) || preCorrect < 0 || preCorrect > participants) {
    throw new Error("Ön uygulama doğru sayısı katılımcı sayısını aşamaz.");
  }
  if (!Number.isInteger(postCorrect) || postCorrect < 0 || postCorrect > participants) {
    throw new Error("Son uygulama doğru sayısı katılımcı sayısını aşamaz.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error("Geçerli bir uygulama tarihi seçin.");
  }
  if (!byId("pilot-consent").checked) {
    throw new Error("Toplu ve kişisel verisiz kayıt onayını işaretleyin.");
  }

  return {
    district: "Başakşehir",
    location,
    scenario,
    participants,
    preCorrect,
    postCorrect,
    durationBand,
    date,
    source: "teacher-aggregate",
    schemaVersion: 1,
    createdAt: serverTimestamp()
  };
}

async function submitPilotRecord(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = byId("pilot-submit");

  if (!database || !recordsReference || !authenticatedWriteReady) {
    setFormFeedback("Güvenli kayıt oturumu henüz etkin değil. Firebase Anonymous Authentication ayarını kontrol edin.", "error");
    return;
  }

  try {
    const record = validateForm(form);
    submitButton.disabled = true;
    setFormFeedback("Toplu sonuç kaydediliyor…");
    const newRecordReference = push(recordsReference);
    await set(newRecordReference, record);
    setFormFeedback("Toplu pilot sonucu SAFE SIGNAL etiketi altında kaydedildi.", "success");
    form.reset();
    setDefaultDate();
  } catch (error) {
    const permissionDenied = String(error?.code || "").includes("permission-denied");
    setFormFeedback(
      permissionDenied
        ? "Firebase bağlantısı kuruldu; ancak safeSignal/v1 etiketi için yazma izni henüz etkin değil."
        : error?.message || "Kayıt tamamlanamadı. İnternet bağlantısını kontrol edip yeniden deneyin.",
      "error"
    );
  } finally {
    submitButton.disabled = false;
  }
}

async function refreshDashboard() {
  if (!recordsReference) return;
  const button = byId("pilot-refresh");
  button.disabled = true;
  try {
    const snapshot = await get(recordsReference);
    renderDashboard(snapshot.val());
  } catch (error) {
    setConnectionStatus("error", "Firebase verisi okunamadı", "safeSignal/v1 okuma kuralını kontrol edin.");
  } finally {
    button.disabled = false;
  }
}

function setDefaultDate() {
  const input = byId("pilot-date");
  if (!input || input.value) return;
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  input.value = localDate;
}

async function connectFirebase() {
  const form = byId("pilot-record-form");
  if (!form) return;
  form.addEventListener("submit", submitPilotRecord);
  byId("pilot-refresh")?.addEventListener("click", refreshDashboard);
  byId("pilot-submit").disabled = true;
  setDefaultDate();

  try {
    const existingApp = getApps().find(app => app.name === "safe-signal");
    const app = existingApp || initializeApp(FIREBASE_CONFIG, "safe-signal");
    database = getDatabase(app);
    recordsReference = ref(database, RECORDS_PATH);

    try {
      const auth = getAuth(app);
      await signInAnonymously(auth);
      authenticatedWriteReady = Boolean(auth.currentUser);
      byId("pilot-submit").disabled = !authenticatedWriteReady;
    } catch (_) {
      authenticatedWriteReady = false;
      // Anonim oturum etkinleşmeden istemci tarafındaki kayıt düğmesi kapalı kalır.
    }

    onValue(
      recordsReference,
      snapshot => {
        renderDashboard(snapshot.val());
        setConnectionStatus(
          authenticatedWriteReady ? "connected" : "warning",
          authenticatedWriteReady ? "Firebase bağlı" : "Firebase okuma bağlantısı hazır",
          authenticatedWriteReady
            ? "Veriler safeSignal/v1 etiketi altında ayrıştırılıyor."
            : "Kayıt için Anonymous Authentication henüz etkinleştirilmelidir."
        );
      },
      () => {
        renderDashboard(null);
        setConnectionStatus("error", "Firebase etiketi hazır", "safeSignal/v1 için veritabanı okuma kuralı etkinleştirilmelidir.");
      }
    );
  } catch (_) {
    setConnectionStatus("error", "Firebase bağlantısı kurulamadı", "İnternet bağlantısını veya proje yapılandırmasını kontrol edin.");
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", connectFirebase, { once: true });
} else {
  connectFirebase();
}
