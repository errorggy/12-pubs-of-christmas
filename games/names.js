// names: registered as GAME.names; play order is GAMES in index.html.
const NAMES = { show: 4, shuffle: 1.4, slots: [18, 48, 78], headY: 40, chipY: 86, drop: 14,
  pool: ["AOIFE", "DECLAN", "NIAMH", "CIARAN", "SINEAD", "ROISIN", "ORLA", "FERGAL", "EOIN", "CLARE", "BARRY", "SEAN"],
  hair: ["#222", "#963", "#fc6", "#c42", "#aaa"], shirt: ["#36f", "#c22", "#2a6", "#a5c", "#f80", "#0aa"] };
function pickN(arr, n) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
function newNames() {
  const names = pickN(NAMES.pool, 3), hair = pickN(NAMES.hair, 3), shirt = pickN(NAMES.shirt, 3), extras = pickN(["glasses", "beard", "bun", "none"], 3);
  const people = names.map((name, i) => ({ name, hair: hair[i], shirt: shirt[i], extra: extras[i], from: i, to: i }));
  const order = pickN([0, 1, 2], 3);
  if (order.every((v, i) => v === i)) order.push(order.shift());
  order.forEach((slot, i) => (people[i].to = slot));
  const chips = pickN(names, 3).map((name, i) => ({ name, x: NAMES.slots[i], y: NAMES.chipY, on: -1, homeX: NAMES.slots[i] }));
  return { type: "names", phase: "show", t: NAMES.show, people, chips, drag: -1, dx: 0, dy: 0, result: null };
}
const personX = (g, p) => g.phase === "show" ? NAMES.slots[p.from] : g.phase === "shuffle" ? lerp(NAMES.slots[p.from], NAMES.slots[p.to], clamp(1 - g.t / NAMES.shuffle)) : NAMES.slots[p.to];
function drawColleague(ctx, x, p, hop) {
  const P = pen(ctx, Math.round(x), NAMES.headY - hop, 2);
  P.r(-6, 9, 12, 14, p.shirt); P.r(-1, 9, 2, 3, "#fff");
  P.r(-4, 0, 8, 9, C.skin);
  P.r(-4, -1, 8, 2, p.hair); P.r(-5, 0, 1, 4, p.hair); P.r(4, 0, 1, 4, p.hair);
  if (p.extra === "bun") P.r(-2, -3, 4, 2, p.hair);
  P.p(-2, 4, C.k); P.p(1, 4, C.k); P.r(-1, 7, 2, 1, "#a44");
  if (p.extra === "glasses") { P.r(-3, 3, 3, 3, "#000"); P.r(1, 3, 3, 3, "#000"); P.p(-2, 4, "#8cf"); P.p(2, 4, "#8cf"); P.p(0, 4, "#000"); }
  if (p.extra === "beard") { P.r(-4, 6, 8, 3, p.hair); P.r(-1, 7, 2, 1, "#a44"); }
}
function chipBox(ctx, name, x, y, col) {
  const w = textW(name) + 4;
  ctx.fillStyle = "#000"; ctx.fillRect(Math.round(x - w / 2) - 1, y - 4, w + 2, 9);
  ctx.fillStyle = col; ctx.fillRect(Math.round(x - w / 2), y - 3, w, 7);
  text(ctx, name, Math.round(x), y - 2, "#000", 1, "c");
}
function drawNames(ctx, g, now) {
  const t = now / 1000, tick = Math.floor(t * 8);
  backdrop(ctx, t);
  ctx.fillStyle = "#3a1d2a"; ctx.fillRect(0, 76, 96, 20);
  ctx.fillStyle = C.gold; for (let x = 2; x < 96; x += 8) ctx.fillRect(x, 13 + ((x / 8) % 2), 2, 2);
  text(ctx, "WORK XMAS PARTY", 48, 4, C.y, 1, "c", C.k);
  g.people.forEach((p) => drawColleague(ctx, personX(g, p), p, g.phase === "shuffle" && tick % 2 ? 1 : 0));
  if (g.phase === "show") {
    g.people.forEach((p) => chipBox(ctx, p.name, NAMES.slots[p.from], NAMES.headY - 8, C.w));
    text(ctx, "REMEMBER! " + Math.ceil(g.t), 48, 86, C.w, 1, "c", C.k);
  }
  if (g.phase === "quiz" || g.result) {
    g.chips.forEach((c, i) => {
      if (i === g.drag) return;
      const right = g.result && g.people.find((p) => p.to === c.on)?.name === c.name;
      chipBox(ctx, c.name, c.x, c.y, g.result ? (right ? C.g : C.r) : C.w);
    });
    if (g.drag >= 0) { const c = g.chips[g.drag]; chipBox(ctx, c.name, c.x, c.y, C.y); }
    if (g.result === "wrong") g.people.forEach((p) => text(ctx, p.name, NAMES.slots[p.to], 72, C.g, 1, "c", C.k));
  }
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 22, 96, 13); text(ctx, g.result === "ok" ? "NAILED IT!" : "AWKWARD!", 48, 24, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateNames(g, dt) {
  if (g.result || g.phase === "quiz") return;
  g.t -= dt;
  if (g.t > 0) return;
  if (g.phase === "show") { g.phase = "shuffle"; g.t = NAMES.shuffle; }
  else { g.phase = "quiz"; tone(800, 0.05, "square", 0.03); }
}
function placeChip(g, i, slot) {
  const c = g.chips[i], other = g.chips.find((o, j) => j !== i && o.on === slot && slot >= 0);
  if (other) { other.on = c.on; other.x = c.on >= 0 ? NAMES.slots[c.on] : c.homeX; other.y = c.on >= 0 ? NAMES.headY - 8 : NAMES.chipY; }
  c.on = slot;
  c.x = slot >= 0 ? NAMES.slots[slot] : c.homeX; c.y = slot >= 0 ? NAMES.headY - 8 : NAMES.chipY;
}
GAME.names = {
  make: newNames,
  txt: { go: "REMEMBER THE NAMES FOR THE RULE ▶", title: "REMEMBER YOUR COLLEAGUES' NAMES", ok: "NAILED IT! NOBODY KNOWS YOU FORGOT.", again: "TRY AGAIN", label: "Three colleagues at the work Christmas party",
    help: () => "Remember the 3 names. When the tags go, drag each name onto the right head.",
    fail: { wrong: ["AWKWARD!", "Wrong name at the work party. Ouch."] } },
  down(e) {
    const g = S.g; if (g.result || g.phase !== "quiz") return;
    const [x, y] = stagePt(e);
    ac();
    const i = g.chips.findIndex((c) => Math.abs(x - c.x) < textW(c.name) / 2 + 4 && Math.abs(y - c.y) < 7);
    if (i < 0) return;
    const c = g.chips[i];
    g.drag = i; g.dx = x - c.x; g.dy = y - c.y; stage.setPointerCapture(e.pointerId);
    tone(700, 0.03, "square", 0.02);
  },
  move(e) {
    const g = S.g; if (g.drag < 0) return;
    const [x, y] = stagePt(e), c = g.chips[g.drag];
    c.x = clamp(x - g.dx, 8, 88); c.y = clamp(Math.round(y - g.dy), 4, 92);
  },
  up() {
    const g = S.g; if (!g || g.drag < 0) return;
    const i = g.drag, c = g.chips[i];
    g.drag = -1;
    const slot = c.y < 74 ? NAMES.slots.findIndex((sx) => Math.abs(sx - c.x) < NAMES.drop) : -1;
    placeChip(g, i, slot);
    tone(slot >= 0 ? 900 : 300, 0.04, "square", 0.03);
    if (g.chips.every((k) => k.on >= 0)) endGame(g.chips.every((k) => g.people.find((p) => p.to === k.on).name === k.name) ? "ok" : "wrong");
  },
  update: updateNames,
  draw: drawNames,
};
