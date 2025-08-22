export async function init(node, CONFIG){
  node.innerHTML = `
    <h2 class="center" style="margin:8px 0 12px">Currency Converter</h2>
    <div class="row">
      <input type="number" id="amt" placeholder="Amount" value="1" />
      <select id="from"></select>
    </div>
    <div class="row mt">
      <select id="to"></select>
      <button class="btn" id="convertBtn">Convert</button>
    </div>
    <div id="fxOut" class="center mt"></div>
    <div class="small center">Uses ExchangeRate-API. Set key in <code>js/config.js</code>.</div>
  `;

  const amtEl = node.querySelector("#amt");
  const fromEl = node.querySelector("#from");
  const toEl = node.querySelector("#to");
  const out = node.querySelector("#fxOut");
  const btn = node.querySelector("#convertBtn");

  // minimal currency list
  const codes = ["USD","EUR","INR","GBP","JPY","AUD","CAD","CNY","SGD","AED"];
  fromEl.innerHTML = codes.map(c=>`<option>${c}</option>`).join("");
  toEl.innerHTML = codes.map(c=>`<option>${c}</option>`).join("");
  fromEl.value = "USD";
  toEl.value = "INR";

  btn.addEventListener("click", convert);
  async function convert(){
    const amount = parseFloat(amtEl.value || "0");
    const from = fromEl.value;
    const to = toEl.value;

    if(!CONFIG.EXCHANGE_API_KEY || CONFIG.EXCHANGE_API_KEY.startsWith("YOUR_")){
      out.textContent = "Add your ExchangeRate API key in js/config.js.";
      return;
    }

    out.textContent = "Loading…";
    try{
      // get latest rates for base=from
      const url = `https://v6.exchangerate-api.com/v6/${CONFIG.EXCHANGE_API_KEY}/latest/${from}`;
      const r = await fetch(url);
      const d = await r.json();
      if(d.result !== "success"){ out.textContent = d["error-type"] || "Conversion error"; return; }
      const rate = d.conversion_rates?.[to];
      if(!rate){ out.textContent = "Rate not available."; return; }
      const converted = (amount * rate).toFixed(2);
      out.innerHTML = `<strong>${amount} ${from} = ${converted} ${to}</strong>`;
    }catch(err){
      out.textContent = "Failed to fetch rates.";
      console.error(err);
    }
  }
}
