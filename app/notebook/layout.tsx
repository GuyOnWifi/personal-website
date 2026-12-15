import { preload } from "react-dom";

// The notebook pages are written in Excalifont: fetch it with the HTML instead
// of after the stylesheet has been parsed, so the page doesn't swap fonts.
export default function NotebookLayout({ children }: { children: React.ReactNode }) {
    preload("/fonts/Excalifont.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
    return children;
}
