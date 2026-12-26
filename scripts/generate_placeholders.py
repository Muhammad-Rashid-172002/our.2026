"""Generates elegant, clearly-labelled placeholder photos.

Run:  python3 scripts/generate_placeholders.py
Replace the generated files with your real photos (same names), or point
src/content/loveStory.ts to new file names.
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "images")

PALETTES = [
    ((26, 4, 10), (122, 16, 38), (232, 170, 120)),
    ((16, 6, 12), (92, 20, 44), (240, 196, 150)),
    ((30, 8, 14), (150, 30, 52), (250, 210, 170)),
    ((12, 4, 8), (70, 12, 30), (214, 160, 110)),
]

FONT_PATHS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
]


def font(size):
    for p in FONT_PATHS:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def make(path, w, h, label, seed):
    rnd = random.Random(seed)
    dark, mid, glow = PALETTES[seed % len(PALETTES)]
    img = Image.new("RGB", (w, h), dark)
    px = img.load()
    cx, cy = w * rnd.uniform(0.3, 0.7), h * rnd.uniform(0.3, 0.6)
    maxd = math.hypot(w, h) * 0.75
    for y in range(h):
        for x in range(w):
            d = min(1.0, math.hypot(x - cx, y - cy) / maxd)
            t = (1 - d) ** 1.6
            px[x, y] = tuple(int(dark[i] + (mid[i] - dark[i]) * t) for i in range(3))
    # bokeh
    bokeh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bokeh)
    for _ in range(22):
        r = rnd.randint(int(w * 0.02), int(w * 0.09))
        x, y = rnd.randint(0, w), rnd.randint(0, h)
        a = rnd.randint(25, 80)
        bd.ellipse((x - r, y - r, x + r, y + r), fill=glow + (a,))
    bokeh = bokeh.filter(ImageFilter.GaussianBlur(w * 0.012))
    img = Image.alpha_composite(img.convert("RGBA"), bokeh)
    return img


def label_it(img, label):
    w, h = img.size
    glow = (240, 196, 150)
    img = img.convert("RGBA")
    d = ImageDraw.Draw(img)
    # thin gold frame
    m = int(min(w, h) * 0.05)
    d.rectangle((m, m, w - m, h - m), outline=glow + (120,), width=max(1, w // 400))
    f1, f2 = font(int(min(w, h) * 0.065)), font(int(min(w, h) * 0.035))
    t1 = "Add your photo here"
    t2 = label
    for text, f, yy in ((t1, f1, h * 0.46), (t2, f2, h * 0.56)):
        bb = d.textbbox((0, 0), text, font=f)
        d.text(((w - (bb[2] - bb[0])) / 2, yy), text, font=f, fill=(250, 235, 220, 230))
    return img.convert("RGB")


def main():
    jobs = []
    for i in range(1, 9):
        portrait = i % 3 != 0
        w, h = (960, 1200) if portrait else (1350, 900)
        jobs.append(("memories", f"memory-{i:02d}.jpg", w, h, f"public/images/memories/memory-{i:02d}.jpg"))
    for i in range(1, 13):
        kind = i % 4
        w, h = [(960, 1200), (1350, 900), (1080, 1080), (900, 1350)][kind]
        jobs.append(("gallery", f"photo-{i:02d}.jpg", w, h, f"public/images/gallery/photo-{i:02d}.jpg"))
    jobs.append(("couple", "final-couple.jpg", 1350, 900, "public/images/couple/final-couple.jpg"))
    jobs.append(("hero", "hero.jpg", 1600, 1000, "public/images/hero/hero.jpg"))
    for n, (folder, name, w, h, label) in enumerate(jobs):
        os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
        # render small then upscale for speed; placeholders don't need detail
        out = os.path.join(ROOT, folder, name)
        if os.path.exists(out):  # never overwrite real photos
            continue
        bg = make(None, w // 4, h // 4, label, n).resize((w, h), Image.LANCZOS)
        label_it(bg, label).save(out, quality=82)
        print("wrote", label)


if __name__ == "__main__":
    main()
