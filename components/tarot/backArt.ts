// The card back, drawn with rough.js to match the site's doodles: a double
// frame, scattered sparkles and corner fans (the "line" layer), and a sun,
// crescent at each end (the "accent" layer). The design is drawn half at a
// time and the half repeated turned 180°, like a real reversible deck, so a
// face-down card never gives away which way up it is. Each layer is a
// white-stroked SVG used as a CSS mask, so the colours follow the theme.
// Served statically from app/tarot-back/[file]/route.ts.

import { gen, seedFrom } from "@/components/notebook/sketch";
import type { Options } from "roughjs/bin/core";

export const BACK_LAYERS = ["line", "accent"] as const;
export type BackLayer = (typeof BACK_LAYERS)[number];

const W = 300;
const H = 520;
const CX = W / 2;
const CY = H / 2;

function rand(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const f = (n: number) => Math.round(n * 10) / 10;

function sparkle(x: number, y: number, s: number): string {
    const k = s * 0.22;
    return `M${f(x)} ${f(y - s)} Q${f(x + k)} ${f(y - k)} ${f(x + s)} ${f(y)} Q${f(x + k)} ${f(y + k)} ${f(x)} ${f(y + s)} Q${f(x - k)} ${f(y + k)} ${f(x - s)} ${f(y)} Q${f(x - k)} ${f(y - k)} ${f(x)} ${f(y - s)}Z`;
}

function star(x: number, y: number, r: number): string {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.42 : r;
        pts.push(`${f(x + rr * Math.cos(a))} ${f(y + rr * Math.sin(a))}`);
    }
    return `M${pts.join(" L")}Z`;
}

type Shapes = ReturnType<typeof gen.path>[];

// `whole` is drawn once (already symmetric); `half` is drawn, then repeated upside down
function layer(which: BackLayer): { whole: Shapes; half: Shapes } {
    let n = 0;
    const base = seedFrom(`tarot-back-${which}`);
    const o = (extra: Options = {}): Options => ({
        seed: base + n++,
        roughness: 1.1,
        bowing: 1.3,
        strokeWidth: 1.6,
        stroke: "#fff",
        fillStyle: "hachure",
        hachureGap: 5,
        hachureAngle: -40,
        fillWeight: 1.2,
        ...extra,
    });

    if (which === "line") {
        const whole = [
            gen.rectangle(11, 11, W - 22, H - 22, o({ strokeWidth: 2.6, roughness: 1.5 })),
            gen.rectangle(23, 23, W - 46, H - 46, o({ strokeWidth: 1.3 })),
            gen.circle(CX, CY, 196, o({ strokeWidth: 1.3, roughness: 1.4 })),
            gen.circle(CX, CY, 214, o({ strokeWidth: 0.9, roughness: 1.8 })),
        ];
        const out: Shapes = [];
        // corner fans (the top two; the turn supplies the bottom pair)
        for (const [x, y, a] of [
            [23, 23, 0],
            [W - 23, 23, Math.PI / 2],
        ] as const) {
            for (const r of [30, 44])
                out.push(gen.arc(x, y, r * 2, r * 2, a, a + Math.PI / 2, false, o({ strokeWidth: 1.2 })));
            for (let i = 1; i < 4; i++) {
                const t = a + (i * Math.PI) / 8;
                out.push(gen.line(x + 30 * Math.cos(t), y + 30 * Math.sin(t), x + 44 * Math.cos(t), y + 44 * Math.sin(t), o({ strokeWidth: 1 })));
            }
        }
        // sparkles scattered in the field, clear of the centre ring and the frame
        const r = rand(base);
        let placed = 0;
        const taken: [number, number][] = [];
        for (let tries = 0; placed < 13 && tries < 600; tries++) {
            const x = 40 + r() * (W - 80);
            const y = 40 + r() * (CY - 40);
            if (Math.hypot(x - CX, y - CY) < 122) continue;
            if (Math.hypot(x - CX, y - 82) < 36) continue;
            if (Math.hypot(x - 23, y - 23) < 60 || Math.hypot(x - W + 23, y - 23) < 60) continue;
            // keep clear of this spot's own upside-down twin across the middle
            if (taken.some(([a, b]) => Math.hypot(a - x, b - y) < 30 || Math.hypot(W - a - x, H - b - y) < 30)) continue;
            if (Math.hypot(W - x - x, H - y - y) < 30) continue;
            taken.push([x, y]);
            placed++;
            const s = 3 + r() * 5;
            out.push(gen.path(sparkle(x, y, s), o({ strokeWidth: 1, roughness: 0.6 })));
        }
        return { whole, half: out };
    }

    const whole = [
        // sun
        gen.circle(CX, CY, 78, o({ fill: "#fff", strokeWidth: 2 })),
        gen.circle(CX, CY, 34, o({ strokeWidth: 1.4 })),
    ];
    for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const r0 = 48;
        const r1 = i % 2 ? 66 : 82;
        whole.push(gen.line(CX + r0 * Math.cos(a), CY + r0 * Math.sin(a), CX + r1 * Math.cos(a), CY + r1 * Math.sin(a), o({ strokeWidth: 1.8 })));
    }
    // a crescent at the top (and, turned, at the bottom), with a small star beside it
    const half = [
        gen.path("M164 60 A26 26 0 1 0 164 104 A20 20 0 1 1 164 60 Z", o({ fill: "#fff", hachureGap: 4, strokeWidth: 1.8 })),
        gen.path(star(CX + 34, 70, 7), o({ strokeWidth: 1.3, roughness: 0.7 })),
    ];
    return { whole, half };
}

function svgPaths(shapes: Shapes): string {
    return shapes
        .flatMap((d) => gen.toPaths(d))
        .map((p) => `<path d="${p.d.replace(/-?\d+\.\d+/g, (v) => String(f(+v)))}" stroke-width="${p.strokeWidth}"/>`)
        .join("");
}

export function tarotBackSvg(which: BackLayer): string {
    const { whole, half } = layer(which);
    const h = svgPaths(half);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${svgPaths(whole)}${h}<g transform="rotate(180 ${CX} ${CY})">${h}</g></g></svg>`;
}
