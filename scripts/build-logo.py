"""
Builds every logo file from the brand font, so they always match the header wordmark
("Littel Leap" in Fredoka Bold, letter-spacing -0.035em, terracotta dot).

    pip install fonttools brotli uharfbuzz cairosvg pillow
    python scripts/build-logo.py

Writes:
  public/brand/logo.svg          wordmark, dark text (light backgrounds)
  public/brand/logo-light.svg    wordmark, cream text (dark backgrounds)
  public/brand/logo.png          wordmark 960 px wide (emails, documents)
  public/brand/mark.svg|png      square "L." icon, 512 px (Razorpay checkout, social avatars)
  app/icon.svg                   browser tab icon (Next.js serves it automatically)
  app/favicon.ico                16/32/48 px fallback for older browsers
  app/apple-icon.png             180 px iPhone / iPad home-screen icon
  app/opengraph-image.png        1200x630 preview when the site link is shared (WhatsApp, Instagram...)
"""
import io
import os

import cairosvg
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, "app/fonts/fredoka-latin-wght-normal.woff2")
NAME = "Littel Leap"
INK, CREAM, PRIMARY = "#292D32", "#FAF8F3", "#C65D45"
TRACKING = -0.035  # em, same as the header
DOT = 0.28         # em, dot diameter (header: .28em)
DOT_GAP = 0.08     # em, space before the dot
DOT_RAISE = 0.0    # em, dot bottom above the baseline (sits on the baseline, as in the header)


def load_font():
    f = TTFont(FONT)
    f.flavor = None
    f = instantiateVariableFont(f, {"wght": 700})
    buf = io.BytesIO()
    f.save(buf)
    return f, buf.getvalue()


FONT_TT, FONT_BYTES = load_font()
UPEM = FONT_TT["head"].unitsPerEm
GLYPHS = FONT_TT.getGlyphSet()


def shape(text):
    face = hb.Face(FONT_BYTES)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": True})
    return [(FONT_TT.getGlyphOrder()[i.codepoint], p.x_advance, p.x_offset, p.y_offset)
            for i, p in zip(buf.glyph_infos, buf.glyph_positions)]


def text_path(text, size):
    """SVG path of `text` at `size` px, baseline at y=0. Returns (path d, width, cap/top extent)."""
    s = size / UPEM
    pen = SVGPathPen(GLYPHS)
    x = 0.0
    run = shape(text)
    for n, (name, adv, xo, yo) in enumerate(run):
        # font units are y-up; SVG is y-down
        tp = TransformPen(pen, (s, 0, 0, -s, x + xo * s, -yo * s))
        GLYPHS[name].draw(tp)
        x += adv * s
        if n < len(run) - 1:
            x += TRACKING * size
    return pen.getCommands(), x


def wordmark_svg(text_color, size=100, pad=0.12):
    d, w = text_path(NAME, size)
    asc = FONT_TT["OS/2"].sCapHeight / UPEM * size  # cap height
    desc = 0.24 * size  # room for the "p" descender
    dot_r = DOT * size / 2
    dot_cx = w + DOT_GAP * size + dot_r
    dot_cy = -(DOT_RAISE * size + dot_r)
    p = pad * size
    width = dot_cx + dot_r + 2 * p
    top = asc + 0.06 * size
    height = top + desc + 2 * p
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.1f} {height:.1f}" role="img" aria-label="{NAME}">'
        f'<title>{NAME}</title>'
        f'<g transform="translate({p:.1f} {p + top:.1f})">'
        f'<path fill="{text_color}" d="{d}"/>'
        f'<circle fill="{PRIMARY}" cx="{dot_cx:.1f}" cy="{dot_cy:.1f}" r="{dot_r:.1f}"/></g></svg>'
    ), width / height


def mark_svg(size=512, rounded=True):
    """Square icon: a dark "L" with the terracotta dot, on cream."""
    fs = size * 0.74
    d, w = text_path("L", fs)
    asc = FONT_TT["OS/2"].sCapHeight / UPEM * fs
    dot_r = DOT * fs / 2
    total_w = w + DOT_GAP * fs + 2 * dot_r
    x0 = (size - total_w) / 2
    base = (size + asc) / 2
    dot_cx = x0 + w + DOT_GAP * fs + dot_r
    dot_cy = base - (DOT_RAISE * fs + dot_r)
    rx = size * 0.22 if rounded else 0
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
        f'<rect width="{size}" height="{size}" rx="{rx:.1f}" fill="{CREAM}"/>'
        f'<g transform="translate({x0:.1f} {base:.1f})"><path fill="{INK}" d="{d}"/></g>'
        f'<circle fill="{PRIMARY}" cx="{dot_cx:.1f}" cy="{dot_cy:.1f}" r="{dot_r:.1f}"/></svg>'
    )


def png(svg, width, height=None):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_width=width, output_height=height))).convert("RGBA")


def main():
    brand = os.path.join(ROOT, "public/brand")
    os.makedirs(brand, exist_ok=True)

    dark, ratio = wordmark_svg(INK)
    light, _ = wordmark_svg(CREAM)
    open(os.path.join(brand, "logo.svg"), "w").write(dark)
    open(os.path.join(brand, "logo-light.svg"), "w").write(light)
    png(dark, 960).save(os.path.join(brand, "logo.png"))

    mark = mark_svg()
    open(os.path.join(brand, "mark.svg"), "w").write(mark)
    png(mark, 512).save(os.path.join(brand, "mark.png"))

    open(os.path.join(ROOT, "app/icon.svg"), "w").write(mark)
    square = mark_svg(rounded=False)
    png(square, 180).convert("RGB").save(os.path.join(ROOT, "app/apple-icon.png"))
    png(mark, 256).save(os.path.join(ROOT, "app/favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

    # Link preview: wordmark centred on cream, 1200x630
    og = Image.new("RGB", (1200, 630), CREAM)
    lw = 760
    logo = png(dark, lw)
    og.paste(logo, ((1200 - logo.width) // 2, (630 - logo.height) // 2), logo)
    og.save(os.path.join(ROOT, "app/opengraph-image.png"))
    print("Logo files written.")


if __name__ == "__main__":
    main()
