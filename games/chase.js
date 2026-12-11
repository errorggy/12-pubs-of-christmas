// chase: registered as GAME.chase; play order is GAMES in index.html.
const CHASE = { time: 25, speed: 46, gap: 34, caught: 8, close: 0.5, clear: 3, hit: 12, hitEase: 2, every: 1.0, everyStep: 0.25 };
const RUN_X = 58, FLOOR = 86, FOG = "#7d7787";
function newChase() {
  return { type: "chase", t: 0, dist: 0, y: 0, vy: 0, gap: CHASE.gap, obs: [], next: 1.2, stumble: 0, say: 0,
    hit: Math.max(4, CHASE.hit - CHASE.hitEase * S.fails), every: CHASE.every + CHASE.everyStep * S.fails, result: null };
}
// Faces right. A planted foot slides back (left) through the cycle, so the figure runs forward.
function runner(ctx, x, y, t, o) {
  const P = pen(ctx, Math.round(x), Math.round(y), 1), f = Math.floor(t * (o.slow ? 6 : 12)) % 4;
  const A = [2, 0, -2, -1][f], B = [-2, -1, 2, 0][f], liftA = f === 3 ? 1 : 0, liftB = f === 1 ? 1 : 0;
  P.r(-1 + A, -5 - liftA, 2, 5 - liftA, o.legs); P.r(-1 + B, -5 - liftB, 2, 5 - liftB, o.legs);
  P.r(-1 + A, -1 - liftA, 3, 1, C.k); P.r(-1 + B, -1 - liftB, 3, 1, C.k);
  P.r(-2, -12, 5, 7, o.body); P.r(-1, -13, 5, 2, o.body); if (o.stripe) P.r(-2, -9, 5, 1, o.stripe);
  P.ln(1, -11, 1 + B * 1.5, -7, o.body); P.ln(1, -11, 1 + A * 1.5, -8, shade(o.body, 0.7));
  P.r(0, -17, 4, 4, C.skin); P.p(4, -15, C.skin); P.p(2, -16, C.k);
  if (o.cap) { P.r(-1, -18, 5, 2, o.cap); P.r(3, -17, 3, 1, C.k); P.p(1, -18, C.gold); }
  else { P.r(-1, -18, 4, 2, C.brown); P.r(-1, -16, 1, 2, C.brown); }
  if (!o.slow) { P.p(-5, -10, "#ffffff55"); P.p(-7, -8, "#ffffff55"); P.p(-5, -6, "#ffffff55"); }
}
function drawChaseGame(ctx, g, now) {
  const t = now / 1000, d = g.dist;
  ctx.fillStyle = FOG; ctx.fillRect(0, 0, 96, 96);
  for (let k = 0; k < 8; k++) {
    const x = Math.round(((k * 31 - d * 0.25) % 124 + 124) % 124) - 14, h = 30 + hash(k, 4) * 26;
    ctx.fillStyle = "#6f6979"; ctx.fillRect(x, FLOOR - 6 - h, 22, h + 6);
    ctx.fillStyle = "#8a8090"; for (let w = 0; w < 3; w++) ctx.fillRect(x + 3 + w * 6, FLOOR - h, 3, 4);
  }
  for (let k = 0; k < 4; k++) {
    const x = Math.round(((k * 40 - d * 0.6) % 160 + 160) % 160) - 20;
    ctx.fillStyle = "#4e4858"; ctx.fillRect(x, 40, 1, FLOOR - 40); ctx.fillRect(x - 3, 40, 4, 1);
    ctx.fillStyle = "rgba(255,230,160,0.25)"; ctx.fillRect(x - 8, 37, 12, 8); ctx.fillStyle = "#ffe9a8"; ctx.fillRect(x - 3, 41, 2, 1);
  }
  ctx.fillStyle = "#4b4752"; ctx.fillRect(0, FLOOR, 96, 96 - FLOOR);
  ctx.fillStyle = "#5a5562"; for (let x = -((d | 0) % 6); x < 96; x += 6) ctx.fillRect(x, FLOOR + 3 + ((x / 6) & 1) * 3, 4, 1);
  for (const o of g.obs) {
    const P = pen(ctx, Math.round(o.x), FLOOR - (o.hit ? 0 : 0), 1, false, false);
    if (o.kind === 0) { P.r(-3, -9, 7, 9, "#2d5a32"); P.r(-4, -10, 9, 2, "#244a29"); P.r(-3, -1, 2, 1, C.k); }
    if (o.kind === 1) { P.r(-1, -6, 2, 2, C.orange); P.r(-2, -4, 4, 2, C.w); P.r(-2, -2, 4, 1, C.orange); P.r(-3, -1, 6, 1, C.orange); }
    if (o.kind === 2) { P.r(-4, -7, 9, 1, "#aab"); P.r(-4, -7, 1, 5, "#aab"); P.r(4, -7, 1, 5, "#aab"); P.d(-3, -6, 7, 4, "#aab"); P.r(-4, -2, 9, 1, "#aab"); P.p(-3, -1, C.k); P.p(3, -1, C.k); P.ln(5, -7, 7, -9, "#aab"); }
  }
  const gx = RUN_X - g.gap;
  runner(ctx, gx, FLOOR, t, { body: "#e8e23a", stripe: "#ccd", legs: "#1a2440", cap: "#1a2440" });
  if (g.say > 0 && !g.result) bubble(ctx, gx + 4, FLOOR - 26, "STOP!");
  runner(ctx, RUN_X, FLOOR - g.y, t, { body: C.r, stripe: C.w, legs: "#36c", slow: g.stumble > 0 });
  // fog thickens ahead and behind, with PS1-style grain
  for (let x = 0; x < 96; x += 2) {
    const a = Math.min(0.85, Math.max(0, (x - 66) / 30) * 0.85 + Math.max(0, (14 - x) / 14) * 0.5);
    if (a > 0) { ctx.fillStyle = `rgba(125,119,135,${a.toFixed(2)})`; ctx.fillRect(x, 0, 2, 96); }
  }
  ctx.fillStyle = "rgba(125,119,135,0.25)"; ctx.fillRect(0, 0, 96, 96);
  for (let k = 0; k < 60; k++) { ctx.fillStyle = k % 2 ? "#ffffff22" : "#00000022"; ctx.fillRect(Math.floor(hash(k, Math.floor(t * 12)) * 96), Math.floor(hash(k + 99, Math.floor(t * 12)) * 96), 1, 1); }
  if (g.result === "ok") ctx.fillStyle = `rgba(125,119,135,${Math.min(1, g.t - g.endT).toFixed(2)})`, ctx.fillRect(RUN_X - 8, 0, 60, 96);
  ctx.fillStyle = "#0008"; ctx.fillRect(2, 2, 52, 8);
  text(ctx, "ESCAPE", 4, 4, C.w, 1, "l", C.k);
  ctx.fillStyle = "#333"; ctx.fillRect(28, 4, 24, 4); ctx.fillStyle = C.g; ctx.fillRect(28, 4, Math.round(24 * Math.min(1, g.t / CHASE.time)), 4);
  if (g.t < 1.5 && !g.result && Math.floor(t * 3) % 2) text(ctx, "TAP TO JUMP!", 48, 20, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 26, 96, 13); text(ctx, g.result === "ok" ? "ESCAPED!" : "CAUGHT!", 48, 28, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateChase(g, dt) {
  g.t += dt;
  if (g.result) { if (g.result === "ok") g.dist += CHASE.speed * dt; return; }
  const sp = CHASE.speed * (g.stumble > 0 ? 0.5 : 1);
  g.dist += sp * dt; g.stumble = Math.max(0, g.stumble - dt); g.say = Math.max(0, g.say - dt);
  if (g.y > 0 || g.vy > 0) { g.vy -= 300 * dt; g.y = Math.max(0, g.y + g.vy * dt); if (g.y === 0) g.vy = 0; }
  g.gap -= CHASE.close * dt;
  g.next -= dt;
  if (g.next <= 0) { g.obs.push({ x: 104, kind: Math.floor(Math.random() * 3), hit: false, passed: false }); g.next = g.every + Math.random() * 0.9; }
  for (const o of g.obs) {
    o.x -= sp * dt;
    if (!o.hit && !o.passed && Math.abs(o.x - RUN_X) < 5 && g.y < 8) {
      o.hit = true; g.stumble = 0.5; g.gap -= g.hit; g.say = 1;
      noise(0.2, 0.2, 600); tone(110, 0.2, "square", 0.06, 0, 60); tone(1800, 0.25, "square", 0.03, 0.1, 2200);
    }
    if (!o.hit && !o.passed && o.x < RUN_X - 5) { o.passed = true; g.gap = Math.min(CHASE.gap + 6, g.gap + CHASE.clear); }
  }
  g.obs = g.obs.filter((o) => o.x > -10);
  if (g.gap <= CHASE.caught) { g.gap = CHASE.caught - 2; endGame("caught"); }
  else if (g.t >= CHASE.time) { g.endT = g.t; endGame("ok"); }
}
GAME.chase = {
  make: newChase,
  txt: { go: "LEG IT FOR THE RULE ▶", title: "LOSE THE GARDA IN THE FOG", ok: "ESCAPED!", again: "RUN AGAIN", label: "Running from a Garda down a foggy street at night",
    help: () => "Tap to jump over bins, cones and trolleys. Each crash lets the Garda catch up. Keep running for " + CHASE.time + " seconds.",
    fail: { caught: ["CAUGHT!", "Down to the station with you."] } },
  down() { const g = S.g; if (g.result || g.y > 0) return; ac(); g.vy = 95; g.y = 0.01; tone(400, 0.1, "square", 0.04, 0, 700); },
  update: (g, dt) => updateChase(g, dt),
  draw: drawChaseGame,
};
