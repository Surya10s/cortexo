"""
Builds every logo file for the brand identity, so they always match.

The mark: a Curiosity Blue puzzle piece with a notch in its top edge, and a Discovery Yellow ball leaping
out of it. Puzzle (problem solving) + the ball in mid-air (curiosity, the "leap").
The wordmark: the brand name in Lilita One, drawn as outlines. The first word's letters wobble, the second word's
letters climb like a jump, and the dot of the "i" is the same yellow ball. The piece leans forward.

    pip install fonttools brotli uharfbuzz cairosvg pillow shapely
    python scripts/build-logo.py

Writes:
  components/BrandLogo.tsx       the logo as inline SVG for the header and footer (no image request)
  public/brand/logo.svg          horizontal logo, for light backgrounds
  public/brand/logo-light.svg    horizontal logo, for dark or coloured backgrounds
  public/brand/logo.png          horizontal logo 960 px wide (emails, documents)
  public/brand/mark.svg|png      square app icon 512 px (Razorpay checkout, social avatars, structured data)
  app/icon.svg                   browser tab icon (Next.js serves it automatically)
  app/favicon.ico                16/32/48 px fallback for older browsers
  app/apple-icon.png             180 px iPhone / iPad home-screen icon
  app/opengraph-image.png        1200x630 preview when the site link is shared (WhatsApp, Instagram...)
"""
import io
import math
import os

import cairosvg
import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from shapely.geometry import Point, box
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, "scripts/fonts/lilita-one-latin-400-normal.woff2")
NAME = os.environ.get("NEXT_PUBLIC_STORE_NAME", "").strip() or "Littel Leap"
# Brand colours (keep in step with theme/theme.config.ts)
BURGUNDY, BLUE, PINK, GREEN = "#70002A", "#455F8B", "#F5CEDA", "#D5E5C5"
INK, CREAM, WHITE = "#211A1C", "#F5EDE0", "#FFFFFF"
TRACKING = 0.0  # em

# ---------------------------------------------------------------- the mark (64 x 64 design grid)
# A jigsaw piece: rounded body, a necked tab on the right, a necked hole in the top edge.
# The yellow ball is exactly the size of that hole: the missing piece, leaping out.
MARK_W, MARK_H = 64, 64
BALL = (26, 10.5, 6.5)  # cx, cy, r


def piece_path():
    def rbox(x0, y0, x1, y1, r):
        return box(x0 + r, y0 + r, x1 - r, y1 - r).buffer(r, quad_segs=12)
    body = rbox(6, 24, 46, 60, 8)
    tab = unary_union([Point(52, 42).buffer(6.5, quad_segs=12), box(44, 38.5, 48, 45.5)])
    hole = unary_union([Point(26, 31).buffer(6.5, quad_segs=12), box(22.5, 20, 29.5, 31)])
    p = unary_union([body, tab]).difference(hole)
    p = p.buffer(1.2, quad_segs=6).buffer(-1.2, quad_segs=6).buffer(-0.6, quad_segs=6).buffer(0.6, quad_segs=6)
    p = p.simplify(0.04)
    pts = list(p.exterior.coords)[:-1]
    return "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in pts) + "Z"


PIECE = piece_path()


def mark_svg(piece, ball, uid="m"):
    """SVG of the mark in a 64x64 box (plain paths: renders the same in every browser, email and image tool)."""
    cx, cy, r = BALL
    return f'<path d="{PIECE}" fill="{piece}"/><circle cx="{cx}" cy="{cy}" r="{r}" fill="{ball}"/>'


def tile_svg(size_px=512):
    """Square app icon: burgundy tile, cream piece, pink ball."""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size_px}" height="{size_px}" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="15" fill="{BURGUNDY}"/>
  <g transform="translate(9.6 11) scale(.7) rotate({MARK_TILT} 32 40)">{mark_svg(CREAM, PINK, "t")}</g>
</svg>'''


# ---------------------------------------------------------------- the wordmark
# Lilita One, a chunky rounded display face. The letters of the first word wobble (small hops and tilts);
# the letters of the second word climb, each a little higher than the last: the "leap".
WOBBLE_Y = [0.0, -0.07, 0.03, -0.05, 0.04, -0.03, 0.02, -0.04]  # x cap height
WOBBLE_R = [-5, 4, -3, 5, -4, 3, -2, 4]  # degrees
MARK_TILT = -10  # degrees: the puzzle piece leans forward


def load_font():
    f = TTFont(FONT)
    f.flavor = None
    if "fvar" in f:
        f = instantiateVariableFont(f, {"wght": 400})
    buf = io.BytesIO()
    f.save(buf)
    return f, buf.getvalue()


FONT_TT, FONT_BYTES = load_font()
UPEM = FONT_TT["head"].unitsPerEm
GLYPHS = FONT_TT.getGlyphSet()
CAP = FONT_TT["OS/2"].sCapHeight or UPEM * 0.7


class _Bounds:
    """Collects the bounding box of everything drawn through it (in final SVG coordinates)."""
    def __init__(self):
        self.b = [1e9, 1e9, -1e9, -1e9]

    def add(self, x, y, r=0.0):
        b = self.b
        b[0], b[1], b[2], b[3] = min(b[0], x - r), min(b[1], y - r), max(b[2], x + r), max(b[3], y + r)


def wordmark():
    """Returns (paths, dots, width, bounds). paths: [(d, word_index)] in font units, y down, baseline y=0.
    dots: (cx, cy, r) for each i-dot replaced by a ball. bounds: _Bounds of all ink."""
    dl_name = "dotlessi" if "dotlessi" in GLYPHS else "uni0131"
    has_dl = dl_name in GLYPHS
    text = NAME.replace("i", "\u0131") if has_dl else NAME
    face = hb.Face(FONT_BYTES)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True})
    order = FONT_TT.getGlyphOrder()
    if has_dl:
        bi, bd = BoundsPen(GLYPHS), BoundsPen(GLYPHS)
        GLYPHS["i"].draw(bi)
        GLYPHS[dl_name].draw(bd)
        i_top = bi.bounds[3]
        dl, _, dr, d_top = bd.bounds
        dot_r = (i_top - d_top) * 0.45
    paths, dots, bounds = [], [], _Bounds()
    x, word, li, wi = 0.0, 0, 0, 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        ch = text[info.cluster] if info.cluster < len(text) else ""
        if ch.isspace():
            word, wi = word + 1, 0
            x += pos.x_advance + TRACKING * UPEM
            continue
        bp = BoundsPen(GLYPHS)
        GLYPHS[name].draw(bp)
        gx0, _, gx1, _ = bp.bounds or (0, 0, pos.x_advance, CAP)
        cx = x + (gx0 + gx1) / 2
        if word == 0:
            dy, rot = WOBBLE_Y[li % len(WOBBLE_Y)] * CAP, WOBBLE_R[li % len(WOBBLE_R)]
        else:
            dy, rot = -(wi * 0.07 + 0.02) * CAP, -6 + wi * 2
        a = math.radians(rot)
        c, s = math.cos(a), math.sin(a)
        # glyph point (gx, gy), y up  ->  rotate about the glyph's middle, then flip y for SVG
        tx = cx + c * (x - cx) - s * (CAP / 2)
        ty = -CAP / 2 + dy + s * (x - cx) + c * (CAP / 2)
        m = (c, s, s, -c, tx, ty)
        pen = SVGPathPen(GLYPHS)
        GLYPHS[name].draw(TransformPen(pen, m))
        paths.append((pen.getCommands(), min(word, 1)))
        bb = BoundsPen(GLYPHS)
        GLYPHS[name].draw(TransformPen(bb, m))
        if bb.bounds:
            bounds.add(bb.bounds[0], bb.bounds[1]); bounds.add(bb.bounds[2], bb.bounds[3])
        if has_dl and name == dl_name:
            px, py = (dl + dr) / 2, d_top + (i_top - d_top) * 0.62
            dot = (tx + c * px + s * py, ty + s * px - c * py, dot_r)
            dots.append(dot)
            bounds.add(*dot)
        x += pos.x_advance + TRACKING * UPEM
        li += 1
        wi += word >= 1
    return paths, dots, x - TRACKING * UPEM, bounds


PATHS, DOTS, WORD_W, WORD_BOUNDS = wordmark()
PATH = " ".join(d for d, w in PATHS if w == 0)   # first word
PATH2 = " ".join(d for d, w in PATHS if w == 1)  # second word ("Leap")


def _mark_points():
    pts = [tuple(map(float, p.split())) for p in PIECE[1:-1].split("L")]
    return pts


def layout():
    """Mark scale, position and the logo's viewBox, from the real ink bounds (nothing gets clipped)."""
    s = (CAP * 1.78) / MARK_H
    mark_h = MARK_H * s
    gap = 0.2 * UPEM
    my = -mark_h * 60 / MARK_H  # the piece's bottom edge rests on the baseline
    a = math.radians(MARK_TILT)
    c, sn = math.cos(a), math.sin(a)
    B = _Bounds()
    def put(px, py, r=0.0):  # mark units -> logo units (rotate about 32,40 then scale and move)
        qx = 32 + c * (px - 32) - sn * (py - 40)
        qy = 40 + sn * (px - 32) + c * (py - 40)
        B.add(qx * s, my + qy * s, r * s)
    for p in _mark_points():
        put(*p)
    put(BALL[0], BALL[1], BALL[2])
    wx = mark_h + gap
    wb = WORD_BOUNDS.b
    B.add(wx + wb[0], wb[1]); B.add(wx + wb[2], wb[3])
    pad = 0.03 * UPEM
    x0, y0, x1, y1 = B.b[0] - pad, B.b[1] - pad, B.b[2] + pad, B.b[3] + pad
    return dict(s=s, my=my, wx=wx, vb=(x0, y0, x1 - x0, y1 - y0))


L = layout()


def logo_inner(text_fill, leap_fill, piece, ball):
    dots = "".join(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{ball}"/>' for cx, cy, r in DOTS)
    return (f'<g transform="translate(0 {L["my"]:.1f}) scale({L["s"]:.4f}) rotate({MARK_TILT} 32 40)">{mark_svg(piece, ball, "h")}</g>'
            f'<g transform="translate({L["wx"]:.1f} 0)"><path d="{PATH}" fill="{text_fill}"/><path d="{PATH2}" fill="{leap_fill}"/>{dots}</g>')


def horizontal_svg(text_fill, leap_fill, piece, ball, height_px=None):
    x0, y0, w, h = L["vb"]
    size = f' height="{height_px}" width="{height_px * w / h:.0f}"' if height_px else ""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}"{size} role="img" aria-label="{NAME}">
  {logo_inner(text_fill, leap_fill, piece, ball)}
</svg>'''


def write(rel, data, mode="w"):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, mode) as f:
        f.write(data)
    print("wrote", rel)


def png(svg, w=None, h=None):
    return cairosvg.svg2png(bytestring=svg.encode(), output_width=w, output_height=h)


def main():
    light = horizontal_svg(BURGUNDY, BLUE, BURGUNDY, BLUE)
    dark = horizontal_svg(CREAM, PINK, CREAM, PINK)
    write("public/brand/logo.svg", light)
    write("public/brand/logo-light.svg", dark)
    write("public/brand/logo.png", png(light, w=960), "wb")

    tile = tile_svg()
    write("public/brand/mark.svg", tile)
    write("public/brand/mark.png", png(tile, 512, 512), "wb")
    write("app/icon.svg", tile)
    write("app/apple-icon.png", png(tile, 180, 180), "wb")
    ico = Image.open(io.BytesIO(png(tile, 256, 256))).convert("RGBA")
    b = io.BytesIO()
    ico.save(b, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])
    write("app/favicon.ico", b.getvalue(), "wb")

    # Link preview: cream card, the logo, one line, and the shape-sorter shapes in the brand colours.
    x0, y0, w, h = L["vb"]
    logo_w = 760
    k = logo_w / w
    og = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="{CREAM}"/>
  <path d="M900 630 V500 A110 110 0 0 1 1120 500 V630 Z" fill="{PINK}"/>
  <rect x="1120" y="470" width="80" height="160" fill="{BLUE}"/>
  <path d="M1200 470 V310 A160 160 0 0 0 1040 470 Z" fill="{GREEN}"/>
  <circle cx="1010" cy="330" r="46" fill="{BURGUNDY}"/>
  <g transform="translate(90 170) scale({k:.4f}) translate({-x0:.1f} {-y0:.1f})">{logo_inner(BURGUNDY, BLUE, BURGUNDY, BLUE)}</g>
  <text x="94" y="{170 + h * k + 75:.0f}" font-family="DM Sans, Arial, sans-serif" font-size="40" fill="{INK}">Thoughtfully curated toys for little minds.</text>
</svg>'''
    write("app/opengraph-image.png", png(og, 1200, 630), "wb")

    # Inline React component (header, footer, mobile menu).
    vb = f"{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}"
    dots_jsx = "".join(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill={{ball}} />' for cx, cy, r in DOTS)
    tsx = f'''// Generated by scripts/build-logo.py. Edit the script, not this file.
const WORD = "{PATH}";
const WORD2 = "{PATH2}";
const PIECE = "{PIECE}";

/** The horizontal logo. `tone="dark"` is for blue or dark backgrounds. */
export function BrandLogo({{ tone = "light", className, title }}: {{ tone?: "light" | "dark"; className?: string; title?: string }}) {{
  const dark = tone === "dark";
  const ball = dark ? "{PINK}" : "{BLUE}";
  return (
    <svg viewBox="{vb}" className={{className}} role={{title ? "img" : undefined}} aria-label={{title}} aria-hidden={{title ? undefined : true}}>
      <g transform="translate(0 {L["my"]:.1f}) scale({L["s"]:.4f}) rotate({MARK_TILT} 32 40)">
        <path d={{PIECE}} fill={{dark ? "{CREAM}" : "{BURGUNDY}"}} />
        <circle cx="{BALL[0]}" cy="{BALL[1]}" r="{BALL[2]}" fill={{ball}} />
      </g>
      <g transform="translate({L["wx"]:.1f} 0)">
        <path d={{WORD}} fill={{dark ? "{CREAM}" : "{BURGUNDY}"}} />
        <path d={{WORD2}} fill={{dark ? "{PINK}" : "{BLUE}"}} />
        {dots_jsx}
      </g>
    </svg>
  );
}}

/** The mark alone (puzzle piece and ball), e.g. as a small brand device. */
export function BrandMark({{ className, tone = "light" }}: {{ className?: string; tone?: "light" | "dark" }}) {{
  return (
    <svg viewBox="0 0 64 64" className={{className}} aria-hidden="true">
      <path d={{PIECE}} fill={{tone === "dark" ? "{CREAM}" : "{BURGUNDY}"}} />
      <circle cx="{BALL[0]}" cy="{BALL[1]}" r="{BALL[2]}" fill={{tone === "dark" ? "{PINK}" : "{BLUE}"}} />
    </svg>
  );
}}
'''
    write("components/BrandLogo.tsx", tsx)


if __name__ == "__main__":
    main()
