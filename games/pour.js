// pour: registered as GAME.pour; play order is GAMES in index.html.
const POUR = { targetMin: 0.78, targetMax: 0.9, tol: 0.06, tolStep: 0.03, tolMax: 0.18 };
const GL = { x0: 35, x1: 61, bx0: 38, bx1: 58, top: 30, bot: 86 };
function glassEdges(y) { const k = (y - GL.top) / (GL.bot - GL.top); return [Math.round(lerp(GL.x0, GL.bx0, k)), Math.round(lerp(GL.x1, GL.bx1, k))]; }
const levelY = (lvl) => Math.round(GL.bot - 1 - lvl * (GL.bot - 1 - GL.top));
function drawPour(ctx, st, now) {
  const t = now / 1000, tick = Math.floor(t * 12);
  backdrop(ctx, t);
  ctx.fillStyle = "#5a3416"; ctx.fillRect(0, 86, 96, 10); ctx.fillStyle = "#7a4a22"; ctx.fillRect(0, 86, 96, 1);
  const P = pen(ctx, 0, 0);
  P.r(40, 6, 16, 3, C.grey); P.r(46, 9, 4, 5, C.grey); P.r(47, 14, 2, 3, C.dgrey); P.d(52, 6, 4, 3, C.dgrey);
  const lean = st.holding ? 3 : 0;
  P.ln(48, 6, 48 + lean, -4, C.k, 3); P.r(47 + lean, -6, 4, 6, C.k); P.r(48 + lean, -3, 2, 2, C.gold);
  const ly = levelY(Math.max(0, st.level));
  if (st.holding) for (let y = 17; y < ly; y++) { ctx.fillStyle = (y + tick) % 3 ? "#4a2812" : "#7a4a2a"; ctx.fillRect(47, y, 2, 1); }
  for (let y = ly; y < GL.bot - 1; y++) {
    const [a, b] = glassEdges(y);
    const headRows = Math.max(1, Math.round(Math.min(5, (GL.bot - ly) * 0.14)));
    const settleY = GL.bot - 1 - st.settled * (GL.bot - 1 - ly);
    for (let x = a + 1; x < b; x++) {
      let c;
      if (y < ly + headRows) c = y === ly ? "#fff8e8" : C.cream;
      else if (y > settleY) c = C.stout;
      else c = (x + y + tick) & 1 ? "#6a3a1a" : "#b48450";
      ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1);
    }
  }
  for (let y = GL.top; y < GL.bot; y++) { const [a, b] = glassEdges(y); ctx.fillStyle = C.glass; ctx.fillRect(a, y, 1, 1); ctx.fillRect(b, y, 1, 1); }
  ctx.fillStyle = C.glass; ctx.fillRect(GL.bx0, GL.bot - 1, GL.bx1 - GL.bx0 + 1, 2);
  ctx.fillStyle = "#cde"; for (let y = GL.top + 4; y < GL.bot - 8; y += 1) { const [a] = glassEdges(y); ctx.fillRect(a + 2, y, 1, 1); }
  const ty = levelY(st.target), hi = levelY(Math.min(1, st.target + st.tol)), lo = levelY(st.target - st.tol);
  ctx.fillStyle = "#a80";
  for (let y = hi; y <= lo; y++) { const [, b] = glassEdges(y); ctx.fillRect(b + 7, y, 1, 1); }
  { const [, b] = glassEdges(hi); ctx.fillRect(b + 5, hi, 3, 1); } { const [, b] = glassEdges(lo); ctx.fillRect(b + 5, lo, 3, 1); }
  { const [a, b] = glassEdges(ty); ctx.fillStyle = C.gold; ctx.fillRect(a - 5, ty, 4, 1); ctx.fillRect(b + 2, ty, 7, 1); for (let x = a + 1; x < b; x += 2) ctx.fillRect(x, ty, 1, 1); }
  if (st.level > 1) {
    ctx.fillStyle = C.cream;
    const spill = Math.min(1, (st.level - 1) * 8);
    for (let i = 0; i < 6; i++) { const len = Math.round(spill * (20 + i * 6)); ctx.fillRect(i < 3 ? GL.x0 - 1 - (i % 2) : GL.x1 + 1 + (i % 2), GL.top, 1, len); }
    if (spill > 0.6) { ctx.fillStyle = C.stout; ctx.fillRect(24, 86, 48, 2); ctx.fillStyle = C.cream; ctx.fillRect(28, 86, 40, 1); }
  }
  if (st.result === "ok") text(ctx, "PERFECT!", 48, 14, C.g, 2, "c", C.k);
  else if (st.result) text(ctx, st.result === "short" ? "SHORT!" : st.result === "spill" ? "SPILL!" : "TOO MUCH!", 48, 14, C.r, 2, "c", C.k);
}
function bindHold(el) {
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); startPour(); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(ev, () => stopPour());
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); startPour(); } });
  el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); stopPour(); } });
}
function startPour() {
  const q = S && S.g;
  if (!q || q.type !== "pour" || q.result || q.holding || q.releasedAt) return;
  ac();
  q.holding = true; q.settled = 0;
  sfx.pourOn();
  const h = $("holdbtn"); if (h) { h.classList.add("on"); h.textContent = "POURING…"; }
}
function stopPour() {
  const q = S && S.g;
  if (!q || q.type !== "pour" || !q.holding) return;
  q.holding = false; q.releasedAt = performance.now();
  sfx.pourOff();
  const h = $("holdbtn"); if (h) { h.classList.remove("on"); h.textContent = "SETTLING…"; }
}
function judge() {
  const q = S.g;
  const d = q.level - q.target;
  endGame(q.level > 1 ? "spill" : Math.abs(d) <= q.tol ? "ok" : d < 0 ? "short" : "over");
}
GAME.pour = {
  make: () => ({ type: "pour", level: 0, holding: false, holdT: 0, target: lerp(POUR.targetMin, POUR.targetMax, Math.random()), tol: easy(POUR.tol, POUR.tolStep, POUR.tolMax), settled: 1, releasedAt: 0, result: null }),
  txt: { go: "POUR A PINT FOR THE RULE ▶", title: "POUR TO THE GOLD LINE", ok: "PERFECT PINT!", again: "POUR AGAIN", label: "Pint glass under a tap",
    help: (g) => "Hold the button to pour. Let go at the line. Margin: ±" + Math.round(g.tol * 100) + "%",
    fail: { short: ["SHORT POUR!", "The barman looks disappointed."], over: ["TOO MUCH!", "Over the line. Very generous, but no."], spill: ["OVERFLOW!", "Sticky floor alert."] } },
  buttons(acts) { const h = btn("HOLD TO POUR", "big hold", () => {}); h.id = "holdbtn"; bindHold(h); acts.appendChild(h); },
  down(e) { startPour(); stage.setPointerCapture(e.pointerId); },
  up: () => stopPour(),
  update(q, dt, now) {
  if (q.holding) {
    q.holdT += dt;
    q.level += (0.2 + 0.22 * Math.min(1, q.holdT / 1.2)) * dt;
    if (q.level > 1.06) stopPour();
  } else if (q.releasedAt && !q.result) {
    q.settled = Math.min(1, q.settled + dt * 1.2);
    if (now - q.releasedAt > 900) judge();
  } else if (q.result) q.settled = Math.min(1, q.settled + dt * 1.2);
  },
  draw: drawPour,
};
