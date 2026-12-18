"""Bake streets, river, parks, route and pubs into index.html as pixel-map data.

Run: python build_map.py [crawl dir]  (needs mapbox-vector-tile; reads ../mapdata)
Builds the crawl dir's index.html (default: this folder, the 19th) from its pubs.json and route.geojson.
the-12th has no pubs.json, so it uses ../flyover and ORDER below.
"""
import glob
import sys
import json
import math
import re
from pathlib import Path

import mapbox_vector_tile as mvt

HERE = Path(__file__).parent
ROOT = HERE.parent
W, H, PAD_M = 300, 330, 40
CLASSES = {"motorway": 3, "trunk": 3, "primary": 3, "secondary": 3, "tertiary": 2, "minor": 1, "service": 0}


def z18(lon, lat):
    s = 256 * 2 ** 18
    x = (lon + 180) / 360 * s
    y = (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * s
    return x, y


CRAWL = HERE / sys.argv[1] if len(sys.argv) > 1 else HERE
OWN = (CRAWL / "pubs.json").exists()
route = [z18(lon, lat) for lon, lat in json.load(open((CRAWL if OWN else ROOT / "flyover") / "route.geojson"))["coordinates"]]
# Crawl order differs from the trailer's: Darkey Kelly's is out, The Boar's Head is in after McNeill's.
trailer = {p["name"]: p["ll"] for p in json.load(open(ROOT / "flyover/pubs.json"))}
trailer["The Boar's Head"] = [53.3473737, -6.2685992]
ORDER = ["Tommy O'Gara's", "L. Mulligan Grocer", "The Glimmer Man", "Walsh's", "Delaney's", "The Cobblestone", "Frank Ryan's",
         "Slattery's", "McNeill's", "The Boar's Head", "Jack Nealon's", "The Lord Edward"]
if OWN:
    trailer = {p["name"]: p["ll"] for p in json.load(open(CRAWL / "pubs.json"))}
    ORDER = list(trailer)
pubs = [z18(trailer[n][1], trailer[n][0]) for n in ORDER]
m_per_px = 156543.03 / 2 ** 18 * math.cos(math.radians(53.347))
pad = PAD_M / m_per_px
xs, ys = [p[0] for p in route + pubs], [p[1] for p in route + pubs]
x0, x1, y0, y1 = min(xs) - pad, max(xs) + pad, min(ys) - pad, max(ys) + pad
k = min(W / (x1 - x0), H / (y1 - y0))
ox, oy = (W - (x1 - x0) * k) / 2, (H - (y1 - y0) * k) / 2


def to_px(pt):
    return round((pt[0] - x0) * k + ox), round((pt[1] - y0) * k + oy)


def pack(pts):
    out, last = [], None
    for p in map(to_px, pts):
        if p != last:
            out += p
            last = p
    return out


def visible(flat):
    return any(-20 <= flat[i] <= W + 20 and -20 <= flat[i + 1] <= H + 20 for i in range(0, len(flat), 2))


def lines(g):
    return [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"] if g["type"] == "MultiLineString" else []


def rings(g):
    return [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"] if g["type"] == "MultiPolygon" else []


roads, water, park = [], [], []
for f in sorted(glob.glob(str(ROOT / "mapdata/14_*.pbf"))):
    _, tx, ty = Path(f).stem.split("_")
    bx, by = int(tx) * 4096, int(ty) * 4096
    d = mvt.decode(open(f, "rb").read(), default_options={"y_coord_down": True})
    conv = lambda pts: [(bx + x, by + y) for x, y in pts]
    for feat in d.get("transportation", {}).get("features", []):
        cls = feat["properties"].get("class", "").replace("_construction", "")
        if cls in CLASSES:
            for ln in lines(feat["geometry"]):
                flat = pack(conv(ln))
                if len(flat) >= 4 and visible(flat):
                    roads.append([CLASSES[cls]] + flat)
    for layer, out in (("water", water), ("park", park), ("landcover", park)):
        for feat in d.get(layer, {}).get("features", []):
            if layer == "landcover" and feat["properties"].get("class") not in ("grass", "wood"):
                continue
            for poly in rings(feat["geometry"]):
                flat = pack(conv(poly[0]))
                if len(flat) >= 6 and visible(flat):
                    out.append(flat)

roads.sort(key=lambda r: r[0])
rpx = pack(route)
pub_px = [list(to_px(p)) for p in pubs]
pts = [(rpx[i], rpx[i + 1]) for i in range(0, len(rpx), 2)]
pub_idx = []
for x, y in pub_px:
    lo = pub_idx[-1] if pub_idx else 0
    pub_idx.append(min(range(lo, len(pts)), key=lambda i: (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2))
data = {"w": W, "h": H, "roads": roads, "water": water, "park": park, "route": rpx, "pubs": pub_px, "pubIdx": pub_idx}
js = json.dumps(data, separators=(",", ":"))
page = CRAWL / "index.html"
html = page.read_text()
html, n = re.subn(r"/\*MAP\*/.*?/\*END MAP\*/", lambda _: "/*MAP*/" + js + "/*END MAP*/", html, flags=re.S)
assert n == 1, "map marker not found"
page.write_text(html)
print(f"roads {len(roads)}, water {len(water)}, park {len(park)}, route pts {len(pts)}, pubIdx {pub_idx}, {len(js)} bytes")
