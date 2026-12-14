"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const EMAIL = "easonh887@gmail.com";

// An email link that copies the address instead of opening a mail app, then
// says so in a small toast. Keeps the mailto: href so it still works without
// JS, or where the clipboard is blocked.
export default function CopyEmail({
    className,
    children,
    label = "copy email address",
}: {
    className?: string;
    children: ReactNode;
    label?: string;
}) {
    const [shown, setShown] = useState(false);
    // the toast goes to <body>: a transformed ancestor (the tilted notebook pad)
    // would otherwise trap position:fixed inside it
    const [body, setBody] = useState<HTMLElement | null>(null);
    useEffect(() => setBody(document.body), []);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async (e: React.MouseEvent) => {
        if (!navigator.clipboard) return; // fall through to mailto:
        e.preventDefault();
        try {
            await navigator.clipboard.writeText(EMAIL);
        } catch {
            window.location.href = `mailto:${EMAIL}`;
            return;
        }
        setShown(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setShown(false), 2200);
    };

    return (
        <>
            <a href={`mailto:${EMAIL}`} onClick={copy} aria-label={label} title={label} className={className}>
                {children}
            </a>
            {body &&
                createPortal(
            <span
                role="status"
                aria-live="polite"
                className={`fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg pointer-events-none transition-[opacity,translate] duration-200 motion-reduce:transition-opacity ${
                    shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                }`}
            >
                {shown ? `copied ${EMAIL}` : ""}
            </span>,
                    body,
                )}
        </>
    );
}
