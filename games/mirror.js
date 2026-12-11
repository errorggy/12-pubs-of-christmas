// mirror: registered as GAME.mirror; play order is GAMES in index.html.
const MIRROR = { time: 20, rub: 1.0, drain: 0.13, drainStep: 0.025, refill: 0.32 };
const WAKE = ["WAKE UP!", "OI!", "IS HE OK?", "WAKE UP!", "GET HIM WATER"];
function newMirror() { return { type: "mirror", left: MIRROR.time, rub: 0, awake: 1, drain: Math.max(0.06, MIRROR.drain - MIRROR.drainStep * S.fails), outAt: 0, result: null }; }
// Draw in portrait pixels (192 grid) on the 96-unit stage.
const hp = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x / 2, y / 2, w / 2, h / 2); };
function tiredFace(ctx, t, droop) {
  const P = PORTRAIT(), cy = P.cy, skin = "#d9a98c", lid = "#c99880";
  for (const ex of [80, 112]) {
    const ey = cy - 6, blink = t % 4.2 < 0.25, shut = blink ? 7 : 4 + Math.round(droop * 3.5);
    hp(ctx, ex - 8, ey - 4, 17, shut, lid);
    hp(ctx, ex - 7, ey - 4 + shut - 1, 15, 1, "#6a4a40");
    if (shut < 7) { hp(ctx, ex - 6, ey + 1, 2, 1, "#d77"); hp(ctx, ex + 5, ey + 1, 2, 1, "#d77"); }
    hp(ctx, ex - 7, ey + 3, 15, 2, "#a5766a"); hp(ctx, ex - 5, ey + 5, 11, 1, "#b8887a");
  }
  hp(ctx, 76, cy + 21, 41, 13, skin);
  for (let i = 0; i < 70; i++) hp(ctx, 76 + Math.floor(hash(i, 3) * 41), cy + 21 + Math.floor(hash(i, 4) * 13), 1, 1, "#b88a72");
  hp(ctx, 86, cy + 27, 21, 1, "#8a4a48"); hp(ctx, 84, cy + 28, 2, 1, "#8a4a48"); hp(ctx, 107, cy + 28, 2, 1, "#8a4a48");
}
function rubHands(ctx, k) {
  const P = PORTRAIT(), cy = P.cy;
  for (const [ex, s] of [[80, 1], [112, -1]]) {
    const a = k * Math.PI * 8 * s, x = ex - 8 + Math.cos(a) * 3, y = cy - 12 + Math.sin(a) * 2;
    for (let i = 0; i < 70; i += 2) hp(ctx, x + 1 - s * i * 0.45, y + 12 + i, 14, 3, i < 8 ? "#e2ae90" : "#2b2e34");
    hp(ctx, x - 1, y - 1, 18, 16, "#8a5a48");
    hp(ctx, x, y, 16, 14, "#e2ae90"); hp(ctx, x + 2, y + 1, 12, 3, "#f0c4a8");
    for (let k = 0; k < 3; k++) hp(ctx, x + 4 + k * 4, y + 4, 1, 6, "#b8846c");
  }
}
function drawFloorView(ctx, g, now) {
  const t = now / 1000, k = Math.min(1, (now - g.outAt) / 1500);
  ctx.fillStyle = "#1a1410"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#3a332a"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#fff6d0"; ctx.fillRect(42, 40, 12, 6); ctx.fillStyle = "rgba(255,240,200,0.12)"; ctx.fillRect(30, 30, 36, 26);
  // seen from the floor: heads point at the ceiling light, shoulders out to the edges
  if (!g.ring) g.ring = [["#e0b090", "#222", -2.4], ["#c58b6a", "#4a8a3a", -1.25], ["#f0c8a0", "#a5522a", -0.2], ["#8a5a3e", "#2a4a8a", 1.0]].map(([skin, top, a]) => {
    const c = document.createElement("canvas"); c.width = 20; c.height = 30; const P = pen(c.getContext("2d"), 10, 0, 1);
    P.r(-9, 16, 18, 14, top); P.r(-3, 13, 6, 4, shade(skin, 0.75));
    P.r(-5, 2, 10, 12, skin); P.r(-5, 0, 10, 3, "#2a1e14"); P.r(-6, 1, 1, 6, "#2a1e14"); P.r(5, 1, 1, 6, "#2a1e14");
    P.r(-3, 6, 2, 1, C.k); P.r(1, 6, 2, 1, C.k); P.r(-1, 8, 2, 2, shade(skin, 0.8)); P.r(-2, 11, 4, 1, "#622");
    return { c, a };
  });
  for (const f of g.ring) for (const [o, al] of [[0, 1], [Math.sin(t * 2) * 0.05, 0.35]]) {
    const a = f.a + o, r = 16 + k * 4;
    ctx.save(); ctx.globalAlpha = al; ctx.imageSmoothingEnabled = false;
    ctx.translate(48 + Math.cos(a) * r, 43 + Math.sin(a) * r); ctx.rotate(a - Math.PI / 2); ctx.drawImage(f.c, -10, 0, 20, 30);
    ctx.restore();
  }
  if (k > 0.4) for (let i = 0; i < 3; i++) if (Math.floor(t * 1.5 + i) % 3 !== 2) { const w = WAKE[(i + Math.floor(t / 2)) % WAKE.length]; bubble(ctx, Math.max(2, Math.min(90 - textW(w), [4, 34, 58][i])), [12, 70, 30][i], w); }
  const shut = 1 - k * 0.6 + Math.sin(t * 3) * 0.08;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 96, Math.round(48 * shut * 0.6)); ctx.fillRect(0, 96 - Math.round(48 * shut * 0.6), 96, 96);
  ctx.fillStyle = "#000c"; ctx.fillRect(0, 86, 96, 10); text(ctx, "YOU'RE ON THE FLOOR", 48, 88, C.r, 1, "c", C.k);
}
function drawMirrorGame(ctx, g, now) {
  if (g.result === "asleep") return drawFloorView(ctx, g, now);
  const t = now / 1000, flick = hash(Math.floor(t * 8), 3) < 0.08;
  ctx.fillStyle = flick ? "#3a4038" : "#5d6a5a"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#4d584a"; for (let y = 0; y < 96; y += 6) ctx.fillRect(0, y, 96, 1); for (let x = 0; x < 96; x += 6) ctx.fillRect(x, 0, 1, 96);
  ctx.fillStyle = "#8a7d5a"; ctx.fillRect(4, 2, 88, 74);
  ctx.save(); ctx.beginPath(); ctx.rect(6, 4, 84, 70); ctx.clip();
  ctx.fillStyle = "#2c3330"; ctx.fillRect(6, 4, 84, 70);
  const droop = 1 - g.awake, sway = Math.sin(t * 0.9) * (1.5 + droop * 5);
  ctx.save(); ctx.translate(sway, 4);
  drawPortrait(ctx, 0, 0, PORTRAIT().hairCv, true);
  tiredFace(ctx, t, droop);
  if (g.rub > 0) rubHands(ctx, 1 - g.rub / MIRROR.rub);
  ctx.restore();
  ctx.fillStyle = "rgba(220,230,220,0.08)"; ctx.fillRect(6, 4, 84, 70);
  ctx.fillStyle = "rgba(255,255,255,0.12)"; for (let i = 0; i < 5; i++) ctx.fillRect(14 + i * 15, 8 + (i % 3) * 18, 6, 1);
  ctx.restore();
  ctx.fillStyle = flick ? "#555" : "#fff7d0"; ctx.fillRect(40, 0, 16, 2);
  // sink and gripping hands
  ctx.fillStyle = "#e8ecef"; ctx.fillRect(10, 76, 76, 8); ctx.fillStyle = "#c3c9cf"; ctx.fillRect(10, 82, 76, 2); ctx.fillRect(22, 84, 52, 12);
  ctx.fillStyle = "#9aa"; ctx.fillRect(46, 72, 4, 5); ctx.fillRect(46, 72, 8, 2);
  if (g.rub <= 0) for (const hx of [14, 70]) {
    ctx.fillStyle = "#2b2e34"; ctx.fillRect(hx - 2, 66, 14, 10);
    ctx.fillStyle = "#e2ae90"; ctx.fillRect(hx, 74, 12, 5); ctx.fillStyle = "#b8846c"; for (let k = 0; k < 4; k++) ctx.fillRect(hx + 1 + k * 3, 78, 1, 2);
    ctx.fillStyle = "#e2ae90"; for (let k = 0; k < 4; k++) ctx.fillRect(hx + k * 3, 79, 2, 3);
  }
  if (droop > 0.5 && !g.result) { ctx.fillStyle = `rgba(0,0,0,${((droop - 0.5) * 1.4).toFixed(2)})`; ctx.fillRect(0, 0, 96, 96); }
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 86, 92, 9);
  text(ctx, "AWAKE", 4, 88, C.w, 1, "l", C.k);
  ctx.fillStyle = "#333"; ctx.fillRect(26, 88, 40, 5); ctx.fillStyle = g.awake < 0.3 ? C.r : g.awake < 0.6 ? C.y : C.g; ctx.fillRect(26, 88, Math.round(40 * g.awake), 5);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 82, 88, C.w, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 34, 96, 13); text(ctx, "STILL GOT IT", 48, 36, C.g, 2, "c", C.k); }
}
GAME.mirror = {
  hires: true,
  make: newMirror,
  txt: { go: "LOOK IN THE MIRROR FOR THE RULE ▶", title: "HOLD IT TOGETHER IN THE MIRROR", ok: "STILL GOT IT!", again: "LOOK AGAIN", label: "A tired man gripping a pub bathroom sink and staring into the mirror",
    help: () => "Stay awake for " + MIRROR.time + " seconds. Tap to rub your eyes when the AWAKE bar drops.",
    fail: { asleep: ["PASSED OUT!", "You woke up on the floor."] } },
  down() { const g = S.g; if (g.result || g.rub > 0) return; ac(); g.rub = MIRROR.rub; g.awake = Math.min(1, g.awake + MIRROR.refill); noise(0.4, 0.03, 900); },
  update(g, dt) {
    g.rub = Math.max(0, g.rub - dt);
    if (g.result) return;
    g.left -= dt; g.awake -= g.drain * dt * (g.rub > 0 ? 0 : 1);
    if (g.awake <= 0) { g.awake = 0; g.outAt = performance.now(); noise(0.5, 0.3, 200); tone(80, 0.6, "sine", 0.1, 0, 40); endGame("asleep"); }
    else if (g.left <= 0) endGame("ok");
  },
  draw: drawMirrorGame,
};
