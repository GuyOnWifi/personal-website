"use client";

// Moving between the notebook (about) and the corkboard (blogs): the pad slides
// off the desk as the board drops in, or the other way round. Uses a
// same-document view transition around the client navigation; the snapshot of
// the new page is taken once the arriving page's tabs have mounted.

export type DeskDir = "to-blogs" | "to-about";

let arrived: (() => void) | null = null;

/** Called by the tabs when they mount on the new page. */
export function deskArrived() {
    arrived?.();
    arrived = null;
}

/** Navigate with the desk transition; returns false if it can't run. */
export function deskNavigate(dir: DeskDir, push: () => void): boolean {
    if (typeof document === "undefined" || !document.startViewTransition) return false;
    const root = document.documentElement;
    root.dataset.desk = dir;
    const t = document.startViewTransition(
        () =>
            new Promise<void>((resolve) => {
                arrived = resolve;
                push();
                // don't hold the page frozen if the new one never shows
                setTimeout(deskArrived, 2500);
            }),
    );
    t.finished.finally(() => {
        if (root.dataset.desk === dir) delete root.dataset.desk;
    });
    return true;
}
