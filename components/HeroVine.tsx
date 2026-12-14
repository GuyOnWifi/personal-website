"use client";

// Sunlight hero: the "eason" letters grown as a wild vine. Each letter starts
// at its own moment and grows at its own rate, a thinner twin stem winds
// round the main one, leaves unfurl at random after the tip passes and a few
// flowers open at the end. One-shot CSS animations (see .vine-* in
// globals.css); everything is static once grown. All "randomness" is seeded,
// so server and client render the same thing.

import { useMemo } from "react";

const STEM = "#3f6f2f";
const LEAF = "#5c9a45";
const LEAF_DARK = "#4a8236";
const PETAL_EDGE = "#e9b8c0";
const CENTRE = "#f4c430";

// ---- geometry ---------------------------------------------------------------

type Pt = [number, number];
type Seg = [Pt, Pt, Pt, Pt]; // cubic: p0, c1, c2, p1

function parse(d: string): { pts: Pt[]; closed: boolean }[] {
    const out: { pts: Pt[]; closed: boolean }[] = [];
    const tok = d.match(/[MLZ]|-?\d+(\.\d+)?/g) ?? [];
    for (let i = 0; i < tok.length; i++) {
        const t = tok[i];
        if (t === "M") out.push({ pts: [[+tok[++i], +tok[++i]]], closed: false });
        else if (t === "L") out[out.length - 1].pts.push([+tok[++i], +tok[++i]]);
        else if (t === "Z") out[out.length - 1].closed = true;
    }
    return out;
}

// Catmull-Rom through the letter's vertices; `k` < 1 keeps the corners tighter
function smooth(pts: Pt[], closed: boolean, k = 0.75): Seg[] {
    const n = pts.length;
    const at = (i: number): Pt =>
        closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    const segs: Seg[] = [];
    const count = closed ? n : n - 1;
    for (let i = 0; i < count; i++) {
        const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
        segs.push([
            p1,
            [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k],
            [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k],
            p2,
        ]);
    }
    return segs;
}

function bez([a, b, c, d]: Seg, t: number): Pt {
    const u = 1 - t;
    return [
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ];
}

interface Sample { x: number; y: number; s: number; ang: number }

function sample(segs: Seg[]): { samples: Sample[]; length: number } {
    const samples: Sample[] = [];
    let s = 0;
    let prev = segs[0][0];
    for (const seg of segs) {
        for (let j = 1; j <= 40; j++) {
            const p = bez(seg, j / 40);
            const dx = p[0] - prev[0], dy = p[1] - prev[1];
            s += Math.hypot(dx, dy);
            samples.push({ x: p[0], y: p[1], s, ang: (Math.atan2(dy, dx) * 180) / Math.PI });
            prev = p;
        }
    }
    return { samples, length: s };
}


// ---- the vine ---------------------------------------------------------------

// Deterministic "random" in [0,1). Integer-only (not the usual sin() hash):
// Math.sin's low bits differ between Node and the browser, which broke
// hydration once multiplied up.
const rand = (i: number) => {
    let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

interface VineProps { paths: string[]; transform: string; dur?: number; amp?: number; wave?: number }

// A stem that snakes along the (smoothed) letter, a thinner twin twisting the
// other way round it, leaves on the outside of each bend and the odd curl.
export default function HeroVine({ paths, transform, dur = 2.5, amp = 2.6, wave = 17 }: VineProps) {
    const strands = useMemo(() => {
        return paths.flatMap((d) =>
            parse(d).map((sub) => {
                const segs = smooth(sub.pts, sub.closed, 1);
                const { samples, length } = sample(segs);
                // resample evenly every ~0.7 units
                const pts: { x: number; y: number; nx: number; ny: number; s: number; ang: number }[] = [];
                let j = 0;
                for (let s = 0; s <= length; s += 0.7) {
                    while (j < samples.length - 1 && samples[j].s < s) j++;
                    const q = samples[j];
                    const r = (q.ang * Math.PI) / 180;
                    pts.push({ x: q.x, y: q.y, nx: -Math.sin(r), ny: Math.cos(r), s, ang: q.ang });
                }
                // amplitude eases in from 0 so the vine starts on the letter's endpoint
                const off = (s: number, phase: number) =>
                    amp * Math.min(1, s / 8) * Math.sin((2 * Math.PI * s) / wave + phase);
                const line = (phase: number, scale: number) =>
                    pts
                        .map((p, i) => {
                            const o = off(p.s, phase) * scale;
                            return `${i ? "L" : "M"}${(p.x + p.nx * o).toFixed(1)} ${(p.y + p.ny * o).toFixed(1)}`;
                        })
                        .join(" ");
                return { pts, length, closed: sub.closed, main: line(0, 1), twin: line(Math.PI, 0.85), off };
            }),
        );
    }, [paths, amp, wave]);

    // Wild growth: every letter starts at its own moment and grows at its own
    // rate (overlapping, not one after another). Within a strand the stem
    // grows linearly, so leaves can still follow the tip, but each one waits a
    // random beat before unfurling, and a few sprout well after.
    const avg = strands.reduce((a, s) => a + s.length, 0) / strands.length;
    // strands: e, a (bowl), a (stem), s, o, n
    const LETTER = [0, 1, 1, 2, 3, 4];
    const clock = [0, 1, 2, 3, 4].map((l) => ({
        start: rand(l + 200) * dur * 0.45,
        rate: (avg / (dur * 0.5)) * (0.55 + rand(l + 300) * 0.9), // units per second
    }));
    const timing = strands.map((st, si) => {
        const c = clock[LETTER[si]];
        // the a's stem branches off once the bowl is ~60% grown
        if (si === 2) return { start: c.start + (strands[1].length * 0.6) / c.rate + 0.3, rate: c.rate };
        return c;
    });

    let n = 0;
    return (
        <g transform={transform}>
            {strands.map((st, si) => {
                const { start, rate } = timing[si];
                const tip = (s: number) => start + s / rate;
                const extras: React.ReactNode[] = [];
                // one feature per bend (every half wavelength), skipping a few
                for (let s = wave / 4 + 2; s < st.length - 2; s += wave / 2) {
                    const k = n++;
                    const p = st.pts[Math.min(st.pts.length - 1, Math.round(s / 0.7))];
                    const o = st.off(s, 0);
                    const side = o >= 0 ? 1 : -1;
                    const x = p.x + p.nx * o, y = p.y + p.ny * o;
                    const late = rand(k + 400) < 0.18 ? 1.2 + rand(k + 500) * 1.8 : 0;
                    const wait = tip(s) + 0.1 + rand(k + 600) * 0.9 + late;
                    const roll = rand(k);
                    if (roll < 0.62) {
                        const size = 0.7 + rand(k + 50) * 0.6;
                        const style = {
                            "--delay": `${wait.toFixed(2)}s`,
                            "--pd": `${(0.7 + rand(k + 700) * 0.8).toFixed(2)}s`,
                            "--from": `${(-side * (25 + rand(k + 800) * 30)).toFixed(1)}deg`,
                        } as React.CSSProperties;
                        extras.push(
                            <g key={s} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.ang + side * (40 + rand(k + 9) * 30)).toFixed(0)}) scale(${size.toFixed(2)})`}>
                                <g className="vine-sway" data-kind="leaf">
                                <g className="vine-unfurl" style={style}>
                                    <path d="M0,0 C1.5,-1.2 2,-3.4 5,-3.6 C7.6,-3.7 9.4,-1.4 10.5,0.2 C8.6,1.8 6.6,3.2 4.4,2.8 C2.2,2.4 1.4,1 0,0 Z" fill={rand(k + 3) < 0.5 ? LEAF : LEAF_DARK} />
                                    <path d="M0.6,0 C3.5,-0.6 6.5,-0.6 9.6,0" stroke="#8cc072" strokeWidth={0.35} fill="none" />
                                </g>
                                </g>
                            </g>,
                        );
                    } else if (roll < 0.85) {
                        const size = 0.8 + rand(k + 70) * 0.5;
                        extras.push(
                            <g key={s} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.ang + side * 70).toFixed(0)}) scale(${size.toFixed(2)} ${(side * size).toFixed(2)})`}>
                                <path
                                    className="vine-curl"
                                    d="M0,0 C2.5,-0.5 5,-1.2 6.8,-3.4 C8.4,-5.4 7.6,-8.2 5.4,-8.2 C3.4,-8.2 3,-5.8 4.4,-5 C5.4,-4.5 6.2,-5.4 5.8,-6.2"
                                    pathLength={1}
                                    stroke={STEM}
                                    strokeWidth={0.7}
                                    strokeLinecap="round"
                                    fill="none"
                                    style={{ "--delay": `${wait.toFixed(2)}s`, "--dur": `${(0.9 + rand(k + 900) * 0.9).toFixed(2)}s` } as React.CSSProperties}
                                />
                            </g>,
                        );
                    }
                }
                const grow = { "--delay": `${start.toFixed(2)}s`, "--dur": `${(st.length / rate).toFixed(2)}s` } as React.CSSProperties;
                // the twin trails the main stem a little and catches up slower
                const twinLag = 0.2 + rand(si + 1000) * 0.5;
                const twin = { "--delay": `${(start + twinLag).toFixed(2)}s`, "--dur": `${((st.length / rate) * 1.15).toFixed(2)}s` } as React.CSSProperties;
                const at = (f: number) => {
                    const p = st.pts[Math.floor(st.pts.length * f)];
                    const o = st.off(p.s, 0);
                    return { x: p.x + p.nx * o, y: p.y + p.ny * o };
                };
                return (
                    <g key={si}>
                        <path className="vine-grow" d={st.twin} pathLength={1} stroke={LEAF_DARK} strokeWidth={0.8} strokeLinecap="round" fill="none" style={twin} />
                        <path className="vine-grow" d={st.main} pathLength={1} stroke={STEM} strokeWidth={1.5} strokeLinecap="round" fill="none" style={grow} />
                        {extras}
                        {(si === 0 || si === 3 || si === 5) && (
                            <Bloom at={at(si === 3 ? 0.3 : 0.55)} delay={tip(st.length) + 0.6 + rand(si + 1100) * 1.4} />
                        )}
                    </g>
                );
            })}
        </g>
    );
}

function Bloom({ at, delay }: { at: { x: number; y: number }; delay: number }) {
    return (
        <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>
            <g className="vine-sway" data-kind="bloom">
            <g className="vine-unfurl" style={{ "--delay": `${delay.toFixed(2)}s`, "--pd": "1.4s", "--from": "-70deg" } as React.CSSProperties}>
                <g transform="scale(1.3)">
                    {[0, 72, 144, 216, 288].map((a) => (
                        <ellipse key={a} cx={0} cy={-3.4} rx={2.4} ry={3.4} transform={`rotate(${a})`} fill="#fff1f3" stroke={PETAL_EDGE} strokeWidth={0.6} />
                    ))}
                    <circle r={1.4} fill={CENTRE} />
                </g>
            </g>
            </g>
        </g>
    );
}
