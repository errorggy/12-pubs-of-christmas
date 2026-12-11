// vomit: registered as GAME.vomit; play order is GAMES in index.html.
const VOMIT = { goal: 6, strikes: 3, speed: 55, faster: 8, zone: 10, zoneStep: 3, top: 14, bottom: 80 };
const CHAT = ["SO ANYWAY", "MY CRYPTO...", "LISTEN THO", "YOU OK?", "AND THEN HE", "MORTGAGE..."];
function newVomit() {
  const g = { type: "vomit", lvl: VOMIT.bottom - 2, dir: -1, sp: VOMIT.speed, n: 0, strikes: 0, zone: easy(VOMIT.zone, VOMIT.zoneStep, 22), zy: 0, rest: 1.2,
    say: null, spew: 0, drops: [], result: null };
  moveZone(g); return g;
}
function moveZone(g) { g.zy = Math.round(VOMIT.top + 4 + Math.random() * (VOMIT.bottom - VOMIT.top - 8 - g.zone)); }
const zoneTop = (g) => g.zy;
function chatPerson(ctx, x, flip, o) {
  const P = pen(ctx, x, 84, 1, flip), t = o.t;
  P.r(-4, -14, 3, 13, "#333"); P.r(1, -14, 3, 13, "#333"); P.r(-5, -1, 4, 1, C.k); P.r(1, -1, 5, 1, C.k);
  P.r(-6, -36, 12, 23, o.top); P.r(-6, -36, 12, 2, shade(o.top, 0.8)); P.ln(4, -32, 8, -22, o.top, 2); P.r(8, -22, 2, 3, C.skin);
  P.r(-4, -46, 9, 10, o.skin); P.r(-4, -48, 9, 3, o.hair); P.r(-5, -47, 2, 6, o.hair);
  P.p(2, -43, C.k); P.p(4, -42, o.skin);
  if (o.puff) { P.r(3, -40, 3, 2, shade(o.skin, 0.85)); P.r(2, -39, 2, 1, C.k); }
  else if (o.shock) { P.r(2, -40, 2, 2, C.k); P.r(1, -45, 3, 1, C.k); }
  else if (o.talk && Math.floor(t * 6) % 2) P.r(2, -40, 3, 2, "#622"); else P.r(2, -39, 3, 1, "#622");
}
function drawVomitGame(ctx, g, now) {
  const t = now / 1000;
  ctx.fillStyle = "#2a1a14"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = "#3b2618"; for (let x = 0; x < 96; x += 8) ctx.fillRect(x, 0, 1, 84);
  ctx.fillStyle = "#5b3a22"; ctx.fillRect(0, 52, 96, 3);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = [C.r, C.g, C.y, C.c][k % 4]; ctx.fillRect(10 + k * 15, 6, 2, 2); }
  ctx.fillStyle = "#4a3426"; ctx.fillRect(0, 84, 96, 12);
  const sick = Math.min(1, g.strikes / VOMIT.strikes + 0.15);
  const skin = `rgb(${Math.round(252 - 110 * sick)},${Math.round(204 - 10 * sick)},${Math.round(153 - 50 * sick)})`;
  const near = !g.result && g.strikes > 0 && g.lvl < VOMIT.top + 14;
  chatPerson(ctx, 30, false, { t, top: C.r, hair: C.brown, skin, puff: near || g.spew > 0 });
  const hit = g.drops.filter((d) => d.stuck).length;
  chatPerson(ctx, 68, true, { t, top: "#3a6ea5", hair: "#222", skin: "#e0b090", talk: !g.result, shock: g.result === "vomit" });
  for (const d of g.drops) { ctx.fillStyle = d.c; ctx.fillRect(Math.round(d.x), Math.round(d.y), 3, 2); }
  if (!g.result && Math.floor(t / 2) % 2 === 0) { const w = CHAT[Math.floor(t / 4) % CHAT.length]; bubble(ctx, Math.min(60, 88 - textW(w)), 22, w); }
  if (hit > 20) text(ctx, "SPLASH!", 72, 26, C.g, 1, "c", C.k);
  // throat gauge
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 10, 12, 74);
  ctx.fillStyle = "#422"; ctx.fillRect(5, VOMIT.top, 6, VOMIT.bottom - VOMIT.top);
  ctx.fillStyle = C.w; ctx.fillRect(3, VOMIT.top - 2, 10, 2); ctx.fillRect(3, VOMIT.bottom, 10, 2);
  ctx.fillStyle = "#1c6a2a"; ctx.fillRect(4, zoneTop(g), 8, g.zone); ctx.fillStyle = C.g; ctx.fillRect(4, zoneTop(g), 8, 1); ctx.fillRect(4, zoneTop(g) + g.zone - 1, 8, 1);
  ctx.fillStyle = "#9c3"; ctx.fillRect(5, Math.round(g.lvl) - 2, 6, 4); ctx.fillStyle = "#cf5"; ctx.fillRect(6, Math.round(g.lvl) - 2, 2, 1);
  text(ctx, "GULP", 8, 86 - 1, C.w, 1, "c", C.k);
  text(ctx, g.n + " OF " + VOMIT.goal, 32, 2, C.w, 1, "l", C.k);
  for (let i = 0; i < VOMIT.strikes; i++) { ctx.fillStyle = i < g.strikes ? C.r : "#444"; ctx.fillRect(74 + i * 6, 2, 4, 4); }
  if (g.say && now - g.say[2] < 600 && !g.result) text(ctx, g.say[0], 48, 66, g.say[1], 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(16, 86, 80, 10); text(ctx, g.result === "ok" ? "HELD IT!" : "BLEURGH!", 56, 87, g.result === "ok" ? C.g : C.r, 1, "c", C.k); }
}
function spew(g) {
  g.spew = 1.2; noise(1, 0.25, 400); tone(140, 0.8, "sawtooth", 0.05, 0, 70);
  for (let i = 0; i < 220; i++) g.drops.push({ x: 36, y: 44, vx: 40 + Math.random() * 50, vy: -45 + Math.random() * 45, wait: i * 0.008, c: ["#9c3", "#bd4", "#7a2", "#cc6"][i % 4], stuck: false });
}
function updateVomit(g, dt) {
  g.spew = Math.max(0, g.spew - dt);
  for (const d of g.drops) {
    if (d.stuck) continue;
    if (d.wait > 0) { d.wait -= dt; continue; }
    d.vy += 140 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.x > 61 && d.x < 77 && d.y > 20) d.stuck = true;
    if (d.y > 84) { d.y = 84; d.stuck = true; }
  }
  if (g.result) return;
  if (g.rest > 0) { g.rest -= dt; return; }
  g.lvl += g.dir * g.sp * dt;
  if (g.lvl <= VOMIT.top) { g.lvl = VOMIT.top; g.dir = 1; }
  if (g.lvl >= VOMIT.bottom - 2) { g.lvl = VOMIT.bottom - 2; g.dir = -1; }
}
GAME.vomit = {
  make: newVomit,
  txt: { go: "KEEP IT DOWN FOR THE RULE ▶", title: "DON'T GET SICK ON THEM", ok: "HELD IT!", again: "TRY AGAIN", label: "Two people chatting while one tries not to be sick",
    help: (g) => "The sick bounces between the two bars. Tap when it is in the green zone to swallow it. Swallow " + VOMIT.goal + " times. " + VOMIT.strikes + " misses and it comes up.",
    fail: { vomit: ["BLEURGH!", "All over them. Lovely."] } },
  down() {
    const g = S.g; if (g.result || g.rest > 0) return;
    ac();
    const z = zoneTop(g);
    if (g.lvl >= z - 1 && g.lvl <= z + g.zone + 1) {
      g.n++; g.sp += VOMIT.faster; g.rest = 0.4; moveZone(g); g.say = ["GULP!", C.g, performance.now()];
      tone(220, 0.15, "square", 0.05, 0, 120);
      if (g.n >= VOMIT.goal) endGame("ok");
    } else {
      g.strikes++; g.say = ["MISSED!", C.r, performance.now()]; tone(180, 0.2, "sawtooth", 0.04, 0, 140);
      if (g.strikes >= VOMIT.strikes) { spew(g); endGame("vomit"); }
    }
  },
  update: (g, dt) => updateVomit(g, dt),
  draw: drawVomitGame,
};
