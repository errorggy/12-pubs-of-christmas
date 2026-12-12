// zip: registered as GAME.zip; play order is GAMES in index.html.
const ZIP = { time: 15, timeStep: 5, timeMax: 30, tol: 14, tolStep: 2, sway: 9, swayStep: 2, start: 59, top: 44, slip: 4, grab: 6, vmax: 90, vStep: 8 };
// magnified inset of the fly: source box (camX-6, 41, 12x27) drawn at 3x into (58, 10)
const ZI = { x: 58, y: 10, s: 3, sw: 12, sy: 41, sh: 27 };
function newZip() {
  return { type: "zip", y: ZIP.start, hold: false, left: easy(ZIP.time, ZIP.timeStep, ZIP.timeMax), started: false,
    tol: easy(ZIP.tol, ZIP.tolStep, 12), amp: ZIP.sway, vmax: easy(ZIP.vmax, ZIP.vStep, 70),
    v: 0, lastT: 0, snag: 0, snagMsg: "", miss: 0, drips: [], cv: Object.assign(document.createElement("canvas"), { width: 96, height: 96 }), result: null };
}
const camX = (g, t) => 48 + Math.round(Math.sin(t * 1.7) * g.amp);
const flyX = (g, t) => camX(g, t) + Math.round(Math.sin(t * 3.3) * g.amp * 0.3 + Math.sin(t * 5.1) * 0.6);
const toInset = (g, t, sx, sy) => [ZI.x + (sx - camX(g, t) + ZI.sw / 2) * ZI.s, ZI.y + (sy - ZI.sy) * ZI.s];
const fromInset = (g, t, ix, iy) => [camX(g, t) - ZI.sw / 2 + (ix - ZI.x) / ZI.s, ZI.sy + (iy - ZI.y) / ZI.s];
function drawZipGame(ctx, g, now) {
  const t = now / 1000, c = g.cv.getContext("2d");
  drawZipScene(c, g, t);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(g.cv, 0, 0);
  const cx = camX(g, t), sx = cx - ZI.sw / 2;
  ctx.fillStyle = C.y; ctx.globalAlpha = 0.9;
  ctx.fillRect(sx - 1, ZI.sy - 1, ZI.sw + 2, 1); ctx.fillRect(sx - 1, ZI.sy + ZI.sh, ZI.sw + 2, 1); ctx.fillRect(sx - 1, ZI.sy - 1, 1, ZI.sh + 2); ctx.fillRect(sx + ZI.sw, ZI.sy - 1, 1, ZI.sh + 2);
  ctx.globalAlpha = 1;
  const pl = pen(ctx, 0, 0, 1); pl.ln(sx + ZI.sw, ZI.sy - 1, ZI.x - 1, ZI.y - 1, "#ff08"); pl.ln(sx + ZI.sw, ZI.sy + ZI.sh, ZI.x - 1, ZI.y + ZI.sh * ZI.s, "#ff08");
  ctx.fillStyle = C.k; ctx.fillRect(ZI.x - 2, ZI.y - 2, ZI.sw * ZI.s + 4, ZI.sh * ZI.s + 4);
  ctx.fillStyle = g.snag > 0 ? C.r : C.y; ctx.fillRect(ZI.x - 1, ZI.y - 1, ZI.sw * ZI.s + 2, ZI.sh * ZI.s + 2);
  ctx.drawImage(g.cv, sx, ZI.sy, ZI.sw, ZI.sh, ZI.x, ZI.y, ZI.sw * ZI.s, ZI.sh * ZI.s);
  drawZipHud(ctx, g, t, now);
}
function drawZipScene(ctx, g, t) {
  const fx = flyX(g, t), flick = hash(Math.floor(t * 6), 9) < 0.06;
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
  for (let y = 43; y < zy; y++) { const w = Math.max(1, Math.round((zy - y) / (zy - 43 + 1) * 4)); P.r(-w, y, w * 2, 1, "#eceae0"); }
  if (zy > 50) { P.r(-1, 48, 2, 2, "#d9c74a"); }
  P.r(-1, 43, 1, ZIP.start - 43 + 7, JD); P.r(1, 43, 1, ZIP.start - 43 + 7, JD);
  for (let y = zy + 4; y < ZIP.start + 7; y += 2) { P.r(-1, y, 1, 1, "#c0c4c8"); P.r(0, y + 1, 1, 1, "#c0c4c8"); }
  const sn = g.snag > 0 ? (Math.floor(t * 30) % 2) : 0;
  P.r(-2 + sn, zy, 4, 3, "#d6dade"); P.r(-1 + sn, zy + 3, 2, 4, "#b8bcc0"); P.p(0 + sn, zy + 5, "#555");
  for (const d of g.drips) { ctx.fillStyle = "#e3d24c"; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
}
function drawZipHud(ctx, g, t, now) {
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 2, 34, 8);
  text(ctx, "ZIP " + Math.round(Math.min(1, (ZIP.start - g.y) / (ZIP.start - ZIP.top)) * 100) + "%", 4, 4, C.w, 1, "l", C.k);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 48, 2, g.left < 5 ? C.r : C.w, 2, "c", C.k);
  if (g.snag > 0 && !g.result) text(ctx, g.snagMsg, 76, 76, C.r, 1, "c", C.k);
  else if (g.miss > 0 && !g.result) text(ctx, "TOUCH THE BOX", 76, 76, C.r, 1, "c", C.k);
  if (!g.hold && !g.result && g.snag <= 0 && Math.floor(t * 3) % 2) text(ctx, "GRAB THE ZIP", 48, 86, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, g.result === "ok" ? "ZIPPED!" : "FLY DOWN!", 48, 38, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateZip(g, dt, now) {
  const t = now / 1000;
  g.snag = Math.max(0, g.snag - dt); g.miss = Math.max(0, g.miss - dt);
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
    help: (g) => "Put your finger in the close-up box and drag the zip up to the belt. Follow the sway: go off the line or too fast and it snags. You have " + g.left + "s.",
    fail: { time: ["FLY DOWN!", "Walk back out like that, so."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    const t = performance.now() / 1000, [x, y] = stagePt(e), [px] = toInset(g, t, flyX(g, t), 0);
    ac();
    const inBox = x >= ZI.x - 4 && x <= ZI.x + ZI.sw * ZI.s + 4 && y >= ZI.y - 4 && y <= ZI.y + ZI.sh * ZI.s + 4;
    if (!inBox) { g.miss = 0.6; tone(200, 0.08, "square", 0.03); return; }
    g.off = fromInset(g, t, x, y)[1] - g.y; g.offX = x - px; g.trail = [[performance.now(), g.y]]; g.v = 0;
    g.started = true; g.hold = true; stage.setPointerCapture(e.pointerId);
  },
  move(e) {
    const g = S.g; if (!g.hold || g.result) return;
    const now = performance.now(), t = now / 1000, [x, y] = stagePt(e), [px] = toInset(g, t, flyX(g, t), 0);
    const snag = (msg) => { g.hold = false; g.snag = 0.7; g.snagMsg = msg; g.y = Math.min(ZIP.start, g.y + ZIP.slip); tone(160, 0.2, "sawtooth", 0.05, 0, 90); };
    if (Math.abs(x - px - g.offX) > g.tol) return snag("SNAGGED!");
    // speed over the last ~0.3 s, so touch jitter between events does not count as a fast pull
    const ny = fromInset(g, t, x, y)[1] - g.off;
    g.trail = g.trail.filter((p) => now - p[0] < 300); g.trail.push([now, Math.min(g.y, ny)]);
    const span = (now - g.trail[0][0]) / 1000;
    g.v = span > 0.12 ? (g.trail[0][1] - g.trail[g.trail.length - 1][1]) * ZI.s / span : 0;
    if (g.v > g.vmax) return snag("TOO FAST!");
    if (ny < g.y) {
      if (Math.floor(g.y) !== Math.floor(ny)) tone(1200 + Math.random() * 300, 0.02, "square", 0.02);
      g.y = Math.max(ZIP.top, ny);
    }
  },
  up() { S.g.hold = false; },
  update: updateZip,
  draw: drawZipGame,
};
