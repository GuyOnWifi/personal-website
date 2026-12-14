#!/usr/bin/env python3
"""Stage 1 of the tarot redraw: scan -> flat colour regions + ink, as vector paths.

For each public/tarot/<name>.webp (the public-domain 1909 RWS scans):
  1. median-filter away the print grain, upscale 4x (smooth edges for tracing)
  2. ink  = the dark linework (luminance threshold), cleaned up
  3. colour = k-means over the non-ink pixels in the card's own palette, then a
     majority (blurred one-hot) filter so regions come out as flat shapes
  4. every mask goes through potrace; the bitmap is flipped first so potrace's
     y-up coordinates land in image space (y down) with -u 1

Writes <out>/<name>.json: {w, h, layers: [{kind: "fill"|"ink", color, d}]}
in the 4x coordinate space. render.mjs turns that into rough.js strokes.

    python3 scripts/tarot-sketch/trace.py <out-dir> [name ...]

Normally run via scripts/tarot-sketch/build.sh.
"""

import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "public" / "tarot"
SCALE = 4
INK_T = 54  # how much darker than its surroundings a pixel must be to be pen
INK_REL = 0.62  # ... and how close to the local darkest
INK_CORE = 11  # window (4x px) for that local darkest
INK_SOLID = 72  # blurred luminance below this is a solid black area
TURD = 220  # smallest colour region kept, in 4x pixels
MIN_PX = 6  # a hue needs this many 1x pixels to count


def potrace(mask: np.ndarray, turd: int, alpha: float = 1.0, opt: float = 0.6) -> str:
    """Trace a boolean mask; returns path data in image coordinates."""
    img = Image.fromarray(np.where(mask[::-1], 0, 255).astype(np.uint8))
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, "m.pbm")
        img.convert("1").save(p)
        out = subprocess.run(
            ["potrace", "-b", "svg", "-u", "1", "-t", str(turd), "-a", str(alpha), "-O", str(opt), "--flat", "-o", "-", p],
            check=True,
            capture_output=True,
            text=True,
        ).stdout
    # --flat: a single <path d="..."/>
    i = out.find(' d="')
    if i < 0:
        return ""
    return out[i + 4 : out.find('"', i + 4)].replace("\n", " ")


# (name, marker colour); None = leave the paper bare
MARKERS = [
    ("paper", None),
    ("grey", "#a9a7a3"),
    ("slate", "#6f7480"),
    ("red", "#e0453a"),
    ("pink", "#f2a3a0"),
    ("orange", "#f0913a"),
    ("flesh", "#f4c49c"),
    ("brown", "#a86f3e"),
    ("yellow", "#f7cc2a"),
    ("cream", "#f0dc8c"),
    ("green", "#86bd5c"),
    ("darkgreen", "#4f8f4f"),
    ("blue", "#7fc0e0"),
    ("deepblue", "#3f6fc0"),
    ("purple", "#8f6bb5"),
]
M = {n: i for i, (n, _) in enumerate(MARKERS)}


def classify(rgb: np.ndarray) -> np.ndarray:
    """Per-pixel marker index from white-balanced RGB (H, W, 3) 0-255."""
    r, g, b = (rgb[..., i] / 255 for i in range(3))
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    v, c = mx, mx - mn
    s = np.where(mx > 0, c / np.maximum(mx, 1e-6), 0)
    cc = np.maximum(c, 1e-6)
    h = np.where(mx == r, ((g - b) / cc) % 6, np.where(mx == g, (b - r) / cc + 2, (r - g) / cc + 4)) * 60

    out = np.full(r.shape, M["paper"], dtype=np.int16)
    # the printed skies are a very pale grey-blue, so blues go neutral later
    cool = (h >= 66) & (h < 255)
    neutral = np.where(cool, s < 0.07, s < 0.14)
    out[neutral & (v < 0.86)] = M["grey"]
    out[neutral & (v < 0.5)] = M["slate"]
    col = ~neutral
    sel = lambda lo, hi: col & (h >= lo) & (h < hi)
    red = col & ((h < 14) | (h >= 335))
    out[red] = np.where(s[red] > 0.42, M["red"], M["pink"])
    o = sel(14, 38)
    out[o & (s >= 0.5)] = M["orange"]
    out[o & (s < 0.5)] = M["flesh"]
    out[o & (v < 0.58)] = M["brown"]
    y = sel(38, 66)
    out[y & (s >= 0.45)] = M["yellow"]
    out[y & (s < 0.45)] = M["cream"]
    out[y & (v < 0.5)] = M["brown"]
    gr = sel(66, 150)
    out[gr] = np.where(v[gr] > 0.62, M["green"], M["darkgreen"])
    bl = sel(150, 255)
    out[bl] = np.where(v[bl] > 0.6, M["blue"], M["deepblue"])
    out[sel(255, 335)] = M["purple"]
    return out


def frame(ink: np.ndarray) -> tuple[int, int, int, int]:
    """The printed border line: the inkiest row/column in each outer 10% band."""
    h, w = ink.shape
    cols, rows = ink[h // 8 : -h // 8].mean(0), ink[:, w // 8 : -w // 8].mean(1)
    bw, bh = max(3, w // 10), max(3, h // 10)
    x0 = int(np.argmax(cols[:bw]))
    x1 = w - bw + int(np.argmax(cols[-bw:]))
    y0 = int(np.argmax(rows[:bh]))
    y1 = h - bh + int(np.argmax(rows[-bh:]))
    return x0, x1, y0, y1


def trace(name: str, outdir: Path) -> None:
    src = Image.open(SRC / f"{name}.webp").convert("RGB")
    w0, h0 = src.size
    raw = np.asarray(src, dtype=np.float64)
    src = src.filter(ImageFilter.MedianFilter(3))
    W, H = w0 * SCALE, h0 * SCALE
    big = np.asarray(src.resize((W, H), Image.BICUBIC), dtype=np.float64)
    small = np.asarray(src, dtype=np.float64)

    # ink: pixels clearly darker than their surroundings (thin anti-aliased
    # lines never get truly black at 300px), plus anything very dark. Scored at
    # 1x, upscaled smooth, thresholded at 4x so traced edges stay clean.
    lum1 = raw @ np.array([0.299, 0.587, 0.114])
    sat1 = raw.max(-1) - raw.min(-1)
    bg = ndimage.grey_closing(lum1, size=(5, 5))
    score = np.maximum(bg - lum1 - 0.6 * np.maximum(sat1 - 50, 0), 150 - 2 * lum1)
    score_big = np.asarray(Image.fromarray(score.astype(np.float32)).resize((W, H), Image.BICUBIC))
    # keep each stroke's dark core only (relative to its own peak), so faint thin
    # lines survive and the dense engraved hatching doesn't merge into blots
    peak = ndimage.maximum_filter(score_big, size=INK_CORE)
    # areas that are dark on average are printed solid black: fill them whole
    solid = ndimage.gaussian_filter(lum1, 1.2)
    solid_big = np.asarray(Image.fromarray(solid.astype(np.float32)).resize((W, H), Image.BICUBIC))
    ink = ((score_big > INK_T) & (score_big > INK_REL * peak)) | (solid_big < INK_SOLID)
    ink = ndimage.binary_opening(ink, iterations=1)

    # colour: white-balance to the brightest bare card (the scans are
    # yellowed), then sort every pixel into one of a fixed set of marker hues
    lum = small @ np.array([0.299, 0.587, 0.114])
    ref = small[lum >= np.percentile(lum, 97)].mean(0)  # the card's white point
    cls = classify(np.clip(small / ref * 245, 0, 255))
    # under the linework, carry the nearest real colour in so regions meet the pen
    under = score > INK_T
    idx = ndimage.distance_transform_edt(under, return_distances=False, return_indices=True)
    cls = cls[idx[0], idx[1]]

    # the yellowed scan margin outside the printed frame line stays bare paper
    x0, x1, y0, y1 = frame(score > INK_T)
    cls[:, :x0] = cls[:, x1 + 1 :] = M["paper"]
    cls[:y0] = cls[y1 + 1 :] = M["paper"]
    # ...and so do scanner shadows past it
    m = SCALE // 2
    ink[:, : max(0, x0 * SCALE - m)] = False
    ink[:, (x1 + 1) * SCALE + m :] = False
    ink[: max(0, y0 * SCALE - m)] = False
    ink[(y1 + 1) * SCALE + m :] = False

    # majority filter: smooth one-hot votes at 1x, upscale, argmax at 4x
    present = [j for j in range(len(MARKERS)) if (cls == j).sum() >= MIN_PX]
    votes = np.stack(
        [
            np.asarray(
                Image.fromarray(ndimage.gaussian_filter((cls == j).astype(np.float32), 1.1)).resize((W, H), Image.BICUBIC)
            )
            for j in present
        ]
    )
    lab = np.array(present)[votes.argmax(0)]

    layers = []
    for j in present:
        name_, colour = MARKERS[j]
        if colour is None:
            continue
        d = potrace(lab == j, turd=TURD, alpha=1.1, opt=1.0)
        if d:
            layers.append({"kind": "fill", "hue": name_, "color": colour, "d": d})

    d = potrace(ink, turd=48, alpha=1.0, opt=0.4)
    if d:
        layers.append({"kind": "ink", "color": "#22222a", "d": d})

    (outdir / f"{name}.json").write_text(
        json.dumps({"name": name, "w": W, "h": H, "layers": layers})
    )


def main() -> None:
    outdir = Path(sys.argv[1])
    outdir.mkdir(parents=True, exist_ok=True)
    names = sys.argv[2:] or sorted(p.stem for p in SRC.glob("*.webp"))
    for n in names:
        trace(n, outdir)
        print("traced", n, flush=True)


if __name__ == "__main__":
    main()
