import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Metadata } from "next";

// The posts in public/*.md, newest first. Shared by both versions of the
// writing index: the sticky-note board (classic) and the notebook's page.
export interface BlogEntry {
    slug: string;
    title: string;
    // the short line: a subtitle when the post has one (its description is
    // written for search results)
    blurb: string;
    date: Date | null;
    // its own picture for the index, from the frontmatter
    cover: string | null;
}

export function getBlogIndex(): BlogEntry[] {
    const publicDir = path.join(process.cwd(), "public");
    return fs
        .readdirSync(publicDir)
        .filter((file) => file.endsWith(".md"))
        .map((file) => {
            const slug = file.replace(".md", "");
            const { data } = matter(fs.readFileSync(path.join(publicDir, file), "utf-8"));
            return {
                slug,
                title:
                    (data.title as string) ||
                    slug.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
                blurb: ((data.subtitle as string) || (data.description as string) || "").toLowerCase(),
                date: data.date ? new Date(data.date as string) : null,
                cover: (data.cover as string) || null,
            };
        })
        .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}

export const blogIndexMetadata: Metadata = {
    title: "writing",
    description: "notes on software, deep learning, and side projects.",
    alternates: { canonical: "/blog" },
    openGraph: {
        title: "writing by eason huang",
        description: "notes on software, deep learning, and side projects.",
        url: "/blog",
        type: "website",
    },
};
