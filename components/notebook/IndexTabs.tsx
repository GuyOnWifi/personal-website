"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { deskArrived, deskNavigate } from "@/lib/deskTransition";
import { usePadNav } from "./FlipPad";
import styles from "./notebook.module.css";

const TABS = [
    { label: "about", key: "about", href: "/", color: "yellow" },
    { label: "blogs", key: "blogs", href: "/blog", color: "teal" },
] as const;

// Sticky index tabs on the right edge of the pad (about) and the corkboard
// (blogs), one per page of the site. On the pad, "about" also turns it back
// from the sticker booklet; going between the pad and the board slides one off
// the desk and the other on (lib/deskTransition).
export default function IndexTabs({ current: here }: { current: "about" | "blogs" }) {
    const nav = usePadNav();
    const router = useRouter();

    // this page has arrived: the desk move can finish
    useLayoutEffect(() => deskArrived(), [here]);

    // fetch the other page ahead of time, so a click can start moving at once
    useEffect(() => {
        const other = here === "about" ? "/blog" : "/";
        const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 300));
        const cancel = window.cancelIdleCallback ?? window.clearTimeout;
        const id = ric(() => router.prefetch(other));
        return () => cancel(id);
    }, [here, router]);

    return (
        <nav className={styles.tabs} aria-label="site" data-desk-tabs="">
            {TABS.map((t) => {
                const current = here === t.key;
                return (
                    <Link
                        key={t.key}
                        href={t.href}
                        prefetch={false}
                        className={styles.tab}
                        // a hover or touch is a good hint: make sure it's ready
                        onPointerEnter={() => !current && router.prefetch(t.href)}
                        onPointerDown={() => !current && router.prefetch(t.href)}
                        data-color={t.color}
                        data-current={current}
                        aria-current={current ? "page" : undefined}
                        onClick={(e) => {
                            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                            if (nav && t.key === "about") {
                                e.preventDefault();
                                nav.go("about");
                                return;
                            }
                            if (current) return;
                            const dir = t.key === "blogs" ? "to-blogs" : "to-about";
                            if (deskNavigate(dir, () => router.push(t.href))) e.preventDefault();
                        }}
                    >
                        <span className={styles.tabLabel}>{t.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
