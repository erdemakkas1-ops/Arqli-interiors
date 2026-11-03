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

# The 9:16 phone frames were generated one by one, so the room sits differently in each. Each is
# scaled and moved so its arch lines up with the day frame: (arch centre x, arch top y, floor line y
# under the arch, horizontal scale override) measured on the 572 x 1024 originals.
REF = (299.5, 392, 665)
PHONE = {
    "1-plan-m":   (296.5, 437, 610, 1.22),   # the sketch is drawn taller and narrower: stretch it
    "2-doku-m":   (340.5, 383, 654, None),
    "3-gunduz-m": REF + (None,),
    "4-aksam-m":  (294, 403, 637, None),
}


def align(im, cx, top, floor, sx):
    """Scale about the arch so its top and floor line land on the day frame's, then fill any
    uncovered edge by repeating the outermost pixels."""
    rcx, rtop, rfloor = REF
    sy = (rfloor - rtop) / (floor - top)
    sx = sx or sy
    w, h = im.size
    # output (x, y) samples input ((x - rcx) / sx + cx, (y - rtop) / sy + top)
    coeffs = (1 / sx, 0, cx - rcx / sx, 0, 1 / sy, top - rtop / sy)
    pad = 120  # edge-extend the source first, so sampling past its border repeats the edge
    big = Image.new("RGB", (w + 2 * pad, h + 2 * pad))
    big.paste(im.resize((w + 2 * pad, h + 2 * pad)), (0, 0))
    big.paste(im, (pad, pad))
    for x in range(pad):
        big.paste(im.crop((0, 0, 1, h)), (x, pad)); big.paste(im.crop((w - 1, 0, w, h)), (w + pad + x, pad))
    for y in range(pad):
        big.paste(big.crop((0, pad, w + 2 * pad, pad + 1)), (0, y)); big.paste(big.crop((0, h + pad - 1, w + 2 * pad, h + pad)), (0, h + pad + y))
    a, b, c, d, e, f = coeffs
    return big.transform((w, h), Image.AFFINE, (a, b, c + pad, d, e, f + pad), Image.BICUBIC)


def main():
    os.makedirs(OUT, exist_ok=True)
    for name in NAMES:
        src = next(os.path.join(SRC, name + ext) for ext in (".webp", ".png", ".jpg", ".jpeg") if os.path.exists(os.path.join(SRC, name + ext)))
        im = Image.open(src).convert("RGB")
        im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6)
        print(name, im.size)
    for name, (cx, top, floor, sx) in PHONE.items():
        src = next(os.path.join(SRC, name + ext) for ext in (".webp", ".png", ".jpg", ".jpeg") if os.path.exists(os.path.join(SRC, name + ext)))
        im = align(Image.open(src).convert("RGB"), cx, top, floor, sx)
        im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6)
        print(name, im.size)
    eve = Image.open(os.path.join(OUT, "4-aksam.webp"))
    w, h = eve.size
    ch = round(w * 630 / 1200)
    eve.crop((0, (h - ch) // 2, w, (h - ch) // 2 + ch)).resize((1200, 630), Image.LANCZOS).save(os.path.join(ROOT, "img", "og.jpg"), "JPEG", quality=86, optimize=True, progressive=True)


if __name__ == "__main__":
    main()
