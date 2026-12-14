// The site's two looks: "notebook" (the default) or "classic". Kept in a
// cookie so proxy.ts can serve the right page on the first request.
export type View = "notebook" | "classic";
export const VIEW_COOKIE = "view";
