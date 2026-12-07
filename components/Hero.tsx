"use client";

import { useEffect, useRef, useState } from "react";
import HeroVine from "./HeroVine";

interface NodeProps {
    cx: string | number;
    cy: string | number;
    duration?: number;
    delay?: number;
}

// The radius pulse is SMIL (declarative, runs off the JS main thread); the
// opacity pulse is CSS. Together they reproduce the old Framer animation.
const ConstellationNode: React.FC<NodeProps> = ({ cx, cy, duration = 1.5, delay = 0 }) => (
    <circle
        cx={cx}
        cy={cy}
        r="4.5"
        fill="var(--accent)"
        className="hero-node"
        style={
            {
                filter: "drop-shadow(0px 0px 5px var(--accent))",
                "--d": `${duration}s`,
                "--delay": `${delay}s`,
            } as React.CSSProperties
        }
    >
        <animate
            attributeName="r"
            values="3.5;5.5;3.5"
            dur={`${duration}s`}
            begin={`${delay}s`}
            repeatCount="indefinite"
        />
    </circle>
);

const NODE_COORDS: { cx: number; cy: number }[] = [
    { cx: 320, cy: 260 }, { cx: 260, cy: 260 }, { cx: 250, cy: 220 },
    { cx: 300, cy: 190 }, { cx: 330, cy: 220 }, { cx: 280, cy: 230 },
    { cx: 420, cy: 260 }, { cx: 380, cy: 260 }, { cx: 370, cy: 220 },
    { cx: 410, cy: 190 }, { cx: 440, cy: 220 }, { cx: 430, cy: 260 },
    { cx: 450, cy: 260 },
    { cx: 480, cy: 260 }, { cx: 530, cy: 240 }, { cx: 490, cy: 220 },
    { cx: 540, cy: 190 },
    { cx: 610, cy: 190 }, { cx: 580, cy: 220 }, { cx: 600, cy: 260 },
    { cx: 640, cy: 240 },
    { cx: 680, cy: 260 }, { cx: 680, cy: 190 }, { cx: 730, cy: 220 },
    { cx: 730, cy: 260 },
];

// candidate positions for the big lone star, left/right of the name inside the cropped viewBox
const LONE_STAR_POSITIONS: { cx: number; cy: number }[] = [
    { cx: -90, cy: 170 },
    { cx: 1090, cy: 165 },
    { cx: 1100, cy: 320 },
    { cx: -100, cy: 330 },
];

export default function Hero() {
    const [twinkles, setTwinkles] = useState<{ duration: number; delay: number }[]>([]);
    const [loneStar, setLoneStar] = useState<{ cx: number; cy: number; duration: number; delay: number } | null>(null);

    useEffect(() => {
        setTwinkles(
            NODE_COORDS.map(() => ({
                duration: Math.random() * 2.5 + 1.5, // 1.5 to 4s
                delay: Math.random() * 5, // 0 to 5s phase offset
            })),
        );

        const pos = LONE_STAR_POSITIONS[Math.floor(Math.random() * LONE_STAR_POSITIONS.length)];
        setLoneStar({
            ...pos,
            duration: Math.random() * 2 + 2.5, // 2.5 to 4.5s
            delay: Math.random() * 3,
        });
    }, []);

    // Pause everything once the hero scrolls out of view, and keep the SMIL
    // radius pulses still on low-power devices / reduced motion (the CSS side
    // of both lives in globals.css). SMIL repaints the SVG, and its 26
    // drop-shadow filters, on the main thread every frame.
    const rootRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    useEffect(() => {
        const root = rootRef.current;
        const svg = svgRef.current;
        if (!root || !svg) return;
        const still =
            document.documentElement.hasAttribute("data-lowpower") ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still) svg.pauseAnimations();
        const io = new IntersectionObserver(([entry]) => {
            root.classList.toggle("hero-paused", !entry.isIntersecting);
            if (still) return;
            if (entry.isIntersecting) svg.unpauseAnimations();
            else svg.pauseAnimations();
        });
        io.observe(root);
        return () => io.disconnect();
    }, []);

    // ViewBox is cropped to the band around the name: (-150,130) to (1150,370).
    // Scaling it roughly to match the screen's aspect ratio and center it.

    // Coordinates based approximately on the image
    // e (lowercase)
    const ePath = "M 320 260 L 260 260 L 250 220 L 300 190 L 330 220 L 280 230";

    // a
    const aPath =
        "M 420 260 L 380 260 L 370 220 L 410 190 L 440 220 L 430 260 M 440 220 L 450 260";

    // s
    const sPath = "M 480 260 L 530 240 L 490 220 L 540 190";

    // o
    const oPath = "M 610 190 L 580 220 L 600 260 L 640 240 Z";

    // n
    const nPath = "M 680 260 L 680 190 L 730 220 L 730 260";

    // Every character path draws itself once on mount. `pathLength={1}`
    // normalises the dash geometry, so CSS can animate stroke-dashoffset 1 -> 0
    // (see .hero-path in globals.css) instead of Framer animating pathLength.
    const paths = [ePath, aPath, sPath, oPath, nPath];

    return (
        <div ref={rootRef} className="relative h-[8rem] w-full overflow-hidden">
            {/* Constellation SVG Container */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                <svg
                    ref={svgRef}
                    className="w-full h-full"
                    viewBox="-150 130 1300 240"
                    preserveAspectRatio="xMidYMid meet"
                >
                    {/* Sunlight: the letters grown as a vine */}
                    <g className="hero-sun">
                        <HeroVine paths={paths} transform="translate(500, 250) scale(2) translate(-490, -225)" />
                    </g>
                    {/* Moonlight: the glowing constellation */}
                    <g className="hero-moon">
                        <g transform="translate(500, 250) scale(2) translate(-490, -225)">
                            {paths.map((d, i) => (
                                <path
                                    key={i}
                                    className="hero-path"
                                    d={d}
                                    pathLength={1}
                                    stroke="var(--accent)"
                                    strokeWidth="2.2"
                                    strokeOpacity="0.55"
                                    fill="none"
                                />
                            ))}
                            {/* Twinkling nodes (rendered on top of all paths) */}
                            {twinkles.length > 0 &&
                                NODE_COORDS.map((node, i) => (
                                    <ConstellationNode
                                        key={i}
                                        cx={node.cx}
                                        cy={node.cy}
                                        duration={twinkles[i].duration}
                                        delay={twinkles[i].delay}
                                    />
                                ))}
                        </g>
                        {/* Lone big star, rendered outside the scaled group at its raw coords */}
                        {loneStar && (
                            <circle
                                cx={loneStar.cx}
                                cy={loneStar.cy}
                                r="8"
                                fill="var(--accent)"
                                className="hero-lone"
                                style={
                                    {
                                        filter: "drop-shadow(0px 0px 8px var(--accent))",
                                        "--d": `${loneStar.duration}s`,
                                        "--delay": `${loneStar.delay}s`,
                                    } as React.CSSProperties
                                }
                            >
                                <animate
                                    attributeName="r"
                                    values="7;10;7"
                                    dur={`${loneStar.duration}s`}
                                    begin={`${loneStar.delay}s`}
                                    repeatCount="indefinite"
                                />
                            </circle>
                        )}
                    </g>
                </svg>
            </div>

        </div>
    );
}
