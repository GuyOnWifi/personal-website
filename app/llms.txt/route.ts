import fs from "fs";
import path from "path";
import matter from "gray-matter";

export const dynamic = "force-static";

const SITE_URL = "https://easonhuang.dev";

/**
 * /llms.txt (https://llmstxt.org): a plain index of the posts for LLM crawlers
 * and agents. Each post's raw Markdown is already served from /public, so the
 * `.md` links point at the source the page is rendered from.
 */
export async function GET() {
    const publicDir = path.join(process.cwd(), "public");
    const posts = fs
        .readdirSync(publicDir)
        .filter((file) => file.endsWith(".md"))
        .map((file) => {
            const slug = file.replace(".md", "");
            const { data } = matter(fs.readFileSync(path.join(publicDir, file), "utf-8"));
            return {
                slug,
                title: (data.title as string) || slug.split("_").join(" "),
                description: (data.description as string) || "",
                date: data.date ? new Date(data.date as string) : new Date(0),
            };
        })
        .sort((a, b) => b.date.getTime() - a.date.getTime());

    const lines = [
        "# eason huang",
        "",
        "> cs at waterloo working on ml systems and inference. long-form worklogs on building things from scratch: llm inference engines, gpu and cpu matmul kernels, interpreters, neural nets.",
        "",
        "Every post below is also available as raw Markdown (the `.md` link).",
        "",
        "## Blog posts",
        "",
        ...posts.map(
            (p) =>
                `- [${p.title}](${SITE_URL}/blog/${p.slug}) ([markdown](${SITE_URL}/${p.slug}.md)): ${p.description}`
        ),
        "",
        "## Optional",
        "",
        `- [Home](${SITE_URL}/): about, experience and projects`,
        `- [RSS feed](${SITE_URL}/blog/feed.xml)`,
        "- [GitHub](https://github.com/guyonwifi)",
        "",
    ];

    return new Response(lines.join("\n"), {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
