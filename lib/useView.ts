"use client";

import { useSyncExternalStore } from "react";
import { VIEW_COOKIE, type View } from "./view";

// The site's look on this device (see lib/view.ts). null while rendering on
// the server; ViewSwitch fires "view-change" when it flips the cookie.
export function readView(): View {
    const m = document.cookie.match(new RegExp(`(?:^|; )${VIEW_COOKIE}=([^;]*)`));
    return m?.[1] === "classic" ? "classic" : "notebook";
}

export function setView(v: View) {
    document.cookie = `${VIEW_COOKIE}=${v}; path=/; max-age=31536000; samesite=lax`;
    window.dispatchEvent(new Event("view-change"));
}

const subscribe = (cb: () => void) => {
    window.addEventListener("view-change", cb);
    return () => window.removeEventListener("view-change", cb);
};

export function useView(): View | null {
    return useSyncExternalStore(subscribe, readView, () => null);
}
