import type { Metadata } from "next";
import Deck from "@/components/tarot/Deck";

export const metadata: Metadata = {
    title: "tarot deck",
    description:
        "All 78 cards of the 1909 Rider–Waite–Smith tarot, redrawn in marker and ballpoint, with what each one means upright and reversed.",
};

export default function TarotPage() {
    return (
        <div className="pt-4 pb-28">
            <h1 className="text-4xl font-bold">my tarot deck</h1>
            <p className="mt-3 max-w-prose text-foreground/70">
                the 1909 rider–waite–smith deck (pamela colman smith&apos;s art, public domain), redrawn in marker and
                ballpoint.
            </p>
            <Deck />
        </div>
    );
}
