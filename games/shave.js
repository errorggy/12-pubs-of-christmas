// shave: registered as GAME.shave; play order is GAMES in index.html. Drawn at 3x stage resolution.
const SHAVE = { time: 25, timeStep: 5, timeMax: 45, brush: 11, brushStep: 2, done: 0.04, fast: 650, nick: 1 };
// Grim alley portrait at 288x288. The head and body are a jittered low-poly mesh over a 3D height field,
// one flat shade per triangle (PS2 style). Shapes are defined in a 192 grid (f = 1.5).
const MUGSHOT = (() => {
  let cache = null;
  const W = 288, f = W / 192, cx = 96, cy = 94, G = 10;
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const halfW = (y) => { const dy = (y - cy) / 52; if (Math.abs(dy) > 1) return -1; let w = 40 * Math.sqrt(1 - dy * dy); if (y > cy + 8) w *= 1 - 0.3 * Math.pow((y - cy - 8) / 44, 1.5); return w; };
  const hairline = (x) => cy - 27 + Math.pow((x - cx) / 38, 2) * 20;
  const EYES = [80, 112], EY = cy - 6;
  const mouthY = (x) => cy + 26 - (x > cx ? Math.pow((x - cx) / 15, 2) * 2.2 : 0);
  const gs = (x, y, mx, my, sx, sy, a) => a * Math.exp(-(((x - mx) / sx) ** 2 + ((y - my) / sy) ** 2));
  const SPIKES = Array.from({ length: 17 }, (_, k) => {
    const a = Math.PI * (1.06 + (k / 16) * 0.88) + (h2(k, 3) - 0.5) * 0.2;
    const bx = cx + Math.cos(a) * 42, by = cy - 8 + Math.sin(a) * 52, lean = (h2(k, 5) - 0.5) * 1.1, len = 12 + h2(k, 9) * 16;
    let ux = Math.cos(a + lean), uy = Math.sin(a + lean) - 0.1; const n = Math.hypot(ux, uy); ux /= n; uy /= n;
    return { bx, by, ux, uy, len };
  });
  // Surface at a point: region name and height (z towards the viewer).
  function surf(x, y) {
    const dx = x - cx, w = halfW(y);
    if (y >= 140 && Math.abs(dx) <= Math.min(110, 44 + (y - 140) * 1.8)) return { r: "coat", z: Math.sqrt(Math.max(0, 1 - (dx / 110) ** 2)) * 40 + 4 * Math.sin(x * 0.18 + y * 0.07) };
    if (y >= 124 && y < 146 && Math.abs(dx) <= 30) return Math.abs(dx) <= 16 ? { r: "skin", z: Math.sqrt(Math.max(0, 1 - (dx / 18) ** 2)) * 14 } : { r: "coat", z: 22 + 6 * Math.cos(dx * 0.2) };
    if (w >= 0 && Math.abs(dx) <= w + 1) {
      const nx = Math.min(1, Math.abs(dx) / w), ny = (y - cy) / 52;
      let z = Math.sqrt(Math.max(0, 1 - nx * nx)) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.5)) * 38;
      z += gs(x, y, cx, cy + 4, 3.5, 10, 10) + gs(x, y, cx, cy + 12, 4, 3, 4) + gs(x, y, cx, cy + 27, 12, 3, 2.5) - gs(x, y, cx, cy + 33, 10, 2, 2) + gs(x, y, cx, cy + 40, 9, 6, 4);
      for (const ex of EYES) z += gs(x, y, ex, EY, 7, 5, -7) + gs(x, y, ex, EY - 9, 9, 3, 4);
      for (const s of [-1, 1]) z += gs(x, y, cx + s * 23, cy + 4, 7, 5, 4) + gs(x, y, cx + s * 22, cy + 20, 7, 8, -4);
      return { r: "skin", z };
    }
    for (const s of [-1, 1]) { const ex = (x - (cx + s * 41)) / 5, ey = (y - 96) / 10; if (ex * ex + ey * ey <= 1) return { r: "skin", z: 6 }; }
    return null;
  }
  // Jittered triangle mesh: vertices on a G grid, cells split on alternating diagonals.
  const NV = Math.ceil(192 / G) + 2;
  const vx = (i, j) => i * G + (h2(i, j * 3 + 1) - 0.5) * G * 0.7, vy = (i, j) => j * G + (h2(i * 5 + 2, j) - 0.5) * G * 0.7;
  const tri = (i, j, k) => { const alt = (i + j) & 1, A = [i, j], B = [i + 1, j], Cc = [i + 1, j + 1], D = [i, j + 1]; return k === 0 ? (alt ? [A, B, D] : [A, B, Cc]) : (alt ? [B, Cc, D] : [A, Cc, D]); };
  const inTri = (x, y, t) => {
    const [a, b, c] = t.map(([i, j]) => [vx(i, j), vy(i, j)]);
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    const l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d;
    return l1 >= -1e-6 && l2 >= -1e-6 && 1 - l1 - l2 >= -1e-6;
  };
  const L = (() => { const v = [0.5, -0.6, 0.62], n = Math.hypot(...v); return v.map((a) => a / n); })();
  const RIM = (() => { const v = [-0.9, -0.25, 0.25], n = Math.hypot(...v); return v.map((a) => a / n); })();
  const mix = (a, b, k) => a.map((v, n) => Math.round(v + (b[n] - v) * k));
  const LOOK = { skin: [[22, 24, 34], [128, 92, 78], [238, 176, 122]], coat: [[10, 10, 14], [30, 29, 33], [70, 62, 54]], hair: [[10, 8, 8], [44, 32, 24], [122, 92, 60]] };
  function faceColor(t, region, lift) {
    const P = t.map(([i, j]) => { const x = vx(i, j), y = vy(i, j), s = surf(x, y); return [x, y, (s ? s.z : 0) + lift]; });
    const u = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], v = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[2] < 0) n = n.map((a) => -a);
    const m = Math.hypot(...n) || 1, lit = Math.max(0, (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / m);
    const rim = Math.max(0, (n[0] * RIM[0] + n[1] * RIM[1] + n[2] * RIM[2]) / m) ** 4;
    const k = Math.round((0.06 + lit * 0.94) * 9) / 9, pal = LOOK[region];
    const c = k < 0.5 ? mix(pal[0], pal[1], k * 2) : mix(pal[1], pal[2], (k - 0.5) * 2);
    return c.map((v, i) => Math.min(255, Math.round(v + [30, 50, 85][i] * rim * (region === "coat" ? 0.5 : 0.8))));
  }
  function build() {
    const base = new ImageData(W, W), hair = new ImageData(W, W), mask = new Uint8Array(W * W), cacheC = new Map();
    const set = (img, X, Y, c) => { const i = (Y * W + X) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    const findTri = (x, y) => {
      const ci = Math.floor(x / G), cj = Math.floor(y / G);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) for (let k = 0; k < 2; k++) {
        const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= NV - 1 || j >= NV - 1) continue;
        const t = tri(i, j, k); if (inTri(x, y, t)) return [t, i + "," + j + "," + k];
      }
      return [null, ""];
    };
    for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) {
      const x = X / f, y = Y / f, dx = x - cx;
      const [t, id] = findTri(x, y);
      let c = null;
      if (t) {
        if (!cacheC.has(id)) {
          const gx = t.reduce((a, [i, j]) => a + vx(i, j), 0) / 3, gy = t.reduce((a, [i, j]) => a + vy(i, j), 0) / 3, s = surf(gx, gy);
          const ex = (gx - cx) / 45, ey = (gy - (cy - 8)) / 57, cap = ex * ex + ey * ey <= 1 && gy < hairline(gx) && gy < cy + 2;
          cacheC.set(id, { base: s ? faceColor(t, s.r, 0) : null, region: s && s.r, cap: cap ? faceColor(t, "hair", 5) : null });
        }
        const e = cacheC.get(id);
        c = e.base;
        if (e.cap) { set(hair, X, Y, e.cap); mask[Y * W + X] = 1; }
        if (c && e.region === "skin" && halfW(y) >= 0 && Math.abs(dx) <= halfW(y)) {
          const my = mouthY(x);
          if (Math.abs(dx) < 15 && Math.abs(y - my) < 0.9) c = [30, 18, 20];
          const sd = Math.abs((x - 66) * 28 - (y - (cy - 22)) * 12) / Math.hypot(28, 12);
          if (sd < 1 && y > cy - 22 && y < cy + 6) c = [168, 110, 100];
          for (const ex of EYES) { const k = 1 - ((x - ex) / 7) ** 2; if (k > 0 && y > EY - 2.2 * k && y < EY + 1.4 * k) c = [96, 90, 82]; if (Math.abs(x - ex) < 8 && Math.abs(y - (EY - 9)) < 1.2) c = [26, 20, 18]; }
          if (y > cy + 14 && (X + Y * 3) % 7 === 0) c = c.map((v) => v * 0.75);
          if (y < hairline(x) && Math.abs(y - (cy - 42 + dx * 0.25)) < 0.9 && Math.abs(dx) < 22) c = [150, 80, 80];
          if (y < hairline(x) && Math.abs(dx) < 22 && Math.abs(y - (cy - 42 + dx * 0.25)) < 3 && Math.round(dx) % 4 === 0) c = [70, 40, 40];
        }
      }
      if (!c) {
        // alley: wet brick, drainpipe, sodium lamp glow, puddled ground
        const lx = 168, ly = 16, dl = Math.hypot(x - lx, y - ly), glow = Math.max(0, 1 - dl / 150);
        const bx = Math.floor(x / 4) * 4, by = Math.floor(y / 4) * 4, row = Math.floor(by / 8), off = row % 2 ? 8 : 0;
        const mortar = by % 8 === 0 || (bx + off) % 16 === 0;
        let k = 0.12 + glow * 0.6 + (h2(Math.floor((bx + off) / 16), row) - 0.5) * 0.08;
        if (mortar) k *= 0.55;
        if (x < 26) k *= 0.45 + (x / 26) * 0.4;
        c = mix([10, 12, 18], [150, 96, 58], Math.min(1, k));
        if (Math.abs(x - 18) < 2.5) c = mix([12, 16, 18], [80, 70, 60], glow);
        if (y > 178) { c = mix([8, 9, 12], [60, 52, 48], glow * 0.6); if (Math.abs(x - lx) < 10 && (Math.floor(y) % 3)) c = [200, 130, 60]; }
        if (dl < 5) c = [255, 214, 140]; else if (dl < 9) c = mix(c, [255, 170, 80], 0.6);
      }
      set(base, X, Y, c);
      // hair spikes: one flat polygon each, two tones split down the middle
      SPIKES.forEach((sp, k) => {
        const px = x - sp.bx, py = y - sp.by, tt = (px * sp.ux + py * sp.uy) / sp.len;
        if (tt < 0 || tt > 1) return;
        const side = px * sp.uy - py * sp.ux;
        if (Math.abs(side) <= (1 - tt) * 5.5) { const lit = (side > 0) === (sp.ux > 0) ? 0.25 : 0.7; set(hair, X, Y, mix(LOOK.hair[1], LOOK.hair[2], lit * (0.6 + h2(k, 21) * 0.4))); mask[Y * W + X] = 1; }
      });
    }
    const mk = (img) => { const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").putImageData(img, 0, 0); return c; };
    const vig = document.createElement("canvas"); vig.width = vig.height = 96;
    const v = vig.getContext("2d"), gr = v.createRadialGradient(56, 30, 20, 48, 48, 72);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.88)"); v.fillStyle = gr; v.fillRect(0, 0, 96, 96);
    let total = 0; for (const m of mask) total += m;
    return { W, f, cx, cy, EYES, EY, mouthY, baseCv: mk(base), hairImg: hair, mask, total, vig };
  }
  return () => cache || (cache = build());
})();
// Fill in 288-grid pixels on the 96-unit stage.
const hq = (ctx, X, Y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X / 3, Y / 3, w / 3, h / 3); };
function newShave() {
  const M = MUGSHOT();
  const img = new ImageData(new Uint8ClampedArray(M.hairImg.data), M.W, M.W);
  const cv = document.createElement("canvas"); cv.width = cv.height = M.W; cv.getContext("2d").putImageData(img, 0, 0);
  return { type: "shave", mask: new Uint8Array(M.mask), left: M.total, img, cv, dirty: false, bits: [], cut: null, tool: null,
    time: easy(SHAVE.time, SHAVE.timeStep, SHAVE.timeMax), r: easy(SHAVE.brush, SHAVE.brushStep, 20), started: false, result: null, doneAt: 0,
    last: 0, speed: 0, nickAt: 0, cuts: [], drips: [] };
}
// Clipper head sits above the finger so the finger does not hide the hair.
const shaveAt = (e) => { const [x, y] = stagePt(e); return [x * 3, y * 3 - 27]; };
function shaveCut(g, x0, y0, x1, y1) {
  const W = MUGSHOT().W, r = g.r, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3));
  for (let s = 0; s <= n; s++) {
    const cx = Math.round(x0 + ((x1 - x0) * s) / n), cy = Math.round(y0 + ((y1 - y0) * s) / n);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= W || y >= W) continue;
      const i = y * W + x; if (!g.mask[i]) continue;
      g.mask[i] = 0; g.left--; g.dirty = true;
      const d = g.img.data;
      if (Math.random() < 0.03) g.bits.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 40, c: `rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})` });
      d[i * 4 + 3] = 0;
    }
  }
}
function nick(g, x, y) {
  const now = performance.now(); if (now - g.nickAt < 300) return;
  g.nickAt = now; g.time -= SHAVE.nick;
  g.cuts.push([x, y]);
  for (let k = 0; k < 3; k++) g.drips.push({ x: x + (k - 1) * 3, y, len: 0, max: 20 + Math.random() * 50, sp: 8 + Math.random() * 14 });
  tone(90, 0.25, "sawtooth", 0.06, 0, 50); noise(0.15, 0.1, 3000, "highpass");
}
function updateShave(g, dt) {
  for (const d of g.drips) if (d.len < d.max) d.len += d.sp * dt;
  for (const b of g.bits) { b.vy += 480 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  g.bits = g.bits.filter((b) => b.y < 300);
  if (g.dirty) { g.cv.getContext("2d").putImageData(g.img, 0, 0); g.dirty = false; }
  if (g.result || !g.started) return;
  g.time -= dt;
  if (g.left / MUGSHOT().total <= SHAVE.done) { g.cut = null; g.doneAt = performance.now(); sfx.pourOff(); tone(55, 1.6, "sine", 0.12, 0, 40); endGame("ok"); }
  else if (g.time <= 0) { g.cut = null; sfx.pourOff(); endGame("time"); }
}
function drawShaveGame(ctx, g, now) {
  const t = now / 1000, M = MUGSHOT(), f = M.f;
  ctx.drawImage(M.baseCv, 0, 0, 96, 96);
  ctx.drawImage(g.cv, 0, 0, 96, 96);
  for (const [x, y] of g.cuts) { hq(ctx, x - 3, y - 1, 7, 2, "#7a0a0a"); hq(ctx, x - 1, y - 1, 3, 1, "#c21414"); }
  for (const d of g.drips) { hq(ctx, Math.round(d.x), d.y, 2, Math.round(d.len), "#8a0c0c"); hq(ctx, Math.round(d.x), d.y + Math.round(d.len), 2, 2, "#b01010"); }
  // eyes track the razor, else stare at you
  const tx = g.tool && !g.result ? g.tool[0] : 144, ty = g.tool && !g.result ? g.tool[1] : 210;
  const blink = (t % 7.3) < 0.18;
  for (const ex of M.EYES) {
    const X = Math.round(ex * f), Y = Math.round(M.EY * f), dx = tx - X, dy = ty - Y, n = Math.hypot(dx, dy) || 1;
    const ix = Math.round(X + (dx / n) * 4), iy = Math.round(Y + (dy / n) * 1.5);
    if (blink) { hq(ctx, X - 11, Y - 4, 22, 7, "#3a3334"); continue; }
    hq(ctx, ix - 3, iy - 2, 6, 5, "#3e4643"); hq(ctx, ix - 2, iy - 3, 4, 7, "#3e4643");
    hq(ctx, ix - 1, iy - 1, 3, 3, "#050505"); hq(ctx, ix + 1, iy - 2, 1, 1, "#d8d8d0");
    hq(ctx, X - 11, Y - 5, 22, 3, "#2c2729");
  }
  if (g.result === "ok") {
    const k = Math.min(1, (now - g.doneAt) / 2500), cx = M.cx * f, my = M.mouthY(M.cx) * f;
    for (let dx = -26; dx <= 26; dx++) { const y = Math.round(my - Math.pow(Math.abs(dx) / 26, 2) * 7 * k); hq(ctx, cx + dx, y, 1, 2, "#170d0f"); if (Math.abs(dx) < 20 * k) hq(ctx, cx + dx, y + 2, 1, 1, "#9a9284"); }
  }
  for (const b of g.bits) { ctx.fillStyle = b.c; ctx.fillRect(b.x / 3, b.y / 3, 2 / 3, 1 / 3); }
  if (g.tool && !g.result) {
    // cut-throat razor: blade edge at the cut point, handle down and right
    const X = g.tool[0] / 3, Y = g.tool[1] / 3;
    ctx.fillStyle = "#c9ced3"; ctx.fillRect(X - 7, Y - 1, 14, 3); ctx.fillStyle = "#f2f5f7"; ctx.fillRect(X - 7, Y - 1, 14, 0.5);
    ctx.fillStyle = "#7d848a"; ctx.fillRect(X - 7, Y + 1.5, 14, 0.5); ctx.fillRect(X + 6, Y - 1, 1, 3);
    ctx.fillStyle = "#2a1a12"; for (let k = 0; k < 9; k++) ctx.fillRect(X + 7 + k, Y + 1 + k * 0.9, 2, 2);
    ctx.fillStyle = "#4a3022"; ctx.fillRect(X + 7, Y + 1, 1, 1);
    if (g.speed > SHAVE.fast * 0.8 && g.cut) { ctx.fillStyle = "#c22"; ctx.fillRect(X - 8, Y - 4, 1, 1); }
  }
  for (let k = 0; k < 40; k++) { const rx = (hash(k, 3) * 96 + t * 6) % 96, ry = (hash(k, 4) * 96 + t * (90 + hash(k, 5) * 40)) % 96; ctx.fillStyle = "rgba(170,180,200,0.35)"; ctx.fillRect(rx, ry, 1 / 3, 3); }
  ctx.drawImage(M.vig, 0, 0);
  if (hash(Math.floor(t * 9), 13) < 0.07) { ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(0, 0, 96, 96); }
  ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.fillRect(0, (t * 20) % 96, 96, 3);
  for (let k = 0; k < 90; k++) { ctx.fillStyle = k % 2 ? "#ffffff14" : "#0000001c"; ctx.fillRect(Math.floor(hash(k, Math.floor(t * 12)) * 288) / 3, Math.floor(hash(k + 7, Math.floor(t * 12)) * 288) / 3, 1 / 3, 1 / 3); }
  const pct = Math.round((1 - g.left / M.total) * 100);
  ctx.fillStyle = "#000a"; ctx.fillRect(46, 2, 48, 8);
  text(ctx, "SHAVED " + Math.min(100, pct) + "%", 48, 4, "#bbb", 1, "l", C.k);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.time)) + "S", 72, 12, g.time < 5 ? C.r : "#bbb", 1, "c", C.k);
  if (!g.started && Math.floor(t * 2) % 2) text(ctx, "SLOWLY.", 48, 76, "#c33", 1, "c", C.k);
  if (now - g.nickAt < 700 && !g.result) text(ctx, "TOO FAST!", 48, 76, C.r, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000d"; ctx.fillRect(0, 70, 96, 11); text(ctx, g.result === "ok" ? "HE SMILES." : "HE'S WATCHING.", 48, 72, g.result === "ok" ? "#ddd" : C.r, 1, "c", C.k); }
}
GAME.shave = {
  hires: 3,
  make: newShave,
  txt: { go: "SHAVE THE PRISONER FOR THE RULE ▶", title: "HE HAS DONE TERRIBLE THINGS. SHAVE HIS HEAD.", ok: "DONE.", again: "SHAVE AGAIN", label: "A grim man under a streetlight in a dark alley, his eyes following the razor",
    help: (g) => "Drag the razor slowly over every hair. Too fast and he bleeds, and you lose a second. You have " + g.time + " seconds.",
    fail: { time: ["TIME'S UP.", "He's still watching you."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    ac(); g.started = true; g.cut = g.tool = shaveAt(e); stage.setPointerCapture(e.pointerId);
    g.last = performance.now(); g.speed = 0;
    sfx.pourOff(); pourSrc = noise(0, 0.02, 4000, "highpass", true);
    shaveCut(g, g.cut[0], g.cut[1], g.cut[0], g.cut[1]);
  },
  move(e) {
    const g = S.g, prev = g.tool; g.tool = shaveAt(e);
    if (!g.cut || g.result) return;
    const now = performance.now(), dt = Math.max(8, now - g.last) / 1000; g.last = now;
    g.speed = g.speed * 0.6 + (Math.hypot(g.tool[0] - prev[0], g.tool[1] - prev[1]) / dt) * 0.4;
    const before = g.left;
    shaveCut(g, g.cut[0], g.cut[1], g.tool[0], g.tool[1]); g.cut = g.tool;
    if (g.speed > SHAVE.fast && g.left < before) nick(g, g.tool[0], g.tool[1]);
  },
  up() { const g = S.g; if (g.cut) { g.cut = null; sfx.pourOff(); } },
  update: (g, dt) => updateShave(g, dt),
  draw: drawShaveGame,
};
