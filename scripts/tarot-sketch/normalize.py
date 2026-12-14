"""Give every sketched card the same size and the same paper border.

The scans the sketches come from were cropped by hand, so the drawn cards had
anything from 1px to 70px of paper around them and heights from 707 to 748px.
This finds where the drawing starts on each side (the first rows/columns that
are mostly ink, against the card's own paper colour), crops to that, scales the
drawing to one size and lays it on a common paper colour with an even margin.

    python3 scripts/tarot-sketch/normalize.py public/tarot/sketch/*.webp   # in place
"""
import sys
import numpy as np
from PIL import Image

W, H = 420, 728   # 300:520, the shape the widget shows cards at
MARGIN = 10       # paper around the drawing, every side
PAPER = (247, 243, 232)


def drawing_box(im):
    a = np.asarray(im).astype(float)
    corners = np.concatenate([a[:6, :6], a[:6, -6:], a[-6:, :6], a[-6:, -6:]]).reshape(-1, 3)
    ink = np.abs(a - np.median(corners, 0)).sum(2) > 60
    col, row = ink.mean(0), ink.mean(1)
    first = lambda p: int(np.argmax(p > 0.5))
    h, w = ink.shape
    return first(col), first(row), w - first(col[::-1]), h - first(row[::-1])


def normalize(path):
    im = Image.open(path).convert("RGB")
    art = im.crop(drawing_box(im)).resize((W - 2 * MARGIN, H - 2 * MARGIN), Image.LANCZOS)
    out = Image.new("RGB", (W, H), PAPER)
    out.paste(art, (MARGIN, MARGIN))
    out.save(path, "WEBP", quality=50, method=6)


if __name__ == "__main__":
    for p in sys.argv[1:]:
        normalize(p)
