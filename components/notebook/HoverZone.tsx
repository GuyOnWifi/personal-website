"use client";

import { announceHover, type HoverDetail } from "@/components/effects/Backdrop";

// The pointer target for an entry's desk effect (beam, goose, chip...): the
// written words of the line and its description, padded out a little, rather
// than just the highlighted link. Its width stops at the writing, so sweeping
// down the empty right side of the page doesn't set anything off.
export default function HoverZone({
    hover,
    className,
    children,
}: {
    hover: HoverDetail;
    className: string;
    children: React.ReactNode;
}) {
    return (
        <span className={className} onPointerEnter={() => announceHover(hover)} onPointerLeave={() => announceHover(null)}>
            {children}
        </span>
    );
}
