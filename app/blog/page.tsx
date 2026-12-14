import type { Metadata } from "next";
import NoteBoard from "@/components/blog/NoteBoard";
import { DRAWN_COVERS } from "@/components/blog/covers";
import { blogIndexMetadata, getBlogIndex } from "@/lib/blogs";

// The classic writing index. In notebook mode (the default) proxy.ts serves
// app/notebook/blog instead, at this same URL.
export const metadata: Metadata = blogIndexMetadata;

export default function BlogListPage() {
    const blogs = getBlogIndex();

    return (
        <div className="pt-4 pb-28">
            <h1 className="mb-10 text-4xl font-bold">writing</h1>

            {blogs.length > 0 ? (
                <NoteBoard
                    posts={blogs.map((b) => {
                        // the print taped to the note: a drawn cover, else the post's own picture
                        const Drawn = DRAWN_COVERS[b.slug];
                        return {
                            slug: b.slug,
                            title: b.title.toLowerCase(),
                            blurb: b.blurb,
                            date: b.date ? b.date.toISOString() : null,
                            cover: Drawn ? (
                                <Drawn />
                            ) : b.cover ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={b.cover} alt="" loading="lazy" decoding="async" />
                            ) : null,
                        };
                    })}
                />
            ) : (
                <p className="py-20 text-center opacity-50">no posts yet.</p>
            )}
        </div>
    );
}
