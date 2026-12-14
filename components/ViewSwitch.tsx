"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NotebookPen, PanelsTopLeft } from "lucide-react";
import { setView, useView } from "@/lib/useView";

// Bottom right: a two-way switch between the site's two looks, the notebook
// (the default) and the classic pages. It applies everywhere, but only the
// homepage and the writing index differ, so it only shows on those. The knob
// slides over first, then the page re-renders in the other look (proxy.ts
// picks it from the cookie), so the switch visibly "takes".
export default function ViewSwitch() {
    const pathname = usePathname();
    const router = useRouter();
    const view = useView();
    const inNotebook = view !== "classic";
    const [on, setOn] = useState(inNotebook);
    useEffect(() => setOn(inNotebook), [inNotebook]);

    if (view === null || (pathname !== "/" && pathname !== "/blog")) return null;

    const toggle = () => {
        setOn(!inNotebook);
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeout(() => {
            setView(inNotebook ? "classic" : "notebook");
            // refetch this address: the proxy now serves the other look
            router.refresh();
        }, reduce ? 0 : 220);
    };

    return (
        <div className="group/view fixed bottom-4 right-4 z-40 flex items-center">
            <span
                aria-hidden="true"
                className="pointer-events-none mr-2 rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background opacity-0 shadow-lg transition-opacity duration-200 group-hover/view:opacity-100 group-focus-within/view:opacity-100"
            >
                notebook mode {on ? "on" : "off"}
            </span>
            <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label="notebook mode"
                onClick={toggle}
                className="relative grid h-10 w-[4.75rem] grid-cols-2 place-items-center rounded-full border border-foreground/15 bg-background/80 text-foreground/60 shadow-md backdrop-blur-sm transition-[border-color] duration-200 hover:border-foreground/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                {/* the knob */}
                <span
                    aria-hidden="true"
                    className={`absolute top-1 left-1 h-8 w-[2.125rem] rounded-full bg-foreground/12 shadow-sm ring-1 ring-foreground/15 transition-transform duration-200 ease-[cubic-bezier(.3,1.4,.5,1)] motion-reduce:transition-none ${
                        on ? "translate-x-[2.125rem]" : "translate-x-0"
                    }`}
                />
                <PanelsTopLeft
                    aria-hidden="true"
                    size={17}
                    strokeWidth={1.8}
                    className={`relative transition-colors ${on ? "" : "text-foreground"}`}
                />
                <NotebookPen
                    aria-hidden="true"
                    size={17}
                    strokeWidth={1.8}
                    className={`relative transition-colors ${on ? "text-foreground" : ""}`}
                />
            </button>
        </div>
    );
}
