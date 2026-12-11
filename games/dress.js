// dress: registered as GAME.dress; play order is GAMES in index.html.
const DRESS = { time: 20, timeStep: 5, timeMax: 40, decoys: 4, penalty: 3 };
const D_KIT = ["hat", "beard", "coat", "belt", "mitts", "boots"], D_DECOYS = ["shades", "flops", "hawaii", "jersey"];
const D_O = [28, 92]; // Santa's feet on the stage
const D_TARGET = { hat: [[28, 16], 16], beard: [[28, 36], 12], coat: [[28, 52], 18], belt: [[28, 56], 18], mitts: [[[8, 62], [48, 62]], 12], boots: [[28, 86], 14] };
const shelfPos = (k) => [66 + (k % 2) * 19, 23 + Math.floor(k / 2) * 15];
function newDress() {
  const items = [...D_KIT, ...D_DECOYS.slice(0, Math.max(0, DRESS.decoys - S.fails))].sort(() => Math.random() - 0.5);
  return { type: "dress", items, on: new Set(), left: easy(DRESS.time, DRESS.timeStep, DRESS.timeMax), drag: null, shake: 0, minus: 0, result: null };
}
function dressIcon(ctx, id, x, y, s) {
  const P = pen(ctx, Math.round(x), Math.round(y), s), navy = "#124";
  if (id === "hat") { P.r(-5, 3, 10, 2, C.w); P.r(-4, 0, 8, 3, C.r); P.r(-2, -2, 6, 2, C.r); P.r(2, -4, 3, 2, C.r); P.r(4, -5, 2, 2, C.w); }
  if (id === "beard") { P.r(-5, -3, 10, 3, C.w); P.r(-4, 0, 8, 2, C.w); P.r(-2, 2, 4, 2, C.w); P.r(-3, -3, 6, 1, "#ddd"); P.r(-1, -2, 2, 1, C.k); }
  if (id === "coat") { P.r(-4, -4, 8, 9, C.r); P.r(-7, -4, 3, 6, C.r); P.r(4, -4, 3, 6, C.r); P.r(-1, -4, 2, 9, C.w); P.r(-4, 4, 8, 1, C.w); }
  if (id === "belt") { P.r(-6, -1, 12, 3, C.k); P.r(-2, -2, 4, 5, C.gold); P.r(-1, -1, 2, 3, C.k); }
  if (id === "mitts") for (const m of [-6, 2]) { P.r(m, -3, 4, 5, C.w); P.r(m + (m < 0 ? -1 : 4), -1, 1, 2, C.w); P.r(m, 2, 4, 1, "#ccd"); }
  if (id === "boots") for (const m of [-6, 2]) { P.r(m, -4, 3, 6, C.k); P.r(m, 2, 5, 2, C.k); P.r(m, -4, 3, 1, C.w); }
  if (id === "shades") { P.r(-6, -1, 5, 3, C.k); P.r(1, -1, 5, 3, C.k); P.r(-1, -1, 2, 1, C.k); P.p(-5, 0, "#668"); P.p(2, 0, "#668"); }
  if (id === "flops") { P.r(-6, -4, 4, 8, C.y); P.r(2, -4, 4, 8, "#f6a"); P.r(-6, -1, 4, 1, C.g); P.r(2, -1, 4, 1, C.g); P.p(-4, -2, C.g); P.p(4, -2, C.g); }
  if (id === "hawaii" || id === "jersey") {
    const body = id === "hawaii" ? C.orange : "#6cf", arm = id === "hawaii" ? C.orange : navy;
    P.r(-4, -4, 8, 9, body); P.r(-7, -4, 3, 4, arm); P.r(4, -4, 3, 4, arm);
    if (id === "hawaii") { P.p(-3, -2, C.y); P.p(1, 0, C.g); P.p(-2, 2, C.g); P.p(2, -3, C.y); P.p(0, 3, C.y); P.r(-1, -4, 2, 2, C.w); }
    else { P.r(-4, -4, 1, 9, navy); P.r(3, -4, 1, 9, navy); P.r(-2, -2, 2, 2, navy); }
  }
}
function dressSanta(ctx, on, x, y, t) {
  const P = pen(ctx, x, y, 2), LJ = "#eedcc0", LJ2 = "#c9b394", has = (k) => on.has(k);
  P.r(-5, -12, 4, 10, LJ); P.r(1, -12, 4, 10, LJ);
  if (has("boots")) { P.r(-6, -6, 5, 6, C.k); P.r(1, -6, 5, 6, C.k); P.r(-6, -6, 5, 1, C.w); P.r(1, -6, 5, 1, C.w); }
  else { P.r(-6, -2, 5, 2, C.skin); P.r(1, -2, 5, 2, C.skin); }
  if (has("coat")) {
    P.r(-8, -26, 16, 16, C.r); P.d(3, -26, 5, 16, C.dr); P.r(-11, -25, 3, 10, C.r); P.r(8, -25, 3, 10, C.r);
    P.r(-1, -26, 2, 16, C.w); P.r(-8, -11, 16, 2, C.w); P.r(-11, -16, 3, 1, C.w); P.r(8, -16, 3, 1, C.w);
  } else {
    P.r(-7, -26, 14, 15, LJ); P.d(3, -26, 4, 15, LJ2); P.r(-10, -25, 3, 10, LJ); P.r(7, -25, 3, 10, LJ);
    for (const b of [-23, -20, -17]) P.p(0, b, C.r);
  }
  if (has("belt")) { P.r(-8, -18, 16, 2, C.k); P.r(-2, -19, 4, 4, C.gold); P.r(-1, -18, 2, 2, C.k); }
  const hx = has("coat") ? [-11, 8] : [-10, 7];
  for (const h of hx) { if (has("mitts")) P.r(h - 1, -15, 5, 4, C.w); else P.r(h, -15, 3, 3, C.skin); }
  P.r(-4, -34, 8, 8, C.skin); P.p(-5, -31, C.skin); P.p(4, -31, C.skin);
  if (Math.floor(t * 12) % 40 === 0) { P.r(-2, -31, 1, 1, C.skin2); P.r(1, -31, 1, 1, C.skin2); } else { P.p(-2, -31, C.k); P.p(1, -31, C.k); }
  P.p(-3, -29, C.pink); P.p(2, -29, C.pink);
  if (has("beard")) { P.r(-5, -30, 10, 4, C.w); P.r(-4, -26, 8, 2, C.w); P.r(-2, -24, 4, 1, C.w); P.r(-3, -30, 6, 1, "#ddd"); P.r(-1, -29, 2, 1, C.dr); }
  else P.r(-1, -28, 2, 1, C.dr);
  if (has("hat")) { P.r(-5, -36, 10, 2, C.w); P.r(-4, -39, 8, 3, C.r); P.r(-2, -41, 6, 2, C.r); P.r(3, -42, 3, 2, C.r); P.r(6, -43, 2, 2, C.w); }
  else { P.r(-5, -33, 1, 3, "#ccc"); P.r(4, -33, 1, 3, "#ccc"); }
}
function drawDressGame(ctx, g, now) {
  const t = now / 1000;
  backdrop(ctx, t);
  ctx.fillStyle = "#e8f0ff"; ctx.fillRect(0, 90, 56, 6);
  const sx = D_O[0] + (g.shake > 0 ? (Math.floor(g.shake * 30) % 2 ? 2 : -2) : 0);
  dressSanta(ctx, g.on, sx, D_O[1], t);
  g.items.forEach((id, k) => {
    const [x, y] = shelfPos(k);
    ctx.fillStyle = "#123"; ctx.fillRect(x - 9, y - 7, 18, 14); ctx.fillStyle = "#246"; ctx.fillRect(x - 9, y + 6, 18, 1);
    if (!g.on.has(id) && !(g.drag && g.drag.id === id)) dressIcon(ctx, id, x, y, 1);
  });
  if (g.drag) dressIcon(ctx, g.drag.id, g.drag.x, g.drag.y, 2);
  if (g.minus > 0) text(ctx, "-" + DRESS.penalty + "S", 28, 40 - Math.round((1 - g.minus) * 10), C.r, 2, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 2, 96, 13); text(ctx, g.result === "ok" ? "HO HO HO!" : "TOO SLOW!", 48, 4, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
  else text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 75, 4, g.left < 5 ? C.r : C.w, 2, "c", C.k);
}
function updateDress(g, dt) {
  g.shake = Math.max(0, g.shake - dt); g.minus = Math.max(0, g.minus - dt);
  if (g.result) return;
  g.left -= dt;
  if (g.left <= 0) { g.drag = null; endGame("time"); }
}
function dressDown(e) {
  const g = S.g; if (g.result) return;
  const [x, y] = stagePt(e);
  const k = g.items.findIndex((id, k) => { const [cx, cy] = shelfPos(k); return !g.on.has(id) && Math.abs(x - cx) <= 9 && Math.abs(y - cy) <= 7; });
  if (k < 0) return;
  ac(); g.drag = { id: g.items[k], x, y }; stage.setPointerCapture(e.pointerId); tone(500, 0.05, "square", 0.03);
}
function dressDrop() {
  const g = S && S.g; if (!g || g.type !== "dress" || !g.drag) return;
  const { id, x, y } = g.drag; g.drag = null;
  if (g.result) return;
  if (D_KIT.includes(id)) {
    const [pts, r] = D_TARGET[id];
    const hit = (Array.isArray(pts[0]) ? pts : [pts]).some(([px, py]) => Math.hypot(x - px, y - py) <= r);
    if (!hit) return tone(200, 0.08, "square", 0.03);
    g.on.add(id); tone(880, 0.08, "square", 0.04); tone(1320, 0.12, "square", 0.04, 0.08);
    if (D_KIT.every((k) => g.on.has(k))) endGame("ok");
  } else if (x >= 4 && x <= 52 && y >= 4) {
    g.left -= DRESS.penalty; g.shake = 0.4; g.minus = 1; g.items = g.items.filter((k) => k !== id);
    tone(150, 0.25, "sawtooth", 0.05, 0, 80);
  }
}
GAME.dress = {
  make: newDress,
  txt: { go: "DRESS SANTA FOR THE RULE ▶", title: "DRESS SANTA BEFORE THE CLOCK RUNS OUT", ok: "HO HO HO!", again: "DRESS HIM AGAIN", label: "Santa in his long johns and a shelf of clothes",
    help: (g) => "Drag each Santa item onto Santa. Wrong clothes cost " + DRESS.penalty + " seconds. Time: " + g.left + "s",
    fail: { time: ["TOO SLOW!", "Santa caught a chill."] } },
  down: dressDown,
  move(e) { const g = S.g; if (g.drag) [g.drag.x, g.drag.y] = stagePt(e); },
  up: () => dressDrop(),
  update: (g, dt) => updateDress(g, dt),
  draw: drawDressGame,
};
