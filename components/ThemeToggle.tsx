"use client";

import React from "react";
// `m` + LazyMotion(domAnimation) instead of `motion`: same animations, but the
// full `motion` component drags all of framer-motion (~38 kB gzipped) into the
// layout chunk that every page loads.
import { m, AnimatePresence, LazyMotion, domAnimation } from "framer-motion";

type Theme = "sunlight" | "moonlight";

const EMOJI: Record<Theme, string> = { sunlight: "☀️", moonlight: "🌙" };

// The theme lives on <html data-theme>, set before first paint by the inline
// script in app/layout.tsx. This just reads it back and flips it.
export default function ThemeToggle() {
    const [theme, setTheme] = React.useState<Theme | null>(null);
    const [isHovered, setIsHovered] = React.useState(false);

    React.useEffect(() => {
        const root = document.documentElement;
        setTheme(root.getAttribute("data-theme") === "sunlight" ? "sunlight" : "moonlight");

        // Follow the OS setting until the visitor picks one themselves.
        const mq = window.matchMedia("(prefers-color-scheme: light)");
        const onChange = () => {
            try {
                if (localStorage.getItem("theme")) return;
            } catch {}
            const next: Theme = mq.matches ? "sunlight" : "moonlight";
            root.setAttribute("data-theme", next);
            setTheme(next);
        };
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);

    const toggleTheme = () => {
        const next: Theme = theme === "sunlight" ? "moonlight" : "sunlight";
        const apply = () => document.documentElement.setAttribute("data-theme", next);
        // Crossfade the whole page (the sky is a gradient, which CSS can't
        // transition). Browsers without view transitions just switch.
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (document.startViewTransition && !reduced) document.startViewTransition(apply);
        else apply();
        setTheme(next);
        try {
            localStorage.setItem("theme", next);
        } catch {}
    };

    return (
        <LazyMotion features={domAnimation}>
            <div
                className="relative flex items-center justify-center"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <m.button
                    onClick={toggleTheme}
                    className="p-2 rounded-full hover:bg-foreground/10 transition-colors flex items-center justify-center text-xl w-11 h-11"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label={theme ? `switch theme (current: ${theme})` : "switch theme"}
                >
                    <AnimatePresence mode="wait">
                        {theme && (
                            <m.span
                                key={theme}
                                initial={{ y: 16, opacity: 0, rotate: -30 }}
                                animate={{ y: 0, opacity: 1, rotate: 0 }}
                                exit={{ y: -16, opacity: 0, rotate: 30 }}
                                transition={{ duration: 0.2 }}
                            >
                                {EMOJI[theme]}
                            </m.span>
                        )}
                    </AnimatePresence>
                </m.button>

                <AnimatePresence>
                    {isHovered && theme && (
                        <m.div
                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.95 }}
                            className="absolute top-full mt-2 z-50 pointer-events-none"
                        >
                            <span className="px-2.5 py-1 bg-foreground text-background text-xs rounded-md whitespace-nowrap shadow-lg">
                                {theme}
                            </span>
                        </m.div>
                    )}
                </AnimatePresence>
            </div>
        </LazyMotion>
    );
}
