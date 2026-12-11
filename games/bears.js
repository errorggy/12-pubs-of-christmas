// bears: registered as GAME.bears; play order is GAMES in index.html.
const BEARS = { goal: 10, elves: 3, speed: 15, slow: 3, minSpeed: 8, every: 1.3, hitbox: 12, grow: 3 };
const ELF_X = [31, 48, 65], GROUND = 88;
function newBears() {
  return { type: "bears", elves: ELF_X.map((x) => ({ x, alive: true, eatenAt: 0 })), bears: [], shot: 0, sp: Math.max(BEARS.minSpeed, BEARS.speed - BEARS.slow * S.fails),
    hb: easy(BEARS.hitbox, BEARS.grow, 20), next: 0.6, flash: null, result: null };
}
function polarBear(ctx, b, t) {
  const fx = b.dir < 0, f = Math.floor(t * 8 + b.seed) % 2, W = "#f4f8ff", S2 = "#c8d4e8";
  const k = b.hitAt ? Math.min(1, (t - b.hitAt) / 0.6) : 0;
  const P = pen(ctx, Math.round(b.x - b.dir * k * 14), Math.round(GROUND - k * 18 + k * k * 30), 1, fx, k > 0.3);
  if (k >= 1) return;
  P.r(-10, -11, 18, 8, W); P.d(-10, -5, 18, 2, S2); P.p(-11, -10, W);
  for (const [x, ph] of [[-9, 0], [-5, 1], [1, 0], [5, 1]]) P.r(x, -3, 3, (ph === f ? 3 : 2), W);
  P.r(6, -13, 7, 6, W); P.r(7, -15, 2, 2, W); P.p(8, -14, S2);
  P.p(10, -12, C.k); P.r(11, -10, 3, 3, W); P.p(13, -10, C.k);
  if (b.chomp || k > 0) P.r(11, -8, 3, 1, k > 0 ? C.k : C.r);
}
function drawBearGame(ctx, g, now) {
  const t = now / 1000;
  backdrop(ctx, t);
  ctx.fillStyle = "#e8f0ff"; ctx.fillRect(0, GROUND, 96, 96 - GROUND);
  ctx.fillStyle = "#bcd"; for (let x = 0; x < 96; x += 3) ctx.fillRect(x, GROUND + (x % 2), 2, 1);
  for (const e of g.elves) {
    if (e.alive) elf(pen(ctx, e.x, GROUND, 1), { t, mouth: g.bears.some((b) => !b.hitAt && Math.abs(b.x - e.x) < 26) ? "o" : undefined, wide: true });
    else if (t - e.eatenAt < 0.5) { ctx.fillStyle = C.r; for (let i = 0; i < 6; i++) ctx.fillRect(e.x - 4 + hash(i, 7) * 8, GROUND - 14 + hash(i, 8) * 12, 1, 1); }
  }
  for (const b of g.bears) polarBear(ctx, b, t);
  if (g.flash && t - g.flash.t < 0.15) {
    const [x, y] = g.flash.p.map(Math.round);
    ctx.fillStyle = g.flash.hit ? C.y : C.w; ctx.fillRect(x - 3, y, 7, 1); ctx.fillRect(x, y - 3, 1, 7);
  }
  text(ctx, "BEARS " + g.shot + " OF " + BEARS.goal, 3, 3, C.w, 1, "l", C.k);
  for (let i = 0; i < g.elves.length; i++) { ctx.fillStyle = g.elves[i].alive ? C.g : "#333"; ctx.fillRect(84 + i * 4, 3, 3, 5); }
  if (g.result === "ok") { ctx.fillStyle = "#000c"; ctx.fillRect(0, 26, 96, 13); text(ctx, "ELVES SAFE!", 48, 28, C.g, 2, "c", C.k); }
  else if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 26, 96, 13); text(ctx, "ELF DINNER!", 48, 28, C.r, 2, "c", C.k); }
}
function updateBears(g, dt, now) {
  const t = now / 1000;
  g.bears = g.bears.filter((b) => (!b.hitAt || t - b.hitAt < 0.6) && b.x > -30 && b.x < 126);
  if (g.result) return;
  g.next -= dt;
  const live = g.elves.filter((e) => e.alive);
  if (g.next <= 0 && g.shot + g.bears.filter((b) => !b.hitAt && !b.fed).length < BEARS.goal) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    g.bears.push({ x: dir > 0 ? -12 : 108, dir, sp: g.sp * (0.85 + Math.random() * 0.3) + g.shot * 0.6, seed: Math.random() * 8, hitAt: 0, chomp: false });
    g.next = Math.max(0.7, BEARS.every - g.shot * 0.05);
  }
  for (const b of g.bears) {
    if (b.hitAt) continue;
    if (b.fed) { b.x += b.dir * b.sp * 1.5 * dt; continue; }
    const prey = b.dir > 0 ? live[0] : live[live.length - 1];
    b.x += b.dir * b.sp * dt;
    b.chomp = !!prey && Math.abs(b.x + b.dir * 10 - prey.x) < 8 && Math.floor(t * 6) % 2 === 0;
    if (prey && (b.dir > 0 ? b.x + 10 >= prey.x : b.x - 10 <= prey.x)) {
      prey.alive = false; prey.eatenAt = t; b.fed = true; b.chomp = false; b.dir = -b.dir;
      tone(120, 0.3, "sawtooth", 0.06, 0, 60); noise(0.2, 0.15, 500);
      if (!g.elves.some((e) => e.alive)) return endGame("eaten");
      return;
    }
  }
}
function shootBear(e) {
  const g = S.g; if (g.result) return;
  ac();
  const p = stagePt(e), t = performance.now() / 1000;
  const b = g.bears.filter((b) => !b.hitAt && !b.fed).sort((a, c) => Math.abs(a.x - p[0]) - Math.abs(c.x - p[0]))
    .find((b) => Math.abs(b.x + b.dir - p[0]) <= g.hb && Math.abs(GROUND - 8 - p[1]) <= g.hb);
  g.flash = { p, t, hit: !!b };
  noise(0.1, 0.12, 2500, "highpass");
  if (!b) return;
  b.hitAt = t; g.shot++;
  tone(900, 0.06, "square", 0.04, 0, 400);
  if (g.shot >= BEARS.goal) endGame("ok");
}
GAME.bears = {
  make: newBears,
  txt: { go: "SAVE THE ELVES FOR THE RULE ▶", title: "STOP THE POLAR BEARS EATING THE ELVES", ok: "ELVES SAFE!", again: "DEFEND AGAIN", label: "Polar bears coming for three elves",
    help: () => "Tap a polar bear to shoot it. Stop " + BEARS.goal + " bears. If they eat all " + BEARS.elves + " elves, you lose.",
    fail: { eaten: ["ELF DINNER!", "The polar bears ate every elf."] } },
  down: shootBear,
  update: updateBears,
  draw: drawBearGame,
};
