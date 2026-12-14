"use client";

// Moonlight: the background stars nearest the cursor link up into a small
// constellation that follows you around and fades when you stop moving.
// One canvas behind the content; it only draws while there's something to fade.

import { useEffect, useRef } from "react";

const RADIUS = 160;
const MAX_STARS = 6;

export default function StarLines() {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let stars: { x: number; y: number }[] = [];
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const resize = () => {
            canvas.width = innerWidth * dpr;
            canvas.height = innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            stars = [];
        };
        // the starfield is position:fixed, so its rects only change on resize
        const cache = () => {
            if (stars.length) return;
            stars = Array.from(document.querySelectorAll<HTMLElement>(".star-dot")).map((el) => {
                const r = el.getBoundingClientRect();
                return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            });
        };
        resize();

        const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#93b8dd";
        let mx = -1e4, my = -1e4;
        let alpha = 0;
        let lastMove = 0;
        let raf = 0;

        const draw = () => {
            raf = 0;
            const idle = performance.now() - lastMove > 900;
            alpha += ((idle ? 0 : 1) - alpha) * 0.12;
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            if (alpha < 0.01) return;

            const near = stars
                .map((s) => ({ ...s, d: Math.hypot(s.x - mx, s.y - my) }))
                .filter((s) => s.d < RADIUS)
                .sort((a, b) => a.d - b.d)
                .slice(0, MAX_STARS);
            if (near.length > 1) {
                // walk nearest-neighbour from the star closest to the cursor,
                // which reads like a hand-drawn constellation, not a web
                const path = [near.shift()!];
                while (near.length) {
                    const cur = path[path.length - 1];
                    let bi = 0, bd = Infinity;
                    near.forEach((s, i) => {
                        const d = Math.hypot(s.x - cur.x, s.y - cur.y);
                        if (d < bd) { bd = d; bi = i; }
                    });
                    path.push(near.splice(bi, 1)[0]);
                }
                ctx.lineWidth = 1;
                ctx.strokeStyle = accent;
                for (let i = 1; i < path.length; i++) {
                    const a = path[i - 1], b = path[i];
                    ctx.globalAlpha = alpha * 0.55 * (1 - Math.max(a.d, b.d) / RADIUS);
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
                ctx.fillStyle = accent;
                for (const s of path) {
                    ctx.globalAlpha = alpha * 0.5 * (1 - s.d / RADIUS);
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
            raf = requestAnimationFrame(draw);
        };

        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            cache();
            mx = e.clientX;
            my = e.clientY;
            lastMove = performance.now();
            if (!raf) raf = requestAnimationFrame(draw);
        };

        addEventListener("pointermove", onMove, { passive: true });
        addEventListener("resize", resize);
        return () => {
            removeEventListener("pointermove", onMove);
            removeEventListener("resize", resize);
            cancelAnimationFrame(raf);
        };
    }, []);

    return <canvas ref={ref} className="fx-starlines" aria-hidden="true" />;
}
