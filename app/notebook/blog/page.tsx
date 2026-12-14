import type { Metadata } from "next";
import Corkboard from "@/components/blog/Corkboard";
import { blogIndexMetadata, getBlogIndex } from "@/lib/blogs";

// Served at /blog in notebook mode (see proxy.ts).
export const metadata: Metadata = blogIndexMetadata;

export default function NotebookBlog() {
    return <Corkboard blogs={getBlogIndex()} />;
}
