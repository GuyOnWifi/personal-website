"use client";

import { useEffect, useRef, useState } from "react";
import { CARDS } from "./cards";
import { cardImage, drawFor, localDay } from "./draw";
import Spread from "./Spread";

const GROUPS: { title: string; from: number; to: number }[] = [
    { title: "major arcana", from: 0, to: 22 },
    { title: "wands", from: 22, to: 36 },
    { title: "cups", from: 36, to: 50 },
    { title: "swords", from: 50, to: 64 },
    { title: "pentacles", from: 64, to: 78 },
];

type Today = { index: number; reversed: boolean };

// The whole deck as a grid, today's draw marked. Picking a card opens it in a
// dialog with its scene and both readings. ?card=<n> opens one on arrival
// (the notebook's tarot sticker links here that way).
export default function Deck() {
    const [today, setToday] = useState<Today | null>(null);
    const [open, setOpen] = useState<number | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        setToday(drawFor(localDay()));
        const n = Number(new URLSearchParams(location.search).get("card"));
        if (location.search.includes("card=") && Number.isInteger(n) && n >= 0 && n < CARDS.length) setOpen(n);
    }, []);

    useEffect(() => {
        const d = dialog.current;
        if (!d) return;
        if (open !== null && !d.open) d.showModal();
        if (open === null && d.open) d.close();
    }, [open]);

    const card = open !== null ? CARDS[open] : null;
    const isToday = open !== null && today?.index === open;

    return (
        <>
            {today && (
                <button
                    type="button"
                    onClick={() => setOpen(today.index)}
                    className="mt-8 flex w-full items-center gap-4 rounded-2xl border border-accent/30 bg-accent/[0.06] p-4 text-left transition-colors hover:border-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    {/* eslint-disable-next-line @next/next/no-img-element -- small static webp */}
                    <img
                        src={cardImage(today.index)}
                        alt=""
                        width={420}
                        height={728}
                        className={`w-16 shrink-0 rounded-md shadow-md ${today.reversed ? "rotate-180" : ""}`}
                    />
                    <span>
                        <span className="block text-sm text-foreground/60">today&apos;s card</span>
                        <span className="block text-lg font-semibold">
                            {CARDS[today.index].name}, {today.reversed ? "reversed" : "upright"}
                        </span>
                        <span className="mt-1 block text-sm text-foreground/75">
                            {today.reversed ? CARDS[today.index].reversed : CARDS[today.index].upright}
                        </span>
                    </span>
                </button>
            )}

            <Spread onOpen={setOpen} />

            {GROUPS.map((g) => (
                <section key={g.title} className="mt-12">
                    <h2 className="text-xl font-semibold">{g.title}</h2>
                    <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-5 md:grid-cols-6">
                        {CARDS.slice(g.from, g.to).map((c, k) => {
                            const i = g.from + k;
                            return (
                                <li key={c.name}>
                                    <button
                                        type="button"
                                        onClick={() => setOpen(i)}
                                        className="group block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element -- 78 small static webps, lazy */}
                                        <img
                                            src={cardImage(i)}
                                            alt=""
                                            width={420}
                                            height={728}
                                            loading="lazy"
                                            decoding="async"
                                            className={`aspect-[300/520] w-full rounded-md object-cover shadow-sm transition-transform duration-200 group-hover:-translate-y-1 group-hover:-rotate-1 group-hover:shadow-lg motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:rotate-0 ${
                                                today?.index === i ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : ""
                                            }`}
                                        />
                                        <span className="mt-1.5 block text-xs leading-snug text-foreground/70 group-hover:text-foreground">
                                            {c.name}
                                            {today?.index === i && <span className="text-accent-text"> (today)</span>}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}

            <dialog
                ref={dialog}
                onClose={() => setOpen(null)}
                onClick={(e) => e.target === e.currentTarget && setOpen(null)}
                aria-label={card?.name}
                className="m-auto w-[min(40rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-foreground/15 bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
            >
                {card && open !== null && (
                    <div className="flex flex-col gap-5 p-5 sm:flex-row">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small static webp */}
                        <img
                            src={cardImage(open)}
                            alt={`${card.name}, drawn in marker`}
                            width={420}
                            height={728}
                            className={`mx-auto w-40 shrink-0 self-start rounded-lg shadow-lg sm:w-48 ${
                                isToday && today?.reversed ? "rotate-180" : ""
                            }`}
                        />
                        <div className="min-w-0 text-sm leading-relaxed">
                            <p className="text-xs text-foreground/55">
                                {card.arcana}
                                {isToday && ", today's card"}
                            </p>
                            <h2 className="mt-1 text-2xl font-semibold leading-tight">{card.name}</h2>
                            <p className="mt-3 text-foreground/75">{card.scene}</p>
                            <p className={`mt-3 ${isToday && today?.reversed ? "opacity-60" : ""}`}>
                                <span className="font-semibold text-accent-text">upright: </span>
                                {card.upright}
                            </p>
                            <p className={`mt-2 ${isToday && !today?.reversed ? "opacity-60" : ""}`}>
                                <span className="font-semibold text-accent-text">reversed: </span>
                                {card.reversed}
                            </p>
                            <button
                                type="button"
                                autoFocus
                                onClick={() => setOpen(null)}
                                className="mt-5 rounded-full border border-foreground/20 px-4 py-1.5 text-sm hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                close
                            </button>
                        </div>
                    </div>
                )}
            </dialog>
        </>
    );
}
