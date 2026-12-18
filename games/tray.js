// tray: registered as GAME.tray; play order is GAMES in index.html.
// The waiter's hand chases the tray's centre of mass; lift a pint faster than he can follow and the tray tips.
const TRAY = { cx: 40, y: 58, half: 24, offs: [-15, 0, 15], w0: 1, hand: 3.5, lim: 2.2, lift: 26, drop: 4, grab: 8 };
function newTray() {
  return { type: "tray", pints: TRAY.offs.map((o) => ({ o, p: 0, taken: false, x: 0, y: 0 })), h: 0, d: 0, hold: -1, sy: 0, taken: 0, spillT: 0, result: null };
}
function trayCom(g) {
  let m = TRAY.w0, s = 0;
  for (const q of g.pints) if (!q.taken) { const w = 1 - q.p; m += w; s += w * q.o; }
  return s / m;
}
const trayAng = (g) => clamp(g.d / TRAY.lim, -1.6, 1.6) * 0.2;
function trayPt(g, off) {
  const a = trayAng(g), hx = TRAY.cx + g.h;
  return [hx + (TRAY.cx + off - hx) * Math.cos(a), TRAY.y + (TRAY.cx + off - hx) * Math.sin(a)];
}
function drawPint(P, x, y, tilt) {
  P.r(x - 4, y - 15, 8, 15, C.glass); P.r(x - 3, y - 14, 6, 14, C.stout); P.r(x - 3, y - 14, 6, 3, C.cream);
  if (tilt) P.r(x + (tilt > 0 ? 2 : -4), y - 15, 2, 1, C.cream);
  P.r(x - 2, y - 10, 1, 7, "#3a2010");
}
function drawTray(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  backdrop(ctx, t);
  ctx.fillStyle = "#5a3416"; ctx.fillRect(0, 84, 96, 12); ctx.fillStyle = "#7a4a22"; ctx.fillRect(0, 84, 96, 1);
  const tense = Math.abs(g.d) > TRAY.lim * 0.6;
  drawFolk(ctx, 80, 84, { outfit: "waistcoat", top: "#1a1a1a", sleeve: "#f2f2f2", legs: "#1a1a1a", hairStyle: "slick", hair: "#2a1a10", mustache: true, arms: "one", mood: g.result === "spill" ? "shock" : tense ? "angry" : "smile" }, 2, now);
  P.r(89, 50, 4, 14, C.w); P.r(89, 63, 4, 1, "#bbb");
  const a = trayAng(g), hx = Math.round(TRAY.cx + g.h), hy = TRAY.y + 3;
  // arm from his shoulder to the hand under the tray, with a cuff
  P.ln(68, 42, 64, 58, "#f2f2f2", 4); P.ln(64, 60, hx + 3, hy, "#f2f2f2", 4); P.ln(64, 62, hx + 4, hy + 3, "#ccc", 1);
  P.r(hx + 3, hy - 1, 2, 4, "#ccc"); P.r(hx - 3, hy - 1, 7, 3, C.skin); P.r(hx - 3, hy + 1, 7, 1, C.skin2);
  const ends = [trayPt(g, -TRAY.half), trayPt(g, TRAY.half)];
  P.ln(ends[0][0], ends[0][1], ends[1][0], ends[1][1], "#bbc", 2); P.ln(ends[0][0], ends[0][1] + 1, ends[1][0], ends[1][1] + 1, "#778", 1);
  // taken pints on the table, then pints on the tray, then the one in the hand
  g.pints.forEach((q) => { if (q.taken) drawPint(P, Math.round(q.x), 84, 0); });
  g.pints.forEach((q, i) => {
    if (q.taken || i === g.hold) return;
    const [x, y] = trayPt(g, q.o), slide = g.result === "spill" ? g.spillT * 40 * Math.sign(a || 1) : 0;
    drawPint(P, Math.round(x + slide), Math.round(y - 1 + (g.result === "spill" ? g.spillT * g.spillT * 90 : 0)), Math.abs(g.d) > TRAY.lim * 0.6 ? Math.sign(a) : 0);
  });
  if (g.hold >= 0) { const q = g.pints[g.hold]; drawPint(P, Math.round(q.x), Math.round(q.y), 0); }
  if (g.result === "spill") { ctx.fillStyle = C.stout; ctx.fillRect(14, 84, 60, 2); ctx.fillStyle = C.cream; ctx.fillRect(18, 84, 50, 1); }
  // balance meter
  const k = clamp(Math.abs(g.d) / TRAY.lim), col = k < 0.5 ? C.g : k < 0.8 ? C.y : C.r;
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 2, 92, 9);
  text(ctx, "TAKEN " + g.taken + "/3", 4, 4, C.w, 1, "l", C.k);
  ctx.fillStyle = "#334"; ctx.fillRect(52, 4, 40, 5); ctx.fillStyle = col; ctx.fillRect(72 + Math.round(clamp(g.d / TRAY.lim, -1, 1) * 19) - 1, 4, 3, 5);
  ctx.fillStyle = C.w; ctx.fillRect(72, 3, 1, 1); ctx.fillRect(72, 9, 1, 1);
  if (!g.result && g.hold < 0 && Math.floor(t * 3) % 2) text(ctx, "LIFT A PINT SLOWLY", 40, 88, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, g.result === "ok" ? "CHEERS!" : "SPILL!", 48, 38, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateTray(g, dt) {
  if (g.result === "spill") { g.spillT = Math.min(1, g.spillT + dt * 1.5); return; }
  if (g.result) return;
  for (const [i, q] of g.pints.entries()) if (!q.taken && i !== g.hold && q.p > 0) q.p = Math.max(0, q.p - TRAY.drop * dt);
  const com = trayCom(g);
  g.h += clamp(com - g.h, -TRAY.hand * dt, TRAY.hand * dt);
  g.d = com - g.h;
  if (Math.abs(g.d) > TRAY.lim) {
    g.hold = -1; g.d = Math.sign(g.d) * TRAY.lim * 1.6;
    tone(140, 0.3, "sawtooth", 0.06, 0, 60);
    endGame("spill");
  }
}
GAME.tray = {
  make: newTray,
  txt: { go: "TAKE THE ROUND FOR THE RULE ▶", title: "TAKE THE ROUND OFF THE TRAY", ok: "NOT A DROP SPILT!", again: "TRY AGAIN", label: "A waiter holding a tray with three pints",
    help: () => "Drag each pint up off the tray. Pull slowly so the waiter can move his hand under the tray. Too fast and the tray tips. Don't let go halfway.",
    fail: { spill: ["SPILL!", "Three pints on the floor. Your round."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    ac();
    const i = g.pints.findIndex((q) => { if (q.taken) return false; const [px, py] = trayPt(g, q.o); return Math.abs(x - px) < TRAY.grab && y > py - 15 - TRAY.grab && y < py + TRAY.grab; });
    if (i < 0) { tone(200, 0.08, "square", 0.03); return; }
    const [px, py] = trayPt(g, g.pints[i].o);
    Object.assign(g.pints[i], { x: px, y: py - 1, gx: x - px, gy: y - py });
    g.hold = i; g.sy = y - g.pints[i].p * TRAY.lift; stage.setPointerCapture(e.pointerId);
    tone(700, 0.03, "square", 0.02);
  },
  move(e) {
    const g = S.g; if (g.hold < 0 || g.result) return;
    const [x, y] = stagePt(e), q = g.pints[g.hold];
    q.p = clamp((g.sy - y) / TRAY.lift);
    const [px, py] = trayPt(g, q.o);
    q.x = lerp(px, x - q.gx, q.p); q.y = Math.min(py - 1, y - q.gy);
    if (q.p >= 1) {
      q.taken = true; q.p = 1; q.x = 8 + g.taken * 11; g.hold = -1; g.taken++;
      tone(900, 0.06, "square", 0.04); tone(1200, 0.06, "square", 0.04, 0.07);
      if (g.taken === 3) endGame("ok");
    }
  },
  up() { const g = S.g; if (g) g.hold = -1; },
  update: updateTray,
  draw: drawTray,
};
