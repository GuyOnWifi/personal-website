"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Card } from "./cards";
import { cardImage, drawFor, localDay } from "./draw";
import "./tarot.css";

// The card text is ~20 kB, so it lives in its own chunk and is only fetched
// when someone reaches for the card (hover/focus warms it, click needs it).
let cardsPromise: Promise<Card[]> | null = null;
const loadCards = () => (cardsPromise ??= import("./cards").then((m) => m.CARDS));

type Draw = { day: string; index: number; reversed: boolean };

function formatDay(day: string) {
    return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    });
}

// "card of the day", pinned bottom-left. Nothing about the draw is rendered
// on the server: the date is read when the card is opened, so there's no
// server/client disagreement around midnight and no image until it's wanted.
export default function TarotWidget() {
    const [open, setOpen] = useState(false);
    const [draw, setDraw] = useState<Draw | null>(null);
    const [card, setCard] = useState<Card | null>(null);
    const [imgReady, setImgReady] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const close = useCallback((refocus: boolean) => {
        setOpen(false);
        if (refocus) buttonRef.current?.focus();
    }, []);

    const toggle = () => {
        if (open) return close(false);
        const day = localDay();
        if (draw?.day !== day) {
            // first open, or the tab has been sitting here past midnight
            setDraw({ day, ...drawFor(day) });
            setCard(null);
            setImgReady(false);
        }
        setOpen(true);
    };

    useEffect(() => {
        if (!draw) return;
        let live = true;
        loadCards().then((cards) => live && setCard(cards[draw.index]));
        return () => {
            live = false;
        };
    }, [draw]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close(true);
        };
        const onDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) close(false);
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onDown);
        };
    }, [open, close]);

    const orientation = draw?.reversed ? "reversed" : "upright";
    const faceUp = imgReady && card !== null;

    return (
        <div ref={rootRef} className="tarot-root fixed bottom-3 left-3 z-40 sm:bottom-5 sm:left-5">
            {open && draw && (
                <div
                    id="tarot-panel"
                    role="region"
                    aria-label="today's tarot card"
                    className="tarot-panel absolute bottom-full left-0 mb-3 w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-xl border border-foreground/15 bg-[color-mix(in_oklab,var(--background),var(--foreground)_6%)] p-4 text-foreground shadow-xl"
                >
                    <div className="flex gap-4">
                        <div className="tarot-flip w-24 shrink-0 sm:w-28">
                            <div className={`tarot-flip-inner${faceUp ? " is-up" : ""}`}>
                                <div className="tarot-face tarot-back" aria-hidden="true" />
                                <div className="tarot-face tarot-front">
                                    {/* eslint-disable-next-line @next/next/no-img-element -- one small static webp, no optimiser round-trip needed */}
                                    <img
                                        src={cardImage(draw.index)}
                                        alt={card ? `${card.name}, ${orientation}` : `today's card, ${orientation}`}
                                        width={300}
                                        height={520}
                                        decoding="async"
                                        className={draw.reversed ? "is-reversed" : undefined}
                                        ref={(el) => {
                                            if (el?.complete && el.naturalWidth) setImgReady(true);
                                        }}
                                        onLoad={() => setImgReady(true)}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="min-w-0 pt-0.5">
                            <p className="font-mono text-[0.7rem] tracking-wide text-foreground/55">
                                card of the day
                            </p>
                            <h2 className="mt-1 text-lg font-semibold leading-tight">
                                {card?.name ?? "drawing…"}
                            </h2>
                            <p className="mt-1.5 text-sm">
                                <span className="rounded-full border border-accent/50 px-2 py-0.5 text-xs text-accent-text">
                                    {orientation}
                                </span>
                                {card && (
                                    <span className="ml-2 text-xs text-foreground/55">{card.arcana}</span>
                                )}
                            </p>
                            <p className="mt-2.5 font-mono text-[0.7rem] leading-snug text-foreground/55">
                                {formatDay(draw.day)}
                            </p>
                        </div>
                    </div>
                    {card && (
                        <div className="tarot-text mt-4 space-y-3 text-sm leading-relaxed">
                            <p className="text-foreground/75">{card.scene}</p>
                            <p>
                                <span className="font-semibold text-accent-text">{orientation}: </span>
                                {draw.reversed ? card.reversed : card.upright}
                            </p>
                            <p className="flex items-baseline justify-between gap-3 text-[0.7rem] text-foreground/45">
                                <span>* for fun (don&apos;t read too heavily into this)</span>
                                <Link
                                    href="/tarot"
                                    onClick={() => close(false)}
                                    className="shrink-0 text-xs text-accent-text underline underline-offset-2 hover:text-foreground"
                                >
                                    see the whole deck
                                </Link>
                            </p>
                        </div>
                    )}
                </div>
            )}
            <button
                ref={buttonRef}
                type="button"
                onClick={toggle}
                onPointerEnter={loadCards}
                onFocus={loadCards}
                aria-expanded={open}
                aria-controls={open ? "tarot-panel" : undefined}
                className="tarot-toggle group flex items-center gap-2.5 rounded-lg p-1 text-foreground/70 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <span className="tarot-back tarot-mini" aria-hidden="true" />
                <span className="sr-only font-mono text-xs sm:not-sr-only">
                    today&apos;s card
                </span>
            </button>
        </div>
    );
}
