// zip: registered as GAME.zip; play order is GAMES in index.html.
const ZIP = { time: 15, timeStep: 5, timeMax: 30, tol: 6, tolStep: 2, sway: 9, swayStep: 2, start: 80, top: 44, slip: 10, grab: 9 };
function newZip() {
  return { type: "zip", y: ZIP.start, hold: false, left: easy(ZIP.time, ZIP.timeStep, ZIP.timeMax), started: false,
    tol: easy(ZIP.tol, ZIP.tolStep, 14), amp: Math.max(3, ZIP.sway - ZIP.swayStep * S.fails), snag: 0, drips: [], result: null };
}
const flyX = (g, t) => 48 + Math.round(Math.sin(t * 1.7) * g.amp + Math.sin(t * 3.3) * g.amp * 0.4);
function drawZipGame(ctx, g, now) {
  const t = now / 1000, fx = flyX(g, t), flick = hash(Math.floor(t * 6), 9) < 0.06;
  ctx.fillStyle = flick ? "#6e6a4c" : "#c9c08a"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#b3aa74"; for (let y = 0; y < 96; y += 7) ctx.fillRect(0, y, 96, 1); for (let x = 3; x < 96; x += 7) ctx.fillRect(x, 0, 1, 96);
  ctx.fillStyle = "#8f8a5a"; for (let k = 0; k < 90; k++) ctx.fillRect(Math.floor(hash(k, 1) * 96), Math.floor(hash(k, 2) * 96), 1, 1);
  ctx.fillStyle = "#e6e8e6"; ctx.fillRect(0, 30, 10, 34); ctx.fillStyle = "#a7a99a"; ctx.fillRect(0, 60, 10, 4); ctx.fillStyle = "#d8c85a"; ctx.fillRect(0, 58, 9, 2);
  // floor and puddles
  ctx.fillStyle = "#7d7a62"; ctx.fillRect(0, 84, 96, 12);
  ctx.fillStyle = "#d9c74a"; ctx.fillRect(6, 88, 22, 3); ctx.fillRect(10, 87, 12, 1); ctx.fillRect(58, 90, 30, 3); ctx.fillRect(66, 89, 14, 1);
  ctx.fillStyle = "#fff6a0"; ctx.fillRect(12, 88, 3, 1); ctx.fillRect(70, 90, 4, 1);
  // jeans, swaying with the room
  const P = pen(ctx, fx, 0, 1), J = "#2f5d9e", JD = "#22467a", WET = "#1c375e";
  // hoodie torso, head out of frame
  const HD = "#596a58", HS = "#46564a";
  P.r(-27, -2, 54, 42, HD); P.d(8, -2, 19, 42, HS); P.r(-12, -2, 24, 3, HS); P.r(-5, 1, 1, 12, "#ddd"); P.r(4, 1, 1, 12, "#ddd");
  P.r(-14, 24, 28, 12, HS); P.r(-13, 25, 26, 1, HD);
  P.r(-35, 0, 9, 34, HD); P.r(26, 0, 9, 34, HS); P.r(-34, 34, 8, 4, HS); P.r(27, 34, 8, 4, HS);
  P.r(-30, 40, 60, 44, J); P.d(10, 40, 20, 44, JD); P.r(-30, 40, 60, 3, "#3b2a1c"); P.r(-4, 39, 8, 5, C.gold); P.r(-2, 40, 4, 2, "#3b2a1c");
  P.r(-31, 38, 8, 7, C.skin); P.r(24, 38, 8, 7, C.skin); P.r(-30, 45, 2, 2, C.skin); P.r(29, 45, 2, 2, C.skin);
  P.r(-2, 68, 4, 16, "#7d7a62"); P.r(-3, 68, 1, 16, JD); P.r(2, 68, 1, 16, JD);
  for (const [x, y, r] of [[-3, 58, 5], [3, 63, 4], [-5, 67, 4], [6, 70, 3], [-10, 74, 3], [9, 78, 2], [-7, 80, 2], [2, 54, 3]]) P.circ(x, y, r, WET);
  for (let k = 0; k < 26; k++) { const a = hash(k, 5) * 6.28, d = 4 + hash(k, 6) * 5; P.p(Math.round(Math.cos(a) * d), Math.round(64 + Math.sin(a) * d * 1.4), "#4f6a52"); }
  P.r(-26, 84, 18, 4, C.k); P.r(8, 84, 18, 4, C.k); P.r(-24, 83, 6, 1, "#d9c74a"); P.r(12, 83, 4, 1, "#d9c74a");
  // open fly: white boxers above the pull, teeth below it
  const zy = Math.round(g.y);
  for (let y = 43; y < zy; y++) { const w = Math.max(1, Math.round((zy - y) / (zy - 43 + 1) * 6)); P.r(-w, y, w * 2, 1, "#eceae0"); }
  if (zy > 52) { P.r(-1, 50, 2, 2, "#d9c74a"); }
  for (let y = zy + 4; y < 82; y += 2) { P.r(-1, y, 1, 1, "#c0c4c8"); P.r(0, y + 1, 1, 1, "#c0c4c8"); }
  const sn = g.snag > 0 ? (Math.floor(t * 30) % 2) : 0;
  P.r(-2 + sn, zy, 4, 3, "#d6dade"); P.r(-1 + sn, zy + 3, 2, 4, "#b8bcc0"); P.p(0 + sn, zy + 5, "#555");
  for (const d of g.drips) { ctx.fillStyle = "#e3d24c"; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
  // hud
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 2, 34, 8);
  text(ctx, "ZIP " + Math.round(Math.min(1, (ZIP.start - g.y) / (ZIP.start - ZIP.top)) * 100) + "%", 4, 4, C.w, 1, "l", C.k);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 84, 4, g.left < 5 ? C.r : C.w, 2, "c", C.k);
  if (g.snag > 0 && !g.result) text(ctx, "SNAGGED!", 48, 92 - 6, C.r, 1, "c", C.k);
  if (!g.started && !g.result && Math.floor(t * 3) % 2) text(ctx, "DRAG THE ZIP UP!", 48, 88 - 2, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, g.result === "ok" ? "ZIPPED!" : "FLY DOWN!", 48, 38, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateZip(g, dt, now) {
  const t = now / 1000;
  g.snag = Math.max(0, g.snag - dt);
  if (Math.random() < dt * 2.5) g.drips.push({ x: flyX(g, t) + (Math.random() - 0.5) * 6, y: 84, v: 0 });
  for (const d of g.drips) { d.v += 120 * dt; d.y += d.v * dt; }
  g.drips = g.drips.filter((d) => d.y < 96);
  if (g.result || !g.started) return;
  g.left -= dt;
  if (g.y <= ZIP.top) { g.y = ZIP.top; g.hold = false; endGame("ok"); }
  else if (g.left <= 0) { g.hold = false; endGame("time"); }
}
GAME.zip = {
  make: newZip,
  txt: { go: "ZIP UP FOR THE RULE ▶", title: "ZIP YOUR FLY IN THE PUB TOILET", ok: "ZIPPED!", again: "TRY AGAIN", label: "Wet jeans with an open fly in a grim pub toilet",
    help: (g) => "Drag the zip up to the belt. The room sways: keep your finger on the fly or the zip snags. You have " + g.left + "s.",
    fail: { time: ["FLY DOWN!", "Walk back out like that, so."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e), fx = flyX(g, performance.now() / 1000);
    if (Math.abs(x - fx) > ZIP.grab + g.tol || Math.abs(y - g.y - 3) > ZIP.grab + 4) return;
    ac(); g.started = true; g.hold = true; stage.setPointerCapture(e.pointerId);
  },
  move(e) {
    const g = S.g; if (!g.hold || g.result) return;
    const [x, y] = stagePt(e), fx = flyX(g, performance.now() / 1000);
    if (Math.abs(x - fx) > g.tol) {
      g.hold = false; g.snag = 0.6; g.y = Math.min(ZIP.start, g.y + ZIP.slip);
      tone(160, 0.2, "sawtooth", 0.05, 0, 90);
      return;
    }
    if (y < g.y) { if (Math.floor(g.y) !== Math.floor(y)) tone(1200 + Math.random() * 300, 0.02, "square", 0.02); g.y = Math.max(ZIP.top, y); }
  },
  up() { S.g.hold = false; },
  update: updateZip,
  draw: drawZipGame,
};
