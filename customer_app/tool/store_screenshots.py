"""Compose Google Play phone screenshots: brand background, headline, phone frame.

LOGOS is assets/brand/smart-market (the Smart Market lockups from make_brand_icons.py).
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SHOTS = Path(sys.argv[1])
OUT = Path(sys.argv[2])
FONTS = Path(sys.argv[3])
LOGOS = Path(sys.argv[4])
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1440, 2560
INK, KIVU, KIVU_DEEP, TEAL = "#16282F", "#2F5F73", "#244A5A", "#5B8A84"
TAN, TAN_DEEP, SAND, MIST = "#B4875A", "#8A6440", "#E6D7BF", "#F7F3EC"

THEMES = {
    "kivu": dict(top=KIVU, bottom=INK, text=MIST, sub="#D9E4E6", eyebrow=SAND, logo="white", glow=TEAL),
    "ink": dict(top=INK, bottom="#0E1A1F", text=MIST, sub="#C9D2D4", eyebrow=TAN, logo="white", glow=KIVU),
    "sand": dict(top=MIST, bottom=SAND, text=INK, sub="#3E4E54", eyebrow=TAN_DEEP, logo="fullcolour", glow="#FFFFFF"),
}

SLIDES = [
    ("01-shop", "sand", "SMART MARKET FAIR", "Groceries delivered\nin Kigali.", "Pay with MTN MoMo or Airtel Money.\nNo card needed."),
    ("03-travel", "kivu", "ORELAXER TRAVEL", "Rwanda,\nbeautifully arranged.", "Groceries in Kigali and journeys across\nRwanda, in one app."),
    ("05-experiences", "ink", "EXPERIENCES", "Gorillas, safaris\nand lake escapes.", "We take care of permits, guides\nand transfers."),
    ("06-planner", "sand", "SMART JOURNEY PLANNER", "Plan your trip\nin a few steps.", "Our travel team replies on WhatsApp\nwith options and a quotation."),
    ("04-services", "kivu", "ONE LOCAL TEAM", "Everything you need\nfor Rwanda.", "Where to go, what to do, where to stay\nand how to get there."),
    ("07-signin", "sand", "SIMPLE SIGN-IN", "No password\nto remember.", "Sign in with your mobile number\nand a code by SMS."),
    ("08-kinyarwanda", "ink", "ENGLISH · IKINYARWANDA", "Speaks your\nlanguage.", "Use the app in English or Kinyarwanda."),
    ("09-sizes", "kivu", "CHOOSE YOUR SIZE", "1 L, 3 L or 5 L.\nYou choose.", "Pick the size that fits your home.\nThe price updates as you choose."),
    ("10-search", "sand", "SMART SEARCH", "Find it\nas you type.", "Suggestions appear letter by letter,\nin English or Kinyarwanda."),
    ("11-weekly", "ink", "WEEKLY BASKET", "Your groceries,\nevery week.", "Same day each week. Change, skip or pause\nbefore the deadline."),
    ("12-ikinyarwanda", "sand", "MU KINYARWANDA", "Ibiribwa\nbikugezwaho.", "Products, sizes and prices\nin Kinyarwanda."),
]


def font(name, size, weight):
    f = ImageFont.truetype(str(FONTS / name), size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


SERIF = lambda s: font("CormorantGaramond-Variable.ttf", s, 600)
SANS = lambda s, w=500: font("Manrope-Variable.ttf", s, w)


def gradient(top, bottom):
    a, b = Image.new("RGB", (1, 1), top).getpixel((0, 0)), Image.new("RGB", (1, 1), bottom).getpixel((0, 0))
    g = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1)
        g.putpixel((0, y), tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)))
    return g.resize((W, H))


def clean_status_bar(shot):
    """Paint out the emulator's VPN shield next to the clock."""
    shot = shot.copy()
    bg = shot.getpixel((212, 31))
    ImageDraw.Draw(shot).rectangle([148, 0, 205, 62], fill=bg)
    return shot


def spaced(draw, xy, text, f, fill, tracking):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill)
        x += draw.textlength(ch, font=f) + tracking
    return x


def spaced_width(draw, text, f, tracking):
    return sum(draw.textlength(ch, font=f) + tracking for ch in text) - tracking


def phone(shot):
    """Phone body with the screenshot, rounded screen, punch-hole camera."""
    sw = 1000
    scale = sw / shot.width
    sh = round(shot.height * scale)
    bez = 22
    pw, ph = sw + 2 * bez, sh + 2 * bez
    body = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle([0, 0, pw - 1, ph - 1], radius=120, fill="#0B1418")
    d.rounded_rectangle([3, 3, pw - 4, ph - 4], radius=117, outline="#3A4A50", width=3)
    screen = shot.convert("RGB").resize((sw, sh), Image.LANCZOS)
    mask = Image.new("L", (sw, sh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw - 1, sh - 1], radius=98, fill=255)
    body.paste(screen, (bez, bez), mask)
    cx = pw // 2
    d.ellipse([cx - 17, bez + 20, cx + 17, bez + 54], fill="#05090B")
    return body


def compose(name, theme, eyebrow, title, sub):
    t = THEMES[theme]
    canvas = gradient(t["top"], t["bottom"]).convert("RGBA")

    # soft horizon oval behind the phone (echoes the logo's horizon)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([-260, 1180, W + 260, 2900], fill=t["glow"])
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    glow.putalpha(glow.getchannel("A").point(lambda v: v * 0.35))
    canvas = Image.alpha_composite(canvas, glow)

    d = ImageDraw.Draw(canvas)
    logo = Image.open(LOGOS / f"SMF_Horizontal_{t['logo']}.png").convert("RGBA")
    lw = 330
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    canvas.alpha_composite(logo, ((W - lw) // 2, 110))

    f_eye = SANS(34, 700)
    ew = spaced_width(d, eyebrow, f_eye, 9)
    spaced(d, ((W - ew) / 2, 260), eyebrow, f_eye, t["eyebrow"], 9)

    f_title = SERIF(124)
    y = 320
    for line in title.split("\n"):
        tw = d.textlength(line, font=f_title)
        d.text(((W - tw) / 2, y), line, font=f_title, fill=t["text"])
        y += 132
    f_sub = SANS(44, 500)
    y += 48
    for line in sub.split("\n"):
        tw = d.textlength(line, font=f_sub)
        d.text(((W - tw) / 2, y), line, font=f_sub, fill=t["sub"])
        y += 62

    body = phone(clean_status_bar(Image.open(SHOTS / f"{name}.png")))
    px, py = (W - body.width) // 2, max(y + 70, 870)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([px + 30, py + 60, px + body.width - 30, py + body.height + 40], radius=120, fill=(0, 0, 0, 70 if theme == 'sand' else 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(50))
    canvas = Image.alpha_composite(canvas, shadow)
    canvas.alpha_composite(body, (px, py))
    return canvas.convert("RGB")


for i, (name, theme, eyebrow, title, sub) in enumerate(SLIDES, 1):
    img = compose(name, theme, eyebrow, title, sub)
    out = OUT / f"{i:02d}-{name.split('-', 1)[1]}.png"
    img.save(out, optimize=True)
    print(out.name, img.size)
