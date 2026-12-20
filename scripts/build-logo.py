"""
Builds every logo file for the brand identity, so they always match.

The mark: a Curiosity Blue puzzle piece with a notch in its top edge, and a Discovery Yellow ball leaping
out of it. Puzzle (problem solving) + the ball in mid-air (curiosity, the "leap").
The wordmark: the brand name in Syne ExtraBold, drawn as outlines, with the dot of the "i" replaced by the
same yellow ball.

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
FONT = os.path.join(ROOT, "app/fonts/syne-latin-wght-normal.woff2")
NAME = os.environ.get("NEXT_PUBLIC_STORE_NAME", "").strip() or "Littel Leap"
BLUE, YELLOW, CORAL, GREEN = "#263D91", "#FFCE55", "#F07861", "#5D9B78"
INK, CREAM, WHITE = "#292824", "#FAF7F0", "#FFFFFF"
TRACKING = -0.01  # em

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
    """Square app icon: blue tile, cream piece, yellow ball."""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size_px}" height="{size_px}" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="15" fill="{BLUE}"/>
  <g transform="translate(9.6 9.6) scale(.7)">{mark_svg(CREAM, YELLOW, "t")}</g>
</svg>'''


# ---------------------------------------------------------------- the wordmark
def load_font():
    f = TTFont(FONT)
    f.flavor = None
    f = instantiateVariableFont(f, {"wght": 800})
    buf = io.BytesIO()
    f.save(buf)
    return f, buf.getvalue()


FONT_TT, FONT_BYTES = load_font()
UPEM = FONT_TT["head"].unitsPerEm
GLYPHS = FONT_TT.getGlyphSet()
CAP = FONT_TT["OS/2"].sCapHeight


def wordmark():
    """Returns (path_d, dots, width, ascent) in font units; y grows down, baseline at y=0.
    dots: (cx, cy, r) for each i-dot replaced by a ball."""
    face = hb.Face(FONT_BYTES)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(NAME.replace("i", "\u0131"))  # dotless i; we draw our own dot
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})
    order = FONT_TT.getGlyphOrder()
    pen = SVGPathPen(GLYPHS)
    x = 0.0
    dots = []
    # Where Syne puts the dot of "i", relative to the dotless i.
    bi, bd = BoundsPen(GLYPHS), BoundsPen(GLYPHS)
    GLYPHS["i"].draw(bi)
    GLYPHS["dotlessi"].draw(bd)
    _, _, _, i_top = bi.bounds
    dl, _, dr, d_top = bd.bounds
    dot_r = (i_top - d_top) * 0.42
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        tp = TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset))
        GLYPHS[name].draw(tp)
        if name == "dotlessi":
            dots.append((x + (dl + dr) / 2, -(d_top + (i_top - d_top) * 0.62), dot_r))
        x += pos.x_advance + TRACKING * UPEM
    return pen.getCommands(), dots, x - TRACKING * UPEM


PATH, DOTS, WORD_W = wordmark()


def horizontal_svg(text_fill, piece, ball, height_px=None):
    """Mark + wordmark. Font units; the mark is scaled so the piece body spans the cap height plus a little."""
    s = (CAP * 1.78) / MARK_H  # mark height in font units: the piece is a little taller than the capitals
    mark_h = MARK_H * s
    gap = 0.2 * UPEM
    asc = mark_h * 60 / MARK_H  # the piece's bottom edge (y=60 of 64) rests on the baseline
    top = -asc
    w = mark_h + gap + WORD_W
    h = mark_h
    vb = f"0 {top:.1f} {w:.1f} {h:.1f}"
    dots = "".join(f'<circle cx="{mark_h + gap + cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{ball}"/>' for cx, cy, r in DOTS)
    size = f' height="{height_px}" width="{height_px * w / h:.0f}"' if height_px else ""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{size} role="img" aria-label="{NAME}">
  <g transform="translate(0 {top:.1f}) scale({s:.4f})">{mark_svg(piece, ball, "h")}</g>
  <g transform="translate({mark_h + gap:.1f} 0)"><path d="{PATH}" fill="{text_fill}"/></g>
  {dots}
</svg>''', (w, h, top, s, mark_h, gap)


def write(rel, data, mode="w"):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, mode) as f:
        f.write(data)
    print("wrote", rel)


def png(svg, w=None, h=None):
    return cairosvg.svg2png(bytestring=svg.encode(), output_width=w, output_height=h)


def main():
    light, dims = horizontal_svg(INK, BLUE, YELLOW)
    dark, _ = horizontal_svg(CREAM, CREAM, YELLOW)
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
    w, h, top, s, mark_h, gap = dims
    logo_w = 760
    k = logo_w / w
    og = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="{CREAM}"/>
  <path d="M900 630 V500 A110 110 0 0 1 1120 500 V630 Z" fill="{GREEN}"/>
  <rect x="1120" y="470" width="80" height="160" fill="{BLUE}"/>
  <path d="M1200 470 V310 A160 160 0 0 0 1040 470 Z" fill="{CORAL}"/>
  <circle cx="1010" cy="330" r="46" fill="{YELLOW}"/>
  <g transform="translate(90 {200 - top * k:.1f}) scale({k:.4f})">
    <g transform="translate(0 {top:.1f}) scale({s:.4f})">{mark_svg(BLUE, YELLOW, "o")}</g>
    <g transform="translate({mark_h + gap:.1f} 0)"><path d="{PATH}" fill="{INK}"/></g>
    {"".join(f'<circle cx="{mark_h + gap + cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{YELLOW}"/>' for cx, cy, r in DOTS)}
  </g>
  <text x="94" y="{200 + h * k + 70:.0f}" font-family="DM Sans, Arial, sans-serif" font-size="40" fill="{INK}">Thoughtfully curated toys for little minds.</text>
</svg>'''
    write("app/opengraph-image.png", png(og, 1200, 630), "wb")

    # Inline React component (header, footer, mobile menu).
    vb = f"0 {top:.1f} {w:.1f} {h:.1f}"
    dots_jsx = "".join(f'<circle cx="{mark_h + gap + cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{YELLOW}" />' for cx, cy, r in DOTS)
    tsx = f'''// Generated by scripts/build-logo.py. Edit the script, not this file.
const WORD = "{PATH}";
const PIECE = "{PIECE}";

/** The horizontal logo. `tone="dark"` is for blue or dark backgrounds. Height follows the font size (1em) unless set. */
export function BrandLogo({{ tone = "light", className, title }}: {{ tone?: "light" | "dark"; className?: string; title?: string }}) {{
  const text = tone === "dark" ? "{CREAM}" : "{INK}";
  const piece = tone === "dark" ? "{CREAM}" : "{BLUE}";
  return (
    <svg viewBox="{vb}" className={{className}} role={{title ? "img" : undefined}} aria-label={{title}} aria-hidden={{title ? undefined : true}}>
      <g transform="translate(0 {top:.1f}) scale({s:.4f})">
        <path d={{PIECE}} fill={{piece}} />
        <circle cx="{BALL[0]}" cy="{BALL[1]}" r="{BALL[2]}" fill="{YELLOW}" />
      </g>
      <g transform="translate({mark_h + gap:.1f} 0)"><path d={{WORD}} fill={{text}} /></g>
      {dots_jsx}
    </svg>
  );
}}

/** The mark alone (puzzle piece and ball), e.g. as a small brand device. */
export function BrandMark({{ className, tone = "light" }}: {{ className?: string; tone?: "light" | "dark" }}) {{
  return (
    <svg viewBox="0 0 64 64" className={{className}} aria-hidden="true">
      <path d={{PIECE}} fill={{tone === "dark" ? "{CREAM}" : "{BLUE}"}} />
      <circle cx="{BALL[0]}" cy="{BALL[1]}" r="{BALL[2]}" fill="{YELLOW}" />
    </svg>
  );
}}
'''
    write("components/BrandLogo.tsx", tsx)


if __name__ == "__main__":
    main()
