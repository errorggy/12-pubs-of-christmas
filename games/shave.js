// shave: registered as GAME.shave; play order is GAMES in index.html. Drawn at 3x stage resolution.
const SHAVE = { time: 25, timeStep: 5, timeMax: 45, brush: 11, brushStep: 2, done: 0.04, fast: 650, nick: 1 };
// Grim alley portrait at 288x288 in the style of late-90s low-poly games: an angular head outline,
// hair as a few large flat facets, facet-plus-smooth shading and a painted face. Shapes use a 192 grid (f = 1.5).
const MUGSHOT = (() => {
  let cache = null;
  const W = 288, f = W / 192, cx = 96, cy = 94;
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const EYES = [80, 112], EY = cy - 6;
  const mouthY = (x) => cy + 27 - (x > cx ? Math.pow((x - cx) / 14, 2) * 1.6 : 0);
  const gs = (x, y, mx, my, sx, sy, a) => a * Math.exp(-(((x - mx) / sx) ** 2 + ((y - my) / sy) ** 2));
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const HEAD = [[60, 64], [56, 96], [60, 114], [70, 130], [84, 140], [96, 142], [108, 140], [122, 130], [132, 114], [136, 96], [132, 64], [112, 44], [80, 44]];
  // Hair: [x, y, z] vertices and the triangles between them.
  const HV = { a: [55, 94, 4], b: [58, 60, 18], c: [72, 40, 24], d: [96, 33, 28], e: [123, 40, 24], g: [136, 58, 18], h: [139, 92, 4], i: [66, 72, 30], j: [80, 50, 36], k: [101, 45, 38], l: [113, 54, 36], m: [127, 76, 28], n: [95, 64, 42], o: [123, 75, 33], p: [131, 88, 18], q: [61, 100, 6] };
  const HT = ["abi", "bji", "bcj", "cdj", "dkj", "dek", "egl", "elk", "ghm", "gml", "ijn", "jkn", "kln", "nlo", "lmo", "omp", "aiq"].map((t) => t.split("").map((k) => HV[k]));
  const inTri = (x, y, [a, b, c]) => { const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); const l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d; return l1 >= 0 && l2 >= 0 && 1 - l1 - l2 >= 0; };
  const norm = (v) => { const m = Math.hypot(...v) || 1; return v.map((a) => a / m); };
  const L = norm([0.45, -0.5, 0.74]), RIM = norm([-0.9, -0.2, 0.3]);
  const triN = ([a, b, c]) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); return n[2] < 0 ? n.map((x) => -x) : n; };
  const lit = (n) => Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
  const rimOf = (n) => Math.max(0, n[0] * RIM[0] + n[1] * RIM[1] + n[2] * RIM[2]) ** 3;
  const mix = (a, b, k) => a.map((v, n) => Math.round(v + (b[n] - v) * Math.max(0, Math.min(1, k))));
  const tone3 = (pal, k) => (k < 0.5 ? mix(pal[0], pal[1], k * 2) : mix(pal[1], pal[2], (k - 0.5) * 2));
  const addRim = (c, r, s = 1) => c.map((v, i) => Math.min(255, Math.round(v + [30, 50, 80][i] * r * s)));
  const SKIN = [[52, 38, 40], [168, 116, 92], [240, 192, 150]], HAIR = [[26, 18, 14], [74, 50, 32], [140, 100, 64]], COAT = [[12, 12, 16], [36, 36, 42], [82, 76, 70]];
  const zHead = (x, y) => {
    const nx = Math.min(1, Math.abs(x - cx) / 40), ny = (y - cy) / 50;
    let z = Math.sqrt(Math.max(0, 1 - nx * nx)) * Math.sqrt(Math.max(0, 1 - ny * ny * 0.45)) * 38;
    z += gs(x, y, cx, cy + 4, 3.5, 10, 10) + gs(x, y, cx, cy + 12, 4, 3, 4) + gs(x, y, cx, cy + 28, 12, 3, 2) + gs(x, y, cx, cy + 40, 10, 6, 4);
    for (const ex of EYES) z += gs(x, y, ex, EY, 7, 5, -6) + gs(x, y, ex, EY - 9, 9, 3, 4);
    for (const s of [-1, 1]) z += gs(x, y, cx + s * 23, cy + 4, 7, 5, 4) + gs(x, y, cx + s * 22, cy + 20, 7, 8, -3);
    return z;
  };
  const G = 15;
  const facetN = (x, y) => {
    const i = Math.floor(x / G), j = Math.floor(y / G), u = x / G - i, v = y / G - j, up = (i + j) & 1 ? u + v < 1 : u > v;
    const A = [i, j], B = [i + 1, j], Cc = [i + 1, j + 1], D = [i, j + 1];
    const t = (i + j) & 1 ? (up ? [A, B, D] : [B, Cc, D]) : (up ? [A, B, Cc] : [A, Cc, D]);
    return triN(t.map(([a, b]) => [a * G, b * G, zHead(a * G, b * G)]));
  };
  const smoothN = (x, y) => norm([zHead(x - 1, y) - zHead(x + 1, y), zHead(x, y - 1) - zHead(x, y + 1), 2]);
  function build() {
    const base = new ImageData(W, W), hair = new ImageData(W, W), mask = new Uint8Array(W * W);
    const set = (img, X, Y, c) => { const i = (Y * W + X) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    const hairN = HT.map(triN), coatG = 24;
    for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) {
      const x = X / f, y = Y / f, dx = x - cx;
      let c = null;
      if (y >= 138 && Math.abs(dx) <= Math.min(110, 40 + (y - 138) * 1.9)) {
        // hoodie: big flat panels, hood folds round the neck
        const i = Math.floor(x / coatG), j = Math.floor((y - 138) / coatG), zc = (a, b) => Math.sqrt(Math.max(0, 1 - ((a - cx) / 112) ** 2)) * 40 - Math.abs(a - cx) * 0.1 + 1.5 * Math.sin(a * 0.15 + b * 0.09);
        const u = x / coatG - i, v = (y - 138) / coatG - j, P = (a, b) => [a * coatG, 138 + b * coatG, zc(a * coatG, 138 + b * coatG)];
        const t = u > v ? [P(i, j), P(i + 1, j), P(i + 1, j + 1)] : [P(i, j), P(i + 1, j + 1), P(i, j + 1)];
        const n = triN(t); c = addRim(tone3(COAT, 0.25 + lit(n) * 0.5 - (y - 138) / 300), rimOf(n), 0.4);
        if (Math.abs(dx) < 26 && y < 150) c = tone3(COAT, Math.abs(dx) < 15 ? 0.15 : 0.55 - (dx < 0 ? 0.25 : 0));
      } else if (y >= 124 && y < 142 && Math.abs(dx) <= 17) c = tone3(SKIN, dx < -4 ? 0.12 : 0.22);
      else if (inPoly(x, y, HEAD)) {
        const nf = facetN(x, y), ns = smoothN(x, y), n = norm(nf.map((v, i) => v * 0.6 + ns[i] * 0.4));
        let k = 0.08 + lit(n) * 0.92;
        if (y > cy + 12 && y < cy + 18) { const q = (Math.abs(dx) / 9) ** 2 + ((y - cy - 14) / 4) ** 2; if (q < 1) k *= 0.6 + 0.4 * q; }
        c = addRim(tone3(SKIN, k), rimOf(n), 0.8);
        // painted texture
        const my = mouthY(x);
        if (Math.abs(dx) < 14 && y > my - 2.5 && y < my) c = mix(c, [120, 60, 60], 0.45);
        if (Math.abs(dx) < 12 && y > my && y < my + 2.5) c = mix(c, [190, 120, 105], 0.35);
        if (Math.abs(dx) < 14.5 && Math.abs(y - my) < 0.8) c = [44, 24, 24];
        for (const ex of EYES) {
          const s = ex < cx ? 1 : -1, bdx = x - ex, by = EY - 10 + bdx * s * 0.22;
          if (Math.abs(bdx) < 9 && y > by - 1.4 && y < by + 1.4) c = mix(c, [44, 30, 22], 0.85);
          const kk = 1 - (bdx / 7.5) ** 2;
          if (kk > 0 && y > EY - 2.3 * kk && y < EY + 1.5 * kk) c = [196, 188, 176];
          if (kk > 0 && Math.abs(y - (EY - 2.3 * kk)) < 0.8) c = [40, 26, 22];
          if (kk > -0.3 && y > EY + 1.5 && y < EY + 5.5 && Math.abs(bdx) < 8.5) c = mix(c, [70, 44, 48], 0.35);
        }
        if (dx > 2 && dx < 6 && y > cy && y < cy + 12) c = mix(c, [60, 40, 40], 0.25);
        for (const nx of [-4, 3]) if (Math.abs(dx - nx) < 1.6 && Math.abs(y - (cy + 13)) < 0.9) c = [60, 34, 32];
        if (y > cy + 16 && y < cy + 46 && h2(X >> 1, Y >> 1) < 0.22) c = mix(c, [60, 50, 50], 0.3);
        const sd = Math.abs((x - 66) * 28 - (y - (cy - 22)) * 12) / Math.hypot(28, 12);
        if (sd < 0.9 && y > cy - 22 && y < cy + 6) c = [176, 116, 104];
        if (y < 70 && Math.abs(y - (cy - 44 + dx * 0.25)) < 0.9 && Math.abs(dx) < 22) c = [150, 84, 80];
        if (y < 70 && Math.abs(dx) < 22 && Math.abs(y - (cy - 44 + dx * 0.25)) < 3 && Math.round(dx) % 4 === 0) c = [76, 44, 44];
      } else for (const s of [-1, 1]) { const ex = (x - (cx + s * 40)) / 5, ey = (y - 98) / 10; if (Math.abs(ex) + Math.abs(ey) <= 1.1) c = tone3(SKIN, s < 0 ? 0.25 : 0.55); }
      if (!c) {
        const lx = 168, ly = 16, dl = Math.hypot(x - lx, y - ly), glow = Math.max(0, 1 - dl / 150);
        const bx = Math.floor(x / 4) * 4, by = Math.floor(y / 4) * 4, row = Math.floor(by / 8), off = row % 2 ? 8 : 0;
        let k = 0.12 + glow * 0.6 + (h2(Math.floor((bx + off) / 16), row) - 0.5) * 0.08;
        if (by % 8 === 0 || (bx + off) % 16 === 0) k *= 0.55;
        if (x < 26) k *= 0.45 + (x / 26) * 0.4;
        c = mix([10, 12, 18], [150, 96, 58], k);
        if (Math.abs(x - 18) < 2.5) c = mix([12, 16, 18], [80, 70, 60], glow);
        if (y > 178) { c = mix([8, 9, 12], [60, 52, 48], glow * 0.6); if (Math.abs(x - lx) < 10 && Math.floor(y) % 3) c = [200, 130, 60]; }
        if (dl < 5) c = [255, 214, 140]; else if (dl < 9) c = mix(c, [255, 170, 80], 0.6);
      }
      set(base, X, Y, c);
      for (let t = 0; t < HT.length; t++) if (inTri(x, y, HT[t])) {
        const n = hairN[t], strand = h2(Math.round(x * 0.8 - y * 0.3), 7) < 0.18 ? 0.9 : 1;
        set(hair, X, Y, addRim(tone3(HAIR, (0.1 + lit(n) * 0.9) * strand), rimOf(n), 0.7)); mask[Y * W + X] = 1; break;
      }
    }
    const mk = (img) => { const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").putImageData(img, 0, 0); return c; };
    const vig = document.createElement("canvas"); vig.width = vig.height = 96;
    const v = vig.getContext("2d"), gr = v.createRadialGradient(56, 30, 20, 48, 48, 72);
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
