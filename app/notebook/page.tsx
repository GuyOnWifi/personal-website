import Notebook from "@/components/notebook/Notebook";
import { ABOUT_SECTIONS } from "@/lib/notebookContent";

// Served at / in notebook mode (see proxy.ts); the metadata is the homepage's,
// from the root layout.
export default function NotebookAbout() {
    return <Notebook sections={ABOUT_SECTIONS} />;
}
