
import Link from "next/link";
import styles from "./noteboard.module.css";

export interface NotePost {
    slug: string;
    title: string;
    blurb: string;
    date: string | null; // ISO
    // the picture taped to the top of the note (an <img> or a drawn <svg>)
    cover?: React.ReactNode;
}

// highlighter colours from the notebook, cycled; tilts look stuck on by hand
const COLORS = ["yellow", "pink", "teal", "green", "peach"] as const;
const TILTS = [-2.2, 1.7, -0.9, 2.4, -1.6, 1.1];

const fmt = (iso: string) =>
    new Date(iso)
        .toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
        .toLowerCase();

// The writing index as sticky notes on the desk, one per post. Pointing at a
// note fires the same desk effects as the homepage (the chip for the matmul
// posts, and so on).
//
// `pin`: on the notebook's corkboard, pushpins instead of tape.
export default function NoteBoard({ posts, variant = "tape" }: { posts: NotePost[]; variant?: "tape" | "pin" }) {
    return (
        <ul className={styles.board} data-variant={variant}>
            {posts.map((p, i) => {
                const href = `/blog/${p.slug}`;
                return (
                    <li
                        key={p.slug}
                        className={styles.note}
                        data-color={COLORS[i % COLORS.length]}
                        style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` } as React.CSSProperties}
                    >
                        <span className={variant === "pin" ? styles.pin : styles.tape} aria-hidden="true" />
                        <Link
                            href={href}
                            className={styles.link}
                        >
                            {p.cover && (
                                <span className={styles.print} aria-hidden="true">
                                    {p.cover}
                                </span>
                            )}
                            <h2 className={styles.title}>{p.title}</h2>
                            {p.blurb && <p className={styles.blurb}>{p.blurb}</p>}
                            {p.date && (
                                <time className={styles.date} dateTime={p.date}>
                                    {fmt(p.date)}
                                </time>
                            )}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
