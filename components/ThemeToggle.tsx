"use client";

import React from "react";

type Theme = "sunlight" | "moonlight";

const EMOJI: Record<Theme, string> = { sunlight: "☀️", moonlight: "🌙" };

// The theme lives on <html data-theme>, set before first paint by the inline
// script in app/layout.tsx. This just reads it back and flips it.
//
// Animations are plain CSS (hover/tap scale, the emoji swap, the hover label):
// this sits in the nav on every page, and framer-motion here was ~29 kB
// gzipped of JS shipped to every route for three tiny transitions.
export default function ThemeToggle() {
    const [theme, setTheme] = React.useState<Theme | null>(null);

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
        <div className="group/theme relative flex items-center justify-center">
            <button
                onClick={toggleTheme}
                className="p-2 rounded-full hover:bg-foreground/10 transition-[background-color,scale] duration-200 hover:scale-110 active:scale-90 motion-reduce:hover:scale-100 motion-reduce:active:scale-100 flex items-center justify-center text-xl w-11 h-11"
                aria-label={theme ? `switch theme (current: ${theme})` : "switch theme"}
            >
                {theme && (
                    // keyed, so each switch remounts it and replays the entrance
                    <span key={theme} className="theme-emoji-in">
                        {EMOJI[theme]}
                    </span>
                )}
            </button>

            {theme && (
                <div className="absolute top-full mt-2 z-50 pointer-events-none opacity-0 translate-y-2 scale-95 transition-[opacity,translate,scale] duration-200 ease-out group-hover/theme:opacity-100 group-hover/theme:translate-y-0 group-hover/theme:scale-100">
                    <span className="px-2.5 py-1 bg-foreground text-background text-xs rounded-md whitespace-nowrap shadow-lg">
                        {theme}
                    </span>
                </div>
            )}
        </div>
    );
}
