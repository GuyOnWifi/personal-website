// The stickers drawn for the booklet with rough.js: the bike after the silver
// giant atx i ride; the strawberry, the cactus, the chrysanthemum, the
// snowflake and the dandelion in the same marker style. Each is prerendered
// to a static SVG (app/sticker-art) with its white die-cut border baked in,
// so the notebook page only carries an <img>.

import {
    bikeDoodle,
    cactusDoodle,
    chrysanthemumDoodle,
    dandelionDoodle,
    snowflakeDoodle,
    strawberryDoodle,
    type ColorStroke,
} from "./sketch";
import { STICKERS } from "./stickers";

const DRAW: Record<string, () => ColorStroke[]> = {
    bike: bikeDoodle,
    strawberry: strawberryDoodle,
    cactus: cactusDoodle,
    chrysanthemum: chrysanthemumDoodle,
    snowflake: snowflakeDoodle,
    dandelion: dandelionDoodle,
};

export const DRAWN_IDS = Object.keys(DRAW);

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The finished sticker file, or null for an id that isn't drawn. */
export function drawnSvg(id: string): string | null {
    const s = STICKERS.find((x) => x.id === id && x.drawn);
    const draw = DRAW[id];
    if (!s || !draw || !s.viewBox) return null;
    const [, , vbW, vbH] = s.viewBox.split(/[\s,]+/).map(Number);
    // the die-cut border in screen pixels at the sticker's desktop size: blur
    // the silhouette ~3.6px, then threshold it hard for a crisp ~4.5px edge
    const perPx = vbW / s.width;
    const paths = draw()
        .map((p) =>
            p.fill
                ? `<path d="${p.d}" fill="${esc(p.fill)}"/>`
                : `<path d="${p.d}" stroke="${esc(p.stroke)}" stroke-width="${p.w}"/>`,
        )
        .join("");
    return (
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${s.viewBox}" width="${s.width}" height="${Math.round((s.width * vbH) / vbW)}">` +
        `<defs><filter id="d" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">` +
        `<feGaussianBlur in="SourceAlpha" stdDeviation="${+(3.6 * perPx).toFixed(3)}" result="soft"/>` +
        `<feComponentTransfer in="soft" result="cut"><feFuncA type="linear" slope="40" intercept="-3.6"/></feComponentTransfer>` +
        `<feFlood flood-color="#ffffff" result="vinyl"/><feComposite in="vinyl" in2="cut" operator="in" result="border"/>` +
        `<feMerge><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
        `<g filter="url(#d)"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${paths}</g></g></svg>`
    );
}
