#!/usr/bin/env python3
"""Generate /og.png for The Creative Cook share card (1200x630).

Identity only — the butcher paper field, wordmark and phone, nothing else.
Navy + butcher paper + cleaver red + brass hairlines, butcher-tape stripe.
No builder names, no preview or claim markers (Ramon ruling 2026-11-12, UID 3034).
Phone is parsed from public/index.html (never hand-typed).
"""
import re
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent
HTML = (ROOT / "public" / "index.html").read_text()
OUT = ROOT / "public" / "og.png"

W, H = 1200, 630
FIELD = (22, 50, 67)      # harbor navy
PAPER = (244, 239, 230)   # butcher paper
ACCENT = (208, 96, 72)    # cleaver red on navy
BRASS = (216, 180, 122)   # hairlines / kicker
MUTE = (178, 192, 201)    # subline on navy

m = re.search(r'\+1[-\s]?(\d{3})[-\s]?(\d{3})[-\s]?(\d{4})', HTML)
phone = "(%s) %s-%s" % m.groups()

F = "/System/Library/Fonts/Supplemental/Georgia.ttf"
FBI = "/System/Library/Fonts/Supplemental/Georgia Italic.ttf"
FB = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"


def font(sz, style="r"):
    path = {"r": F, "i": FBI, "b": FB}[style]
    try:
        return ImageFont.truetype(path, sz)
    except OSError:
        return ImageFont.load_default()


img = Image.new("RGB", (W, H), FIELD)
d = ImageDraw.Draw(img)

# top + bottom butcher-tape stripes (diagonal red/paper dashes)
def tape(y):
    x = 0
    while x < W:
        d.polygon([(x, y), (x + 26, y), (x + 40, y + 12), (x + 14, y + 12)], fill=ACCENT)
        x += 52
    d.rectangle((0, y + 12, W, y + 14), fill=(46, 74, 92))


tape(34)
tape(H - 46)

d.text((70, 88), "BUTCHER SHOPPE  ·  BOUTIQUE GROCERY  ·  CHEF'S TABLE",
       font=font(24, "b"), fill=BRASS)
d.text((70, 168), "THE CREATIVE COOK", font=font(100, "b"), fill=PAPER)
d.text((76, 300), "The old Terry's building. Fresh cuts, daily.",
       font=font(40, "i"), fill=ACCENT)
d.text((70, 372), "Open every day 9am–9pm  —  2198 Mayport Road, Atlantic Beach, FL 32233",
       font=font(27), fill=MUTE)
if phone:
    d.rectangle((70, 480, 74, 552), fill=BRASS)
    d.text((96, 478), "Open daily 9am–9pm  ·  Call " + phone,
           font=font(34), fill=PAPER)

img.save(OUT, "PNG", optimize=True)
print("wrote", OUT, img.size, "phone:", phone or "NONE FOUND")
