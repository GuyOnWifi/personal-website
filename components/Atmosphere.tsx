"use client";

// Background atmosphere layers:
//  - a night starfield that fades in via --star-opacity (1 in moonlight, 0 in sunlight)
//  - a static film grain to kill gradient banding
//  - on the homepage: falling leaves (sunlight) or cursor star lines (moonlight)
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AmbientLeaves from "./effects/AmbientLeaves";
import StarLines from "./effects/StarLines";
import Backdrop from "./effects/Backdrop";
import { useTheme } from "./effects/useTheme";
import { useView } from "@/lib/useView";

interface Dot {
    id: number;
    top: number;
    left: number;
    size: number;
    delay: number;
    dur: number;
    base: number;
}

export default function Atmosphere() {
    const pathname = usePathname();
    const isBlog = !!pathname?.startsWith("/blog");
    const view = useView();
    // the classic homepage (in notebook mode / is the pad, with its own desk)
    const isHome = pathname === "/" && view === "classic";
    const theme = useTheme();
    const [stars, setStars] = useState<Dot[]>([]);

    useEffect(() => {
        setStars(
            Array.from({ length: 190 }, (_, i) => ({
                id: i,
                top: Math.random() * 100,
                left: Math.random() * 100,
                size: Math.random() * 2 + 0.8,
                delay: Math.random() * 6,
                dur: Math.random() * 3.5 + 2.5,
                base: Math.random() * 0.45 + 0.5,
            })).filter((s) => {
                // Thin out stars behind the reading column on blog pages;
                // keep ~20% at the center, ramping to all of them by the edges.
                if (!isBlog) return true;
                const d = Math.abs(s.left - 50) / 30;
                return d >= 1 || Math.random() < 0.2 + 0.8 * d * d;
            })
        );
    }, [isBlog]);

    return (
        <>
            <div className="starfield fixed inset-0 -z-10 pointer-events-none overflow-hidden">
                {stars.map((s) => (
                    <span
                        key={s.id}
                        className={`star-dot${s.size > 2.1 && s.base > 0.75 ? " star-bright" : ""}`}
                        style={
                            {
                                top: `${s.top}%`,
                                left: `${s.left}%`,
                                width: `${s.size}px`,
                                height: `${s.size}px`,
                                animationDelay: `${s.delay}s`,
                                animationDuration: `${s.dur}s`,
                                "--star-base": s.base,
                            } as React.CSSProperties
                        }
                    />
                ))}
            </div>

            <div className="grain fixed inset-0 -z-10 pointer-events-none" />

            {/* homepage only: leaves drifting by day, stars joining up round the cursor by night */}
            {isHome && theme === "sunlight" && <AmbientLeaves />}
            {isHome && theme === "moonlight" && <StarLines />}
            {/* homepage only: hovering a row brings its piece out in the background */}
            {isHome && <Backdrop />}
        </>
    );
}
