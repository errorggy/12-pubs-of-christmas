// captcha: registered as GAME.captcha; play order is GAMES in index.html.
// It can never be passed: the code changes the moment the last letter goes in. After `giveUp` seconds it lets you through.
const CAPTCHA = { len: 20, giveUp: 45, tiles: 16, startAt: 8, every: 0.7,
  groups: ["08UOD", "HKMWX4", "2Z", "5S9", "6GC", "7TYI", "BDPR", "EF", "ANR"],
  fails: ["INCORRECT. TRY AGAIN.", "CODE EXPIRED.", "ARE YOU A ROBOT?", "PLEASE TRY AGAIN.", "SUSPICIOUS ACTIVITY.", "NEARLY! NO."] };
// characters that look alike in the 3x5 pixel font
const capLike = (ch) => CAPTCHA.groups.filter((gr) => gr.includes(ch)).join("").replace(new RegExp(ch, "g"), "");
function captchaRound() {
  const groups = pickN(CAPTCHA.groups.filter((gr) => gr.length > 2), 4), tiles = [...new Set(groups.join(""))].slice(0, CAPTCHA.tiles);
  let code = ""; while (code.length < CAPTCHA.len) code += tiles[Math.floor(Math.random() * tiles.length)];
  return { code, tiles: pickN(tiles, tiles.length), changed: 0, nextChange: 0 };
}
function newCaptcha() {
  return { type: "captcha", t: 0, ticked: false, ...captchaRound(), typed: "", tries: 0, msg: "", msgT: 0, seed: Math.random() * 99, spin: 0, result: null };
}
// swap one early character for a look-alike that is also on the tiles
function captchaMutate(g) {
  if (g.changed >= g.typed.length) return false;
  const i = g.changed, opts = [...capLike(g.code[i])].filter((c) => g.tiles.includes(c));
  g.changed++;
  if (!opts.length) return captchaMutate(g);
  g.code = g.code.slice(0, i) + opts[Math.floor(Math.random() * opts.length)] + g.code.slice(i + 1);
  return true;
}
const capTile = (i) => [4 + (i % 4) * 23, 50 + Math.floor(i / 4) * 11];
function drawCaptcha(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  ctx.fillStyle = "#e8eaed"; ctx.fillRect(0, 0, 96, 96);
  if (!g.ticked) {
    P.r(8, 34, 80, 26, "#f9f9f9"); P.r(8, 34, 80, 1, "#ccc"); P.r(8, 59, 80, 1, "#ccc");
    P.r(14, 42, 10, 10, "#fff"); P.r(14, 42, 10, 1, "#999"); P.r(14, 51, 10, 1, "#999"); P.r(14, 42, 1, 10, "#999"); P.r(23, 42, 1, 10, "#999");
    if (g.spin > 0) for (let k = 0; k < 8; k++) { const a = t * 8 + k * 0.785; P.p(19 + Math.round(Math.cos(a) * 3), 47 + Math.round(Math.sin(a) * 3), k < 5 ? "#4285f4" : "#ccc"); }
    text(ctx, "I'M NOT A", 28, 42, "#333", 1, "l"); text(ctx, "ROBOT", 28, 48, "#333", 1, "l");
    P.r(74, 40, 8, 8, "#4a90e2"); P.r(76, 42, 4, 4, "#fff");
    return;
  }
  P.r(2, 2, 92, 10, "#4a90e2"); text(ctx, "TYPE THE LETTERS", 48, 4, C.w, 1, "c");
  // distorted code: warped letters, noise and strike lines
  P.r(4, 14, 88, 22, "#f4f1e8");
  for (let k = 0; k < 70; k++) P.p(4 + Math.floor(hash(k, g.seed) * 88), 14 + Math.floor(hash(k, g.seed + 1) * 22), "#bbb");
  g.code.split("").forEach((ch, i) => {
    const x = 8 + (i % 10) * 8 + Math.round(Math.sin(g.seed + i * 1.7)), y = 15 + Math.floor(i / 10) * 11 + Math.round(Math.sin(t * 2 + i) * 0.8 + Math.cos(g.seed + i));
    text(ctx, ch, x, y, ["#223", "#523", "#235", "#352"][i % 4], 2, "l");
  });
  const wl = pen(ctx, 0, 0); for (let x = 4; x < 92; x += 2) { wl.p(x, Math.round(20 + Math.sin(x * 0.2 + g.seed) * 3), "#334"); wl.p(x, Math.round(31 + Math.cos(x * 0.17 + g.seed) * 3), "#334"); }
  // typed so far
  P.r(4, 38, 88, 9, C.w); P.r(4, 46, 88, 1, "#4a90e2");
  text(ctx, g.typed + (Math.floor(t * 2) % 2 ? "_" : ""), 6, 40, "#222", 1, "l");
  text(ctx, g.typed.length + "/" + CAPTCHA.len, 90, 48, "#888", 1, "r");
  g.tiles.forEach((ch, i) => { const [x, y] = capTile(i); P.r(x, y, 20, 10, "#fff"); P.r(x, y + 9, 20, 1, "#bbb"); text(ctx, ch, x + 10, y + 2, "#333", 1, "c"); });
  if (g.msgT > 0) { P.r(0, 34, 96, 13, "#d93025"); text(ctx, g.msg, 48, 38, C.w, 1, "c"); }
  if (g.result) { P.r(0, 34, 96, 13, "#188038"); text(ctx, "FINE. YOU'RE HUMAN.", 48, 38, C.w, 1, "c"); }
}
function updateCaptcha(g, dt) {
  g.t += dt; g.msgT = Math.max(0, g.msgT - dt); g.spin = Math.max(0, g.spin - dt);
  if (g.spin === 0 && g.ticking) { g.ticking = false; g.ticked = true; }
  if (g.ticked && !g.result && g.msgT === 0 && g.typed.length >= CAPTCHA.startAt && (g.nextChange -= dt) <= 0) { captchaMutate(g); g.nextChange = CAPTCHA.every; }
  if (!g.result && g.t >= CAPTCHA.giveUp && g.msgT === 0) endGame("ok");
}
GAME.captcha = {
  make: newCaptcha,
  txt: { go: "PROVE YOU'RE HUMAN FOR THE RULE ▶", title: "PROVE YOU'RE NOT A ROBOT", ok: "FINE. YOU'RE HUMAN ENOUGH.", again: "TRY AGAIN", label: "A captcha box asking you to type distorted letters",
    help: () => "Tick the box, then tap all " + CAPTCHA.len + " characters in order. Careful: some of them look very alike.", fail: {} },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    ac();
    if (!g.ticked) { if (!g.ticking && x > 10 && x < 30 && y > 38 && y < 56) { g.ticking = true; g.spin = 1.1; tone(700, 0.04, "square", 0.03); } return; }
    if (g.msgT > 0) return;
    const i = g.tiles.findIndex((_, k) => { const [tx, ty] = capTile(k); return x >= tx && x < tx + 20 && y >= ty && y < ty + 10; });
    if (i < 0) return;
    g.typed += g.tiles[i]; tone(900, 0.03, "square", 0.02);
    if (g.typed.length >= CAPTCHA.len) {
      while (g.typed === g.code && captchaMutate(g));
      g.tries++; g.msg = CAPTCHA.fails[(g.tries - 1) % CAPTCHA.fails.length]; g.msgT = 1.4; g.typed = "";
      Object.assign(g, captchaRound()); g.seed = Math.random() * 99;
      tone(180, 0.2, "square", 0.05);
    }
  },
  update: updateCaptcha,
  draw: drawCaptcha,
};
