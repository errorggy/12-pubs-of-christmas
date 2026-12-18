// hoho: registered as GAME.hoho; no win or lose: touch Santa for `time` seconds, then the rule.
const HOHO = { time: 20 };
const SANTA_LOOK = { top: "#c8102e", sleeve: "#c8102e", legs: "#c8102e", hair: "#f4f4f4", hairStyle: "curly", beard: true, mustache: true, hat: "santa", skin: "#f6c9a8", skin2: "#e0a882" };
function newHoho() { return { type: "hoho", t: 0, touches: 0, jig: 0, blush: 0, says: [], sparks: [], result: null }; }
function drawHoho(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  backdrop(ctx, t);
  P.r(0, 80, 96, 16, "#e8f0ff"); P.d(0, 80, 96, 16, "#cdd8f0");
  // fireplace and tree behind
  P.r(66, 46, 26, 34, "#8a3a2a"); P.d(66, 46, 26, 34, "#a04a36"); P.r(70, 58, 18, 22, "#1a0a06"); P.r(73, 70, 12, 10, "#f80"); P.r(75, 66, 8, 8, C.y);
  for (let k = 0; k < 4; k++) P.r(10 - k * 2, 46 + k * 8, 10 + k * 4, 8, "#1c6a2a"); P.r(14, 78, 4, 4, "#6a3a1a"); P.r(14, 42, 3, 3, C.y);
  const jig = Math.sin(g.jig * 40) * g.jig * 3;
  drawFolk(ctx, 44 + Math.round(jig), 90, { ...SANTA_LOOK, mood: g.jig > 0 ? "happy" : "smile" }, 2, now);
  // belly and belt over the jumper
  P.r(32 + Math.round(jig), 62, 24, 4, "#222"); P.r(41 + Math.round(jig), 61, 6, 6, C.gold); P.r(43 + Math.round(jig), 63, 2, 2, "#222");
  if (g.blush > 0) { ctx.fillStyle = `rgba(255,60,80,${(0.6 * g.blush).toFixed(2)})`; ctx.fillRect(36 + Math.round(jig), 38, 4, 2); ctx.fillRect(48 + Math.round(jig), 38, 4, 2); }
  for (const s of g.sparks) { ctx.fillStyle = [C.y, C.w, C.r, C.g][s.c]; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1 + (s.c % 2), 1 + (s.c % 2)); }
  for (const s of g.says) text(ctx, s.txt, Math.round(s.x), Math.round(s.y), s.c, 1, "c", C.k);
  ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, 96, 9);
  text(ctx, "TOUCHES " + g.touches, 2, 2, C.w, 1, "l", C.k);
  text(ctx, Math.ceil(Math.max(0, HOHO.time - g.t)) + "S", 94, 2, C.w, 1, "r", C.k);
  if (g.t < 3 && Math.floor(t * 3) % 2) text(ctx, "TOUCH SANTA!", 48, 12, C.y, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, "MERRY CHRISTMAS!", 48, 40, C.g, 1, "c", C.k); }
}
function updateHoho(g, dt) {
  g.t += dt; g.jig = Math.max(0, g.jig - dt * 1.5); g.blush = Math.max(0, g.blush - dt * 0.3);
  for (const s of g.says) { s.y -= dt * 10; s.life -= dt; }
  g.says = g.says.filter((s) => s.life > 0);
  for (const s of g.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; s.life -= dt; }
  g.sparks = g.sparks.filter((s) => s.life > 0);
  if (!g.result && g.t >= HOHO.time) endGame("ok");
}
GAME.hoho = {
  make: newHoho,
  txt: { go: "VISIT SANTA FOR THE RULE ▶", title: "TOUCH SANTA", ok: "MERRY CHRISTMAS!", again: "AGAIN", label: "Santa by the fireplace",
    help: () => "No game. Touch Santa as much as you like for " + HOHO.time + " seconds.", fail: {} },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    ac();
    g.touches++; g.jig = 0.5; g.blush = Math.min(1, g.blush + 0.25);
    g.says.push({ txt: ["HO HO HO!", "HO HO!", "OOH!", "MERRY XMAS!", "HEE HEE!"][g.touches % 5], x: clamp(x, 20, 76), y: Math.max(14, y - 8), c: [C.w, C.y, C.g][g.touches % 3], life: 1 });
    for (let k = 0; k < 8; k++) g.sparks.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 30, c: k % 4, life: 0.8 });
    tone(330 + (g.touches % 4) * 110, 0.08, "triangle", 0.05); tone(260, 0.08, "triangle", 0.05, 0.1);
  },
  update: updateHoho,
  draw: drawHoho,
};
