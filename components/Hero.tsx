"use client";

import { useEffect, useRef, useState } from "react";
import HeroVine from "./HeroVine";
import NameEffects from "./effects/NameEffects";
import { useTheme } from "./effects/useTheme";
import { ambientLoop } from "@/lib/ambientLoop";

// ViewBox of the hero SVG; the HTML star layer below is laid over exactly the
// same box, so star positions are given in the same user units.
const VB = { x: -150, y: 130, w: 1300, h: 240 };

/**
 * One constellation star. These used to be SVG <circle>s pulsing their radius
 * with SMIL, each under a drop-shadow filter: SVG content can't be composited,
 * so every frame re-ran style, layout and paint (26 blurs) on the main thread,
 * ~150-300 ms of CPU per second at 4x throttling, in both themes (SMIL keeps
 * ticking under display:none). Now each star is an HTML dot with a box-shadow
 * glow that pulses with a `transform: scale()` WAAPI loop, which the
 * compositor runs on its own: zero main-thread work per frame (see
 * lib/ambientLoop.ts for why it isn't a CSS animation).
 *
 * The outer span is what NameEffects flares (scale on hover); the inner one
 * carries the pulse, so the two transforms don't fight.
 */
function Star({ x, y, r, glow, duration, delay, lone, active }: {
    x: number; // screen-space user units (after the letter group's transform)
    y: number;
    r: number;
    glow: number;
    duration: number;
    delay: number;
    lone?: boolean;
    active: boolean; // only pulse while moonlight shows the stars
}) {
    const pulse = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        // Unlike CSS animations, WAAPI ones keep running under display:none,
        // and there the compositor can't take them, so they'd tick on the
        // main thread every frame for nothing.
        if (!active) return;
        const [lo, hi] = lone ? [0.875, 1.25] : [0.778, 1.222];
        const a = ambientLoop(
            pulse.current,
            [{ transform: `scale(${lo})` }, { transform: `scale(${hi})` }, { transform: `scale(${lo})` }],
            { duration: duration * 1000, delay: delay * 1000, easing: "linear", skipOnLowPower: true },
        );
        return () => a?.cancel();
    }, [duration, delay, lone, active]);
    return (
        <span
            className={lone ? "hero-lone" : "hero-node"}
            style={
                {
                    left: `${((x - VB.x) / VB.w) * 100}%`,
                    top: `${((y - VB.y) / VB.h) * 100}%`,
                    "--r": r,
                    "--glow": glow,
                } as React.CSSProperties
            }
        >
            <span ref={pulse} className="hero-star" />
        </span>
    );
}

// the letter group's transform: translate(500, 250) scale(2) translate(-490, -225)
const LETTER_SCALE = 2;
const toScreen = ({ cx, cy }: { cx: number; cy: number }) => ({
    x: 500 + LETTER_SCALE * (cx - 490),
    y: 250 + LETTER_SCALE * (cy - 225),
});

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
    const moonlight = useTheme() === "moonlight";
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

    // Deliberately no IntersectionObserver to pause the pulses offscreen:
    // they're compositor animations, which cost next to nothing when nobody is
    // looking, but any live IntersectionObserver makes Chrome run a
    // main-thread frame for every tick of them (see Navigation.tsx).
    const rootRef = useRef<HTMLDivElement>(null);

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
            <NameEffects rootRef={rootRef} />
            {/* Constellation SVG Container */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4">
                <svg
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
                        </g>
                    </g>
                </svg>
            </div>
            {/* Moonlight: the stars, as composited HTML laid over the SVG's
                viewBox (see Star above and .hero-stars in globals.css) */}
            <div className="hero-moon hero-stars-frame pointer-events-none" aria-hidden="true">
                <div className="hero-stars">
                    {twinkles.length > 0 &&
                        NODE_COORDS.map((node, i) => (
                            <Star
                                key={i}
                                {...toScreen(node)}
                                r={4.5 * LETTER_SCALE}
                                glow={5 * LETTER_SCALE}
                                duration={twinkles[i].duration}
                                delay={twinkles[i].delay}
                                active={moonlight}
                            />
                        ))}
                    {/* Lone big star, outside the scaled letter group at its raw coords */}
                    {loneStar && (
                        <Star
                            x={loneStar.cx}
                            y={loneStar.cy}
                            r={8}
                            glow={8}
                            duration={loneStar.duration}
                            delay={loneStar.delay}
                            active={moonlight}
                            lone
                        />
                    )}
                </div>
            </div>

        </div>
    );
}
