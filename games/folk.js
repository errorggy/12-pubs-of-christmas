// folk: shared detailed people for the 19th's games. drawFolk draws one person with feet at (x, y); s scales the pixels.
function folkShade(hex, k = 0.7) {
  const h = hex.length === 4 ? hex.slice(1).split("").map((c) => c + c) : [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)];
  return "#" + h.map((c) => Math.round(parseInt(c, 16) * k).toString(16).padStart(2, "0")).join("");
}
function drawFolk(ctx, x, y, o = {}, s = 1, now = performance.now()) {
  const P = pen(ctx, Math.round(x), Math.round(y), s), tick = Math.floor(now / 125);
  const skin = o.skin || C.skin, sk2 = o.skin2 || C.skin2, hair = o.hair || C.brown, top = o.top || C.r, topD = folkShade(top);
  const sleeve = o.sleeve || top, sleeveD = folkShade(sleeve), legs = o.legs || "#36c", legsD = folkShade(legs), step = o.step ? 1 : 0, back = !!o.back;
  // legs and shoes
  if (o.sit) {
    P.r(-4, -10, 11, 3, legs); P.r(-4, -8, 11, 1, legsD); P.r(7, -10, 2, 6, legs); P.r(7, -4, 3, 1, "#111");
  } else {
    const lu = o.tiptoe ? 1 : 0;
    P.r(-4 - step, -10, 3, 9 - lu, legs); P.r(1 + step, -10, 3, 9 - lu - step, legs); P.r(-2 - step, -10, 1, 9 - lu, legsD); P.r(3 + step, -10, 1, 9 - lu - step, legsD);
    P.r(-5 - step, -1 - lu, 4, 1, "#111"); P.r(1 + step, -1 - lu - step, 4, 1, "#111"); P.p(-4 - step, -1 - lu, "#555"); P.p(2 + step, -1 - lu - step, "#555");
  }
  // torso and outfit
  P.r(-5, -22, 10, 12, top); P.r(3, -22, 2, 12, topD); P.r(-5, -11, 10, 1, topD);
  if (!back) {
    if (o.outfit === "jumper") { P.r(-5, -18, 10, 2, C.w); P.p(-3, -17, C.g); P.p(0, -18, C.r); P.p(2, -17, C.g); P.p(-3, -20, C.w); P.p(2, -14, C.w); P.p(-1, -13, C.w); }
    else if (o.outfit === "shirt") { P.r(-2, -22, 4, 2, C.w); P.r(-1, -20, 2, 7, o.tie || C.dr); P.p(-1, -14, folkShade(o.tie || C.dr)); }
    else if (o.outfit === "suit") { P.r(-2, -22, 4, 9, C.w); P.r(-1, -21, 2, 8, o.tie || "#111"); P.r(-3, -22, 1, 10, folkShade(top, 1.6)); P.r(2, -22, 1, 10, folkShade(top, 1.6)); }
    else if (o.outfit === "waistcoat") { P.r(-2, -22, 4, 12, C.w); P.r(-2, -22, 4, 1, "#ddd"); P.r(-2, -22, 1, 2, C.r); P.r(1, -22, 1, 2, C.r); P.p(0, -21, C.dr); P.p(-1, -21, C.dr); P.p(-3, -17, C.gold); P.p(-3, -14, C.gold); }
    else if (o.outfit === "dress") { P.r(-6, -12, 12, 3, top); P.r(4, -12, 2, 3, topD); P.r(-2, -22, 4, 1, skin); }
    else { P.r(-2, -22, 4, 1, topD); }
    if (o.badge) { P.r(2, -19, 3, 2, C.w); P.p(3, -19, C.b); }
  }
  // arms
  const arms = o.arms || "down";
  if (arms === "down" || arms === "one") {
    if (arms === "down") { P.r(-7, -21, 2, 9, sleeve); P.r(-7, -12, 2, 2, skin); }
    P.r(5, -21, 2, 9, sleeveD); P.r(5, -12, 2, 2, sk2);
  } else if (arms === "up") {
    P.r(-7, -30, 2, 9, sleeve); P.r(5, -30, 2, 9, sleeveD); P.r(-7, -32, 2, 2, skin); P.r(5, -32, 2, 2, skin);
  } else if (arms === "cross") {
    P.r(-7, -21, 2, 6, sleeve); P.r(5, -21, 2, 6, sleeveD); P.r(-6, -17, 12, 3, sleeveD); P.r(-6, -17, 12, 1, sleeve); P.r(-5, -16, 2, 2, skin); P.r(3, -16, 2, 2, sk2);
  } else if (arms === "whip") {
    P.r(-7, -21, 2, 7, sleeve); P.r(-7, -14, 2, 2, skin); P.r(5, -21, 2, 4, sleeveD); P.r(6, -19, 4, 2, sleeveD); P.r(10, -20, 2, 2, skin);
  }
  // head
  P.r(-1, -23, 2, 1, sk2);
  P.r(-4, -32, 8, 9, skin); P.r(-4, -24, 8, 1, sk2); P.r(3, -31, 1, 7, sk2);
  P.r(-5, -29, 1, 2, skin); P.r(4, -29, 1, 2, sk2);
  if (back) {
    P.r(-4, -33, 8, 8, hair); P.r(-5, -32, 1, 3, hair); P.r(4, -32, 1, 3, hair); P.r(-3, -26, 6, 1, folkShade(hair));
    if (o.hairStyle === "long") { P.r(-5, -32, 10, 9, hair); }
    if (o.hairStyle === "bald") { P.r(-4, -33, 8, 6, skin); P.r(-4, -28, 8, 3, sk2); P.p(-1, -32, "#fff"); }
    if (o.earpiece) { P.p(4, -28, "#ddd"); P.r(5, -27, 1, 5, "#ddd"); }
    if (o.glance) { P.r(-5, -30, 2, 3, skin); P.p(-5, -28, C.w); P.p(-4, -28, C.k); P.r(-5, -30, 2, 1, folkShade(hair, 0.5)); }
    return;
  }
  const brow = o.hairStyle === "bald" ? folkShade(skin, 0.45) : folkShade(hair, 0.8), mood = o.mood || "smile";
  if (mood === "cry") {
    P.r(-3, -28, 2, 1, C.k); P.r(1, -28, 2, 1, C.k); P.p(-2, -30, brow); P.p(-3, -29, brow); P.p(1, -30, brow); P.p(2, -29, brow);
    P.r(-2, -26, 4, 2, "#401010"); P.r(-1, -25, 2, 1, "#c44");
    for (let k = 0; k < 2; k++) { P.p(-3, -27 + ((tick + k * 2) % 4), "#6cf"); P.p(2, -27 + ((tick + k * 2 + 1) % 4), "#6cf"); }
    P.p(-4, -26 + (tick % 3), "#9df"); P.p(3, -25 + (tick % 3), "#9df");
  } else {
    P.p(-3, -28, C.w); P.p(-2, -28, C.k); P.p(1, -28, C.k); P.p(2, -28, C.w);
    if (mood === "angry") { P.p(-3, -30, brow); P.p(-2, -29, brow); P.p(2, -30, brow); P.p(1, -29, brow); P.r(-2, -25, 4, 1, "#600"); }
    else if (mood === "shock") { P.r(-3, -30, 2, 1, brow); P.r(1, -30, 2, 1, brow); P.r(-1, -26, 2, 2, "#401010"); }
    else { P.r(-3, -30, 2, 1, brow); P.r(1, -30, 2, 1, brow); P.r(-2, -25, 4, 1, "#a33"); if (mood === "happy") { P.p(-3, -26, "#a33"); P.p(2, -26, "#a33"); } }
    P.p(-3, -26, C.pink); P.p(2, -26, C.pink);
  }
  P.r(-1, -27, 1, 2, sk2);
  if (o.beard) { P.r(-4, -26, 8, 3, hair); P.r(-5, -28, 1, 3, hair); P.r(4, -28, 1, 3, hair); P.r(-2, -25, 4, 1, mood === "cry" ? "#401010" : "#a33"); P.d(-4, -24, 8, 1, folkShade(hair, 0.7)); }
  if (o.stubble) P.d(-4, -26, 8, 3, folkShade(skin, 0.75));
  if (o.mustache) { P.r(-3, -26, 6, 1, hair); P.p(-4, -25, hair); P.p(3, -25, hair); }
  if (o.glasses) { P.r(-4, -29, 3, 3, "#111"); P.r(0, -29, 3, 3, "#111"); P.p(-3, -28, "#9cf"); P.p(1, -28, "#9cf"); P.p(-1, -28, "#111"); }
  // hair and hats
  const hs = o.hairStyle || "short";
  if (hs === "short" || hs === "long" || hs === "bun" || hs === "slick") {
    P.r(-4, -33, 8, 2, hair); P.r(-5, -32, 1, 3, hair); P.r(4, -32, 1, 3, hair); P.r(-4, -31, 3, 1, hair);
    P.r(-3, -33, 3, 1, folkShade(hair, 1.35));
    if (hs === "long") { P.r(-5, -32, 1, 9, hair); P.r(4, -32, 1, 9, hair); P.r(-6, -30, 1, 7, hair); P.r(5, -30, 1, 7, folkShade(hair)); }
    if (hs === "bun") { P.r(-2, -35, 4, 2, hair); P.p(-1, -35, folkShade(hair, 1.35)); }
    if (hs === "slick") { P.r(-4, -31, 8, 1, hair); P.p(1, -33, "#fff"); }
  } else if (hs === "curly") {
    P.r(-5, -34, 10, 4, hair); P.r(-6, -32, 1, 4, hair); P.r(5, -32, 1, 4, hair); P.d(-5, -34, 10, 4, folkShade(hair, 1.4));
  } else if (hs === "bald") {
    P.r(-5, -30, 1, 3, hair); P.r(4, -30, 1, 3, hair); P.p(-2, -32, "#fff");
  }
  if (o.hat === "santa") { P.r(-5, -34, 10, 2, C.w); P.r(-4, -37, 8, 3, C.r); P.r(1, -39, 4, 2, C.r); P.r(5, -39, 2, 2, C.w); P.p(-3, -36, folkShade(C.r)); }
  else if (o.hat === "beanie") { P.r(-5, -35, 10, 3, o.hatCol || C.g); P.r(-5, -33, 10, 1, C.w); P.r(-1, -36, 2, 1, C.w); }
  else if (o.hat === "cap") { P.r(-4, -35, 8, 3, o.hatCol || C.b); P.r(-7, -33, 4, 1, folkShade(o.hatCol || C.b)); }
  if (o.earpiece) { P.p(4, -28, "#ddd"); P.r(5, -27, 1, 5, "#ddd"); }
}
