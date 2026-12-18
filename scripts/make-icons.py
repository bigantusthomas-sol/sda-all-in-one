"""Generate the app icon set from the design tokens and the Advent Sans font.

Usage:  python scripts/make-icons.py
Writes: public/icons/*.png (PWA + iOS), public/favicon.png, assets/icon.png, assets/splash-icon.png,
        assets/android-icon-*.png (native builds later).
The mark is a plain "SDA" wordmark in Advent Sans on the primary colour. It is not the
official church logo, and should not be made to look like it.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / "assets" / "fonts" / "AdventSans-Logo.otf"
PRIMARY = (0x4A, 0x20, 0x7E)        # primary-color, light
CONTAINER = (0xD8, 0xB8, 0xFF)      # primary-container-color, light
WHITE = (255, 255, 255)


def mark(size: int, *, safe: float, bg=PRIMARY, fg=WHITE, transparent=False, rounded=0.0) -> Image.Image:
    """Draw the wordmark so its width fills `safe` of the canvas."""
    scale = 4  # supersample for clean edges
    S = size * scale
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0) if transparent else bg + (255,))
    if rounded and not transparent:
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * rounded), fill=255)
        img.putalpha(mask)
    d = ImageDraw.Draw(img)
    text = "SDA"
    font_size = S
    font = ImageFont.truetype(str(FONT), font_size)
    l, t, r, b = d.textbbox((0, 0), text, font=font)
    font_size = int(font_size * (S * safe) / (r - l))
    font = ImageFont.truetype(str(FONT), font_size)
    l, t, r, b = d.textbbox((0, 0), text, font=font)
    w, h = r - l, b - t
    # small rule under the word, in the container tint
    rule_h = max(2, int(S * 0.018))
    gap = int(S * 0.06)
    total_h = h + gap + rule_h
    x = (S - w) / 2 - l
    y = (S - total_h) / 2 - t
    d.text((x, y), text, font=font, fill=fg + (255,))
    rule_w = w * 0.34
    ry = (S - total_h) / 2 + h + gap
    d.rounded_rectangle([(S - rule_w) / 2, ry, (S + rule_w) / 2, ry + rule_h], radius=rule_h / 2,
                        fill=(CONTAINER if fg == WHITE else fg) + (255,))
    return img.resize((size, size), Image.LANCZOS)


def save(img: Image.Image, rel: str):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    img.save(p, optimize=True)
    print("wrote", rel, img.size)


# PWA / browsers
save(mark(192, safe=0.62), "public/icons/icon-192.png")
save(mark(512, safe=0.62), "public/icons/icon-512.png")
# Maskable: Android crops to a circle, so keep the word inside the central 80%.
save(mark(512, safe=0.5), "public/icons/maskable-512.png")
# iOS home screen (iOS rounds the corners itself; no transparency allowed)
save(mark(180, safe=0.62).convert("RGB"), "public/icons/apple-touch-icon.png")
save(mark(64, safe=0.72, rounded=0.22), "public/favicon.png")
save(mark(32, safe=0.78, rounded=0.22), "public/icons/favicon-32.png")
# Native app assets (used when the app is built for the stores)
save(mark(1024, safe=0.62).convert("RGB"), "assets/icon.png")
save(mark(1024, safe=0.62, transparent=True, fg=PRIMARY), "assets/splash-icon.png")
save(mark(1024, safe=0.42, transparent=True), "assets/android-icon-foreground.png")
save(Image.new("RGB", (1024, 1024), PRIMARY), "assets/android-icon-background.png")
save(mark(1024, safe=0.42, transparent=True, fg=(0, 0, 0)), "assets/android-icon-monochrome.png")
save(mark(64, safe=0.72, rounded=0.22), "assets/favicon.png")
