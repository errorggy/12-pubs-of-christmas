// shave: registered as GAME.shave; play order is GAMES in index.html. Drawn at 3x stage resolution.
const SHAVE = { time: 25, timeStep: 5, timeMax: 45, brush: 11, brushStep: 2, done: 0.04, fast: 650, nick: 1 };
// Mugshot portrait at 288x288. Shapes are defined in a 192 grid (f = 1.5), lit by one harsh overhead light,
// and flat-shaded per triangle of a 7px grid so the face reads as a low-poly mesh.
const MUGSHOT = (() => {
  let cache = null;
  const W = 288, f = W / 192, cx = 96, cy = 94;
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const SKIN = ["#141316", "#2a2629", "#433a3a", "#61534f", "#816e65", "#9f897c", "#b9a393", "#d2bfae"].map(hex);
  const SUIT = ["#1c0e07", "#3a1c0c", "#5c2c12", "#7e3d18", "#a0501f", "#bd6528"].map(hex);
  const WALL = ["#0b0d0c", "#131615", "#1b1f1d", "#252a27", "#303632"].map(hex);
  const HAIR = ["#0d0a08", "#1d1611", "#30241b", "#463527", "#5e4834"].map(hex);
  const ramp = (pal, l, X, Y) => { const v = Math.max(0, Math.min(0.999, l)) * (pal.length - 1) + BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.5; return pal[Math.max(0, Math.min(pal.length - 1, Math.round(v)))]; };
  const halfW = (y) => { const dy = (y - cy) / 52; if (Math.abs(dy) > 1) return -1; let w = 40 * Math.sqrt(1 - dy * dy); if (y > cy + 8) w *= 1 - 0.3 * Math.pow((y - cy - 8) / 44, 1.5); return w; };
  const hairline = (x) => cy - 27 + Math.pow((x - cx) / 38, 2) * 20;
  const EYES = [80, 112], EY = cy - 6;
  const SPIKES = Array.from({ length: 21 }, (_, k) => {
    const a = Math.PI * (1.06 + (k / 20) * 0.88) + (h2(k, 3) - 0.5) * 0.2;
    const bx = cx + Math.cos(a) * 42, by = cy - 8 + Math.sin(a) * 52, lean = (h2(k, 5) - 0.5) * 1.1, len = 10 + h2(k, 9) * 16;
    let ux = Math.cos(a + lean), uy = Math.sin(a + lean) - 0.1; const n = Math.hypot(ux, uy); ux /= n; uy /= n;
    return { bx, by, ux, uy, len };
  });
  const mouthY = (x) => cy + 26 - (x > cx ? Math.pow((x - cx) / 15, 2) * 2.2 : 0);
  const TRI = 7;
  const lerpPal = (pal, l) => { const v = Math.max(0, Math.min(0.999, l)) * (pal.length - 1), a = Math.floor(v), k = v - a, A = pal[a], B = pal[Math.min(pal.length - 1, a + 1)]; return [0, 1, 2].map((n) => Math.round(A[n] + (B[n] - A[n]) * k)); };
  // Which surface a point is on, and its light level, without fine texture.
  function surf(x, y) {
    const dx = x - cx, w = halfW(y);
    if (y >= 146 && Math.abs(dx) <= Math.min(96, 46 + (y - 146) * 1.7)) {
      const ow = Math.max(0, 13 - (y - 146) * 0.6);
      if (Math.abs(dx) < ow) return { pal: SKIN, l: 0.12 };
      return { pal: SUIT, l: 0.62 - (y - 146) / 110 - Math.abs(dx) / 260 + Math.sin(x * 0.35 + y * 0.05) * 0.08 };
    }
    if (y >= 124 && y < 150 && Math.abs(dx) <= 17) return { pal: SKIN, l: 0.08 + (y - 124) / 140 };
    if (w >= 0 && Math.abs(dx) <= w) {
      const nx = dx / Math.max(1, w), ny = (y - cy) / 52, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny * 0.6));
      let l = 0.1 + 0.95 * Math.max(0, nx * 0.12 - ny * 0.72 + nz * 0.62);
      for (const ex of EYES) { const d = ((x - ex) / 11) ** 2 + ((y - EY + 1) / 7) ** 2; if (d < 1) l *= 0.3 + 0.7 * d; }
      if (y > cy - 17 && y < cy - 12 && Math.abs(Math.abs(dx) - 16) < 11) l *= 1.18;
      if (Math.abs(dx - 1) < 2.5 && y > cy - 6 && y < cy + 10) l *= 1.25;
      if (dx > 3 && dx < 9 && y > cy && y < cy + 12) l *= 0.62;
      if (y > cy + 12 && y < cy + 18) { const k = (Math.abs(dx) / 9) ** 2 + ((y - cy - 14) / 4) ** 2; if (k < 1) l *= 0.55 + 0.45 * k; }
      for (const s of [-1, 1]) { const d = ((x - cx - s * 24) / 8) ** 2 + ((y - cy - 16) / 10) ** 2; if (d < 1) l *= 0.6 + 0.4 * d; }
      const my = mouthY(x);
      if (Math.abs(dx) < 16 && y > my + 3 && y < my + 7) l *= 0.55;
      if (y < hairline(x) + 2) l *= 1.08;
      return { pal: SKIN, l };
    }
    for (const s of [-1, 1]) { const ex = (x - (cx + s * 41)) / 5, ey = (y - 96) / 10; if (ex * ex + ey * ey <= 1) return { pal: SKIN, l: s < 0 ? 0.35 : 0.2 }; }
    return null;
  }
  // Triangle of the grid that holds (x, y), as its centroid. Cells alternate their diagonal.
  function centroid(x, y) {
    const i = Math.floor(x / TRI), j = Math.floor(y / TRI), u = x / TRI - i, v = y / TRI - j, alt = (i + j) & 1;
    const up = alt ? u + v < 1 : u > v;
    const c = alt ? (up ? [1 / 3, 1 / 3] : [2 / 3, 2 / 3]) : (up ? [2 / 3, 1 / 3] : [1 / 3, 2 / 3]);
    return [(i + c[0]) * TRI, (j + c[1]) * TRI];
  }
  function build() {
    const base = new ImageData(W, W), hair = new ImageData(W, W), mask = new Uint8Array(W * W);
    const set = (img, X, Y, c) => { const i = (Y * W + X) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) {
      const x = X / f, y = Y / f, dx = x - cx;
      let c;
      const sf = surf(x, y);
      if (sf) {
        const [tx, ty] = centroid(x, y), st = surf(tx, ty);
        const l = st && st.pal === sf.pal ? st.l : sf.l;
        c = lerpPal(sf.pal, l);
        const edge = (x / TRI) % 1 < 0.08 || (y / TRI) % 1 < 0.08;
        if (sf.pal === SKIN && edge) c = c.map((v) => v * 0.94);
        if (sf.pal === SKIN && halfW(y) >= 0 && Math.abs(dx) <= halfW(y)) {
          const my = mouthY(x);
          if (Math.abs(dx) < 15.5 && Math.abs(y - my) < 0.8) c = [34, 22, 24];
          const sd = Math.abs((x - 66) * 28 - (y - (cy - 22)) * 12) / Math.hypot(28, 12);
          if (sd < 0.9 && y > cy - 22 && y < cy + 6) c = [150, 118, 116];
          for (const ex of EYES) {
            const ddx = x - ex, k = 1 - (ddx / 7) ** 2;
            if (k > 0 && y > EY - 2.2 * k && y < EY + 1.4 * k) c = [92, 90, 84];
          }
          if (y > cy - 46 && y < cy - 37 && Math.abs(dx) < 16 && y < hairline(x) && h2(Math.floor((dx + 16) * 1.6), 11) < 0.55) c = [38, 44, 56];
        }
      } else {
        let l = 0.75 - Math.hypot(dx, y - 10) / 170;
        if (Math.abs(((y - 8) % 16)) < 0.8) l += 0.18;
        c = ramp(WALL, l, X, Y);
      }
      set(base, X, Y, c);
      // hair: each spike is one flat polygon; the cap is faceted by the grid
      const ex = dx / 45, ey = (y - (cy - 8)) / 57;
      let hc = null;
      if (ex * ex + ey * ey <= 1 && y < hairline(x) && y < cy + 2) { const [tx, ty] = centroid(x, y); hc = lerpPal(HAIR, 0.25 + ((cy - ty) / 90) * 0.5 + (h2(Math.floor(tx * 7), Math.floor(ty * 7)) - 0.5) * 0.35); }
      SPIKES.forEach((sp, k) => {
        const px = x - sp.bx, py = y - sp.by, t = (px * sp.ux + py * sp.uy) / sp.len;
        if (t < 0 || t > 1) return;
        const side = px * sp.uy - py * sp.ux;
        if (Math.abs(side) <= (1 - t) * 5) hc = lerpPal(HAIR, 0.35 + h2(k, 21) * 0.4 + (side > 0 ? -0.12 : 0.08));
      });
      if (hc) { set(hair, X, Y, hc); mask[Y * W + X] = 1; }
    }
    const mk = (img) => { const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").putImageData(img, 0, 0); return c; };
    const vig = document.createElement("canvas"); vig.width = vig.height = 96;
    const v = vig.getContext("2d"), gr = v.createRadialGradient(48, 40, 18, 48, 48, 70);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.85)"); v.fillStyle = gr; v.fillRect(0, 0, 96, 96);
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
  text(ctx, "6'", 3, 6, "#4a524c", 1, "l"); text(ctx, "5'6", 3, 22, "#4a524c", 1, "l"); text(ctx, "5'", 3, 38, "#4a524c", 1, "l");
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
  ctx.fillStyle = "#050505"; ctx.fillRect(30, 84, 36, 11); ctx.fillStyle = "#666"; ctx.fillRect(30, 84, 36, 1);
  text(ctx, "DUB-" + String(1225 + S.i * 37).padStart(4, "0"), 48, 87, "#ccc", 1, "c");
  if (g.tool && !g.result) {
    // cut-throat razor: blade edge at the cut point, handle down and right
    const X = g.tool[0] / 3, Y = g.tool[1] / 3;
    ctx.fillStyle = "#c9ced3"; ctx.fillRect(X - 7, Y - 1, 14, 3); ctx.fillStyle = "#f2f5f7"; ctx.fillRect(X - 7, Y - 1, 14, 0.5);
    ctx.fillStyle = "#7d848a"; ctx.fillRect(X - 7, Y + 1.5, 14, 0.5); ctx.fillRect(X + 6, Y - 1, 1, 3);
    ctx.fillStyle = "#2a1a12"; for (let k = 0; k < 9; k++) ctx.fillRect(X + 7 + k, Y + 1 + k * 0.9, 2, 2);
    ctx.fillStyle = "#4a3022"; ctx.fillRect(X + 7, Y + 1, 1, 1);
    if (g.speed > SHAVE.fast * 0.8 && g.cut) { ctx.fillStyle = "#c22"; ctx.fillRect(X - 8, Y - 4, 1, 1); }
  }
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
  txt: { go: "SHAVE THE PRISONER FOR THE RULE ▶", title: "HE HAS DONE TERRIBLE THINGS. SHAVE HIS HEAD.", ok: "DONE.", again: "SHAVE AGAIN", label: "A prisoner's mugshot under a harsh light, his eyes following the clippers",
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
