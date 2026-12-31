"""Smart Market Fair (SMF) app icons, splash and store graphics.

The mark is "Option A, market stall" (approved 31 Dec 2026): a fair-day awning
over ORELAXER's three reflection bars, in the ORELAXER palette.

Everything is drawn from MARK below, so a change there flows to every file.
Needs ImageMagick (`magick`, with librsvg) and Pillow. Run from customer_app/:

    python tool/make_brand_icons.py
    dart run flutter_launcher_icons

Writes:
  assets/brand/smart-market/*.svg       master artwork (mark, tile)
  assets/brand/smart-market/SMF_Horizontal_*.png   mark + name, for the store screenshots
  assets/brand/app_icon*.png            sources for flutter_launcher_icons
  android/.../drawable-*/splash_mark.png    launch screen before Android 12
  ios/Runner/Assets.xcassets/LaunchImage.imageset/LaunchImage*.png
  store_listing/icon-512.png, store_listing/feature-graphic-1024x500.png
  ../driver_app: launcher icons (Volcanic Ink tile), launch screen images
"""

from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT.parent / "packages" / "orx_ui" / "fonts" / "Manrope-Variable.ttf"

# ORELAXER brand colours (packages/tokens/src/orelaxer-tokens.json).
KIVU_BLUE = "#2F5F73"
KIVU_TEAL = "#5B8A84"
WARM_SAND = "#E6D7BF"
MIST_WHITE = "#F7F3EC"
VOLCANIC_INK = "#16282F"

# The mark in a 100 x 100 box. Its drawn area is x 10..90, y 18..86, so its
# visual centre is (50, 52).
AWNING = (
    "M10,22 Q10,18 14,18 H86 Q90,18 90,22 V34 "
    "A10,10 0 0 1 70,34 A10,10 0 0 1 50,34 "
    "A10,10 0 0 1 30,34 A10,10 0 0 1 10,34 Z"
)
# Reflection bars, in ORELAXER's proportions (95 / 77 / 30 % of the top width).
BARS = [(12, 54, 76), (19.5, 66, 61), (38, 78, 24)]
BAR_H = 8
VISUAL_CX, VISUAL_CY = 50, 52

# Share of a square icon the mark takes. 62% keeps it inside Android's
# adaptive-icon safe zone for every launcher shape (circle, squircle, square).
ICON_SHARE = 0.62


def mark_group(awning: str, bars: str, size: float, cx: float, cy: float) -> str:
    """The mark scaled to `size` (its 100-unit box) with its visual centre at cx, cy."""
    k = size / 100
    tx, ty = cx - VISUAL_CX * k, cy - VISUAL_CY * k
    rects = "".join(
        f'<rect x="{x}" y="{y}" width="{w}" height="{BAR_H}" rx="{BAR_H / 2}" fill="{bars}"/>'
        for x, y, w in BARS
    )
    return (
        f'<g transform="translate({tx:.3f} {ty:.3f}) scale({k:.5f})">'
        f'<path d="{AWNING}" fill="{awning}"/>{rects}</g>'
    )


def svg(w: int, h: int, body: str, bg: str | None = None) -> str:
    fill = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}">{fill}{body}</svg>\n'
    )


def icon_svg(side: int, awning: str, bars: str, bg: str | None) -> str:
    return svg(side, side, mark_group(awning, bars, side * ICON_SHARE, side / 2, side / 2), bg)


def render(svg_text: str, out: Path, size: tuple[int, int]) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".svg", delete=False, encoding="utf-8") as f:
        f.write(svg_text)
        src = f.name
    try:
        subprocess.run(
            ["magick", "-background", "none", "-density", "384", f"RSVG:{src}",
             "-resize", f"{size[0]}x{size[1]}!", "-strip", f"PNG32:{out}"],
            check=True,
        )
    finally:
        Path(src).unlink(missing_ok=True)
    if out.is_relative_to(ROOT):
        print("wrote", out.relative_to(ROOT))


def write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    print("wrote", path.relative_to(ROOT))


def masters() -> None:
    d = ROOT / "assets" / "brand" / "smart-market"
    write(d / "SMF_Mark_fullcolour.svg", svg(100, 100, mark_group(KIVU_BLUE, KIVU_TEAL, 100, 50, 52)))
    write(d / "SMF_Mark_reversed.svg", svg(100, 100, mark_group(MIST_WHITE, WARM_SAND, 100, 50, 52)))
    write(d / "SMF_Mark_mono.svg", svg(100, 100, mark_group(VOLCANIC_INK, VOLCANIC_INK, 100, 50, 52)))
    write(d / "SMF_Icon-Tile_KivuBlue.svg", icon_svg(512, MIST_WHITE, WARM_SAND, KIVU_BLUE))


def app_icons() -> None:
    brand = ROOT / "assets" / "brand"
    # Full tile: iOS, older Android launchers and the Play Store icon.
    render(icon_svg(1024, MIST_WHITE, WARM_SAND, KIVU_BLUE), brand / "app_icon.png", (1024, 1024))
    # Adaptive icon layers. flutter_launcher_icons insets the foreground by
    # 16%, so the mark keeps the same share of the visible icon as on the tile.
    render(icon_svg(1024, MIST_WHITE, WARM_SAND, None), brand / "app_icon_foreground.png", (1024, 1024))
    # Android 13 themed icons: one colour, the launcher tints it.
    render(icon_svg(1024, "#FFFFFF", "#FFFFFF", None), brand / "app_icon_monochrome.png", (1024, 1024))
    render(icon_svg(512, MIST_WHITE, WARM_SAND, KIVU_BLUE), ROOT / "store_listing" / "icon-512.png", (512, 512))


def splash() -> None:
    # Android before 12: the mark, 128 dp across its box, centred on Kivu Blue.
    res = ROOT / "android" / "app" / "src" / "main" / "res"
    mark = svg(100, 100, mark_group(MIST_WHITE, WARM_SAND, 100, 50, 52))
    for folder, scale in [("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)]:
        px = int(128 * scale)
        render(mark, res / f"drawable-{folder}" / "splash_mark.png", (px, px))
    # iOS launch screen image, 120 pt.
    ios = ROOT / "ios" / "Runner" / "Assets.xcassets" / "LaunchImage.imageset"
    for name, px in [("LaunchImage.png", 120), ("LaunchImage@2x.png", 240), ("LaunchImage@3x.png", 360)]:
        render(mark, ios / name, (px, px))


# Horizontal lockup colours, like the ORELAXER ones: (awning, bars, name, subline).
LOCKUPS = {
    "fullcolour": (KIVU_BLUE, KIVU_TEAL, VOLCANIC_INK, "#8A6440"),  # tan-deep: readable on light
    "white": ("#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"),
    "reversed": (MIST_WHITE, WARM_SAND, MIST_WHITE, WARM_SAND),  # on Kivu Blue or Volcanic Ink
}


def lockup(kind: str, mark_px: int) -> Image.Image:
    """Mark plus SMART MARKET / FAIR · BY ORELAXER, on a transparent canvas.

    mark_px is the mark's 100-unit box; the name's cap height is about 0.31 of it.
    """
    awning, bars, name_fill, sub_fill = LOCKUPS[kind]

    def font(size: float, weight: int) -> ImageFont.FreeTypeFont:
        f = ImageFont.truetype(str(FONT), round(size))
        f.set_variation_by_axes([weight])
        return f

    name_font, sub_font = font(mark_px * 0.427, 400), font(mark_px * 0.113, 600)
    name, sub = "SMART MARKET", "FAIR · BY ORELAXER"
    name_track, sub_track = 0.16, 0.32

    def tracked_width(text: str, f: ImageFont.FreeTypeFont, track: float) -> float:
        return sum(f.getlength(c) for c in text) + track * f.size * (len(text) - 1)

    drawn_w = mark_px * 0.80  # the mark's drawn part: x 10..90 of its box
    drawn_h = mark_px * 0.68  # y 18..86
    gap = mark_px * 0.227
    text_w = max(tracked_width(name, name_font, name_track), tracked_width(sub, sub_font, sub_track))
    W, H = round(drawn_w + gap + text_w) + 2, round(drawn_h) + 2

    tmp = Path(tempfile.gettempdir()) / f"smf_lockup_mark_{kind}.png"
    render(svg(100, 100, mark_group(awning, bars, 100, 50, 52)), tmp, (mark_px, mark_px))
    mark = Image.open(tmp).convert("RGBA").crop(
        (round(mark_px * 0.10), round(mark_px * 0.18), round(mark_px * 0.90), round(mark_px * 0.86))
    )
    tmp.unlink(missing_ok=True)

    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    img.alpha_composite(mark, (0, 0))
    draw = ImageDraw.Draw(img)

    def draw_tracked(x: float, y: float, text: str, f: ImageFont.FreeTypeFont, track: float, fill: str) -> None:
        for c in text:
            draw.text((x, y), c, font=f, fill=fill, anchor="ls")
            x += f.getlength(c) + track * f.size

    # Manrope's cap height is about 0.72 em; centre the two lines on the mark.
    name_cap, sub_cap = 0.72 * name_font.size, 0.72 * sub_font.size
    line_gap = mark_px * 0.147
    top = H / 2 - (name_cap + line_gap + sub_cap) / 2
    x = drawn_w + gap
    draw_tracked(x, top + name_cap, name, name_font, name_track, name_fill)
    draw_tracked(x, top + name_cap + line_gap + sub_cap, sub, sub_font, sub_track, sub_fill)
    return img


def lockups() -> None:
    d = ROOT / "assets" / "brand" / "smart-market"
    for kind in LOCKUPS:
        out = d / f"SMF_Horizontal_{kind}.png"
        lockup(kind, 600).save(out, optimize=True)
        print("wrote", out.relative_to(ROOT))


def feature_graphic() -> None:
    """1024 x 500, laid out like the ORELAXER one: the lockup on Kivu Blue."""
    w, h = 1024, 500
    scale = 2  # draw at 2x, then downsample for smooth edges
    img = Image.new("RGBA", (w * scale, h * scale), KIVU_BLUE)
    logo = lockup("reversed", 150 * scale)
    img.alpha_composite(logo, ((img.width - logo.width) // 2, (img.height - logo.height) // 2))
    out = ROOT / "store_listing" / "feature-graphic-1024x500.png"
    img.resize((w, h), Image.LANCZOS).convert("RGB").save(out, optimize=True)
    print("wrote", out.relative_to(ROOT))


def driver_app() -> None:
    """The driver app: the same mark on a Volcanic Ink tile, so staff tell it apart.

    The driver app has no flutter_launcher_icons, so every size is written here.
    """
    app = ROOT.parent / "driver_app"
    res = app / "android" / "app" / "src" / "main" / "res"
    tile = icon_svg(1024, MIST_WHITE, WARM_SAND, VOLCANIC_INK)
    fg = icon_svg(1024, MIST_WHITE, WARM_SAND, None)
    mono = icon_svg(1024, "#FFFFFF", "#FFFFFF", None)
    mark = svg(100, 100, mark_group(MIST_WHITE, WARM_SAND, 100, 50, 52))
    for folder, scale in [("mdpi", 1), ("hdpi", 1.5), ("xhdpi", 2), ("xxhdpi", 3), ("xxxhdpi", 4)]:
        render(tile, res / f"mipmap-{folder}" / "ic_launcher.png", (round(48 * scale),) * 2)
        render(fg, res / f"drawable-{folder}" / "ic_launcher_foreground.png", (round(108 * scale),) * 2)
        render(mono, res / f"drawable-{folder}" / "ic_launcher_monochrome.png", (round(108 * scale),) * 2)
        render(mark, res / f"drawable-{folder}" / "splash_mark.png", (round(128 * scale),) * 2)

    # iOS: every size its Contents.json lists, without transparency.
    import json

    icons = app / "ios" / "Runner" / "Assets.xcassets" / "AppIcon.appiconset"
    for entry in json.loads((icons / "Contents.json").read_text(encoding="utf-8"))["images"]:
        px = round(float(entry["size"].split("x")[0]) * int(entry["scale"].rstrip("x")))
        out = icons / entry["filename"]
        render(tile, out, (px, px))
        Image.open(out).convert("RGB").save(out)
    launch = app / "ios" / "Runner" / "Assets.xcassets" / "LaunchImage.imageset"
    for name, px in [("LaunchImage.png", 120), ("LaunchImage@2x.png", 240), ("LaunchImage@3x.png", 360)]:
        render(mark, launch / name, (px, px))


if __name__ == "__main__":
    masters()
    app_icons()
    splash()
    lockups()
    feature_graphic()
    driver_app()
