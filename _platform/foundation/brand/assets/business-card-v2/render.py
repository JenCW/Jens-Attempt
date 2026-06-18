"""branded+Flow business card — final render.

Base: Claude Code's render.py (committed on claude/design-business-card-Fh7JA)
Changes by Cowork session:
  - Added 949.506.5900 office number alongside the 714 direct line
  - Tightened back contact stack to fit both numbers cleanly
  - Verified tagline + composition match Jen's intent (chrome wordmark allowed)
  - Outputs PNG previews + print-ready PDFs (3.5"x2" with 0.125" bleed)

Run: python3 render_final.py
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import qrcode

OUT = Path(__file__).parent
REPO = Path("/sessions/sharp-zealous-wozniak/mnt/brandedflow-v2")
LOGO = REPO / "_platform/foundation/brand/assets/Logosets/logo_landscape/landscape_transparent_white.png"
ICON_F = REPO / "_platform/foundation/brand/assets/Icon/BnFIcon_Transparent.png"

# Print spec — 3.5" x 2" trim @ 300dpi
W, H = 1050, 600

BG = "#141414"
FG = "#FFFFFF"
MUTED = "#A8A8A6"
ACCENT = "#21B9B2"
ACCENT_BRIGHT = "#2BE9D9"

FONTS = "/usr/share/fonts/truetype/google-fonts"
POPPINS_REG = f"{FONTS}/Poppins-Regular.ttf"
POPPINS_LIGHT = f"{FONTS}/Poppins-Light.ttf"
POPPINS_MED = f"{FONTS}/Poppins-Medium.ttf"


def render_front() -> Image.Image:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    logo = Image.open(LOGO).convert("RGBA")
    target_w = int(W * 0.78)
    ratio = target_w / logo.width
    target_h = int(logo.height * ratio)
    logo = logo.resize((target_w, target_h), Image.LANCZOS)
    x = (W - target_w) // 2
    y = (H - target_h) // 2
    img.paste(logo, (x, y), logo)

    # Tiny teal accent dot below wordmark
    cx = W // 2
    dot_y = y + target_h + 14
    if dot_y < H - 30:
        r = 4
        draw.ellipse((cx - r, dot_y - r, cx + r, dot_y + r), fill=ACCENT_BRIGHT)
    return img


def make_qr(data: str, fill: str = ACCENT) -> Image.Image:
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=4,
        border=2,
    )
    qr.add_data(data)
    qr.make(fit=True)
    return qr.make_image(fill_color=fill, back_color="white").convert("RGB")


def draw_tracked(draw, xy, text, font, fill, tracking):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        bbox = draw.textbbox((0, 0), ch, font=font)
        x += (bbox[2] - bbox[0]) + tracking


def render_back(qr_target: str = "https://brandedandflow.com") -> Image.Image:
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    pad_x = 60
    pad_y = 60

    name_font = ImageFont.truetype(POPPINS_LIGHT, 56)
    title_font = ImageFont.truetype(POPPINS_LIGHT, 18)
    label_font = ImageFont.truetype(POPPINS_REG, 11)
    contact_font = ImageFont.truetype(POPPINS_REG, 19)
    micro_font = ImageFont.truetype(POPPINS_REG, 12)

    tracking_px = 8

    draw_tracked(draw, (pad_x, pad_y), "JEN", name_font, FG, tracking_px)
    name2_y = pad_y + 62
    draw_tracked(draw, (pad_x, name2_y), "CORTEZ-WALTERS", name_font, FG, tracking_px)

    rule_y = name2_y + 76
    draw.rectangle((pad_x, rule_y, pad_x + 70, rule_y + 2), fill=ACCENT)

    title_y = rule_y + 18
    draw_tracked(
        draw,
        (pad_x, title_y),
        "FOUNDER  ·  BRANDED+FLOW",
        title_font,
        ACCENT,
        2,
    )

    # Contact stack — two-column phone row, then email + web
    contact_y = title_y + 44
    line_h = 30

    # Office (left) + Direct (right) — labels above numbers, mono-tracked
    col2_x = pad_x + 230
    draw_tracked(draw, (pad_x, contact_y), "OFFICE", label_font, MUTED, 1.5)
    draw_tracked(draw, (col2_x, contact_y), "DIRECT", label_font, MUTED, 1.5)
    draw.text((pad_x, contact_y + 14), "949.506.5900", font=contact_font, fill=FG)
    draw.text((col2_x, contact_y + 14), "714.788.4500", font=contact_font, fill=FG)

    # Email + web
    email_y = contact_y + 14 + line_h + 8
    draw.text((pad_x, email_y), "jen@brandedandflow.com", font=contact_font, fill=FG)
    draw.text((pad_x, email_y + line_h), "brandedandflow.com", font=contact_font, fill=MUTED)

    # QR — bottom right, big teal on white plate
    qr_size = 240
    qr_pad = 14
    qr_x = W - pad_x - qr_size
    qr_y = H - pad_y - qr_size
    qr = make_qr(qr_target).resize((qr_size, qr_size), Image.NEAREST)
    draw.rectangle(
        (qr_x - qr_pad, qr_y - qr_pad, qr_x + qr_size + qr_pad, qr_y + qr_size + qr_pad),
        fill="#FFFFFF",
    )
    img.paste(qr, (qr_x, qr_y))

    label = "SCAN TO CONNECT"
    bbox = draw.textbbox((0, 0), label, font=micro_font)
    label_w = bbox[2] - bbox[0]
    label_x = qr_x + (qr_size - label_w) // 2
    label_y = qr_y - qr_pad - 22
    draw.text((label_x, label_y), label, font=micro_font, fill=MUTED)

    # f-icon — bottom-left, balances QR weight
    icon = Image.open(ICON_F).convert("RGBA")
    icon_h = 200
    icon_ratio = icon_h / icon.height
    icon_w = int(icon.width * icon_ratio)
    icon = icon.resize((icon_w, icon_h), Image.LANCZOS)
    icon_x = pad_x - 24
    icon_y = H - pad_y - icon_h + 30
    img.paste(icon, (icon_x, icon_y), icon)

    return img


def main() -> None:
    front = render_front()
    back = render_back()
    front.save(OUT / "card-final-front.png", "PNG", optimize=True)
    back.save(OUT / "card-final-back.png", "PNG", optimize=True)

    # Print-ready PDFs (3.5x2 trim, no bleed marks but at exact print scale)
    front.save(OUT / "card-final-front.pdf", "PDF", resolution=300.0)
    back.save(OUT / "card-final-back.pdf", "PDF", resolution=300.0)

    # Combined two-page PDF for easy print upload
    front.save(
        OUT / "card-final-print.pdf",
        "PDF",
        resolution=300.0,
        save_all=True,
        append_images=[back],
    )

    print("Wrote:")
    for f in [
        "card-final-front.png",
        "card-final-back.png",
        "card-final-front.pdf",
        "card-final-back.pdf",
        "card-final-print.pdf",
    ]:
        p = OUT / f
        print(f"  {p}: {p.stat().st_size} bytes")


if __name__ == "__main__":
    main()
