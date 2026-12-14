import type { Element, ElementContent, Parent, Root } from "hast";
import katex from "katex";

/**
 * rehype-katex, but the rendered math stays an HTML string.
 *
 * rehype-katex parses KaTeX's output back into hast, so every formula becomes
 * dozens of nested spans that react-markdown turns into React elements. Those
 * are serialised one by one into the RSC payload (the math alone was most of
 * a ~600 kB payload on the matmul post) and hydrated one by one on load.
 *
 * Here each formula becomes a single element carrying KaTeX's markup as a
 * string (`data-katex-html`); the page maps it to
 * `<span class="katex" dangerouslySetInnerHTML>`, so the browser parses the
 * math once from the HTML and React never walks inside it. The DOM is the
 * same as before: the outer span keeps KaTeX's own class (`katex`, or
 * `katex-display` for display math), and its inner markup is KaTeX's.
 *
 * Matching and error handling mirror rehype-katex 7.
 */

const OUTER = /^<span class="([^"]+)">([\s\S]*)<\/span>$/;

const isElement = (node: unknown): node is Element =>
    !!node && (node as Element).type === "element";

const classes = (el: Element) =>
    Array.isArray(el.properties?.className) ? el.properties.className.map(String) : [];

function text(node: ElementContent): string {
    if (node.type === "text") return node.value;
    if (node.type === "element") return node.children.map(text).join("");
    return "";
}

function render(value: string, displayMode: boolean): ElementContent {
    let html: string;
    try {
        html = katex.renderToString(value, { displayMode, throwOnError: true });
    } catch (error) {
        try {
            html = katex.renderToString(value, { displayMode, strict: "ignore", throwOnError: false });
        } catch {
            html = "";
        }
        const m = OUTER.exec(html);
        if (!m || m[1] !== (displayMode ? "katex-display" : "katex")) {
            // same fallback markup rehype-katex generates
            return {
                type: "element",
                tagName: "span",
                properties: { className: ["katex-error"], style: "color:#cc0000", title: String(error) },
                children: [{ type: "text", value }],
            };
        }
    }
    const m = OUTER.exec(html);
    if (!m) {
        return { type: "element", tagName: "span", properties: { dataKatexHtml: html }, children: [] };
    }
    return {
        type: "element",
        tagName: "span",
        properties: { className: m[1].split(" "), dataKatexHtml: m[2] },
        children: [],
    };
}

export default function rehypeKatexHtml() {
    return (tree: Root) => {
        const visit = (parent: Parent) => {
            const children = parent.children as ElementContent[];
            for (let i = 0; i < children.length; i++) {
                const el = children[i];
                if (!isElement(el)) continue;
                // `$$` blocks and ```math fences: <pre><code class="language-math">
                // becomes display math in place of the whole <pre>
                if (el.tagName === "pre") {
                    const code = el.children.find(isElement);
                    if (code && code.tagName === "code" && classes(code).includes("language-math")) {
                        children[i] = render(text(code), true);
                        continue;
                    }
                }
                const cls = classes(el);
                const mathDisplay = cls.includes("math-display");
                if (!cls.includes("language-math") && !mathDisplay && !cls.includes("math-inline")) {
                    visit(el);
                    continue;
                }
                children[i] = render(text(el), mathDisplay);
            }
        };
        visit(tree);
    };
}
