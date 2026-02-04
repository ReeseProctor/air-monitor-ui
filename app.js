// Set this to your ESP32 IP when you want live data.
// Example: const BASE_URL = "http://192.168.1.42";
const BASE_URL = ""; // empty = same-origin (ESP32), or mock mode if opened as file

const USE_MOCK = (location.protocol === "file:" && !BASE_URL);

function mockData() {
  const co2 = Math.floor(600 + Math.random() * 900);
  return {
    temp: 72.0 + Math.random() * 3,
    hum: 40 + Math.random() * 20,
    co2,
    tvoc: Math.floor(Math.random() * 200),
  };
}

function updateUI(d) {
  document.getElementById("temp").textContent = (d.temp >= 0) ? d.temp.toFixed(1) : "--";
  document.getElementById("hum").textContent  = (d.hum >= 0) ? Math.round(d.hum) : "--";
  document.getElementById("co2").textContent  = (d.co2 >= 0) ? d.co2 : "--";
  document.getElementById("tvoc").textContent = (d.tvoc >= 0) ? d.tvoc : "--";
  document.getElementById("stamp").textContent = new Date().toLocaleTimeString();
}

async function fetchData() {
  if (USE_MOCK) {
    updateUI(mockData());
    return;
  }

  const url = (BASE_URL ? BASE_URL : "") + "/data";
  const r = await fetch(url, { cache: "no-store" });
  const d = await r.json();
  updateUI(d);
}

function start() {
  fetchData().catch(console.error);
  setInterval(() => fetchData().catch(console.error), 2000);
}

window.addEventListener("DOMContentLoaded", start);
