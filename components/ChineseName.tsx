"use client";

import Link from "next/link";
import { useId, useState } from "react";

// The header name: 黄艾曦 by default. Hovering (or focusing) it switches to
// "eason huang" and opens a card explaining each character.
export const CHARS = [
    { han: "黄", pinyin: "huáng", meaning: "family name; also yellow, like the earth" },
    { han: "艾", pinyin: "ài", meaning: "family name; also mugwort, a herb for good luck" },
    { han: "曦", pinyin: "xī", meaning: "sunlight, the first light of the morning" },
];

export default function ChineseName() {
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <span
            className="relative inline-block"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        >
            <Link
                href="/"
                prefetch={false} // prefetched at idle by Navigation (see there)
                aria-describedby={id}
                className="relative inline-grid overflow-hidden font-bold text-3xl tracking-tight whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
                {/* both names share one grid cell so the header doesn't jump */}
                <span
                    lang="zh-Hans"
                    aria-hidden="true"
                    className={`[grid-area:1/1] tracking-[0.08em] transition-[opacity,translate] duration-300 ease-out motion-reduce:translate-y-0 ${
                        open ? "opacity-0 translate-y-[60%]" : "opacity-100 translate-y-0"
                    }`}
                >
                    黄艾曦
                </span>
                <span
                    className={`[grid-area:1/1] transition-[opacity,translate] duration-300 ease-out motion-reduce:translate-y-0 ${
                        open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-[60%]"
                    }`}
                >
                    eason huang
                </span>
            </Link>

            <span
                id={id}
                role="tooltip"
                className={`absolute left-0 top-full z-50 mt-3 w-max max-w-[calc(100vw-2rem)] rounded-xl border border-foreground/10 bg-background p-1.5 shadow-xl transition-[clip-path,opacity] ease-[cubic-bezier(.3,.8,.3,1)] motion-reduce:transition-opacity ${
                    open
                        ? "opacity-100 duration-500 [clip-path:inset(0_0_0_0_round_12px)]"
                        : "pointer-events-none opacity-0 duration-200 [clip-path:inset(0_0_100%_0_round_12px)] motion-reduce:[clip-path:none]"
                }`}
            >
                <span className="sr-only">黄艾曦, huáng ài xī: </span>
                {CHARS.map((c, i) => (
                    <span
                        key={c.han}
                        style={{ transitionDelay: open ? `${120 + i * 90}ms` : "0ms" }}
                        className={`flex items-center gap-3 p-1 transition-[opacity,translate] duration-300 ease-out motion-reduce:translate-y-0 ${
                            open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                        }`}
                    >
                        <span
                            aria-hidden="true"
                            className="flex h-11 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-foreground/10 bg-foreground/[0.04]"
                        >
                            <span className="text-[9px] leading-none opacity-60">{c.pinyin}</span>
                            <span lang="zh-Hans" className="mt-0.5 text-lg leading-none">
                                {c.han}
                            </span>
                        </span>
                        <span className="text-xs leading-snug">{c.meaning}</span>
                    </span>
                ))}
            </span>
        </span>
    );
}
