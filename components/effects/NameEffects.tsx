"use client";

// Hover effects on the hero name. Attaches to the hero's root element.
//  sunlight "rustle": leaves/flowers near the cursor sway away from it; now and
//    then one lets go, tumbles down the page and regrows a few seconds later.
//  moonlight "starfire": stars near the cursor flare, the letter under it lights
//    up, and entering the name sends a shooting star across.

import { useEffect } from "react";
import { useTheme } from "./useTheme";

const NEAR = 46; // px
const LETTER_NODES = [6, 7, 4, 4, 4]; // stars per letter, e a s o n

export default function NameEffects({ rootRef }: { rootRef: React.RefObject<HTMLDivElement | null> }) {
    const theme = useTheme();
    const rustle = theme === "sunlight";
    const starfire = theme === "moonlight";

    useEffect(() => {
        const root = rootRef.current;
        if (!root || (!rustle && !starfire)) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let raf = 0;
        let px = 0, py = 0;
        let lastShot = 0;
        let lastDrop = 0;

        const tick = () => {
            raf = 0;
            if (rustle) {
                root.querySelectorAll<SVGGElement>(".vine-sway:not(.is-rustling):not(.is-fallen)").forEach((el) => {
                    const r = el.getBoundingClientRect();
                    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                    const d = Math.hypot(cx - px, cy - py);
                    if (d > NEAR) return;
                    // sway away from the cursor, harder the closer it passes
                    const push = (1 - d / NEAR) * 26 + 8;
                    el.style.setProperty("--rx", `${(cx >= px ? 1 : -1) * push}deg`);
                    el.classList.add("is-rustling");
                    el.addEventListener("animationend", () => el.classList.remove("is-rustling"), { once: true });
                    const now = performance.now();
                    if (el.dataset.kind === "leaf" && now - lastDrop > 700 && Math.random() < 0.14) {
                        lastDrop = now;
                        dropLeaf(el, r);
                    }
                });
            }
            if (starfire) {
                const nodes = root.querySelectorAll<SVGCircleElement>(".hero-node");
                const lit = new Set<number>();
                let k = 0;
                LETTER_NODES.forEach((count, letter) => {
                    for (let i = 0; i < count; i++, k++) {
                        const el = nodes[k];
                        if (!el) continue;
                        const r = el.getBoundingClientRect();
                        const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
                        el.classList.toggle("is-flaring", d < NEAR * 1.3);
                        if (d < NEAR * 1.6) lit.add(letter);
                    }
                });
                root.querySelectorAll<SVGPathElement>(".hero-path").forEach((p, i) => p.classList.toggle("is-lit", lit.has(i)));
            }
        };

        const onMove = (e: PointerEvent) => {
            px = e.clientX;
            py = e.clientY;
            if (!raf) raf = requestAnimationFrame(tick);
        };
        const onEnter = () => {
            if (!starfire) return;
            const now = performance.now();
            if (now - lastShot < 3500) return;
            lastShot = now;
            shootingStar(root);
        };
        const onLeave = () => {
            root.querySelectorAll(".is-flaring, .is-lit").forEach((el) => el.classList.remove("is-flaring", "is-lit"));
        };

        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerenter", onEnter);
        root.addEventListener("pointerleave", onLeave);
        return () => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerenter", onEnter);
            root.removeEventListener("pointerleave", onLeave);
            cancelAnimationFrame(raf);
            onLeave();
        };
    }, [rootRef, rustle, starfire]);

    return null;
}

// Clone the leaf into a fixed overlay at the same spot and let it fall,
// hiding the original until it regrows.
function dropLeaf(el: SVGGElement, r: DOMRect) {
    const svgNS = "http://www.w3.org/2000/svg";
    const size = Math.max(r.width, r.height) * 1.6;
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "fx-falling-leaf");
    svg.setAttribute("viewBox", "-1 -5 13 10");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.style.left = `${r.left + r.width / 2 - size / 2}px`;
    svg.style.top = `${r.top + r.height / 2 - size / 2}px`;
    const leaf = el.querySelector(".vine-unfurl");
    if (leaf) svg.innerHTML = leaf.innerHTML;
    document.body.appendChild(svg);

    el.classList.add("is-fallen");
    const dir = Math.random() < 0.5 ? -1 : 1;
    const fall = 260 + Math.random() * 220;
    const anim = svg.animate(
        [
            { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
            { transform: `translate(${dir * 30}px, ${fall * 0.3}px) rotate(${dir * 70}deg)`, opacity: 1, offset: 0.3 },
            { transform: `translate(${-dir * 20}px, ${fall * 0.65}px) rotate(${-dir * 40}deg)`, opacity: 0.9, offset: 0.65 },
            { transform: `translate(${dir * 25}px, ${fall}px) rotate(${dir * 120}deg)`, opacity: 0 },
        ],
        { duration: 2600 + Math.random() * 900, easing: "ease-in" },
    );
    anim.onfinish = () => svg.remove();
    // regrow: the CSS transition on .vine-sway scales it back in
    setTimeout(() => el.classList.remove("is-fallen"), 4500);
}

function shootingStar(root: HTMLElement) {
    const s = document.createElement("span");
    s.className = "fx-shooting-star";
    s.style.top = `${10 + Math.random() * 30}%`;
    s.style.left = `${Math.random() * 30}%`;
    root.appendChild(s);
    s.addEventListener("animationend", () => s.remove(), { once: true });
}
