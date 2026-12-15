import { DRAWN_IDS, drawnSvg } from "@/components/notebook/drawnStickers";

// The booklet's drawn stickers as static files, built once at deploy.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
    return DRAWN_IDS.map((id) => ({ file: `${id}.svg` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
    const { file } = await params;
    const svg = drawnSvg(file.replace(/\.svg$/, ""));
    if (!svg) return new Response("not found", { status: 404 });
    return new Response(svg, {
        headers: {
            "Content-Type": "image/svg+xml",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        },
    });
}
