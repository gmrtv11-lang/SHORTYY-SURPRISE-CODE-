// Umiikot na 3D ASCII bouquet (conversion ng Python terminal animation).
// Parehong hugis, kulay, ilaw, at galaw; <canvas> ang pumalit sa terminal.
// Gamit: Bouquet3D.start() para magsimula, Bouquet3D.stop() para huminto.
(() => {
  'use strict';

  const FPS = 24;
  const SPIN_SPEED = 0.6;
  const TILT = 0.30;
  const CAM_DIST = 4.0;
  const MESSAGE = 'Flowers For You ♥';
  const NUM_HEARTS = 18;

  // mga numero = kulay sa 256-color palette ng terminal
  const WHITE = [244, 248, 251, 254, 255, 231];
  const PINK = [125, 162, 168, 205, 211, 218, 225];
  const RED = [52, 88, 124, 160, 196, 203];
  const PURPLE = [54, 91, 97, 134, 140, 183];
  const YELLOW = [136, 178, 214, 220, 226, 229];
  const ORANGE = [130, 166, 202, 208, 214, 216];
  const GOLD_CENTER = [94, 136, 178, 214, 220];
  const DARK_CENTER = [52, 58, 94, 130, 136];
  const GREENS = [22, 28, 28, 34, 35, 71, 77, 114];
  const PAPER = [101, 144, 187, 223, 230, 231];
  const RIBBON = [88, 125, 161, 197, 204, 211];
  const HEART_COLORS = [161, 197, 204, 205, 211, 218];
  const MSG_COLORS = [161, 168, 205, 211, 218, 225, 218, 211, 205, 168];
  const SHADE = '.:-=+*%@';
  const PETAL_SHADE = '+*#%';
  const PIVOT_Y = 0.2;
  const FIT_WIDTH = 4.2; // pinakamalapad na abot ng bouquet (sa unit ng scale) habang umiikot

  // direksyon ng ilaw
  const L_RAW = [-0.45, 0.6, 0.66];
  const L_LEN = Math.hypot(...L_RAW);
  const [LX, LY, LZ] = L_RAW.map((v) => v / L_LEN);

  const DISC_TYPES = [
    [WHITE, GOLD_CENTER, 13],
    [PINK, GOLD_CENTER, 8],
    [RED, DARK_CENTER, 6],
    [PURPLE, GOLD_CENTER, 7],
    [YELLOW, DARK_CENTER, 12],
    [ORANGE, DARK_CENTER, 9],
  ];
  const TULIP_COLORS = [RED, PINK, YELLOW];

  // ---------- helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const clamp01 = (v) => clamp(v, 0, 0.999);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  // Kaparehong random generator ng Python (random.Random(seed)),
  // para eksaktong pareho ang puwesto ng mga bulaklak.
  function pyRandom(seed) {
    const N = 624, M = 397;
    const mt = new Uint32Array(N);
    const mixPrev = (i) => mt[i - 1] ^ (mt[i - 1] >>> 30);

    mt[0] = 19650218;
    for (let i = 1; i < N; i++) mt[i] = Math.imul(1812433253, mixPrev(i)) + i;

    let i = 1;
    for (let k = N; k; k--) {
      mt[i] = (mt[i] ^ Math.imul(mixPrev(i), 1664525)) + seed;
      if (++i >= N) { mt[0] = mt[N - 1]; i = 1; }
    }
    for (let k = N - 1; k; k--) {
      mt[i] = (mt[i] ^ Math.imul(mixPrev(i), 1566083941)) - i;
      if (++i >= N) { mt[0] = mt[N - 1]; i = 1; }
    }
    mt[0] = 0x80000000;

    let index = N;
    function next32() {
      if (index >= N) {
        for (let k = 0; k < N; k++) {
          const y = (mt[k] & 0x80000000) | (mt[(k + 1) % N] & 0x7fffffff);
          mt[k] = mt[(k + M) % N] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
        }
        index = 0;
      }
      let y = mt[index++];
      y ^= y >>> 11;
      y ^= (y << 7) & 0x9d2c5680;
      y ^= (y << 15) & 0xefc60000;
      y ^= y >>> 18;
      return y >>> 0;
    }

    const random = () => {
      const a = next32() >>> 5, b = next32() >>> 6;
      return (a * 67108864 + b) / 9007199254740992;
    };
    return { random, uniform: (a, b) => a + (b - a) * random() };
  }

  function norm(v) {
    const m = Math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2) || 1;
    return [v[0] / m, v[1] / m, v[2] / m];
  }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];

  // ---------- scene ----------
  function buildScene() {
    const rnd = pyRandom(21);
    const pts = [];
    // isang tuldok sa 3D: posisyon, normal, kulay, tono, two-sided, sariling letra
    const point = (x, y, z, nx, ny, nz, pal, tone, twoSided, ch = null) =>
      pts.push({ x, y, z, nx, ny, nz, pal, tone, twoSided, ch });
    const neck = [0, -0.12, 0];

    // mga ulo ng bulaklak, nakaayos na parang dome
    const C = [0, 0.12, 0], D = 0.64;
    const N = 10;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const heads = [];
    for (let i = 0; i < N; i++) {
      const el = ((88 - 60 * Math.sqrt(i / (N - 1))) * Math.PI) / 180;
      const az = i * golden;
      const d = [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
      const pos = add(C, d, D * rnd.uniform(0.92, 1.05));
      heads.push([pos, norm(d)]);
    }

    // tangkay + bulaklak (dalawa rito ay tulip)
    const tulipSlots = [3, 8];
    const flowers = [];
    let discI = 0;
    heads.forEach(([pos, axis], idx) => {
      const base = add(pos, axis, -0.03);
      for (let j = 0; j < 70; j++) {
        const t = j / 69;
        point(
          base[0] + (neck[0] - base[0]) * t,
          base[1] + (neck[1] - base[1]) * t,
          base[2] + (neck[2] - base[2]) * t,
          axis[0], 0, axis[2], GREENS, -0.15, true,
        );
      }
      if (tulipSlots.includes(idx)) {
        const nT = tulipSlots.filter((k) => k < idx).length;
        flowers.push({
          pos, kind: 'tulip', pal: TULIP_COLORS[nT % TULIP_COLORS.length],
          R: 0.11, seed: rnd.uniform(0, 6.28),
        });
      } else {
        const [pal, center, nPetals] = DISC_TYPES[discI++ % DISC_TYPES.length];
        const R = rnd.uniform(0.12, 0.14);
        flowers.push({ pos, kind: 'disc', pal, center, nPetals, R, seed: rnd.uniform(0, 6.28) });
      }
    });

    // mga dahon
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.4) / 8) * 2 * Math.PI;
      const c = Math.cos(a), s = Math.sin(a);
      const base = [0.26 * c, 0.30, 0.26 * s];
      const d = norm([c, 0.15, s]);
      const side = [-s, 0, c];
      const n = norm(cross(side, d));
      const L = 0.30, W = 0.07;
      for (let ti = 0; ti < 32; ti++) {
        const t = ti / 31;
        for (let wi = -5; wi <= 5; wi++) {
          const w = wi / 5;
          const curl = 0.025 * w * w;
          point(
            base[0] + d[0] * L * t + side[0] * W * Math.sin(Math.PI * t) * w + n[0] * curl,
            base[1] + d[1] * L * t - 0.10 * t * t + n[1] * curl,
            base[2] + d[2] * L * t + side[2] * W * Math.sin(Math.PI * t) * w + n[2] * curl,
            n[0], n[1], n[2], GREENS, wi === 0 ? -0.25 : 0, true,
          );
        }
      }
    }

    // pambalot na papel (hugis cone na may tupi)
    const y0 = -0.20, y1 = 0.30, r0 = 0.06, r1 = 0.36;
    const k = (r1 - r0) / (y1 - y0);
    const rings = 50;
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const r = r0 + (r1 - r0) * t;
      const count = Math.max(8, Math.floor(170 * r));
      for (let j = 0; j < count; j++) {
        const ph = ((j + rnd.random()) / count) * 2 * Math.PI;
        const c = Math.cos(ph), s = Math.sin(ph);
        let y = y0 + (y1 - y0) * t;
        if (t > 0.9) y += 0.03 * Math.sin(9 * ph);
        const fold = 0.3 * (Math.abs(Math.sin(5 * ph)) - 0.6);
        const nn = norm([c, -k, s]);
        point(r * c, y, r * s, nn[0], nn[1], nn[2], PAPER, fold, false);
      }
    }

    // mga tangkay sa ilalim ng balot
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 2 * Math.PI;
      const sx = 0.025 * Math.cos(a), sz = 0.025 * Math.sin(a);
      for (let j = 0; j < 40; j++) {
        const t = j / 39;
        point(sx * (1 + 1.2 * t), -0.20 - 0.30 * t, sz * (1 + 1.2 * t),
          Math.cos(a), 0, Math.sin(a), GREENS, -0.1, true);
      }
    }

    // ribbon
    const by = -0.12;
    const br = r0 + k * (by - y0) + 0.01;
    for (let j = 0; j < 90; j++) {
      const ph = (j / 90) * 2 * Math.PI;
      for (const dy of [-0.012, 0, 0.012]) {
        point(br * Math.cos(ph), by + dy, br * Math.sin(ph),
          Math.cos(ph), 0, Math.sin(ph), RIBBON, 0, false);
      }
    }
    const knot = [0, by, br + 0.01];
    for (const side of [-1, 1]) {
      for (let j = 0; j < 70; j++) {
        const a = (j / 70) * 2 * Math.PI;
        const lx = side * (0.07 + 0.07 * Math.cos(a));
        const ly = 0.04 * Math.sin(a) + (0.02 * (0.07 + 0.07 * Math.cos(a))) / 0.14;
        for (const fill of [1.0, 0.7]) {
          point(knot[0] + lx * fill, knot[1] + ly * fill, knot[2] + 0.01,
            side * 0.3, 0.2, 0.93, RIBBON, 0.1, true);
        }
      }
      for (let j = 0; j < 30; j++) {
        const t = j / 29;
        point(knot[0] + side * 0.06 * t, knot[1] - 0.15 * t, knot[2] + 0.015,
          side * 0.2, 0, 0.98, RIBBON, -0.05 + 0.05 * Math.sin(t * 9), true);
      }
    }
    for (const dx of [-0.01, 0, 0.01]) {
      point(dx, by, knot[2] + 0.02, 0, 0, 1, RIBBON, 0.2, true, '@');
    }

    // baby's breath (maliliit na puting bulaklak)
    const babies = [];
    for (let i = 0; i < 90; i++) {
      const a = rnd.random() * 2 * Math.PI;
      const el = rnd.uniform(0.3, 1.4);
      const rr = rnd.uniform(0.40, 0.58);
      babies.push({
        x: rr * Math.cos(a) * Math.cos(el),
        y: C[1] + rr * Math.sin(el),
        z: rr * Math.sin(a) * Math.cos(el),
        phase: rnd.uniform(0, 6.28),
      });
    }

    // mga kislap sa paligid
    const sparkles = [];
    for (let i = 0; i < 30; i++) {
      const a = rnd.random() * 2 * Math.PI;
      const rr = rnd.uniform(0.75, 0.95);
      sparkles.push({
        x: rr * Math.cos(a),
        y: rnd.uniform(-0.3, 1.0),
        z: rr * Math.sin(a),
        phase: rnd.uniform(0, 6.28),
        speed: rnd.uniform(1.5, 4.0),
      });
    }

    return { pts, flowers, babies, sparkles };
  }

  // ---------- mga pusong lumulutang paakyat ----------
  function updateHearts(hearts, dt) {
    while (hearts.length < NUM_HEARTS) {
      hearts.push({
        x: Math.random(), y: 1 + Math.random(), speed: 0.03 + Math.random() * 0.05,
        phase: Math.random() * 6.28, color: pick(HEART_COLORS),
      });
    }
    for (const h of hearts) {
      h.y -= h.speed * dt;
      if (h.y < 0) { h.x = Math.random(); h.y = 1; h.color = pick(HEART_COLORS); }
    }
  }

  // ---------- 3D -> grid ng mga letra ----------
  // offsetRows = ibinababa ang bouquet para nasa gitna sa matataas na screen (phone)
  // maxScale   = limitasyon sa laki para hindi maputol sa gilid ng makikitid na screen (phone)
  function render(scene, t, cols, rows, hearts, offsetRows = 0, maxScale = Infinity) {
    const { pts, flowers, babies, sparkles } = scene;
    const size = cols * rows;
    const chars = new Array(size).fill(' ');
    const colors = new Uint8Array(size);
    const zbuf = new Float64Array(size).fill(-1e9);

    const scale = Math.max(1, Math.min((rows - 2) / 1.45, (cols - 2) / 2.7, maxScale));
    const sxScale = scale * 2;
    const cx = cols / 2;
    const cy = 1 + 0.78 * scale + offsetRows;

    const ang = t * SPIN_SPEED;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ct = Math.cos(TILT), st = Math.sin(TILT);

    // ikot sa Y, tilt, tapos perspective
    function project(x, y, z) {
      const xr = x * ca - z * sa;
      const zr = x * sa + z * ca;
      const yp = y - PIVOT_Y;
      const yt = yp * ct - zr * st;
      const zt = yp * st + zr * ct;
      const f = CAM_DIST / (CAM_DIST - zt);
      return [cx + xr * f * sxScale, cy - yt * f * scale, zt, f];
    }

    // ilalagay lang ang letra kung mas malapit ito sa camera
    function plot(col, row, z, ch, color) {
      if (row < 0 || row >= rows || col < 0 || col >= cols) return;
      const i = row * cols + col;
      if (z <= zbuf[i]) return;
      zbuf[i] = z;
      chars[i] = ch;
      colors[i] = color;
    }

    for (const h of hearts) {
      const raw = Math.trunc((h.x + 0.015 * Math.sin(t * 1.2 + h.phase)) * cols);
      plot(((raw % cols) + cols) % cols, Math.trunc(h.y * rows), -50, '♥', h.color);
    }

    // mga dahon, tangkay, papel, ribbon
    for (const p of pts) {
      const [col, row, zt] = project(p.x, p.y, p.z);
      const nxr = p.nx * ca - p.nz * sa;
      const nzr = p.nx * sa + p.nz * ca;
      const nyt = p.ny * ct - nzr * st;
      const nzt = p.ny * st + nzr * ct;
      let dot = nxr * LX + nyt * LY + nzt * LZ;
      if (p.twoSided && dot < 0) dot = -dot * 0.55;
      const b = clamp01(0.25 + 0.75 * Math.max(0, dot) + p.tone);
      const ch = p.ch || SHADE[Math.floor(b * SHADE.length)];
      plot(Math.trunc(col), Math.trunc(row), zt, ch, p.pal[Math.floor(b * p.pal.length)]);
    }

    // mga ulo ng bulaklak
    for (const fl of flowers) {
      const [fx, fy, zt, f] = project(...fl.pos);
      const rx = fl.R * f * sxScale, ry = fl.R * f * scale;
      const dim = -0.4 * (1 - Math.min(1, Math.max(0, (zt + 0.6) / 1.2)));
      const rot = fl.seed + ang * 0.7;
      for (let row = Math.trunc(fy - ry) - 1; row < Math.trunc(fy + ry) + 2; row++) {
        const dy = (row + 0.5 - fy) / ry;
        for (let col = Math.trunc(fx - rx) - 1; col < Math.trunc(fx + rx) + 2; col++) {
          const dx = (col + 0.5 - fx) / rx;
          if (fl.kind === 'disc') {
            const s = Math.sqrt(dx * dx + dy * dy);
            if (s > 1) continue;
            if (s < 0.3) { // gitna
              const b = clamp01(0.55 - 0.35 * dx - 0.35 * dy + dim);
              plot(col, row, zt + 0.06, s < 0.17 ? '@' : 'o', fl.center[Math.floor(b * fl.center.length)]);
              continue;
            }
            const ph = Math.atan2(dy, dx);
            const reach = 0.32 + 0.68 * Math.abs(Math.cos((fl.nPetals * (ph + rot)) / 2)) ** 0.7;
            if (s > reach) continue;
            const edge = s > reach - 0.14 ? -0.22 : 0;
            const b = clamp01(0.62 - 0.22 * dx - 0.28 * dy + 0.12 * s + edge + dim);
            plot(col, row, zt + 0.04 * (1 - s),
              PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)], fl.pal[Math.floor(b * fl.pal.length)]);
          } else { // tulip
            const v = (1 - dy) / 2;
            if (v < 0 || v > 1) continue;
            const hw = 0.62 * Math.sin(Math.PI * 0.5 * Math.min(1, v * 1.5 + 0.05));
            if (hw <= 0 || Math.abs(dx) > hw) continue;
            const xn = dx / hw;
            if (v > 0.72 + 0.28 * Math.cos(1.5 * Math.PI * xn) ** 2) continue;
            const seam = Math.abs(Math.abs(xn) - 0.33) < 0.12 && v > 0.3 ? -0.25 : 0;
            const b = clamp01(0.55 - 0.3 * xn + 0.1 * v + seam + dim);
            plot(col, row, zt + 0.03,
              PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)], fl.pal[Math.floor(b * fl.pal.length)]);
          }
        }
      }
    }

    for (const bb of babies) {
      const [col, row, zt] = project(bb.x, bb.y, bb.z);
      const star = Math.sin(t * 2 + bb.phase) > 0.6;
      plot(Math.trunc(col), Math.trunc(row), zt + 0.02, star ? '*' : '·', star ? 231 : 255);
    }

    for (const sp of sparkles) {
      const [col, row, zt] = project(sp.x, sp.y, sp.z);
      const tw = Math.sin(t * sp.speed + sp.phase);
      const c = Math.trunc(col), r = Math.trunc(row);
      if (tw > 0.85) plot(c, r, zt, '*', 231);
      else if (tw > 0.4) plot(c, r, zt, '+', 225);
      else if (tw > 0) plot(c, r, zt, '·', 218);
    }

    return { chars, colors };
  }

  // ---------- 256-color ng terminal -> CSS ----------
  function xterm(n) {
    if (n >= 232) { const v = 8 + (n - 232) * 10; return `rgb(${v},${v},${v})`; }
    const steps = [0, 95, 135, 175, 215, 255];
    const i = n - 16;
    return `rgb(${steps[Math.floor(i / 36)]},${steps[Math.floor(i / 6) % 6]},${steps[i % 6]})`;
  }
  const CSS_COLORS = Array.from({ length: 256 }, (_, n) => (n < 16 ? '#fff' : xterm(n)));

  // ---------- canvas ----------
  const canvas = document.getElementById('b3dCanvas');
  const ctx = canvas.getContext('2d');
  const messageEl = document.getElementById('b3dMessage');

  // "for you ♥" na gumagalaw ang kulay
  const letters = [...MESSAGE].map((c) => {
    const span = document.createElement('span');
    span.textContent = c === '♥' ? '♥︎' : c; // ︎ = huwag gawing emoji
    messageEl.appendChild(span);
    return span;
  });

  let cols = 0, rows = 0, cellW = 0, cellH = 0, padX = 0, padY = 0;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return; // nakatago pa
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // ang letra sa terminal ay doble ang taas kumpara sa lapad
    cellW = clamp(Math.min(w / 110, h / 90), 3.2, 10) * dpr;
    cellH = cellW * 2;
    cols = Math.max(20, Math.floor(canvas.width / cellW));
    rows = Math.max(10, Math.floor(canvas.height / cellH));
    padX = (canvas.width - cols * cellW) / 2;
    padY = (canvas.height - rows * cellH) / 2;
    ctx.font = `bold ${cellW * 1.65}px Menlo, Consolas, "DejaVu Sans Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
  }

  const scene = buildScene();
  let hearts = [];

  function draw(t) {
    if (!cols) return;
    const maxScale = (cols - 4) / FIT_WIDTH; // hindi lalampas sa lapad ng screen kahit umiikot
    const scale = Math.min((rows - 2) / 1.45, (cols - 2) / 2.7, maxScale);
    const offset = Math.max(0, Math.floor((rows - 2 - 1.45 * scale) / 2));
    const { chars, colors } = render(scene, t, cols, rows, hearts, offset, maxScale);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let current = -1;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === ' ') continue;
      if (colors[i] !== current) { current = colors[i]; ctx.fillStyle = CSS_COLORS[current]; }
      ctx.fillText(
        ch === '♥' ? '♥︎' : ch,
        padX + ((i % cols) + 0.5) * cellW,
        padY + (Math.floor(i / cols) + 0.5) * cellH,
      );
    }

    const shift = Math.floor(t * 6);
    letters.forEach((el, i) => { el.style.color = CSS_COLORS[MSG_COLORS[(i + shift) % MSG_COLORS.length]]; });
  }

  // ---------- loop ----------
  let running = false, rafId = 0, t0 = 0, last = 0;

  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    if (dt < 1 / FPS - 0.004) return;
    last = now;
    updateHearts(hearts, Math.min(dt, 0.1));
    draw(Math.max(0, (now - t0) / 1000));
  }

  function start() {
    stop();
    resize();
    hearts = [];
    updateHearts(hearts, 0);
    t0 = last = performance.now();
    running = true;
    draw(0);
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  window.addEventListener('resize', () => { if (running) resize(); });
  window.Bouquet3D = { start, stop };
})();