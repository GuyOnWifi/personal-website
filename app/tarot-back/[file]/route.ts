import { BACK_LAYERS, tarotBackSvg, type BackLayer } from "@/components/tarot/backArt";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
    return BACK_LAYERS.map((l) => ({ file: `${l}.svg` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
    const { file } = await params;
    const svg = tarotBackSvg(file.replace(/\.svg$/, "") as BackLayer);
    return new Response(svg, {
        headers: {
            "Content-Type": "image/svg+xml",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        },
    });
}
