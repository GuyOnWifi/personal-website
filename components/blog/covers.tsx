// Hand-drawn covers for the posts whose own images don't fit the site (the
// older medium imports). Same rough.js marker style as the notebook; seeded,
// so the server and the client draw the same lines.

import type { ReactElement } from "react";
import type { Options } from "roughjs/bin/core";
import { gen, seedFrom } from "@/components/notebook/sketch";

const INK = "#2b2617";
type Shape = ReturnType<typeof gen.path>;

function Paths({ shapes }: { shapes: Shape[] }) {
    return (
        <g strokeLinecap="round" strokeLinejoin="round">
            {shapes.flatMap((s, i) =>
                gen.toPaths(s).map((p, j) => (
                    <path key={`${i}-${j}`} d={p.d} stroke={p.stroke} strokeWidth={p.strokeWidth} fill={p.fill ?? "none"} />
                )),
            )}
        </g>
    );
}

function opts(seed: string) {
    let n = 0;
    const base = seedFrom(seed);
    return (extra: Options = {}): Options => ({ seed: base + n++, roughness: 1.1, bowing: 1.2, stroke: INK, strokeWidth: 1.5, ...extra });
}

const Label = ({ x, y, size = 15, children, anchor = "middle" }: { x: number; y: number; size?: number; children: string; anchor?: "start" | "middle" }) => (
    <text x={x} y={y} fontFamily="Excalifont, sans-serif" fontSize={size} fill={INK} textAnchor={anchor} dominantBaseline="central">
        {children}
    </text>
);

// a small mlp: lines first, then the neurons over them
function NeuralNet() {
    const o = opts("nn-cover");
    const layers = [3, 4, 4, 2].map((n, li) => {
        const x = 52 + li * 72;
        return Array.from({ length: n }, (_, i) => [x, 100 + (i - (n - 1) / 2) * 38] as const);
    });
    const shapes: Shape[] = [];
    for (let l = 0; l < layers.length - 1; l++)
        for (const [x1, y1] of layers[l])
            for (const [x2, y2] of layers[l + 1]) shapes.push(gen.line(x1, y1, x2, y2, o({ stroke: "#5f9e6a", strokeWidth: 0.9, roughness: 0.6 })));
    for (const layer of layers)
        for (const [x, y] of layer)
            shapes.push(gen.circle(x, y, 24, o({ fill: "#b9e8c1", fillStyle: "hachure", hachureGap: 3.2, fillWeight: 1, strokeWidth: 1.7 })));
    return (
        <svg viewBox="0 0 320 200" role="img" aria-label="a hand-drawn neural network">
            <Paths shapes={shapes} />
            <Label x={160} y={186} size={13}>just numpy</Label>
        </svg>
    );
}

// a line of source, lexed and parsed into a little tree
function Interpreter() {
    const o = opts("js-cover");
    const nodes: Record<string, readonly [number, number]> = {
        let: [228, 38],
        x: [186, 96],
        plus: [270, 96],
        one: [244, 154],
        two: [296, 154],
    };
    const edges: [string, string][] = [["let", "x"], ["let", "plus"], ["plus", "one"], ["plus", "two"]];
    const shapes: Shape[] = [
        gen.rectangle(16, 72, 122, 48, o({ fill: "#f7df1e", fillStyle: "hachure", hachureGap: 4, fillWeight: 1.1 })),
        gen.line(146, 96, 166, 96, o({ strokeWidth: 1.3 })),
        gen.line(160, 90, 167, 96, o({ strokeWidth: 1.3 })),
        gen.line(160, 102, 167, 96, o({ strokeWidth: 1.3 })),
        ...edges.map(([a, b]) => gen.line(nodes[a][0], nodes[a][1] + 15, nodes[b][0], nodes[b][1] - 15, o({ strokeWidth: 1.2 }))),
        ...Object.entries(nodes).map(([k, [x, y]]) =>
            gen.ellipse(x, y, k === "let" ? 50 : 34, 30, o({ fill: k === "let" ? "#f7df1e" : "#fff6c4", fillStyle: "solid" })),
        ),
    ];
    const text: Record<string, string> = { let: "let", x: "x", plus: "+", one: "1", two: "2" };
    return (
        <svg viewBox="0 0 320 200" role="img" aria-label="a line of javascript parsed into a syntax tree">
            <Paths shapes={shapes} />
            <Label x={77} y={96} size={17}>let x = 1 + 2</Label>
            {Object.entries(nodes).map(([k, [x, y]]) => (
                <Label key={k} x={x} y={y} size={15}>
                    {text[k]}
                </Label>
            ))}
            <Label x={77} y={140} size={12}>source</Label>
            <Label x={160} y={188} size={12}>tokens → tree → run</Label>
        </svg>
    );
}

export const DRAWN_COVERS: Record<string, () => ReactElement> = {
    neural_net_from_scratch: NeuralNet,
    js_interpreter: Interpreter,
};
