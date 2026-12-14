"use client";

import { createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import styles from "./notebook.module.css";

// The dog-eared bottom-right corner of a page, as one big button: the folded
// corner plus its pencilled label. Hovering or focusing it peels the corner
// up a little (a preview of the page turn); clicking turns the page.
const FlipCorner = forwardRef<
    HTMLButtonElement,
    { label: string; hint: string; back?: boolean; onClick: () => void }
>(function FlipCorner({ label, hint, back, onClick }, ref) {
    return (
        <button
            ref={ref}
            type="button"
            className={styles.flip}
            data-flip-corner={back ? "back" : "front"}
            onClick={onClick}
            aria-label={label}
        >
            <span className={styles.flipHint} aria-hidden="true">
                {hint}
                <span className={styles.flipArrow}>{back ? "↶" : "↷"}</span>
            </span>
            <span className={styles.flipZone} aria-hidden="true" />
        </button>
    );
});

export interface PadPage {
    key: string;
    // the site address this page stands for; turning to it puts that in the
    // address bar (pages without one keep whatever is there)
    href?: string;
    body: React.ReactNode;
    // the dog-ear: which page it turns to, and what it says
    corner: { to: string; hint: string; label: string };
}

// Lets the index tabs (outside the stack) see and turn the pages.
const PadNav = createContext<{ at: string; go: (key: string) => void } | null>(null);
export const usePadNav = () => useContext(PadNav);

const STAGGER = 150;

// A top-bound pad of ruled sheets over a sticker booklet (the last page).
// Pages before the current one are flipped up over the spiral and hang behind;
// the one peeking over the coil turns the last of them back down.
//
// / and /blog are both this pad, opened at a different page: going between
// them turns pages here and pushes the address with history.pushState (which
// Next's router follows), so the back button turns them back.
export default function FlipPad({
    coil,
    tabs,
    pages,
    initial,
}: {
    coil: React.ReactNode;
    tabs: React.ReactNode;
    pages: PadPage[];
    initial: string;
}) {
    const n = pages.length;
    const indexOf = useCallback((key: string) => Math.max(0, pages.findIndex((p) => p.key === key)), [pages]);
    const [at, setAt] = useState(() => indexOf(initial));
    const atRef = useRef(at);
    const padRef = useRef<HTMLDivElement>(null);

    // per page: its turning sheet (none for the booklet), its paper, and so on
    const wraps = useRef<(HTMLDivElement | null)[]>([]);
    const sheets = useRef<(HTMLDivElement | null)[]>([]);
    const shades = useRef<(HTMLSpanElement | null)[]>([]);
    const bodies = useRef<(HTMLDivElement | null)[]>([]);
    const casts = useRef<(HTMLSpanElement | null)[]>([]);
    const corners = useRef<(HTMLButtonElement | null)[]>([]);
    const running = useRef<Animation[]>([]);

    // The turn itself, keyframed (CSS transitions can only go in a straight
    // line). A sheet swings only about the spiral, since any twist would tear
    // its top edge off the coils: it lifts, swings over, darkens as it tilts
    // from the lamp, and throws a shadow on the page underneath that shrinks
    // up toward the binding. Turning back, it drops with a little gravity and
    // settles with a small bounce. Skipping pages turns each sheet in turn,
    // a beat apart. The end states live in CSS (data-flipped), so this only
    // paints the way between them.
    function animateTurns(from: number, to: number) {
        const pad = padRef.current;
        if (!pad) return;
        running.current.forEach((a) => a.cancel());
        pad.dataset.turning = "";
        const forward = to > from;
        // forward: the top sheet goes first; back: the nearest one comes down first
        const order = forward
            ? Array.from({ length: to - from }, (_, k) => from + k)
            : Array.from({ length: from - to }, (_, k) => from - 1 - k);
        const anims: Animation[] = [];
        order.forEach((i, k) => {
            const sheet = sheets.current[i], wrap = wraps.current[i];
            if (!sheet || !wrap) return;
            const dur = forward ? 900 : 760;
            const opts = { duration: dur, delay: k * STAGGER, fill: "backwards" as const };
            const shade = shades.current[i], under = bodies.current[i + 1], cast = casts.current[i + 1];
            if (forward) {
                // it disappears as it passes edge-on over the spiral, to hang
                // behind the pad, rather than lying flat above it
                anims.push(
                    sheet.animate(
                        [
                            { transform: "rotateX(2.5deg)", easing: "cubic-bezier(.3,0,.5,1)" },
                            { transform: "rotateX(16deg)", offset: 0.25, easing: "cubic-bezier(.35,0,.6,1)" },
                            { transform: "rotateX(90deg)", offset: 0.68, easing: "linear" },
                            { transform: "rotateX(180deg)" },
                        ],
                        opts,
                    ),
                    wrap.animate([{ opacity: 1 }, { opacity: 1, offset: 0.56 }, { opacity: 0, offset: 0.67 }, { opacity: 0 }], opts),
                );
                if (shade) anims.push(shade.animate([{ opacity: 0 }, { opacity: 0.12, offset: 0.2 }, { opacity: 0.45, offset: 0.5 }, { opacity: 0.45 }], opts));
                if (under)
                    anims.push(under.animate([{ filter: "brightness(.72)" }, { filter: "brightness(.72)", offset: 0.5 }, { filter: "brightness(1)", offset: 0.9 }, { filter: "brightness(1)" }], opts));
                if (cast)
                    anims.push(
                        cast.animate(
                            [
                                { opacity: 0, transform: "scaleY(1)" },
                                { opacity: 0.9, transform: "scaleY(.92)", offset: 0.18 },
                                { opacity: 0.6, transform: "scaleY(.42)", offset: 0.5 },
                                { opacity: 0, transform: "scaleY(0)", offset: 0.8 },
                                { opacity: 0, transform: "scaleY(0)" },
                            ],
                            opts,
                        ),
                    );
            } else {
                // it comes back over the spiral edge-on, then drops with a
                // little gravity and settles with a small bounce
                anims.push(
                    sheet.animate(
                        [
                            { transform: "rotateX(90deg)", easing: "cubic-bezier(.45,0,.9,.6)" },
                            { transform: "rotateX(58deg)", offset: 0.26, easing: "cubic-bezier(.3,.6,.6,1)" },
                            { transform: "rotateX(-4deg)", offset: 0.68, easing: "cubic-bezier(.3,0,.4,1)" },
                            { transform: "rotateX(1.2deg)", offset: 0.85, easing: "ease-in-out" },
                            { transform: "rotateX(0deg)" },
                        ],
                        opts,
                    ),
                    wrap.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1 }], opts),
                );
                if (shade) anims.push(shade.animate([{ opacity: 0.45 }, { opacity: 0.3, offset: 0.3 }, { opacity: 0.05, offset: 0.62 }, { opacity: 0 }], opts));
                if (under) anims.push(under.animate([{ filter: "brightness(1)" }, { filter: "brightness(.72)", offset: 0.4 }, { filter: "brightness(.72)" }], opts));
                if (cast)
                    anims.push(
                        cast.animate(
                            [
                                { opacity: 0, transform: "scaleY(0)" },
                                { opacity: 0.6, transform: "scaleY(.5)", offset: 0.3 },
                                { opacity: 0.9, transform: "scaleY(1)", offset: 0.62 },
                                { opacity: 0, transform: "scaleY(1)", offset: 0.8 },
                                { opacity: 0, transform: "scaleY(1)" },
                            ],
                            opts,
                        ),
                    );
            }
        });
        running.current = anims;
        if (!anims.length) {
            delete pad.dataset.turning;
            return;
        }
        Promise.all(anims.map((a) => a.finished))
            .then(() => {
                if (running.current === anims) delete pad.dataset.turning;
            })
            .catch(() => {});
    }

    // turn the pad to page `to` (no address change)
    const turn = useCallback(
        (to: number, focus = true) => {
            const from = atRef.current;
            if (to === from) return;
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (!reduce && typeof Element.prototype.animate === "function") animateTurns(from, to);
            atRef.current = to;
            setAt(to);
            // the next page starts at the top, so bring the pad's top into view
            const top = padRef.current?.getBoundingClientRect().top ?? 0;
            if (top < 0) padRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
            // keep focus on the corner of whichever page is now on top; wait a
            // frame so `inert` has lifted
            if (focus) requestAnimationFrame(() => corners.current[to]?.focus({ preventScroll: true }));
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [],
    );

    // the address bar drives the pages that have one (tabs, back/forward)
    const pathname = usePathname();
    const seenPath = useRef<string | null>(null);
    useEffect(() => {
        const i = pages.findIndex((p) => p.href === pathname);
        const first = seenPath.current === null;
        seenPath.current = pathname;
        if (i < 0) return;
        if (first) {
            // opened at this address (e.g. back from a post to /blog): no turn
            if (i !== atRef.current) {
                atRef.current = i;
                setAt(i);
            }
            return;
        }
        turn(i, false);
    }, [pathname, pages, turn]);

    const go = useCallback(
        (key: string, focus = true) => {
            const i = indexOf(key);
            const href = pages[i].href;
            if (href && href !== window.location.pathname) window.history.pushState(null, "", href);
            else turn(i, focus);
        },
        [indexOf, pages, turn],
    );

    return (
        <PadNav.Provider value={{ at: pages[at].key, go: (k) => go(k, false) }}>
            <div ref={padRef} className={styles.pad} data-desk-piece="pad" data-flipped={at > 0}>
                {/* the flipped page, hanging over the spiral: it comes back down */}
                <div className={styles.tuck} aria-hidden="true" onClick={() => at > 0 && go(pages[at - 1].key)} />
                {/* chipboard back cover and the edges of the sheets under the top one */}
                <div className={styles.board} aria-hidden="true" />
                <div className={styles.sheets} aria-hidden="true" />
                {coil}
                {tabs}
                <div className={styles.stack}>
                    {pages.map((p, i) => {
                        const corner = (
                            <FlipCorner
                                ref={(el) => {
                                    corners.current[i] = el;
                                }}
                                back={indexOf(p.corner.to) < i}
                                hint={p.corner.hint}
                                label={p.corner.label}
                                onClick={() => go(p.corner.to)}
                            />
                        );
                        const cast = (
                            <span
                                ref={(el) => {
                                    casts.current[i] = el;
                                }}
                                className={styles.cast}
                                aria-hidden="true"
                            />
                        );
                        const hidden = i !== at;
                        // the last page is the sticker booklet, fixed to the board
                        if (i === n - 1)
                            return (
                                <div key={p.key} className={styles.booklet} inert={hidden} aria-hidden={hidden}>
                                    <div
                                        ref={(el) => {
                                            bodies.current[i] = el;
                                        }}
                                        className={styles.bookletInner}
                                    >
                                        {p.body}
                                        {/* the turning page's shadow */}
                                        {cast}
                                    </div>
                                    <span className={styles.curl} aria-hidden="true" />
                                    {corner}
                                </div>
                            );
                        return (
                            <div
                                key={p.key}
                                ref={(el) => {
                                    wraps.current[i] = el;
                                }}
                                className={styles.sheetWrap}
                                data-flipped={i < at}
                                inert={hidden}
                                aria-hidden={hidden}
                                style={{ zIndex: n - i }}
                            >
                                <div
                                    ref={(el) => {
                                        sheets.current[i] = el;
                                    }}
                                    className={styles.sheet}
                                >
                                    <div
                                        ref={(el) => {
                                            bodies.current[i] = el;
                                        }}
                                        className={styles.face}
                                    >
                                        {p.body}
                                        {cast}
                                    </div>
                                    <span className={styles.curl} aria-hidden="true" />
                                    {corner}
                                    {/* tilting away from the lamp */}
                                    <span
                                        ref={(el) => {
                                            shades.current[i] = el;
                                        }}
                                        className={styles.shade}
                                        aria-hidden="true"
                                    />
                                    <div className={styles.faceBack} aria-hidden="true" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </PadNav.Provider>
    );
}
