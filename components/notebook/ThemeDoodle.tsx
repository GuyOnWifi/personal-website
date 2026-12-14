"use client";

import { useTheme, type Theme } from "@/components/effects/useTheme";
import styles from "./notebook.module.css";
import { moonDoodle, sunDoodle, type SkyStroke } from "./sketch";

const SUN = sunDoodle();
const MOON = moonDoodle();

function Sky({ strokes, hue, className }: { strokes: SkyStroke[]; hue: string; className: string }) {
    return (
        <svg viewBox="-1 -1 26 26" className={className} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((s, i) => (
                <path key={i} d={s.d} stroke={s.fill ? hue : "currentColor"} strokeWidth={s.fill ? 1 : 1.3} />
            ))}
        </svg>
    );
}

// The corner doodle doubles as the theme switch: a pencilled sun by day, a
// crescent moon by night (rough.js, seeded, see sketch.ts). Same behaviour as
// components/ThemeToggle.tsx.
export default function ThemeDoodle() {
    const theme = useTheme();

    const toggle = () => {
        const current: Theme =
            theme ?? (document.documentElement.getAttribute("data-theme") === "sunlight" ? "sunlight" : "moonlight");
        const next: Theme = current === "sunlight" ? "moonlight" : "sunlight";
        const apply = () => document.documentElement.setAttribute("data-theme", next);
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (document.startViewTransition && !reduced) document.startViewTransition(apply);
        else apply();
        try {
            localStorage.setItem("theme", next);
        } catch {}
    };

    const next = theme === "moonlight" ? "sunlight" : "moonlight";

    return (
        <button type="button" className={styles.corner} onClick={toggle} aria-label={`switch to ${next}`}>
            <span className={styles.cornerArt} aria-hidden="true">
                <Sky strokes={SUN} hue="#f2a900" className={styles.cornerSun} />
                <Sky strokes={MOON} hue="#f3d36b" className={styles.cornerMoon} />
            </span>
            <span className={styles.cornerHint} aria-hidden="true">
                <span className={styles.hintSun}>lights off?</span>
                <span className={styles.hintMoon}>lights on?</span>
            </span>
        </button>
    );
}
