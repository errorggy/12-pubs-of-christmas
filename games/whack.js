// whack: registered as GAME.whack; play order is GAMES in index.html.
const WHACK = { time: 25, need: 10, up: [0.9, 1.4], gap: [0.25, 0.7], fly: 0.22, cols: [18, 48, 78], rows: [26, 48, 70], from: [48, 100] };
const HECKLES = ["OI!", "WHAT?", "GIS A LIGHT", "HAPPY XMAS", "GO ON SO", "YA SAP"];
const SCRUFFS = [
  { top: "#667", hairStyle: "curly", hair: "#531", beard: true },
  { top: "#3a5", hat: "beanie", hatCol: "#333", hair: "#963", mustache: true },
  { top: "#b33", hairStyle: "long", hair: "#222", beard: true },
  { top: "#555", hat: "cap", hatCol: "#225", hair: "#c42", mustache: true },
];
function newWhack() {
  return { type: "whack", left: WHACK.time, hits: 0, pop: null, wait: 0.6, balls: [], splats: [], result: null };
}
const whackRand = ([a, b]) => lerp(a, b, Math.random());
function drawWhack(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  backdrop(ctx, t);
  // block of flats with balconies
  P.r(4, 12, 88, 84, "#6b5a4a"); P.d(4, 12, 88, 84, "#5e4f40"); P.r(4, 12, 88, 2, "#8a7a6a");
  WHACK.rows.forEach((wy, r) => WHACK.cols.forEach((wx, c) => {
    P.r(wx - 11, wy - 10, 22, 16, "#2a2a30"); P.r(wx - 10, wy - 9, 20, 14, (r + c) % 3 ? "#1a1a24" : "#303040");
    if ((r * 3 + c) % 4 === 1) { P.r(wx - 10, wy - 9, 20, 14, "#ffcc66"); P.d(wx - 10, wy - 9, 20, 14, "#ffe7a8"); }
  }));
  // head and shoulders in the open window
  if (g.pop) {
    const p = g.pop, wx = WHACK.cols[p.c], wy = WHACK.rows[p.r], k = clamp(Math.min(p.t / 0.15, (p.dur - p.t) / 0.15)), rise = Math.round(14 * (p.hit ? clamp(1 - p.hitT * 4) : k));
    ctx.save(); ctx.beginPath(); ctx.rect(wx - 10, wy - 9, 20, 14); ctx.clip();
    const fy = wy + 38 - rise;
    drawFolk(ctx, wx, fy, { ...SCRUFFS[p.who], mood: p.hit ? "shock" : "angry", arms: "down" }, 1, now);
    if (p.hit) { P.r(wx - 4, fy - 30, 8, 5, C.w); P.p(wx - 5, fy - 29, C.w); P.p(wx + 4, fy - 27, C.w); P.p(wx - 2, fy - 24, "#bdf"); }
    ctx.restore();
  }
  // balcony rails in front of the windows
  WHACK.rows.forEach((wy) => { P.r(4, wy + 6, 88, 2, "#9a9a9a"); for (let x = 6; x < 92; x += 4) P.r(x, wy + 8, 1, 4, "#9a9a9a"); P.r(4, wy + 12, 88, 1, "#7a7a7a"); });
  const p = g.pop;
  if (p && !p.hit && p.t > 0.15) { const wx = WHACK.cols[p.c], wy = WHACK.rows[p.r], s = HECKLES[p.say], bx = clamp(wx, textW(s) / 2 + 3, 93 - textW(s) / 2); ctx.fillStyle = C.k; ctx.fillRect(bx - textW(s) / 2 - 3, wy - 20, textW(s) + 6, 9); ctx.fillStyle = C.w; ctx.fillRect(bx - textW(s) / 2 - 2, wy - 19, textW(s) + 4, 7); text(ctx, s, bx, wy - 18, C.k, 1, "c"); }
  for (const s of g.splats) { ctx.fillStyle = C.w; ctx.fillRect(Math.round(s.x) - 2, Math.round(s.y) - 1, 4, 3); ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 2, 2, 5); }
  for (const b of g.balls) {
    const k = clamp(b.k), x = lerp(WHACK.from[0], b.x, k), y = lerp(WHACK.from[1], b.y, k) - Math.sin(k * Math.PI) * 10, r = Math.round(lerp(4, 2, k));
    ctx.fillStyle = C.w; ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), r, r); ctx.fillStyle = "#bdf"; ctx.fillRect(Math.round(x - r / 2), Math.round(y + r / 2) - 1, r, 1);
  }
  ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, 96, 10);
  text(ctx, "HITS " + g.hits + "/" + WHACK.need, 3, 2, C.w, 1, "l", C.k);
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 93, 2, g.left < 5 ? C.r : C.w, 1, "r", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, g.result === "ok" ? "BULLSEYE!" : "TOO SLOW!", 48, 38, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function updateWhack(g, dt) {
  g.splats = g.splats.filter((s) => (s.t -= dt) > 0);
  if (g.result) return;
  g.left -= dt;
  for (const b of g.balls) {
    b.k += dt / WHACK.fly;
    if (b.k >= 1 && !b.done) {
      b.done = true;
      const p = g.pop;
      if (p && !p.hit && p.r === b.r && p.c === b.c) { p.hit = true; p.hitT = 0; g.hits++; tone(1000, 0.06, "square", 0.04); tone(1500, 0.08, "square", 0.04, 0.06); }
      else { g.splats.push({ x: b.x, y: b.y, t: 0.6 }); tone(220, 0.05, "square", 0.03); }
    }
  }
  g.balls = g.balls.filter((b) => !b.done);
  if (g.hits >= WHACK.need) return endGame("ok");
  if (g.left <= 0) return endGame("time");
  if (g.pop) {
    const p = g.pop; p.t += dt; if (p.hit) p.hitT += dt;
    if ((p.hit && p.hitT > 0.35) || (!p.hit && p.t >= p.dur)) { g.pop = null; g.wait = whackRand(WHACK.gap); }
  } else if ((g.wait -= dt) <= 0) {
    let r, c; do { r = Math.floor(Math.random() * 3); c = Math.floor(Math.random() * 3); } while (g.last === r * 3 + c);
    g.last = r * 3 + c;
    g.pop = { r, c, t: 0, dur: whackRand(WHACK.up), who: Math.floor(Math.random() * SCRUFFS.length), say: Math.floor(Math.random() * HECKLES.length), hit: false };
  }
}
GAME.whack = {
  make: newWhack,
  txt: { go: "WHACK A JUNKY FOR THE RULE ▶", title: "WHACK-A-JUNKY", ok: "BULLSEYE! THEY'VE GONE QUIET.", again: "THROW AGAIN", label: "Heads popping out of the windows of a block of flats",
    help: () => "Tap a window when a head pops out to throw a snowball. Hit " + WHACK.need + " in " + WHACK.time + "s.",
    fail: { time: ["TOO SLOW!", "They're still heckling you."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    const c = WHACK.cols.findIndex((wx) => Math.abs(x - wx) <= 12), r = WHACK.rows.findIndex((wy) => y >= wy - 20 && y <= wy + 8);
    if (c < 0 || r < 0) return;
    ac();
    g.balls.push({ r, c, x: WHACK.cols[c], y: WHACK.rows[r] - 3, k: 0 });
    tone(400, 0.04, "triangle", 0.04, 0, 700);
  },
  update: updateWhack,
  draw: drawWhack,
};
