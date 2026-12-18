// sneak: registered as GAME.sneak; play order is GAMES in index.html.
// Bouncer cycle: look -> turn (still watching) -> away -> glance (warning) -> look. A tap or a friend still crossing while he watches bars everyone.
const SNEAK = { n: 6, dash: 0.5, look: [1.2, 2.6], turn: 0.3, away: [0.9, 2.0], glance: 0.45, door: 72, bx: 50 };
const FRIENDS = [
  { top: C.g, outfit: "jumper", hat: "santa", hair: "#963" },
  { top: C.b, hairStyle: "long", hair: "#fc6", legs: "#223" },
  { top: "#a5c", hairStyle: "curly", hair: "#222", glasses: true },
  { top: C.r, outfit: "jumper", hairStyle: "bald", hair: "#963", beard: true },
  { top: "#0aa", hat: "beanie", hatCol: C.orange, hair: "#c42" },
  { top: C.orange, hairStyle: "bun", hair: "#531", outfit: "dress", legs: "#222" },
];
function newSneak() {
  return { type: "sneak", state: "look", st: 1.5, sent: 0, inside: 0, dash: [], caught: 0, result: null };
}
const sneakWatching = (g) => g.state === "look" || g.state === "turn";
const queueX = (k) => 38 - k * 7;
function drawFriend(ctx, x, y, f, step, tiptoe, mood, now) {
  drawFolk(ctx, x, y, { ...f, step, tiptoe, arms: tiptoe ? "up" : "down", mood }, 1, now);
}
function drawSneak(ctx, g, now) {
  const t = now / 1000, P = pen(ctx, 0, 0), tick = Math.floor(t * 8);
  backdrop(ctx, t);
  // pub front and door
  P.r(58, 20, 38, 64, "#3b1d0e"); P.r(58, 20, 38, 3, "#6a3a1a"); P.r(60, 24, 34, 8, "#1a3a1a"); text(ctx, "PUB", 77, 26, C.gold, 1, "c");
  P.r(68, 46, 14, 38, "#ffcc66"); P.r(68, 46, 14, 2, "#a0602a"); P.d(68, 48, 14, 36, "#ffe7a8"); P.r(66, 44, 18, 2, "#6a3a1a");
  P.r(84, 40, 9, 14, "#ffcc66"); P.r(88, 40, 1, 14, "#3b1d0e"); P.r(84, 47, 9, 1, "#3b1d0e");
  ctx.fillStyle = "#222"; ctx.fillRect(0, 84, 96, 12); ctx.fillStyle = "#444"; ctx.fillRect(0, 84, 96, 1);
  // queue, then friends crossing
  const mood = g.caught ? "cry" : g.result === "ok" ? "happy" : "smile";
  for (let k = SNEAK.n - 1; k >= g.sent; k--) drawFriend(ctx, queueX(k - g.sent), 84, FRIENDS[k], 0, false, mood, now);
  for (const d of g.dash) drawFriend(ctx, lerp(queueX(0), SNEAK.door, clamp(d.k)), 84, FRIENDS[d.i], tick % 2, true, "shock", now);
  // bouncer: faces the queue when watching, back turned on his phone when away
  const watch = sneakWatching(g) || g.caught, glance = g.state === "glance";
  drawFolk(ctx, SNEAK.bx, 84, { outfit: "suit", top: "#181818", sleeve: "#181818", legs: "#14141e", hairStyle: "bald", hair: "#333", skin: "#d9a57a", skin2: "#b07a55",
    earpiece: true, arms: watch ? "cross" : "down", back: watch, mood: glance ? "shock" : "smile" }, 2, now);
  // facing the camera on his phone, back to the queue: the safe time
  if (!watch) { ctx.fillStyle = "#7cf3"; ctx.fillRect(SNEAK.bx - 8, 20, 16, 18); ctx.fillStyle = "#222"; ctx.fillRect(SNEAK.bx - 3, 52, 6, 9); ctx.fillStyle = "#7cf"; ctx.fillRect(SNEAK.bx - 2, 53, 4, 6); ctx.fillStyle = C.skin2; ctx.fillRect(SNEAK.bx - 5, 57, 3, 3); ctx.fillRect(SNEAK.bx + 2, 57, 3, 3); }
  if (glance && tick % 2) text(ctx, "!", SNEAK.bx - 2, 28, C.y, 2, "c", C.k);
  if (g.caught) text(ctx, "OI!", SNEAK.bx - 4, 26, C.r, 2, "c", C.k);
  ctx.fillStyle = "#000a"; ctx.fillRect(2, 2, 40, 9); text(ctx, "IN " + g.inside + "/" + SNEAK.n, 4, 4, C.w, 1, "l", C.k);
  if (!g.result) text(ctx, watch ? "WAIT..." : glance ? "CAREFUL" : "GO!", 72, 4, watch ? C.r : glance ? C.y : C.g, 1, "c", C.k);
  if (g.result) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, g.result === "ok" ? "ALL IN!" : "BARRED!", 48, 38, g.result === "ok" ? C.g : C.r, 2, "c", C.k); }
}
function sneakCaught(g) {
  g.caught = 1; g.state = "look"; tone(220, 0.15, "square", 0.06); tone(150, 0.3, "sawtooth", 0.06, 0.15, 80);
  endGame("barred");
}
function sneakOne() {
  const g = S && S.g;
  if (!g || g.type !== "sneak" || g.result || g.sent >= SNEAK.n) return;
  ac();
  if (sneakWatching(g)) return sneakCaught(g);
  g.dash.push({ i: g.sent, k: 0 }); g.sent++;
  tone(900, 0.03, "square", 0.02);
}
function updateSneak(g, dt) {
  if (g.result) return;
  for (const d of g.dash) d.k += dt / SNEAK.dash;
  const done = g.dash.filter((d) => d.k >= 1);
  if (done.length) { g.inside += done.length; g.dash = g.dash.filter((d) => d.k < 1); tone(1200, 0.05, "square", 0.03); }
  if (g.inside === SNEAK.n) return endGame("ok");
  g.st -= dt;
  if (g.st <= 0) {
    const rnd = ([a, b]) => lerp(a, b, Math.random());
    if (g.state === "look") { g.state = "turn"; g.st = SNEAK.turn; }
    else if (g.state === "turn") { g.state = "away"; g.st = rnd(SNEAK.away); }
    else if (g.state === "away") { g.state = "glance"; g.st = SNEAK.glance; }
    else { g.state = "look"; g.st = rnd(SNEAK.look); }
  }
  if (sneakWatching(g) && g.dash.length) sneakCaught(g);
}
GAME.sneak = {
  make: newSneak,
  txt: { go: "SNEAK THE CREW IN FOR THE RULE ▶", title: "SNEAK ALL 6 PAST THE BOUNCER", ok: "ALL IN! GET THE ROUND IN.", again: "TRY AGAIN", label: "Six friends queueing outside a pub with a bouncer at the door",
    help: () => "Your friends sneak in behind the bouncer. Tap to send one in while he faces you on his phone. When he turns round to the queue, stop: tap then, or let him turn with a friend still crossing, and he bars you all.",
    fail: { barred: ["BARRED!", "He's barred the lot of you. Next pub."] } },
  buttons(acts) { acts.appendChild(btn("SNEAK ONE IN", "big", sneakOne)); },
  down() { sneakOne(); },
  update: updateSneak,
  draw: drawSneak,
};
