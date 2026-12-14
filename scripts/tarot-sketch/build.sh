#!/usr/bin/env bash
# Redraw the 78 tarot cards in the site's rough.js marker style.
#
#   scripts/tarot-sketch/build.sh            # all cards
#   scripts/tarot-sketch/build.sh major-18   # just some (names as in public/tarot/)
#
# In:  public/tarot/<name>.webp         public-domain 1909 Rider–Waite–Smith scans (kept, for reverting)
# Out: public/tarot/sketch/<name>.webp  420x728 with an even border; what the widget shows (components/tarot/draw.ts)
#
# Pipeline:
#   1. trace.py   white-balances each scan, sorts pixels into a fixed set of marker hues,
#                 pulls out the pen linework (local-contrast "dark core" + solid blacks),
#                 and traces every region with potrace (4x upscale, so edges are smooth).
#   2. render.mjs draws that with roughjs's generator, seeded per card so output is
#                 deterministic: each hue as a pale wash + hachure marker strokes, the
#                 linework filled in ink with a wobbly doubled rough outline; rasterised
#                 and encoded with sharp.
#
# Needs: python3 with numpy, scipy, pillow; /usr/bin/potrace; node (roughjs + sharp from node_modules).
# Knobs: TAROT_W (output width, default 420), TAROT_Q (webp quality, default 45); tracing
# thresholds are the constants at the top of trace.py.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
if [ $# -gt 0 ]; then names=("$@"); else
    names=(); for f in public/tarot/*.webp; do n="$(basename "$f" .webp)"; names+=("$n"); done
fi
printf '%s\n' "${names[@]}" | xargs -P "$(nproc)" -n 10 python3 scripts/tarot-sketch/trace.py "$tmp" >/dev/null
node scripts/tarot-sketch/render.mjs "$tmp" "${names[@]}"
# 3. even out the paper border and the size across the deck
python3 scripts/tarot-sketch/normalize.py $(printf 'public/tarot/sketch/%s.webp ' "${names[@]}")
