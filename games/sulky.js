// sulky: registered as GAME.sulky; play order is GAMES in index.html.
// Tap rate sets the horse's speed up to `calm` taps a second; above that the horse's mood fills, and when full it quits.
const SULKY = { len: 600, vmax: 60, calm: 6, accel: 1.6, rival: 0.7, moodUp: 0.4, moodDown: 0.35, px: 0.5, me: 84, them: 66 };
const DRIVER = { top: C.g, outfit: "jumper", hat: "santa", hair: "#963", legs: "#36c", arms: "whip", sit: true };
const RIVAL = { top: C.r, hat: "cap", hatCol: C.r, hair: "#222", legs: "#222", arms: "whip", sit: true };
function newSulky() {
  return { type: "sulky", started: false, d: 0, v: 0, rd: 0, taps: [], mood: 0, whip: 0, endT: 0, result: null };
}
function drawHorse(ctx, x, y, phase, col, rear, sc = 1) {
  const P = pen(ctx, Math.round(x), Math.round(y), sc), dk = folkShade(col, 0.65), lt = folkShade(col, 1.25);
  if (rear) {
    P.r(-8, -10, 3, 10, dk); P.r(-3, -10, 3, 10, col); P.r(-9, -1, 4, 1, "#111"); P.r(-4, -1, 4, 1, "#111");
    for (let k = 0; k < 6; k++) P.r(-8 + k * 2, -12 - k * 3, 9, 6, k % 2 ? col : col);
    P.r(-7, -10, 12, 2, dk); P.r(4, -34, 5, 8, col); P.r(6, -40, 5, 7, col); P.r(9, -38, 4, 3, dk); P.p(8, -38, C.k); P.r(6, -42, 2, 2, col);
    P.r(2, -36, 3, 10, dk);
    P.ln(6, -24, 12, -27, col, 2); P.ln(12, -27, 13, -21, col, 2); P.ln(4, -22, 10, -21, col, 2); P.ln(10, -21, 10, -16, col, 2);
    P.r(12, -22, 2, 1, "#111"); P.r(9, -16, 2, 1, "#111");
    P.r(-12, -14, 3, 9, dk);
    return;
  }
  const b = Math.round(Math.sin(phase * Math.PI * 2));
  P.r(-11, -17 + b, 3, 9, dk); P.p(-12, -10 + b, dk);
  P.r(-9, -18 + b, 20, 9, col); P.r(-9, -11 + b, 20, 2, dk); P.r(-6, -18 + b, 12, 1, lt);
  P.r(8, -24 + b, 5, 9, col); P.r(10, -27 + b, 8, 5, col); P.r(15, -24 + b, 3, 2, dk); P.p(13, -26 + b, C.k); P.r(10, -29 + b, 2, 2, col);
  P.r(6, -26 + b, 3, 10, dk); P.r(9, -22 + b, 2, 4, "#7a4a22"); P.r(-4, -18 + b, 6, 6, "#7a4a22");
  const legs = [[-8, 0], [-5, 0.5], [7, 0.5], [10, 0]];
  legs.forEach(([lx, off], i) => {
    const s = Math.sin((phase + off) * Math.PI * 2), fx = Math.round(lx + s * 2), lift = Math.max(0, Math.round(-s * 2));
    P.r(lx, -9 + b, 2, 4, i % 2 ? dk : col); P.ln(lx, -5 + b, fx, -1 - lift, i % 2 ? dk : col, 2); P.r(fx, -1 - lift, 2, 1, "#111");
  });
}
function drawSulkyRig(ctx, x, y, dist, horseCol, look, whip, rear, mood, now) {
  const P = pen(ctx, Math.round(x), Math.round(y)), phase = (dist / 6) % 1, wx = -22, wy = -7, a = dist / 4;
  drawHorse(ctx, x, y, phase, horseCol, rear);
  P.ln(-9, -13, wx + 2, wy - 6, "#ccc"); P.ln(-9, -11, wx + 2, wy - 4, "#999");
  P.r(wx - 4, wy - 8, 10, 2, "#666");
  drawFolk(ctx, x + wx - 2, y + wy - 6, { ...look, mood }, 1, now);
  if (whip > 0) P.ln(wx + 8, wy - 26, 6, -30 - Math.round(whip * 4), "#ccc"); else P.ln(wx + 8, wy - 26, wx + 14, wy - 40, "#aaa");
  for (let r = 0; r < 8; r++) { const t = (r / 8) * Math.PI * 2; P.p(wx + Math.round(Math.cos(t) * 7), wy + Math.round(Math.sin(t) * 7), "#ddd"); }
  for (let k = 0; k < 24; k++) { const t = (k / 24) * Math.PI * 2; P.p(wx + Math.round(Math.cos(t) * 7), wy + Math.round(Math.sin(t) * 7), "#bbb"); }
  for (let k = 0; k < 3; k++) { const t = a + (k / 3) * Math.PI; P.ln(wx - Math.round(Math.cos(t) * 6), wy - Math.round(Math.sin(t) * 6), wx + Math.round(Math.cos(t) * 6), wy + Math.round(Math.sin(t) * 6), "#888"); }
  P.r(wx - 1, wy - 1, 2, 2, "#444");
}
function drawSulky(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  backdrop(ctx, t);
  // houses and hedge scroll slower than the road
  for (let k = -1; k < 6; k++) {
    const hx = Math.round(k * 22 - ((g.d * SULKY.px * 0.3) % 22));
    P.r(hx, 34, 18, 16, "#2a2a3a"); P.r(hx + 2, 30, 14, 4, "#3a2020"); P.r(hx + 4, 38, 4, 4, (k & 1) ? "#ffcc66" : "#333"); P.r(hx + 11, 38, 4, 4, "#ffcc66");
  }
  ctx.fillStyle = "#1c3a1c"; ctx.fillRect(0, 48, 96, 6); P.d(0, 48, 96, 6, "#2a5a2a");
  ctx.fillStyle = "#333"; ctx.fillRect(0, 54, 96, 36); ctx.fillStyle = "#555"; ctx.fillRect(0, 54, 96, 1);
  ctx.fillStyle = "#ddd"; for (let k = -1; k < 8; k++) ctx.fillRect(Math.round(k * 16 - ((g.d * SULKY.px * 2) % 16)), 72, 8, 1);
  ctx.fillStyle = "#1c3a1c"; ctx.fillRect(0, 90, 96, 6);
  // finish line
  const fx = Math.round(46 + (SULKY.len - g.d) * SULKY.px * 2);
  if (fx < 100) for (let y = 54; y < 90; y += 2) { P.r(fx, y, 2, 2, (y / 2) % 2 ? C.w : C.k); P.r(fx + 2, y, 2, 2, (y / 2) % 2 ? C.k : C.w); }
  const rx = 46 + (g.rd - g.d) * SULKY.px * 2;
  const lost = g.result && g.result !== "ok", rear = g.result === "union";
  if (rx > -40 && rx < 140) drawSulkyRig(ctx, rx, SULKY.them, g.rd, "#bbb", RIVAL, 0, false, lost ? "happy" : "smile", now);
  drawSulkyRig(ctx, 46, SULKY.me, g.d, "#8a4a1a", DRIVER, g.whip, rear, lost ? "cry" : g.result === "ok" ? "happy" : g.mood > 0.6 ? "shock" : "smile", now);
  // HUD: race progress and the horse's mood
  ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, 96, 14);
  ctx.fillStyle = "#444"; ctx.fillRect(4, 4, 52, 2);
  ctx.fillStyle = "#bbb"; ctx.fillRect(4 + Math.round(clamp(g.rd / SULKY.len) * 50), 2, 2, 3);
  ctx.fillStyle = C.g; ctx.fillRect(4 + Math.round(clamp(g.d / SULKY.len) * 50), 5, 2, 3);
  text(ctx, "MOOD", 60, 2, C.w, 1, "l", C.k);
  const mc = g.mood < 0.5 ? C.g : g.mood < 0.8 ? C.y : C.r;
  ctx.fillStyle = "#333"; ctx.fillRect(60, 9, 32, 3); ctx.fillStyle = mc; ctx.fillRect(60, 9, Math.round(32 * clamp(g.mood)), 3);
  if (!g.started && !g.result && Math.floor(t * 3) % 2) text(ctx, "TAP TO GO!", 48, 20, C.y, 2, "c", C.k);
  if (g.mood > 0.6 && !g.result && Math.floor(t * 6) % 2) text(ctx, "EASY!", 48, 20, C.r, 2, "c", C.k);
  if (rear) {
    ctx.fillStyle = C.w; ctx.fillRect(30, 17, 64, 17); ctx.fillRect(56, 34, 3, 3); ctx.fillStyle = C.k; ctx.fillRect(31, 18, 62, 15);
    ctx.fillStyle = C.w; ctx.fillRect(32, 19, 60, 13);
    text(ctx, "I'M JOINING", 62, 20, C.k, 1, "c"); text(ctx, "A UNION!", 62, 26, C.r, 1, "c");
  }
  // close-up of your crying face slides in after a loss
  if (lost && g.endT > 1.2) {
    const k = clamp((g.endT - 1.2) * 3), px = Math.round(-40 + 40 * k);
    ctx.fillStyle = C.k; ctx.fillRect(px, 38, 40, 58); ctx.fillStyle = C.c; ctx.fillRect(px + 39, 38, 1, 58); ctx.fillRect(px, 38, 40, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(px, 39, 39, 57); ctx.clip();
    drawFolk(ctx, px + 20, 140, { ...DRIVER, arms: "down", sit: false, mood: "cry" }, 3, now);
    ctx.restore();
  }
  if (g.result === "ok") { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, "WINNER!", 48, 38, C.g, 2, "c", C.k); }
  else if (g.result === "lose" && g.endT < 1.2) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, "BEATEN!", 48, 38, C.r, 2, "c", C.k); }
}
function sulkyTap() {
  const g = S && S.g;
  if (!g || g.type !== "sulky" || g.result) return;
  ac();
  g.started = true; g.taps.push(performance.now()); g.whip = 1;
  tone(500 + Math.random() * 100, 0.03, "square", 0.03);
}
function updateSulky(g, dt, now) {
  g.whip = Math.max(0, g.whip - dt * 6);
  if (g.result) { g.endT += dt; g.v = Math.max(0, g.v - dt * 40); if (g.result !== "union") g.d += g.v * dt; if (g.rd < SULKY.len + 60) g.rd += SULKY.vmax * SULKY.rival * dt; return; }
  if (!g.started) return;
  g.taps = g.taps.filter((ts) => now - ts < 1000);
  const rate = g.taps.length, target = SULKY.vmax * Math.min(rate, SULKY.calm) / SULKY.calm;
  g.v += clamp(target - g.v, -SULKY.vmax * dt, SULKY.vmax * SULKY.accel * dt / 2);
  g.d += g.v * dt;
  g.rd += SULKY.vmax * SULKY.rival * (1 + Math.sin(now / 700) * 0.05) * dt;
  g.mood = clamp(g.mood + (rate > SULKY.calm ? (rate - SULKY.calm) * SULKY.moodUp : -SULKY.moodDown) * dt);
  if (g.mood >= 1) { tone(300, 0.2, "sawtooth", 0.06); tone(200, 0.4, "sawtooth", 0.06, 0.2, 120); return endGame("union"); }
  if (g.d >= SULKY.len) return endGame("ok");
  if (g.rd >= SULKY.len) return endGame("lose");
}
GAME.sulky = {
  make: newSulky,
  txt: { go: "RACE THE SULKY FOR THE RULE ▶", title: "WIN THE SULKY RACE", ok: "WINNER! THE HORSE IS DELIGHTED.", again: "RACE AGAIN", label: "A sulky race on the road at night",
    help: () => "Tap to drive the horse on. Faster taps, faster horse. Tap too fast and the mood bar fills: go too far and the horse quits.",
    fail: { lose: ["BEATEN!", "The other sulky won. You're in bits."], union: ["THE HORSE QUIT!", "He's joined a union. You're in bits."] } },
  buttons(acts) { acts.appendChild(btn("HUP! HUP!", "big", sulkyTap)); },
  down() { sulkyTap(); },
  update: updateSulky,
  draw: drawSulky,
};
