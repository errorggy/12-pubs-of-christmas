// High-res (192x192) portrait shared by the shave and mirror games. Hair is a separate mask so it can be shaved.
const PORTRAIT = (() => {
  let cache = null;
  const W = 192, cx = 96, cy = 94;
  const h2 = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const halfW = (y) => {
    const dy = (y - cy) / 52; if (Math.abs(dy) > 1) return -1;
    let w = 40 * Math.sqrt(1 - dy * dy);
    if (y > cy + 8) w *= 1 - 0.32 * Math.pow((y - cy - 8) / 44, 1.5);
    return w;
  };
  const hairline = (x) => cy - 27 + Math.pow((x - cx) / 38, 2) * 20;
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  function build() {
    const base = new ImageData(W, W), hair = new ImageData(W, W), mask = new Uint8Array(W * W);
    const put = (img, x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= W) return; const i = (y * W + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
    const SK = [233, 183, 152], FL = [43, 46, 52];
    const skinAt = (x, y, w) => {
      let l = 1 - 0.2 * Math.max(0, (x - cx) / 40) + 0.06 * Math.max(0, (cx - x) / 40);
      l *= 1 - 0.16 * Math.pow(Math.min(1, Math.abs(x - cx) / Math.max(1, w)), 4);
      return mul(SK, Math.round(l / 0.05) * 0.05);
    };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const dx = x - cx;
      // fleece, collar and zip
      if (y >= 146 && Math.abs(dx) <= Math.min(96, 48 + (y - 146) * 1.8)) {
        const ow = Math.max(0, 17 - (y - 146) * 0.85);
        if (Math.abs(dx) < ow) put(base, x, y, y < 152 ? skinAt(x, y, 20) : [236, 234, 228]);
        else { const edge = Math.abs(Math.abs(dx) - ow) < 2; put(base, x, y, edge ? [62, 66, 74] : mul(FL, 0.9 + h2(x, y) * 0.2)); }
        if (ow === 0 && Math.abs(dx) <= 1) put(base, x, y, y % 2 ? [190, 194, 200] : [90, 92, 98]);
        continue;
      }
      if (y >= 126 && y < 150 && Math.abs(dx) <= 17) { put(base, x, y, mul(SK, dx > 6 ? 0.78 : 0.86)); continue; }
      if (y >= 136 && y < 150 && Math.abs(dx) <= 30) { put(base, x, y, mul(FL, 1.1)); continue; }
      // ears
      for (const s of [-1, 1]) { const ex = (x - (cx + s * 41)) / 5, ey = (y - 96) / 10; if (ex * ex + ey * ey <= 1) put(base, x, y, mul(SK, s > 0 ? 0.8 : 0.9)); }
      const w = halfW(y);
      if (w >= 0 && Math.abs(dx) <= w) {
        let c = skinAt(x, y, w);
        if (y < hairline(x) + 2) c = mul([240, 200, 176], 1 - 0.12 * Math.max(0, dx / 40));
        if (y < hairline(x) + 2 && h2(x, y) < 0.12) c = [170, 140, 118];
        if (y > cy + 14 && h2(x, y) < 0.3) c = mul(c, 0.82);
        put(base, x, y, c);
      }
    }
    // eyes, brows, nose, mouth
    for (const ex of [80, 112]) {
      const ey = cy - 6;
      for (let dx = -7; dx <= 7; dx++) {
        const k = 1 - (dx / 7) ** 2, top = Math.round(-2.4 * k), bot = Math.round(1.6 * k);
        for (let dy = top; dy <= bot; dy++) put(base, ex + dx, ey + dy, [238, 234, 228]);
        put(base, ex + dx, ey + top - 1, [96, 64, 52]);
        put(base, ex + dx, ey + bot + 3, mul(SK, 0.88));
        const by = ey - 11 - Math.round(2 * k);
        if (Math.abs(dx) <= 6 || dx === 7 * Math.sign(ex - cx)) { put(base, ex + dx, by, [150, 112, 80]); put(base, ex + dx, by + 1, [130, 96, 70]); }
      }
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) put(base, ex + dx + 1, ey + dy, dx * dx + dy * dy <= 1 ? [28, 28, 34] : [92, 112, 128]);
      put(base, ex, ey - 1, [255, 255, 255]);
    }
    for (let y = cy - 4; y <= cy + 10; y++) put(base, 100, y, mul(SK, 0.86));
    for (let x = 89; x <= 103; x++) put(base, x, cy + 13, mul(SK, 0.84));
    for (const nx of [92, 99]) { put(base, nx, cy + 12, [120, 70, 60]); put(base, nx + 1, cy + 12, [120, 70, 60]); }
    for (let dx = -19; dx <= 19; dx++) {
      const k = (dx / 19) ** 2, top = Math.round(cy + 23 - 3 * k), bot = Math.round(cy + 32 - 8 * k);
      put(base, cx + dx, top, [120, 56, 56]);
      for (let y = top + 1; y < bot; y++) put(base, cx + dx, y, y <= top + 4 ? ((cx + dx) % 5 === 0 ? [205, 200, 192] : [246, 242, 234]) : [96, 34, 40]);
      put(base, cx + dx, bot, [196, 112, 104]);
    }
    for (const s of [-1, 1]) for (let i = 0; i <= 12; i++) put(base, Math.round(cx + s * (13 + i * 0.6)), cy + 12 + i, mul(SK, 0.85));
    // hair: skull cap plus spikes
    const ramp = [[88, 64, 44], [118, 88, 60], [150, 116, 80], [184, 150, 106]];
    const hairPx = (x, y, lift) => {
      if (x < 0 || y < 0 || x >= W || y >= W) return;
      const band = h2(Math.round(x * 0.7 + y * 0.28), 7), j = Math.min(3, Math.max(0, Math.floor(band * 3 + lift * 1.5)));
      put(hair, x, y, ramp[j]); mask[y * W + x] = 1;
    };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const ex = (x - cx) / 45, ey = (y - (cy - 8)) / 57;
      if (ex * ex + ey * ey <= 1 && y < hairline(x) && y < cy + 2) hairPx(x, y, (cy - y) / 90);
    }
    for (let k = 0; k < 19; k++) {
      const a = Math.PI * (1.08 + (k / 18) * 0.84) + (h2(k, 3) - 0.5) * 0.2;
      const bx = cx + Math.cos(a) * 42, by = cy - 8 + Math.sin(a) * 52;
      const lean = (h2(k, 5) - 0.5) * 0.9, len = 12 + h2(k, 9) * 18;
      const dxs = Math.cos(a + lean), dys = Math.sin(a + lean) - 0.35, n = Math.hypot(dxs, dys);
      for (let t = 0; t <= 1; t += 0.02) {
        const px = bx + (dxs / n) * len * t, py = by + (dys / n) * len * t, hw = (1 - t) * 5.5;
        for (let o = -hw; o <= hw; o += 0.5) hairPx(Math.round(px + (-dys / n) * o), Math.round(py + (dxs / n) * o), 0.3 + t);
      }
    }
    const mk = (img) => { const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").putImageData(img, 0, 0); return c; };
    let total = 0; for (const m of mask) total += m;
    return { W, cx, cy, baseCv: mk(base), hairImg: hair, hairCv: mk(hair), mask, total };
  }
  return () => cache || (cache = build());
})();
// Draws the portrait into a 96-unit stage scaled by 2, at 1 portrait pixel per device pixel.
function drawPortrait(ctx, x, y, hairCv, flip) {
  const P = PORTRAIT();
  ctx.save(); ctx.translate(x + (flip ? 96 : 0), y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(P.baseCv, 0, 0, 96, 96); if (hairCv) ctx.drawImage(hairCv, 0, 0, 96, 96);
  ctx.restore();
}
