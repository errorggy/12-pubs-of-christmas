// dome: registered as GAME.dome; play order is GAMES in index.html.
// PS1-style software 3D, after the Red Line look: vertex snap, Gouraud light, affine textures, 15-bit colour with 4x4 Bayer dither, 15 fps.
const DOME = { res: 144, fov: 1.0, ammo: 8, time: 35, speed: 140, blast: 9, pressLen: 18, afterLen: 5, flares: 3, flareCool: 2.5, flareRange: 30 };
const R3 = (() => {
  const N = DOME.res, buf = new Float32Array(N * N * 3), zb = new Float32Array(N * N);
  const cv = Object.assign(document.createElement("canvas"), { width: N, height: N }), cx = cv.getContext("2d"), img = cx.createImageData(N, N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cam = { x: 0, y: 2, z: 0, yaw: 0, pitch: 0.2, F: N / 2 / Math.tan(DOME.fov / 2) };
  const light = (() => { const l = [-0.4, 0.8, -0.45], m = Math.hypot(...l); return l.map((v) => v / m); })();
  let fogCol = [20, 24, 48], ambient = 0.45, fogNear = 60, fogFar = 260;
  function view(x, y, z) {
    const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
    return [x1, dy * cp - z1 * sp, dy * sp + z1 * cp];
  }
  function project(x, y, z) {
    const [vx, vy, vz] = view(x, y, z);
    if (vz < 0.3) return null;
    // vertex snap: whole screen pixels
    return [Math.round(N / 2 + (vx / vz) * cam.F), Math.round(N / 2 - (vy / vz) * cam.F), vz];
  }
  function ray(sx, sy) {
    const x1 = (sx - N / 2) / cam.F, y2 = -(sy - N / 2) / cam.F, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const y1 = y2 * cp + sp, z1 = -y2 * sp + cp, cy = Math.cos(cam.yaw), syw = Math.sin(cam.yaw);
    const x = x1 * cy + z1 * syw, z = -x1 * syw + z1 * cy, m = Math.hypot(x, y1, z);
    return [x / m, y1 / m, z / m];
  }
  function clear(top, bot, stars) {
    for (let y = 0; y < N; y++) {
      const k = y / N, r = lerp(top[0], bot[0], k), g = lerp(top[1], bot[1], k), b = lerp(top[2], bot[2], k);
      for (let x = 0; x < N; x++) { const i = (y * N + x) * 3; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b; zb[y * N + x] = 1e9; }
    }
    if (stars) for (let k = 0; k < 60; k++) { const x = Math.floor(hash(k, 3) * N), y = Math.floor(hash(k, 4) * N * 0.55), i = (y * N + x) * 3, v = 140 + hash(k, 5) * 115; buf[i] = buf[i + 1] = buf[i + 2] = v; }
  }
  function shade(col, n, vz) {
    const l = Math.max(0, n[0] * light[0] + n[1] * light[1] + n[2] * light[2]) * (1 - ambient) + ambient, f = clamp((vz - fogNear) / (fogFar - fogNear));
    return [lerp(col[0] * l, fogCol[0], f), lerp(col[1] * l, fogCol[1], f), lerp(col[2] * l, fogCol[2], f)];
  }
  // one triangle: world points a,b,c, face colour, optional texture {w,h,d} with uvs; screen-linear (affine) interpolation like the PS1
  function tri(a, b, c, col, n, tex, uv, glow) {
    const p = [project(...a), project(...b), project(...c)];
    if (!p[0] || !p[1] || !p[2]) return;
    const cs = p.map((q) => glow ? [lerp(col[0], fogCol[0], clamp((q[2] - fogNear) / (fogFar - fogNear))), lerp(col[1], fogCol[1], clamp((q[2] - fogNear) / (fogFar - fogNear))), lerp(col[2], fogCol[2], clamp((q[2] - fogNear) / (fogFar - fogNear)))] : shade(col, n, q[2]));
    const [p0, p1, p2] = p, area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);
    if (area === 0) return;
    const x0 = Math.max(0, Math.min(p0[0], p1[0], p2[0])), x1 = Math.min(N - 1, Math.max(p0[0], p1[0], p2[0]));
    const y0 = Math.max(0, Math.min(p0[1], p1[1], p2[1])), y1 = Math.min(N - 1, Math.max(p0[1], p1[1], p2[1]));
    if (x0 > x1 || y0 > y1 || x1 - x0 > 600) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const w0 = ((p1[0] - x) * (p2[1] - y) - (p1[1] - y) * (p2[0] - x)) / area, w1 = ((p2[0] - x) * (p0[1] - y) - (p2[1] - y) * (p0[0] - x)) / area, w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * p0[2] + w1 * p1[2] + w2 * p2[2], zi = y * N + x;
      if (z >= zb[zi]) continue;
      zb[zi] = z;
      let r = w0 * cs[0][0] + w1 * cs[1][0] + w2 * cs[2][0], g = w0 * cs[0][1] + w1 * cs[1][1] + w2 * cs[2][1], bl = w0 * cs[0][2] + w1 * cs[1][2] + w2 * cs[2][2];
      if (tex) {
        const u = w0 * uv[0] + w1 * uv[2] + w2 * uv[4], v = w0 * uv[1] + w1 * uv[3] + w2 * uv[5];
        const t = ((((v * tex.h) | 0) % tex.h + tex.h) % tex.h * tex.w + ((((u * tex.w) | 0) % tex.w) + tex.w) % tex.w) * 3;
        if (tex.lit && tex.d[t] > 200) { r = tex.d[t]; g = tex.d[t + 1]; bl = tex.d[t + 2]; }
        else { r *= tex.d[t] / 255; g *= tex.d[t + 1] / 255; bl *= tex.d[t + 2] / 255; }
      }
      const i = zi * 3; buf[i] = r; buf[i + 1] = g; buf[i + 2] = bl;
    }
  }
  function quad(a, b, c, d, col, tex, rep = [1, 1], glow) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const m = Math.hypot(...n) || 1; n = n.map((v) => v / m);
    const [ru, rv] = rep;
    tri(a, b, c, col, n, tex, [0, 0, ru, 0, ru, rv], glow); tri(a, c, d, col, n, tex, [0, 0, ru, rv, 0, rv], glow);
  }
  // box centred at (x,y,z) with size (w,h,d), turned by yaw (and pitch/roll for falling things)
  function box(x, y, z, w, h, d, col, o = {}) {
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0), cpi = Math.cos(o.pitch || 0), spi = Math.sin(o.pitch || 0);
    const P = (px, py, pz) => {
      let X = px * cr - py * sr, Y = px * sr + py * cr, Z = pz;
      [Y, Z] = [Y * cpi - Z * spi, Y * spi + Z * cpi];
      return [x + X * cy + Z * sy, y + Y, z - X * sy + Z * cy];
    };
    const hw = w / 2, hh = h / 2, hd = d / 2, v = [P(-hw, -hh, -hd), P(hw, -hh, -hd), P(hw, hh, -hd), P(-hw, hh, -hd), P(-hw, -hh, hd), P(hw, -hh, hd), P(hw, hh, hd), P(-hw, hh, hd)];
    const t = o.tex, rs = o.rep || [1, 1];
    quad(v[0], v[1], v[2], v[3], col, t, rs, o.glow); quad(v[5], v[4], v[7], v[6], col, t, rs, o.glow);
    quad(v[4], v[0], v[3], v[7], col, o.sideTex || t, o.sideRep || rs, o.glow); quad(v[1], v[5], v[6], v[2], col, o.sideTex || t, o.sideRep || rs, o.glow);
    if (!o.noTop) quad(v[3], v[2], v[6], v[7], o.top || col, null, [1, 1], o.glow);
    quad(v[4], v[5], v[1], v[0], col, null, [1, 1], o.glow);
  }
  function blob(x, y, z, size, col) {
    const p = project(x, y, z); if (!p) return;
    const s = Math.min(5, Math.max(1, Math.round((size / p[2]) * cam.F)));
    for (let yy = p[1] - s; yy <= p[1] + s; yy++) for (let xx = p[0] - s; xx <= p[0] + s; xx++) {
      if (xx < 0 || yy < 0 || xx >= N || yy >= N || (xx - p[0]) ** 2 + (yy - p[1]) ** 2 > s * s + 1) continue;
      const zi = yy * N + xx; if (p[2] > zb[zi]) continue;
      const i = zi * 3, a = col[3] ?? 1; buf[i] = lerp(buf[i], col[0], a); buf[i + 1] = lerp(buf[i + 1], col[1], a); buf[i + 2] = lerp(buf[i + 2], col[2], a);
    }
  }
  // 15-bit colour with ordered dither, then out to the canvas
  function present(ctx) {
    const d = img.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 3, o = (y * N + x) * 4, th = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 8.2;
      d[o] = Math.min(255, Math.max(0, Math.round((buf[i] + th) / 8.226) * 8.226)); d[o + 1] = Math.min(255, Math.max(0, Math.round((buf[i + 1] + th) / 8.226) * 8.226));
      d[o + 2] = Math.min(255, Math.max(0, Math.round((buf[i + 2] + th) / 8.226) * 8.226)); d[o + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, 96, 96);
  }
  const setFog = (c, a, n, f) => { fogCol = c; ambient = a; fogNear = n; fogFar = f; };
  return { N, cam, project, ray, clear, tri, quad, box, blob, present, setFog };
})();
function domeTex(w, h, fn, lit) {
  const d = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y); d.set(c, (y * w + x) * 3); }
  return { w, h, d, lit };
}
const DTEX = {
  windows: domeTex(16, 16, (x, y) => (x % 4 === 0 || y % 4 === 0) ? [150, 140, 130] : hash(Math.floor(x / 4) * 7 + Math.floor(y / 4), 11) < 0.35 ? [255, 214, 130] : [60, 64, 80], true),
  sand: domeTex(16, 16, (x, y) => { const v = 180 + hash(x, y + 50) * 50; return (x === 0 || y === 0) ? [140, 130, 110] : [v, v * 0.88, v * 0.7]; }),
  curtain: domeTex(8, 8, (x) => x % 4 < 2 ? [60, 70, 140] : [44, 52, 110]),
  flag: domeTex(32, 24, (x, y) => {
    if ((y >= 3 && y <= 5) || (y >= 18 && y <= 20)) return [20, 60, 200];
    const dx = x - 16, dy = y - 12, a = Math.abs(dx) * 0.87, r = Math.max(a + Math.abs(dy) * 0.5, Math.abs(dy));
    const tri1 = dy > -5 && a * 1.15 < (dy + 5) * 0.67 && dy < 3, tri2 = dy < 5 && a * 1.15 < (5 - dy) * 0.67 && dy > -3;
    return (tri1 || tri2) && !(r < 2.3) ? [20, 60, 200] : [235, 235, 240];
  }),
  wood: domeTex(8, 8, (x, y) => { const v = 120 + ((x * 3 + y) % 5) * 8; return [v, v * 0.6, v * 0.35]; }),
};
function newDome() {
  return { type: "dome", t: 0, frame: -1, ammo: DOME.ammo, left: DOME.time, missiles: [], smoke: [], fx: [], santa: { x: -90, y: 38, z: 120, dead: false, vy: 0, spin: 0, flares: DOME.flares, lastFlare: -99 }, flares: [], flash: 0,
    phase: "fight", pressT: 0, page: 0, aim: null, result: null };
}
function santaPos(t) {
  return { x: Math.sin(t * 0.32) * 55, y: 44 + Math.sin(t * 0.9) * 7, z: 82 + Math.cos(t * 0.21) * 15 };
}
function drawSleigh(s, yaw, roll, pitch) {
  const o = { yaw, roll, pitch }, fx = Math.sin(yaw), fz = Math.cos(yaw), at = (f, u = 0, side = 0) => [s.x + fx * f + fz * side, s.y + u, s.z + fz * f - fx * side];
  R3.box(...at(0, 0), 3.4, 1.4, 5, [200, 20, 20], o);
  R3.box(...at(0, -1.1, -1.1), 0.3, 0.3, 6, [230, 190, 60], o); R3.box(...at(0, -1.1, 1.1), 0.3, 0.3, 6, [230, 190, 60], o);
  R3.box(...at(-1.2, 1.3), 2, 1.6, 1.4, [200, 30, 30], o); R3.box(...at(-1.2, 2.5), 1.1, 1.1, 1.1, [255, 200, 170], o);
  R3.box(...at(-0.9, 2.2), 1.2, 0.9, 0.5, [250, 250, 250], o); R3.box(...at(-1.2, 3.3), 1.2, 0.6, 1.2, [210, 20, 20], { ...o });
  R3.box(...at(-2.2, 1.4), 1.8, 1.8, 1.8, [120, 80, 40], o);
  for (let k = 0; k < 4; k++) {
    const f = 5 + Math.floor(k / 2) * 4.5, side = k % 2 ? 1.2 : -1.2, bob = Math.sin(s.t * 12 + k) * 0.4;
    R3.box(...at(f, bob, side), 0.9, 1.1, 2.4, [130, 80, 40], o); R3.box(...at(f + 1.4, bob + 0.9, side), 0.7, 0.7, 0.9, [140, 90, 45], o);
    R3.box(...at(f + 1.3, bob + 1.6, side), 0.15, 0.8, 0.15, [220, 200, 160], o);
    if (k === 3) R3.blob(...at(f + 1.9, bob + 0.9, side), 0.35, [255, 30, 30]);
  }
}
// the hit breaks the rig into pieces that tumble and slam into the ground
function breakSleigh(g, s) {
  const r = (a) => (Math.random() - 0.5) * a, base = { x: s.x, y: s.y, z: s.z, landed: false, bounced: false, rx: 0, ry: Math.atan2(s.vx || 1, s.vz || 0) };
  g.fires = []; g.debris = [
    { ...base, kind: "sleigh", vx: (s.vx || 0) * 0.3, vy: 3, vz: (s.vz || 0) * 0.3 + 4, vr: 5 },
    { ...base, kind: "santa", vx: r(16), vy: 10, vz: r(10), vr: 9 },
    ...[0, 1, 2, 3].map((k) => ({ ...base, kind: "deer", x: s.x + Math.sin(base.ry) * (5 + Math.floor(k / 2) * 4.5), z: s.z + Math.cos(base.ry) * (5 + Math.floor(k / 2) * 4.5), vx: r(22), vy: 4 + Math.random() * 8, vz: r(16), vr: r(14), nose: k === 3 })),
  ];
}
function updateDebris(g, dt) {
  for (const d of g.debris) {
    if (d.landed) continue;
    d.vy -= 34 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.rx += d.vr * dt;
    if (Math.random() < dt * 25) g.smoke.push({ x: d.x, y: d.y, z: d.z, s: 1, life: 1.4, c: [50, 50, 50, 0.8] }), g.fx.push({ x: d.x, y: d.y, z: d.z, vx: 0, vy: 0, vz: 0, s: 0.8, life: 0.25, c: [255, 140, 30] });
    if (d.y <= 0.8) {
      const big = d.kind !== "deer";
      domeBoom(g, d.x, 0.5, d.z, big);
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.fx.push({ x: d.x, y: 0.6, z: d.z, vx: Math.cos(a) * 14, vy: 1, vz: Math.sin(a) * 14, s: 1.2, life: 0.9, c: [150, 130, 100, 0.8] }); }
      g.shake = Math.max(g.shake || 0, big ? 1.4 : 0.7);
      if (!d.bounced && !big) { d.bounced = true; d.y = 0.8; d.vy = -d.vy * 0.3; d.vx *= 0.4; d.vz *= 0.4; continue; }
      d.landed = true; d.y = 0.5; d.rx = Math.round(d.rx / Math.PI) * Math.PI + 0.4; g.fires.push({ x: d.x, z: d.z, seed: g.fires.length + 7 });
    }
  }
}
function drawDebris(d, t) {
  const cr = Math.cos(d.rx), sr = Math.sin(d.rx), cy = Math.cos(d.ry), sy = Math.sin(d.ry);
  const at = (ox, oy, oz) => { const X = ox, Y = oy * cr - oz * sr, Z = oy * sr + oz * cr; return [d.x + X * cy + Z * sy, d.y + Y, d.z - X * sy + Z * cy]; };
  const o = { yaw: d.ry, pitch: d.rx }, burnt = d.landed ? 0.45 : 1, c = (rgb) => rgb.map((v) => v * burnt);
  if (d.kind === "sleigh") {
    R3.box(...at(0, 0, 0), 3.4, 1.4, 5, c([200, 20, 20]), o);
    R3.box(...at(-1.1, -1.1, 0), 0.3, 0.3, 6, c([230, 190, 60]), o); R3.box(...at(1.1, -1.1, 0), 0.3, 0.3, 6, c([230, 190, 60]), o);
    R3.box(...at(0, 1.4, -2.2), 1.8, 1.8, 1.8, c([120, 80, 40]), o);
  } else if (d.kind === "santa") {
    R3.box(...at(0, 0, 0), 2, 1.6, 1.4, c([200, 30, 30]), o); R3.box(...at(0, 1.2, 0), 1.1, 1.1, 1.1, c([255, 200, 170]), o);
    R3.box(...at(0, 0.9, 0.4), 1.2, 0.9, 0.5, c([250, 250, 250]), o); R3.box(...at(0, 2, 0), 1.2, 0.6, 1.2, c([210, 20, 20]), o);
  } else {
    R3.box(...at(0, 0, 0), 0.9, 1.1, 2.4, c([130, 80, 40]), o); R3.box(...at(0, 0.9, 1.4), 0.7, 0.7, 0.9, c([140, 90, 45]), o);
    R3.box(...at(0, 1.6, 1.3), 0.15, 0.8, 0.15, c([220, 200, 160]), o);
    if (d.nose) R3.blob(...at(0, 0.9, 1.9), 0.35, [255, 30, 30]);
  }
}
function renderFight(g) {
  const t = g.t, cam = R3.cam;
  const sh = g.shake || 0;
  cam.baseF ??= cam.F; cam.F = cam.baseF * (g.zoom || 1);
  Object.assign(cam, { x: Math.sin(t * 0.7) * 0.15 + (Math.random() - 0.5) * sh, y: 2 + Math.sin(t * 1.1) * 0.08 + (Math.random() - 0.5) * sh, z: 0, yaw: g.camYaw || 0, pitch: (g.camPitch ?? 0.2) + (Math.random() - 0.5) * sh * 0.04 });
  R3.setFog([22, 26, 52], 0.42, 70, 300);
  R3.clear([6, 8, 26], [40, 40, 70], true);
  R3.blob(-60, 120, 300, 9, [240, 240, 220]);
  // ground in small tiles so the affine warp stays small, like PS1 games did
  for (let gx = -12; gx < 12; gx += 4) R3.quad([gx, 0, 10], [gx + 4, 0, 10], [gx + 4, 0, 2], [gx, 0, 2], [110, 100, 90], DTEX.sand, [0.4, 0.8]);
  for (let gz = 10; gz < 250; gz += 20) for (let gx = -150; gx < 150; gx += 20) R3.quad([gx, 0, gz + 20], [gx + 20, 0, gz + 20], [gx + 20, 0, gz], [gx, 0, gz], [110, 100, 90], DTEX.sand, [2, 2]);
  for (let k = 0; k < 34; k++) {
    const bx = -140 + hash(k, 21) * 280, bz = 100 + hash(k, 22) * 150, w = 10 + hash(k, 23) * 14, h = 8 + hash(k, 24) * 30;
    R3.box(bx, h / 2, bz, w, h, w, [170, 160, 150], { tex: DTEX.windows, rep: [Math.round(w / 6), Math.round(h / 6)], top: [70, 70, 80] });
  }
  // launcher battery in the foreground
  if (!g.santa.dead) R3.box(4.6, 0.7, 8, 2.6, 1.6, 2.4, [150, 160, 120], { pitch: -0.5 });
  if (!g.santa.dead) for (let k = 0; k < DOME.ammo; k++) R3.box(3.65 + (k % 4) * 0.62, 1.1 + Math.floor(k / 4) * 0.6, 7.3, 0.45, 0.45, 0.3, k < DOME.ammo - g.ammo ? [20, 20, 20] : [180, 180, 170], { pitch: -0.5 });
  const s = g.santa;
  if (!s.dead) drawSleigh({ ...s, t }, Math.atan2(s.vx || 1, s.vz || 0), 0, 0);
  for (const d of g.debris || []) drawDebris(d, t);
  for (const f of g.fires || []) { const k = hash(Math.floor(t * 15), f.seed); R3.blob(f.x, 0.8 + k, f.z, 1.6 + k, [255, 120 + k * 100, 20]); R3.blob(f.x + 1, 2 + k * 2, f.z, 0.9, [255, 230, 120, 0.8]); }
  for (const p of g.smoke) R3.blob(p.x, p.y, p.z, p.s, p.c);
  for (const f of g.flares) { R3.blob(f.x, f.y, f.z, 1.1, [255, 250, 220]); R3.blob(f.x, f.y + 0.6, f.z, 0.8, [255, 170, 60, 0.7]); }
  for (const m of g.missiles) { R3.blob(m.x, m.y, m.z, 0.5, [255, 255, 255]); R3.blob(m.x - m.dx * 1.2, m.y - m.dy * 1.2, m.z - m.dz * 1.2, 0.7, [255, 180, 60]); }
  for (const f of g.fx) R3.blob(f.x, f.y, f.z, f.s, f.c);
}
// low-poly onlooker; a raised phone glows
function domePerson(x, z, yaw, col, phone, t, k) {
  const o = { yaw }, f = (ox, oy, oz) => [x + ox * Math.cos(yaw) + oz * Math.sin(yaw), oy, z - ox * Math.sin(yaw) + oz * Math.cos(yaw)];
  R3.box(...f(-0.15, 0.45, 0), 0.22, 0.9, 0.25, [40, 40, 60], o); R3.box(...f(0.15, 0.45, 0), 0.22, 0.9, 0.25, [40, 40, 60], o);
  R3.box(...f(0, 1.25, 0), 0.6, 0.75, 0.35, col, o); R3.box(...f(0, 1.85, 0), 0.38, 0.4, 0.38, [225, 180, 150], { yaw: yaw + Math.sin(t + k) * 0.2 });
  R3.box(...f(0, 2.07, 0), 0.4, 0.1, 0.4, [[40, 30, 20], [200, 170, 90], [90, 50, 30]][k % 3], o);
  if (phone) { R3.box(...f(0.38, 1.7, 0.35), 0.14, 0.6, 0.14, col, { yaw, pitch: -1.1 }); R3.box(...f(0.38, 1.95, 0.6), 0.16, 0.26, 0.04, [20, 20, 20], o); R3.blob(...f(0.38, 1.95, 0.57), 0.12, [200, 230, 255]); }
  else { R3.box(...f(-0.4, 1.2, 0), 0.15, 0.7, 0.15, col, o); R3.box(...f(0.4, 1.2, 0), 0.15, 0.7, 0.15, col, o); }
}
// a reindeer on its back, legs up
function domeDeadDeer(x, z, yaw, nose) {
  const o = { yaw, roll: Math.PI }, f = (ox, oy, oz) => [x + ox * Math.cos(yaw) + oz * Math.sin(yaw), oy, z - ox * Math.sin(yaw) + oz * Math.cos(yaw)];
  R3.box(...f(0, 0.5, 0), 0.9, 0.9, 2.2, [90, 55, 30], o); R3.box(...f(0, 0.35, 1.4), 0.6, 0.6, 0.8, [100, 60, 32], o);
  for (const [lx, lz] of [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]]) R3.box(...f(lx, 1.4, lz), 0.14, 1.1, 0.14, [80, 50, 28], { yaw, roll: lx * 0.3 });
  R3.box(...f(0.3, 0.1, 1.7), 0.1, 0.7, 0.1, [200, 190, 160], { yaw, roll: 1.2 }); R3.box(...f(-0.3, 0.1, 1.7), 0.1, 0.7, 0.1, [200, 190, 160], { yaw, roll: -1.2 });
  if (nose) R3.blob(...f(0, 0.35, 1.85), 0.18, [255, 30, 30]);
}
// irregular dark pool on the ground, a few overlapping polygons
function domePool(x, z, r) {
  for (let k = 0; k < 4; k++) {
    const cx = x + Math.sin(k * 2.3 + x) * r * 0.35, cz = z + Math.cos(k * 1.7 + z) * r * 0.35, rr = r * (0.55 + hash(k, Math.round(x * 10)) * 0.4), n = 7, pts = [];
    for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2, q = rr * (0.7 + hash(j, k + Math.round(z * 10)) * 0.4); pts.push([cx + Math.cos(a) * q, 0.03 + k * 0.004, cz + Math.sin(a) * q]); }
    for (let j = 1; j < n - 1; j++) R3.quad(pts[0], pts[j], pts[j + 1], pts[j + 1], k % 2 ? [90, 4, 6] : [120, 8, 10], null);
  }
}
function renderAfter(g) {
  const t = g.afterT, cam = R3.cam, a = 0.6 + t * 0.12, siren = Math.floor(t * 4) % 2;
  cam.baseF ??= cam.F; cam.F = cam.baseF * 1.1;
  Object.assign(cam, { x: Math.sin(a) * 15, y: 6, z: -Math.cos(a) * 15, yaw: -a, pitch: -0.36 });
  R3.setFog([18, 20, 40], 0.5, 12, 45);
  R3.clear([8, 10, 28], [30, 30, 55], true);
  for (let gz = -16; gz < 16; gz += 4) for (let gx = -16; gx < 16; gx += 4) R3.quad([gx, 0, gz + 4], [gx + 4, 0, gz + 4], [gx + 4, 0, gz], [gx, 0, gz], [90, 80, 70], DTEX.sand, [0.5, 0.5]);
  R3.quad([-2.5, 0.02, 2], [2.5, 0.02, 2], [2.5, 0.02, -2], [-2.5, 0.02, -2], [25, 20, 18], null);
  // the wreck: burnt sleigh on its side, Santa face down with his boots up, his hat in the sand
  R3.box(0.4, 0.8, 0.2, 3.2, 1.3, 2, [70, 12, 12], { yaw: 0.5, roll: 1.2 }); R3.box(-0.6, 0.2, 1.4, 0.25, 0.25, 4, [120, 100, 40], { yaw: 0.9, roll: 0.4 });
  R3.box(-1.8, 0.25, -1.2, 1.9, 0.5, 0.9, [170, 20, 20], { yaw: 0.3 }); R3.box(-2.9, 0.25, -1.5, 0.6, 0.5, 0.6, [235, 235, 235], { yaw: 0.3 });
  R3.box(-0.9, 0.7, -0.95, 0.35, 0.9, 0.35, [20, 20, 20], { yaw: 0.3, roll: -0.3 }); R3.box(-1.3, 0.7, -0.75, 0.35, 0.9, 0.35, [20, 20, 20], { yaw: 0.3, roll: 0.2 });
  R3.box(-3.4, 0.2, 0.2, 0.7, 0.35, 0.7, [200, 20, 20], { yaw: 1 }); R3.blob(-3.7, 0.4, 0.5, 0.2, [240, 240, 240]);
  for (const [px, pz, r] of [[-1.6, -1.1, 2.2], [2.8, -1.6, 1.5], [3.2, 1.6, 1.4], [-0.4, 3.4, 1.5], [1.2, -3.6, 1.6], [-3.3, 0.3, 0.8]]) domePool(px, pz, r);
  domeDeadDeer(2.8, -1.6, 0.4, false); domeDeadDeer(3.2, 1.6, -0.6, false); domeDeadDeer(-0.4, 3.4, 1.4, false); domeDeadDeer(1.2, -3.6, 2.4, true);
  for (let k = 0; k < 7; k++) { const bx = Math.sin(k * 2.1) * 3, bz = Math.cos(k * 1.7) * 3; R3.box(bx, 0.25, bz, 0.5, 0.5, 0.5, [[200, 30, 30], [40, 150, 60], [230, 210, 60]][k % 3], { yaw: k }); }
  for (let k = 0; k < 4; k++) { const fl = hash(Math.floor(t * 15), k + 3); R3.blob(Math.sin(k * 1.9) * 1.5, 0.6 + fl, Math.cos(k * 1.3) * 1.2, 0.5 + fl * 0.4, [255, 140 + fl * 90, 30]); }
  for (let k = 0; k < 10; k++) { const h = ((t * 0.8 + k * 0.4) % 4); R3.blob(Math.sin(k) * 0.8 + h * 0.4, 1 + h * 2, Math.cos(k) * 0.8, 0.4 + h * 0.3, [50, 50, 55, 0.7]); }
  // police tape and the crowd behind it
  for (let k = 0; k < 8; k++) { const a0 = (k / 8) * Math.PI * 2, a1 = ((k + 1) / 8) * Math.PI * 2, r = 6.5; R3.box(Math.sin(a0) * r, 0.5, Math.cos(a0) * r, 0.1, 1, 0.1, [220, 220, 220]); R3.quad([Math.sin(a0) * r, 0.95, Math.cos(a0) * r], [Math.sin(a1) * r, 0.95, Math.cos(a1) * r], [Math.sin(a1) * r, 0.8, Math.cos(a1) * r], [Math.sin(a0) * r, 0.8, Math.cos(a0) * r], [240, 210, 40], null, [1, 1], true); }
  const cols = [[60, 80, 160], [160, 60, 60], [60, 130, 80], [130, 110, 70], [90, 90, 100], [170, 120, 40], [100, 60, 130], [50, 50, 60]];
  for (let k = 0; k < 9; k++) { const ang = (k / 9) * Math.PI * 2 + 0.3, r = 7.6 + (k % 2) * 0.8; domePerson(Math.sin(ang) * r, Math.cos(ang) * r, ang + Math.PI, cols[k % cols.length], k % 3 !== 1, t, k); }
  R3.blob(8, 1.6, 8, 0.5, siren ? [255, 40, 40] : [40, 80, 255]); R3.blob(8.8, 1.6, 8, 0.5, siren ? [40, 80, 255] : [255, 40, 40]);
  R3.box(8.4, 0.8, 8.6, 1.8, 1.2, 3.6, [220, 220, 230]);
}
function renderPress(g) {
  const t = g.pressT, cam = R3.cam, talk = Math.floor(t * 8) % 2;
  cam.F = cam.baseF ?? cam.F;
  Object.assign(cam, { x: Math.sin(t * 0.6) * 0.1, y: 1.6 + Math.sin(t * 0.9) * 0.03, z: -6.5 + Math.min(1.2, t * 0.12), yaw: Math.sin(t * 0.4) * 0.02, pitch: 0.02 });
  R3.setFog([30, 30, 40], 0.55, 20, 60);
  R3.clear([30, 34, 70], [20, 22, 40], false);
  R3.quad([-6, 0, 3], [6, 0, 3], [6, 5, 3], [-6, 5, 3], [120, 130, 200], DTEX.curtain, [12, 1]);
  R3.quad([-6, 0, -8], [6, 0, -8], [6, 0, 3], [-6, 0, 3], [70, 50, 50], null);
  for (const fx of [-2.4, 2.4]) { R3.box(fx, 1.6, 2.4, 0.08, 3.2, 0.08, [200, 180, 80]); R3.quad([fx + 0.05, 3.1, 2.38], [fx + 1.5 * Math.sign(fx || 1), 3.1 - Math.sin(t * 2 + fx) * 0.04, 2.38], [fx + 1.5 * Math.sign(fx || 1), 2.1 - Math.sin(t * 2 + fx) * 0.04, 2.38], [fx + 0.05, 2.1, 2.38], [255, 255, 255], DTEX.flag, [1, 1]); }
  // the speaker
  const nod = Math.sin(t * 3) * 0.05;
  R3.box(0, 1.35, 1.2, 1.1, 1.2, 0.5, [30, 34, 48]);
  R3.box(0, 1.45, 0.94, 0.28, 0.8, 0.04, [240, 240, 240]); R3.box(0, 1.4, 0.92, 0.12, 0.7, 0.04, [40, 60, 150]);
  R3.box(0, 2.25, 1.2, 0.5, 0.6, 0.5, [225, 175, 145], { pitch: nod });
  R3.box(0, 2.58, 1.25, 0.52, 0.12, 0.5, [200, 200, 205]); R3.box(-0.26, 2.35, 1.25, 0.06, 0.35, 0.45, [190, 190, 195]); R3.box(0.26, 2.35, 1.25, 0.06, 0.35, 0.45, [190, 190, 195]);
  R3.box(-0.11, 2.32, 0.94, 0.08, 0.05, 0.02, [20, 20, 20]); R3.box(0.11, 2.32, 0.94, 0.08, 0.05, 0.02, [20, 20, 20]);
  R3.box(0, 2.1 - (talk ? 0.02 : 0), 0.94, 0.16, talk ? 0.08 : 0.03, 0.02, [90, 30, 30]);
  const wave = Math.sin(t * 2.5) * 0.3;
  R3.box(-0.75, 1.55, 0.9, 0.25, 0.8, 0.25, [30, 34, 48], { roll: 0.5 + wave, pitch: -0.6 }); R3.box(-1.0, 1.95 + wave * 0.4, 0.6, 0.2, 0.2, 0.2, [225, 175, 145]);
  R3.box(0.7, 1.4, 1.0, 0.25, 0.8, 0.25, [30, 34, 48], { roll: -0.2 });
  // podium with a seal
  R3.box(0, 0.6, 0.3, 1.4, 1.2, 0.8, [110, 70, 40], { tex: DTEX.wood, rep: [3, 2] });
  R3.blob(0, 0.75, -0.11, 0.22, [230, 200, 90]); R3.blob(0, 0.75, -0.12, 0.13, [40, 60, 150]);
  R3.box(-0.2, 1.3, 0.1, 0.06, 0.3, 0.06, [30, 30, 30], { roll: 0.2 }); R3.box(0.2, 1.3, 0.1, 0.06, 0.3, 0.06, [30, 30, 30], { roll: -0.2 });
}
// painted caricature in the same style as the pub 5 Santa
function drawPressPainted(ctx, g) {
  const t = g.pressT, talk = Math.abs(Math.sin(t * 14)) * (Math.sin(t * 3.1) > -0.6 ? 1 : 0.2), nod = Math.sin(t * 2.2) * 0.8, zoom = 1 + Math.min(0.15, t * 0.02);
  const E = (x, y, rx, ry, f) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); };
  const G = (x, y, r, st) => { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  ctx.save(); ctx.translate(48, 60); ctx.scale(zoom, zoom); ctx.translate(-48, -60);
  ctx.fillStyle = G(48, 30, 70, [[0, "#3a4a8a"], [1, "#0c1028"]]); ctx.fillRect(-10, -10, 116, 116);
  // flags either side
  for (const fx of [10, 86]) {
    ctx.fillStyle = "#c8b060"; ctx.fillRect(fx - 0.5, 8, 1, 60);
    const wv = Math.sin(t * 2 + fx) * 1.5, d = fx < 48 ? 1 : -1;
    ctx.fillStyle = "#eee"; ctx.beginPath(); ctx.moveTo(fx, 10); ctx.quadraticCurveTo(fx + d * 8, 10 + wv, fx + d * 15, 11); ctx.lineTo(fx + d * 15, 31); ctx.quadraticCurveTo(fx + d * 8, 30 + wv, fx, 30); ctx.fill();
    ctx.fillStyle = "#2850b0"; ctx.fillRect(Math.min(fx, fx + d * 15), 13 + wv * 0.3, 15, 2); ctx.fillRect(Math.min(fx, fx + d * 15), 25 + wv * 0.3, 15, 2);
    ctx.strokeStyle = "#2850b0"; ctx.lineWidth = 0.7; const cx = fx + d * 7.5, cy = 20 + wv * 0.3;
    for (const r of [0, Math.PI]) { ctx.beginPath(); for (let k = 0; k < 4; k++) { const a = r + k * Math.PI * 2 / 3 - Math.PI / 2; ctx[k ? "lineTo" : "moveTo"](cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.6); } ctx.stroke(); }
  }
  ctx.save(); ctx.translate(48, 40 + nod * 0.3);
  // suit, shirt, tie
  ctx.fillStyle = G(6, 30, 40, [[0, "#2a2e3a"], [1, "#0a0c12"]]); ctx.beginPath(); ctx.moveTo(-30, 60); ctx.quadraticCurveTo(-28, 18, -10, 14); ctx.lineTo(10, 14); ctx.quadraticCurveTo(28, 18, 30, 60); ctx.fill();
  ctx.fillStyle = "#e8eaf0"; ctx.beginPath(); ctx.moveTo(-6, 13); ctx.lineTo(6, 13); ctx.lineTo(0, 30); ctx.fill();
  ctx.fillStyle = "#2a4aa0"; ctx.beginPath(); ctx.moveTo(-1.6, 15); ctx.lineTo(1.6, 15); ctx.lineTo(2.4, 30); ctx.lineTo(0, 33); ctx.lineTo(-2.4, 30); ctx.fill();
  // neck and head, rotund jowls
  E(0, 11, 7, 5, "#b87860");
  ctx.translate(0, nod * 0.4); ctx.rotate(Math.sin(t * 0.9) * 0.04);
  E(0, -2, 13, 15.5, G(4, -6, 20, [[0, "#f0c0a0"], [0.6, "#c88a6e"], [1, "#6a3a2c"]]));
  E(-8.5, 6, 6, 6, "rgba(170,100,80,0.35)"); E(8.5, 6, 6, 6, "rgba(200,120,100,0.3)");
  E(-13, 0, 2.2, 3.8, "#a86a54"); E(13, 0, 2.2, 3.8, "#d09078");
  // receding silver hair: bald crown, swept sides
  ctx.fillStyle = G(0, -14, 16, [[0, "#d8d8dc"], [1, "#8a8a90"]]);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 13.5, 4); ctx.quadraticCurveTo(d * 15.5, -10, d * 7, -16); ctx.quadraticCurveTo(d * 9, -9, d * 11.5, 3); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-8, -15.5); ctx.quadraticCurveTo(0, -19.5, 8, -15.5); ctx.quadraticCurveTo(0, -16.5, -8, -15.5); ctx.fill();
  E(0, -12, 8, 3.5, "rgba(255,230,210,0.25)");
  // brows, eyes, bags
  ctx.strokeStyle = "#7a7a80"; ctx.lineWidth = 1.2;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 2, -6.5 - talk * 0.6); ctx.quadraticCurveTo(d * 5.5, -8 - talk * 0.8, d * 9, -6.2); ctx.stroke(); }
  for (const d of [-1, 1]) {
    E(d * 5.3, -3.2, 2.6, 1.3, "#f0e8e0"); E(d * 5.3 + 0.3, -3.2, 1.1, 1.1, "#3a2a20"); E(d * 5.3 + 0.3, -3.2, 0.5, 0.5, "#000"); E(d * 5.3 + 0.7, -3.6, 0.25, 0.25, "#fff");
    ctx.fillStyle = "rgba(120,60,45,0.8)"; ctx.beginPath(); ctx.ellipse(d * 5.3, -3.9, 2.9, 1, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = "rgba(110,55,40,0.6)"; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.ellipse(d * 5.3, -1.6, 2.4, 0.9, 0, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // nose and nasolabial folds
  ctx.fillStyle = "rgba(150,80,60,0.55)"; ctx.beginPath(); ctx.moveTo(-0.6, -3); ctx.quadraticCurveTo(-3, 3.5, -2.2, 4.2); ctx.lineTo(2.4, 4.2); ctx.quadraticCurveTo(3, 3.5, 0.8, -3); ctx.fill();
  E(0.4, 3.6, 2.6, 1.6, G(1, 3, 3, [[0, "#f0b090"], [1, "#b07058"]])); E(-1, 4.6, 0.7, 0.4, "#5a2a20"); E(1.6, 4.6, 0.7, 0.4, "#5a2a20");
  ctx.strokeStyle = "rgba(110,55,40,0.6)"; ctx.lineWidth = 0.5;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 3.5, 3); ctx.quadraticCurveTo(d * 6, 7, d * 5.5, 10); ctx.stroke(); }
  // talking mouth
  E(0, 8.6, 3.6, 0.6 + talk * 1.8, "#3a0c0c"); if (talk > 0.4) { ctx.fillStyle = "#eee"; ctx.fillRect(-2.2, 7.9, 4.4, 0.7); }
  ctx.strokeStyle = "#8a4a40"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(0, 8.6, 3.8, 0.8 + talk * 1.8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // pointing hand for emphasis
  const hp = Math.sin(t * 2.5);
  ctx.fillStyle = "#1a1c26"; ctx.beginPath(); ctx.moveTo(20, 80); ctx.quadraticCurveTo(30, 66, 34 + hp * 2, 56 - hp * 3); ctx.lineTo(38 + hp * 2, 58 - hp * 3); ctx.quadraticCurveTo(34, 70, 30, 82); ctx.fill();
  E(36 + hp * 2, 54 - hp * 3, 2.6, 3, "#d8a080"); ctx.fillStyle = "#d8a080"; ctx.fillRect(35.3 + hp * 2, 47 - hp * 3, 1.4, 5);
  // podium with seal and microphones
  ctx.fillStyle = G(48, 70, 40, [[0, "#7a5030"], [1, "#2a1608"]]); ctx.beginPath(); ctx.moveTo(26, 68); ctx.lineTo(70, 68); ctx.lineTo(66, 100); ctx.lineTo(30, 100); ctx.fill();
  E(48, 80, 6, 6, "#c8a850"); E(48, 80, 4.6, 4.6, "#2a4aa0"); E(48, 80, 2, 2, "#c8a850");
  for (const [mx, a] of [[44, 0.3], [52, -0.3], [48, 0]]) { ctx.save(); ctx.translate(mx, 68); ctx.rotate(a); ctx.fillStyle = "#222"; ctx.fillRect(-0.4, -10, 0.8, 10); E(0, -10.5, 1.2, 2, "#333"); ctx.restore(); }
  ctx.restore();
  // camera flashes from the press pack
  for (let k = 0; k < 3; k++) if (hash(Math.floor(t * 7), k + 40) < 0.1) { const x = hash(k, Math.floor(t * 7)) * 96, y = 70 + hash(k + 9, Math.floor(t * 7)) * 20; ctx.fillStyle = G(x, y, 14, [[0, "rgba(255,255,255,0.9)"], [1, "rgba(255,255,255,0)"]]); ctx.fillRect(x - 14, y - 14, 28, 28); }
}
const PRESS_LINES = [["WE HAVE SUCCESSFULLY", "PUT A STOP TO THE"], ["TERRORIST THREAT TO", "THIS GLORIOUS NATION."], ["THE NORTH POLE WAS", "TWO WEEKS AWAY FROM"], ["A NUCLEAR WEAPON.", "TWO WEEKS!"]];
function drawDome(ctx, g, now) {
  const f = Math.floor(g.t * 15);
  if (f !== g.frame) { g.frame = f; if (g.phase === "press") renderPress(g); else if (g.phase === "after") renderAfter(g); else renderFight(g); }
  if (g.phase === "press") drawPressPainted(ctx, g); else R3.present(ctx);
  if (g.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${Math.min(1, g.flash * 2).toFixed(2)})`; ctx.fillRect(0, 0, 96, 96); }
  if (g.phase === "after") {
    ctx.fillStyle = "#c00"; ctx.fillRect(0, 2, 22, 7); text(ctx, "LIVE", 11, 3, C.w, 1, "c");
    ctx.fillStyle = "#000c"; ctx.fillRect(0, 80, 96, 10); text(ctx, "CRASH SITE: SANTA DOWN", 48, 82, C.y, 1, "c", C.k);
    if (g.afterT > 1.5) text(ctx, "TAP TO SKIP", 94, 91, "#888", 1, "r");
    return;
  }
  if (g.phase === "press") {
    ctx.fillStyle = "#c00"; ctx.fillRect(0, 2, 22, 7); text(ctx, "LIVE", 11, 3, C.w, 1, "c");
    ctx.fillStyle = "#123a"; ctx.fillRect(0, 60, 64, 9); ctx.fillStyle = "#26c"; ctx.fillRect(0, 60, 3, 9); text(ctx, "B. NETANYAHU", 6, 62, C.w, 1, "l");
    const page = PRESS_LINES[Math.min(PRESS_LINES.length - 1, Math.floor(g.pressT / (DOME.pressLen / PRESS_LINES.length)))], chars = Math.floor((g.pressT % (DOME.pressLen / PRESS_LINES.length)) * 18);
    ctx.fillStyle = "#000c"; ctx.fillRect(0, 74, 96, 16);
    let n = chars; page.forEach((l, i) => { const s = l.slice(0, Math.max(0, n)); n -= l.length; text(ctx, s, 48 - textW(l) / 2, 76 + i * 7, C.y, 1, "l", C.k); });
    if (g.pressT > 2) text(ctx, "TAP TO SKIP", 94, 91, "#888", 1, "r");
    return;
  }
  // HUD: radar style
  ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, 96, 9);
  text(ctx, "IRON DOME", 2, 2, "#3f6", 1, "l", C.k);
  for (let k = 0; k < DOME.ammo; k++) { ctx.fillStyle = k < g.ammo ? "#3f6" : "#244"; ctx.fillRect(46 + k * 4, 2, 3, 5); }
  if (!g.result) text(ctx, Math.ceil(Math.max(0, g.left)) + "S", 94, 2, g.left < 8 ? C.r : "#3f6", 1, "r", C.k);
  const s = g.santa, p = R3.project(s.x, s.y + 1, s.z);
  if (p && !s.dead && !g.result) {
    const x = (p[0] / R3.N) * 96, y = (p[1] / R3.N) * 96;
    ctx.strokeStyle = Math.floor(g.t * 6) % 2 ? "#3f6" : "#1a3"; ctx.lineWidth = 0.5; ctx.strokeRect(Math.round(x) - 5.5, Math.round(y) - 5.5, 11, 11);
    text(ctx, "TGT", Math.round(x) + 7, Math.round(y) - 6, "#3f6", 1, "l", C.k);
  }
  if (g.aim && !g.result) { const [ax, ay] = g.aim; ctx.fillStyle = "#3f6"; ctx.fillRect(ax - 3, ay, 2, 1); ctx.fillRect(ax + 2, ay, 2, 1); ctx.fillRect(ax, ay - 3, 1, 2); ctx.fillRect(ax, ay + 2, 1, 2); }
  if (g.t < 3 && !g.result) text(ctx, "TAP TO INTERCEPT", 48, 86, C.y, 1, "c", C.k);
  if (s.dead && g.phase === "fight") text(ctx, "TARGET DOWN", 48, 80, "#3f6", 2, "c", C.k);
  if (!s.dead && !g.result) { text(ctx, "FLARES " + s.flares, 94, 11, s.flares ? C.y : "#666", 1, "r", C.k); if (g.t - s.lastFlare < 1.2 && Math.floor(g.t * 8) % 2) text(ctx, "FLARES!", 48, 20, C.r, 2, "c", C.k); }
  if (g.result === "through") { ctx.fillStyle = "#000c"; ctx.fillRect(0, 36, 96, 13); text(ctx, "HE GOT THROUGH", 48, 40, C.r, 1, "c", C.k); }
}
function domeFire(g, sx, sy) {
  if (g.ammo <= 0 || g.santa.dead || g.result || g.phase !== "fight") return;
  ac();
  const d = R3.ray((sx / 96) * R3.N, (sy / 96) * R3.N), s = g.santa, c = R3.cam;
  const dist = Math.hypot(s.x - c.x, s.y - c.y, s.z - c.z), tx = c.x + d[0] * dist, ty = c.y + d[1] * dist, tz = c.z + d[2] * dist;
  const st = [4.6, 1.8, 7.5], L = Math.hypot(tx - st[0], ty - st[1], tz - st[2]);
  g.ammo--; g.aim = [sx, sy];
  g.missiles.push({ x: st[0], y: st[1], z: st[2], dx: (tx - st[0]) / L, dy: (ty - st[1]) / L, dz: (tz - st[2]) / L, left: L });
  noise(0.4, 0.25, 900); tone(220, 0.4, "sawtooth", 0.04, 0, 900);
}
function domeBoom(g, x, y, z, big) {
  for (let k = 0; k < (big ? 40 : 14); k++) {
    const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2, sp = (big ? 18 : 10) * (0.4 + Math.random());
    g.fx.push({ x, y, z, vx: Math.cos(a) * Math.cos(b) * sp, vy: Math.sin(b) * sp, vz: Math.sin(a) * Math.cos(b) * sp, s: big ? 1.6 : 1, life: 0.6 + Math.random() * 0.6, c: [255, 160 + Math.random() * 90, 40] });
  }
  if (big) for (let k = 0; k < 14; k++) g.fx.push({ x, y, z, vx: (Math.random() - 0.5) * 30, vy: Math.random() * 10, vz: (Math.random() - 0.5) * 30, s: 0.7, life: 2.5, grav: 1, c: [[220, 30, 30], [40, 160, 60], [240, 220, 60]][k % 3] });
  g.flash = big ? 0.5 : 0.15;
  noise(big ? 0.8 : 0.3, big ? 0.5 : 0.25, big ? 400 : 1200); tone(60, big ? 0.6 : 0.2, "sawtooth", 0.07, 0, 30);
}
function updateDome(g, dt) {
  g.t += dt; g.flash = Math.max(0, g.flash - dt);
  for (const p of g.smoke) { p.life -= dt; p.y += dt * 1.5; p.s += dt * 0.8; }
  g.smoke = g.smoke.filter((p) => p.life > 0);
  for (const f of g.fx) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.grav) f.vy -= 25 * dt; else { f.vx *= 0.92; f.vy *= 0.92; f.vz *= 0.92; } }
  g.fx = g.fx.filter((f) => f.life > 0);
  if (g.phase === "after") { g.afterT += dt; if (g.afterT > DOME.afterLen) { g.phase = "press"; g.frame = -1; } return; }
  if (g.phase === "press") { g.pressT += dt; if (g.pressT >= DOME.pressLen + 1 && !g.result) endGame("ok"); return; }
  const s = g.santa;
  if (s.dead) {
    g.shake = Math.max(0, (g.shake || 0) - dt * 2);
    updateDebris(g, dt);
    // the camera follows the falling sleigh and zooms in on the crash
    const w = g.debris[0], yaw = Math.atan2(w.x, w.z), pitch = Math.atan2(w.y - 2, Math.hypot(w.x, w.z)), k = Math.min(1, dt * 3);
    g.camYaw = lerp(g.camYaw || 0, yaw, k); g.camPitch = lerp(g.camPitch ?? 0.2, Math.max(-0.05, pitch), k); g.zoom = lerp(g.zoom || 1, 2.2, Math.min(1, dt * 1.2));
    if (Math.random() < dt * 8) for (const f of g.fires) g.smoke.push({ x: f.x + (Math.random() - 0.5) * 2, y: 2, z: f.z, s: 1.4, life: 3, c: [40, 40, 44, 0.85] });
    if (g.debris.every((d) => d.landed) && (g.landT = (g.landT || 0) + dt) > 2.5) { g.phase = "after"; g.afterT = 0; g.frame = -1; tone(660, 0.1, "square", 0.03); }
    return;
  }
  if (g.result) return;
  g.left -= dt;
  const p = santaPos(g.t), q = santaPos(g.t + 0.05);
  Object.assign(s, p, { vx: (q.x - p.x) / 0.05, vz: (q.z - p.z) / 0.05 });
  for (const f of g.flares) { f.life -= dt; f.vy -= 6 * dt; f.vx *= 0.97; f.vz *= 0.97; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (Math.random() < 0.6) g.smoke.push({ x: f.x, y: f.y, z: f.z, s: 0.6, life: 1.2, c: [210, 210, 210, 0.6] }); }
  g.flares = g.flares.filter((f) => f.life > 0);
  // Santa pops flares at an incoming interceptor; every missile close by then chases a flare
  const close = g.missiles.filter((m) => !m.decoy && Math.hypot(m.x - s.x, m.y - s.y, m.z - s.z) < DOME.flareRange);
  if (close.length && s.flares > 0 && g.t - s.lastFlare >= DOME.flareCool) {
    s.flares--; s.lastFlare = g.t;
    const burst = [];
    for (let k = 0; k < 6; k++) burst.push({ x: s.x, y: s.y, z: s.z, vx: (k % 2 ? 1 : -1) * (8 + k * 3) - (s.vx || 0) * 0.3, vy: 6 - k, vz: (k % 3 - 1) * 8 - 6, life: 2.6 });
    g.flares.push(...burst);
    close.forEach((m, i) => (m.decoy = burst[i % burst.length]));
    tone(1400, 0.05, "square", 0.04); tone(1000, 0.05, "square", 0.04, 0.06); noise(0.15, 0.15, 3000);
  }
  for (const m of g.missiles) {
    if (m.decoy) { const f = m.decoy, L = Math.hypot(f.x - m.x, f.y - m.y, f.z - m.z) || 1; m.dx = (f.x - m.x) / L; m.dy = (f.y - m.y) / L; m.dz = (f.z - m.z) / L; m.left = L; }
    const step = Math.min(m.left, DOME.speed * dt);
    m.x += m.dx * step; m.y += m.dy * step; m.z += m.dz * step; m.left -= step;
    if (m.z > 14 && Math.random() < 0.9) g.smoke.push({ x: m.x, y: m.y, z: m.z, s: 0.5, life: 1.6, c: [200, 200, 205, 0.7] });
    const near = !m.decoy && Math.hypot(m.x - s.x, m.y - s.y, m.z - s.z) < DOME.blast;
    if (near || m.left <= 0) {
      m.done = true; domeBoom(g, m.x, m.y, m.z, false);
      if (near && !s.dead) { s.dead = true; domeBoom(g, s.x, s.y, s.z, true); breakSleigh(g, s); }
    }
  }
  g.missiles = g.missiles.filter((m) => !m.done);
  if (!s.dead && (g.left <= 0 || (g.ammo <= 0 && !g.missiles.length))) endGame("through");
}
GAME.dome = {
  make: newDome,
  hires: 3,
  txt: { go: "MAN THE IRON DOME FOR THE RULE ▶", title: "SHOOT SANTA DOWN", ok: "THREAT NEUTRALISED.", again: "RELOAD", label: "A PS1-style night sky over a city with Santa's sleigh and a missile battery",
    help: () => "Tap the sky to fire an interceptor at that point. Aim ahead of Santa. He pops flares to pull a missile away, then needs " + DOME.flareCool + "s to reload: fire two close together, or outlast his " + DOME.flares + " flares. " + DOME.ammo + " interceptors, " + DOME.time + "s.",
    fail: { through: ["HE GOT THROUGH!", "The presents were delivered. Disgrace."] } },
  down(e) {
    const g = S.g; if (g.result) return;
    const [x, y] = stagePt(e);
    if (g.phase === "after") { if (g.afterT > 1.5) g.afterT = DOME.afterLen + 1; return; }
    if (g.phase === "press") { if (g.pressT > 2) { g.pressT = DOME.pressLen + 1; } return; }
    domeFire(g, x, y);
  },
  update: updateDome,
  draw: drawDome,
};
