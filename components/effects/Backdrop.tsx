"use client";

// Hovering a row on the homepage brings a single piece out in the background,
// behind the text, without recolouring the page:
//   waterloo        a canada goose flies in and settles in the margin
//   eurekahacks     a bat-signal: a searchlight below the page projects the logo into the sky
//   factful         a fact-check card slides in with a correction
//   hack the north  the lego goose we built there
//   matmul writeups the chip it ran on (die shot / a sketch of the card, fan pulsing)
//   everything else its logo floats up, big and faint
// Each hover picks a fresh spot in one of the side margins (usually the
// opposite side from last time), so the pieces don't all stack in one place.
// Rows announce themselves through announceHover (ExperienceList).

import { useEffect, useRef, useState, type CSSProperties } from "react";
import GpuDoodle from "./GpuDoodle";

type Scene = "goose" | "beam" | "factcheck" | "legogoose" | "chip" | "icon";

const SCENE: Record<string, Scene> = {
    "https://uwaterloo.ca": "goose",
    "https://eurekahacks.ca": "beam",
    "https://factful.io": "factcheck",
    "https://x.com/GuyOnWifi/status/2102046930188587292": "legogoose",
    "/blog/optimizing_matmul": "chip",
    "/blog/gpu_matmul": "chip",
};

// cut: the photo has its background removed (no tile edge to round off)
// sketch: drawn for the site instead of a photo (no src, no holo foil)
type Chip =
    | { src: string; w: number; h: number; cut?: boolean; sketch?: undefined }
    | { sketch: "rtx3060"; w: number };

const CHIPS: Record<string, Chip> = {
    // Fritzchens Fritz, CC0 (Zen 5 CCD from a Ryzen 5 9600X; same die as the 9950X's two)
    "/blog/optimizing_matmul": {
        src: "/backdrop/die-zen5.webp",
        w: 280,
        h: 240,
    },
    // the aorus 3060 it ran on, its backplate drawn by hand, a fan spinning in bursts in the cutout
    "/blog/gpu_matmul": { sketch: "rtx3060", w: 320 },
};

// vertical range (vh) each piece is allowed to land in
const Y_RANGE: Record<Scene, [number, number]> = {
    goose: [8, 55],
    beam: [14, 36], // where the signal lands
    legogoose: [2, 10], // distance from the bottom
    factcheck: [16, 58],
    chip: [14, 56],
    icon: [14, 50],
};

export interface HoverDetail {
    link: string;
    icon?: string;
    mono?: boolean;
}

export const announceHover = (d: HoverDetail | null) =>
    window.dispatchEvent(new CustomEvent<HoverDetail | null>("fx-hover", { detail: d }));

interface Beam {
    sx: number; // searchlight, just below the bottom edge
    sy: number;
    half?: number; // half-angle of the cone, degrees
    tx: number; // centre of the projected signal
    ty: number;
    len: number;
    ang: number;
}

interface Place {
    beam?: Beam;
    side: "l" | "r";
    y: number;
    tilt: number;
    dx: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function Backdrop() {
    const [cur, setCur] = useState<Scene | null>(null);
    // the last icon/chip stays mounted so it can fade out instead of vanishing
    const [icon, setIcon] = useState<{ src: string; mono?: boolean } | null>(null);
    const [chip, setChip] = useState<Chip | null>(null);
    const [places, setPlaces] = useState<Partial<Record<Scene, Place>>>({});
    const lastSide = useRef<"l" | "r">("r");
    const chipRef = useRef<HTMLDivElement>(null);
    const hoverSeq = useRef(0);
    // a piece that changes sides snaps (no transition) to its hidden spot on the
    // new side before it comes on, instead of sliding over from the old one
    const [jump, setJump] = useState<Scene | null>(null);
    // the scenes' pictures load once the page has, or on the first hover,
    // instead of competing with the page itself
    const [woke, setWoke] = useState(false);
    useEffect(() => {
        let id = 0;
        const later = () => (id = window.setTimeout(() => setWoke(true), 1200));
        if (document.readyState === "complete") later();
        else addEventListener("load", later, { once: true });
        return () => {
            clearTimeout(id);
            removeEventListener("load", later);
        };
    }, []);

    // the chip catches the light like a holographic sticker: the pointer's
    // position across the window stands in for the viewing angle
    useEffect(() => {
        if (cur !== "chip" || chip?.sketch || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let raf = 0;
        const move = (e: PointerEvent) => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const el = chipRef.current;
                if (!el) return;
                el.style.setProperty("--mx", (e.clientX / innerWidth).toFixed(3));
                el.style.setProperty("--my", (e.clientY / innerHeight).toFixed(3));
            });
        };
        addEventListener("pointermove", move);
        return () => {
            cancelAnimationFrame(raf);
            removeEventListener("pointermove", move);
        };
    }, [cur, chip]);

    useEffect(() => {
        const on = (e: Event) => {
            const d = (e as CustomEvent<HoverDetail | null>).detail;
            const seq = ++hoverSeq.current;
            if (!d) return setCur(null);
            setWoke(true);
            const scene = SCENE[d.link] ?? "icon";
            if (scene === "icon" && d.icon) setIcon({ src: d.icon, mono: d.mono });
            if (scene === "chip") setChip(CHIPS[d.link]);
            const side = Math.random() < 0.75 ? (lastSide.current === "l" ? "r" : "l") : lastSide.current;
            lastSide.current = side;
            const [lo, hi] = Y_RANGE[scene];
            const y = rand(lo, hi);
            let beam: Beam | undefined;
            if (scene === "beam") {
                // land the signal in the middle of a side margin, fire it from below
                // and a little further out, so the light leans in towards the page
                const vw = innerWidth, vh = innerHeight;
                const margin = Math.max(0, (vw - 672) / 2);
                const off = Math.max(130, margin / 2);
                const tx = side === "l" ? off : vw - off;
                const ty = (y / 100) * vh;
                const sx = tx + (side === "l" ? -1 : 1) * rand(60, 200);
                const sy = vh + 40;
                const len = Math.hypot(tx - sx, ty - sy);
                // the cone ends just inside the hexagon (114px across the flats)
                const half = (Math.atan(52 / len) * 180) / Math.PI;
                beam = { sx, sy, tx, ty, len, half, ang: (Math.atan2(ty - sy, tx - sx) * 180) / Math.PI };
            }
            setPlaces((p) => ({ ...p, [scene]: { side, y, tilt: rand(-7, 7), dx: rand(0, 48), beam } }));
            setJump(scene);
            // paint the piece hidden on its new side first, then bring it on;
            // switching side and turning on in one frame made it start from the
            // old side's offset (the goose flew out of the middle of the page)
            setCur((c) => (c === scene ? null : c));
            requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                    setJump(null);
                    if (seq === hoverSeq.current) setCur(scene);
                }),
            );
        };
        addEventListener("fx-hover", on);
        return () => removeEventListener("fx-hover", on);
    }, []);

    const cls = (s: Scene, base: string) => `${base} at-${places[s]?.side ?? "r"}${cur === s ? " is-on" : ""}${jump === s ? " is-jump" : ""}`;
    const at = (s: Scene): CSSProperties => {
        const p = places[s];
        if (!p) return {};
        const b = p.beam;
        return {
            "--y": `${p.y}vh`,
            "--tilt": `${p.tilt}deg`,
            "--dx": `${p.dx}px`,
            ...(b && {
                "--sx": `${b.sx}px`,
                "--sy": `${b.sy}px`,
                "--tx": `${b.tx}px`,
                "--ty": `${b.ty}px`,
                "--len": `${b.len}px`,
                "--ang": `${b.ang}deg`,
                "--half": `${b.half}deg`,
            }),
        } as CSSProperties;
    };

    return (
        <div className="fx-backdrop" aria-hidden="true">
            <div className={cls("beam", "bd-beam")} style={at("beam")}>
                <div className="bd-beam-light">
                    <div className="bd-beam-ray" />
                </div>
                <div className="bd-beam-spot">
                    {woke && <img src="/eurekahacks-logo.webp" alt="" width={172} height={192} />}
                </div>
            </div>

            <div className={cls("goose", "bd-goose")} style={at("goose")}>
                <div className="bd-goose-flight">
                    <span className="bd-honk">honk</span>
                    {/* canada goose, Tom Koerner / USFWS (public domain), background removed */}
                    {woke && <img src="/backdrop/goose.webp" alt="" width={260} height={193} />}
                </div>
            </div>

            <div className={cls("legogoose", "bd-legogoose")} style={at("legogoose")}>
                {/* the lego goose we built for hack the north */}
                {woke && <img src="/backdrop/lego-goose.webp" alt="" width={238} height={215} />}
            </div>

            <div className={cls("factcheck", "bd-factcheck")} style={at("factcheck")}>
                <div className="bd-fc-head">
                    {woke && <img src="/factful.png" alt="" width={14} height={14} />}
                    fact-check
                </div>
                <p className="bd-fc-claim">
                    the great wall of china is <s>visible from space</s>.
                </p>
                <p className="bd-fc-fix">
                    <span className="bd-fc-tick">✓</span> not to the naked eye. astronauts in low orbit can&apos;t pick it out.
                </p>
            </div>

            <div ref={chipRef} className={cls("chip", "bd-chip")} style={at("chip")}>
                {chip?.sketch ? (
                    <figure className="is-sketch" style={{ width: chip.w }}>
                        <GpuDoodle on={cur === "chip"} />
                    </figure>
                ) : chip && (
                    <figure className={chip.cut ? "is-cut" : undefined} style={{ width: chip.w }}>
                        <div
                            className="bd-chip-holo"
                            style={{ "--holo-mask": `url(${chip.src})` } as CSSProperties}
                        >
                            <img src={chip.src} alt="" width={chip.w} height={chip.h} />
                        </div>
                    </figure>
                )}
            </div>

            <div className={cls("icon", "bd-icon")} style={at("icon")}>
                {icon &&
                    (icon.mono ? (
                        <span
                            className="bd-icon-img bg-foreground"
                            style={{
                                mask: `url(${icon.src}) center / contain no-repeat`,
                                WebkitMask: `url(${icon.src}) center / contain no-repeat`,
                            }}
                        />
                    ) : (
                        <img className="bd-icon-img" src={icon.src} alt="" />
                    ))}
            </div>
        </div>
    );
}
