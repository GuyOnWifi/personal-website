/**
 * Start a looping decorative animation through the Web Animations API.
 *
 * Why not a CSS `animation: ... infinite`? React listens for
 * `animationiteration` at its root, and while anything on the page listens for
 * that event Chrome wakes the main thread for a full style/paint/commit frame
 * around every iteration boundary of every CSS animation, even ones the
 * compositor is running. A couple of dozen stars or leaves with staggered
 * durations hit a boundary somewhere almost every frame, so the loops weren't
 * free anymore (~30-60 main-thread frames a second while idle). WAAPI
 * animations fire no CSS animation events, so with transform/opacity
 * keyframes they stay entirely on the compositor.
 *
 * Returns null (nothing runs, the element keeps its resting style) under
 * reduced motion, or on low-power devices when `skipOnLowPower` is set
 * (`data-lowpower` on <html>, set in app/layout.tsx).
 */
export function ambientLoop(
    el: Element | null,
    keyframes: Keyframe[],
    timing: KeyframeAnimationOptions & { skipOnLowPower?: boolean },
): Animation | null {
    if (!el || typeof el.animate !== "function") return null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const { skipOnLowPower, ...opts } = timing;
    if (skipOnLowPower && document.documentElement.hasAttribute("data-lowpower")) return null;
    return el.animate(keyframes, { iterations: Infinity, ...opts });
}
