// === Air Monitor UI Prototype ===
// When prototyping locally, keep USE_MOCK = true.
// When serving from ESP32, set USE_MOCK = false.
const USE_MOCK = true;

// If you want to pull live data from the ESP32 while still running locally,
// set this to your ESP32 IP like: "http://192.168.1.42" and set USE_MOCK=false.
const BASE_URL = ""; // leave "" when served from ESP32

function mockData() {
  const co2 = Math.floor(550 + Math.random() * 1000);
  return {
    temp: 70 + Math.random() * 5,
    hum: 35 + Math.random() * 30,
    co2,
    tvoc: Math.floor(Math.random() * 250),
  };
}

function updateUI(d) {
  // debug: show incoming payload
  console.log("updateUI()", d);

  // coerce incoming values to numbers so "123" from ESP still works
  const tempVal = Number(d.temp);
  const humVal  = Number(d.hum);
  const co2Val  = Number(d.co2);
  const tvocVal = Number(d.tvoc);

  document.getElementById("temp").textContent = Number.isFinite(tempVal) ? tempVal.toFixed(1) : "--";
  document.getElementById("hum").textContent  = Number.isFinite(humVal)  ? Math.round(humVal)   : "--";
  document.getElementById("co2").textContent  = Number.isFinite(co2Val)  ? co2Val               : "--";
  document.getElementById("tvoc").textContent = Number.isFinite(tvocVal) ? tvocVal              : "--";
  document.getElementById("stamp").textContent = new Date().toLocaleTimeString();

  // CO2 bar + badge update (use co2Val)
  const co2 = Number.isFinite(co2Val) ? co2Val : NaN;
  const min = 400, max = 2100;
  let pct = Number.isFinite(co2) ? Math.round(((co2 - min) / (max - min)) * 100) : 0;
  pct = Math.max(0, Math.min(100, pct));
  const fillEl = document.getElementById("co2-bar-fill");
  const badgeEl = document.getElementById("co2-badge");

  let color = "#4caf50", label = "Good";
  if (co2 >= 1800) { color = "#f44336"; label = "Dangerous"; }
  else if (co2 >= 1200) { color = "#ff9800"; label = "Poor"; }
  else if (co2 >= 800) { color = "#d4e157"; label = "Fair"; }
  else { color = "#4caf50"; label = "Good"; }

  if (fillEl) {
    fillEl.style.width = pct + "%";
    fillEl.style.backgroundColor = color;
  }
  if (badgeEl) {
    badgeEl.textContent = Number.isFinite(co2) ? label : "--";
    badgeEl.style.backgroundColor = '';
    badgeEl.style.display = 'inline-flex';
    badgeEl.style.alignItems = 'center';
    badgeEl.style.justifyContent = 'center';
    badgeEl.style.minWidth = '88px';
    badgeEl.style.height = '32px';
    badgeEl.style.padding = '0 12px';
    badgeEl.style.borderRadius = '999px';
    badgeEl.style.textAlign = 'center';
    badgeEl.style.color = color;
    badgeEl.style.fontWeight = '600';
    badgeEl.style.fontSize = '13px';
  }
}

async function fetchData() {
  if (USE_MOCK) {
    updateUI(mockData());
    return;
  }

  const url = (BASE_URL ? BASE_URL : "") + "/data";
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const d = await r.json();
  updateUI(d);
}

function start() {
  // Quick proof that JS is running:
  console.log("app.js running");

  // don't insert author line anymore

  fetchData().catch(console.error);
  setInterval(() => fetchData().catch(console.error), 2000);
}

window.addEventListener("DOMContentLoaded", start);
