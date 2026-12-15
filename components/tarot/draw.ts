// The daily draw. Pure and tiny so the collapsed widget doesn't need the
// 78-card text (cards.ts), which is only imported once the card is opened.

export const DECK_SIZE = 78;

const SUITS = ["wands", "cups", "swords", "pentacles"] as const;

// cyrb53: a small, well-mixed 53-bit string hash (public domain, bryc).
function cyrb53(str: string, seed = 0): number {
    let h1 = 0xdeadbeef ^ seed;
    let h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
    h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
    h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/**
 * The visitor's own calendar date as YYYY-MM-DD, so the card turns over at
 * their midnight. Everyone on the same date gets the same card.
 */
export function localDay(now = new Date()): string {
    const p = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** Same date in, same card out. Card and orientation use separate seeds. */
export function drawFor(day: string): { index: number; reversed: boolean } {
    return {
        index: cyrb53(day) % DECK_SIZE,
        reversed: (cyrb53(day, 0x7a207) & 1) === 1,
    };
}

/**
 * File in public/tarot/sketch/ (the marker redraws; the original scans sit one
 * level up under the same names): major-00..21, then {suit}-01..14
 * (11-14 = page, knight, queen, king).
 */
export function cardImage(index: number): string {
    if (index < 22) return `/tarot/sketch/major-${String(index).padStart(2, "0")}.webp`;
    const i = index - 22;
    return `/tarot/sketch/${SUITS[Math.floor(i / 14)]}-${String((i % 14) + 1).padStart(2, "0")}.webp`;
}
