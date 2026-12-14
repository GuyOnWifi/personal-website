// Stage 2 of the tarot redraw: traced regions -> rough.js marker drawing -> webp.
// Reads the JSON written by trace.py and writes public/tarot/sketch/<name>.webp.
// Normally run via scripts/tarot-sketch/build.sh (see there for the whole pipeline).
//
//     node scripts/tarot-sketch/render.mjs <trace-dir> [--svg <dir>] [name ...]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import rough from "roughjs";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "public/tarot/sketch");
const OUT_W = +(process.env.TAROT_W ?? 420); // shown at <=170 css px, so ~2.5x
const INK = "#22222a";
const PAPER = "#f7f2e6";

const gen = rough.generator();

function seedFrom(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % 2147483647 || 1;
}

const fmt = (d) => d.replace(/-?\d+\.\d+/g, (v) => (+v).toFixed(1));

function luma(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.299 * r + 0.587 * g + 0.114 * b;
}

function strokesOf(drawable) {
    return gen.toPaths(drawable).map((p) => ({ ...p, d: fmt(p.d) }));
}

function render(card) {
    const base = seedFrom(card.name);
    let n = 0;
    const o = (extra = {}) => ({ seed: base + n++, roughness: 1, bowing: 1, ...extra });
    const parts = [];
    const P = (p, extra = "") =>
        parts.push(
            `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill ?? "none"}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`,
        );

    parts.push(`<rect width="${card.w}" height="${card.h}" fill="${PAPER}"/>`);

    // the colour: a pale wash, then the marker hatching over it
    card.layers.forEach((l, i) => {
        if (l.kind !== "fill") return;
        // darker colours get a heavier wash and tighter hatching, like pressing harder
        const lum = luma(l.color);
        const gap = 20 + 10 * lum;
        parts.push(`<path d="${l.d}" fill="${l.color}" fill-opacity="${(0.62 - 0.3 * lum).toFixed(2)}"/>`);
        const angle = -50 + ((i * 37) % 23) - 11;
        for (const p of strokesOf(
            gen.path(l.d, o({ stroke: "none", fill: l.color, fillStyle: "hachure", hachureGap: gap, hachureAngle: angle, fillWeight: 5, roughness: 1.2, disableMultiStrokeFill: true })),
        ))
            P(p);
    });

    // the pen: solid linework, gone over with a wobbly double outline
    card.layers.forEach((l) => {
        if (l.kind !== "ink") return;
        parts.push(`<path d="${l.d}" fill="${INK}"/>`);
        for (const p of strokesOf(gen.path(l.d, o({ stroke: INK, strokeWidth: 2, roughness: 1.5, bowing: 1.2 })))) P(p);
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${card.w} ${card.h}" width="${card.w}" height="${card.h}">${parts.join("")}</svg>`;
}

async function main() {
    const args = process.argv.slice(2);
    const traceDir = args.shift();
    let svgDir = null;
    const si = args.indexOf("--svg");
    if (si >= 0) [, svgDir] = args.splice(si, 2);
    const names = args.length ? args : fs.readdirSync(traceDir).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
    fs.mkdirSync(OUT, { recursive: true });
    for (const name of names) {
        const card = JSON.parse(fs.readFileSync(path.join(traceDir, `${name}.json`), "utf8"));
        const svg = render(card);
        if (svgDir) fs.writeFileSync(path.join(svgDir, `${name}.svg`), svg);
        const out = path.join(OUT, `${name}.webp`);
        await sharp(Buffer.from(svg), { limitInputPixels: false })
            .resize(OUT_W)
            .webp({ quality: +(process.env.TAROT_Q ?? 45), effort: 6 })
            .toFile(out);
        console.log("drew", name, (fs.statSync(out).size / 1024).toFixed(1) + " KB");
    }
}

main();
