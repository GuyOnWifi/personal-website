"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CARDS } from "./cards";
import { cardImage, DECK_SIZE } from "./draw";
import "./tarot.css";
import "./spread.css";

// Draw a spread from a freshly shuffled deck. Cards are dealt face down from
// the pile into their positions, then turned over one at a time by tapping.
// Unlike the daily card this is truly random: draw again, get something new.

type SpreadId = "one" | "three" | "five" | "celtic";
type Layout = "one" | "three" | "five" | "five-row" | "celtic";

type Slot = { label: string; area: string; cross?: boolean };

// Grid areas per layout, in deal order (see spread.css). In the celtic cross
// the second card lies across the first.
const AREAS: Record<Layout, string[]> = {
    one: ["a"],
    three: ["a", "b", "c"],
    five: ["a", "b", "c", "d", "e"],
    "five-row": ["a", "b", "c", "d", "e"],
    celtic: ["a", "a", "c", "d", "e", "f", "g", "h", "i", "j"],
};

// The same cards can be read different ways: each reading names the positions.
type Reading = { name: string; layout: Layout; labels: string[]; yesNo?: boolean };

const SPREADS: Record<SpreadId, { button: string; readings: Reading[] }> = {
    one: {
        button: "draw 1",
        readings: [
            { name: "a message", layout: "one", labels: ["the card"] },
            { name: "yes or no", layout: "one", labels: ["the answer"], yesNo: true },
        ],
    },
    three: {
        button: "draw 3",
        readings: [
            { name: "past, present, future", layout: "three", labels: ["past", "present", "future"] },
            { name: "situation, obstacle, advice", layout: "three", labels: ["situation", "obstacle", "advice"] },
            { name: "situation, action, outcome", layout: "three", labels: ["situation", "action", "outcome"] },
            { name: "you, them, the connection", layout: "three", labels: ["you", "them", "the connection"] },
            { name: "mind, body, spirit", layout: "three", labels: ["mind", "body", "spirit"] },
        ],
    },
    five: {
        button: "draw 5",
        readings: [
            {
                name: "the five-card cross",
                layout: "five",
                labels: ["present", "past", "future", "the root of it", "what could come"],
            },
            {
                name: "situation to outcome",
                layout: "five-row",
                labels: ["situation", "challenge", "hidden influence", "advice", "likely outcome"],
            },
        ],
    },
    celtic: {
        button: "celtic cross",
        readings: [
            {
                name: "the celtic cross",
                layout: "celtic",
                labels: [
                    "the heart of it",
                    "what crosses you",
                    "the root",
                    "the recent past",
                    "the best that could happen",
                    "the near future",
                    "you",
                    "the people around you",
                    "hopes and fears",
                    "where it's heading",
                ],
            },
        ],
    },
};

function slotsOf(r: Reading): Slot[] {
    return r.labels.map((label, k) => ({ label, area: AREAS[r.layout][k], cross: r.layout === "celtic" && k === 1 }));
}

type Drawn = { index: number; reversed: boolean };

function shuffleDraw(n: number): Drawn[] {
    const deck = Array.from({ length: DECK_SIZE }, (_, i) => i);
    const r = new Uint32Array(DECK_SIZE * 2);
    crypto.getRandomValues(r);
    for (let i = DECK_SIZE - 1; i > 0; i--) {
        const j = r[i] % (i + 1);
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck.slice(0, n).map((index, k) => ({ index, reversed: (r[DECK_SIZE + k] & 1) === 1 }));
}

const SHUFFLE_MS = 420;
const DEAL_GAP_MS = 120;

export default function Spread({ onOpen }: { onOpen: (index: number) => void }) {
    const [spread, setSpread] = useState<SpreadId | null>(null);
    const [cards, setCards] = useState<Drawn[]>([]);
    const [up, setUp] = useState<boolean[]>([]);
    const [round, setRound] = useState(0);
    // which reading each spread uses; kept when you draw that spread again
    const [pick, setPick] = useState<Record<SpreadId, number>>({ one: 0, three: 0, five: 0, celtic: 0 });
    const pile = useRef<HTMLDivElement>(null);
    const table = useRef<HTMLDivElement>(null);

    function draw(id: SpreadId) {
        const next = shuffleDraw(SPREADS[id].readings[0].labels.length);
        // warm the faces so the flip never shows a blank card
        for (const c of next) new Image().src = cardImage(c.index);
        setSpread(id);
        setCards(next);
        setUp(next.map(() => false));
        setRound((r) => r + 1);
    }

    // aim each dealt card's starting point at the pile before the first frame
    useLayoutEffect(() => {
        const p = pile.current?.getBoundingClientRect();
        if (!p || !table.current) return;
        const px = p.left + p.width / 2;
        const py = p.top + p.height / 2;
        table.current.querySelectorAll<HTMLElement>("[data-deal]").forEach((el) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty("--dx", `${px - (r.left + r.width / 2)}px`);
            el.style.setProperty("--dy", `${py - (r.top + r.height / 2)}px`);
        });
    }, [round]);

    const flip = (k: number) => {
        if (up[k]) return onOpen(cards[k].index);
        setUp((u) => u.map((v, i) => (i === k ? true : v)));
    };

    const readings = spread ? SPREADS[spread].readings : [];
    const reading = spread ? readings[pick[spread]] : null;
    const def = reading ? { ...reading, slots: slotsOf(reading) } : null;
    const allUp = up.length > 0 && up.every(Boolean);
    const nextDown = up.indexOf(false);

    return (
        <section className="tarot-root mt-12" aria-labelledby="spread-title">
            <h2 id="spread-title" className="text-xl font-semibold">
                draw a spread
            </h2>
            <p className="mt-1 text-sm text-foreground/65">
                shuffle the deck and deal. tap each card to turn it over, then tap again to read it in full.
            </p>

            <div className="spread-controls mt-5">
                <div ref={pile} className="spread-pile" data-shuffling={round > 0 || undefined} key={round}>
                    <span className="tarot-back" />
                    <span className="tarot-back" />
                    <span className="tarot-back" />
                </div>
                <div className="flex flex-wrap gap-2">
                    {(Object.keys(SPREADS) as SpreadId[]).map((id) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => draw(id)}
                            aria-pressed={spread === id}
                            className="rounded-full border border-foreground/20 px-4 py-1.5 text-sm transition-colors hover:border-foreground/45 aria-pressed:border-accent/70 aria-pressed:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                            {SPREADS[id].button}
                        </button>
                    ))}
                </div>
            </div>

            {def && (
                <div key={round}>
                    <div className="mt-6 flex items-center justify-between gap-3">
                    <p className="text-sm text-foreground/60">{def.name}</p>
                    <button
                        type="button"
                        onClick={() => setUp((u) => u.map(() => true))}
                        disabled={allUp}
                        aria-label="turn them all over"
                        title="turn them all over"
                        className="grid size-9 shrink-0 place-items-center rounded-full border border-foreground/20 text-foreground/70 transition hover:border-foreground/45 hover:text-foreground disabled:opacity-0 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="8.5" y="6" width="7" height="12" rx="1.2" />
                            <path d="M4.5 11a7.5 7.5 0 0 1 13-4.6" />
                            <path d="M18 3v3.6h-3.6" />
                            <path d="M19.5 13a7.5 7.5 0 0 1-13 4.6" />
                            <path d="M6 21v-3.6h3.6" />
                        </svg>
                    </button>
                    </div>
                    <div ref={table} className="spread-table" data-spread={def.layout}>
                        {def.slots.map((s, k) => {
                            const c = cards[k];
                            const card = CARDS[c.index];
                            return (
                                <div
                                    key={k}
                                    data-deal
                                    className="spread-slot"
                                    data-cross={s.cross || undefined}
                                    style={
                                        {
                                            gridArea: s.area,
                                            "--delay": `${SHUFFLE_MS + k * DEAL_GAP_MS}ms`,
                                            "--tilt": `${((c.index * 37) % 9) - 4}deg`,
                                        } as React.CSSProperties
                                    }
                                >
                                    <button
                                        type="button"
                                        onClick={() => flip(k)}
                                        aria-label={
                                            up[k]
                                                ? `${s.label}: ${card.name}, ${c.reversed ? "reversed" : "upright"}. open its reading`
                                                : `${s.label}: face down. turn it over`
                                        }
                                        className="tarot-flip spread-card"
                                        data-next={k === nextDown || undefined}
                                    >
                                        <span className={`tarot-flip-inner${up[k] ? " is-up" : ""}`}>
                                            <span className="tarot-face tarot-back" aria-hidden="true" />
                                            <span className="tarot-face tarot-front">
                                                {/* eslint-disable-next-line @next/next/no-img-element -- small static webp */}
                                                <img
                                                    src={cardImage(c.index)}
                                                    alt=""
                                                    width={300}
                                                    height={520}
                                                    decoding="async"
                                                    draggable={false}
                                                    className={c.reversed ? "is-reversed" : undefined}
                                                />
                                            </span>
                                        </span>
                                    </button>
                                    {def.layout === "celtic" ? (
                                        <span className="spread-num" aria-hidden="true">
                                            {k + 1}
                                        </span>
                                    ) : (
                                        <span className="spread-label">{s.label}</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>


                    {readings.length > 1 && (
                        <div className="mt-6 flex flex-wrap items-center gap-1.5 text-sm" role="group" aria-label="read the positions as">
                            <span className="mr-1 text-foreground/60">read as</span>
                            {readings.map((r, i) => (
                                <button
                                    key={r.name}
                                    type="button"
                                    onClick={() => spread && setPick((p) => ({ ...p, [spread]: i }))}
                                    aria-pressed={r === reading}
                                    className="rounded-full px-2.5 py-0.5 text-foreground/65 transition-colors hover:text-foreground aria-pressed:bg-foreground/10 aria-pressed:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    {r.name}
                                </button>
                            ))}
                        </div>
                    )}
                    <ol className="mt-4 space-y-3 text-sm leading-relaxed">
                        {def.slots.map((s, k) => {
                            const c = cards[k];
                            const card = CARDS[c.index];
                            return (
                                <li key={k} className={up[k] ? "spread-read" : "text-foreground/45"}>
                                    <span className="font-semibold">
                                        {k + 1}. {s.label}
                                    </span>
                                    {up[k] ? (
                                        <>
                                            {": "}
                                            <button
                                                type="button"
                                                onClick={() => onOpen(c.index)}
                                                className="underline decoration-accent/50 underline-offset-4 hover:decoration-accent"
                                            >
                                                {card.name}
                                            </button>
                                            {c.reversed ? ", reversed" : ""}
                                            {def.yesNo && (
                                                <span className="font-semibold">
                                                    {c.reversed ? ". leaning no" : ". leaning yes"}
                                                </span>
                                            )}
                                            <span className="block text-foreground/75">
                                                {c.reversed ? card.reversed : card.upright}
                                            </span>
                                        </>
                                    ) : (
                                        <span>: face down</span>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </div>
            )}
        </section>
    );
}
