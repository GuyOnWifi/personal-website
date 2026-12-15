import { DOODLE_NAMES, doodle } from "@/components/notebook/sketch";

// every company logo doodle as one <symbol> sprite, so the rough.js path data
// lives in a cached file instead of the page HTML (and again in the RSC payload).
// colours come through inherited custom properties from the <use> site.
export const dynamic = "force-static";

const STYLE = {
    ink: "stroke:var(--ink)",
    hatch: "stroke:var(--hue);opacity:var(--hatch-opacity)",
    brand: "stroke:var(--hue);stroke-width:1.9;stroke-linecap:round",
} as const;

export function GET() {
    const symbols = DOODLE_NAMES()
        .map((name) => {
            const paths = doodle(name)
                .map((s) => `<path d="${s.d}" style="${STYLE[s.kind]}"/>`)
                .join("");
            return `<symbol id="${name}" viewBox="-1 -1 26 26" fill="none">${paths}</symbol>`;
        })
        .join("");
    return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`, {
        headers: {
            "Content-Type": "image/svg+xml",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        },
    });
}
