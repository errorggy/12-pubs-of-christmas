// farts: registered as GAME.farts; play order is GAMES in index.html.
// A fart is covered when a punter is passing behind you; uncovered ones raise suspicion, and full suspicion turns your friend into a union horse.
const FARTS = { need: 5, gap: [0.8, 2.2], speed: 26, cover: [6, 50], fill: 0.13, min: 0.15, sus: 0.4, cool: 0.04, me: 22, them: 74 };
const FART_CHAT = [["SO ANYWAY..."], ["AND THEN SHE SAYS"], ["ARE YOU LISTENING?"], ["MAD ISN'T IT"], ["ANYWAY, LOOK"]];
const ME_LOOK = { top: C.g, outfit: "jumper", hat: "santa", hair: "#963", legs: "#36c" };
const PAL_LOOK = { top: "#a5c", sleeve: "#a5c", hairStyle: "long", hair: "#c42", legs: "#223", glasses: true };
const PUNTERS = [
  { top: C.b, hairStyle: "short", hair: "#222" }, { top: C.orange, hairStyle: "bald", hair: "#555", beard: true },
  { top: "#0aa", hat: "beanie", hatCol: C.r, hair: "#963" }, { top: C.y, hairStyle: "bun", hair: "#fc6", outfit: "dress", legs: "#222" },
  { top: "#666", outfit: "suit", hairStyle: "slick", hair: "#531" },
];
function newFarts() {
  return { type: "farts", t: 0, p: 0.3, sus: 0, done: 0, walkers: [], wait: 0.5, puffs: [], say: null, sayT: 0, blame: -1, line: 0, endT: 0, result: null };
}
const coveredBy = (g) => g.walkers.findIndex((w) => w.x >= FARTS.cover[0] && w.x <= FARTS.cover[1]);
function drawFarts(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0);
  // pub interior: back bar with bottles, warm lights
  ctx.fillStyle = "#2a160c"; ctx.fillRect(0, 0, 96, 96);
  P.r(0, 14, 96, 30, "#3b2414"); for (let x = 4; x < 96; x += 7) { P.r(x, 20, 3, 8, ["#2a6", "#a52", "#dd6", "#6ad"][(x / 7) % 4 | 0]); P.r(x + 1, 18, 1, 2, "#999"); P.r(x, 33, 3, 8, ["#a52", "#2a6", "#6ad", "#dd6"][(x / 7) % 4 | 0]); P.r(x + 1, 31, 1, 2, "#999"); }
  P.r(0, 29, 96, 2, "#6a3a1a"); P.r(0, 42, 96, 2, "#6a3a1a");
  for (let x = 10; x < 96; x += 24) { P.r(x, 4, 4, 3, "#ffcc66"); P.r(x + 1, 0, 2, 4, "#555"); }
  P.r(0, 44, 96, 52, "#4a2a1a"); P.d(0, 44, 96, 52, "#55301e");
  // punters walking behind
  for (const w of g.walkers) drawFolk(ctx, w.x, 70, { ...PUNTERS[w.who], step: Math.floor(t * 6 + w.x) % 2, mood: g.blame === w.id ? "shock" : "smile" }, 1, now);
  const horse = g.result === "caught", hk = horse ? clamp(g.endT / 0.6) : 0;
  drawFolk(ctx, FARTS.me, 104, { ...ME_LOOK, mood: horse ? "cry" : g.result === "ok" ? "happy" : g.sus > 0.6 ? "shock" : "smile" }, 2, now);
  if (hk < 1) drawFolk(ctx, FARTS.them, 104, { ...PAL_LOOK, mood: g.sus > 0.5 ? "angry" : "smile" }, 2, now);
  if (hk > 0.4) drawHorse(ctx, FARTS.them - 12, 98, 0, "#8a4a1a", true, 2);
  if (horse && hk < 1) { ctx.fillStyle = `rgba(255,255,255,${(1 - Math.abs(hk - 0.5) * 2).toFixed(2)})`; ctx.fillRect(FARTS.them - 22, 10, 44, 86); }
  // fart clouds
  for (const f of g.puffs) { const k = f.t; ctx.fillStyle = `rgba(150,200,80,${(0.7 * (1 - k)).toFixed(2)})`; for (let j = 0; j < 5; j++) ctx.fillRect(Math.round(f.x - 8 + j * 4 - k * 6 + Math.sin(j + k * 6) * 2), Math.round(f.y - k * 18 - (j % 2) * 3), 5, 4); if (k < 0.4) text(ctx, "PFFT", f.x + 4, f.y - 12, "#bd6", 1, "c", C.k); }
  // HUD: farts done, pressure and suspicion
  ctx.fillStyle = "#000b"; ctx.fillRect(0, 0, 96, 14);
  text(ctx, "DONE " + g.done + "/" + FARTS.need, 2, 1, C.w, 1, "l", C.k);
  text(ctx, "PRESSURE", 2, 8, "#bd6", 1, "l", C.k); ctx.fillStyle = "#333"; ctx.fillRect(36, 9, 18, 3); ctx.fillStyle = g.p > 0.8 ? C.r : "#bd6"; ctx.fillRect(36, 9, Math.round(18 * clamp(g.p)), 3);
  text(ctx, "SUSPICION", 58, 1, C.w, 1, "l", C.k); ctx.fillStyle = "#333"; ctx.fillRect(58, 9, 36, 3); ctx.fillStyle = g.sus > 0.6 ? C.r : C.y; ctx.fillRect(58, 9, Math.round(36 * clamp(g.sus)), 3);
  if (horse && hk >= 1) {
    ctx.fillStyle = C.k; ctx.fillRect(2, 17, 66, 17); ctx.fillStyle = C.w; ctx.fillRect(3, 18, 64, 15); ctx.fillRect(56, 33, 3, 3);
    text(ctx, "I'M JOINING", 35, 20, C.k, 1, "c"); text(ctx, "A UNION!", 35, 26, C.r, 1, "c");
  } else if (g.say && !g.result) {
    const s = g.say, w = Math.max(...s.map((l) => textW(l))) + 6, x = Math.round(clamp(FARTS.them - w / 2, 1, 95 - w));
    ctx.fillStyle = C.w; ctx.fillRect(x, 17, w, s.length * 6 + 3); ctx.fillRect(FARTS.them - 1, 17 + s.length * 6 + 3, 3, 2);
    s.forEach((l, i) => text(ctx, l, x + 3, 19 + i * 6, C.k));
  }
  if (g.result === "ok") { ctx.fillStyle = "#000c"; ctx.fillRect(0, 40, 96, 13); text(ctx, "GOT AWAY WITH IT!", 48, 43, C.g, 1, "c", C.k); }
}
function fartSay(g, lines, d = 1.4) { g.say = lines; g.sayT = d; }
function letOne(g, slipped) {
  g.p = 0;
  g.puffs.push({ x: FARTS.me - 12, y: 88, t: 0 });
  noise(0.35, 0.12, 180); tone(70 + Math.random() * 30, 0.35, "sawtooth", 0.05, 0, 45);
  const w = coveredBy(g);
  if (w >= 0) {
    g.done++; g.blame = g.walkers[w].id; g.sus = Math.max(0, g.sus - 0.1);
    fartSay(g, [["WAS THAT HIM?!"], ["DIRTY GIT"], ["SOMEONE'S ROTTEN"]][g.done % 3]);
    if (g.done >= FARTS.need) endGame("ok");
  } else {
    g.sus += FARTS.sus;
    fartSay(g, g.sus >= 1 ? ["IT WAS YOU!"] : slipped ? ["WHAT IS THAT SMELL?"] : ["...WAS THAT YOU?"]);
    if (g.sus >= 1) { g.endT = 0; tone(300, 0.2, "sawtooth", 0.06, 0.4); tone(200, 0.4, "sawtooth", 0.06, 0.6, 120); endGame("caught"); }
  }
}
function fartTap() {
  const g = S && S.g; if (!g || g.type !== "farts" || g.result) return;
  ac();
  if (g.p < FARTS.min) { fartSay(g, ["YOU OK? YOU LOOK", "A BIT STRAINED"], 1); return; }
  letOne(g, false);
}
function updateFarts(g, dt) {
  g.t += dt; g.sayT = Math.max(0, g.sayT - dt);
  for (const f of g.puffs) f.t += dt / 1.4;
  g.puffs = g.puffs.filter((f) => f.t < 1);
  for (const w of g.walkers) w.x += w.v * dt;
  g.walkers = g.walkers.filter((w) => w.x > -12 && w.x < 108);
  if (g.result) { g.endT += dt; return; }
  if (g.sayT === 0) { g.say = null; g.blame = -1; if (Math.floor(g.t / 2.6) !== g.line) { g.line = Math.floor(g.t / 2.6); fartSay(g, FART_CHAT[g.line % FART_CHAT.length], 1.6); } }
  if ((g.wait -= dt) <= 0) {
    const left = Math.random() < 0.5;
    g.walkers.push({ id: g.t, x: left ? -10 : 106, v: (left ? 1 : -1) * FARTS.speed * (0.8 + Math.random() * 0.5), who: Math.floor(Math.random() * PUNTERS.length) });
    g.wait = lerp(FARTS.gap[0], FARTS.gap[1], Math.random());
  }
  g.sus = Math.max(0, g.sus - FARTS.cool * dt);
  g.p += FARTS.fill * dt;
  if (g.p >= 1) letOne(g, true);
}
GAME.farts = {
  make: newFarts,
  txt: { go: "LET ONE GO FOR THE RULE ▶", title: "FART WHEN SOMEONE WALKS PAST", ok: "GOT AWAY WITH IT!", again: "TRY AGAIN", label: "Chatting to a friend in a crowded pub while people walk past",
    help: () => "Tap to let one go when someone walks past behind you, so your friend blames them. " + FARTS.need + " to win. If the pressure bar fills, it slips out by itself.",
    fail: { caught: ["CAUGHT!", "Your friend turned into a horse and joined a union."] } },
  buttons(acts) { acts.appendChild(btn("LET ONE GO", "big", fartTap)); },
  down() { fartTap(); },
  update: updateFarts,
  draw: drawFarts,
};
