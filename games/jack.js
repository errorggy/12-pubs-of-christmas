// jack: registered as GAME.jack; play order is GAMES in index.html.
// Items go on in layer order; an item out of order costs time.
const JACK = { time: 30, penalty: 3, x: 30, y: 94, order: ["thong", "vest", "kandura", "ghutra", "agal"],
  names: { thong: "THONG", vest: "MESH VEST", kandura: "KANDURA", ghutra: "GHUTRA", agal: "AGAL" } };
const JACK_LOOK = { skin: "#f6c9a8", skin2: "#d9a283", hair: "#6b3f1f", hairStyle: "short", top: "#f6c9a8", sleeve: "#f6c9a8", legs: "#f6c9a8", outfit: "skin" };
function newJack() {
  return { type: "jack", left: JACK.time, on: [], items: pickN(JACK.order, 5), drag: null, shake: 0, minus: 0, nope: 0, result: null };
}
const jackSlot = (k) => [76, 18 + k * 15];
function jackLayers(ctx, on, x, y) {
  const P = pen(ctx, Math.round(x), Math.round(y), 2), has = (id) => on.includes(id);
  if (!has("thong") && !has("kandura")) { P.r(-6, -13, 12, 6, "#e8e8f0"); P.r(-6, -13, 12, 1, "#c8c8d8"); P.r(3, -12, 1, 5, "#c8c8d8"); }
  if (has("thong") && !has("kandura")) { P.r(-5, -12, 10, 1, "#111"); P.r(-2, -11, 4, 1, "#111"); P.r(-1, -10, 2, 1, "#111"); }
  if (has("vest") && !has("kandura")) { P.d(-5, -22, 10, 11, "#222"); P.r(-4, -22, 1, 2, "#111"); P.r(3, -22, 1, 2, "#111"); }
  if (has("kandura")) {
    P.r(-6, -22, 12, 21, "#f6f6f2"); P.r(3, -22, 3, 21, "#dedcd4"); P.r(-6, -2, 12, 1, "#cfcdc4");
    P.r(-8, -21, 3, 9, "#f6f6f2"); P.r(5, -21, 3, 9, "#dedcd4"); P.r(-8, -12, 2, 2, C.skin); P.r(6, -12, 2, 2, C.skin2);
    P.r(-2, -22, 4, 1, "#dedcd4"); P.r(0, -21, 1, 6, "#cfcdc4"); P.p(0, -15, "#bbb");
    P.r(-4, -1, 3, 1, "#7a5230"); P.r(1, -1, 3, 1, "#7a5230");
  }
  if (has("ghutra")) {
    P.r(-6, -35, 12, 4, C.w); P.r(-7, -32, 3, 12, C.w); P.r(4, -32, 3, 12, "#e4e4e4"); P.r(-6, -31, 12, 1, "#e4e4e4");
    P.r(-8, -22, 4, 4, C.w); P.r(4, -22, 4, 4, "#e4e4e4");
  }
  if (has("agal")) { P.r(-6, -35, 12, 1, "#111"); P.r(-6, -33, 12, 1, "#111"); P.p(-6, -34, "#111"); P.p(5, -34, "#111"); P.r(5, -33, 1, 3, "#111"); }
}
function jackIcon(ctx, id, x, y) {
  const P = pen(ctx, Math.round(x), Math.round(y));
  if (id === "thong") { P.r(-5, -2, 10, 1, "#111"); P.r(-3, -1, 6, 1, "#111"); P.r(-1, 0, 2, 2, "#111"); P.p(-5, -3, "#f4c"); }
  else if (id === "vest") { P.r(-4, -5, 8, 10, "#333"); P.d(-4, -5, 8, 10, "#777"); P.r(-2, -5, 4, 2, "#123"); }
  else if (id === "kandura") { P.r(-4, -6, 8, 12, "#f6f6f2"); P.r(-6, -5, 2, 5, "#f6f6f2"); P.r(4, -5, 2, 5, "#dedcd4"); P.r(0, -5, 1, 5, "#bbb"); }
  else if (id === "ghutra") { for (let k = 0; k < 7; k++) P.r(-k, -4 + k, k * 2 + 1, 1, k % 2 ? "#e4e4e4" : C.w); }
  else if (id === "agal") { for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; P.p(Math.round(Math.cos(a) * 5), Math.round(Math.sin(a) * 3), "#111"); P.p(Math.round(Math.cos(a) * 5), Math.round(Math.sin(a) * 3) + 2, "#111"); } P.r(4, 2, 1, 4, "#111"); }
}
function drawJack(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  backdrop(ctx, t);
  ctx.fillStyle = "#3a2a4a"; ctx.fillRect(0, 88, 60, 8);
  const sx = JACK.x + (g.shake > 0 ? (Math.floor(g.shake * 30) % 2 ? 2 : -2) : 0);
  const done = g.on.includes("kandura"), mood = g.result === "ok" ? "happy" : g.result ? "cry" : g.nope > 0 ? "shock" : "smile";
  drawFolk(ctx, sx, JACK.y, { ...JACK_LOOK, arms: done ? "none" : "down", mood, hairStyle: g.on.includes("ghutra") ? "none" : "short" }, 2, now);
  jackLayers(ctx, g.on, sx, JACK.y);
  text(ctx, "JACK", JACK.x, 12, C.y, 1, "c", C.k);
  if (g.nope > 0) { ctx.fillStyle = C.w; ctx.fillRect(4, 18, 52, 9); text(ctx, "NOT YET, LAD!", 30, 20, C.r, 1, "c"); }
  g.items.forEach((id, k) => {
    const [x, y] = jackSlot(k);
    ctx.fillStyle = "#123"; ctx.fillRect(x - 16, y - 7, 32, 14); ctx.fillStyle = "#246"; ctx.fillRect(x - 16, y + 6, 32, 1);
    if (!g.on.includes(id) && !(g.drag && g.drag.id === id)) { jackIcon(ctx, id, x - 8, y); text(ctx, JACK.names[id].split(" ").pop().slice(0, 4), x + 7, y - 2, "#9cd", 1, "c"); }
  });
  if (g.drag) jackIcon(ctx, g.drag.id, g.drag.x, g.drag.y);
  if (g.minus > 0) text(ctx, "-" + JACK.penalty + "S", 30, 40 - Math.round((1 - g.minus) * 10), C.r, 2, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 2, 96, 13); text(ctx, g.result === "ok" ? "LOOKING SHARP!" : "TOO SLOW!", 48, 4, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
  else text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 76, 2, g.left < 5 ? C.r : C.w, 1, "c", C.k);
}
function updateJack(g, dt) {
  g.shake = Math.max(0, g.shake - dt); g.minus = Math.max(0, g.minus - dt); g.nope = Math.max(0, g.nope - dt);
  if (g.result) return;
  g.left -= dt;
  if (g.left <= 0) { g.drag = null; endGame("time"); }
}
GAME.jack = {
  make: newJack,
  txt: { go: "DRESS JACK FOR THE RULE ▶", title: "HELP JACK INTO HIS EMIRATI OUTFIT", ok: "LOOKING SHARP, JACK!", again: "DRESS HIM AGAIN", label: "Jack in a towel and a shelf of clothes",
    help: () => "Drag each item onto Jack in the right order: what goes on first? Wrong order costs " + JACK.penalty + "s. Time: " + JACK.time + "s.",
    fail: { time: ["TOO SLOW!", "Jack is still in his towel."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    const k = g.items.findIndex((id, k) => { const [cx, cy] = jackSlot(k); return !g.on.includes(id) && Math.abs(x - cx) <= 16 && Math.abs(y - cy) <= 7; });
    if (k < 0) return;
    ac(); g.drag = { id: g.items[k], x, y }; stage.setPointerCapture(e.pointerId); tone(500, 0.05, "square", 0.03);
  },
  move(e) { const g = S.g; if (g.drag) [g.drag.x, g.drag.y] = stagePt(e); },
  up() {
    const g = S && S.g; if (!g || !g.drag) return;
    const { id, x, y } = g.drag; g.drag = null;
    if (g.result || x > 58 || y < 14) return;
    if (id === JACK.order[g.on.length]) {
      g.on.push(id); tone(880, 0.08, "square", 0.04); tone(1320, 0.12, "square", 0.04, 0.08);
      if (g.on.length === JACK.order.length) endGame("ok");
    } else {
      g.left -= JACK.penalty; g.shake = 0.4; g.minus = 1; g.nope = 1;
      tone(150, 0.25, "sawtooth", 0.05, 0, 80);
    }
  },
  update: updateJack,
  draw: drawJack,
};
