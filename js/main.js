import { CONFIG } from "./config.js";

// app registry (lazy loaded)
const registry = {
  calculator: () => import("./apps/calculator.js"),
  weather:    () => import("./apps/weather.js"),
  currency:   () => import("./apps/currency.js"),
};

const sidebar = document.getElementById("sidebar");
const toggleSidebar = document.getElementById("toggleSidebar");
const appRoot = document.getElementById("appRoot");
const title = document.getElementById("pageTitle");

// sidebar toggle
toggleSidebar.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
});

// nav buttons
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", async () => {
    const appName = btn.dataset.app;
    title.textContent = appName[0].toUpperCase() + appName.slice(1);
    // loading state
    appRoot.innerHTML = `<div class="card"><p>Loading ${appName}…</p></div>`;
    try {
      const mod = await registry[appName]();
      // inject centered card container
      appRoot.innerHTML = `<div class="card" id="card"></div>`;
      await mod.init(document.getElementById("card"), CONFIG);
    } catch (e) {
      appRoot.innerHTML = `<div class="card"><p>Failed to load ${appName}.</p></div>`;
      console.error(e);
    }
  });
});

// default: open Calculator first (optional)
// document.querySelector('[data-app="calculator"]').click();
