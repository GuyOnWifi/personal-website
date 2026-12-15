"use client";

import React from "react";
import ThemeToggle from "./ThemeToggle";
import ChineseName from "./ChineseName";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navItems = [
    { name: "about", href: "/" },
    // { name: "projects", href: "/" },
    { name: "blogs", href: "/blog" },
];

// The nav links prefetch once, when the browser is idle, instead of through
// <Link>'s viewport prefetching. That watches each link with an
// IntersectionObserver for as long as it's mounted, and while any
// IntersectionObserver is live Chrome runs a main-thread frame (style, paint,
// commit) on every tick of every compositor transform animation, so the
// hero's twinkling stars and falling leaves stopped being free.
const PREFETCH = ["/", "/blog"];

export default function Navigation() {
    const router = useRouter();
    const here = usePathname();
    React.useEffect(() => {
        // not the page we're on: that's a second copy of everything just loaded
        const prefetch = () => PREFETCH.forEach((href) => href !== here && router.prefetch(href));
        if (typeof requestIdleCallback === "function") {
            const id = requestIdleCallback(prefetch, { timeout: 2000 });
            return () => cancelIdleCallback(id);
        }
        const id = setTimeout(prefetch, 300);
        return () => clearTimeout(id);
    }, [router, here]);

    // (the notebook pages carry their own nav, as index tabs: notebook.module.css
    // hides this one beside them)
    return (
        <nav data-site-chrome="" className="flex flex-wrap items-center justify-between gap-y-3 py-5 w-full">
            <ChineseName />

            {/* phones: name + toggle on top, links on their own row below */}
            <div className="contents sm:flex sm:items-center sm:gap-6">
                <div className="order-last flex w-full gap-6 sm:order-none sm:w-auto">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            prefetch={false}
                            className="hover:text-accent transition-colors border-b border-transparent hover:border-accent"
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
                <ThemeToggle />
            </div>
        </nav>
    );
}
