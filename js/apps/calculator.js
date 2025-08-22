// Proper calculator (grid like a real calculator)
export async function init(node) {
  node.innerHTML = `
    <h2 class="center" style="margin:8px 0 12px">Calculator</h2>
    <input class="calc-display" id="calcDisplay" type="text" readonly aria-label="Result" />
    <div class="calc-grid" id="calcGrid"></div>
    <div class="small center">Esc=Clear, Enter=Equals, Backspace=Delete</div>
  `;

  const keys = [
    { t:"C", cls:"operator" }, { t:"⌫", cls:"operator" }, { t:"%", cls:"operator" }, { t:"/", cls:"operator" },
    { t:"7" }, { t:"8" }, { t:"9" }, { t:"*", cls:"operator" },
    { t:"4" }, { t:"5" }, { t:"6" }, { t:"-", cls:"operator" },
    { t:"1" }, { t:"2" }, { t:"3" }, { t:"+", cls:"operator" },
    { t:"0", wide:true }, { t:".", cls:"operator" }, { t:"=", cls:"equals" }
  ];

  const grid = node.querySelector("#calcGrid");
  keys.forEach(k=>{
    const b = document.createElement("button");
    b.className = `key${k.cls?(" "+k.cls):""}${k.wide?" wide":""}`;
    b.textContent = k.t;
    b.dataset.key = k.t;
    grid.appendChild(b);
  });

  const display = node.querySelector("#calcDisplay");
  let expr = "";

  const allowed = /[0-9+\-*/%.]/;

  function render(){ display.value = expr || "0"; }
  function clear(){ expr=""; render(); }
  function backspace(){ expr = expr.slice(0,-1); render(); }
  function append(ch){
    if(allowed.test(ch)) { expr += ch; render(); }
  }
  function percent(){
    // turn last number into percent (divide by 100)
    const m = expr.match(/(\d+(\.\d+)?)$/);
    if(!m) return;
    const num = parseFloat(m[0]) / 100;
    expr = expr.slice(0, -m[0].length) + num.toString();
    render();
  }
  function evaluate(){
    try{
      // sanitize and evaluate
      const sanitized = expr.replace(/[^0-9+\-*/%.()]/g, "");
      // Convert percent operator if any leftover (handled UI-side, but safe):
      const result = Function(`"use strict"; return (${sanitized})`)();
      expr = (result ?? 0).toString();
      render();
    }catch{
      display.value = "Error";
      setTimeout(clear, 600);
    }
  }

  grid.addEventListener("click", (e)=>{
    const t = e.target.closest("button")?.dataset.key;
    if(!t) return;
    if(t==="C") return clear();
    if(t==="⌫") return backspace();
    if(t==="=") return evaluate();
    if(t==="%") return percent();
    append(t);
  });

  // keyboard support
  node.addEventListener("keydown", (e)=>{
    if(e.key==="Escape") return clear();
    if(e.key==="Backspace") return backspace();
    if(e.key==="Enter") return evaluate();
    if(e.key==="%") return percent();
    if(allowed.test(e.key) || e.key==="(" || e.key===")"){
      append(e.key);
    }
  });
  // focus for keyboard events
  node.tabIndex = 0;
  node.focus();
  render();
}
