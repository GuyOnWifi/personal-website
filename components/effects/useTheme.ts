"use client";

import { useEffect, useState } from "react";

export type Theme = "sunlight" | "moonlight";

// Follows <html data-theme>, which the inline script in app/layout.tsx sets
// and ThemeToggle flips. Null until mounted.
export function useTheme(): Theme | null {
    const [theme, setTheme] = useState<Theme | null>(null);
    useEffect(() => {
        const root = document.documentElement;
        const read = () => setTheme(root.getAttribute("data-theme") === "sunlight" ? "sunlight" : "moonlight");
        read();
        const mo = new MutationObserver(read);
        mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        return () => mo.disconnect();
    }, []);
    return theme;
}
