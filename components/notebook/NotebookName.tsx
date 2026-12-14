"use client";

import { useId, useState } from "react";
import localFont from "next/font/local";
import { CHARS } from "@/components/ChineseName";
import { gen, sketchPaths } from "./sketch";
import styles from "./notebook.module.css";

// Long Cang (Google Fonts, OFL), a casual brush hand, cut down to just
// 黄艾曦 so it's ~2 KB
const brush = localFont({ src: "./fonts/long-cang-name.woff2", display: "swap", preload: false });

// pencilled arrow from the note up to the name
const ARROW = sketchPaths("name-arrow", (o) => [
    gen.path("M6 40 C4 26 10 12 24 6", o({ roughness: 1, strokeWidth: 1.5 })),
    gen.path("M15 5 L24 6 L21 14", o({ roughness: 0.8, strokeWidth: 1.5 })),
]).map((d) => d.replace(/-?\d+\.\d+/g, (v) => (+v).toFixed(2)));

// The notebook's name line. Pointing at "eason huang" (or tabbing to it)
// rolls it over to 黄艾曦 and slaps a sticky note on the page explaining it.
export default function NotebookName() {
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <h1 className={styles.name}>
            <span
                className={styles.nameWrap}
                data-open={open || undefined}
                onMouseEnter={() => setOpen(true)}
                onMouseLeave={() => setOpen(false)}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            >
                <span tabIndex={0} aria-describedby={id} className={styles.nameRoll}>
                    <span className={styles.nameEn}>eason huang</span>
                    <span lang="zh-Hans" aria-hidden="true" className={`${styles.nameZh} ${brush.className}`}>
                        黄艾曦
                    </span>
                </span>
                <span id={id} role="tooltip" className={styles.nameNote}>
                    <svg className={styles.nameArrow} viewBox="0 0 30 44" aria-hidden="true">
                        {ARROW.map((d, i) => (
                            <path key={i} d={d} />
                        ))}
                    </svg>
                    <span className={styles.noteTape} aria-hidden="true" />
                    <span className="sr-only">黄艾曦, huáng ài xī: </span>
                    {CHARS.map((c) => (
                        <span key={c.han} className={styles.noteRow}>
                            <span className={styles.noteChar} aria-hidden="true">
                                <span className={styles.notePinyin}>{c.pinyin}</span>
                                <span lang="zh-Hans" className={brush.className}>
                                    {c.han}
                                </span>
                            </span>
                            <span className={styles.noteMeaning}>{c.meaning}</span>
                        </span>
                    ))}
                </span>
            </span>
        </h1>
    );
}
