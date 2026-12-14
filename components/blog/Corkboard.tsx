import IndexTabs from "@/components/notebook/IndexTabs";
import ThemeDoodle from "@/components/notebook/ThemeDoodle";
import nb from "@/components/notebook/notebook.module.css";
import NoteBoard from "./NoteBoard";
import { DRAWN_COVERS } from "./covers";
import type { BlogEntry } from "@/lib/blogs";
import styles from "./corkboard.module.css";

// The writing index in notebook mode: a corkboard on the same desk as the
// pad, one sticky note pinned up per post. It grows down the page as posts
// are added (a notebook page would have to paginate).
export default function Corkboard({ blogs }: { blogs: BlogEntry[] }) {
    const posts = blogs.map((b) => {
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
    });

    return (
        // on the desk, the site's own header and footer step aside (notebook.module.css)
        <div className={`${nb.desk} ${styles.desk}`}>
            {/* pointing at a note brings its piece out on the desk, as on the pad */}
            <div className={styles.frame} data-desk-piece="board">
                <IndexTabs current="blogs" />
                <div className={styles.board}>
                    <ThemeDoodle />
                    <h1 className={styles.card}>writing</h1>
                    {posts.length > 0 ? (
                        <NoteBoard posts={posts} variant="pin" />
                    ) : (
                        <p className={styles.empty}>nothing pinned up yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
