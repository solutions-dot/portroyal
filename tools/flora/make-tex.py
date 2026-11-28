"""tools/flora/make-tex.py: the pictures the shared trees are made from (engine/flora.js), 28 November 2026.

The owner: "The trees need to look a bit more realistic and detailed while being efficient for mobile and desktop... If we can find
existing assets, we can use them rather than create." So the leaves and bark are real photographs, all CC0 (no credit needed, but
credited in docs/ENGINE.md all the same):
  leaves   ambientCG LeafSet022, LeafSet005, LeafSet014 (scanned single leaves with their cut-out masks)
  bark     Poly Haven bark_brown_02 (a broad tree) and palm_tree_bark (a ringed palm trunk)
  ground   Poly Haven leafy_grass, grass_ground, dirt, coast_sand_01, sand_01, asphalt_02, red_laterite_soil_stones, rocky_trail

This tool arranges the single leaves into sprays (what the end of a branch looks like), fronds and tufts, and writes one sheet of
16 squares, 1024 pixels across, with see-through gaps between the leaves. A tree is then a real trunk and branches with a few dozen
flat cards of leaves on them: it reads as thousands of leaves and costs a few hundred triangles.

  row 0   four sprays of broad leaves (mango, guango, breadfruit, almond: the default tree)
  row 1   two sprays of long drooping leaves (mango), two of fine feathery leaves (poinciana, guango, tamarind)
  row 2   two coconut palm fronds, each two squares wide (base at the left, tip at the right)
  row 3   a banana leaf two squares wide, a low bush spray, a tuft of grass

Run from the repo root:  python3 tools/flora/make-tex.py   (writes shared/textures/tex_flora.js; add --preview for build/flora-sheet.png)
The arrangement is seeded, so the sheet is the same on every run.
"""
import base64, io, json, math, random, sys
from collections import deque
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageChops

SRC = "tools/flora/src/"
T = 256            # one square
SHEET = 1024
rnd = random.Random(1503)


def leaves_of(name, min_px=3000):
    """cut the single leaves out of a scanned set: each connected patch of the mask, upright, as an RGBA picture"""
    col = Image.open(SRC + name + "_color.jpg").convert("RGB")
    op = Image.open(SRC + name + "_opacity.png").convert("L")
    w, h = op.size
    small = op.resize((w // 4, h // 4), Image.BILINEAR).point(lambda v: 255 if v > 100 else 0)
    px = small.load()
    sw, sh = small.size
    seen = [[False] * sw for _ in range(sh)]
    out = []
    for y0 in range(sh):
        for x0 in range(sw):
            if px[x0, y0] and not seen[y0][x0]:
                q = deque([(x0, y0)])
                seen[y0][x0] = True
                xs, ys, n = [x0, x0], [y0, y0], 0
                while q:
                    x, y = q.popleft()
                    n += 1
                    xs[0], xs[1], ys[0], ys[1] = min(xs[0], x), max(xs[1], x), min(ys[0], y), max(ys[1], y)
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        a, b = x + dx, y + dy
                        if 0 <= a < sw and 0 <= b < sh and px[a, b] and not seen[b][a]:
                            seen[b][a] = True
                            q.append((a, b))
                if n * 16 >= min_px:
                    box = (max(0, xs[0] * 4 - 4), max(0, ys[0] * 4 - 4), min(w, xs[1] * 4 + 8), min(h, ys[1] * 4 + 8))
                    im = col.crop(box).convert("RGBA")
                    im.putalpha(op.crop(box))
                    out.append(im)
    return out


def tinted(im, bright=1.0, warm=0.0, sat=1.0):
    """a leaf a little lighter or darker, yellower or bluer, so no two in a spray match"""
    r, g, b, a = im.split()
    rgb = Image.merge("RGB", (r, g, b))
    rgb = ImageEnhance.Color(rgb).enhance(sat)
    rgb = ImageEnhance.Brightness(rgb).enhance(bright)
    if warm:
        r, g, b = rgb.split()
        r = r.point(lambda v: min(255, int(v * (1 + warm))))
        b = b.point(lambda v: min(255, int(v * (1 - warm))))
        rgb = Image.merge("RGB", (r, g, b))
    out = rgb.convert("RGBA")
    out.putalpha(a)
    return out


def stamp(tile, leaf, cx, cy, length, angle, bright=1.0, warm=0.0, squeeze=1.0, sat=1.0):
    """paste one leaf with its stalk at (cx, cy), pointing along `angle` (radians, 0 = up the picture)"""
    k = length / leaf.height
    im = leaf.resize((max(2, int(leaf.width * k * squeeze)), max(2, int(length))), Image.LANCZOS)
    im = tinted(im, bright, warm, sat)
    pad = Image.new("RGBA", (im.width + 4, im.height * 2 + 4), (0, 0, 0, 0))   # the stalk sits at the middle, so the leaf turns about its stalk
    pad.paste(im, (2, 2))
    rot = pad.rotate(-math.degrees(angle), resample=Image.BICUBIC, expand=True)
    tile.alpha_composite(rot, (int(cx - rot.width / 2), int(cy - rot.height / 2)))


def twig(d, x0, y0, x1, y1, w=2, c=(74, 58, 40, 255)):
    d.line([(x0, y0), (x1, y1)], fill=c, width=w)


def spray(leaves, n=46, size=(46, 70), reach=96, dark=0.5, seed=1, droop=0.0, squeeze=1.0, sat=0.92, top=0.92):
    """the end of a branch: twigs running out from the middle, leaves along them, the ones underneath darker"""
    r = random.Random(seed)
    tile = Image.new("RGBA", (T, T), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    c = T / 2
    ox, oy = c + r.uniform(-14, 14), c + r.uniform(-14, 14)   # the spray does not grow from the exact middle, so no two cards look alike
    twigs = []
    for i in range(9):
        a = i / 9 * math.tau + r.uniform(-0.35, 0.35)
        ex, ey = math.sin(a), -math.cos(a)
        room = min((T - 10 - ox) / ex if ex > 0 else (ox - 10) / -ex if ex < 0 else 1e9, (T - 10 - oy) / ey if ey > 0 else (oy - 10) / -ey if ey < 0 else 1e9)
        L = min(reach * r.uniform(0.6, 1.0), room - size[1] * 0.55)
        twigs.append((a, L))
        twig(d, ox, oy, ox + ex * L, oy + ey * L, 3)
    order = []
    for i in range(n):
        a, L = twigs[i % len(twigs)]
        t = r.uniform(0.12, 1.0) ** 0.8
        px, py = ox + math.sin(a) * L * t, oy - math.cos(a) * L * t
        side = r.choice((-1, 1))
        la = a + side * r.uniform(0.25, 1.05) * (1.15 - 0.6 * t) + droop * r.uniform(0, 1) * (1 if math.sin(a) > 0 else -1)
        order.append((t + r.uniform(-0.25, 0.25), px, py, la))
    order.sort(key=lambda o: o[0])   # inner leaves first, so they lie underneath
    for k, (t, px, py, la) in enumerate(order):
        depth = k / max(1, len(order) - 1)
        stamp(tile, r.choice(leaves), px, py, r.uniform(*size), la, bright=dark + (top - dark) * depth * r.uniform(0.8, 1.0), warm=r.uniform(-0.1, 0.0), squeeze=squeeze, sat=sat)
    return tile


def feathery(leaves, seed=1, n=13, sat=0.9):
    """fine twice-divided leaves (poinciana, guango, tamarind): long stalks with many small leaflets either side"""
    r = random.Random(seed)
    tile = Image.new("RGBA", (T, T), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    c = T / 2
    for i in range(n):
        a = i / n * math.tau + r.uniform(-0.25, 0.25)
        L = r.uniform(84, 118)
        bend = r.uniform(-0.25, 0.25)
        bright = r.uniform(0.55, 0.9)
        pts = []
        for s in range(15):
            t = s / 14
            aa = a + bend * t
            pts.append((c + math.sin(aa) * L * t, c - math.cos(aa) * L * t, aa))
        d.line([(p[0], p[1]) for p in pts], fill=(88, 96, 46, 255), width=2)
        for s in range(2, 15):
            x, y, aa = pts[s]
            ln = 17 * math.sin(min(1, s / 14 * 1.15) * math.pi) ** 0.6 + 4
            for side in (-1, 1):
                stamp(tile, r.choice(leaves), x + math.sin(aa + side * 1.25) * ln * 0.5, y - math.cos(aa + side * 1.25) * ln * 0.5, ln, aa + side * 1.25, bright=bright * r.uniform(0.9, 1.08), warm=r.uniform(0.0, 0.08), squeeze=0.75, sat=sat)
    return tile


def frond(seed=1, w=2 * T, h=T):
    """a coconut frond: a pale midrib from the left edge to the right, long thin leaflets either side that lean toward the tip and hang"""
    r = random.Random(seed)
    tile = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    y0 = h / 2
    n = 64
    for i in range(n):
        t = i / (n - 1)
        x = 10 + t * (w - 26)
        y = y0 + math.sin(t * 2.2) * 3
        ln = (h * 0.47) * (0.35 + 0.65 * math.sin(min(1.0, t * 1.5 + 0.12) * math.pi / 2)) * (1 - 0.55 * max(0, t - 0.55) / 0.45) * r.uniform(0.86, 1.0)
        for side in (-1, 1):
            lean = 0.52 + 0.3 * t + r.uniform(-0.07, 0.07)   # leaflets lean toward the tip, more near the end
            ex, ey = x + math.sin(lean) * ln * 0.55 + r.uniform(-2, 2), y + side * math.cos(lean) * ln
            wid = 3.4 * (1 - 0.3 * t)
            g = r.uniform(0.82, 1.1)
            shade = 0.86 if side > 0 else 1.0   # the half of the frond that hangs away from the light
            colr = (int(52 * g * shade), int(104 * g * shade), int(36 * g * shade), 255)
            mx, my = (x + ex) / 2, (y + ey) / 2
            nx, ny = -(ey - y), (ex - x)
            nl = math.hypot(nx, ny) or 1
            nx, ny = nx / nl * wid, ny / nl * wid
            d.polygon([(x, y), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=colr)
            d.line([(x, y), (ex, ey)], fill=(int(96 * g), int(140 * g), int(52 * g), 255), width=1)
    d.line([(4, y0), (w * 0.5, y0 + 2), (w - 12, y0 + math.sin(2.2) * 3)], fill=(150, 150, 78, 255), width=4)
    d.line([(4, y0), (w * 0.3, y0 + 1)], fill=(150, 150, 78, 255), width=6)
    return tile


def banana(seed=1, w=2 * T, h=T):
    """a banana leaf: one broad blade with a pale midrib, side veins and wind tears"""
    r = random.Random(seed)
    tile = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    y0 = h / 2
    top, bot = [], []
    for i in range(41):
        t = i / 40
        x = 8 + t * (w - 20)
        half = h * 0.44 * math.sin((0.04 + 0.96 * t) ** 0.8 * math.pi) ** 0.55 * (1 - 0.25 * t)
        top.append((x, y0 - half))
        bot.append((x, y0 + half))
    d.polygon(top + bot[::-1], fill=(64, 128, 44, 255))
    for i in range(70):   # side veins: lighter and darker stripes from the midrib to the edge
        t = r.uniform(0.02, 0.98)
        x = 8 + t * (w - 20)
        half = h * 0.44 * math.sin((0.04 + 0.96 * t) ** 0.8 * math.pi) ** 0.55 * (1 - 0.25 * t)
        g = r.uniform(0.8, 1.22)
        for side in (-1, 1):
            d.line([(x, y0), (x + 12, y0 + side * half)], fill=(int(64 * g), int(128 * g), int(44 * g), 255), width=r.choice((2, 3, 4)))
    cut = ImageDraw.Draw(tile)
    for i in range(9):   # tears: thin see-through slits from the edge in toward the midrib
        t = r.uniform(0.15, 0.92)
        x = 8 + t * (w - 20)
        side = r.choice((-1, 1))
        depth = r.uniform(0.35, 0.8)
        half = h * 0.46
        cut.polygon([(x + 12 - 3, y0 + side * half), (x + 12 + 4, y0 + side * half), (x + 12 * (1 - depth), y0 + side * half * (1 - depth))], fill=(0, 0, 0, 0))
    d.line([(4, y0), (w - 12, y0)], fill=(168, 188, 96, 255), width=5)
    return tile


def tuft(seed=1):
    """a tuft of grass: tapering blades fanning up from the middle of the bottom edge, darker at the foot, some dry"""
    r = random.Random(seed)
    tile = Image.new("RGBA", (T, T), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    blades = []
    for i in range(95):
        x = T / 2 + r.gauss(0, 34)
        lean = r.gauss(0, 0.3) + (x - T / 2) / 200
        blades.append((r.uniform(70, 228), x, lean, r.uniform(0.78, 1.12), r.random() < 0.14))
    blades.sort(key=lambda b: -b[0])   # tall ones behind
    for ln, x, lean, g, dry in blades:
        base = (150, 142, 84) if dry else (104, 150, 62)
        pts = []
        for s_ in range(9):
            t = s_ / 8
            pts.append((x + math.sin(lean) * ln * t + lean * 34 * t * t, T - 3 - math.cos(lean) * ln * t, t))
        for s_ in range(8):
            (x0, y0, t0), (x1, y1, t1) = pts[s_], pts[s_ + 1]
            w0, w1 = 3.4 * (1 - t0) + 0.5, 3.4 * (1 - t1) + 0.5
            k = g * (0.55 + 0.55 * t0)
            d.polygon([(x0 - w0, y0), (x0 + w0, y0), (x1 + w1, y1), (x1 - w1, y1)], fill=(min(255, int(base[0] * k)), min(255, int(base[1] * k)), min(255, int(base[2] * k)), 255))
    return tile


def bleed(sheet):
    """colour the see-through parts with the leaf colour nearby (kept see-through), so shrunken copies of the sheet do not get dark rims"""
    a = sheet.getchannel("A")
    rgb = sheet.convert("RGB")
    solid = Image.new("RGB", sheet.size, (58, 96, 42))
    cur, mask = rgb, a
    for rad in (2, 4, 8, 16):
        blur = cur.filter(ImageFilter.GaussianBlur(rad))
        mb = mask.filter(ImageFilter.GaussianBlur(rad))
        grown = Image.composite(blur, solid, mb.point(lambda v: 255 if v > 8 else 0))
        cur = Image.composite(cur, grown, mask.point(lambda v: 255 if v > 128 else 0))
        mask = ImageChops.lighter(mask, mb.point(lambda v: 255 if v > 8 else 0))
    out = cur.convert("RGBA")
    out.putalpha(a)
    return out


def data_url(im, fmt, **kw):
    buf = io.BytesIO()
    im.save(buf, fmt, **kw)
    return "data:image/" + fmt.lower() + ";base64," + base64.b64encode(buf.getvalue()).decode(), len(buf.getvalue())


def main():
    broad = leaves_of("LeafSet022")
    long_ = leaves_of("LeafSet005")
    small = leaves_of("LeafSet014")
    print("leaves cut out:", len(broad), len(long_), len(small))
    sheet = Image.new("RGBA", (SHEET, SHEET), (0, 0, 0, 0))
    for i in range(4):
        sheet.alpha_composite(spray(broad, n=66 + i * 4, size=(42, 62), seed=11 + i, reach=112, sat=0.85), (i * T, 0))
    for i in range(2):
        sheet.alpha_composite(spray(long_, n=46, size=(60, 88), reach=100, seed=31 + i, droop=0.5, squeeze=0.7, top=0.98), (i * T, T))
    for i in range(2):
        sheet.alpha_composite(feathery(small, seed=41 + i), ((2 + i) * T, T))
    for i in range(2):
        sheet.alpha_composite(frond(seed=51 + i), (i * 2 * T, 2 * T))
    sheet.alpha_composite(banana(seed=61), (0, 3 * T))
    sheet.alpha_composite(spray(small, n=80, size=(34, 50), reach=112, seed=71, dark=0.5, top=0.85), (2 * T, 3 * T))
    sheet.alpha_composite(tuft(seed=81), (3 * T, 3 * T))
    # keep every square's own edge clear, so one square never shows in its neighbour when the picture is shrunk
    clear = Image.new("L", (SHEET, SHEET), 255)
    cd = ImageDraw.Draw(clear)
    for k in range(0, SHEET + 1, T):
        cd.rectangle([k - 3, 0, k + 2, SHEET], fill=0)
        cd.rectangle([0, k - 3, SHEET, k + 2], fill=0)
    for x0, y0 in ((T, 2 * T), (3 * T, 2 * T), (T, 3 * T)):   # the two-square pictures keep their middle
        cd.rectangle([x0 - 3, y0 + 3, x0 + 2, y0 + T - 4], fill=255)
    sheet.putalpha(ImageChops.multiply(sheet.getchannel("A"), clear))
    sheet = bleed(sheet)
    out = {}
    out["leaf"], n = data_url(sheet, "WEBP", quality=82, alpha_quality=90, method=6)
    print("leaf sheet", sheet.size, n)

    def photo(key, name, size, bright=1.0, sat=1.0, q=80):
        im = Image.open(SRC + name + ".jpg").convert("RGB").resize(size, Image.LANCZOS)
        im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(sat)).enhance(bright)
        out[key], n = data_url(im, "JPEG", quality=q)
        px = im.resize((1, 1), Image.BOX).getpixel((0, 0))
        print(key, size, n, "mean", px)

    # the canopy: a forest seen from far off, for wooded hills (engine/hills.js). Hundreds of small sprays, each a tree's crown, lit from the upper left,
    # wrapped round the edges so the picture repeats without a seam
    rc = random.Random(97)
    C = 512
    canopy = Image.new("RGBA", (C, C), (26, 44, 22, 255))
    crowns = [sheet.crop((i * T, 0, (i + 1) * T, T)) for i in range(4)] + [sheet.crop((0, T, T, 2 * T)), sheet.crop((2 * T, 3 * T, 3 * T, 4 * T))]
    for k in range(1500):
        size = int(rc.uniform(36, 72))
        depth = k / 1500
        crown = tinted(rc.choice(crowns).resize((size, size), Image.LANCZOS).rotate(rc.uniform(0, 360), resample=Image.BICUBIC), bright=0.55 + 0.75 * depth * rc.uniform(0.75, 1.0), warm=rc.uniform(-0.05, 0.08), sat=0.9)
        x, y = int(rc.uniform(0, C)), int(rc.uniform(0, C))
        for dx in (-C, 0, C):
            for dy in (-C, 0, C):
                if -size < x + dx < C and -size < y + dy < C:
                    canopy.alpha_composite(crown, (max(-size, x + dx), max(-size, y + dy))) if x + dx >= 0 and y + dy >= 0 else canopy.paste(crown, (x + dx, y + dy), crown)
    out["canopy"], n = data_url(canopy.convert("RGB"), "JPEG", quality=80)
    print("canopy", canopy.size, n, "mean", canopy.convert("RGB").resize((1, 1), Image.BOX).getpixel((0, 0)))
    if "--preview" in sys.argv:
        import os
        os.makedirs("build", exist_ok=True)
        canopy.convert("RGB").save("build/flora-canopy.png")
    # a banana leaf on its own picture, stalk at the bottom (every game's banana plant: engine/flora.js bananaLeafMat)
    bl = bleed(banana(seed=61).rotate(90, expand=True))
    out["banana"], n = data_url(bl, "WEBP", quality=84, alpha_quality=92, method=6)
    print("banana", bl.size, n)
    # a tuft of grass on its own small picture (engine/ground.js tuftTex: the instanced grass of every game)
    tf = bleed(tuft(seed=81))
    out["tuft"], n = data_url(tf, "WEBP", quality=84, alpha_quality=92, method=6)
    print("tuft", tf.size, n)
    photo("bark", "bark_brown_02", (256, 512), sat=0.55, bright=0.95)
    photo("palmbark", "palm_tree_bark", (256, 256), sat=0.8, bright=0.8)
    open("shared/textures/tex_flora.js", "w").write("Object.assign(window.__tex=window.__tex||{}," + json.dumps(out, separators=(",", ":")) + ");\n")
    out.clear()
    photo("grass", "leafy_grass", (512, 512))
    photo("lawn", "grass_ground", (512, 512))
    photo("dirt", "dirt", (512, 512))
    photo("sand", "sand_01", (512, 512))
    photo("drysand", "coast_sand_01", (512, 512))
    photo("asphalt", "asphalt_02", (512, 512))
    photo("redsoil", "red_laterite_soil_stones", (512, 512))
    photo("gravel", "rocky_trail", (512, 512))
    open("shared/textures/tex_ground.js", "w").write("Object.assign(window.__tex=window.__tex||{}," + json.dumps(out, separators=(",", ":")) + ");\n")
    if "--preview" in sys.argv:
        import os
        os.makedirs("build", exist_ok=True)
        bg = Image.new("RGBA", sheet.size, (70, 80, 120, 255))
        bg.alpha_composite(sheet)
        bg.convert("RGB").save("build/flora-sheet.png")


main()
