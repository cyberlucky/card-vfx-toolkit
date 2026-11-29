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

  /* ---- slash: анимешные засечки ---- */
  .cfx-clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    pointer-events: none;
  }
  .cfx-slash {
    position: absolute;
    left: -15%;
    width: 130%;
    border-radius: 2px;
    background: linear-gradient(90deg, transparent 0%, #ffffff 45%, #ffffff 55%, transparent 100%);
    box-shadow: 0 0 10px 2px rgba(255,255,255,.9), 0 0 26px 6px rgba(160,200,255,.6);
    transform: scaleX(0) rotate(var(--ang));
    pointer-events: none;
    z-index: 5;
    animation: cfx-slash .5s ease-out forwards;
  }
  @keyframes cfx-slash {
    0%   { opacity: 0; transform: scaleX(0) rotate(var(--ang)); }
    15%  { opacity: 1; transform: scaleX(1) rotate(var(--ang)); }
    60%  { opacity: .9; transform: scaleX(1) rotate(var(--ang)); }
    100% { opacity: 0;  transform: scaleX(1.05) rotate(var(--ang)); }
  }

  /* ---- orb: жёлтая сфера с ломаными разрядами ---- */
  .cfx-orb-core {
    position: absolute;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff 0%, #ffe98a 35%, #ffb02e 70%, transparent 100%);
    box-shadow: 0 0 30px 10px rgba(255,190,60,.8);
    pointer-events: none;
    z-index: 4;
    animation: cfx-orb-core 1.1s ease-out forwards;
  }
  @keyframes cfx-orb-core {
    0%   { transform: scale(.2);   opacity: 0; }
    18%  { transform: scale(1.15); opacity: 1; }
    30%  { transform: scale(.95); }
    45%  { transform: scale(1.2); }
    100% { transform: scale(.4);   opacity: 0; }
  }
  .cfx-orb-ring {
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 3px solid rgba(255,214,90,.9);
    box-shadow: 0 0 14px 4px rgba(255,190,60,.55);
    pointer-events: none;
    z-index: 3;
    animation: cfx-orb-ring .9s ease-out forwards;
  }
  @keyframes cfx-orb-ring {
    0%   { transform: scale(1); opacity: .9; }
    100% { transform: scale(9); opacity: 0; }
  }
  .cfx-orb-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 4;
  }
  .cfx-orb-svg path {
    stroke-dasharray: 100;
    stroke-dashoffset: 100;
    animation: cfx-orb-draw .45s ease-out forwards,
               cfx-orb-flicker 1.15s ease-out forwards;
  }
  @keyframes cfx-orb-draw {
    to { stroke-dashoffset: 0; }
  }
  @keyframes cfx-orb-flicker {
    0%   { opacity: 1; }
    30%  { opacity: .5; }
    45%  { opacity: 1; }
    70%  { opacity: .35; }
    100% { opacity: 0; }
  }
  .cfx-orb-spark {
    opacity: 0;
    animation: cfx-orb-spark .5s ease-out .35s forwards;
  }
  @keyframes cfx-orb-spark {
    0%   { opacity: 1; }
    100% { opacity: 0; }
  }

  /* ---- claws: когти с кровью из следов ---- */
  .cfx-claw {
    position: absolute;
    height: 26px;
    pointer-events: none;
    z-index: 4;
    background: linear-gradient(90deg, rgba(120,0,0,0), #a01212 20%, #d61a1a 55%, rgba(120,0,0,0));
    clip-path: polygon(
      0 20%, 8% 0, 18% 35%, 30% 5%, 40% 40%, 52% 10%, 63% 42%,
      74% 8%, 86% 38%, 95% 12%, 100% 30%,
      100% 80%, 92% 100%, 80% 60%, 68% 95%, 55% 62%,
      44% 98%, 32% 65%, 20% 100%, 8% 70%, 0 85%
    );
    filter: drop-shadow(0 0 6px rgba(255,40,40,.7));
    transform-origin: 0 50%;
    opacity: 0;
    animation: cfx-claw-in .28s cubic-bezier(.2,.9,.3,1.4) forwards,
               cfx-claw-out .8s ease-in 1.1s forwards;
  }
  @keyframes cfx-claw-in {
    0%   { opacity: 0; transform: scaleX(.1) rotate(var(--ang)); }
    100% { opacity: 1; transform: scaleX(1) rotate(var(--ang)); }
  }
  @keyframes cfx-claw-out {
    from { opacity: 1; filter: drop-shadow(0 0 6px rgba(255,40,40,.7)); }
    to   { opacity: 0; filter: drop-shadow(0 0 6px rgba(255,40,40,.7)) blur(6px); }
  }
  .cfx-drop {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(circle, #ff4040, #8e0000 70%);
    box-shadow: 0 0 4px rgba(255,30,30,.8);
    pointer-events: none;
    z-index: 5;
  }
  .cfx-drip {
    position: absolute;
    width: 2px;
    border-radius: 1px;
    background: linear-gradient(180deg, rgba(160,10,10,.9), rgba(90,0,0,0));
    transform-origin: top center;
    pointer-events: none;
    z-index: 4;
    animation: cfx-drip 1.4s ease-out forwards;
  }
  @keyframes cfx-drip {
    0%   { transform: scaleY(0); opacity: .9; }
    55%  { transform: scaleY(1); opacity: .8; }
    100% { transform: scaleY(1); opacity: 0; }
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


  // --- засечки: три светящихся разреза подряд ---
  slashes() {
    const angles = [-35, 20, -10];

    setTimeout(() => {
      const f = document.createElement("div");
      f.className = "cfx-flash";
      f.style.background = "rgba(255,255,255,.75)";
      this.layer.appendChild(f);
      setTimeout(() => f.remove(), 350);
    }, 60);

    // окно-клип: засечки обрезаются по границам и скруглению карточки,
    // при этом общий слой остаётся overflow: visible (glow и пепел не режутся)
    const clip = document.createElement("div");
    clip.className = "cfx-clip";
    clip.style.borderRadius = getComputedStyle(this.el).borderRadius;
    this.layer.appendChild(clip);
    setTimeout(() => clip.remove(), 950);

    angles.forEach((deg, i) => {
      setTimeout(() => {
        const s = document.createElement("div");
        s.className = "cfx-slash";
        s.style.setProperty("--ang", deg + "deg");
        s.style.top = 18 + i * 24 + Math.random() * 8 + "%";
        s.style.height = 2.5 + Math.random() * 2 + "px";
        clip.appendChild(s);
        setTimeout(() => s.remove(), 600);
      }, i * 120);
    });

    this.shake();
  }

  // --- сфера: жёлтое ядро + расходящиеся ломаные разряды ---
  orb() {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;
    const cx = w / 2;
    const cy = h * 0.45;

    const core = document.createElement("div");
    core.className = "cfx-orb-core";
    core.style.left = cx - 32 + "px";
    core.style.top = cy - 32 + "px";
    this.layer.appendChild(core);

    const ring = document.createElement("div");
    ring.className = "cfx-orb-ring";
    ring.style.left = cx - 10 + "px";
    ring.style.top = cy - 10 + "px";
    this.layer.appendChild(ring);

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.classList.add("cfx-orb-svg");

    let inner = "";
    const rays = 8;

    for (let i = 0; i < rays; i++) {
      // у каждого разряда своя толщина, число сегментов и амплитуда дрожи
      const thick = 1.4 + Math.random() * 3.2;          // 1.4–4.6 px
      const segs = 3 + Math.floor(Math.random() * 6);   // 3–8 сегментов
      const jitterMax = 5 + Math.random() * 24;         // 5–29 px
      const baseAng = (i / rays) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const step = (Math.min(w, h) * (0.55 + Math.random() * 0.45)) / segs;

      let x = cx, y = cy, d = `M ${x} ${y}`;
      for (let s = 1; s <= segs; s++) {
        // дрожь нарастает к кончику: у основания ровно, к краю сильнее
        const k = s / segs;
        const a = baseAng + ((Math.random() - 0.5) * jitterMax) / 40 * (0.3 + k);
        x += Math.cos(a) * step;
        y += Math.sin(a) * step;
        d += ` L ${x} ${y}`;
      }

      const hue = 48 + Math.random() * 8;
      inner += `<path d="${d}" pathLength="100" fill="none"
        stroke="hsl(${hue} 100% 65%)" stroke-width="${thick.toFixed(2)}"
        stroke-linejoin="round" stroke-linecap="round"
        style="filter: drop-shadow(0 0 ${(4 + thick * 2).toFixed(1)}px hsla(${hue} 100% 60% / .9));" />`;
      inner += `<circle class="cfx-orb-spark" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"
        r="${(2 + thick * 1.2).toFixed(1)}" fill="#fffbe6"
        style="filter: drop-shadow(0 0 8px #ffd54a);" />`;
    }

    svg.innerHTML = inner;
    this.layer.appendChild(svg);

    setTimeout(() => core.remove(), 1200);
    setTimeout(() => ring.remove(), 1000);
    setTimeout(() => svg.remove(), 1600);
  }

  claws() {
    const w = this.el.clientWidth;
    const h = this.el.clientHeight;

    this.flash("#ff2222");
    this.shake();

    // окно-клип: всё инлайном, чтобы не зависеть от CSS-классов —
    // именно из-за отсутствия стилей у клипа пропадали капли
    const clip = document.createElement("div");
    Object.assign(clip.style, {
      position: "absolute",
      inset: "0",
      overflow: "hidden",
      borderRadius: getComputedStyle(this.el).borderRadius,
      pointerEvents: "none",
      zIndex: "6",
    });
    this.layer.appendChild(clip);
    setTimeout(() => clip.remove(), 2800);

    const dir = Math.random() < 0.5 ? 1 : -1;
    const baseAngle = (-30 + Math.random() * 20) * Math.PI / 180;
    const cx = w * (0.42 + Math.random() * 0.16);
    const gap = h * 0.16;
    const bloodDelay = 180;

    for (let i = 0; i < 3; i++) {
      const len = Math.min(w, h) * (0.75 + Math.random() * 0.25);
      const ang = baseAngle + (Math.random() - 0.5) * 0.18;
      const midX = cx + (Math.random() - 0.5) * w * 0.1;
      const midY = h * 0.32 + i * gap + (Math.random() - 0.5) * 10;

      const drawAng = dir === 1 ? ang : Math.PI - ang;
      const originX = dir === 1 ? midX - len / 2 : midX + len / 2;

      const mh = 11 + Math.floor(Math.random() * 4);
      const m = document.createElement("div");
      m.className = "cfx-claw";
      m.style.setProperty("--ang", drawAng + "rad");
      m.style.left = originX + "px";
      m.style.top = midY - mh / 2 + "px";
      m.style.width = len + "px";
      m.style.height = mh + "px";
      clip.appendChild(m);
      setTimeout(() => m.remove(), 2000);

      // капли вдоль раны — после прореза
      setTimeout(() => {
        const drops = 7 + Math.floor(Math.random() * 6);
        for (let d = 0; d < drops; d++) {
          const t = Math.random();
          const px = originX + Math.cos(drawAng) * t * len + (Math.random() - 0.5) * 6;
          const py = midY + Math.sin(drawAng) * t * len + (Math.random() - 0.5) * 4;
          this._bloodDrop(px, py, clip);
        }

        // 2-4 ломаных потёка из случайных точек следа
        for (let s = 0; s < 2 + Math.floor(Math.random() * 3); s++) {
          const t = 0.2 + Math.random() * 0.55;
          const px = originX + Math.cos(drawAng) * t * len;
          const py = midY + Math.sin(drawAng) * t * len;
          this._drip(px, py, clip);
        }
      }, bloodDelay);
    }
  }

  // капля крови: рождается в точке, падает с разгоном (гравитация)
  _bloodDrop(x, y, box = this.layer) {
    const p = document.createElement("div");
    p.className = "cfx-drop";
    const s = 2.5 + Math.random() * 3;
    p.style.width = p.style.height = s + "px";
    p.style.left = x + "px";
    p.style.top = y + "px";
    box.appendChild(p);

    const vx = (Math.random() - 0.5) * 0.7;
    let vy = 0.3 + Math.random() * 0.6;
    const g = 0.12 + Math.random() * 0.06;
    const life = 900 + Math.random() * 500;
    const born = performance.now();

    let px = x, py = y;
    const tick = (now) => {
      const t = (now - born) / life;
      if (t >= 1) { p.remove(); return; }
      vy += g;
      px += vx;
      py += vy;
      p.style.transform = `translate(${px - x}px, ${py - y}px)`;
      p.style.opacity = String(1 - t * t);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ломаный потёк: залитая лента с убывающей толщиной, проявляется сверху вниз
  _drip(x, y, box) {
    const height = 34 + Math.random() * 30;   // длина 34–64px
    const wRoot = 3.4 + Math.random() * 1.4;  // толщина у раны
    const wTip = 0.4;                          // сходится в точку
    const segs = 5 + Math.floor(Math.random() * 3);
    const pad = 12;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", pad * 2);
    svg.setAttribute("height", height + pad);
    svg.style.position = "absolute";
    svg.style.left = (x - pad) + "px";
    svg.style.top = y + "px";
    svg.style.overflow = "visible";

    // ломаная ось струйки
    const pts = [[pad, 0]];
    for (let k = 1; k <= segs; k++) {
      pts.push([pad + (Math.random() - 0.5) * 9, (k * height) / segs]);
    }

    // лента: левый и правый край каждого сегмента со своей толщиной
    const left = [], right = [];
    for (let k = 0; k < pts.length; k++) {
      const t = k / segs;
      const wd = (wRoot + (wTip - wRoot) * Math.pow(t, 1.2)) / 2;
      const prev = pts[Math.max(0, k - 1)];
      const next = pts[Math.min(pts.length - 1, k + 1)];
      let dx = next[0] - prev[0], dy = next[1] - prev[1];
      const n = Math.hypot(dx, dy) || 1;
      dx /= n; dy /= n;
      // перпендикуляр к оси
      left.push([pts[k][0] - dy * wd, pts[k][1] + dx * wd]);
      right.push([pts[k][0] + dy * wd, pts[k][1] - dx * wd]);
    }

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const f = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1);
    let d = "M " + f(left[0]);
    for (let k = 1; k < left.length; k++) d += " L " + f(left[k]);
    for (let k = right.length - 1; k >= 0; k--) d += " L " + f(right[k]);
    d += " Z";
    path.setAttribute("d", d);
    path.setAttribute("fill", "#8f1116");
    svg.appendChild(path);

    // капелька-утолщение у раны: кровь скапливается, прежде чем потечь
    const blob = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    blob.setAttribute("cx", pad);
    blob.setAttribute("cy", 0);
    blob.setAttribute("r", (wRoot / 2 + 1.2).toFixed(1));
    blob.setAttribute("fill", "#8f1116");
    svg.appendChild(blob);

    box.appendChild(svg);

    // проявление сверху вниз через clip-path — без dashoffset и WAAPI
    svg.style.clipPath = "inset(0 0 100% 0)";
    svg.getBoundingClientRect();          // фиксируем стартовое состояние
    svg.style.transition = "clip-path .5s ease-out, opacity .6s ease";
    requestAnimationFrame(() => {
      svg.style.clipPath = "inset(0 0 0% 0)";
    });

    setTimeout(() => { svg.style.opacity = "0"; }, 1150);
    setTimeout(() => svg.remove(), 1850);
  }


}
