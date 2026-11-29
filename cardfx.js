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
  
  .cfx-jaw {
    position: absolute;
    left: -4%;
    width: 108%;
    height: 48%;
    background: linear-gradient(180deg, #3a0d0d, #7a1a1a);
    pointer-events: none;
    z-index: 3;
  }
  .cfx-jaw-top {
    top: -52%;
    clip-path: polygon(
      0 0, 100% 0, 100% 60%,
      92% 100%, 84% 60%, 76% 100%, 68% 60%, 60% 100%,
      52% 60%, 44% 100%, 36% 60%, 28% 100%, 20% 60%, 12% 100%, 4% 60%, 0 80%
    );
    animation: cfx-jaw-top .38s cubic-bezier(.85, 0, .15, 1) forwards;
  }
  .cfx-jaw-bottom {
    bottom: -52%;
    transform: rotate(180deg);
    clip-path: polygon(
      0 0, 100% 0, 100% 60%,
      92% 100%, 84% 60%, 76% 100%, 68% 60%, 60% 100%,
      52% 60%, 44% 100%, 36% 60%, 28% 100%, 20% 60%, 12% 100%, 4% 60%, 0 80%
    );
    animation: cfx-jaw-bottom .38s cubic-bezier(.85, 0, .15, 1) forwards;
  }
  @keyframes cfx-jaw-top {
    to { top: 2%; }
  }
  @keyframes cfx-jaw-bottom {
    to { bottom: 2%; }
  }

  .cfx-bolt {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 4;
    animation: cfx-bolt-flicker .4s linear forwards;
  }
  @keyframes cfx-bolt-flicker {
    0%   { opacity: 0; }
    10%  { opacity: 1; }
    20%  { opacity: .2; }
    35%  { opacity: 1; }
    55%  { opacity: .4; }
    70%  { opacity: .9; }
    100% { opacity: 0; }
  }

  .cfx-plus {
    position: absolute;
    color: #7dff9e;
    font-weight: 700;
    text-shadow: 0 0 8px rgba(80, 255, 140, .8);
    pointer-events: none;
    z-index: 3;
    animation: cfx-plus 1.1s ease-out forwards;
    opacity: 0;
  }
  @keyframes cfx-plus {
    0%   { opacity: 0; transform: translateY(12px) scale(.4) rotate(-15deg); }
    25%  { opacity: 1; transform: translateY(0) scale(1.1) rotate(5deg); }
    100% { opacity: 0; transform: translateY(-60px) scale(1) rotate(-5deg); }
  }

  .cfx-burning {
    animation: cfx-burn 1.7s ease-in forwards;
    z-index: 2;
  }
  @keyframes cfx-burn {
    0%   { filter: none; }
    35%  { filter: brightness(1.8) sepia(1) saturate(4) hue-rotate(-25deg); }
    65%  { filter: brightness(.4) sepia(.5) saturate(.6); }
    100% { filter: brightness(.15) grayscale(1); opacity: 0; transform: translateY(6px) scale(.95); }
  }
  .cfx-ember {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(circle, #ffcc66 0%, #ff5522 60%, transparent 100%);
    box-shadow: 0 0 6px #ff8833;
    pointer-events: none;
    z-index: 5;
    animation: cfx-ember 1.8s ease-in forwards;
    opacity: 0;
  }
  @keyframes cfx-ember {
    0%   { opacity: 0; transform: translate(0, 0) scale(.4); }
    15%  { opacity: 1; }
    100% { opacity: 0; transform: translate(var(--drift, 0), -140px) scale(1); }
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

  bite() {
    const top = document.createElement("div");
    top.className = "cfx-jaw cfx-jaw-top";
    const bottom = document.createElement("div");
    bottom.className = "cfx-jaw cfx-jaw-bottom";
    this.layer.appendChild(top);
    this.layer.appendChild(bottom);

    setTimeout(() => {
        this.flash("#ff3333");
        this.shake();
    }, 380);

    setTimeout(() => {
        top.remove();
        bottom.remove();
    }, 1100);
  }

  lightning(strikes = 2) {
    for (let i = 0; i < strikes; i++) {
      setTimeout(() => this._bolt(), i * 320);
    }
  }

  _bolt() {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.classList.add("cfx-bolt");

    let x = w * (0.2 + Math.random() * 0.6);
    let y = -10;
    let d = `M ${x} ${y}`;

    while (y < h) {
      y += h * (0.12 + Math.random() * 0.12);
      x += (Math.random() - 0.5) * w * 0.3;
      d += ` L ${x} ${y}`;
    }

    svg.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="4"
      stroke-linejoin="round" style="filter: drop-shadow(0 0 8px #9db8ff) drop-shadow(0 0 20px #5577ff);" />`;

    this.layer.appendChild(svg);

    const f = document.createElement("div");
    f.className = "cfx-flash";
    f.style.background = "rgba(220,230,255,.9)";
    this.layer.appendChild(f);

    setTimeout(() => svg.remove(), 450);
    setTimeout(() => f.remove(), 350);
  }

  healPlus(n = 7) {
    this.glow("#44ff88");

    for (let i = 0; i < n; i++) {
      const p = document.createElement("div");
      p.className = "cfx-plus";
      p.textContent = "+";
      p.style.left = 20 + Math.random() * 60 + "%";
      p.style.top = 40 + Math.random() * 40 + "%";
      p.style.fontSize = 14 + Math.random() * 14 + "px";
      p.style.animationDelay = i * 90 + "ms";
      this.layer.appendChild(p);
      setTimeout(() => p.remove(), 1500 + i * 90);
    }
  }

  burn(onComplete) {
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("div");
      p.className = "cfx-ember";
      p.style.left = Math.random() * 100 + "%";
      p.style.top = 30 + Math.random() * 65 + "%";
      p.style.setProperty("--drift", (Math.random() * 50 - 25) + "px");
      const s = 4 + Math.random() * 6;
      p.style.width = s + "px";
      p.style.height = s + "px";
      p.style.animationDelay = Math.random() * 600 + "ms";
      this.layer.appendChild(p);
      setTimeout(() => p.remove(), 2400);
    }

    this.el.classList.add("cfx-burning");

    setTimeout(() => {
      this.el.classList.remove("cfx-burning");
      if (onComplete) onComplete();
    }, 1700);
  }
  
}
