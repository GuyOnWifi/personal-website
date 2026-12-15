import React from "react";
import FlipPad, { type PadPage } from "./FlipPad";
import CopyEmail from "../CopyEmail";
import IndexTabs from "./IndexTabs";
import ThemeDoodle from "./ThemeDoodle";
import NotebookLink from "./NotebookLink";
import HoverZone from "./HoverZone";
import Backdrop from "@/components/effects/Backdrop";
import { STICKERS, type Sticker } from "./stickers";
import NotebookName from "./NotebookName";
import TodaysCard from "./TodaysCard";
import styles from "./notebook.module.css";
import { DOODLE_HUES, gen, highlighterPath, sketchPaths, socialDoodle, type IconStroke } from "./sketch";

export interface NotebookItem {
    title: string;
    company: string;
    description?: string;
    // a phrase in the description that links out, e.g. to the tweet
    descLink?: { text: string; href: string };
    after?: string;
    // key into the doodle set in sketch.ts
    doodle: string;
    link: string;
    // logo the homepage hover backdrop floats up (see effects/Backdrop)
    icon?: string;
    iconMono?: boolean;
}

export interface NotebookSection {
    heading: string;
    marker: "yellow" | "green" | "pink";
    items: NotebookItem[];
}

/* ---- small pieces ---- */

function Description({ text, link }: { text: string; link?: NotebookItem["descLink"] }) {
    const at = link ? text.indexOf(link.text) : -1;
    if (!link || at < 0) return <>{text}</>;
    return (
        <>
            {text.slice(0, at)}
            <a className={styles.descLink} href={link.href} target="_blank" rel="noreferrer">
                {link.text}
            </a>
            {text.slice(at + link.text.length)}
        </>
    );
}

function Doodle({ name, label }: { name: string; label: string }) {
    const hue = DOODLE_HUES[name] ?? "currentColor";
    // paths live in the /doodle-art sprite; colours inherit via custom properties
    return (
        <svg
            className={styles.doodle}
            data-doodle={name}
            viewBox="-1 -1 26 26"
            role="img"
            aria-label={`${label} logo, sketched`}
            style={{ "--hue": hue } as React.CSSProperties}
        >
            <use href={`/doodle-art#${name}`} />
        </svg>
    );
}

function Swipe({ text, index }: { text: string; index: number }) {
    const { body, dab, tilt } = highlighterPath(text);
    return (
        <svg
            className={styles.swipe}
            viewBox="0 0 100 20"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ "--i": index, "--tilt": `${tilt}deg` } as React.CSSProperties}
        >
            <g className={styles.ink}>
                <path d={body} />
                <path d={dab} className={styles.dab} />
            </g>
        </svg>
    );
}

// Excalifont has no arrow glyphs, so arrows in titles are drawn.
function InlineArrow() {
    const paths = sketchPaths("arrow", (o) => [
        gen.path("M2 9 C8 8 14 9.5 21 9", o({ roughness: 0.8 })),
        gen.path("M16 5 L21.5 9 L16 13", o({ roughness: 0.8 })),
    ]);
    return (
        <svg className={styles.inlineArrow} viewBox="0 0 24 18" aria-label="to" role="img">
            {paths.map((d, i) => (
                <path key={i} d={d} />
            ))}
        </svg>
    );
}

function withArrows(text: string) {
    const parts = text.split("→");
    return parts.flatMap((p, i) => (i === 0 ? [p] : [<InlineArrow key={i} />, p]));
}

function Bullet({ seed }: { seed: string }) {
    const paths = sketchPaths(seed, (o) => [
        gen.path("M4 3 C4 9 5 12 15 12", o({ roughness: 1 })),
        gen.path("M11 8 L15.5 12 L11 15.5", o({ roughness: 0.9 })),
    ]);
    return (
        <svg className={styles.bullet} viewBox="0 0 20 18" aria-hidden="true">
            {paths.map((d, i) => (
                <path key={i} d={d} />
            ))}
        </svg>
    );
}

function Underline({ seed }: { seed: string }) {
    const paths = sketchPaths(seed, (o) => [
        gen.path("M2 5 C30 2 70 7 118 3", o({ roughness: 1.4, strokeWidth: 1.6 })),
    ]);
    return (
        <svg className={styles.underline} viewBox="0 0 120 9" preserveAspectRatio="none" aria-hidden="true">
            {paths.map((d, i) => (
                <path key={i} d={d} />
            ))}
        </svg>
    );
}

/* ---- sign-off: the site footer, written at the bottom of the page ---- */

// Official marks redrawn in pen (see socialDoodle in sketch.ts).
const SOCIALS: { label: SocialName; href: string }[] = [
    { label: "github", href: "https://github.com/guyonwifi" },
    { label: "x", href: "https://x.com/GuyOnWifi" },
    { label: "email", href: "mailto:easonh887@gmail.com" },
    { label: "linkedin", href: "https://linkedin.com/in/easonhuang-" },
    { label: "resume", href: "/resume.pdf" },
];
type SocialName = "github" | "x" | "email" | "linkedin" | "resume";
const SOCIAL_INK = Object.fromEntries(SOCIALS.map((s) => [s.label, socialDoodle(s.label)])) as Record<SocialName, IconStroke[]>;

function InkedIcon({ name }: { name: SocialName }) {
    return (
        <svg viewBox="-1 -1 26 26" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {SOCIAL_INK[name].map((p, i) => (
                <path key={i} d={p.d} strokeWidth={p.fill ? 0.9 : p.w} opacity={p.fill ? 0.85 : 1} />
            ))}
        </svg>
    );
}

function SignOff() {
    return (
        <p className={styles.signoff}>
            <span className={styles.signature}>a guy on wifi</span>
            <span className={styles.socials}>
                {SOCIALS.map((s) => (
                    s.href.startsWith("mailto:") ? (
                        <CopyEmail key={s.label} className={styles.social}>
                            <InkedIcon name={s.label} />
                        </CopyEmail>
                    ) : (
                        <a
                            key={s.label}
                            href={s.href}
                            aria-label={s.label}
                            title={s.label}
                            className={styles.social}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <InkedIcon name={s.label} />
                        </a>
                    )
                ))}
            </span>
        </p>
    );
}

/* ---- sections ---- */

const hoverOf = (item: NotebookItem) => ({ link: item.link, icon: item.icon, mono: item.iconMono });

function Section({ section, startIndex }: { section: NotebookSection; startIndex: number }) {
    return (
        <section className={styles.section} data-marker={section.marker}>
            <h2 className={styles.heading}>
                {section.heading}
                <Underline seed={section.heading} />
            </h2>
            <ul className={styles.entries}>
                {section.items.map((item, i) => (
                    <li key={item.link} className={styles.entry}>
                        <Bullet seed={item.link} />
                        <span className={styles.line}>
                            <HoverZone className={styles.zone} hover={hoverOf(item)}>
                                <span className={styles.title}>{withArrows(item.title)}</span>{" "}
                                <span className={styles.keep}>
                                    <Doodle name={item.doodle} label={item.company} />{" "}
                                    <NotebookLink href={item.link} hover={hoverOf(item)}>
                                        <Swipe text={item.title + item.company} index={startIndex + i} />
                                        <span className={styles.linkText}>{item.company}</span>
                                    </NotebookLink>
                                </span>
                                {item.after && <span className={styles.title}> {item.after}</span>}
                            </HoverZone>
                        </span>
                        {item.description && (
                            <HoverZone className={`${styles.desc} ${styles.zone}`} hover={hoverOf(item)}>
                                <Description text={item.description} link={item.descLink} />
                            </HoverZone>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}

// One turn of the wire coil, seen from the front of a top-bound pad. The
// paper's top edge is at y=14. The wire comes up out of the punched hole,
// over the edge, and drops away behind the page towards the next hole; only
// the part of the back run above the paper shows.
function Turn() {
    return (
        <svg className={styles.turn} viewBox="0 0 20 34" aria-hidden="true">
            <ellipse className={styles.hole} cx="10.4" cy="22.6" rx="3.1" ry="3.7" />
            <path className={styles.holeLip} d="M7.6 24.4 C8.6 26.6 12.2 26.6 13.2 24.4" />
            <path className={styles.wireBack} d="M12.2 1.9 C14.6 0.9 15.9 6 15.9 14.4" />
            <path className={styles.wire} filter="url(#nb-wire-shadow)" d="M10.6 23.4 C9.4 16.6 9.2 6.4 12.2 1.9" />
            <path className={styles.wireHi} d="M9.9 19.6 C9.2 14.2 9.3 7.6 11.2 3.6" />
        </svg>
    );
}

function Coil() {
    // fixed-pitch turns; container queries hide the ones that don't fit
    return (
        <div className={styles.coil} aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
                <Turn key={i} />
            ))}
        </div>
    );
}

function StickerArt({ s }: { s: Sticker }) {
    if (s.photo) {
        // border baked into the file
        return (
            // eslint-disable-next-line @next/next/no-img-element -- small static webp, sized by CSS
            <img
                className={`${styles.stickerArt} ${styles.stickerPhoto}`}
                src={s.photo.src}
                width={s.photo.w}
                height={s.photo.h}
                alt={s.label}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                draggable={false}
            />
        );
    }
    if (s.drawn) {
        const [, , vbW, vbH] = s.viewBox!.split(/[\s,]+/).map(Number);
        return (
            // eslint-disable-next-line @next/next/no-img-element -- a static svg, sized by CSS
            <img
                className={`${styles.stickerArt} ${styles.stickerPhoto}`}
                src={`/sticker-art/${s.id}.svg`}
                width={s.width}
                height={Math.round((s.width * vbH) / vbW)}
                alt={s.label}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                draggable={false}
            />
        );
    }
    const Art = s.art!;
    // The die-cut border, sized in screen pixels: the art's own units differ
    // wildly between stickers (a 24-unit icon vs a 512-unit logo), so a fixed
    // blur in user units came out as a fuzzy halo on the small ones. Blur the
    // silhouette ~3.6px, then threshold it hard for a crisp ~4.5px edge.
    const vbW = Number(s.viewBox!.split(/[\s,]+/)[2]);
    const perPx = vbW / s.width;
    const fid = `nb-diecut-${s.id}`;
    return (
        <svg className={styles.stickerArt} viewBox={s.viewBox} role="img" aria-label={s.label}>
            <defs>
                <filter id={fid} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
                    <feGaussianBlur in="SourceAlpha" stdDeviation={+(3.6 * perPx).toFixed(3)} result="soft" />
                    <feComponentTransfer in="soft" result="cut">
                        <feFuncA type="linear" slope="40" intercept="-3.6" />
                    </feComponentTransfer>
                    <feFlood floodColor="#ffffff" result="vinyl" />
                    <feComposite in="vinyl" in2="cut" operator="in" result="border" />
                    <feMerge>
                        <feMergeNode in="border" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            <g filter={`url(#${fid})`}>
                <Art />
            </g>
        </svg>
    );
}

function Booklet({ stickers }: { stickers: Sticker[] }) {
    return (
        <>
            <header className={styles.bookletHead}>
                <h2 className={styles.bookletTitle}>
                    sticker collection
                    <Underline seed="sticker collection" />
                </h2>
            </header>
            <ul className={styles.stickers}>
                {stickers.map((s) => (
                    <li
                        key={s.id}
                        className={styles.sticker}
                        tabIndex={s.id === "tarot" ? undefined : 0}
                        // near an edge, the hover note hangs towards the middle so the page doesn't clip it
                        data-edge={s.at[0] > 66 ? "r" : s.at[0] < 34 ? "l" : undefined}
                        data-edge-phone={s.atPhone[0] > 60 ? "r" : s.atPhone[0] < 40 ? "l" : undefined}
                        style={
                            {
                                "--tilt": `${s.tilt}deg`,
                                "--w": s.width,
                                "--x": `${s.at[0]}%`,
                                "--y": `${s.at[1]}%`,
                                "--px": `${s.atPhone[0]}%`,
                                "--py": `${s.atPhone[1]}%`,
                                zIndex: s.z,
                            } as React.CSSProperties
                        }
                    >
                        {s.id === "tarot" ? (
                            <TodaysCard label={s.label} />
                        ) : (
                            <>
                                <StickerArt s={s} />
                                <span className={styles.caption} aria-hidden="true">
                                    {s.caption}
                                </span>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </>
    );
}

// A reporter's pad: one tall ruled page, top-bound, with a sticker booklet
// page under it. Every line of writing is one --rule tall (headings two), so
// baselines land on the printed rules; see notebook.module.css.
export default function Notebook({
    sections,
    stickers = STICKERS,
}: {
    sections: NotebookSection[];
    stickers?: Sticker[];
}) {
    // running item index, so the marker swipes animate in reading order
    const startOf = (i: number) => sections.slice(0, i).reduce((sum, x) => sum + x.items.length, 0);

    // the notes, with the sticker booklet under them
    const pages: PadPage[] = [
        {
            key: "about",
            href: "/",
            corner: { to: "stickers", hint: "flip for stickers", label: "Flip the page to see my sticker booklet" },
            body: (
                <>
                    <ThemeDoodle />
                    <div className={styles.ruled}>
                        <header className={styles.masthead}>
                            <NotebookName />
                        </header>
                        {sections.map((s, i) => (
                            <Section key={s.heading} section={s} startIndex={startOf(i)} />
                        ))}
                        <div className={styles.footRow}>
                            <SignOff />
                        </div>
                    </div>
                </>
            ),
        },
        {
            key: "stickers",
            corner: { to: "about", hint: "back to my notes", label: "Flip back to my notes" },
            body: <Booklet stickers={stickers} />,
        },
    ];

    return (
        // on the desk, the site's own header and footer step aside (notebook.module.css)
        <div className={styles.desk}>
            {/* the homepage's hover pieces (goose, searchlight, chips...), out on the desk */}
            <Backdrop />
            {/* shared filters: streaky ink for the marker, die-cut border for stickers */}
            <svg width="0" height="0" className={styles.defs} aria-hidden="true" focusable="false">
                <filter id="nb-marker" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="fractalNoise" baseFrequency="0.6 0.25" numOctaves="2" seed="7" result="edge" />
                    <feDisplacementMap in="SourceGraphic" in2="edge" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="chewed" />
                    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.55" numOctaves="2" seed="3" result="streak" />
                    <feColorMatrix
                        in="streak"
                        type="matrix"
                        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.75"
                        result="streakAlpha"
                    />
                    <feComposite in="chewed" in2="streakAlpha" operator="in" />
                </filter>
                {/* hand-inked: the official icon shapes, redrawn by a pen. A slow
                    wobble bends the edges, fine grain thins the ink where the
                    pressure lets up, and a faint second pass sits a hair off
                    the first, as if the line was gone over twice. */}
                <filter id="nb-handink" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="8" result="wobble" />
                    <feDisplacementMap in="SourceGraphic" in2="wobble" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="line" />
                    <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="1" seed="21" result="wobble2" />
                    <feDisplacementMap in="SourceGraphic" in2="wobble2" scale="2" xChannelSelector="G" yChannelSelector="R" result="line2" />
                    <feOffset in="line2" dx="0.5" dy="-0.35" result="shifted" />
                    <feComponentTransfer in="shifted" result="ghost">
                        <feFuncA type="linear" slope="0.4" />
                    </feComponentTransfer>
                    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="3" result="grain" />
                    <feColorMatrix
                        in="grain"
                        type="matrix"
                        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 0 1.3"
                        result="pressure"
                    />
                    <feComposite in="line" in2="pressure" operator="in" result="inked" />
                    <feMerge>
                        <feMergeNode in="ghost" />
                        <feMergeNode in="inked" />
                    </feMerge>
                </filter>
                {/* wire: a round steel rod, lit from the upper left */}
                <linearGradient id="nb-wire" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" className={styles.wireStop1} />
                    <stop offset="0.38" className={styles.wireStop2} />
                    <stop offset="1" className={styles.wireStop1} />
                </linearGradient>
                {/* the coil's shadow on the paper */}
                <filter id="nb-wire-shadow" x="-80%" y="-20%" width="260%" height="160%">
                    <feDropShadow dx="1.1" dy="1.4" stdDeviation="0.7" floodColor="#000" floodOpacity="0.38" />
                </filter>
            </svg>

            <FlipPad coil={<Coil />} tabs={<IndexTabs current="about" />} pages={pages} initial="about" />
        </div>
    );
}
