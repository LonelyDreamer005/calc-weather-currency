export async function init(node, CONFIG){
  node.innerHTML = `
    <h2 class="center" style="margin:8px 0 12px">Weather</h2>
    <div class="weather-row">
      <input type="text" id="cityInput" placeholder="Enter city (e.g., Hyderabad)" />
      <button class="btn" id="getBtn">Get</button>
    </div>
    <div id="wxOut" class="center">
      <div class="small">Uses OpenWeather. Set key in <code>js/config.js</code>.</div>
    </div>
  `;

  const out = node.querySelector("#wxOut");
  const btn = node.querySelector("#getBtn");
  const input = node.querySelector("#cityInput");

  btn.addEventListener("click", fetchWx);
  input.addEventListener("keydown", (e)=>{ if(e.key==="Enter") fetchWx(); });

  async function fetchWx(){
    const city = input.value.trim();
    if(!city){ out.innerHTML = `<div class="small">Please enter a city.</div>`; return; }
    if(!CONFIG.OPENWEATHER_API_KEY || CONFIG.OPENWEATHER_API_KEY.startsWith("YOUR_")){
      out.innerHTML = `<div class="small">Add your OpenWeather key in <code>js/config.js</code>.</div>`;
      return;
    }
    out.innerHTML = `<p>Loading…</p>`;
    try{
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${CONFIG.OPENWEATHER_API_KEY}&units=metric`;
      const r = await fetch(url);
      const d = await r.json();
      if(!r.ok){ out.innerHTML = `<p>${d?.message || "City not found"}</p>`; return; }
      const icon = d.weather?.[0]?.icon;
      out.innerHTML = `
        <div class="center">
          <h3 style="margin:6px 0">${d.name}</h3>
          ${icon ? `<img alt="" src="https://openweathermap.org/img/wn/${icon}@2x.png" />` : ""}
          <div style="font-size:32px; font-weight:700; margin-top:6px">${Math.round(d.main.temp)}°C</div>
          <div class="weather-meta">
            <span>${d.weather?.[0]?.description ?? ""}</span>
            <span>Humidity: ${d.main.humidity}%</span>
            <span>Wind: ${d.wind.speed} m/s</span>
          </div>
        </div>
      `;
    }catch(err){
      out.innerHTML = `<p>Failed to fetch weather.</p>`;
      console.error(err);
    }
  }
}
