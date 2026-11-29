// cardfx.js — Card FX Toolkit (vanilla JS, no dependencies)

const STYLE = `
  .cfx-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
  }
  .cfx-float {
    position: absolute;
    left: 50%;
    top: 30%;
    font-weight: 700;
    transform: translate(-50%, 0);
    text-shadow: 0 2px 4px rgba(0,0,0,.8);
    pointer-events: none;
    animation: cfx-float 1.1s ease-out forwards;
  }
  @keyframes cfx-float {
    0%   { opacity: 0; transform: translate(-50%, 10px) scale(.6); }
    20%  { opacity: 1; transform: translate(-50%, 0) scale(1.15); }
    100% { opacity: 0; transform: translate(-50%, -70px) scale(1); }
  }
  .cfx-flash {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    animation: cfx-flash .35s ease-out forwards;
  }
  @keyframes cfx-flash {
    0%   { opacity: .85; }
    100% { opacity: 0; }
  }
  @keyframes cfx-shake {
    0%, 100% { transform: translate(0, 0); }
    20% { transform: translate(-6px, 2px) rotate(-1deg); }
    40% { transform: translate(5px, -3px) rotate(1deg); }
    60% { transform: translate(-4px, 2px); }
    80% { transform: translate(3px, -1px); }
  }
  .cfx-glow {
    position: absolute;
    inset: -6px;
    border-radius: inherit;
    pointer-events: none;
    animation: cfx-glow 1.2s ease-out forwards;
  }
  @keyframes cfx-glow {
    0%   { box-shadow: 0 0 0 0 var(--cfx-color); opacity: 1; }
    100% { box-shadow: 0 0 40px 18px var(--cfx-color); opacity: 0; }
  }
`;

let styleInjected = false;

function injectStyle() {
  if (styleInjected) return;
  const tag = document.createElement("style");
  tag.textContent = STYLE;
  document.head.appendChild(tag);
  styleInjected = true;
}

export class CardFX {
  constructor(el) {
    injectStyle();
    this.el = el;

    if (getComputedStyle(el).position === "static") {
      el.style.position = "relative";
    }

    this.layer = el.querySelector(":scope > .cfx-layer");

    if (!this.layer) {
      this.layer = document.createElement("div");
      this.layer.className = "cfx-layer";
      el.appendChild(this.layer);
    }
  }

  // базовые кирпичики
  text(str, { color = "#fff", size = 28 } = {}) {
    const t = document.createElement("div");
    t.className = "cfx-float";
    t.textContent = str;
    t.style.color = color;
    t.style.fontSize = size + "px";
    this.layer.appendChild(t);
    setTimeout(() => t.remove(), 1200);
  }

  flash(color = "#ff2222", ms = 350) {
    const f = document.createElement("div");
    f.className = "cfx-flash";
    f.style.background = `radial-gradient(circle, ${color} 0%, transparent 75%)`;
    this.layer.appendChild(f);
    setTimeout(() => f.remove(), ms);
  }

  glow(color = "#ffcc44", ms = 1200) {
    const g = document.createElement("div");
    g.className = "cfx-glow";
    g.style.setProperty("--cfx-color", color);
    this.layer.appendChild(g);
    setTimeout(() => g.remove(), ms);
  }

  shake() {
    this.el.style.animation = "cfx-shake .4s ease-in-out";
    setTimeout(() => (this.el.style.animation = ""), 420);
  }

  // готовые пресеты — то, что продаёт тулкит
  damage(amount) {
    this.flash("#ff2222");
    this.shake();
    this.text(`-${amount}`, { color: "#ff5544", size: 34 });
  }

  heal(amount) {
    this.glow("#44ff88");
    this.text(`+${amount}`, { color: "#66ff99", size: 34 });
  }

  buff(label = "BUFF") {
    this.glow("#ffcc44", 1500);
    this.text(label, { color: "#ffd700", size: 22 });
  }

  debuff(label = "DEBUFF") {
    this.flash("#8833aa", 500);
    this.text(label, { color: "#cc88ff", size: 22 });
  }
}
