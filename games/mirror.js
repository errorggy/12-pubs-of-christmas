// mirror: registered as GAME.mirror; play order is GAMES in index.html. No way to lose: just hold it together.
const MIRROR = { time: 20, rub: 1.4 };
function newMirror() { return { type: "mirror", left: MIRROR.time, rub: 0, result: null }; }
// Draw in portrait pixels (192 grid) on the 96-unit stage.
const hp = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x / 2, y / 2, w / 2, h / 2); };
function tiredFace(ctx, t) {
  const P = PORTRAIT(), cy = P.cy, skin = "#d9a98c", lid = "#c99880";
  for (const ex of [80, 112]) {
    const ey = cy - 6, blink = t % 4.2 < 0.25;
    hp(ctx, ex - 8, ey - 4, 17, blink ? 7 : 4, lid);
    hp(ctx, ex - 7, ey + (blink ? 2 : 0), 15, 1, "#6a4a40");
    if (!blink) { hp(ctx, ex - 6, ey + 1, 2, 1, "#d77"); hp(ctx, ex + 5, ey + 1, 2, 1, "#d77"); }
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
function drawMirrorGame(ctx, g, now) {
  const t = now / 1000, flick = hash(Math.floor(t * 8), 3) < 0.08;
  ctx.fillStyle = flick ? "#3a4038" : "#5d6a5a"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#4d584a"; for (let y = 0; y < 96; y += 6) ctx.fillRect(0, y, 96, 1); for (let x = 0; x < 96; x += 6) ctx.fillRect(x, 0, 1, 96);
  ctx.fillStyle = "#8a7d5a"; ctx.fillRect(4, 2, 88, 74);
  ctx.save(); ctx.beginPath(); ctx.rect(6, 4, 84, 70); ctx.clip();
  ctx.fillStyle = "#2c3330"; ctx.fillRect(6, 4, 84, 70);
  const sway = Math.sin(t * 0.9) * 1.5;
  ctx.save(); ctx.translate(sway, 4);
  drawPortrait(ctx, 0, 0, PORTRAIT().hairCv, true);
  tiredFace(ctx, t);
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
  ctx.fillStyle = "#000a"; ctx.fillRect(66, 86, 28, 9);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 80, 88, C.w, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 34, 96, 13); text(ctx, "STILL GOT IT", 48, 36, C.g, 2, "c", C.k); }
}
GAME.mirror = {
  hires: true,
  make: newMirror,
  txt: { go: "LOOK IN THE MIRROR FOR THE RULE ▶", title: "HOLD IT TOGETHER IN THE MIRROR", ok: "STILL GOT IT!", again: "LOOK AGAIN", label: "A tired man gripping a pub bathroom sink and staring into the mirror",
    help: () => "Stare into the mirror for " + MIRROR.time + " seconds. Tap if your eyes need a rub.",
    fail: {} },
  down() { const g = S.g; if (g.result) return; ac(); g.rub = MIRROR.rub; noise(0.4, 0.03, 900); },
  update(g, dt) {
    g.rub = Math.max(0, g.rub - dt);
    if (g.result) return;
    g.left -= dt;
    if (g.left <= 0) endGame("ok");
  },
  draw: drawMirrorGame,
};
