"""Render a PNG preview of the email signature so Jen can see it
before pasting into Gmail/Outlook."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent
W, H = 1200, 320  # 2x retina-ish
BG = "#FFFFFF"
FG = "#141414"
MUTED = "#888888"
SOFT = "#333333"
ACCENT = "#21B9B2"

FONTS = "/usr/share/fonts/truetype/google-fonts"
P_LIGHT = ImageFont.truetype(f"{FONTS}/Poppins-Light.ttf", 44)
P_REG   = ImageFont.truetype(f"{FONTS}/Poppins-Regular.ttf", 26)
P_MED   = ImageFont.truetype(f"{FONTS}/Poppins-Medium.ttf", 32)
P_LBL   = ImageFont.truetype(f"{FONTS}/Poppins-Regular.ttf", 18)
P_TAG   = ImageFont.truetype(f"{FONTS}/Poppins-Regular.ttf", 18)
MONO_TINY = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf", 16)

img = Image.new("RGB", (W, H), BG)
draw = ImageDraw.Draw(img)

# Left column — branded+flow wordmark + tagline
left_x = 60
top_y = 80

# "branded" + "+" (teal) + "flow"
parts = [("branded", FG, P_LIGHT), ("+", ACCENT, P_LIGHT), ("flow", FG, P_LIGHT)]
x = left_x
for text, color, font in parts:
    draw.text((x, top_y), text, font=font, fill=color)
    bbox = draw.textbbox((0, 0), text, font=font)
    x += (bbox[2] - bbox[0])
mark_right = x

# Tagline below
tagline_y = top_y + 60
draw.text((left_x, tagline_y), "BRAND. AUTOMATE. NURTURE.", font=MONO_TINY, fill="#6b6b6b")
tag_bbox = draw.textbbox((0, 0), "BRAND. AUTOMATE. NURTURE.", font=MONO_TINY)
tag_right = left_x + (tag_bbox[2] - tag_bbox[0])

# Vertical teal divider
divider_x = max(mark_right, tag_right) + 36
draw.rectangle((divider_x, top_y - 6, divider_x + 3, tagline_y + 22), fill=ACCENT)

# Right column
rx = divider_x + 36

# Name
draw.text((rx, top_y), "Jennifer Cortez-Walters", font=P_MED, fill=FG)

# Title
draw.text((rx, top_y + 42), "FOUNDER  ·  BRANDED+FLOW", font=P_TAG, fill=ACCENT)

# Contact rows
def row(y, label, value, value_color=SOFT):
    draw.text((rx, y), label, font=P_LBL, fill=MUTED)
    draw.text((rx + 90, y), value, font=P_REG, fill=value_color)

row_y = top_y + 90
row(row_y,       "OFFICE",  "949.506.5900")
row(row_y + 36,  "DIRECT",  "714.788.4500")
row(row_y + 72,  "EMAIL",   "jen@brandedandflow.com")
row(row_y + 108, "WEB",     "brandedandflow.com", value_color=ACCENT)

img.save(OUT / "email-signature-preview.png", "PNG", optimize=True)
print(f"Wrote {OUT / 'email-signature-preview.png'}")
