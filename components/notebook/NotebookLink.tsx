"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { announceHover, type HoverDetail } from "@/components/effects/Backdrop";
import styles from "./notebook.module.css";

const BOB_MS = 420;

// A link that bobs once when pressed, then navigates. Modified clicks
// (new tab, new window) and reduced-motion users get the browser default.
export default function NotebookLink({
    href,
    hover,
    children,
}: {
    href: string;
    // what the desk backdrop should bring out while this link is pointed at
    hover?: HoverDetail;
    children: React.ReactNode;
}) {
    const router = useRouter();
    const ref = useRef<HTMLAnchorElement>(null);
    const pending = useRef(false);
    const external = !href.startsWith("/");

    function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            if (!external) {
                e.preventDefault();
                router.push(href);
            }
            return;
        }
        e.preventDefault();
        if (pending.current) return;
        pending.current = true;

        const el = ref.current;
        if (el) {
            el.classList.remove(styles.bob);
            void el.offsetWidth; // restart the keyframes if it's pressed again
            el.classList.add(styles.bob);
        }
        if (!external) router.prefetch(href);

        window.setTimeout(() => {
            pending.current = false;
            el?.classList.remove(styles.bob);
            if (external) window.open(href, "_blank", "noopener,noreferrer");
            else router.push(href);
        }, BOB_MS);
    }

    return (
        <a
            ref={ref}
            href={href}
            onClick={onClick}
            className={styles.link}
            {...(hover && {
                // pointing is handled by the line around it (HoverZone)
                onFocus: () => announceHover(hover),
                onBlur: () => announceHover(null),
            })}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
            {children}
        </a>
    );
}
