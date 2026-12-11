// angel: registered as GAME.angel; play order is GAMES in index.html.
const ANGEL = { radius: 4, step: 2, max: 10 };
const A_START = [14, 70];
function drawAngel(ctx, x, y, t, flip) {
  const P = pen(ctx, Math.round(x), Math.round(y), 1, false, !!flip);
  const f = Math.floor(t * 10) % 2;
  P.r(-4, -6 - f, 2, 3, "#9df"); P.r(3, -6 - f, 2, 3, "#9df");
  P.r(-2, -4, 5, 4, C.w); P.r(-3, -1, 7, 1, C.w); P.d(1, -4, 2, 4, "#ccd");
  P.r(-1, -7, 3, 3, C.skin); P.r(-1, -8, 3, 1, C.gold);
  P.r(-2, -10, 5, 1, C.y);
}
function drawBigTree(ctx, tx, t) {
  const P = pen(ctx, tx, 86), tick = Math.floor(t * 4);
  P.r(-2, -5, 5, 5, C.dbrown);
  for (let i = 0; i < 44; i++) { const w = 3 + Math.floor((i % 14) * 1.3) + Math.floor(i / 14) * 5; P.r(-Math.floor(w / 2), -5 - (43 - i), w, 1, i % 2 ? C.dg : C.g); }
  [[-4, -14], [5, -18], [-7, -24], [2, -28], [-3, -36], [6, -9], [-10, -8], [0, -20]].forEach(([x, y], i) => P.r(x, y, 2, 2, [C.r, C.y, C.c, C.m][(i + tick) % 4]));
}
const treeTip = (g) => [g.tx, 86 - 49];
function inTree(g, x, y) { const top = 86 - 48; if (y < top || y > 86) return false; const half = 2 + (y - top) * 0.33; return Math.abs(x - g.tx) < half; }
function drawAngelGame(ctx, g, now) {
  const t = now / 1000;
  backdrop(ctx, t);
  drawBigTree(ctx, g.tx, t);
  const [ex, ey] = treeTip(g);
  if (g.result !== "ok") for (let a = 0; a < 16; a++) if ((a + Math.floor(t * 8)) % 2) { ctx.fillStyle = C.gold; ctx.fillRect(Math.round(ex + Math.cos(a / 16 * 6.283) * g.r), Math.round(ey + Math.sin(a / 16 * 6.283) * g.r), 1, 1); }
  ctx.fillStyle = "#5a3416"; ctx.fillRect(6, 72, 16, 3); ctx.fillRect(12, 75, 3, 11);
  if (g.aim && !g.fly) {
    let x = A_START[0], y = A_START[1], vx = g.aim[0], vy = g.aim[1];
    for (let i = 0; i < g.dots * 3; i++) { x += vx * 0.03; y += vy * 0.03; vy += g.grav * 0.03; if (i % 3 === 2) { ctx.fillStyle = C.y; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
    pen(ctx, 0, 0).ln(A_START[0], A_START[1] - 4, A_START[0] - g.aim[0] / 6, A_START[1] - 4 - g.aim[1] / 6, C.dgrey);
  }
  const [x, y] = g.fly ? g.p : g.result === "ok" ? [ex, ey + 6] : A_START;
  drawAngel(ctx, x, y + (g.fly || g.result ? 0 : 0), t, g.fly && g.spin && Math.floor(t * 12) % 2);
  if (g.result === "ok") for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + t * 2; ctx.fillStyle = [C.y, C.w][i % 2]; ctx.fillRect(Math.round(ex + Math.cos(a) * 9), Math.round(ey + Math.sin(a) * 9), 1, 1); }
  if (!g.aim && !g.fly && !g.result && Math.floor(t * 2) % 2) text(ctx, "DRAG BACK", 30, 20, C.y, 1, "c", C.k);
  if (g.result === "ok") text(ctx, "PERFECT!", 48, 14, C.g, 2, "c", C.k);
  else if (g.result) text(ctx, { branch: "STUCK!", over: "TOO FAR!", short: "SHORT!" }[g.result], 48, 14, C.r, 2, "c", C.k);
}
function updateAngel(g, dt) {
  if (!g.fly || g.result) return;
  g.v[1] += g.grav * dt; g.p[0] += g.v[0] * dt; g.p[1] += g.v[1] * dt;
  const [ex, ey] = treeTip(g);
  if (Math.hypot(g.p[0] - ex, g.p[1] - ey) <= g.r) return endGame("ok");
  if (inTree(g, g.p[0], g.p[1])) return endGame("branch");
  if (g.p[1] > 86) return endGame(g.p[0] < g.tx ? "short" : "over");
  if (g.p[0] > 104 || g.p[0] < -10) return endGame(g.p[0] > 104 ? "over" : "short");
}
GAME.angel = {
  make: () => ({ type: "angel", tx: Math.round(lerp(62, 80, Math.random())), r: easy(ANGEL.radius, ANGEL.step, ANGEL.max), dots: 2 + S.fails * 2, grav: 90, aim: null, fly: false, p: null, v: null, result: null }),
  txt: { go: "PUT THE ANGEL ON THE TREE ▶", title: "LAND THE ANGEL ON TOP OF THE TREE", ok: "ANGEL ON TOP!", again: "THROW AGAIN", label: "Angel and Christmas tree",
    help: () => "Drag back on the picture to aim, then let go. The gold ring is the target.",
    fail: { short: ["TOO SHORT!", "She landed on the carpet."], over: ["TOO FAR!", "Over the tree and out the door."], branch: ["STUCK!", "Tangled in the branches."] } },
  down(e) { const g = S.g; if (g.fly || g.result) return; ac(); g.drag = stagePt(e); g.aim = [0, 0]; stage.setPointerCapture(e.pointerId); },
  move(e) {
    const g = S.g; if (!g.drag || g.fly) return;
    const [x, y] = stagePt(e); let vx = (g.drag[0] - x) * 5, vy = (g.drag[1] - y) * 5;
    const m = Math.hypot(vx, vy); if (m > 160) { vx *= 160 / m; vy *= 160 / m; }
    g.aim = [vx, vy];
  },
  up() {
    const g = S.g; if (!g.drag || g.fly) return;
    g.drag = null;
    if (Math.hypot(g.aim[0], g.aim[1]) < 25) { g.aim = null; return; }
    g.fly = true; g.p = [A_START[0], A_START[1]]; g.v = [g.aim[0], g.aim[1]]; g.spin = true;
    tone(300, 0.3, "triangle", 0.05, 0, 900);
  },
  update: (g, dt) => updateAngel(g, dt),
  draw: drawAngelGame,
};
