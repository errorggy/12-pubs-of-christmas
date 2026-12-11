// bouncer: registered as GAME.bouncer; play order is GAMES in index.html.
const BOUNCER = { time: 15, timeStep: 3, timeMax: 24, fall: 0.9, sway: 0.8, swayStep: 0.15, push: 3.6 };
const LINES = ["STEADY NOW", "HAD MUCH?", "LOOK AT ME", "WHERE YA GOING?", "HMMM..."];
function newBouncer() {
  const cv = document.createElement("canvas"); cv.width = 24; cv.height = 40;
  return { type: "bouncer", a: (Math.random() - 0.5) * 0.1, w: 0, side: 0, left: easy(BOUNCER.time, BOUNCER.timeStep, BOUNCER.timeMax),
    drunk: Math.max(0.4, BOUNCER.sway - BOUNCER.swayStep * S.fails), kick: 1.5, started: false, fallT: 0, cv, line: 0, result: null };
}
// Sprite drawn upright into a small canvas, then rotated about the feet with nearest-neighbour scaling.
function drawDrunk(g, t) {
  const x = g.cv.getContext("2d"); x.clearRect(0, 0, 24, 40);
  const P = pen(x, 12, 39, 1), sw = Math.floor(t * 4) % 2;
  P.r(-4, -10, 3, 9, "#36c"); P.r(1, -10, 3, 9, "#36c"); P.r(-5, -1, 4, 1, C.k); P.r(1, -1, 4, 1, C.k);
  P.r(-5, -24, 10, 14, C.r); P.r(-5, -19, 10, 2, C.w); P.p(-3, -21, C.g); P.p(2, -21, C.g); P.p(0, -16, C.g);
  P.ln(-5, -22, -10, -14 - sw * 3, C.r, 2); P.ln(4, -22, 9, -16 + sw * 3, C.r, 2); P.r(-11, -14 - sw * 3, 2, 2, C.skin); P.r(9, -16 + sw * 3, 2, 2, C.skin);
  P.r(-3, -31, 7, 7, C.skin); P.r(-3, -33, 7, 2, C.brown); P.p(-1, -29, C.k); P.p(2, -29, C.k); P.r(-1, -26, 3, 1, C.dr); P.p(-2, -27, C.pink); P.p(3, -27, C.pink);
}
function drawBouncerGame(ctx, g, now) {
  const t = now / 1000;
  ctx.fillStyle = "#0b0f22"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#3a2a22"; ctx.fillRect(0, 10, 96, 74);
  ctx.fillStyle = "#4a362c"; for (let y = 12; y < 84; y += 5) for (let x = (y / 5) % 2 ? 0 : 5; x < 96; x += 10) ctx.fillRect(x, y, 8, 3);
  ctx.fillStyle = "#123a24"; ctx.fillRect(4, 12, 88, 12); ctx.fillStyle = C.gold; ctx.fillRect(4, 12, 88, 1); ctx.fillRect(4, 23, 88, 1);
  const name = PUBS[S.i].name.toUpperCase();
  text(ctx, name.length > 20 ? name.slice(0, 20) : name, 48, 16, C.gold, 1, "c", C.k);
  ctx.fillStyle = "#ffcf6a"; ctx.fillRect(52, 34, 24, 50); ctx.fillStyle = "#e9a948"; ctx.fillRect(52, 34, 24, 2);
  ctx.fillStyle = "rgba(255,200,100,0.15)"; ctx.fillRect(40, 60, 48, 30);
  ctx.fillStyle = "#555"; ctx.fillRect(0, 84, 96, 12); ctx.fillStyle = "#666"; for (let x = 0; x < 96; x += 12) ctx.fillRect(x, 84, 11, 1);
  // bouncer: arms crossed, earpiece
  const B = pen(ctx, 66, 84, 1);
  B.r(-6, -14, 5, 14, "#111"); B.r(1, -14, 5, 14, "#111"); B.r(-7, -1, 6, 1, C.k); B.r(1, -1, 6, 1, C.k);
  B.r(-9, -36, 18, 23, "#1b1b1f"); B.r(-2, -36, 4, 6, C.w); B.r(-1, -36, 2, 8, C.k);
  B.r(-10, -27, 20, 5, "#2a2a30"); B.r(-8, -26, 4, 3, "#b98"); B.r(4, -26, 4, 3, "#b98");
  B.r(-4, -45, 9, 9, "#b98"); B.r(-4, -46, 9, 2, "#222"); B.r(-2, -42, 2, 1, C.k); B.r(2, -42, 2, 1, C.k); B.r(-1, -38, 4, 1, "#744");
  B.p(5, -41, "#ccc"); B.ln(5, -40, 6, -34, "#ccc");
  if (!g.result && Math.floor(t / 2.5) % 2 === 1) bubble(ctx, 54, 26, LINES[Math.floor(t / 5) % LINES.length]);
  // the drunk, pivoting at the feet
  drawDrunk(g, t);
  const ang = g.fallT ? Math.sign(g.a) * Math.min(1.57, Math.abs(g.a) + (t - g.fallT) * 4) : g.a;
  ctx.save(); ctx.translate(28, 84); ctx.rotate(ang); ctx.imageSmoothingEnabled = false; ctx.drawImage(g.cv, -12, -40); ctx.restore();
  if (g.side && !g.result) { ctx.fillStyle = "#ffffff33"; ctx.fillRect(g.side < 0 ? 0 : 48, 84, 48, 12); text(ctx, g.side < 0 ? "<" : ">", g.side < 0 ? 6 : 90, 87, C.y, 1, "c", C.k); }
  // balance meter
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 0, 92, 9);
  ctx.fillStyle = "#333"; ctx.fillRect(20, 3, 50, 3); ctx.fillStyle = C.g; ctx.fillRect(38, 3, 14, 3);
  ctx.fillStyle = Math.abs(g.a) > 0.5 ? C.r : C.w; ctx.fillRect(Math.round(45 + (g.a / BOUNCER.fall) * 24), 2, 2, 5);
  text(ctx, "TILT", 3, 2, C.w, 1, "l", C.k);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 84, 2, g.left < 4 ? C.r : C.w, 1, "c", C.k);
  if (!g.started && !g.result && Math.floor(t * 3) % 2) text(ctx, "HOLD LEFT OR RIGHT!", 48, 90, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 40, 96, 13); text(ctx, g.result === "ok" ? "GO ON SO" : "BARRED!", 48, 42, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateBouncer(g, dt, now) {
  if (g.result) return;
  const t = now / 1000;
  if (!g.started) return;
  const d = g.drunk;
  g.kick -= dt;
  if (g.kick <= 0) { g.w += (Math.random() - 0.5) * 1.4 * d; g.kick = 0.8 + Math.random() * 1.4; }
  g.w += (1.7 * Math.sin(g.a) + (Math.sin(t * 1.3) * 0.9 + Math.sin(t * 2.9 + 1) * 0.6) * d + g.side * BOUNCER.push) * dt;
  g.w *= 1 - 0.9 * dt;
  g.a += g.w * dt;
  g.left -= dt;
  if (Math.abs(g.a) >= BOUNCER.fall) { g.fallT = t; noise(0.3, 0.3, 300); endGame("fell"); }
  else if (g.left <= 0) endGame("ok");
}
GAME.bouncer = {
  make: newBouncer,
  txt: { go: "GET PAST THE BOUNCER ▶", title: "STAY STANDING FOR THE BOUNCER", ok: "GO ON SO!", again: "TRY AGAIN", label: "A drunk person swaying in front of a bouncer at the pub door",
    help: (g) => "Hold the left or right side of the picture to push them back upright. Stay standing for " + g.left + "s.",
    fail: { fell: ["BARRED!", "Not tonight, pal."] } },
  down(e) { const g = S.g; if (g.result) return; ac(); g.started = true; g.side = stagePt(e)[0] < 48 ? -1 : 1; stage.setPointerCapture(e.pointerId); },
  move(e) { const g = S.g; if (g.side) g.side = stagePt(e)[0] < 48 ? -1 : 1; },
  up() { S.g.side = 0; },
  update: updateBouncer,
  draw: drawBouncerGame,
};
