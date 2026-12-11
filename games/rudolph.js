// rudolph: registered as GAME.rudolph; play order is GAMES in index.html.
const RUDOLPH = { speed: 34, slow: 4, minSpeed: 16, hitbox: 12, grow: 3, balls: 3 };
function drawRudolph(ctx, x, y, t, hit) {
  const P = pen(ctx, Math.round(x), Math.round(y), 1, false, hit && Math.floor(t * 12) % 2);
  const f = Math.floor(t * 10) % 2;
  P.r(-6, -2, 11, 5, C.brown); P.d(-6, 1, 11, 2, C.dbrown); P.r(-8, -2, 2, 2, C.tan);
  P.r(-5, 3, 1, 2 + f, C.brown); P.r(-3, 3, 1, 3 - f, C.brown); P.r(2, 3, 1, 2 + f, C.brown); P.r(4, 3, 1, 3 - f, C.brown);
  P.r(4, -5, 4, 4, C.brown); P.r(5, -6, 1, 1, C.brown); P.p(6, -4, C.k);
  P.ln(5, -6, 3, -10, C.tan); P.ln(4, -8, 2, -8, C.tan); P.ln(7, -6, 8, -10, C.tan);
  P.r(8, -3, 2, 2, Math.floor(t * 6) % 2 ? C.r : "#f66");
  P.r(-1, -2, 4, 1, C.r); P.p(1, -1, C.gold);
}
function drawRudGame(ctx, g, now) {
  const t = now / 1000;
  backdrop(ctx, t);
  ctx.fillStyle = "#e8f0ff"; ctx.fillRect(0, 84, 96, 12); ctx.fillStyle = "#bcd"; for (let x = 0; x < 96; x += 3) ctx.fillRect(x, 84 + (x % 2), 2, 1);
  const P = pen(ctx, 48, 84, 1);
  snowman(P, { t, a: { to: [-10, -20] }, b: { to: [8, -30] }, mouth: g.hit ? "o" : undefined });
  if (g.rx > -20 && g.rx < 116) {
    const hb = g.hb;
    if (!g.hit) { ctx.fillStyle = "#f003"; ctx.fillRect(Math.round(g.rx - hb / 2), Math.round(g.ry - 8), hb, 14); }
    drawRudolph(ctx, g.rx, g.ry, t, g.hit);
  }
  for (const b of g.shots) { ctx.fillStyle = C.w; ctx.fillRect(Math.round(b[0]) - 1, Math.round(b[1]) - 1, 3, 3); ctx.fillStyle = "#bcd"; ctx.fillRect(Math.round(b[0]) + 1, Math.round(b[1]), 1, 2); }
  for (let i = 0; i < g.left; i++) { ctx.fillStyle = C.w; ctx.fillRect(84 - i * 5, 88, 3, 3); }
  if (g.wait > 0 && !g.result) text(ctx, "GET READY", 48, 20, C.y, 1, "c", C.k);
  if (g.result === "ok") text(ctx, "BULLSEYE!", 48, 14, C.g, 2, "c", C.k);
  else if (g.result) text(ctx, "MISSED!", 48, 14, C.r, 2, "c", C.k);
}
function updateRud(g, dt, now) {
  if (g.result) { if (g.hit) { g.ry += 30 * dt; g.rx += g.sp * dt; } return; }
  if (g.wait > 0) { g.wait -= dt; return; }
  g.rx += g.sp * dt; g.ry = 26 + Math.sin(now / 400) * 7;
  for (const b of g.shots) b[1] -= 120 * dt;
  for (const b of g.shots) if (Math.abs(b[0] - g.rx) <= g.hb / 2 && b[1] >= g.ry - 8 && b[1] <= g.ry + 6) { g.hit = true; sfx.bang(); return endGame("ok"); }
  g.shots = g.shots.filter((b) => b[1] > -4);
  if (g.rx > 112 || (g.left === 0 && g.shots.length === 0)) endGame("miss");
}
function fireSnowball() {
  const g = S && S.g;
  if (!g || g.type !== "rudolph" || g.result || g.left <= 0 || g.wait > 0) return;
  ac(); g.left--; g.shots.push([48, 52]); tone(700, 0.12, "square", 0.04, 0, 1400);
  const f = $("firebtn"); if (f) f.textContent = "FIRE ❄ (" + g.left + " LEFT)";
}
GAME.rudolph = {
  make: () => ({ type: "rudolph", sp: Math.max(RUDOLPH.minSpeed, RUDOLPH.speed - RUDOLPH.slow * S.fails), hb: easy(RUDOLPH.hitbox, RUDOLPH.grow, 30), rx: -16, ry: 26, wait: 0.8, shots: [], left: RUDOLPH.balls, hit: false, result: null }),
  txt: { go: "SNOWBALL RUDOLPH FOR THE RULE ▶", title: "HIT RUDOLPH WITH A SNOWBALL", ok: "BULLSEYE!", again: "TRY AGAIN", label: "Rudolph flying over a snowman",
    help: () => "Tap FIRE or the picture. You have " + RUDOLPH.balls + " snowballs.",
    fail: { miss: ["MISSED!", "Rudolph flew off laughing."] } },
  buttons(acts) { const f = btn("FIRE ❄ (" + S.g.left + " LEFT)", "big hold", fireSnowball); f.id = "firebtn"; acts.appendChild(f); },
  down: () => fireSnowball(),
  update: updateRud,
  draw: drawRudGame,
};
