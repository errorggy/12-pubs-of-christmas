// names: registered as GAME.names; play order is GAMES in index.html.
const NAMES = { show: 4, swaps: 7, swap: 0.42, slots: [18, 48, 78], headY: 34, chipY: 86, drop: 14,
  pool: ["AOIFE", "DECLAN", "NIAMH", "CIARAN", "SINEAD", "ROISIN", "ORLA", "FERGAL", "EOIN", "CLARE", "BARRY", "SEAN"],
  hair: ["#222", "#963", "#fc6", "#c42", "#aaa"], shirt: ["#36f", "#c22", "#2a6", "#a5c", "#f80", "#0aa"] };
function pickN(arr, n) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
function newNames() {
  const names = pickN(NAMES.pool, 3), hair = pickN(NAMES.hair, 3), shirt = pickN(NAMES.shirt, 3), styles = pickN(["short", "long", "bun", "bald", "curly"], 3);
  const extras = pickN(["glasses", "beard", "mustache", "none"], 3), outfits = pickN(["shirt", "jumper", "suit", "plain", "dress"], 3);
  const hatAt = Math.random() < 0.5 ? Math.floor(Math.random() * 3) : -1;
  const people = names.map((name, i) => ({ name, from: i, to: i,
    look: { hair: hair[i], top: shirt[i], sleeve: shirt[i], hairStyle: styles[i], outfit: outfits[i], [extras[i]]: true, hat: i === hatAt ? "santa" : null, badge: true } }));
  // shell-game swaps; each person keeps the slot they hold after every swap
  const slot = [0, 1, 2], swaps = [];
  while (swaps.length < NAMES.swaps || slot.every((v, i) => v === i)) {
    let a, b; do { a = Math.floor(Math.random() * 3); b = Math.floor(Math.random() * 3); } while (a === b || (swaps.length && swaps[swaps.length - 1][0] === a && swaps[swaps.length - 1][1] === b));
    swaps.push([a, b]);
    const ia = slot.indexOf(a), ib = slot.indexOf(b); slot[ia] = b; slot[ib] = a;
    people.forEach((p, i) => (p.path ??= [i]).push(slot[i]));
  }
  people.forEach((p, i) => (p.to = slot[i]));
  const chips = pickN(names, 3).map((name, i) => ({ name, x: NAMES.slots[i], y: NAMES.chipY, on: -1, homeX: NAMES.slots[i] }));
  return { type: "names", phase: "show", t: NAMES.show, people, chips, drag: -1, dx: 0, dy: 0, result: null };
}
function personPos(g, p) {
  if (g.phase !== "shuffle") return [NAMES.slots[g.phase === "show" ? p.from : p.to], 0];
  const el = g.shuffleLen - g.t, k = Math.min(p.path.length - 2, Math.floor(el / NAMES.swap)), u = clamp(el / NAMES.swap - k), e = u * u * (3 - 2 * u);
  const s0 = p.path[k], s1 = p.path[k + 1];
  return [lerp(NAMES.slots[s0], NAMES.slots[s1], e), s0 === s1 ? 0 : Math.round(Math.sin(u * Math.PI) * (s1 > s0 ? 8 : -5))];
}
function drawColleague(ctx, x, p, hop, mood, now) {
  drawFolk(ctx, x, 100 - hop, { ...p.look, mood }, 2, now);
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
  ctx.fillStyle = C.gold; for (let x = 2; x < 96; x += 8) ctx.fillRect(x, 13 + ((x / 8) % 2), 2, 2);
  text(ctx, "WORK XMAS PARTY", 48, 4, C.y, 1, "c", C.k);
  const mood = g.result === "ok" ? "happy" : g.result ? "angry" : "smile";
  [...g.people].map((p) => [p, personPos(g, p)]).sort((a, b) => b[1][1] - a[1][1]).forEach(([p, [x, hop]]) => drawColleague(ctx, x, p, hop + (g.phase === "shuffle" && tick % 2 ? 1 : 0), mood, now));
  ctx.fillStyle = "#5a3416"; ctx.fillRect(0, 78, 96, 18); ctx.fillStyle = "#7a4a22"; ctx.fillRect(0, 78, 96, 2);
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
  if (g.phase === "show") { g.phase = "shuffle"; g.t = g.shuffleLen = (g.people[0].path.length - 1) * NAMES.swap; }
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
