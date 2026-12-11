// boxer: registered as GAME.boxer; play order is GAMES in index.html.
const BOXER = { hp: 16, lives: 3, wind: 0.75, swing: 0.18, dodge: 0.5, dodgeRest: 0.3, punch: 0.3 };
const BOHS_LINES = [
  ["REAL BOHS FAN ME"], ["DALYMOUNT, PAL.", "SINCE BEFORE YOU"], ["BEFORE ANY OF THIS", "KNEECAP NONSENSE"],
  ["FONTAINES DC?", "DON'T START ME"], ["SAOIRSE DON PAKISTAN", "OR WHATEVER YOU SAY"], ["C'MERE TO ME YOU"], ["STATE OF YOU"],
];
const BOHS = { red: "#d0142c", blk: "#151515", navy: "#1c2442", pipe: "#e8e8e8", skin: "#e8b48c", hair: "#3a2a1a", glove: "#e6e6e6" };
function newBoxer() {
  return { type: "boxer", t: 0, hp: BOXER.hp, hits: 0, st: "talk", stT: 1.4, since: 0, line: 0, lineT: 0, say: null, sayT: 0,
    dodge: 0, dodgeRest: 0, punch: 0, flash: 0, hurt: 0, msg: null, endT: 0, result: null };
}
function boxSay(g, lines, d = 1.6) { g.say = lines; g.sayT = d; }
function nextState(g) {
  g.since++;
  const fast = 1 - 0.3 * (1 - g.hp / BOXER.hp);
  if (g.since >= 2 + Math.floor(Math.random() * 2)) { g.since = 0; g.st = "wind"; g.stT = BOXER.wind * fast; tone(300, 0.1, "square", 0.03, 0, 500); return; }
  g.st = Math.random() < 0.55 ? "talk" : "guard";
  g.stT = (g.st === "talk" ? 1.0 + Math.random() * 0.7 : 0.7 + Math.random() * 0.7) * fast;
}
function glove(P, x, y, w, h, c) {
  P.r(x - w / 2, y - h / 2, w, h, c); P.r(x - w / 2, y - h / 2, w, 1, shade(c, 1.15));
  P.r(x - w / 2, y + h / 2 - 2, w, 2, shade(c, 0.7)); P.r(x - w / 2 + 1, y - h / 2 + 2, 2, h / 2, shade(c, 0.85));
}
function bohsGuy(ctx, cx, t, g) {
  const st = g.st, off = st === "off", down = g.result === "ok" ? Math.min(1, (g.t - g.endT) * 1.5) : 0;
  const lean = off ? -6 : 0, hx = (g.hurt > 0 ? Math.round(Math.sin(g.hurt * 40) * 2) : 0) + lean;
  const P = pen(ctx, Math.round(cx), 96 + Math.round(down * 40), 1);
  // tracksuit open over the striped jersey
  P.r(-18, -48, 36, 48, BOHS.blk);
  for (let x = -15; x < 18; x += 6) P.r(x, -48, 3, 48, BOHS.red);
  P.r(-4, -48, 8, 2, C.w); P.r(-2, -46, 4, 2, C.w);
  P.r(-21, -48, 10, 48, BOHS.navy); P.r(11, -48, 10, 48, BOHS.navy);
  P.r(-12, -47, 1, 47, BOHS.pipe); P.r(11, -47, 1, 47, BOHS.pipe);
  P.r(-26, -46, 6, 14, BOHS.navy); P.r(20, -46, 6, 14, BOHS.navy);
  P.r(-25, -45, 1, 12, BOHS.pipe); P.r(24, -45, 1, 12, BOHS.pipe);
  P.ln(-4, -48, 0, -44, C.gold); P.ln(0, -44, 4, -48, C.gold);
  // head
  P.r(-4 + hx, -53, 8, 6, shade(BOHS.skin, 0.85));
  P.r(-8 + hx, -72, 16, 20, BOHS.skin); P.r(-7 + hx, -52, 14, 1, BOHS.skin);
  P.r(-10 + hx, -65, 2, 5, BOHS.skin); P.r(8 + hx, -65, 2, 5, BOHS.skin);
  P.r(-8 + hx, -74, 16, 4, BOHS.hair); P.r(-8 + hx, -70, 1, 4, shade(BOHS.hair, 1.4)); P.r(7 + hx, -70, 1, 4, shade(BOHS.hair, 1.4));
  P.d(-6 + hx, -58, 12, 5, shade(BOHS.skin, 0.75));
  if (g.hurt > 0 || down > 0) { P.ln(-6 + hx, -66, -3 + hx, -63, C.k); P.ln(-6 + hx, -63, -3 + hx, -66, C.k); P.ln(3 + hx, -66, 6 + hx, -63, C.k); P.ln(3 + hx, -63, 6 + hx, -66, C.k); P.r(-7 + hx, -61, 3, 2, "#e06060"); }
  else { P.r(-5 + hx, -64, 3, 1, C.k); P.r(2 + hx, -64, 3, 1, C.k); P.ln(-6 + hx, -67, -2 + hx, -66, C.k); P.ln(5 + hx, -67, 1 + hx, -66, C.k); }
  P.r(-1 + hx, -62, 2, 4, shade(BOHS.skin, 0.8));
  const talking = (st === "talk" || g.sayT > 0) && Math.floor(t * 7) % 2 && !down;
  if (talking) P.r(-3 + hx, -56, 6, 2, "#5a1010"); else P.r(-3 + hx, -56, 6, 1, "#5a1010");
  // arms
  const arm = (sx, sy, gx, gy, w = 8, h = 9) => { P.ln(sx, sy, gx, gy, BOHS.navy, 5); glove(P, gx, gy, w, h, BOHS.glove); };
  if (down) { arm(-22, -40, -26, -10); arm(22, -40, 26, -10); return; }
  if (st === "guard") { arm(-22, -40, -8 + hx, -57); arm(22, -40, 8 + hx, -57); }
  else if (st === "talk") { arm(-22, -40, -24, -14); arm(22, -40, 15, -36 + Math.round(Math.sin(t * 9) * 3)); }
  else if (st === "wind") { const s = Math.round(Math.sin(t * 50)); arm(-22, -40, -9 + hx, -56); arm(22, -40, 30 + s, -60, 10, 11); }
  else if (st === "off") { arm(-22, -40, -28, -16); arm(22, -40, 24, -12); for (let k = 0; k < 3; k++) P.p(10 + k * 3, -78 + ((t * 30 + k * 7) % 10), "#9cf"); }
  else if (st === "swing") arm(-22, -40, -9, -56);
}
function bohsBubble(ctx, lines) {
  const w = Math.max(...lines.map((l) => textW(l))) + 6, h = lines.length * 6 + 3, x = Math.round(48 - w / 2), y = 9;
  ctx.fillStyle = C.w; ctx.fillRect(x, y, w, h); ctx.fillRect(x + 1, y - 1, w - 2, h + 2); ctx.fillRect(46, y + h + 1, 3, 2);
  lines.forEach((l, i) => text(ctx, l, x + 3, y + 2 + i * 6, C.k));
}
function drawBoxerGame(ctx, g, now) {
  const t = now / 1000, ko = g.result === "ko" ? Math.min(1, (g.t - g.endT) / 1.2) : 0;
  ctx.save();
  if (ko) { ctx.translate(48, 60); ctx.rotate(-0.5 * ko); ctx.translate(-48, -60 + 20 * ko); }
  const shake = g.flash > 0 ? (Math.random() - 0.5) * 6 : 0;
  const cx = 48 + (g.dodge > 0 ? 20 : 0) + shake;
  // street outside the pub
  ctx.fillStyle = "#14121c"; ctx.fillRect(-40, -40, 180, 180);
  ctx.fillStyle = "#2a2230"; ctx.fillRect(cx - 80, 20, 160, 56);
  ctx.fillStyle = "#e0a040"; ctx.fillRect(cx - 70, 34, 26, 18); ctx.fillRect(cx + 44, 34, 26, 18);
  ctx.fillStyle = "#6a3a10"; ctx.fillRect(cx - 58, 34, 2, 18); ctx.fillRect(cx + 56, 34, 2, 18);
  ctx.fillStyle = "#3a3040"; ctx.fillRect(-40, 76, 180, 40);
  ctx.fillStyle = "#4a4050"; for (let x = -40; x < 140; x += 10) ctx.fillRect(x + ((cx | 0) % 10), 80, 6, 1);
  bohsGuy(ctx, cx, t, g);
  if (g.st === "wind" && !g.result && Math.floor(t * 8) % 2) text(ctx, "!", cx + 30, 26, C.y, 2, "c", C.k);
  if (g.st === "swing" && !g.result) {
    const p = 1 - g.stT / BOXER.swing, s = Math.round(18 + 34 * p), P = pen(ctx, Math.round(cx - 4), 52, 1);
    glove(P, 0, 0, s, s, BOHS.glove); P.r(-s / 2, s / 2 - 3, s, 3, BOHS.navy);
  }
  // your gloves
  const pp = g.punch > 0 ? Math.sin((1 - g.punch / BOXER.punch) * Math.PI) : 0;
  const P = pen(ctx, 0, 0, 1);
  glove(P, 14 + (g.dodge > 0 ? 8 : 0), 88 - (g.dodge > 0 ? 14 : 0), 18, 16, "#c22");
  glove(P, Math.round(80 - 26 * pp), Math.round(88 - 34 * pp), Math.round(18 - 6 * pp), Math.round(16 - 5 * pp), "#c22");
  ctx.restore();
  if (g.flash > 0) { ctx.fillStyle = `rgba(200,0,0,${(g.flash * 1.2).toFixed(2)})`; ctx.fillRect(0, 0, 96, 96); }
  // HUD
  ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, 96, 8);
  text(ctx, "BOHS", 2, 2, C.w, 1, "l", C.k);
  ctx.fillStyle = "#400"; ctx.fillRect(20, 2, 40, 4); ctx.fillStyle = C.r; ctx.fillRect(20, 2, Math.round(40 * g.hp / BOXER.hp), 4);
  text(ctx, "YOU", 66, 2, C.w, 1, "l", C.k);
  for (let i = 0; i < BOXER.lives; i++) { ctx.fillStyle = i < BOXER.lives - g.hits ? C.g : "#444"; ctx.fillRect(80 + i * 5, 2, 4, 4); }
  const line = g.say || (g.st === "talk" || g.st === "guard" ? BOHS_LINES[g.line % BOHS_LINES.length] : null);
  if (line && !g.result && g.st !== "swing") bohsBubble(ctx, line);
  if (g.msg && now - g.msg[2] < 500 && !g.result) text(ctx, g.msg[0], 48, 64, g.msg[1], 1, "c", C.k);
  if (g.t < 2.5 && !g.result) { text(ctx, "DODGE", 3, 70, C.y, 1, "l", C.k); text(ctx, "PUNCH", 93, 70, C.y, 1, "r", C.k); }
  if (g.result === "ok") { for (let k = 0; k < 4; k++) { const a = t * 4 + k * 1.57; ctx.fillStyle = C.y; ctx.fillRect(Math.round(48 + Math.cos(a) * 12), Math.round(66 + Math.sin(a) * 4), 2, 2); } ctx.fillStyle = "#000c"; ctx.fillRect(0, 84, 96, 12); text(ctx, "KNOCKOUT!", 48, 86, C.g, 1, "c", C.k); }
  if (ko) {
    ctx.fillStyle = `rgba(0,0,0,${(0.75 * ko).toFixed(2)})`; ctx.fillRect(0, 0, 96, 96);
    const n = Math.min(10, 1 + Math.floor((g.t - g.endT) * 1.5));
    text(ctx, String(n), 48, 36, C.w, 3, "c", C.k);
    text(ctx, "STATE OF YOU", 48, 70, C.r, 1, "c", C.k);
  }
}
function updateBoxer(g, dt) {
  g.t += dt; g.flash = Math.max(0, g.flash - dt); g.hurt = Math.max(0, g.hurt - dt); g.punch = Math.max(0, g.punch - dt);
  g.dodge = Math.max(0, g.dodge - dt); if (g.dodge === 0) g.dodgeRest = Math.max(0, g.dodgeRest - dt);
  g.sayT = Math.max(0, g.sayT - dt); if (g.sayT === 0) g.say = null;
  if (g.result) return;
  g.lineT += dt; if (g.lineT > 2.6) { g.lineT = 0; g.line++; }
  g.stT -= dt;
  if (g.stT > 0) return;
  if (g.st === "wind") { g.st = "swing"; g.stT = BOXER.swing; noise(0.12, 0.15, 1500); return; }
  if (g.st === "swing") {
    if (g.dodge > 0) { g.st = "off"; g.stT = 0.9; g.msg = ["DODGED!", C.c, performance.now()]; boxSay(g, ["C'MERE TO ME YOU"]); tone(500, 0.1, "square", 0.03, 0, 700); return; }
    g.hits++; g.flash = 0.45; noise(0.25, 0.35, 300); tone(70, 0.3, "sawtooth", 0.07, 0, 40); boxSay(g, ["STATE OF YOU"]);
    if (g.hits >= BOXER.lives) { g.endT = g.t; endGame("ko"); return; }
  }
  nextState(g);
}
GAME.boxer = {
  make: newBoxer,
  txt: { go: "SQUARE UP FOR THE RULE ▶", title: "BOX THE REAL BOHS FAN", ok: "KNOCKOUT!", again: "GET UP", label: "First-person fist fight with a man in a red and black striped football jersey and a tracksuit",
    help: (g) => "Tap the left side to dodge. Tap the right side to punch. Hit him when his hands are down. Dodge when he winds up. " + BOXER.lives + " hits and you are out.",
    fail: { ko: ["KNOCKED OUT.", "State of you."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    ac();
    if (stagePt(e)[0] < 48) {
      if (g.dodge > 0 || g.dodgeRest > 0) return;
      g.dodge = BOXER.dodge; g.dodgeRest = BOXER.dodgeRest; noise(0.08, 0.08, 2500); return;
    }
    if (g.punch > 0 || g.dodge > 0) return;
    g.punch = BOXER.punch;
    if (g.st === "guard") { g.msg = ["BLOCKED", "#aaa", performance.now()]; tone(160, 0.06, "square", 0.04); return; }
    if (g.st === "swing") return;
    const dmg = g.st === "off" ? 2 : 1;
    g.hp = Math.max(0, g.hp - dmg); g.hurt = 0.3; noise(0.08, 0.3, 900); tone(110, 0.12, "square", 0.06, 0, 60);
    g.msg = dmg > 1 ? ["COUNTER!", C.y, performance.now()] : ["BIFF!", C.w, performance.now()];
    if (g.hp <= 0) { g.endT = g.t; endGame("ok"); }
  },
  update: (g, dt) => updateBoxer(g, dt),
  draw: drawBoxerGame,
};
