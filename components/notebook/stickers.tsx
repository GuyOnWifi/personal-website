// The sticker booklet behind the notebook page (app/lab/notebook): one
// crowded sheet, stuck on overlapping. Sources and licences for every file in
// public/stickers are listed in public/stickers/CREDITS.md.
//
// Three kinds of sticker:
// - `art`: inline SVG (drawn shapes, or an official logo file via <image>).
//   The white die-cut border comes from the #nb-diecut filter, so the art
//   only needs its own shapes.
// - `photo`: a raster cut-out whose white border is baked into the file
//   (photos are cut with rembg and given a dilated-alpha border offline).

import type { ReactElement } from "react";
import { bikeDoodle, cactusDoodle, chrysanthemumDoodle, dandelionDoodle, snowflakeDoodle, strawberryDoodle, type ColorStroke } from "./sketch";

export interface Sticker {
    id: string;
    // accessible description of the picture
    label: string;
    // handwritten note that shows on hover
    caption: string;
    art?: () => ReactElement;
    // viewBox of the art, padded ~6 units so the border isn't clipped
    viewBox?: string;
    photo?: { src: string; w: number; h: number };
    // rendered width in px at desktop size (at a 30px rule)
    width: number;
    // degrees, as if stuck on by hand
    tilt: number;
    // centre on the sheet, in % of its width and height
    at: [number, number];
    // the same on a phone, where the sheet is narrow and tall
    atPhone: [number, number];
    // stacking order: later stickers were stuck on top
    z: number;
}

// Official marks and art, used as-is from their makers (public/stickers):
// excalidraw from the excalidraw repo's favicon (tile removed), obsidian from
// obsidian.md's gradient logo, neovim from neovim.io's mark, arch / nvidia from Simple Icons (CC0) in brand
// colours.

// Drawn for this page with rough.js (sketch.ts): the bike after the silver
// giant atx i ride; the strawberry, the cactus, the chrysanthemum, the
// snowflake and the dandelion in the same marker style.
function Drawn({ strokes }: { strokes: ColorStroke[] }) {
    return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((p, i) =>
                p.fill ? (
                    <path key={i} d={p.d} fill={p.fill} />
                ) : (
                    <path key={i} d={p.d} stroke={p.stroke} strokeWidth={p.w} />
                ),
            )}
        </g>
    );
}

const BIKE = bikeDoodle();
const Bike = () => <Drawn strokes={BIKE} />;
const STRAWBERRY = strawberryDoodle();
const Strawberry = () => <Drawn strokes={STRAWBERRY} />;
const CACTUS = cactusDoodle();
const Cactus = () => <Drawn strokes={CACTUS} />;
const CHRYSANTHEMUM = chrysanthemumDoodle();
const Chrysanthemum = () => <Drawn strokes={CHRYSANTHEMUM} />;
const SNOWFLAKE = snowflakeDoodle();
const Snowflake = () => <Drawn strokes={SNOWFLAKE} />;
const DANDELION = dandelionDoodle();
const Dandelion = () => <Drawn strokes={DANDELION} />;

function Arch() {
    return <image href="/stickers/archlinux.svg" x={0} y={0} width={24} height={24} />;
}

function Nvidia() {
    return <image href="/stickers/nvidia.svg" x={0} y={0} width={24} height={24} />;
}

function Excalidraw() {
    return <image href="/stickers/excalidraw.svg" x={0} y={0} width={107} height={101} />;
}

function Neovim() {
    return <image href="/stickers/neovim.svg" x={0} y={0} width={602} height={734} />;
}

function Obsidian() {
    return <image href="/stickers/obsidian.svg" x={0} y={0} width={512} height={512} />;
}

const THINGS: Omit<Sticker, "at" | "atPhone" | "z">[] = [
    {
        id: "bike",
        label: "a drawing of a silver giant hardtail mountain bike",
        caption: "my giant atx",
        art: Bike,
        viewBox: "-2 14 212 136",
        width: 340,
        tilt: -4,
    },
    {
        id: "tarot",
        label: "today's rider–waite tarot card",
        caption: "card of the day",
        // drawn fresh each day by TodaysCard (components/tarot/draw.ts)
        width: 140,
        tilt: 7,
    },
    {
        id: "goose",
        label: "a canada goose in flight, photo sticker",
        caption: "waterloo's real landlord",
        // Tom Koerner / USFWS, public domain (Wikimedia Commons)
        photo: { src: "/stickers/canada-goose.webp", w: 560, h: 426 },
        width: 250,
        tilt: -7,
    },
    {
        id: "strawberry",
        label: "a strawberry",
        caption: "the house fruit",
        art: Strawberry,
        viewBox: "6 0 108 120",
        width: 140,
        tilt: -10,
    },
    {
        id: "cactus",
        label: "a cactus",
        caption: "low maintenance",
        art: Cactus,
        viewBox: "4 6 106 128",
        width: 130,
        tilt: 6,
    },
    {
        id: "chrysanthemum",
        label: "a chrysanthemum",
        caption: "my favorite tea",
        art: Chrysanthemum,
        viewBox: "10 0 92 132",
        width: 136,
        tilt: -4,
    },
    {
        id: "snowflake",
        label: "a snowflake",
        caption: "favorite season",
        art: Snowflake,
        viewBox: "2 2 116 116",
        width: 110,
        tilt: 8,
    },
    {
        id: "dandelion",
        label: "a dandelion clock",
        caption: "freedom",
        art: Dandelion,
        viewBox: "8 0 108 132",
        width: 134,
        tilt: -6,
    },
];

const TOOLS: Omit<Sticker, "at" | "atPhone" | "z">[] = [
    {
        id: "arch",
        label: "the arch linux logo",
        caption: "i use arch, btw",
        art: Arch,
        viewBox: "-2.5 -2 29 28",
        width: 130,
        tilt: -6,
    },
    {
        id: "nvidia",
        label: "the nvidia logo",
        caption: "110% of cublas on this",
        art: Nvidia,
        viewBox: "-2.5 -2 29 28",
        width: 150,
        tilt: 5,
    },
    {
        id: "excalidraw",
        label: "the excalidraw logo",
        caption: "where every diagram starts",
        art: Excalidraw,
        viewBox: "4 -2 99 104",
        width: 140,
        tilt: -7,
    },
    {
        id: "obsidian",
        label: "the obsidian logo",
        caption: "second brain",
        art: Obsidian,
        viewBox: "60 -10 392 532",
        width: 112,
        tilt: 6,
    },
    {
        id: "neovim",
        label: "the neovim logo",
        caption: ":wq",
        art: Neovim,
        viewBox: "-40 -40 682 814",
        width: 104,
        tilt: -5,
    },
];

// where each one landed on the sheet
const PLACES: Record<string, [number, number, number]> = {
    excalidraw: [14, 13, 5],
    bike: [44, 22, 4],
    tarot: [81, 21, 6],
    strawberry: [18, 41, 7],
    goose: [58, 46, 8],
    dandelion: [14, 62, 9],
    cactus: [37, 63, 5],
    snowflake: [63, 64, 7],
    chrysanthemum: [87, 60, 9],
    arch: [17, 81, 6],
    neovim: [37, 87, 7],
    obsidian: [59, 81, 9],
    nvidia: [84, 81, 6],
};

// phones: a narrow, tall sheet, so the pile runs down the page in a zigzag
const PHONE: Record<string, [number, number]> = {
    excalidraw: [22, 7],
    tarot: [77, 11],
    bike: [38, 23],
    snowflake: [85, 30],
    strawberry: [19, 36],
    chrysanthemum: [70, 40],
    goose: [44, 50],
    dandelion: [19, 67],
    nvidia: [79, 62],
    cactus: [52, 71],
    arch: [19, 82],
    obsidian: [79, 80],
    neovim: [49, 90],
};

export const STICKERS: Sticker[] = [...THINGS, ...TOOLS].map((s) => {
    const [x, y, z] = PLACES[s.id];
    return { ...s, at: [x, y], atPhone: PHONE[s.id], z };
});
