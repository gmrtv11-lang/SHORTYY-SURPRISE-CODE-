/* ================= 0) mga bituin sa background (para sa congrats screen) ================= */
(function globalStars() {
  const wrap = document.getElementById("stars");
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("span");
    const size = 1 + Math.random() * 2;
    s.style.cssText =
      `left:${Math.random() * 100}%;top:${Math.random() * 78}%;width:${size}px;height:${size}px;` +
      `animation-duration:${2 + Math.random() * 4}s;animation-delay:${-Math.random() * 6}s;` +
      (Math.random() < 0.25 ? "background:#ffb3d9;" : "");
    wrap.appendChild(s);
  }
})();

/* ================= 1) FLOWER INTRO: puso -> ASCII lilies -> Continue ================= */
(function flowerIntro() {
  const flowerScreen = document.getElementById("s-flower");

  /* ---- STAR GENERATOR ---- */
  const starsContainer = document.getElementById("nightStars");
  for (let i = 0; i < 75; i++) {
    const star = document.createElement("span");
    star.className = "star";
    if (Math.random() > 0.82) star.classList.add("big");
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 65 + "%";
    star.style.animationDuration = 7 + Math.random() * 8 + "s";
    star.style.animationDelay = -Math.random() * 12 + "s";
    starsContainer.appendChild(star);
  }

  /* ---- ELEMENTS ---- */
  const intro = document.getElementById("intro");
  const heartButton = document.getElementById("heartButton");
  const night = flowerScreen.querySelector(".night");
  const bouquetScene = document.getElementById("bouquetScene");
  const asciiWrap = document.getElementById("asciiWrap");

  /* ---- Pagkatapos ng bloom: lalabas ang Continue ---- */
  let ended = false;
  function showEnding() {
    if (ended) return;
    ended = true;
    setTimeout(() => flowerScreen.classList.add("ready"), 500);
  }

  /* ---- STEP 1: HEART -> ASCII LILIES ---- */
  heartButton.addEventListener("click", () => {
    heartButton.disabled = true;           // para hindi ma-click nang dalawang beses
    intro.classList.add("hide");           // itago ang itim na intro
    night.classList.add("show");           // ipakita ang gabi
    bouquetScene.classList.add("show");    // ipakita ang bouquet scene

    setTimeout(() => {
      asciiWrap.classList.add("show");
      if (window.Bouquet) {
        window.Bouquet.start();            // simulan ang bloom
        setTimeout(showEnding, window.Bouquet.duration * 1000);
      } else {
        console.warn("Hindi na-load ang bouquet.js. Ilagay ito sa parehong folder ng index.html.");
        showEnding();
      }
    }, 450);
  });
})();

/* ================= 3) ENVELOPE LETTER ================= */
(function envelopeLetter() {
// Envelope: swipe UP = buksan / hatakin ang letter, swipe DOWN = ibalik sa sobre / isara
// (gumagana rin ang tap/click, at Arrow Up / Arrow Down sa keyboard)
const screenEl = document.getElementById("s-letter");
const env = document.getElementById("env");
const letter = document.getElementById("env-letter");
const hint = document.getElementById("env-hint");
const letterNext = letter.nextElementSibling; // dito ibabalik ang letter sa loob ng sobre

let stage = 0;     // 0 = sarado, 1 = bukas, 2 = nasa screen na ang letter
let busy = false;  // para hindi magulo kapag may animation pa

const backBtn = document.getElementById("back-btn");

function setHint() {
  hint.classList.toggle("hide", stage === 2);
  backBtn.classList.toggle("show", stage === 2);
  if (stage === 0) hint.textContent = "Open your letter, love ♡";
  else if (stage === 1) hint.textContent = "Read my message ♡";
}

// Back button: ibalik ang letter sa loob ng sobre
backBtn.addEventListener("click", () => down(0));

function sparkle() {
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = 10 + Math.random() * 80 + "%";
    s.style.top = Math.random() * 30 + "%";
    s.style.animationDelay = 0.3 + Math.random() * 0.4 + "s";
    env.appendChild(s);
    setTimeout(() => s.remove(), 2400);
  }
}

function lock(ms) { busy = true; setTimeout(() => (busy = false), ms); }

// ---- 1 -> 2: hatakin ang letter papunta sa screen ----
function pullLetter() {
  const r = letter.getBoundingClientRect();
  screenEl.appendChild(letter);
  Object.assign(letter.style, {
    position: "fixed", margin: "0", transform: "none", transition: "none",
    left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px",
  });
  letter.classList.add("pulled");
  letter.getBoundingClientRect(); // reflow

  const w = Math.min(680, window.innerWidth * 0.92);
  const h = Math.min(window.innerHeight * 0.8, 780);
  const ease = "0.9s cubic-bezier(.2,.8,.2,1)";
  letter.style.transition = `left ${ease}, top ${ease}, width ${ease}, height ${ease}`;
  letter.style.left = (window.innerWidth - w) / 2 + "px";
  letter.style.top = (window.innerHeight - h) / 2 + "px";
  letter.style.width = w + "px";
  letter.style.height = h + "px";
  env.classList.add("behind");
  lock(950);
}

// ---- 2 -> 1: ibalik ang letter sa loob ng sobre ----
function returnLetter() {
  // kunin muna kung nasaan ang sobre kapag nasa dating puwesto na ito (walang animation)
  env.style.transition = "none";
  env.classList.remove("behind");
  const r = env.getBoundingClientRect();
  env.classList.add("behind");
  env.getBoundingClientRect(); // reflow
  env.style.transition = "";

  // puwesto ng letter sa loob ng bukas na sobre (nakaangat nang kaunti)
  const lw = r.width * 0.86, lh = r.height * 0.82;
  const lx = r.left + r.width * 0.07;
  const ly = r.top + r.height * 0.10 - lh * 0.26;

  letter.scrollTop = 0;
  letter.style.overflow = "hidden";
  const ease = "0.8s cubic-bezier(.4,.1,.2,1)";
  letter.style.transition = `left ${ease}, top ${ease}, width ${ease}, height ${ease}`;
  letter.style.left = lx + "px";
  letter.style.top = ly + "px";
  letter.style.width = lw + "px";
  letter.style.height = lh + "px";
  env.classList.remove("behind");

  setTimeout(() => {
    letter.classList.remove("pulled");
    letter.removeAttribute("style");
    env.insertBefore(letter, letterNext);
  }, 820);
  lock(900);
}

function openEnvelope()  { env.classList.add("open"); sparkle(); lock(1100); }
function closeEnvelope() { env.classList.remove("open"); lock(1000); }

function up() {
  if (busy || !screenEl.classList.contains("active")) return;
  if (stage === 0) { openEnvelope(); stage = 1; }
  else if (stage === 1) { pullLetter(); stage = 2; }
  else return;
  setHint();
}

function down(startScrollTop = 0) {
  if (busy || !screenEl.classList.contains("active")) return;
  if (stage === 2) {
    if (startScrollTop > 0) return; // nagsscroll lang sa loob ng letter
    returnLetter(); stage = 1;
  } else if (stage === 1) { closeEnvelope(); stage = 0; }
  else return;
  setHint();
}

// ---- Gesture (touch + mouse + keyboard) ----
let g = null;
const begin = (x, y) => (g = { x, y, top: letter.scrollTop });

function finish(x, y) {
  if (!g) return;
  const dx = x - g.x, dy = y - g.y, startTop = g.top;
  g = null;
  const vertical = Math.abs(dy) > Math.abs(dx);
  if (dy < -40 && vertical) up();
  else if (dy > 40 && vertical) down(startTop);
  else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && stage < 2) up(); // tap / click
}

document.addEventListener("touchstart", (e) => begin(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
document.addEventListener("touchend", (e) => finish(e.changedTouches[0].clientX, e.changedTouches[0].clientY), { passive: true });
document.addEventListener("touchcancel", () => (g = null), { passive: true });

document.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") begin(e.clientX, e.clientY); });
document.addEventListener("pointerup", (e) => { if (e.pointerType === "mouse") finish(e.clientX, e.clientY); });

document.addEventListener("keydown", (e) => {
  if (!screenEl.classList.contains("active")) return;
  if (["ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); up(); }
  else if (e.key === "ArrowDown") { e.preventDefault(); down(letter.scrollTop); }
});

setHint();


})();

/* ================= NAVIGATION: bouquet -> 3D bouquet -> congrats -> sobre ================= */
(function navigation() {
  // letra-letra ang "CONGRATULATION LOVE!"
  const build = (id, text, start) => {
    const el = document.getElementById(id);
    el.setAttribute("aria-label", text);
    el.innerHTML = [...text].map((c, k) => `<span class="ch" aria-hidden="true" style="--i:${start + k}">${c === " " ? "&nbsp;" : c}</span>`).join("");
  };
build("c-line1", "Congratulations", 0);
build("c-line2", "My Love", 15);

  const congrats = document.getElementById("s-congrats");
  const confetti = document.getElementById("confetti");

  const colors = ["#ff7fba", "#f5c542", "#ffffff", "#ffb3d9", "#d9367f"];
  const capSvg = (c) =>
    `<svg viewBox="0 0 120 80"><path d="M28 48V64C28 74 92 74 92 64V48L60 62Z" fill="${c === "#f5c542" ? "#c99a1f" : "#9c2a67"}"/><path d="M60 8L118 34L60 60L2 34Z" fill="${c}"/></svg>`;

  function wave(count, extraDelay) {
    const W = Math.min(window.innerWidth, 900), H = window.innerHeight;
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      const r = Math.random();
      const c = colors[Math.floor(Math.random() * colors.length)];
      if (r < 0.45) {                       // confetti na parihaba
        s.className = "c-rect";
        s.style.setProperty("--c", c);
        s.style.setProperty("--w2", 6 + Math.random() * 5 + "px");
        s.style.setProperty("--h2", 11 + Math.random() * 7 + "px");
      } else if (r < 0.65) {                // bituin
        s.className = "c-star"; s.textContent = "★";
        s.style.setProperty("--c", Math.random() < 0.6 ? "#f5c542" : "#ffb3d9");
        s.style.setProperty("--s", 12 + Math.random() * 12 + "px");
      } else if (r < 0.78) {                // puso
        s.className = "c-heart-p"; s.textContent = "♥";
        s.style.setProperty("--s", 12 + Math.random() * 14 + "px");
      } else if (r < 0.9) {                 // ibinabato na graduation cap
        s.className = "c-cap-p";
        s.innerHTML = capSvg(Math.random() < 0.5 ? "#f5c542" : "#ff7fba");
      } else {
        s.className = "c-dot";
      }
      s.style.setProperty("--dx", (Math.random() - 0.5) * W * 1.1 + "px");
      s.style.setProperty("--dy", -(0.08 + Math.random() * 0.42) * H + "px");
      s.style.setProperty("--t", 3.4 + Math.random() * 2.2 + "s");
      s.style.setProperty("--w", extraDelay + 0.5 + Math.random() * 1 + "s");
      confetti.appendChild(s);
    }
  }

  function startCongrats() {
    confetti.innerHTML = "";
    wave(60, 0);
    setTimeout(() => wave(40, 0), 2000);
    setTimeout(() => congrats.classList.add("ready"), 3800); // lalabas ang Continue
  }

  /* ---- 3D bouquet: simula agad ang animation, tapos lalabas ang Continue ---- */
  function startBouquet3D() {
    const screen = document.getElementById("s-bouquet");
    if (!window.Bouquet3D) {
      console.warn("Hindi na-load ang bouquet3d.js. Ilagay ito sa parehong folder ng index.html.");
      screen.classList.add("ready");
      return;
    }
    window.Bouquet3D.start();
    setTimeout(() => screen.classList.add("ready"), 5000); // 5 segundo bago lumabas ang Continue
  }

  let moving = false;
  function goTo(nextId) {
    if (moving) return;
    moving = true;
    const cur = document.querySelector(".screen.active");
    const next = document.getElementById(nextId);
    cur.classList.add("leaving");
    setTimeout(() => {
      cur.classList.remove("active", "leaving");
      if (nextId !== "s-flower" && window.Bouquet) window.Bouquet.stop();
      if (nextId !== "s-bouquet" && window.Bouquet3D) window.Bouquet3D.stop();
      next.classList.add("active");
      if (nextId === "s-bouquet") startBouquet3D();
      if (nextId === "s-congrats") startCongrats();
      moving = false;
    }, 600);
  }

  window.AppNav = { goTo };   // para magamit ng archery game

  document.querySelectorAll(".continue-btn").forEach((b) =>
    b.addEventListener("click", () => goTo(b.dataset.next))
  );
})();

/* ================= 0) ARCHERY GAME: unang screen ================= */
(function archeryGame() {
"use strict";

const $ = (id) => document.getElementById(id);

const aimStage      = $('aimStage');
const target        = $('target');
const targetEnv     = target.querySelector('.envelope');
const arrow         = $('arrow');
const bow           = $('bow');
const nockEl        = $('nock');
const hint          = $('hint');
const hintText      = $('hintText');
const win           = $('lvWindow');
const content       = $('content');
const title         = $('title');
const catCanvas     = $('cat');
const buttons       = $('buttons');
const yesBtn        = $('yesBtn');
const noBtn         = $('noBtn');
const finalText     = $('final');
const closeBtn      = $('closeBtn');
const confettiBox   = $('lvConfetti');
const rainBox       = $('rain');
const contBtn       = $('lvContinue');
const gameScreen    = $('s-game');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PAL = {
  k: '#221d1c',
  w: '#fdfdfd',
  p: '#15110f',
  r: '#e23b4e',
  d: '#b22a3b',
  n: '#ff8fa3',
  c: '#ffb3c1',
};

const CAT_IDLE = [
  '..k..........k..',
  '.kkk........kkk.',
  'kkkk........kkkk',
  'kkkkkkkkkkkkkkkk',
  'kwwwwkkkkkkwwwwk',
  'kwppwkkkkkkwppwk',
  'kwppwkkkkkkwppwk',
  'kcckkkknnkkkkcck',
  '.kkkkkkkkkkkkkk.',
  'kkkkkkrrkrrkkkkk',
  'kkkkkrrrrrrrkkkk',
  'kkkkkrrrrrrrkkkk',
  '.kkkkkrrrrrkkkk.',
  '..kkkkkrrrkkkk..',
  '....kk..r.kk....',
  '................',
];

const CAT_HAPPY = [
  '..k..........k..',
  '.kkk........kkk.',
  'kkkk........kkkk',
  'kkkkkkkkkkkkkkkk',
  'kkkkkkkkkkkkkkkk',
  'kwkkwkkkkkkwkkwk',
  'kkwwkkkkkkkkwwkk',
  'kcckkkknnkkkkcck',
  '.kkkkkkkkkkkkkk.',
  'kkkkkkrrkrrkkkkk',
  'kkkkkrrrrrrrkkkk',
  'kkkkkrrrrrrrkkkk',
  '.kkkkkrrrrrkkkk.',
  '..kkkkkrrrkkkk..',
  '....kk..r.kk....',
  '................',
];

const CAT_BLINK = [
  '..k..........k..',
  '.kkk........kkk.',
  'kkkk........kkkk',
  'kkkkkkkkkkkkkkkk',
  'kkkkkkkkkkkkkkkk',
  'kwwwwkkkkkkwwwwk',
  'kkkkkkkkkkkkkkkk',
  'kcckkkknnkkkkcck',
  '.kkkkkkkkkkkkkk.',
  'kkkkkkrrkrrkkkkk',
  'kkkkkrrrrrrrkkkk',
  'kkkkkrrrrrrrkkkk',
  '.kkkkkrrrrrkkkk.',
  '..kkkkkrrrkkkk..',
  '....kk..r.kk....',
  '................',
];

function drawSprite(canvas, rows){
  const h = rows.length, w = rows[0].length;
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  for (let y = 0; y < h; y++){
    const row = rows[y];
    for (let x = 0; x < w; x++){
      const col = PAL[row[x]];
      if (col){ ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); }
    }
  }
}

const CONFETTI_COLORS = ['#e8546a', '#f08aa0', '#d83a52', '#f6b3c2', '#c83048'];

const PARALLAX = [];
function spawnConfetti(scale = 1){
  const LAYERS = [
    { n: 22, factor: 7,  min: 5,  max: 9,  blur: 1.6, op: .5 },
    { n: 24, factor: 16, min: 7,  max: 13, blur: 0,   op: .9 },
    { n: 18, factor: 30, min: 10, max: 18, blur: 0,   op: 1  },
  ];
  for (const L of LAYERS){
    const layer = document.createElement('div');
    layer.className = 'confetti__layer';
    if (L.blur) layer.style.filter = `blur(${L.blur}px)`;
    layer.style.opacity = L.op;
    const count = Math.round(L.n * scale);
    for (let i = 0; i < count; i++){
      const h = document.createElement('span');
      h.className = 'heart';
      const size = L.min + Math.random() * (L.max - L.min);
      h.style.width = h.style.height = size + 'px';
      h.style.left = Math.random() * 100 + 'vw';
      h.style.top  = Math.random() * 100 + 'vh';
      h.style.background = CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0];
      h.style.animationDuration = (3 + Math.random() * 5).toFixed(2) + 's';
      h.style.animationDelay = (-Math.random() * 6).toFixed(2) + 's';
      layer.appendChild(h);
    }
    confettiBox.appendChild(layer);
    PARALLAX.push({ el: layer, factor: L.factor });
  }
}

let pX = 0, pY = 0, parallaxRAF = 0;
function applyParallax(){
  parallaxRAF = 0;
  for (const { el, factor } of PARALLAX){
    el.style.transform = `translate(${-pX * factor}px, ${-pY * factor}px)`;
  }
  target.style.transform = `translateX(-50%) translate(${pX * 12}px, ${pY * 9}px)`;
}
function onParallax(e){
  if (!gameScreen.classList.contains('active')) return;
  pX = (e.clientX / window.innerWidth  - .5) * 2;
  pY = (e.clientY / window.innerHeight - .5) * 2;
  if (!parallaxRAF) parallaxRAF = requestAnimationFrame(applyParallax);
}

function openLetter(){
  aimStage.classList.add('is-gone');
  win.classList.add('is-open');
  win.setAttribute('aria-hidden', 'false');
  setTimeout(() => yesBtn.focus({ preventScroll: true }), reduceMotion ? 0 : 420);
}

function closeLetter(){
  win.classList.remove('is-open');
  win.setAttribute('aria-hidden', 'true');
  aimStage.classList.remove('is-gone');
  reset();
  resetAim();
  setTimeout(() => aimStage.focus({ preventScroll: true }), reduceMotion ? 0 : 420);
}

closeBtn.addEventListener('click', closeLetter);

const DEFAULT_HINT = 'Hold to draw the bow — release to shoot ♡';
const MISS_HINTS = ['So close — try again ♡', 'Aim for the heart ♡', 'Cupid never misses twice ♡'];
const ARROW_LEN  = 56;

const MIN_DRAW   = 6;
const MAX_DRAW   = 34;
const DRAW_TIME  = 380;
const FLEX       = 0.12;
const BASE_SPEED = 8.5;
const MAX_SPEED  = 17;
const GRAVITY    = 0.03;
const RECOIL_MS  = 220;
const HIT_MARGIN = 22;

function restAngle(m){ return clampAngle(Math.atan2(m.ty - m.ny, m.tx - m.nx)); }

let angle = -Math.PI / 2;
let aiming = false;
let flying = false;
let missCount = 0;
let drawn = 0;
let rafId = 0;
let drawRAF = 0;
let drawStartT = 0;

function metrics(){
  const s = aimStage.getBoundingClientRect();
  const n = nockEl.getBoundingClientRect();
  const e = targetEnv.getBoundingClientRect();
  return {
    w: s.width, h: s.height, left: s.left, top: s.top,
    nx: n.left + n.width  / 2 - s.left,
    ny: n.top  + n.height / 2 - s.top,
    tx: e.left + e.width  / 2 - s.left,
    ty: e.top  + e.height / 2 - s.top,
    thw: e.width / 2, thh: e.height / 2,
  };
}

function clampAngle(a){
  let d = a * 180 / Math.PI;
  if (d >= 0) d = d <= 90 ? -10 : -170;
  else { if (d > -10) d = -10; if (d < -170) d = -170; }
  return d * Math.PI / 180;
}

function renderBow(deg, flex){
  bow.style.transform = `rotate(${deg}deg) scaleX(${flex})`;
}

function renderAim(m){
  const deg = angle * 180 / Math.PI;
  renderBow(deg, 1 + (drawn / MAX_DRAW) * FLEX);
  const tx = m.nx - Math.cos(angle) * drawn;
  const ty = m.ny - Math.sin(angle) * drawn;
  arrow.style.transform = `translate(${tx}px, ${ty}px) rotate(${deg}deg)`;
  arrow.classList.add('is-on');
}

function updateAim(clientX, clientY){
  if (flying) return;
  const m = metrics();
  angle = clampAngle(Math.atan2(clientY - m.top - m.ny, clientX - m.left - m.nx));
  if (!aiming) drawn = 0;
  renderAim(m);
}

function startDraw(){
  if (reduceMotion){ drawn = MAX_DRAW; renderAim(metrics()); return; }
  drawStartT = performance.now();
  if (!drawRAF) drawRAF = requestAnimationFrame(drawStep);
}
function drawStep(now){
  drawRAF = 0;
  if (!aiming || flying) return;
  const t = Math.min(1, (now - drawStartT) / DRAW_TIME);
  const eased = 1 - Math.pow(1 - t, 2.2);
  drawn = MIN_DRAW + (MAX_DRAW - MIN_DRAW) * eased;
  if (t > 0.8) drawn += Math.sin(now / 38) * 0.7;
  renderAim(metrics());
  drawRAF = requestAnimationFrame(drawStep);
}

function release(){
  if (!aiming || flying) return;
  aiming = false;
  cancelAnimationFrame(drawRAF); drawRAF = 0;
  fire();
}

function fire(power){
  if (flying) return;
  if (power == null) power = clamp01((drawn - MIN_DRAW) / (MAX_DRAW - MIN_DRAW));
  flying = true;
  aiming = false;

  const m = metrics();
  const launchDraw = drawn;
  const startFlex  = 1 + (launchDraw / MAX_DRAW) * FLEX;
  drawn = 0;

  if (reduceMotion){
    renderBow(angle * 180 / Math.PI, 1);
    onHit(m);
    return;
  }

  const speed = BASE_SPEED + power * (MAX_SPEED - BASE_SPEED);
  let vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
  let tx = m.nx - Math.cos(angle) * launchDraw;
  let ty = m.ny - Math.sin(angle) * launchDraw;
  const margin = HIT_MARGIN + missCount * 12;
  const t0 = performance.now();
  let frame = 0;

  function step(now){
    const bt = Math.min(1, (now - t0) / RECOIL_MS);
    const flex = 1 + (startFlex - 1) * Math.cos(bt * Math.PI * 1.5) * (1 - bt);
    renderBow(angle * 180 / Math.PI, Math.max(0.9, flex));

    vy += GRAVITY;
    tx += vx; ty += vy;
    const dir = Math.atan2(vy, vx);
    const cos = Math.cos(dir), sin = Math.sin(dir);
    arrow.style.transform = `translate(${tx}px, ${ty}px) rotate(${dir * 180 / Math.PI}deg)`;
    const tipx = tx + cos * ARROW_LEN;
    const tipy = ty + sin * ARROW_LEN;

    if ((frame++ & 1) === 0){
      spawnTrail(tx + cos * ARROW_LEN * 0.5, ty + sin * ARROW_LEN * 0.5);
    }
    if (Math.abs(tipx - m.tx) <= m.thw + margin &&
        Math.abs(tipy - m.ty) <= m.thh + margin){
      onHit(m, dir); return;
    }
    if (tipx < -80 || tipx > m.w + 80 || tipy < -80 || tipy > m.h + 80){
      onMiss(); return;
    }
    rafId = requestAnimationFrame(step);
  }
  rafId = requestAnimationFrame(step);
}

function clamp01(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }

function spawnTrail(x, y){
  const t = document.createElement('span');
  t.className = 'heart trail';
  t.style.left = (x - 5.5) + 'px';
  t.style.top  = (y - 5.5) + 'px';
  t.style.background = '#f4a9b8';
  t.addEventListener('animationend', () => t.remove());
  aimStage.appendChild(t);
}

function onHit(m, dir){
  cancelAnimationFrame(rafId);
  flying = false; drawn = 0;
  const a = (dir == null) ? angle : dir;
  const deg = a * 180 / Math.PI;
  const tailx = m.tx - Math.cos(a) * ARROW_LEN;
  const taily = m.ty - Math.sin(a) * ARROW_LEN;
  arrow.style.transform = `translate(${tailx}px, ${taily}px) rotate(${deg}deg)`;
  target.classList.add('is-hit');
  target.classList.remove('is-pulse');
  if (!reduceMotion) spawnBurst(aimStage, m.tx, m.ty, 18);
  setTimeout(openLetter, reduceMotion ? 0 : 470);
}

function onMiss(){
  cancelAnimationFrame(rafId);
  flying = false; drawn = 0;
  arrow.classList.remove('is-on');
  hintText.textContent = MISS_HINTS[Math.min(missCount, MISS_HINTS.length - 1)];
  missCount++;
  if (missCount >= 2) target.classList.add('is-pulse');
  setTimeout(() => {
    if (flying) return;
    const m = metrics();
    angle = restAngle(m);
    renderAim(m);
  }, 320);
}

function resetAim(){
  cancelAnimationFrame(rafId);
  cancelAnimationFrame(drawRAF); drawRAF = 0;
  flying = false; aiming = false; missCount = 0; drawn = 0;
  target.classList.remove('is-hit', 'is-pulse');
  hintText.textContent = DEFAULT_HINT;
  const m = metrics();
  angle = restAngle(m);
  renderAim(m);
}

aimStage.addEventListener('pointermove', (e) => { if (!flying) updateAim(e.clientX, e.clientY); });
aimStage.addEventListener('pointerdown', (e) => {
  if (flying) return;
  const m = metrics();
  angle = clampAngle(Math.atan2(e.clientY - m.top - m.ny, e.clientX - m.left - m.nx));
  aiming = true;
  startDraw();
});
window.addEventListener('pointerup', release);

aimStage.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (flying || aiming) return;
  const m = metrics();
  angle = clampAngle(Math.atan2(m.ty - m.ny, m.tx - m.nx));
  aiming = true;
  startDraw();
  setTimeout(release, reduceMotion ? 0 : DRAW_TIME + 60);
});

window.addEventListener('resize', () => { if (!flying) renderAim(metrics()); });

let yesScale = 1;
let catState = 'idle';
let contTimer = 0;

function dodge(e){
  if (e){ e.preventDefault(); }

  const area = content.getBoundingClientRect();
  const b = noBtn.getBoundingClientRect();
  const pad = 10;

  if (getComputedStyle(noBtn).position !== 'absolute'){
    const startX = b.left - area.left;
    const startY = b.top  - area.top;
    noBtn.style.position = 'absolute';
    noBtn.style.left = startX + 'px';
    noBtn.style.top  = startY + 'px';
  }

  const y = yesBtn.getBoundingClientRect();
  const m = 16;
  const yesL = y.left - area.left - m, yesR = y.right  - area.left + m;
  const yesT = y.top  - area.top  - m, yesB = y.bottom - area.top  + m;

  const minY = area.height * 0.32;
  const maxX = Math.max(pad, area.width  - b.width  - pad);
  const maxY = Math.max(minY + pad, area.height - b.height - pad);

  let nx = pad, ny = minY;
  for (let i = 0; i < 24; i++){
    nx = pad  + Math.random() * (maxX - pad);
    ny = minY + Math.random() * (maxY - minY);
    const hitsYes = nx < yesR && nx + b.width > yesL && ny < yesB && ny + b.height > yesT;
    if (!hitsYes) break;
  }
  noBtn.style.left = nx + 'px';
  noBtn.style.top  = ny + 'px';

  yesScale = Math.min(1.8, yesScale + 0.07);
  yesBtn.style.transform = `scale(${yesScale})`;
  yesBtn.classList.add('is-tempting');
}

noBtn.addEventListener('pointerenter', dodge);
noBtn.addEventListener('pointerdown', dodge);
noBtn.addEventListener('click', dodge);
noBtn.addEventListener('focus', dodge);

function sayYes(){
  catState = 'happy';
  title.textContent = 'Okay! Here are your flowers, my love ♡';
  drawSprite(catCanvas, CAT_HAPPY);
  catCanvas.setAttribute('aria-label', 'A happy cat with a bow');

  buttons.hidden = true;
  finalText.hidden = false;
  requestAnimationFrame(() => finalText.classList.add('is-show'));

  // const fh = document.createElement('span');
  // fh.className = 'heart cat-heart';
  // fh.style.left = '50%';
  // fh.style.top = '60px';
  // fh.style.transform = 'translateX(-50%)';
  // content.appendChild(fh);

  content.classList.add('is-won');
  win.classList.add('is-celebrate');
  if (!reduceMotion){ heartBurst(); celebrate(); }

  // pagkatapos ng celebration, lalabas ang Continue papunta sa flowers
  contBtn.hidden = false;
  contTimer = setTimeout(() => contBtn.classList.add('is-show'), reduceMotion ? 0 : 2200);
}

yesBtn.addEventListener('click', sayYes);

contBtn.addEventListener('click', () => {
  if (!window.AppNav) return;
  contBtn.disabled = true;
  window.AppNav.goTo('s-flower');
  setTimeout(() => { stopCelebrate(); rainBox.replaceChildren(); }, 800);
});

function spawnBurst(parent, cx, cy, n = 18){
  for (let i = 0; i < n; i++){
    const h = document.createElement('span');
    h.className = 'heart burst';
    const size = 10 + Math.random() * 14;
    h.style.width = h.style.height = size + 'px';
    h.style.left = (cx - size / 2) + 'px';
    h.style.top  = (cy - size / 2) + 'px';
    h.style.background = CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0];
    const ang = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 110;
    h.style.setProperty('--bx', Math.cos(ang) * dist + 'px');
    h.style.setProperty('--by', (Math.sin(ang) * dist - 40) + 'px');
    h.style.animationDelay = (Math.random() * 0.15).toFixed(2) + 's';
    h.addEventListener('animationend', () => h.remove());
    parent.appendChild(h);
  }
}

function heartBurst(n = 22){
  spawnBurst(content,
    catCanvas.offsetLeft + catCanvas.offsetWidth / 2,
    catCanvas.offsetTop  + catCanvas.offsetHeight / 2, n);
}

const LOVE_COLORS = [
  '#e8546a', '#ff5d8f', '#d83a52', '#f08aa0', '#ff8fab',
  '#c83048', '#ff7eb3', '#c79bff', '#ff9e6b', '#ffd56b', '#f6b3c2',
];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

const GRAVITY_C   = 0.20;
const DRAG_C      = 0.993;

const confetti = [];
let confettiRAF = 0;
let confettiTimer = 0;
let confScale = 1;

function addConfetti(x, y, vx, vy, size){
  const el = document.createElement('span');
  el.className = 'heart confetti-heart';
  el.style.width = el.style.height = size.toFixed(0) + 'px';
  el.style.background = pick(LOVE_COLORS);
  rainBox.appendChild(el);
  confetti.push({ el, x, y, vx, vy, rot: rand(0, 360), vrot: rand(-7, 7), age: 0, life: rand(2.6, 3.6) });
}

function confettiBurst(){
  const W = innerWidth, H = innerHeight;
  const n = confScale < 0.7 ? 4 : 5;
  popper(-14,    H + 14, -Math.PI * 0.34, n);
  popper(W + 14, H + 14, -Math.PI * 0.66, n);
  popper(W / 2,  H + 14, -Math.PI * 0.50, n);
}

function popper(x, y, ang, n){
  for (let i = 0; i < n; i++){
    const a  = ang + rand(-0.42, 0.42);
    const sp = rand(14, 21) * confScale;
    addConfetti(x, y, Math.cos(a) * sp, Math.sin(a) * sp, rand(48, 96) * confScale);
  }
}

function confettiTick(){
  confettiRAF = 0;
  const H = innerHeight;
  for (let i = confetti.length - 1; i >= 0; i--){
    const p = confetti[i];
    p.vy += GRAVITY_C * confScale;
    p.vx *= DRAG_C; p.vy *= DRAG_C;
    p.x += p.vx; p.y += p.vy; p.rot += p.vrot; p.age += 1 / 60;
    const o = p.age < 0.1 ? p.age / 0.1 : Math.max(0, 1 - (p.age - 0.1) / p.life);
    p.el.style.opacity = o.toFixed(2);
    p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.rot | 0}deg)`;
    if (o <= 0 || p.y > H + 120){ p.el.remove(); confetti.splice(i, 1); }
  }
  if (confetti.length) confettiRAF = requestAnimationFrame(confettiTick);
}

function celebrate(){
  clearInterval(confettiTimer);
  confScale = Math.max(0.5, Math.min(1.15, Math.min(innerWidth, innerHeight) / 900));
  confettiBurst();
  let t = 0;
  confettiTimer = setInterval(() => {
    t += 360;
    confettiBurst();
    if (t >= 2700){ clearInterval(confettiTimer); confettiTimer = 0; }
  }, 360);
  if (!confettiRAF) confettiRAF = requestAnimationFrame(confettiTick);
}

function stopCelebrate(){
  clearInterval(confettiTimer); confettiTimer = 0;
  cancelAnimationFrame(confettiRAF); confettiRAF = 0;
  confetti.length = 0;
}

function blink(){
  if (catState !== 'idle') return;
  drawSprite(catCanvas, CAT_BLINK);
  setTimeout(() => { if (catState === 'idle') drawSprite(catCanvas, CAT_IDLE); }, 140);
}

function reset(){
  catState = 'idle';
  title.textContent = 'Congratulation! Want a Flower?';
  drawSprite(catCanvas, CAT_IDLE);
  catCanvas.setAttribute('aria-label', 'A little cat holding a heart');
  buttons.hidden = false;
  finalText.hidden = true;
  finalText.classList.remove('is-show');
  clearTimeout(contTimer);
  contBtn.hidden = true;
  contBtn.disabled = false;
  contBtn.classList.remove('is-show');
  content.classList.remove('is-won');
  win.classList.remove('is-celebrate');
  content.querySelectorAll('.cat-heart, .burst').forEach((el) => el.remove());
  stopCelebrate();
  rainBox.replaceChildren();
  yesScale = 1;
  yesBtn.style.transform = '';
  yesBtn.classList.remove('is-tempting');
  noBtn.style.position = '';
  noBtn.style.left = '';
  noBtn.style.top = '';
}

drawSprite(catCanvas, CAT_IDLE);
spawnConfetti(reduceMotion ? 0.5 : 1);

if (!reduceMotion){
  window.addEventListener('pointermove', onParallax, { passive: true });
  setInterval(blink, 3600);
}

function layoutAim(){ if (flying) return; const m = metrics(); angle = restAngle(m); renderAim(m); }
requestAnimationFrame(layoutAim);
window.addEventListener('load', layoutAim);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAim);

if (new URLSearchParams(location.search).has('record')){
  window.loveAPI = {
    aimUp(){ const m = metrics(); angle = clampAngle(Math.atan2(m.ty - m.ny, m.tx - m.nx)); renderAim(m); },
    setDraw(px){ drawn = Math.max(0, px); renderAim(metrics()); },
    release(){ fire(); },
    shoot(){ if (flying) return; this.aimUp(); drawn = MAX_DRAW; renderAim(metrics()); fire(); },
    open: openLetter,
    yes:  sayYes,
    dodge,
    reset,
    els: { noBtn, yesBtn, content, aimStage, win, nock: nockEl },
  };
}

})();