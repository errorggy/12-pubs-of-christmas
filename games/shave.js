// shave: registered as GAME.shave; play order is GAMES in index.html.
const SHAVE = { time: 20, timeStep: 5, timeMax: 40, brush: 9, brushStep: 2, done: 0.04 };
function newShave() {
  const P = PORTRAIT();
  const img = new ImageData(new Uint8ClampedArray(P.hairImg.data), P.W, P.W);
  const cv = document.createElement("canvas"); cv.width = cv.height = P.W; cv.getContext("2d").putImageData(img, 0, 0);
  return { type: "shave", mask: new Uint8Array(P.mask), left: P.total, img, cv, dirty: false, bits: [], cut: null, tool: null,
    time: easy(SHAVE.time, SHAVE.timeStep, SHAVE.timeMax), r: easy(SHAVE.brush, SHAVE.brushStep, 16), started: false, result: null };
}
// Clipper head sits above the finger so the finger does not hide the hair.
const shaveAt = (e) => { const [x, y] = stagePt(e); return [x * 2, y * 2 - 18]; };
function shaveCut(g, x0, y0, x1, y1) {
  const W = PORTRAIT().W, r = g.r, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
  for (let s = 0; s <= n; s++) {
    const cx = Math.round(x0 + ((x1 - x0) * s) / n), cy = Math.round(y0 + ((y1 - y0) * s) / n);
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= W || y >= W) continue;
      const i = y * W + x; if (!g.mask[i]) continue;
      g.mask[i] = 0; g.left--; g.dirty = true;
      const d = g.img.data;
      if (Math.random() < 0.06) g.bits.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 30, c: `rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})` });
      d[i * 4 + 3] = 0;
    }
  }
}
function updateShave(g, dt) {
  for (const b of g.bits) { b.vy += 320 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
  g.bits = g.bits.filter((b) => b.y < 200);
  if (g.dirty) { g.cv.getContext("2d").putImageData(g.img, 0, 0); g.dirty = false; }
  if (g.result || !g.started) return;
  g.time -= dt;
  if (g.left / PORTRAIT().total <= SHAVE.done) { g.cut = null; sfx.pourOff(); endGame("ok"); }
  else if (g.time <= 0) { g.cut = null; sfx.pourOff(); endGame("time"); }
}
function drawShaveGame(ctx, g, now) {
  const t = now / 1000;
  ctx.fillStyle = "#16313a"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#1c3b46"; for (let y = 0; y < 96; y += 8) ctx.fillRect(0, y, 96, 1);
  for (let y = 10; y < 82; y++) { ctx.fillStyle = ((y + Math.floor(t * 12)) >> 2) % 3 === 0 ? C.r : ((y + Math.floor(t * 12)) >> 2) % 3 === 1 ? C.w : C.b; ctx.fillRect(4, y, 5, 1); }
  ctx.fillStyle = C.grey; ctx.fillRect(3, 8, 7, 2); ctx.fillRect(3, 82, 7, 2);
  drawPortrait(ctx, 0, 0, g.cv);
  for (const b of g.bits) { ctx.fillStyle = b.c; ctx.fillRect(b.x / 2, b.y / 2, 1, 0.5); }
  if (g.tool && !g.result) {
    const [x, y] = g.tool, j = g.cut ? (Math.floor(t * 40) % 2) * 0.5 : 0;
    const X = x / 2 + j, Y = y / 2;
    ctx.fillStyle = "#ccd"; ctx.fillRect(X - 5, Y - 1, 10, 2);
    ctx.fillStyle = "#333"; ctx.fillRect(X - 4, Y + 1, 8, 12); ctx.fillStyle = "#555"; ctx.fillRect(X - 4, Y + 1, 2, 12);
    ctx.fillStyle = C.r; ctx.fillRect(X - 1, Y + 5, 2, 2);
  }
  const pct = Math.round((1 - g.left / PORTRAIT().total) * 100);
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 2, 40, 8);
  text(ctx, "SHAVED " + Math.min(100, pct) + "%", 4, 4, C.w, 1, "l", C.k);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.time)) + "S", 84, 4, g.time < 5 ? C.r : C.w, 2, "c", C.k);
  if (!g.started && Math.floor(t * 3) % 2) text(ctx, "DRAG OVER HIS HAIR!", 48, 88, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 14, 96, 13); text(ctx, g.result === "ok" ? "SMOOTH!" : "HALF DONE!", 48, 16, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
GAME.shave = {
  hires: true,
  make: newShave,
  txt: { go: "SHAVE HIS HEAD FOR THE RULE ▶", title: "SHAVE HIS HEAD BEFORE THE TIME RUNS OUT", ok: "SMOOTH!", again: "SHAVE AGAIN", label: "A man with messy hair at the barber's",
    help: (g) => "Drag the clippers over all his hair. You have " + g.time + " seconds.",
    fail: { time: ["HALF DONE!", "He's going out like that."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    ac(); g.started = true; g.cut = g.tool = shaveAt(e); stage.setPointerCapture(e.pointerId);
    sfx.pourOff(); pourSrc = noise(0, 0.05, 170, "bandpass", true);
    shaveCut(g, g.cut[0], g.cut[1], g.cut[0], g.cut[1]);
  },
  move(e) {
    const g = S.g; g.tool = shaveAt(e);
    if (!g.cut || g.result) return;
    shaveCut(g, g.cut[0], g.cut[1], g.tool[0], g.tool[1]); g.cut = g.tool;
  },
  up() { const g = S.g; if (g.cut) { g.cut = null; sfx.pourOff(); } },
  update: (g, dt) => updateShave(g, dt),
  draw: drawShaveGame,
};
