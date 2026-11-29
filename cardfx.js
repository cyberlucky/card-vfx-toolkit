// cardfx.js — Card FX Toolkit (vanilla JS, no dependencies)

const NOISE = "data:image/svg+xml," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">
    <filter id="n">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.34 0.34 0.34 0 0"/>
      <feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 1 1 1 1 1 1 1"/></feComponentTransfer>
    </filter>
    <rect width="300" height="300" filter="url(#n)"/>
  </svg>`);

const CRUMBS = "data:image/svg+xml," + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="420" height="420">
    <filter id="n">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.5 0.5 0.5 0 0"/>
      <feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 1 1"/></feComponentTransfer>
    </filter>
    <rect width="420" height="420" filter="url(#n)"/>
  </svg>`);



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
    background: linear-gradient(180deg, #1a1523, #131212);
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

  :root { --cfx-noise: url("${NOISE}"); }
  .cfx-ring {
    position: absolute;   /* обязательно absolute, не fixed */
    border-radius: 50%;
    border: 14px solid #ff7a1f;
    filter: blur(4px);
    box-shadow: 0 0 16px 6px rgba(255, 120, 30, .75),
                inset 0 0 18px 6px rgba(255, 205, 90, .9);
    pointer-events: none;
    z-index: 6;
  }
  .cfx-sparks {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 9999;
  }
  .cfx-ash {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(to top, #2a1206, #0d0603);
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
      p.style.left = 10 + Math.random() * 60 + "%";
      p.style.top = 40 + Math.random() * 20 + "%";
      p.style.fontSize = 36 + Math.random() * 36 + "px";
      p.style.animationDelay = i * 120 + "ms";
      this.layer.appendChild(p);
      setTimeout(() => p.remove(), 1500 + i * 90);
    }
  }

  burn(onComplete) {
    if (this._burning) return;   // защита от повторного запуска
    this._burning = true;

    const el = this.el;
    const DUR = 2000;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const cx = w / 2;
    const cy = h * 1.25;
    const maxR = Math.hypot(w / 2, h * 1.25) + 60;
    const rect = el.getBoundingClientRect();
    const crumbs = `url("${CRUMBS}")`;

    // окно-клип по габаритам карты — здесь живёт кольцо
    const clip = document.createElement("div");
    clip.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;` +
      `width:${w}px;height:${h}px;overflow:hidden;pointer-events:none;z-index:9999;`;
    document.body.appendChild(clip);

    const ring = document.createElement("div");
    ring.className = "cfx-ring";
    clip.appendChild(ring);

    const ash = document.createElement("div");
    ash.className = "cfx-ash";
    this.layer.appendChild(ash);

    // один слой искр на весь экран
    const sparks = document.createElement("div");
    sparks.className = "cfx-sparks";
    document.body.appendChild(sparks);

    const embers = [];

    const spawnEmber = () => {
      for (let i = 0; i < 60; i++) {
        const a = Math.random() * Math.PI * 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (x < 0 || x > w || y < 0 || y > h) continue;

        const p = document.createElement("div");
        p.className = "cfx-ember";
        p.style.animation = "none";
        const s = 3 + Math.random() * 5;
        p.style.width = p.style.height = s + "px";
        p.style.left = "0";
        p.style.top = "0";
        sparks.appendChild(p);

        embers.push({
          el: p,
          x: rect.left + x,
          y: rect.top + y,
          vx: (Math.random() - .5) * 1.6,
          vy: -(.8 + Math.random() * 1.4),
          swayAmp: .4 + Math.random() * .9,
          swayFreq: 2 + Math.random() * 3,
          phase: Math.random() * Math.PI * 2,
          born: performance.now(),
          life: 1200 + Math.random() * 800
        });
        return;
      }
    };

    const start = performance.now();
    let r = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / DUR);
      const ease = t * t * (3 - 2 * t);
      r = ease * maxR;

      // карта: чистая растущая дыра, без крошек — чтобы HP не просвечивал рябью
      const erase = `radial-gradient(circle at ${cx}px ${cy}px, ` +
        `transparent ${Math.max(0, r - 4)}px, black ${r + 2}px)`;
      el.style.maskImage = erase;

      // пепел: зона сгорания, пересечённая с крошками
      const reveal = `radial-gradient(circle at ${cx}px ${cy}px, ` +
        `black ${Math.max(0, r - 30)}px, transparent ${r - 2}px)`;
      ash.style.maskImage = `${reveal}, ${crumbs}`;
      ash.style.maskSize = "auto, 420px 420px";
      ash.style.maskRepeat = "no-repeat, repeat";
      ash.style.maskPosition = "0 0, 0 0";
      ash.style.maskComposite = "intersect";

      ash.style.filter = t < .2
        ? `brightness(${1 + (t / .2) * .6})`
        : "";

      ring.style.width = ring.style.height = r * 2 + "px";
      ring.style.left = cx - r + "px";
      ring.style.top = cy - r + "px";
      ring.style.opacity = t > .75 ? String(1 - (t - .75) / .25) : "1";

      // держим минимум 5 живых угольков, спавним пачками
      if (embers.length < 5) {
        for (let i = 0; i < Math.min(3, 5 - embers.length); i++) spawnEmber();
      }
      if (Math.random() < .5) spawnEmber();

      // движение: дрейф + синусоидальное покачивание
      for (let i = embers.length - 1; i >= 0; i--) {
        const m = embers[i];
        const age = (now - m.born) / 1000;

        m.x += m.vx + Math.sin(age * m.swayFreq + m.phase) * m.swayAmp;
        m.y += m.vy;
        m.el.style.transform = `translate(${m.x}px, ${m.y}px)`;

        const k = 1 - (now - m.born) / m.life;
        if (k <= 0 || m.y < rect.top - 60) {
          m.el.remove();
          embers.splice(i, 1);
        } else {
          m.el.style.opacity = String(k);
        }
      }

      // дотлевание: тает только пепел
      if (t > .8) {
        ash.style.opacity = String(1 - (t - .8) / .2);
      }

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        ash.style.maskImage = "";
        ash.style.maskSize = "";
        ash.style.maskRepeat = "";
        ash.style.maskPosition = "";
        ash.style.maskComposite = "";
        ash.style.filter = "";
        ash.style.opacity = "";

        // карта возвращается чистой
        el.style.opacity = "";
        el.style.maskImage = "";
        el.style.maskSize = "";
        el.style.maskRepeat = "";
        el.style.maskPosition = "";
        el.style.maskComposite = "";
        el.style.filter = "";

        ring.remove();
        ash.remove();
        clip.remove();
        sparks.remove();
        embers.forEach(m => m.el.remove());
        embers.length = 0;

        this._burning = false;
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(tick);
  }


  
}
