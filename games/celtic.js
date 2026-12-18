// celtic: registered as GAME.celtic; the boxer fight with a Celtic fan, plus a gun stand-off. Uses glove, boxSay, nextState and bohsBubble from boxer.js.
const CELTIC_LINES = [["D'YOU KNOW YOURSELF"], ["AH HERE"], ["AN OF COURSE CELTIC"]];
const CEL = { green: "#0b8a3e", dgreen: "#06602a", white: "#f2f2f2", track: "#0f3a20", pipe: "#e8e8e8", skin: "#e8b48c", hair: "#5a3a1a", glove: "#e6e6e6" };
function newCeltic() {
  return { ...newBoxer(), type: "celtic", gun: null, gunT: 0 };
}
function celticGuy(ctx, cx, t, g) {
  const st = g.gun ? "gun" : g.st, off = st === "off", down = g.result === "ok" && !g.shot ? Math.min(1, (g.t - g.endT) * 1.5) : 0;
  const lean = off ? -6 : 0, hx = (g.hurt > 0 ? Math.round(Math.sin(g.hurt * 40) * 2) : 0) + lean;
  const P = pen(ctx, Math.round(cx), 96 + Math.round(down * 40), 1);
  // hooped jersey under an open green tracksuit top
  P.r(-18, -48, 36, 48, CEL.green);
  for (let y = -44; y < 0; y += 8) P.r(-18, y, 36, 4, CEL.white);
  P.r(-4, -48, 8, 3, CEL.white); P.r(-2, -45, 4, 1, CEL.dgreen);
  P.r(-21, -48, 10, 48, CEL.track); P.r(11, -48, 10, 48, CEL.track);
  P.r(-12, -47, 1, 47, CEL.pipe); P.r(11, -47, 1, 47, CEL.pipe);
  P.r(-26, -46, 6, 14, CEL.track); P.r(20, -46, 6, 14, CEL.track);
  P.r(-25, -45, 1, 12, CEL.pipe); P.r(24, -45, 1, 12, CEL.pipe);
  P.r(-17, -42, 4, 4, CEL.white); P.p(-16, -41, CEL.green); P.p(-15, -40, CEL.green);
  // head
  P.r(-4 + hx, -53, 8, 6, shade(CEL.skin, 0.85));
  P.r(-8 + hx, -72, 16, 20, CEL.skin); P.r(-7 + hx, -52, 14, 1, CEL.skin);
  P.r(-10 + hx, -65, 2, 5, CEL.skin); P.r(8 + hx, -65, 2, 5, CEL.skin);
  P.r(-8 + hx, -75, 16, 5, CEL.hair); P.r(-9 + hx, -72, 2, 6, CEL.hair); P.r(7 + hx, -72, 2, 6, CEL.hair); P.r(-5 + hx, -75, 6, 1, shade(CEL.hair, 1.4));
  P.r(-7 + hx, -58, 14, 6, CEL.hair); P.r(-8 + hx, -62, 2, 5, CEL.hair); P.r(6 + hx, -62, 2, 5, CEL.hair); P.d(-7 + hx, -58, 14, 6, shade(CEL.hair, 1.3));
  if (down > 0) { P.ln(-6 + hx, -66, -3 + hx, -63, C.k); P.ln(-6 + hx, -63, -3 + hx, -66, C.k); P.ln(3 + hx, -66, 6 + hx, -63, C.k); P.ln(3 + hx, -63, 6 + hx, -66, C.k); }
  else {
    P.r(-5 + hx, -64, 3, 1, C.k); P.r(2 + hx, -64, 3, 1, C.k); P.p(-4 + hx, -64, "#fff"); P.p(3 + hx, -64, "#fff");
    if (st === "gun") { P.ln(-6 + hx, -66, -2 + hx, -65, C.k); P.ln(5 + hx, -66, 1 + hx, -65, C.k); }
    else { P.ln(-6 + hx, -67, -2 + hx, -66, C.k); P.ln(5 + hx, -67, 1 + hx, -66, C.k); }
  }
  P.r(-1 + hx, -62, 2, 4, shade(CEL.skin, 0.8));
  const talking = (st === "talk" || g.sayT > 0) && Math.floor(t * 7) % 2 && !down;
  if (g.gun === "shrug" || g.gun === "aim" || g.gun === "fire") P.r(-3 + hx, -56, 6, 1, "#5a1010");
  else if (talking) P.r(-3 + hx, -56, 6, 2, "#5a1010"); else P.r(-3 + hx, -56, 6, 1, "#5a1010");
  // arms
  const arm = (sx, sy, gx, gy, w = 8, h = 9) => { P.ln(sx, sy, gx, gy, CEL.track, 5); glove(P, gx, gy, w, h, CEL.glove); };
  if (down) { arm(-22, -40, -26, -10); arm(22, -40, 26, -10); return; }
  if (st === "gun") {
    if (g.gun === "aim" || g.gun === "fire") {
      arm(-22, -40, -24, -14); P.ln(22, -40, 6, -44, CEL.track, 5); P.r(0, -50, 9, 8, CEL.glove);
      P.r(-1, -49, 6, 5, "#222"); P.r(1, -51, 3, 3, "#111"); P.r(1, -50, 2, 2, "#000");
    } else { arm(-22, -40, -24, -12); arm(22, -40, 24, -12); }
    return;
  }
  if (st === "guard") { arm(-22, -40, -8 + hx, -57); arm(22, -40, 8 + hx, -57); }
  else if (st === "talk") { arm(-22, -40, -24, -14); arm(22, -40, 15, -36 + Math.round(Math.sin(t * 9) * 3)); }
  else if (st === "wind") { const s = Math.round(Math.sin(t * 50)); arm(-22, -40, -9 + hx, -56); arm(22, -40, 30 + s, -60, 10, 11); }
  else if (st === "off") { arm(-22, -40, -28, -16); arm(22, -40, 24, -12); for (let k = 0; k < 3; k++) P.p(10 + k * 3, -78 + ((t * 30 + k * 7) % 10), "#9cf"); }
  else if (st === "swing") arm(-22, -40, -9, -56);
}
function drawYourGun(ctx, fire) {
  const P = pen(ctx, 0, 0);
  P.r(58, 80, 14, 16, "#c22"); P.r(58, 80, 14, 1, "#e44");
  P.r(62, 66, 6, 16, "#2a2a2a"); P.r(60, 62, 10, 6, "#3a3a3a"); P.r(64, 60, 2, 3, "#111"); P.r(61, 63, 1, 4, "#555");
  if (fire) { P.r(58, 50, 14, 10, C.y); P.r(61, 46, 8, 4, C.w); P.r(55, 54, 3, 2, C.y); P.r(72, 54, 3, 2, C.y); }
}
function drawCeltic(ctx, g, now) {
  const t = now / 1000, dead = g.gun === "dead" ? clamp(g.gunT / 1.2) : 0, ko = g.result === "ko" ? Math.min(1, (g.t - g.endT) / 1.2) : 0, tilt = Math.max(dead, ko);
  ctx.save();
  if (tilt) { ctx.translate(48, 60); ctx.rotate(-0.5 * tilt); ctx.translate(-48, -60 + 20 * tilt); }
  const shake = g.flash > 0 ? (Math.random() - 0.5) * 6 : 0, cx = 48 + (g.dodge > 0 ? 20 : 0) + shake;
  ctx.fillStyle = "#14121c"; ctx.fillRect(-40, -40, 180, 180);
  ctx.fillStyle = "#2a2230"; ctx.fillRect(cx - 80, 20, 160, 56);
  ctx.fillStyle = "#e0a040"; ctx.fillRect(cx - 70, 34, 26, 18); ctx.fillRect(cx + 44, 34, 26, 18);
  ctx.fillStyle = "#6a3a10"; ctx.fillRect(cx - 58, 34, 2, 18); ctx.fillRect(cx + 56, 34, 2, 18);
  ctx.fillStyle = "#3a3040"; ctx.fillRect(-40, 76, 180, 40);
  celticGuy(ctx, cx, t, g);
  if (g.st === "wind" && !g.gun && !g.result && Math.floor(t * 8) % 2) text(ctx, "!", cx + 30, 26, C.y, 2, "c", C.k);
  if (g.st === "swing" && !g.gun && !g.result) {
    const p = 1 - g.stT / BOXER.swing, s = Math.round(18 + 34 * p), P = pen(ctx, Math.round(cx - 4), 52, 1);
    glove(P, 0, 0, s, s, CEL.glove); P.r(-s / 2, s / 2 - 3, s, 3, CEL.track);
  }
  const P = pen(ctx, 0, 0, 1);
  if (g.gun) { glove(P, 14, 88, 18, 16, "#c22"); drawYourGun(ctx, g.gun === "bang" && g.gunT < 0.15); }
  else {
    const pp = g.punch > 0 ? Math.sin((1 - g.punch / BOXER.punch) * Math.PI) : 0;
    glove(P, 14 + (g.dodge > 0 ? 8 : 0), 88 - (g.dodge > 0 ? 14 : 0), 18, 16, "#c22");
    glove(P, Math.round(80 - 26 * pp), Math.round(88 - 34 * pp), Math.round(18 - 6 * pp), Math.round(16 - 5 * pp), "#c22");
  }
  ctx.restore();
  if (g.gun === "bang" && g.gunT < 0.5) text(ctx, "BANG!", 48, 30, C.y, 2, "c", C.k);
  if (g.gun === "bang" && g.gunT > 0.5) text(ctx, "...NOTHING?", 48, 30, C.w, 1, "c", C.k);
  if (g.gun === "fire" && g.gunT < 0.2) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 96, 96); }
  if (g.flash > 0) { ctx.fillStyle = `rgba(200,0,0,${(g.flash * 1.2).toFixed(2)})`; ctx.fillRect(0, 0, 96, 96); }
  ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, 96, 8);
  text(ctx, "CELTIC", 2, 2, C.w, 1, "l", C.k);
  ctx.fillStyle = "#040"; ctx.fillRect(28, 2, 34, 4); ctx.fillStyle = C.g; ctx.fillRect(28, 2, Math.round(34 * g.hp / BOXER.hp), 4);
  text(ctx, "YOU", 66, 2, C.w, 1, "l", C.k);
  for (let i = 0; i < BOXER.lives; i++) { ctx.fillStyle = i < BOXER.lives - g.hits ? C.g : "#444"; ctx.fillRect(80 + i * 5, 2, 4, 4); }
  const line = g.say || (!g.gun && (g.st === "talk" || g.st === "guard") ? CELTIC_LINES[g.line % CELTIC_LINES.length] : null);
  if (line && !g.result && g.st !== "swing" && g.gun !== "dead") bohsBubble(ctx, line);
  if (g.msg && now - g.msg[2] < 500 && !g.result && !g.gun) text(ctx, g.msg[0], 48, 64, g.msg[1], 1, "c", C.k);
  if (g.t < 2.5 && !g.result && !g.gun) { text(ctx, "DODGE", 3, 70, C.y, 1, "l", C.k); text(ctx, "PUNCH", 93, 70, C.y, 1, "r", C.k); }
  if (g.result === "ok" && !g.shot) { ctx.fillStyle = "#000c"; ctx.fillRect(0, 84, 96, 12); text(ctx, "KNOCKOUT!", 48, 86, C.g, 1, "c", C.k); }
  if (tilt) {
    ctx.fillStyle = `rgba(0,0,0,${(0.8 * tilt).toFixed(2)})`; ctx.fillRect(0, 0, 96, 96);
    if (ko) { text(ctx, String(Math.min(10, 1 + Math.floor((g.t - g.endT) * 1.5))), 48, 36, C.w, 3, "c", C.k); text(ctx, "AH HERE", 48, 70, C.g, 1, "c", C.k); }
    else { text(ctx, "GLASGOW'S", 48, 34, C.g, 2, "c", C.k); text(ctx, "GREEN AND WHITE", 48, 50, C.w, 1, "c", C.k); }
  }
}
function celticButtons() {
  const acts = $("acts"), g = S && S.g; if (!acts || !g || g.result) return;
  acts.innerHTML = "";
  if (!g.gun) acts.appendChild(btn("HOLD UP A GUN", "ghost", () => celticGun("up")));
  else if (g.gun === "up") {
    acts.appendChild(btn("SHOOT", "big", () => celticGun("shoot")));
    acts.appendChild(btn("PUT IT AWAY", "ghost", () => celticGun("away")));
  }
}
function celticGun(act) {
  const g = S && S.g; if (!g || g.type !== "celtic" || g.result) return;
  ac();
  if (act === "up" && !g.gun) { g.gun = "up"; g.gunT = 0; g.punch = 0; g.dodge = 0; boxSay(g, ["DO IT YOU COWARD"], 99); tone(200, 0.1, "square", 0.04); }
  else if (act === "away" && g.gun === "up") { g.gun = null; g.say = null; g.st = "talk"; g.stT = 1.2; boxSay(g, ["AH HERE"]); }
  else if (act === "shoot" && g.gun === "up") { g.gun = "bang"; g.gunT = 0; g.say = null; noise(0.15, 0.4, 2000); tone(90, 0.25, "sawtooth", 0.08, 0, 40); }
  celticButtons();
}
function updateCeltic(g, dt) {
  if (!g.gun) return updateBoxer(g, dt);
  g.t += dt; g.gunT += dt; g.flash = Math.max(0, g.flash - dt);
  g.sayT = Math.max(0, g.sayT - dt); if (g.sayT === 0) g.say = null;
  if (g.result) return;
  const next = (s) => { g.gun = s; g.gunT = 0; };
  if (g.gun === "bang" && g.gunT > 1.1) { next("shrug"); boxSay(g, ["GLASGOW'S", "GREEN AND WHITE"], 2.2); }
  else if (g.gun === "shrug" && g.gunT > 2.0) { next("aim"); tone(180, 0.08, "square", 0.04); }
  else if (g.gun === "aim" && g.gunT > 0.7) { next("fire"); g.say = null; noise(0.2, 0.5, 1500); tone(70, 0.4, "sawtooth", 0.08, 0, 30); }
  else if (g.gun === "fire" && g.gunT > 0.25) next("dead");
  else if (g.gun === "dead" && g.gunT > 1.6) { g.shot = true; GAME.celtic.txt.ok = "HE SHOT YOU. YOU STILL GET THE RULE."; endGame("ok"); }
}
GAME.celtic = {
  make: () => { GAME.celtic.txt.ok = "KNOCKOUT!"; return newCeltic(); },
  txt: { go: "SQUARE UP FOR THE RULE ▶", title: "BOX THE CELTIC FAN", ok: "KNOCKOUT!", again: "GET UP", label: "First-person fist fight with a man in a green and white hooped football jersey",
    help: () => "Tap the left side to dodge. Tap the right side to punch. Hit him when his hands are down. Dodge when he winds up. " + BOXER.lives + " hits and you are out.",
    fail: { ko: ["KNOCKED OUT.", "Ah here."] } },
  buttons() { setTimeout(celticButtons, 0); },
  down(e) { const g = S.g; if (g.gun) return; GAME.boxer.down(e); },
  update: (g, dt) => updateCeltic(g, dt),
  draw: drawCeltic,
};
