// cpr: registered as GAME.cpr; play order is GAMES in index.html.
const CPR = { goal: 30, lo: 100, hi: 120, widen: 10, time: 25, timeStep: 5, timeMax: 40 };
function newCpr() {
  const w = CPR.widen * S.fails;
  return { type: "cpr", lo: CPR.lo - w, hi: CPR.hi + w, left: easy(CPR.time, CPR.timeStep, CPR.timeMax), started: false, last: 0, bpm: 0, n: 0, press: 0, cry: 0, say: null, result: null, winAt: 0 };
}
function cprTap() {
  const g = S.g; if (g.result) return;
  ac();
  const now = performance.now();
  if (g.last) {
    g.bpm = Math.round(60000 / (now - g.last));
    if (g.bpm > g.hi) g.say = ["TOO FAST!", C.r, now];
    else if (g.bpm < g.lo) g.say = ["TOO SLOW!", C.c, now];
    else { g.n++; g.say = null; }
  }
  g.started = true; g.last = now; g.press = 0.12; g.cry = 0.7;
  tone(90, 0.08, "square", 0.08, 0, 50);
  if (Math.random() < 0.5) tone(700, 0.35, "triangle", 0.025, 0.05, 420);
  if (g.n >= CPR.goal) { g.winAt = now; endGame("ok"); }
}
function updateCpr(g, dt) {
  g.press = Math.max(0, g.press - dt); g.cry = Math.max(0, g.cry - dt);
  if (g.result || !g.started) return;
  g.left -= dt;
  if (g.left <= 0) endGame("time");
}
function drawCprGame(ctx, g, now) {
  const t = now / 1000, ok = g.result === "ok", flash = Math.floor(t * 5) % 2;
  backdrop(ctx, t);
  ctx.fillStyle = "#e8f0ff"; ctx.fillRect(0, 66, 96, 30);
  ctx.fillStyle = "#9ab"; for (let x = 0; x < 96; x += 2) { ctx.fillRect(x, 69 + ((x / 24) | 0), 2, 1); ctx.fillRect(x, 74 + ((x / 24) | 0), 2, 1); }
  const sx = 96 - ((t * 14) % 140);
  const SP = pen(ctx, Math.round(sx), 16, 1);
  SP.r(0, 0, 8, 3, C.r); SP.r(0, 3, 9, 1, C.gold); SP.p(9, 2, C.gold); SP.r(2, -2, 3, 2, C.r); SP.p(3, -3, C.w);
  SP.ln(-1, 1, -5, 1, C.brown); SP.r(-9, 0, 4, 2, C.brown); SP.p(-9, -1, C.brown); SP.p(-10, 0, flash ? C.r : "#f66");
  // ambulance
  const A = pen(ctx, 78, 64, 1);
  A.r(0, -16, 22, 14, C.w); A.r(0, -9, 22, 2, C.r); A.r(2, -14, 5, 4, "#8ab"); A.r(10, -14, 1, 5, C.r); A.r(8, -12, 5, 1, C.r);
  A.r(0, -18, 5, 2, flash ? C.r : "#400"); A.r(5, -18, 5, 2, flash ? "#004" : C.b);
  A.r(3, -2, 4, 3, C.k); A.r(15, -2, 4, 3, C.k);
  const P = pen(ctx, 0, 0, 1), dip = g.press > 0 ? 1 : 0, up = ok ? Math.min(1, (now - g.winAt) / 500) : 0;
  // rescuer, kneeling behind the child
  const rx = 46, ry = 56 + (ok ? 0 : dip * 2), hv = "#cf3";
  P.r(rx - 4, ry, 10, 18, hv); P.d(rx + 2, ry, 4, 18, "#9b2"); P.r(rx - 4, ry + 8, 10, 2, "#ccd");
  P.circ(rx + (ok ? 1 : -1), ry - 5, 4, C.skin); P.r(rx - 4 + (ok ? 1 : -1), ry - 10, 9, 3, C.dbrown);
  P.p(rx - 3 + (ok ? 3 : 0), ry - 6, C.k);
  if (ok) { P.ln(rx + 5, ry + 2, rx + 9, ry - 6, hv, 2); P.r(rx + 9, ry - 8, 2, 2, C.skin); }
  else { P.ln(rx - 3, ry + 2, 40, 72 + dip, hv, 2); P.ln(rx + 1, ry + 2, 41, 72 + dip, "#9b2", 2); P.r(38, 72 + dip, 6, 3, C.skin); }
  // child
  P.r(48, 76, 14, 4, "#36c"); P.r(62, 75, 3, 5, C.k);
  if (up < 1) {
    P.r(30, 74 + dip, 18, 7 - dip, C.g); P.d(30, 79, 18, 2, C.dg);
    P.circ(26, 77, 4, C.skin); P.r(22, 74, 3, 6, C.brown); P.r(20, 73, 3, 8, C.r); P.p(19, 77, C.w);
    P.r(25, 75, 2, 1, C.skin2); P.r(28, 78, 2, 1, C.dr);
  } else {
    P.r(30, 64, 8, 16, C.g); P.d(34, 64, 4, 16, C.dg);
    P.circ(34, 59, 4, C.skin); P.r(30, 53, 9, 3, C.r); P.p(39, 52, C.w); P.r(30, 56, 2, 4, C.brown);
    P.p(33, 58, C.k); P.p(36, 58, C.k); P.r(33, 61, 3, 1, C.dr); P.p(32, 60, C.pink); P.p(37, 60, C.pink);
    P.ln(30, 66, 24, 60, C.g, 2); P.r(22, 58, 2, 2, C.skin);
    P.r(38, 76, 10, 4, "#36c");
  }
  // mother
  const mb = g.cry > 0 && Math.floor(t * 10) % 2 ? 1 : 0, mx = 72, my = 84;
  P.r(mx - 5, my - 2, 12, 3, "#636"); P.r(mx - 5, my - 18 + mb, 10, 16, C.m); P.d(mx, my - 18 + mb, 5, 16, "#a0a");
  P.r(mx - 6, my - 28 + mb, 12, 12, C.brown);
  P.circ(mx, my - 23 + mb, 4, C.skin);
  if (ok) {
    P.p(mx - 2, my - 24, C.k); P.p(mx + 1, my - 24, C.k); P.r(mx - 1, my - 21, 3, 1, C.dr);
    P.ln(mx - 5, my - 14, mx - 10, my - 22, C.m, 2); P.ln(mx + 4, my - 14, mx + 9, my - 22, C.m, 2);
    for (let i = 0; i < 3; i++) { const hy = my - 32 - ((t * 10 + i * 6) % 18); P.r(mx - 6 + i * 6, hy, 2, 1, C.r); P.r(mx - 7 + i * 6, hy - 1, 1, 1, C.r); P.r(mx - 4 + i * 6, hy - 1, 1, 1, C.r); }
  } else {
    P.r(mx - 2, my - 24 + mb, 2, 1, C.k); P.r(mx + 1, my - 24 + mb, 2, 1, C.k); P.r(mx - 1, my - 21 + mb, 3, 2, C.dr);
    P.ln(mx - 5, my - 14 + mb, mx - 3, my - 21 + mb, C.m, 2); P.ln(mx + 4, my - 14 + mb, mx + 3, my - 21 + mb, C.m, 2);
    const n = g.cry > 0 ? 4 : 1;
    for (let i = 0; i < n; i++) { const ty = (t * 30 + i * 7) % 12; P.p(mx - 3 - (i % 2), my - 23 + ty, C.c); P.p(mx + 3 + (i % 2), my - 23 + ((ty + 5) % 12), C.c); }
    if (g.cry > 0) text(ctx, "WAAH!", mx + 4, my - 40 + mb, C.c, 1, "c", C.k);
  }
  // emergency light wash
  ctx.fillStyle = flash ? "rgba(255,0,0,0.13)" : "rgba(40,80,255,0.15)"; ctx.fillRect(0, 0, 96, 96);
  // hud
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 2, 52, 14);
  text(ctx, "PULSE", 4, 4, C.w, 1, "l", C.k);
  ctx.fillStyle = "#333"; ctx.fillRect(26, 4, 26, 5); ctx.fillStyle = C.g; ctx.fillRect(26, 4, Math.round(26 * Math.min(1, g.n / CPR.goal)), 5);
  const inRange = g.bpm >= g.lo && g.bpm <= g.hi;
  text(ctx, (g.bpm || "--") + " BPM", 4, 10, !g.bpm ? C.grey : inRange ? C.g : C.r, 1, "l", C.k);
  const beat = (now % (60000 / 110)) < 120;
  ctx.fillStyle = beat ? C.r : "#600"; ctx.fillRect(46, 10, 2, 2); ctx.fillRect(49, 10, 2, 2); ctx.fillRect(46, 11, 5, 2); ctx.fillRect(47, 13, 3, 1); ctx.fillRect(48, 14, 1, 1);
  if (!g.result) text(ctx, (g.started ? Math.ceil(Math.max(0, g.left)) : Math.round(g.left)) + "S", 84, 4, g.left < 6 ? C.r : C.w, 2, "c", C.k);
  if (!g.started && !g.result && Math.floor(t * 3) % 2) text(ctx, "TAP THE CHEST!", 48, 30, C.y, 1, "c", C.k);
  if (g.say && now - g.say[2] < 500 && !g.result) text(ctx, g.say[0], 48, 30, g.say[1], 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 26, 96, 13); text(ctx, ok ? "BREATHING!" : "TOO LATE!", 48, 28, ok ? C.g : C.r, 2, "c", C.k); }
}
GAME.cpr = {
  make: newCpr,
  txt: { go: "DO CPR FOR THE RULE ▶", title: "SANTA'S SLEIGH HIT A CHILD. DO CPR!", ok: "BREATHING!", again: "TRY AGAIN", label: "A child hit by Santa's sleigh, a crying mother and an ambulance",
    help: (g) => "Tap the picture to push on the chest. Keep to " + g.lo + "–" + g.hi + " per minute (Stayin' Alive). " + CPR.goal + " good pushes in " + g.left + "s.",
    fail: { time: ["TOO LATE!", "The paramedics took over."] } },
  down: () => cprTap(),
  update: (g, dt) => updateCpr(g, dt),
  draw: drawCprGame,
};
