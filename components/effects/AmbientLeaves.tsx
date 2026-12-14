"use client";

// Sunlight's answer to the night starfield: a handful of leaves (and the odd
// petal off the vine's flowers) drifting down behind the page. The outer span
// falls, the inner one sways, both as transform-only WAAPI loops the
// compositor runs on its own (lib/ambientLoop.ts says why not CSS animations).

import { useEffect, useRef, useState } from "react";
import { ambientLoop } from "@/lib/ambientLoop";

interface Leaf {
    id: number;
    left: number;
    size: number;
    fall: number;
    delay: number;
    sway: number;
    swayX: number;
    kind: "leaf" | "dark" | "petal";
}

export const LEAF_PATH =
    "M0,0 C1.5,-1.2 2,-3.4 5,-3.6 C7.6,-3.7 9.4,-1.4 10.5,0.2 C8.6,1.8 6.6,3.2 4.4,2.8 C2.2,2.4 1.4,1 0,0 Z";

export default function AmbientLeaves() {
    const [leaves, setLeaves] = useState<Leaf[]>([]);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const lowPower = document.documentElement.hasAttribute("data-lowpower");
        const n = lowPower ? 5 : 9;
        setLeaves(
            Array.from({ length: n }, (_, i) => {
                const fall = 18 + Math.random() * 14;
                return {
                    id: i,
                    // keep them mostly in the margins either side of the text column
                    left: i % 2 ? 4 + Math.random() * 22 : 74 + Math.random() * 22,
                    size: 14 + Math.random() * 10,
                    fall,
                    delay: -Math.random() * fall,
                    sway: 3 + Math.random() * 2.5,
                    swayX: 18 + Math.random() * 30,
                    kind: Math.random() < 0.2 ? "petal" : Math.random() < 0.5 ? "dark" : "leaf",
                };
            }),
        );
    }, []);

    return (
        <div className="fx-leaves" aria-hidden="true">
            {leaves.map((l) => (
                <FallingLeaf key={l.id} leaf={l} />
            ))}
        </div>
    );
}

function FallingLeaf({ leaf: l }: { leaf: Leaf }) {
    const fall = useRef<HTMLSpanElement>(null);
    const sway = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const anims = [
            ambientLoop(fall.current, [{ transform: "translateY(0)" }, { transform: "translateY(calc(100vh + 80px))" }], {
                duration: l.fall * 1000,
                delay: l.delay * 1000,
                easing: "linear",
            }),
            ambientLoop(
                sway.current,
                [
                    { transform: `translateX(${-l.swayX}px) rotate(-35deg)` },
                    { transform: `translateX(${l.swayX}px) rotate(50deg)` },
                ],
                { duration: l.sway * 1000, easing: "ease-in-out", direction: "alternate" },
            ),
        ];
        return () => anims.forEach((a) => a?.cancel());
    }, [l]);

    return (
        <span ref={fall} className="fx-leaf-fall" style={{ left: `${l.left}%` }}>
            <span ref={sway} className="fx-leaf-sway">
                <svg width={l.size} height={l.size} viewBox="-1 -5 13 10">
                    {l.kind === "petal" ? (
                        <ellipse cx={5} cy={0} rx={3.2} ry={4.4} fill="#fff1f3" stroke="#e9b8c0" strokeWidth={0.6} />
                    ) : (
                        <>
                            <path d={LEAF_PATH} fill={l.kind === "dark" ? "#4a8236" : "#5c9a45"} />
                            <path d="M0.6,0 C3.5,-0.6 6.5,-0.6 9.6,0" stroke="#8cc072" strokeWidth={0.35} fill="none" />
                        </>
                    )}
                </svg>
            </span>
        </span>
    );
}
