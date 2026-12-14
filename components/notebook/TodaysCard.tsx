"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Card } from "@/components/tarot/cards";
import { cardImage, drawFor, utcDay } from "@/components/tarot/draw";
import styles from "./notebook.module.css";

type Draw = { day: string; index: number; reversed: boolean };

// The tarot sticker: today's card from the same daily draw as the homepage's
// card-of-the-day widget, stuck on upside down when it came up reversed.
// The date is only read on the client, so the server renders a blank card
// and there's no hydration mismatch around midnight utc.
export default function TodaysCard({ label }: { label: string }) {
    const [draw, setDraw] = useState<Draw | null>(null);
    const [card, setCard] = useState<Card | null>(null);

    useEffect(() => {
        const day = utcDay();
        const d = { day, ...drawFor(day) };
        setDraw(d);
        let live = true;
        import("@/components/tarot/cards").then((m) => live && setCard(m.CARDS[d.index]));
        return () => {
            live = false;
        };
    }, []);

    const orientation = draw?.reversed ? "reversed" : "upright";
    const name = card ? `${card.name}, ${orientation}` : null;

    return (
        <>
            <span className={`${styles.stickerArt} ${styles.tarotCard}`} role="img" aria-label={name ? `today's tarot card: ${name}` : label}>
                {draw && (
                    // eslint-disable-next-line @next/next/no-img-element -- one small static webp
                    <img
                        src={cardImage(draw.index)}
                        alt=""
                        width={300}
                        height={520}
                        decoding="async"
                        draggable={false}
                        data-reversed={draw.reversed || undefined}
                    />
                )}
            </span>
            {/* the whole sticker is a link to the deck, opened on today's card */}
            <Link
                href={draw ? `/tarot?card=${draw.index}` : "/tarot"}
                className={styles.stickerLink}
                aria-label="see my whole tarot deck"
            />
            <span className={`${styles.caption} ${styles.tarotNote}`}>
                <span className={styles.tarotNoteHead}>card of the day: {name ?? "drawing…"}</span>
                {card && <span className={styles.tarotNoteBody}>{draw?.reversed ? card.reversed : card.upright}</span>}
            </span>
        </>
    );
}
