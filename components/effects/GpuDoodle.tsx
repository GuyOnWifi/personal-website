"use client";

// The gpu_matmul backdrop: a notebook sketch of the card it ran on, an AORUS
// RTX 3060 seen from the backplate side: the big line-art eagle, the AORUS
// wordmark, the diagonal panel split, screws, gold fingers along the top. Where
// the real card shows heatsink fins through a cutout at the far end, this one
// has a fan, and it pulses like a GPU under bursty load: spins up, cruises,
// coasts down, sits still for a beat and goes again, never the same twice.
// The strokes are seeded rough.js, so every render draws the same picture.

import { useEffect, useId, useRef } from "react";
import rough from "roughjs";
import type { Options } from "roughjs/bin/core";

const gen = rough.generator();

// colour tokens, resolved per theme in effects.css (.bd-gpu)
type Tone = "ink" | "soft" | "hatch" | "paper" | "gold";
type Stroke = { d: string; tone: Tone; w: number; solid: boolean };
type Shape = ReturnType<typeof gen.path>;
type Pt = [number, number];

const W = 340, H = 150;
const FAN: Pt = [283, 88]; // the fan in the cutout
const FAN_R = 39;
const VANES = 9;

const r2 = (d: string) => d.replace(/-?\d+\.\d+/g, (v) => (+v).toFixed(2));

function paths(seed: number, build: (o: (e?: Options) => Options) => Shape[]): Stroke[] {
    let n = 0;
    const o = (extra: Options = {}): Options => ({
        seed: seed + n++,
        roughness: 0.8,
        bowing: 0.9,
        strokeWidth: 1.5,
        stroke: "ink",
        fillStyle: "hachure",
        hachureGap: 4.5,
        hachureAngle: -42,
        fillWeight: 0.7,
        ...extra,
    });
    return build(o).flatMap((d) =>
        gen.toPaths(d).map((p) => {
            const solid = !!p.fill && p.fill !== "none";
            return { d: r2(p.d), tone: (solid ? p.fill : p.stroke) as Tone, w: p.strokeWidth, solid };
        }),
    );
}

// The aorus eagle, as the line art on the backplate: a head facing right,
// crest of three feathers swept back, a hooked beak with the eye cut into it,
// and the split under the eye that leaves the lower jaw as its own hooked
// wedge. Drawn by eye in a 100 x 58 box.
const EAGLE_HEAD: Pt[] = [
    [4, 30], [22, 19], [13, 9], [27, 13], [21, -1], [34, 8], [38, -4], [44, 10],
    [60, 13], [78, 21], [90, 29], [99, 38], [89, 35.5], [84, 33], [4, 33],
];
const EAGLE_JAW: Pt[] = [[2, 38], [36, 37], [22, 46], [44, 48.5], [50, 45], [54, 58], [6, 53], [1, 45]];
const EAGLE_EYE: Pt[] = [[69, 23.5], [80, 26.5], [71, 28.5]];

function eagle(o: (e?: Options) => Options, cx: number, cy: number, width: number): Shape[] {
    const s = width / 100;
    const at = (ps: Pt[]) => ps.map(([x, y]) => [cx + (x - 50) * s, cy + (y - 30) * s] as Pt);
    // blanked out of the plate's shading, then outlined: it reads as line art
    const line = { fill: "paper", fillStyle: "solid", strokeWidth: 1.7, roughness: 0.45, bowing: 0.3 } satisfies Options;
    return [gen.polygon(at(EAGLE_HEAD), o(line)), gen.polygon(at(EAGLE_JAW), o(line)), gen.polygon(at(EAGLE_EYE), o({ ...line, fill: "ink", strokeWidth: 1 }))];
}

let CARD: Stroke[] | null = null;
let ROTOR: Stroke[] | null = null;

function card(): Stroke[] {
    return (CARD ??= paths(30603060, (o) => {
        const soft = (w = 1.2) => o({ stroke: "soft", strokeWidth: w, roughness: 0.6 });
        const screw = (x: number, y: number) => [
            gen.circle(x, y, 7, o({ strokeWidth: 1.2, roughness: 0.4, fill: "paper", fillStyle: "solid" })),
            gen.line(x - 1.8, y - 1.8, x + 1.8, y + 1.8, o({ strokeWidth: 1, roughness: 0.2 })),
        ];
        return [
            // the pcie bracket, perforated, with its foot
            gen.path("M4 8 H18 V138 H14 L12 147 L10 138 H4 Z", o({ fill: "hatch", hachureGap: 3, hachureAngle: 60, roughness: 0.6 })),
            gen.path("M1 8 H21", o({ strokeWidth: 2.2, roughness: 0.5 })),
            gen.path("M11 22 V40 M11 50 V68 M11 78 V96 M11 106 V124", o({ stroke: "soft", strokeWidth: 2.4, roughness: 0.4 })),
            // the gold fingers along the top edge, with the key notch
            gen.rectangle(66, 4, 32, 12, o({ stroke: "gold", fill: "gold", hachureGap: 2.4, hachureAngle: 0, roughness: 0.5 })),
            gen.rectangle(102, 4, 82, 12, o({ stroke: "gold", fill: "gold", hachureGap: 2.4, hachureAngle: 0, roughness: 0.5 })),
            gen.line(20, 16, 234, 16, o({ stroke: "soft", strokeWidth: 1.2 })),
            // the backplate: two panels split on the diagonal, shaded in two
            // directions, and the raised end with the cutout
            gen.polygon([[30, 18], [234, 18], [234, 126], [24, 34]], o({ stroke: "none", fill: "hatch", hachureGap: 5.5, hachureAngle: 38 })),
            gen.polygon([[22, 40], [234, 134], [234, 140], [30, 140], [22, 132]], o({ stroke: "none", fill: "hatch", hachureGap: 4.2, hachureAngle: -48 })),
            gen.polygon([[234, 18], [326, 18], [334, 26], [334, 132], [326, 140], [234, 140]], o({ stroke: "none", fill: "hatch", hachureGap: 3.6, hachureAngle: -48 })),
            gen.polygon([[22, 26], [30, 18], [326, 18], [334, 26], [334, 132], [326, 140], [30, 140], [22, 132]], o({ strokeWidth: 1.9, roughness: 0.9 })),
            gen.line(23, 36, 234, 130, o({ strokeWidth: 1.5, roughness: 0.7 })),
            gen.line(234, 18, 234, 140, soft(1.4)),
            // the wordmark's underline: a dashed rule, as on the plate
            gen.path("M128 70 h10 M144 72.5 h10 M160 75 h10 M176 77.5 h10", soft(1.2)),
            // the cutout the heatsink fins (here: the fan) show through, a
            // few fins peeking past the fan's corners
            gen.rectangle(242, 44, 84, 88, o({ fill: "paper", fillStyle: "solid", strokeWidth: 1.6, roughness: 0.6 })),
            gen.rectangle(244, 46, 80, 84, o({ stroke: "none", fill: "soft", hachureGap: 4.5, hachureAngle: 0, fillWeight: 0.8, roughness: 0.4 })),
            gen.circle(FAN[0], FAN[1], FAN_R * 2 + 4, o({ fill: "paper", fillStyle: "solid", strokeWidth: 1.6, roughness: 0.6 })),
            gen.circle(FAN[0], FAN[1], FAN_R * 2 - 6, o({ stroke: "soft", strokeWidth: 1, roughness: 0.5 })),
            ...eagle(o, 84, 98, 100),
            ...[[48, 28], [116, 28], [190, 28], [150, 110], [208, 106]].flatMap(([x, y]) => screw(x, y)),
        ];
    }));
}

// the fan: swept blades round a hub with a scribbled mark on it so the turning
// reads, drawn at angle 0 and rotated as one group
function rotor(): Stroke[] {
    return (ROTOR ??= paths(3060, (o) => {
        const [cx, cy] = FAN;
        const out: Shape[] = [];
        for (let i = 0; i < VANES; i++) {
            const a = (i / VANES) * Math.PI * 2;
            const p = (r: number, da: number) => `${(cx + Math.cos(a + da) * r).toFixed(2)} ${(cy + Math.sin(a + da) * r).toFixed(2)}`;
            // root on the hub, a leading edge that sweeps out to a wide tip,
            // and a trailing edge back down
            const d = `M${p(13, 0)} Q${p(26, 0.04)} ${p(35, 0.36)} L${p(35, 0.7)} Q${p(24, 0.58)} ${p(13, 0.42)} Z`;
            out.push(gen.path(d, o({ fill: "hatch", hachureGap: 3.2, hachureAngle: -30 + i * 20, strokeWidth: 1.4, roughness: 0.45, bowing: 0.4 })));
        }
        out.push(gen.circle(cx, cy, 26, o({ fill: "paper", fillStyle: "solid", strokeWidth: 1.7, roughness: 0.5 })));
        out.push(gen.circle(cx, cy, 8, o({ strokeWidth: 1.2, roughness: 0.4 })));
        out.push(gen.path(`M${cx + 5} ${cy - 9} Q${cx + 10} ${cy - 5} ${cx + 10} ${cy + 2}`, o({ strokeWidth: 1.8, roughness: 0.3 })));
        return out;
    }));
}

function Strokes({ list }: { list: Stroke[] }) {
    return list.map((p, i) =>
        p.solid ? (
            <path key={i} d={p.d} fill={`var(--gd-${p.tone})`} />
        ) : (
            <path key={i} d={p.d} fill="none" stroke={`var(--gd-${p.tone})`} strokeWidth={p.w} />
        ),
    );
}

/* ------------------------------------------------------------------ */
/* the pulse                                                           */
/* ------------------------------------------------------------------ */

// angular speeds in degrees per second
const MAX = 900;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Phase = { kind: "rest" | "spool" | "cruise" | "coast"; until: number; target: number };

// One fan's motor. Torque eases it up to a target speed (spool), holds it
// there with a little load wobble (cruise), then lets go: drag proportional
// to speed plus constant bearing friction bring it to a stop (coast), and it
// sits still (rest) until the next burst.
function motor(startIn: number) {
    let w = 0;
    let angle = rand(0, 360);
    let ph: Phase = { kind: "rest", until: performance.now() + startIn, target: 0 };
    const burst = (now: number): Phase => ({ kind: "spool", until: now + rand(350, 700), target: rand(520, MAX) });
    return (now: number, dt: number) => {
        if (now >= ph.until) {
            if (ph.kind === "rest") ph = burst(now);
            else if (ph.kind === "spool") ph = { kind: "cruise", until: now + rand(500, 1700), target: ph.target };
            else if (ph.kind === "cruise") ph = { kind: "coast", until: Infinity, target: 0 };
        }
        if (ph.kind === "spool" || ph.kind === "cruise") {
            const target = ph.kind === "cruise" ? ph.target * (1 + 0.06 * Math.sin(now / 170)) : ph.target;
            w += (target - w) * (1 - Math.exp(-dt / 0.32));
            // the odd burst ends early, before it ever settles
            if (ph.kind === "cruise" && Math.random() < dt * 0.15) ph.until = now;
        } else if (ph.kind === "coast") {
            w -= (w / 0.8 + 240) * dt;
            if (w <= 0) {
                w = 0;
                ph = { kind: "rest", until: now + rand(350, 1400), target: 0 };
            } else if (w < 240 && Math.random() < dt * 0.6) {
                // and sometimes the next burst lands before it has stopped
                ph = burst(now);
            }
        }
        angle = (angle + w * dt) % 360;
        return { angle, w };
    };
}

export default function GpuDoodle({ on }: { on: boolean }) {
    const spin = useRef<SVGGElement>(null);
    const ghost = useRef<(SVGGElement | null)[]>([]);
    const blur = useRef<SVGCircleElement>(null);
    const gid = useId().replace(/:/g, "");

    useEffect(() => {
        if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        // a beat of stillness first, so you see it start
        const m = motor(rand(200, 450));
        const [x, y] = FAN;
        let raf = 0;
        let last = performance.now();
        const set = (el: Element | null | undefined, rot: number | null, op: number) => {
            if (!el) return;
            if (rot !== null) el.setAttribute("transform", `rotate(${rot.toFixed(2)} ${x} ${y})`);
            el.setAttribute("opacity", op.toFixed(3));
        };
        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const { angle, w } = m(now, dt);
            const s = Math.min(1, w / MAX);
            set(spin.current, angle, 1 - 0.45 * s);
            // blade ghosts: where the blades were a moment ago, fading behind
            ghost.current.forEach((g, i) => set(g, angle - w * 0.014 * (i + 1), s * (0.3 - i * 0.12)));
            set(blur.current, null, s * 0.9);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [on]);

    const R = rotor();
    return (
        <svg className="bd-gpu" viewBox={`0 0 ${W} ${H}`} width={320} height={Math.round((320 * H) / W)} strokeLinecap="round" strokeLinejoin="round">
            <defs>
                {/* the blur of blades at speed: a soft ring that fades in with it */}
                <radialGradient id={`${gid}-blur`}>
                    <stop offset="0.3" stopColor="var(--gd-ink)" stopOpacity="0" />
                    <stop offset="0.45" stopColor="var(--gd-ink)" stopOpacity="0.14" />
                    <stop offset="0.85" stopColor="var(--gd-ink)" stopOpacity="0.2" />
                    <stop offset="1" stopColor="var(--gd-ink)" stopOpacity="0" />
                </radialGradient>
            </defs>
            <Strokes list={card()} />
            <text className="bd-gpu-word" x={146} y={62}>
                AORUS
            </text>
            <text className="bd-gpu-label" x={284} y={34} textAnchor="middle" textLength={80} lengthAdjust="spacingAndGlyphs">
                GEFORCE RTX
            </text>
            <circle ref={blur} cx={FAN[0]} cy={FAN[1]} r={FAN_R - 2} fill={`url(#${gid}-blur)`} opacity={0} />
            {[0, 1].map((g) => (
                <g key={g} ref={(el) => void (ghost.current[g] = el)} opacity={0}>
                    <Strokes list={R.filter((p) => !p.solid && p.tone === "ink")} />
                </g>
            ))}
            <g ref={spin}>
                <Strokes list={R} />
            </g>
        </svg>
    );
}
