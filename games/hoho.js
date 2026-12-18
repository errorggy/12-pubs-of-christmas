// hoho: registered as GAME.hoho; no win or lose: touch Santa for `time` seconds, then the rule.
const HOHO = { time: 20 };
const HOHO_LINES = ["ho. ho. ho.", "again.", "i see you.", "closer.", "stay a while.", "i know where you live.", "naughty list.", "don't go.", "i'm always watching.", "you smell like cookies.", "again.", "nobody leaves."];
function newHoho() { return { type: "hoho", t: 0, touches: 0, twitch: 0, look: [48, 70], says: [], blinkAt: 2.5, blink: 0, result: null }; }
function hohoEll(ctx, x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function hohoRad(ctx, x, y, r, stops) { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
function drawHoho(ctx, g, now) {
  const t = now / 1000, dread = clamp(g.touches / 25 + g.t / HOHO.time * 0.5), fire = 0.85 + Math.sin(t * 9) * 0.06 + Math.sin(t * 23) * 0.05;
  const tw = g.twitch > 0 ? (hash(Math.floor(t * 30), 3) - 0.5) * 3 * g.twitch : 0, hx = 48 + tw + Math.sin(t * 0.7) * 0.6, hy = 46 + Math.sin(t * 0.5) * 0.5;
  const tilt = Math.sin(t * 0.4) * 0.04 + dread * 0.12;
  ctx.save();
  ctx.fillStyle = "#050302"; ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = hohoRad(ctx, 80, 90, 70, [[0, `rgba(200,90,30,${0.55 * fire})`], [1, "rgba(0,0,0,0)"]]); ctx.fillRect(0, 0, 96, 96);
  ctx.translate(hx, hy); ctx.rotate(tilt); ctx.translate(-48, -46);
  // coat and fur collar
  hohoEll(ctx, 48, 108, 52, 34, hohoRad(ctx, 62, 92, 50, [[0, "#7a0c10"], [0.6, "#3a0406"], [1, "#100102"]]));
  // face: waxy skin lit from the fire on the right
  hohoEll(ctx, 48, 40, 19, 23, hohoRad(ctx, 56, 36, 28, [[0, "#f0c0a0"], [0.5, "#c88468"], [0.85, "#6a3428"], [1, "#2a1410"]]));
  // ears
  hohoEll(ctx, 29.5, 42, 3, 5.5, "#9a5a44"); hohoEll(ctx, 66.5, 42, 3, 5.5, "#d89a7a");
  // eye sockets, sunken and dark
  const ey = 37;
  for (const sx of [40, 56]) hohoEll(ctx, sx, ey, 6.5, 4.6, hohoRad(ctx, sx, ey, 7, [[0, "rgba(40,10,10,0.9)"], [0.7, "rgba(80,30,25,0.6)"], [1, "rgba(120,60,50,0)"]]));
  // eyes: bloodshot, wet, following the last touch
  const lx = clamp((g.look[0] - 48) / 40, -1, 1), ly = clamp((g.look[1] - 40) / 40, -1, 1), open = 1 - g.blink;
  for (const sx of [40, 56]) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(sx, ey, 4.2, 2.6 * open + 0.01, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = hohoRad(ctx, sx, ey, 4.5, [[0, "#f2e8d8"], [0.7, "#d8b8a0"], [1, "#a05040"]]); ctx.fillRect(sx - 5, ey - 4, 10, 8);
    ctx.strokeStyle = "rgba(170,20,20,0.6)"; ctx.lineWidth = 0.2;
    for (let k = 0; k < 7; k++) { const a = hash(k, sx) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 4.2, ey + Math.sin(a) * 2.6); ctx.lineTo(sx + Math.cos(a) * 2.2 + Math.sin(k) * 0.5, ey + Math.sin(a) * 1.4); ctx.stroke(); }
    const px = sx + lx * 2, py = ey + ly * 1, irisR = 1.7, pupil = 0.6 + dread * 1.0;
    hohoEll(ctx, px, py, irisR, irisR, hohoRad(ctx, px, py, irisR, [[0, "#3a4a5a"], [0.8, "#1a2430"], [1, "#05080a"]]));
    hohoEll(ctx, px, py, pupil, pupil, "#000");
    hohoEll(ctx, px + 0.7, py - 0.7, 0.35, 0.35, "rgba(255,255,255,0.9)");
    ctx.restore();
    // heavy lids
    ctx.fillStyle = "rgba(110,50,40,0.85)"; ctx.beginPath(); ctx.ellipse(sx, ey - 2.6 * open - 0.3, 4.6, 1.4 + g.blink * 2.4, 0, Math.PI, 0); ctx.fill();
  }
  // white brows, drawn as hair
  for (const [sx, d] of [[40, -1], [56, 1]]) for (let k = 0; k < 18; k++) {
    const x = sx - 4.5 + k * 0.55, y = ey - 5.8 - Math.sin(k / 17 * Math.PI) * 1.4 + d * (x - sx) * dread * 0.15;
    ctx.strokeStyle = `rgba(235,230,220,${0.5 + hash(k, sx) * 0.4})`; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(x, y + 0.8); ctx.lineTo(x + 0.9 * d, y - 0.6); ctx.stroke();
  }
  // wrinkles and crow's feet
  ctx.strokeStyle = "rgba(90,40,30,0.45)"; ctx.lineWidth = 0.3;
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(38, 25 + k * 2); ctx.quadraticCurveTo(48, 23.5 + k * 2, 58, 25 + k * 2); ctx.stroke(); }
  for (const [sx, d] of [[34.5, -1], [61.5, 1]]) for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(sx, ey + k); ctx.lineTo(sx + d * 2.5, ey + k * 1.8); ctx.stroke(); }
  // flushed cheeks and eye bags
  for (const sx of [37, 59]) hohoEll(ctx, sx, 45, 5.5, 3.5, "rgba(200,40,40,0.35)");
  ctx.strokeStyle = "rgba(70,25,20,0.6)"; ctx.lineWidth = 0.35;
  for (const sx of [40, 56]) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(sx, ey + 2.4 + k * 1.3, 4 - k * 0.6, 1.4, 0, 0.2, Math.PI - 0.2); ctx.stroke(); }
  // beard: dense shaded mass, then strands
  ctx.save(); ctx.beginPath(); ctx.rect(0, 47, 96, 60); ctx.clip();
  hohoEll(ctx, 48, 66, 27, 26, hohoRad(ctx, 56, 62, 34, [[0, "#d8d2c4"], [0.6, "#9a9284"], [1, "#2a2620"]]));
  for (let k = 0; k < 140; k++) {
    const a = hash(k, 11) * Math.PI, r = 8 + hash(k, 12) * 22, x = 48 + Math.cos(a) * r * 1.05, y = 52 + Math.sin(a) * r * 1.1, l = 4 + hash(k, 13) * 7;
    ctx.strokeStyle = `rgba(${200 + hash(k, 14) * 50},${195 + hash(k, 14) * 45},${180 + hash(k, 14) * 40},${0.25 + hash(k, 15) * 0.35})`; ctx.lineWidth = 0.35;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(k) * 2, y + l * 0.6, x + Math.sin(k * 1.3) * 3, y + l); ctx.stroke();
  }
  ctx.restore();
  // bulbous red nose with pores
  hohoEll(ctx, 48, 47, 4.6, 4, hohoRad(ctx, 49.5, 45.5, 5, [[0, "#f08a80"], [0.5, "#b84040"], [1, "#5a1a18"]]));
  ctx.fillStyle = "rgba(80,10,10,0.35)"; for (let k = 0; k < 14; k++) ctx.fillRect(45 + hash(k, 7) * 6, 45 + hash(k, 8) * 4, 0.3, 0.3);
  hohoEll(ctx, 46, 49.3, 1, 0.6, "#2a0808"); hohoEll(ctx, 50, 49.3, 1, 0.6, "#2a0808");
  hohoEll(ctx, 50, 45, 0.9, 0.6, "rgba(255,230,220,0.7)");
  // the smile widens with every touch
  const w = 5 + dread * 9, drop = 1 + dread * 1.8, my = 56;
  ctx.fillStyle = "#1a0404"; ctx.beginPath(); ctx.moveTo(48 - w, my - 1); ctx.quadraticCurveTo(48, my + drop * 2.6, 48 + w, my - 1); ctx.quadraticCurveTo(48, my + drop * 1.1, 48 - w, my - 1); ctx.fill();
  if (dread > 0.25) { ctx.fillStyle = "#d8cfa0"; for (let k = -4; k <= 4; k++) { const x = 48 + k * w / 5; ctx.fillRect(x - 0.45, my + drop * 0.4 - Math.abs(k) * 0.15, 0.8, 0.9 + (k % 2 ? 0.2 : 0)); } }
  // moustache over the mouth
  for (const d of [-1, 1]) for (let k = 0; k < 26; k++) {
    const x = 48 + d * (1 + k * 0.42), y = 52.5 + Math.sin(k / 25 * Math.PI) * 1.2 + k * 0.08;
    ctx.strokeStyle = `rgba(${215 + hash(k, d + 5) * 40},${210 + hash(k, d + 5) * 35},200,0.8)`; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x, y - 1.5); ctx.lineTo(x + d * 1.2, y + 1.8); ctx.stroke();
  }
  // hat, worn and stained
  ctx.fillStyle = hohoRad(ctx, 58, 12, 30, [[0, "#8a1418"], [0.7, "#4a0608"], [1, "#160203"]]);
  ctx.beginPath(); ctx.moveTo(27, 22); ctx.quadraticCurveTo(44, -6, 74, 4); ctx.quadraticCurveTo(70, 14, 69, 22); ctx.fill();
  hohoEll(ctx, 77, 8, 4.5, 4.5, hohoRad(ctx, 78, 7, 5, [[0, "#e8e2d4"], [1, "#6a645a"]]));
  ctx.fillStyle = hohoRad(ctx, 56, 22, 26, [[0, "#ece6d8"], [0.7, "#a8a090"], [1, "#4a463e"]]); ctx.beginPath(); ctx.ellipse(48, 22, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // vignette, flicker, grain
  ctx.fillStyle = hohoRad(ctx, 48, 46, 70, [[0.35, "rgba(0,0,0,0)"], [1, `rgba(0,0,0,${0.75 + dread * 0.2})`]]); ctx.fillRect(0, 0, 96, 96);
  ctx.fillStyle = `rgba(0,0,0,${(1 - fire) * 1.5 + dread * 0.15})`; ctx.fillRect(0, 0, 96, 96);
  for (let k = 0; k < 220; k++) { ctx.fillStyle = hash(k, Math.floor(t * 24)) > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.12)"; ctx.fillRect(hash(k, Math.floor(t * 24) + 1) * 96, hash(k + 300, Math.floor(t * 24)) * 96, 0.5, 0.5); }
  if (g.twitch > 0.6 && dread > 0.5) { ctx.fillStyle = "rgba(255,0,0,0.08)"; ctx.fillRect(0, 0, 96, 96); }
  for (const s of g.says) { ctx.globalAlpha = clamp(s.life); text(ctx, s.txt, 48, s.y, "#d8c8b0", 1, "c", "#000"); ctx.globalAlpha = 1; }
  text(ctx, Math.ceil(Math.max(0, HOHO.time - g.t)) + "S", 94, 2, "#665", 1, "r");
  if (g.t < 3 && Math.floor(t * 2) % 2) text(ctx, "TOUCH HIM", 48, 4, "#a88", 1, "c", "#000");
  if (g.result) { ctx.fillStyle = "#000d"; ctx.fillRect(0, 36, 96, 13); text(ctx, "SEE YOU NEXT YEAR.", 48, 40, C.r, 1, "c", "#000"); }
}
function updateHoho(g, dt) {
  g.t += dt; g.twitch = Math.max(0, g.twitch - dt * 2);
  if ((g.blinkAt -= dt) <= 0) { g.blink = 1; g.blinkAt = 3 + Math.random() * 4; }
  g.blink = Math.max(0, g.blink - dt * 5);
  for (const s of g.says) { s.y -= dt * 2; s.life -= dt * 0.6; }
  g.says = g.says.filter((s) => s.life > 0);
  if (!g.result && g.t >= HOHO.time) { endGame("ok"); tone(55, 1.2, "sawtooth", 0.05); }
}
GAME.hoho = {
  make: newHoho,
  txt: { go: "VISIT SANTA FOR THE RULE ▶", title: "TOUCH SANTA", ok: "SEE YOU NEXT YEAR.", again: "AGAIN", label: "Santa, up close",
    help: () => "No game. Touch Santa for " + HOHO.time + " seconds. He likes it.", fail: {} },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    ac();
    g.touches++; g.look = [x, y]; g.twitch = 1;
    g.says = [{ txt: HOHO_LINES[(g.touches - 1) % HOHO_LINES.length].toUpperCase(), y: 88, life: 1.6 }];
    tone(70 + (g.touches % 3) * 4, 0.5, "sawtooth", 0.035); tone(73, 0.5, "sine", 0.04, 0.02); noise(0.25, 0.05, 400);
  },
  move(e) { if (!S.g.result && e.buttons) S.g.look = stagePt(e); },
  update: updateHoho,
  draw: drawHoho,
  hires: 4,
};
