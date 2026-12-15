"use client";

// Moving between the notebook (about) and the corkboard (blogs): the piece on
// the desk slides off at once, and the page changes as it clears the screen,
// so the new page renders while the desk is empty; the arriving piece drops
// in as it mounts. All of it is plain CSS on translate/rotate (compositor
// only), keyed off html[data-desk] (components/notebook/desk-transition.css).
//
// No view transition: one can't start moving until the new page has rendered
// and been snapshotted, which froze the old page for ~150ms after a click.

export type DeskDir = "to-blogs" | "to-about";

// keep in step with desk-transition.css
const LEAVE_MS = 240;
const ARRIVE_MS = 460;

let clear = 0;

/** Called by the tabs when they mount on the new page. */
export function deskArrived() {
    const root = document.documentElement;
    if (!root.dataset.desk) return;
    window.clearTimeout(clear);
    clear = window.setTimeout(() => delete root.dataset.desk, ARRIVE_MS + 60);
}

/** Navigate with the desk slide; returns false if it shouldn't run. */
export function deskNavigate(dir: DeskDir, push: () => void): boolean {
    if (typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const root = document.documentElement;
    if (root.dataset.desk) return true; // already on its way
    root.dataset.desk = dir;
    // change page just before the piece is fully off: by the time React has
    // rendered the new one, the old one is out of sight
    window.setTimeout(push, LEAVE_MS - 40);
    // never leave the desk mid-move if the new page doesn't show
    window.clearTimeout(clear);
    clear = window.setTimeout(() => delete root.dataset.desk, 3000);
    return true;
}
