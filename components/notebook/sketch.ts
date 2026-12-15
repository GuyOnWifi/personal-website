// Server-side sketch helpers for the notebook concept (app/lab/notebook).
// Everything here is seeded from the item's text, so the server and the client
// render identical paths and there's no hydration drift.

import rough from "roughjs";
import type { Options } from "roughjs/bin/core";

const gen = rough.generator();

export function seedFrom(text: string): number {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % 2147483647 || 1;
}

function rng(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------------ */
/* highlighter swipe                                                   */
/* ------------------------------------------------------------------ */

// One marker pass in a 100 x 20 box (stretched to the word with
// preserveAspectRatio="none"). Chisel-cut start, wobbly long edges, and a
// ragged tail where the nib lifts off the page.
// Path data at one decimal: plenty at these sizes (a tenth of a unit is well
// under a pixel), a fifth smaller than two, and the same on server and client
// so hydration can't disagree.
function tidy(d: string): string {
    return d.replace(/-?\d+\.\d+/g, (v) => String(Math.round(+v * 10) / 10));
}

export function highlighterPath(text: string): { body: string; dab: string; tilt: number } {
    const rand = rng(seedFrom(text));
    const j = (amt: number) => (rand() - 0.5) * amt;

    const top: string[] = [];
    const bottom: string[] = [];
    const steps = 7;
    const startTop = 3 + j(2);
    top.push(`M ${r1(3 + j(1.5))} ${r1(startTop)}`);
    for (let i = 1; i <= steps; i++) {
        const x = 3 + (i / steps) * 91;
        top.push(`L ${r1(x + j(3))} ${r1(2.4 + j(2.2))}`);
    }
    // ragged tail: the ink thins out in a few short zigzags
    const tailX = 95 + j(2);
    const tail = [
        `L ${r1(tailX + 3)} ${r1(5 + j(2))}`,
        `L ${r1(tailX - 1)} ${r1(8 + j(2))}`,
        `L ${r1(tailX + 4)} ${r1(11 + j(2))}`,
        `L ${r1(tailX)} ${r1(14 + j(2))}`,
        `L ${r1(tailX + 2)} ${r1(17.5 + j(1.5))}`,
    ];
    for (let i = steps; i >= 1; i--) {
        const x = 3 + (i / steps) * 91;
        bottom.push(`L ${r1(x + j(3))} ${r1(18 + j(2.4))}`);
    }
    // chisel start: the nib lands at an angle
    bottom.push(`L ${r1(0.5 + j(1))} ${r1(17 + j(1.5))}`);
    const body = [...top, ...tail, ...bottom, "Z"].join(" ");

    // where the marker first touched down, the ink pools a little darker
    const dab = `M ${r1(2 + j(1))} ${r1(3 + j(1.5))} L ${r1(7 + j(2))} ${r1(2.5 + j(1.5))} L ${r1(6 + j(2))} ${r1(18 + j(1.5))} L ${r1(0.8)} ${r1(17.2)} Z`;

    return { body, dab, tilt: r1(j(2.4)) };
}

/* ------------------------------------------------------------------ */
/* doodle logos                                                        */
/* ------------------------------------------------------------------ */

export type DoodleStroke = { d: string; kind: "ink" | "hatch" | "brand" };

type Ctx = {
    o: (extra?: Options) => Options;
    // calmer pen for the traced outlines: enough wobble to look drawn, not
    // so much that the silhouette goes soft
    t: (extra?: Options) => Options;
    hatch: string;
};

// Outlines traced from the official marks in /public (potrace on a lightly
// blurred raster, so details smaller than ~half a unit melt away), then
// scaled into the 24 x 24 box. Regenerate rather than hand-edit.
// potrace -a/-O: htn, schulich, nvidia 1.1/0.8; qwen 0/1 (all straight edges).
const TRACED = {
    htn:
        "M14.9 2.3 C14.8 2.4 14.9 2.6 15.2 3.4 C15.6 4.4 15.6 4.4 16.6 4.8 C18.1 5.4 18.3 5.5 18.2 6.2 C18.1 6.6 17.9 6.8 17.4 7.0 C17.1 7.1 16.6 7.3 16.3 7.4 C15.7 7.6 15.6 7.7 15.5 8.0 C15.4 8.2 15.2 8.6 15.0 9.0 L14.8 9.5 L15.3 10.6 C15.9 11.9 15.9 12.1 15.4 12.5 C15.0 12.9 14.9 12.9 13.6 12.3 C12.7 11.9 12.5 11.8 12.3 11.9 C12.2 11.9 11.8 12.1 11.4 12.3 C10.5 12.6 10.6 12.5 10.2 13.8 C9.7 15.0 9.6 15.2 9.0 15.2 C8.3 15.2 8.2 15.1 7.7 13.6 C7.4 12.6 7.4 12.6 6.6 12.3 C5.4 11.8 5.5 11.8 4.4 12.3 C3.1 12.9 3.0 12.9 2.6 12.5 C2.1 12.0 2.1 11.9 2.7 10.7 C3.2 9.5 3.2 9.5 2.9 8.6 C2.4 7.6 2.3 7.7 1.7 10.0 C1.5 10.8 1.4 13.2 1.6 13.7 C1.6 13.8 1.8 14.3 1.9 14.8 C2.7 17.7 4.8 20.1 7.6 21.4 C8.6 21.9 8.7 21.9 9.5 21.2 L10.1 20.6 L10.1 19.8 C10.1 19.0 10.1 19.0 9.4 18.4 C8.7 17.8 8.7 17.7 8.9 17.2 C9.0 16.8 9.2 16.8 10.2 16.9 L10.9 16.9 L11.5 16.4 L12.1 15.8 L12.1 14.8 C12.1 13.8 12.1 13.8 12.3 13.7 C12.8 13.5 13.0 13.5 13.6 14.2 C14.2 14.9 14.2 14.9 15.0 14.9 C15.8 14.9 15.8 14.9 16.4 14.2 C17.5 13.1 18.1 13.3 18.0 14.9 L17.9 15.8 L18.5 16.3 L19.1 16.9 L20.1 16.9 C20.7 16.8 21.2 16.8 21.2 16.8 C21.5 16.6 22.1 14.6 22.3 13.2 C22.8 10.2 21.5 6.8 19.1 4.5 C17.8 3.2 15.3 1.9 14.9 2.3 Z M8.3 3.3 C6.1 4.0 5.5 6.5 7.0 8.0 C9.2 10.2 12.7 7.9 11.6 5.0 C11.2 3.7 9.5 2.9 8.3 3.3 Z M14.4 17.9 C12.9 18.3 12.4 20.3 13.7 21.3 C14.6 22.1 16.0 21.9 16.7 20.8 C17.6 19.3 16.1 17.4 14.4 17.9 Z",
    schulich:
        "M10.7 1.1 C10.6 1.2 10.4 1.4 10.3 1.6 C10.2 1.8 10.0 2.2 9.8 2.4 C8.6 4.1 8.4 5.8 9.3 8.2 C10.1 10.2 9.9 12.0 8.9 13.0 C7.3 14.3 7.1 14.4 6.3 14.0 C5.7 13.6 5.6 13.2 5.7 11.5 C6.1 7.2 6.0 4.9 5.4 4.5 C4.4 3.8 4.1 5.1 4.8 6.8 C5.1 7.6 5.2 9.8 4.9 11.2 C4.7 12.0 4.7 13.8 4.9 14.2 C5.1 14.7 5.7 15.2 6.3 15.3 C7.3 15.4 7.6 17.2 6.9 18.8 C6.4 20.0 6.4 22.2 6.9 22.7 C7.2 23.0 8.9 23.1 9.3 22.9 C9.4 22.8 9.6 22.8 9.8 22.9 C10.3 23.1 10.4 22.9 10.2 22.4 C10.1 22.0 9.8 21.7 9.3 21.6 C8.1 21.4 8.2 20.1 9.4 19.3 C9.8 19.0 10.4 18.5 10.6 18.2 C11.1 17.6 11.1 17.6 11.1 17.9 C11.2 18.3 11.3 18.4 11.8 18.6 C13.0 19.2 13.3 19.8 13.1 20.8 C12.7 22.1 13.3 23.0 14.5 22.9 C14.9 22.8 15.3 22.8 15.5 22.9 C15.7 23.0 15.9 23.0 16.0 22.9 C16.2 22.8 16.3 22.8 16.5 22.9 C17.0 23.1 17.1 22.9 16.9 22.4 C16.8 22.0 16.4 21.7 15.8 21.6 C15.0 21.5 14.9 21.3 15.2 20.2 C15.8 18.3 15.8 18.2 14.9 17.3 C14.3 16.6 12.6 15.3 12.0 15.0 C11.6 14.8 11.7 14.4 12.4 14.0 C13.6 13.2 14.7 11.9 14.6 11.4 C14.5 11.2 14.6 11.1 14.7 11.1 C14.9 11.1 17.7 12.5 18.1 12.7 C18.4 13.0 19.9 13.5 20.2 13.5 C20.5 13.5 20.7 13.3 20.5 12.9 C20.4 12.7 20.4 12.6 20.5 12.4 C20.6 12.3 20.6 12.2 20.5 12.0 C20.2 11.7 20.2 11.5 20.4 11.4 C21.2 11.0 19.8 10.3 18.8 10.7 C18.3 11.0 18.2 10.9 17.1 10.2 C15.7 9.3 15.5 9.1 16.1 8.9 C16.3 8.8 16.9 8.3 17.5 7.9 C18.1 7.4 18.7 7.0 18.9 6.9 C19.1 6.8 19.5 6.6 19.8 6.5 C20.0 6.4 20.3 6.3 20.4 6.3 C20.5 6.3 20.6 6.1 20.6 5.5 C20.6 5.1 20.6 4.7 20.6 4.7 C20.8 4.4 20.6 4.0 20.2 3.8 C19.5 3.5 18.9 3.8 18.7 4.4 C18.5 4.8 16.3 6.5 15.6 6.7 C15.0 6.9 14.1 5.7 14.5 5.2 C14.7 4.9 14.6 4.7 14.3 4.7 C13.9 4.7 13.5 4.5 13.5 4.2 C13.5 3.9 13.9 3.7 14.3 3.8 C14.7 3.9 15.0 3.6 15.2 3.1 C15.4 2.6 15.3 2.5 14.8 2.3 C14.5 2.3 14.1 2.1 13.9 1.9 C13.7 1.8 13.2 1.6 12.8 1.5 C12.3 1.4 11.8 1.3 11.6 1.2 C11.1 1.0 10.9 1.0 10.7 1.1 Z",
    qwen:
        "M9.2 2.1 L9.0 2.2 L7.8 4.3 L6.6 6.4 L6.5 6.6 L6.3 6.7 L5.1 6.7 L4.0 6.7 L3.7 6.8 L3.5 7.0 L2.8 8.2 L2.1 9.5 L2.0 9.7 L2.0 10.0 L3.2 12.1 L4.5 14.3 L4.5 14.5 L4.5 14.7 L4.0 15.5 L3.5 16.4 L3.4 16.6 L3.3 16.8 L4.1 18.1 L4.8 19.4 L5.1 19.5 L5.4 19.6 L7.9 19.6 L10.4 19.6 L10.9 20.6 L11.4 21.5 L11.6 21.7 L11.8 22.0 L13.4 22.0 L15.0 22.0 L15.2 21.9 L15.4 21.7 L16.6 19.6 L17.8 17.4 L18.0 17.3 L18.2 17.3 L19.3 17.3 L20.3 17.3 L20.5 17.1 L20.7 16.9 L21.4 15.7 L22.0 14.6 L22.0 14.5 L22.0 14.3 L20.7 12.1 L19.5 9.8 L19.5 9.7 L19.5 9.6 L20.0 8.5 L20.6 7.5 L20.6 7.3 L20.6 7.1 L19.9 5.8 L19.2 4.5 L19.0 4.4 L18.9 4.3 L16.3 4.3 L13.8 4.3 L13.6 4.1 L13.5 4.0 L13.0 3.1 L12.5 2.3 L12.3 2.1 L12.1 2.0 L10.8 2.0 L9.4 2.0 L9.2 2.1 Z M10.1 3.8 L10.6 4.7 L10.6 4.9 L10.6 5.1 L10.1 6.1 L9.5 7.1 L9.6 7.2 L9.6 7.4 L14.8 7.4 L19.9 7.4 L19.9 7.5 L19.9 7.6 L19.4 8.6 L18.8 9.5 L18.8 9.7 L18.8 9.9 L20.0 12.0 L21.3 14.2 L21.3 14.3 L21.3 14.4 L21.1 14.4 L20.9 14.5 L19.8 14.4 L18.8 14.4 L18.3 13.7 L17.9 13.0 L17.7 12.6 L17.4 12.2 L17.3 12.3 L17.1 12.5 L14.6 16.8 L12.2 21.2 L12.0 21.2 L11.9 21.1 L11.3 20.1 L10.7 19.1 L10.6 19.1 L10.5 19.0 L8.0 19.0 L5.5 19.0 L5.5 18.9 L5.5 18.7 L5.9 17.9 L6.4 17.0 L6.5 16.9 L6.7 16.7 L7.8 16.7 L9.0 16.7 L9.1 16.6 L9.2 16.6 L9.2 16.4 L9.1 16.3 L6.6 11.9 L4.1 7.5 L4.1 7.5 L4.2 7.4 L5.4 7.4 L6.6 7.4 L6.8 7.2 L7.0 7.0 L8.1 4.9 L9.3 2.8 L9.4 2.8 L9.6 2.9 L10.1 3.8 Z M9.0 10.1 L8.9 10.2 L10.4 12.8 L11.9 15.4 L12.0 15.4 L12.1 15.4 L13.6 12.8 L15.1 10.2 L15.0 10.1 L15.0 10.0 L12.0 10.0 L9.0 10.0 L9.0 10.1 Z",
    nvidia:
        "M9.4 5.2 C9.4 5.3 9.4 5.7 9.4 6.1 L9.4 6.9 L10.4 6.9 C12.6 7.0 14.8 8.1 16.7 9.9 C17.7 10.8 17.7 10.9 16.1 12.3 C14.0 14.2 12.0 15.1 10.1 15.1 L9.4 15.1 L9.4 15.7 C9.4 16.3 9.4 16.3 10.7 16.3 C13.2 16.1 15.6 14.9 18.1 12.8 C18.5 12.4 18.5 12.4 19.7 13.1 C21.0 13.8 21.0 13.8 20.6 14.1 C18.8 15.6 13.9 17.2 10.6 17.3 L9.4 17.4 L9.4 18.1 L9.4 18.9 L16.0 18.9 L22.5 18.9 L22.5 12.0 L22.5 5.1 L16.0 5.1 C10.6 5.1 9.4 5.1 9.4 5.2 Z M8.4 7.1 C6.4 7.5 4.1 8.6 2.3 10.1 C1.9 10.4 1.6 10.7 1.6 10.7 C1.4 10.7 1.5 11.0 1.9 11.8 C3.4 14.6 5.6 16.5 8.1 17.1 C9.1 17.3 9.2 17.3 9.2 16.7 C9.2 16.3 9.2 16.3 8.6 16.1 C6.8 15.6 5.2 14.2 4.1 12.1 C3.6 11.1 3.6 11.0 4.2 10.5 C5.4 9.2 6.9 8.3 8.6 8.0 L9.3 7.9 L9.3 7.4 C9.3 6.9 9.3 6.9 8.4 7.1 Z M9.4 8.1 C9.4 8.2 9.4 8.4 9.4 8.7 L9.4 9.2 L10.2 9.2 C11.4 9.3 12.2 9.6 13.0 10.4 C13.5 10.8 13.5 10.9 12.6 11.6 C11.7 12.4 11.8 12.4 11.2 11.6 C10.7 10.8 10.2 10.4 9.7 10.4 C9.4 10.4 9.4 10.4 9.4 12.2 C9.4 14.2 9.4 14.1 10.0 14.2 C11.4 14.4 13.5 13.2 15.0 11.4 C15.3 10.9 15.3 10.9 15.2 10.7 C14.7 9.8 12.6 8.5 11.3 8.1 C10.6 7.9 9.5 7.9 9.4 8.1 Z M8.4 9.4 C7.3 9.7 5.6 10.6 5.3 11.1 C5.0 11.7 6.8 14.0 8.0 14.6 C9.0 15.1 9.3 15.1 9.3 14.6 C9.3 14.1 9.3 14.1 8.8 13.9 C8.0 13.4 7.0 12.1 7.0 11.4 C7.0 11.1 7.8 10.5 8.7 10.3 C9.2 10.2 9.2 10.2 9.2 9.7 C9.2 9.2 9.2 9.2 8.4 9.4 Z",
};

// Each logo is a few loose shapes in a 24 x 24 box: an ink outline plus a
// coloured-pencil hachure in the brand colour. Shapes come from the official
// marks in /public, simplified so they still read at ~20px.
export const DOODLE_NAMES = (): string[] => Object.keys(SHAPES);
const SHAPES: Record<string, (c: Ctx) => ReturnType<typeof gen.path>[]> = {
    waterloo: ({ o, hatch }) => [
        gen.path("M4 3 H20 V11 C20 17 16 20 12 22 C8 20 4 17 4 11 Z", o({ fill: hatch })),
        gen.path("M6 9 L12 13 L18 9", o({ strokeWidth: 1.1 })),
        gen.path("M7 14 L12 17 L17 14", o({ strokeWidth: 1.1 })),
    ],
    // two strokes from the shared top-left corner, read off the PNG's centreline:
    // the long straight V, and the arm that dips, loops over it and rejoins
    watai: ({ o }) => [
        gen.linearPath([[1, 5.1], [17.75, 18.6], [22.75, 8.6]], o({ roughness: 0.5, bowing: 0.4 })),
        gen.curve(
            [[1, 5.1], [2.6, 8.8], [3.6, 12.2], [5, 15.6], [6.6, 17.9], [8.25, 18.9], [9.9, 17.8], [11.75, 16.1], [13.4, 14], [15.25, 12.25], [16.6, 13.2], [17.3, 15.2], [17.75, 18.6]],
            o({ roughness: 0.45, bowing: 0.4 }),
        ),
    ],
    // the official N-flag polygon, scaled straight in
    nokia: ({ o, hatch }) => [
        gen.polygon([[3.2, 2], [3.2, 21.4], [6.1, 21.4], [6.1, 8.6], [21, 22], [21, 18]], o({ fill: hatch, roughness: 0.8 })),
    ],
    // pointy-top hexagon with four circuit traces running out of the bottom
    // edge, each ending in a pad (positions measured off eurekahacks-logo.webp)
    eurekahacks: ({ o, hatch }) => [
        gen.polygon([[12, 2], [21.1, 5.8], [21.1, 17.3], [12, 22], [2.9, 17.3], [2.9, 5.8]], o({ fill: hatch, roughness: 0.8 })),
        gen.linearPath([[5.8, 11.5], [7.9, 13.2], [7.9, 19.6]], o({ strokeWidth: 1, roughness: 0.5 })),
        gen.linearPath([[10.2, 9.5], [10.2, 21]], o({ strokeWidth: 1, roughness: 0.5 })),
        gen.linearPath([[13.9, 7.6], [13.9, 13.5], [12.3, 15.4], [12.3, 21.2]], o({ strokeWidth: 1, roughness: 0.5 })),
        gen.linearPath([[16.9, 13.7], [15.9, 14.8], [15.9, 19.3]], o({ strokeWidth: 1, roughness: 0.5 })),
        gen.circle(5.1, 10.9, 1.8, o({ strokeWidth: 0.9, roughness: 0.4 })),
        gen.circle(10.2, 8.6, 1.8, o({ strokeWidth: 0.9, roughness: 0.4 })),
        gen.circle(13.9, 6.7, 1.8, o({ strokeWidth: 0.9, roughness: 0.4 })),
        gen.circle(17.5, 13, 1.8, o({ strokeWidth: 0.9, roughness: 0.4 })),
    ],
    qwen: ({ t, hatch }) => [gen.path(TRACED.qwen, t({ fill: hatch }))],
    // the AMD arrow from amd.svg (the wordmark dropped): outer bracket + inner block
    amd: ({ o, hatch }) => [
        gen.polygon([[3.15, 3], [8.05, 7.9], [16.1, 7.9], [16.1, 16], [21, 20.9], [21, 3]], o({ fill: hatch, roughness: 0.7 })),
        gen.polygon([[8.05, 8.9], [3, 13.9], [3, 21], [10.1, 21], [15.1, 16], [8.05, 16]], o({ fill: hatch, roughness: 0.7 })),
    ],
    nvidia: ({ t, hatch }) => [gen.path(TRACED.nvidia, t({ fill: hatch, hachureGap: 2.2 }))],
    // the globe with two meshing gears bitten out of it (hubs stay as dots),
    // plus the full rim in pencil so the circle still reads where gears break it
    htn: ({ t, hatch }) => [
        gen.circle(12, 12, 21, t({ stroke: hatch, strokeWidth: 0.9 })),
        gen.path(TRACED.htn, t({ fill: hatch })),
    ],
    // the rampant lion (not a torch): the white mark from schulich.svg
    schulich: ({ t, hatch }) => [gen.path(TRACED.schulich, t({ fill: hatch, hachureGap: 2.2 }))],
    // one bent bolt traced from factful.png: top bar, the chevron that kicks
    // left, and the stroke dropping to the bottom point
    factful: ({ o, hatch }) => [
        gen.polygon(
            [[10.9, 2], [21.6, 2], [21.9, 2.5], [19.4, 7.1], [8.4, 7.1], [8.1, 7.6], [10.7, 12.2], [15.8, 12.3], [16.1, 12.8], [10.9, 22], [10.4, 22], [7.7, 17.4], [10.2, 12.8], [9.9, 12.3], [4.7, 12.3], [2.1, 7.6], [2.3, 7.1], [7.8, 7.1]],
            o({ fill: hatch, roughness: 0.7, bowing: 0.6 }),
        ),
    ],
};

export const DOODLE_HUES: Record<string, string> = {
    waterloo: "#e9b72c",
    watai: "#f2c40d",
    nokia: "#2f6bff",
    eurekahacks: "#f0a63a",
    qwen: "#7766ff",
    amd: "#e2413c",
    nvidia: "#76b900",
    htn: "#9a6bff",
    schulich: "#3d74c4",
    factful: "#2b87ff",
};

export function doodle(name: string): DoodleStroke[] {
    const draw = SHAPES[name];
    if (!draw) return [];
    let n = 0;
    const base = seedFrom(name);
    const o = (extra: Options = {}): Options => ({
        seed: base + n++,
        roughness: 1.1,
        bowing: 1.2,
        strokeWidth: 1.4,
        stroke: "ink",
        fillStyle: "hachure",
        hachureGap: 2.6,
        hachureAngle: -50,
        fillWeight: 1.1,
        ...extra,
    });
    const out: DoodleStroke[] = [];
    const t = (extra: Options = {}): Options =>
        o({ roughness: 0.5, bowing: 0.3, maxRandomnessOffset: 0.6, strokeWidth: 1.1, disableMultiStroke: true, ...extra });
    for (const drawable of draw({ o, t, hatch: "hatch" })) {
        for (const p of gen.toPaths(drawable)) {
            const kind: DoodleStroke["kind"] =
                p.stroke === "hatch" ? "hatch" : name === "watai" ? "brand" : "ink";
            out.push({ d: p.d, kind });
        }
    }
    return out;
}

/* small hand-drawn marks used around the page */

export function sketchPaths(seed: string, build: (o: (e?: Options) => Options) => ReturnType<typeof gen.path>[]): string[] {
    let n = 0;
    const base = seedFrom(seed);
    const o = (extra: Options = {}): Options => ({
        seed: base + n++,
        roughness: 1.2,
        bowing: 1.4,
        strokeWidth: 1.4,
        ...extra,
    });
    return build(o).flatMap((d) => gen.toPaths(d).map((p) => p.d));
}

export { gen };

/* ------------------------------------------------------------------ */
/* theme switch: a pencilled sun by day, a crescent moon by night      */
/* ------------------------------------------------------------------ */

export type SkyStroke = { d: string; fill: boolean };

function skyPaths(seed: string, shapes: (o: (e?: Options) => Options) => ReturnType<typeof gen.path>[]): SkyStroke[] {
    let n = 0;
    const base = seedFrom(seed);
    const o = (extra: Options = {}): Options => ({
        seed: base + n++,
        roughness: 1.1,
        bowing: 1.3,
        strokeWidth: 1.4,
        stroke: "ink",
        fillStyle: "hachure",
        hachureGap: 2.4,
        hachureAngle: -50,
        fillWeight: 1.1,
        ...extra,
    });
    return shapes(o).flatMap((d) =>
        // rounded so server and client float maths can't disagree at hydration
        gen.toPaths(d).map((p) => ({ d: tidy(p.d), fill: p.stroke !== "ink" })),
    );
}

export function sunDoodle(): SkyStroke[] {
    return skyPaths("sun", (o) => {
        const rays: ReturnType<typeof gen.path>[] = [];
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + 0.2;
            const r0 = 8.2, r1 = i % 2 ? 11 : 12.2;
            rays.push(
                gen.line(12 + Math.cos(a) * r0, 12 + Math.sin(a) * r0, 12 + Math.cos(a) * r1, 12 + Math.sin(a) * r1, o({ roughness: 0.8 })),
            );
        }
        return [gen.circle(12, 12, 12, o({ fill: "hue", hachureGap: 2.2, roughness: 0.9 })), ...rays];
    });
}

export function moonDoodle(): SkyStroke[] {
    return skyPaths("moon", (o) => [
        gen.path("M15.5 3 C9.5 3.5 5 8 5 13 C5 18 9.5 21.5 14.5 21 C17 20.7 19 19.5 20.5 17.5 C14.5 18.5 10.5 14.5 10.5 10 C10.5 7 12.5 4.3 15.5 3 Z", o({ fill: "hue", roughness: 0.6, bowing: 0.6, hachureGap: 2.2 })),
        gen.path("M19 6 L19.6 7.6 L21.2 8 L19.6 8.5 L19 10 L18.5 8.5 L17 8 L18.5 7.6 Z", o({ roughness: 0.5, strokeWidth: 1 })),
    ]);
}

/* ------------------------------------------------------------------ */
/* sign-off icons: the official marks, re-inked by hand                */
/* ------------------------------------------------------------------ */

// GitHub and X from Simple Icons, LinkedIn's "in" bug from Simple Icons 9
// (CC0); envelope and page from lucide (ISC). Outlines go over in pen, solid
// parts get a quick hatch, the way you'd fill a logo in with a biro.
const GITHUB =
    "M12 .3C5.37.3 0 5.67 0 12.3c0 5.3 3.44 9.8 8.2 11.38.6.11.82-.26.82-.58v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.36.81 1.1.81 2.22v3.29c0 .32.21.69.83.57C20.57 22.09 24 17.59 24 12.3 24 5.67 18.63.3 12 .3Z";
const X_MARK =
    "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12Z";
const LINKEDIN = [
    "M2 1h20a1 1 0 0 1 1 1v20a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z",
    "M6.2 9.8v8.6",
    "M10.4 18.4v-8.6M10.4 13.4c0-2.2 1.3-3.4 3-3.4s2.9 1.1 2.9 3.4v5",
];

export type IconStroke = { d: string; fill: boolean; w: number };

function iconPaths(seed: string, shapes: (o: (e?: Options) => Options) => ReturnType<typeof gen.path>[]): IconStroke[] {
    let n = 0;
    const base = seedFrom(seed);
    const o = (extra: Options = {}): Options => ({
        seed: base + n++,
        roughness: 0.9,
        bowing: 1.2,
        strokeWidth: 1.5,
        stroke: "ink",
        fillStyle: "hachure",
        hachureGap: 2.3,
        hachureAngle: -55,
        fillWeight: 0.9,
        ...extra,
    });
    return shapes(o).flatMap((d) =>
        gen.toPaths(d).map((p) => ({
            d: tidy(p.d),
            fill: p.stroke !== "ink",
            w: p.strokeWidth,
        })),
    );
}

export function socialDoodle(name: "github" | "x" | "email" | "linkedin" | "resume"): IconStroke[] {
    return iconPaths(`social-${name}`, (o) => {
        switch (name) {
            case "github":
                return [gen.path(GITHUB, o({ fill: "ink", roughness: 0.8, strokeWidth: 1.4, hachureGap: 3.4 }))];
            case "x":
                return [gen.path(X_MARK, o({ fill: "ink", roughness: 0.7, strokeWidth: 1.3, hachureGap: 2.6 }))];
            case "email":
                return [
                    gen.path("M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z", o({ roughness: 0.8 })),
                    gen.path("M22 7 13 12.7a2 2 0 0 1-2 0L2 7", o()),
                ];
            case "linkedin":
                return [
                    gen.path(LINKEDIN[0], o({ roughness: 0.7 })),
                    gen.circle(6.2, 5.9, 2.6, o({ fill: "ink", roughness: 0.6, hachureGap: 1.4 })),
                    gen.path(LINKEDIN[1], o({ strokeWidth: 2.6 })),
                    gen.path(LINKEDIN[2], o({ strokeWidth: 2.2 })),
                ];
            case "resume":
                return [
                    gen.path("M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", o({ roughness: 0.8 })),
                    gen.path("M14 2v4a2 2 0 0 0 2 2h4", o()),
                    gen.path("M8 9h2M8 13h8M8 17h8", o()),
                ];
        }
    });
}

/* ------------------------------------------------------------------ */
/* coloured stickers: marker fills, a pencil hatch, an ink outline     */
/* ------------------------------------------------------------------ */

export type ColorStroke = { d: string; stroke: string; w: number; fill?: string };

type Shape = ReturnType<typeof gen.path>;

// Flatten rough.js drawables into coloured paths. Numbers are rounded so the
// server and client float maths can't disagree at hydration.
function colorPaths(shapes: Shape[]): ColorStroke[] {
    return shapes.flatMap((d) =>
        gen.toPaths(d).map((p) => ({
            d: tidy(p.d),
            stroke: p.stroke,
            w: p.strokeWidth,
            fill: p.fill && p.fill !== "none" ? p.fill : undefined,
        })),
    );
}

function pen(seed: string) {
    let n = 0;
    const base = seedFrom(seed);
    return (extra: Options = {}): Options => ({ seed: base + n++, roughness: 0.9, bowing: 0.8, ...extra });
}

// A marker-coloured shape: a flat base coat, a darker pencil hatch over it,
// then the ink outline. `ink` 0 skips the outline (for parts outlined later).
function coloured(
    o: (e?: Options) => Options,
    make: (opts: Options) => Shape,
    base: string,
    hatch: string,
    { ink = "#2a2224", w = 2.6, gap = 3.2, angle = -50, rough = 0.9 }: { ink?: string | 0; w?: number; gap?: number; angle?: number; rough?: number } = {},
): Shape[] {
    const out = [
        make(o({ stroke: "none", fill: base, fillStyle: "solid", roughness: rough * 0.6 })),
        make(o({ stroke: "none", fill: hatch, fillStyle: "hachure", hachureGap: gap, hachureAngle: angle, fillWeight: 1.1, roughness: rough })),
    ];
    if (ink) out.push(make(o({ stroke: ink, strokeWidth: w, roughness: rough })));
    return out;
}

/* the strawberry: a fat berry, yellow seeds, a leafy green cap */

export function strawberryDoodle(): ColorStroke[] {
    const o = pen("strawberry");
    const INK = "#2a2224";
    const BERRY = "M60 113 C44 109 22 92 16 68 C11 50 18 34 36 31 C45 29.5 52 32 60 33 C68 32 75 29.5 84 31 C102 34 109 50 104 68 C98 92 76 109 60 113 Z";
    const CAP =
        "M60 38 L50 44 L38 41 L42 35 L28 31 L41 26 L37 17 L50 22 L56 14 L60 22 L64 14 L70 22 L83 17 L79 26 L92 31 L78 35 L82 41 L70 44 Z";
    const shapes: Shape[] = [
        ...coloured(o, (x) => gen.path(BERRY, x), "#fa5053", "#c4323a", { ink: INK, w: 3, gap: 3.4 }),
        // highlight: a quick white swipe on the shoulder
        gen.path("M27 52 C27 45 31 40 37 38", o({ stroke: "#fff6ee", strokeWidth: 3.6, roughness: 0.5 })),
        gen.circle(29.5, 60, 3, o({ stroke: "none", fill: "#fff6ee", fillStyle: "solid", roughness: 0.3 })),
    ];
    // seeds, scattered on a loose grid that follows the berry's taper
    const seeds: [number, number][] = [
        [45, 50], [60, 47], [76, 50], [91, 52],
        [37, 64], [52, 62], [68, 62], [84, 65],
        [44, 77], [60, 76], [76, 78], [90, 76],
        [51, 90], [67, 91], [59, 102], [32, 78],
    ];
    for (const [x, y] of seeds) {
        // each one a tiny teardrop pointing down the berry
        const tilt = (x - 60) * 0.012;
        shapes.push(
            gen.path(
                `M${x} ${y - 3} C${x + 2.2} ${y - 1} ${x + 1.8 + tilt * 4} ${y + 2.6} ${x + tilt * 3} ${y + 3} C${x - 1.8 + tilt * 4} ${y + 2.6} ${x - 2.2} ${y - 1} ${x} ${y - 3} Z`,
                o({ stroke: "#7a4a12", strokeWidth: 0.9, fill: "#f7d35c", fillStyle: "solid", roughness: 0.4 }),
            ),
        );
    }
    shapes.push(
        ...coloured(o, (x) => gen.path(CAP, x), "#5cb648", "#2f7d34", { ink: INK, w: 2.6, gap: 2.8, angle: 40, rough: 0.7 }),
        // a leaf vein or two, and the stalk
        gen.path("M60 37 L60 26 M51 33 L43 31 M69 33 L77 31", o({ stroke: "#2f7d34", strokeWidth: 1.2, roughness: 0.5 })),
        gen.path("M60 22 C59 15 61 10 65 6", o({ stroke: INK, strokeWidth: 4.6, roughness: 0.5 })),
        gen.path("M60 22 C59 15 61 10 65 6", o({ stroke: "#4c9a3c", strokeWidth: 2, roughness: 0.5 })),
    );
    return colorPaths(shapes);
}

/* the cactus: a saguaro with two arms, a pink flower, a terracotta pot */

export function cactusDoodle(): ColorStroke[] {
    const o = pen("cactus");
    const INK = "#2a2224";
    const GREEN = "#5fae5a", DEEP = "#2e7a45";
    const BODY = "M40 98 L40 34 C40 20 64 20 64 34 L64 98 Z";
    const LEFT = "M41 74 L27 74 C19 74 16 69 16 62 L16 47 C16 38 28 38 28 47 L28 63 L41 63 Z";
    const RIGHT = "M63 62 L76 62 C83 62 86 58 86 51 L86 40 C86 31 98 31 98 40 L98 53 C98 66 90 73 78 73 L63 73 Z";
    const shapes: Shape[] = [
        ...coloured(o, (x) => gen.path(LEFT, x), GREEN, DEEP, { ink: INK, w: 2.6, gap: 3.4, angle: 60, rough: 0.7 }),
        ...coloured(o, (x) => gen.path(RIGHT, x), GREEN, DEEP, { ink: INK, w: 2.6, gap: 3.4, angle: 60, rough: 0.7 }),
        ...coloured(o, (x) => gen.path(BODY, x), GREEN, DEEP, { ink: INK, w: 2.8, gap: 3.6, angle: 60, rough: 0.7 }),
        // ribs
        gen.path("M47 30 C45.5 50 46 75 46.5 96 M57 30 C58.5 50 58 75 57.5 96", o({ stroke: DEEP, strokeWidth: 1.6, roughness: 0.6 })),
        gen.path("M22 47 L22 66 M92 40 L92 58", o({ stroke: DEEP, strokeWidth: 1.4, roughness: 0.5 })),
        // highlight down the lit side
        gen.path("M43.5 36 L43.5 54", o({ stroke: "#d8f0c0", strokeWidth: 2.4, roughness: 0.4 })),
    ];
    // little spines: pairs of ink ticks along the ribs and the arm edges
    const spines: [number, number, number][] = [
        [40, 44, -1], [40, 58, -1], [40, 84, -1], [64, 46, 1], [64, 86, 1],
        [52, 40, 0], [52, 62, 0], [52, 82, 0],
        [16, 52, -1], [28, 55, 1], [86, 46, -1], [98, 46, 1], [98, 58, 1], [80, 73, 2],
    ];
    for (const [x, y, side] of spines) {
        const dx = side === 0 ? 0 : side * 3.2;
        const dy = side === 2 ? 3.2 : 0;
        if (side === 0) {
            shapes.push(gen.path(`M${x - 1.6} ${y - 1.6} L${x + 1.6} ${y + 1.6} M${x + 1.6} ${y - 1.6} L${x - 1.6} ${y + 1.6}`, o({ stroke: "#f4efd8", strokeWidth: 1.1, roughness: 0.3 })));
        } else {
            shapes.push(
                gen.path(`M${x} ${y} L${x + dx} ${y - 2.4 + dy} M${x} ${y} L${x + dx} ${y + 2.4 + dy * 0.2}`, o({ stroke: INK, strokeWidth: 1.1, roughness: 0.3 })),
            );
        }
    }
    // a pink flower on top
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        shapes.push(
            gen.ellipse(52 + Math.cos(a) * 6, 22 + Math.sin(a) * 6, 9.5, 9.5, o({ stroke: INK, strokeWidth: 1.4, fill: "#f27aa6", fillStyle: "solid", roughness: 0.5 })),
        );
    }
    shapes.push(gen.circle(52, 22, 6.5, o({ stroke: INK, strokeWidth: 1.2, fill: "#f7cf4a", fillStyle: "solid", roughness: 0.4 })));
    // the pot: a terracotta rim over a tapering body
    shapes.push(
        ...coloured(o, (x) => gen.path("M33 106 L71 106 L67 128 L37 128 Z", x), "#d9774a", "#a8512d", { ink: INK, w: 2.6, gap: 3.2, angle: -45, rough: 0.7 }),
        ...coloured(o, (x) => gen.path("M28 96 L76 96 L76 106 L28 106 Z", x), "#e58a5a", "#b85a33", { ink: INK, w: 2.6, gap: 3, angle: -45, rough: 0.6 }),
        // a dab of soil showing round the stem, and a chip of shine on the rim
        gen.path("M31 100.5 L41 100.5", o({ stroke: "#ffd9bd", strokeWidth: 2, roughness: 0.3 })),
    );
    return colorPaths(shapes);
}

/* the chrysanthemum: rings of narrow golden petals on a leafy stem */

export function chrysanthemumDoodle(): ColorStroke[] {
    const o = pen("chrysanthemum");
    const INK = "#2a2224";
    const CX = 56, CY = 46;
    const f = (n: number) => n.toFixed(1);
    // a narrow petal from r0 out to r1 along angle a, w wide at the shoulder
    const petal = (a: number, r0: number, r1: number, w: number) => {
        const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
        const P = (r: number, s: number) => `${f(CX + ux * r + nx * s)} ${f(CY + uy * r + ny * s)}`;
        const sh = r0 + (r1 - r0) * 0.62;
        return `M${P(r0, 0)} C${P(r0 + 2, w * 0.7)} ${P(sh, w)} ${P(r1, 0)} C${P(sh, -w)} ${P(r0 + 2, -w * 0.7)} ${P(r0, 0)} Z`;
    };
    const shapes: Shape[] = [];
    // the stem and a lobed leaf, under the flower head
    shapes.push(
        gen.path("M56 80 C55 96 59 112 57 128", o({ stroke: INK, strokeWidth: 5.4, roughness: 0.5 })),
        gen.path("M56 80 C55 96 59 112 57 128", o({ stroke: "#4c9a3c", strokeWidth: 2.6, roughness: 0.5 })),
        ...coloured(
            o,
            (x) => gen.path("M57 108 C66 98 72 104 78 98 C82 102 88 100 92 96 C94 102 90 106 96 110 C90 114 86 112 84 118 C78 116 74 120 68 117 C64 116 60 114 57 108 Z", x),
            "#5cb648", "#2f7d34", { ink: INK, w: 2.4, gap: 2.8, angle: 30, rough: 0.6 },
        ),
        ...coloured(
            o,
            (x) => gen.path("M56 98 C48 88 42 94 36 89 C32 94 26 92 20 90 C20 96 24 100 18 104 C24 108 28 106 32 111 C38 108 42 112 48 108 C52 106 54 103 56 98 Z", x),
            "#5cb648", "#2f7d34", { ink: INK, w: 2.4, gap: 2.8, angle: -30, rough: 0.6 },
        ),
        gen.path("M58 108 C70 108 80 107 92 103 M55 98 C45 98 34 97 22 95", o({ stroke: "#2f7d34", strokeWidth: 1.2, roughness: 0.5 })),
    );
    // three rings of petals, back to front, each ring turned half a petal
    const rings: [number, number, number, number, string, string][] = [
        // count, inner r, outer r, width, fill, vein
        [22, 8, 40, 5.2, "#f2a93b", "#c9761c"],
        [18, 6, 29, 5, "#f7bf45", "#d98e1a"],
        [13, 3, 18, 4.4, "#fcd35e", "#e0a024"],
    ];
    rings.forEach(([n, r0, r1, w, fill, vein], k) => {
        for (let i = 0; i < n; i++) {
            const a = ((i + k * 0.5) / n) * Math.PI * 2 + (k === 0 ? 0.04 * Math.sin(i * 2.3) : 0);
            const len = r1 - (i % 3 === 1 ? 3 : 0);
            shapes.push(gen.path(petal(a, r0, len, w), o({ stroke: INK, strokeWidth: 1.3, fill, fillStyle: "solid", roughness: 0.45 })));
            const ux = Math.cos(a), uy = Math.sin(a);
            shapes.push(
                gen.line(CX + ux * (r0 + 4), CY + uy * (r0 + 4), CX + ux * (len - 4), CY + uy * (len - 4), o({ stroke: vein, strokeWidth: 0.9, roughness: 0.3 })),
            );
        }
    });
    // the tight bud of curled petals in the middle
    shapes.push(
        gen.circle(CX, CY, 11, o({ stroke: INK, strokeWidth: 1.3, fill: "#e9a12c", fillStyle: "solid", roughness: 0.4 })),
        gen.path(`M${CX - 3} ${CY - 2} C${CX - 1} ${CY - 5} ${CX + 3} ${CY - 4} ${CX + 3} ${CY} C${CX + 3} ${CY + 3} ${CX - 2} ${CY + 3} ${CX - 2} ${CY}`, o({ stroke: "#9a5a12", strokeWidth: 1.1, roughness: 0.3 })),
    );
    return colorPaths(shapes);
}

/* the snowflake: six branched arms in ice blue over a fat ink line */

export function snowflakeDoodle(): ColorStroke[] {
    const o = pen("snowflake");
    const INK = "#24283a";
    const CX = 60, CY = 60, R = 48;
    const f = (n: number) => n.toFixed(1);
    const at = (a: number, r: number, x = CX, y = CY) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
    // every stroke of the flake, as segments
    const segs: number[][] = [];
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        segs.push([...at(a, 9), ...at(a, R)]);
        for (const [t, len] of [[0.42, 15], [0.7, 10]] as const) {
            const [bx, by] = at(a, R * t);
            for (const s of [-1, 1]) segs.push([bx, by, ...at(a + s * 1.0, len, bx, by)]);
        }
    }
    const path = segs.map(([x1, y1, x2, y2]) => `M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}`).join(" ");
    const shapes: Shape[] = [
        gen.path(path, o({ stroke: INK, strokeWidth: 7, roughness: 0.5 })),
        gen.path(path, o({ stroke: "#8fcdf0", strokeWidth: 3.4, roughness: 0.5 })),
    ];
    // a hexagon in the middle, and a frosty glint on each arm tip
    const hex = Array.from({ length: 6 }, (_, i) => at((i / 6) * Math.PI * 2, 11).map(f).join(" "));
    shapes.push(
        ...coloured(o, (x) => gen.path(`M${hex.join(" L")} Z`, x), "#cdeaf9", "#7fbfe4", { ink: INK, w: 2.4, gap: 2.6, angle: 60, rough: 0.5 }),
        gen.path(
            Array.from({ length: 6 }, (_, i) => {
                const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
                const [x1, y1] = at(a, 16), [x2, y2] = at(a, 30);
                return `M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)}`;
            }).join(" "),
            o({ stroke: "#f2fbff", strokeWidth: 1.1, roughness: 0.3 }),
        ),
    );
    for (let i = 0; i < 6; i++) {
        const [x, y] = at((i / 6) * Math.PI * 2 - Math.PI / 2, R + 1);
        shapes.push(gen.circle(x, y, 7, o({ stroke: INK, strokeWidth: 1.8, fill: "#e6f5fd", fillStyle: "solid", roughness: 0.3 })));
    }
    return colorPaths(shapes);
}

/* the dandelion: a seed clock on a stem, a few seeds already blowing away */

export function dandelionDoodle(): ColorStroke[] {
    const o = pen("dandelion");
    const INK = "#2a2224";
    const CX = 50, CY = 50;
    const f = (n: number) => n.toFixed(1);
    const shapes: Shape[] = [];
    // a toothed leaf at the foot of the stem
    shapes.push(
        ...coloured(
            o,
            (x) => gen.path("M56 126 C50 122 44 124 40 118 L46 116 C40 114 34 114 30 108 L38 107 C32 104 28 100 26 94 C36 98 44 104 50 110 C54 116 56 120 56 126 Z", x),
            "#5cb648", "#2f7d34", { ink: INK, w: 2.2, gap: 2.6, angle: 40, rough: 0.6 },
        ),
        gen.path("M52 128 C54 108 48 92 50 72", o({ stroke: INK, strokeWidth: 5, roughness: 0.5 })),
        gen.path("M52 128 C54 108 48 92 50 72", o({ stroke: "#6fae4a", strokeWidth: 2.4, roughness: 0.5 })),
        // the soft white ball of the clock
        gen.circle(CX, CY, 74, o({ stroke: "none", fill: "#fbf8ef", fillStyle: "solid", roughness: 0.4 })),
    );
    // a seed: a filament out from the head, a tiny fan of pappus at the end
    const seed = (x0: number, y0: number, a: number, len: number, fan = 7) => {
        const ux = Math.cos(a), uy = Math.sin(a);
        const tx = x0 + ux * len, ty = y0 + uy * len;
        let d = `M${f(x0)} ${f(y0)} L${f(tx)} ${f(ty)}`;
        for (let k = -2; k <= 2; k++) {
            const b = a + k * 0.32;
            d += ` M${f(tx)} ${f(ty)} L${f(tx + Math.cos(b) * fan)} ${f(ty + Math.sin(b) * fan)}`;
        }
        return d;
    };
    let clock = "";
    for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + 0.05 * Math.sin(i * 1.7);
        // leave a gap at the upper right, where the seeds have gone
        if (a > -1.1 + Math.PI * 2 || (a > Math.PI * 1.62 && a < Math.PI * 1.9)) continue;
        clock += seed(CX + Math.cos(a) * 5, CY + Math.sin(a) * 5, a, 24 + (i % 2) * 3) + " ";
    }
    shapes.push(
        gen.path(clock, o({ stroke: "#6a6c78", strokeWidth: 1, roughness: 0.3 })),
        gen.circle(CX, CY, 11, o({ stroke: INK, strokeWidth: 1.4, fill: "#c9a96a", fillStyle: "solid", roughness: 0.4 })),
    );
    // seeds drifting off on the wind, each with its little brown body
    for (const [x, y, a] of [[86, 26, -0.8], [104, 40, -0.45], [102, 12, -1.05]] as const) {
        shapes.push(gen.path(seed(x, y, a, 13, 6.5), o({ stroke: "#6a6c78", strokeWidth: 1, roughness: 0.3 })));
        shapes.push(gen.ellipse(x - Math.cos(a) * 2, y - Math.sin(a) * 2, 2.6, 5.4, o({ stroke: "#6b4a22", strokeWidth: 0.9, fill: "#a07a40", fillStyle: "solid", roughness: 0.3 })));
    }
    // the wind they ride on
    shapes.push(gen.path("M76 36 C84 34 90 28 98 26 M82 52 C92 52 100 48 108 44", o({ stroke: "#8a8fa0", strokeWidth: 1.2, roughness: 0.6 })));
    return colorPaths(shapes);
}

/* ------------------------------------------------------------------ */
/* the bike sticker: a silver hardtail, inked with a marker            */
/* ------------------------------------------------------------------ */

// "GIANT" as pen strokes in a 6-unit-tall cell, wide and blocky like the
// decal on the down tube: [advance, strokes]
const GIANT: [number, number[][][]][] = [
    [6, [[[4.7, 1.1], [3.9, 0], [1, 0], [0, 1.2], [0, 4.8], [1, 6], [4, 6], [4.8, 5], [4.8, 3.1], [2.7, 3.1]]]],
    [2, [[[0, 0], [0, 6]]]],
    [5.6, [[[0, 6], [2.4, 0], [4.8, 6]], [[1, 4], [3.8, 4]]]],
    [5.4, [[[0, 6], [0, 0], [4.6, 6], [4.6, 0]]]],
    [5, [[[0, 0], [5, 0]], [[2.5, 0], [2.5, 6]]]],
];

export function bikeDoodle(): ColorStroke[] {
    const o = pen("giant-atx");
    const INK = "#22222a", TYRE = "#2b2b31", STEEL = "#8d8f98";
    const SILVER = "#cfd3da", SHINE = "#f7f8fb";
    const R = [44, 90], F = [158, 90]; // wheel hubs
    const BB = [92, 94], ST = [83, 44], HT = [139, 40], HB = [144, 58];
    const shapes: Shape[] = [];
    const add = (s: Shape) => shapes.push(s);
    const line = (a: number[], b: number[], w: number, c = INK, r = 0.8) =>
        add(gen.line(a[0], a[1], b[0], b[1], o({ stroke: c, strokeWidth: w, roughness: r })));

    for (const [x, y] of [R, F]) {
        // die-cut stickers keep the vinyl inside the wheels
        add(gen.circle(x, y, 74, o({ stroke: "none", fill: "#f6f5f1", fillStyle: "solid", roughness: 0.3 })));
        add(gen.circle(x, y, 72, o({ stroke: TYRE, strokeWidth: 6, roughness: 0.7 })));
        add(gen.circle(x, y, 58, o({ stroke: STEEL, strokeWidth: 1.4, roughness: 0.6 })));
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI + 0.3;
            line([x + Math.cos(a) * 28, y + Math.sin(a) * 28], [x - Math.cos(a) * 28, y - Math.sin(a) * 28], 0.7, STEEL, 0.4);
        }
        // knobbly tread
        for (let i = 0; i < 22; i++) {
            const a = (i / 22) * Math.PI * 2;
            line([x + Math.cos(a) * 37.5, y + Math.sin(a) * 37.5], [x + Math.cos(a) * 40, y + Math.sin(a) * 40], 2.4, TYRE, 0.3);
        }
        add(gen.circle(x, y, 7, o({ stroke: INK, strokeWidth: 2, fill: INK, fillStyle: "solid" })));
    }

    // the silver frame: every tube inked fat first, then the paint laid down
    // the middle of the same wobbly line, so joints merge into one silhouette
    const tubes: [number[], number[], number][] = [
        [BB, R, 4], // chainstay
        [[ST[0] - 1, ST[1] + 4], R, 3.4], // seatstay
        [BB, ST, 5.5], // seat tube
        [[ST[0] + 1, ST[1] + 2], HT, 5], // top tube
        [BB, HB, 9], // fat down tube, with room for the decal
        [HT, HB, 6.5], // head tube
    ];
    const seeds = tubes.map(() => o().seed!);
    const tube = (i: number, c: string, extra: number) => {
        const [a, b, w] = tubes[i];
        add(gen.line(a[0], a[1], b[0], b[1], { seed: seeds[i], roughness: 0.6, bowing: 0.5, stroke: c, strokeWidth: w + extra }));
    };
    tubes.forEach((_, i) => tube(i, INK, 2.6));
    tubes.forEach((_, i) => tube(i, SILVER, 0));
    // a glint of chrome along the top tube and seat tube
    line([88, 44], [128, 41.5], 1.1, SHINE, 0.3);
    line([84.5, 52], [89, 82], 1.1, SHINE, 0.3);

    // GIANT, hand-lettered along the down tube, reading uphill
    const len = Math.hypot(HB[0] - BB[0], HB[1] - BB[1]);
    const u = [(HB[0] - BB[0]) / len, (HB[1] - BB[1]) / len];
    const v = [u[1], -u[0]]; // across the tube, towards its top edge
    const H = 6.2, k = H / 6;
    const width = GIANT.reduce((t, [adv]) => t + adv, 0) * k - 0.8 * k;
    let along = 13 + (len - 18 - width) / 2;
    for (const [adv, strokes] of GIANT) {
        for (const pts of strokes) {
            const mapped = pts.map(([lx, ly]): [number, number] => {
                const a = along + lx * k, up = (3 - ly) * k;
                return [BB[0] + u[0] * a + v[0] * up, BB[1] + u[1] * a + v[1] * up];
            });
            add(gen.linearPath(mapped, o({ stroke: INK, strokeWidth: 1.5, roughness: 0.25, bowing: 0.2, disableMultiStroke: true })));
        }
        along += adv * k;
    }

    // suspension fork: silver stanchions into black lowers
    line(HB, [149, 68], 6.5, INK, 0.5);
    line(HB, [149, 68], 4, SILVER, 0.5);
    line([149, 68], F, 5.5);
    // seatpost, saddle
    line(ST, [80, 30], 3, STEEL);
    add(gen.path("M64 29 C70 25 86 25 96 28 C92 31 74 32 64 29 Z", o({ stroke: INK, strokeWidth: 2, fill: INK, fillStyle: "solid" })));
    // stem, riser bar, grips
    line(HT, [146, 33], 4);
    add(gen.path("M134 36 C140 30 150 30 166 30", o({ stroke: INK, strokeWidth: 3 })));
    line([160, 30], [168, 30], 5, TYRE, 0.3);
    // drivetrain
    add(gen.circle(BB[0], BB[1], 20, o({ stroke: STEEL, strokeWidth: 2 })));
    line(BB, [100, 108], 3);
    line([96, 108], [106, 108], 3, TYRE, 0.3);
    add(gen.path(`M${BB[0]} ${BB[1] - 10} L${R[0]} ${R[1] - 5} M${BB[0]} ${BB[1] + 10} L${R[0]} ${R[1] + 5}`, o({ stroke: STEEL, strokeWidth: 1, roughness: 0.5 })));

    return colorPaths(shapes);
}
