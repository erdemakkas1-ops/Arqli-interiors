"""Write the film frames from the Gemini originals in gemini/ (kept out of git) to img/film/, and the
share image img/og.jpg from the evening frame.

  python3 tools/keyframes.py

The four originals are one edit chain from one camera (see GEMINI.md), 1024 x 572. They are saved at
their own size; ask Gemini for 2K versions to make them sharper on large screens.
"""
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "gemini")
OUT = os.path.join(ROOT, "img", "film")
NAMES = ["1-plan", "2-doku", "3-gunduz", "4-aksam"]


def main():
    os.makedirs(OUT, exist_ok=True)
    for name in NAMES:
        src = next(os.path.join(SRC, name + ext) for ext in (".webp", ".png", ".jpg", ".jpeg") if os.path.exists(os.path.join(SRC, name + ext)))
        im = Image.open(src).convert("RGB")
        im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6)
        print(name, im.size)
    eve = Image.open(os.path.join(OUT, "4-aksam.webp"))
    w, h = eve.size
    ch = round(w * 630 / 1200)
    eve.crop((0, (h - ch) // 2, w, (h - ch) // 2 + ch)).resize((1200, 630), Image.LANCZOS).save(os.path.join(ROOT, "img", "og.jpg"), "JPEG", quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    main()
