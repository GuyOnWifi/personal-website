import type { NotebookSection } from "@/components/notebook/Notebook";

// The about page of the notebook. Content mirrors the item arrays in app/page.tsx.
const currently: NotebookSection = {
    heading: "currently:",
    marker: "yellow",
    items: [
        {
            title: "CS @",
            company: "Waterloo",
            doodle: "waterloo",
            icon: "/waterloo.svg",
            link: "https://uwaterloo.ca",
        },
        {
            title: "Research Engineer @",
            company: "WAT.ai",
            description:
                "adaptive inference for tts models: teaching them to think hard only when they need to.",
            doodle: "watai",
            icon: "/watai.png",
            link: "https://watai.ca",
        },
    ],
};

const recently: NotebookSection = {
    heading: "recently:",
    marker: "green",
    items: [
        {
            title: "Full-Stack & AI/ML Developer",
            company: "Nokia",
            description: "multi-agent LLMs to automate 5G network management.",
            doodle: "nokia",
            icon: "/nokia.svg",
            link: "https://nokia.com",
        },
        {
            title: "President & Full-Stack Developer",
            company: "EurekaHacks",
            description:
                "application portal for canada's largest high school hackathon (400+ applicants).",
            doodle: "eurekahacks",
            icon: "/eurekahacks-logo.webp",
            link: "https://eurekahacks.ca",
        },
    ],
};

const previously: NotebookSection = {
    heading: "previously & projects:",
    marker: "pink",
    items: [
        {
            title: "Building an LLM Inference Engine",
            company: "Writeup",
            description:
                "vllm-style engine: 14x throughput, ~98% of vllm on an rtx 3060 (250k views).",
            descLink: { text: "250k views", href: "https://x.com/GuyOnWifi/status/2127794447152795796" },
            doodle: "qwen",
            icon: "/qwen.svg",
            iconMono: true,
            link: "/blog/llm_inference_engine",
        },
        {
            title: "beat OpenBLAS by 3%",
            company: "Writeup",
            doodle: "amd",
            icon: "/amd.svg",
            iconMono: true,
            link: "/blog/optimizing_matmul",
        },
        {
            title: "0 → 110% of cuBLAS on an RTX 3060",
            company: "Writeup",
            doodle: "nvidia",
            icon: "/nvidia.svg",
            link: "/blog/gpu_matmul",
        },
        {
            title: "won",
            company: "Hack the North",
            doodle: "htn",
            icon: "/htn.svg",
            iconMono: true,
            link: "https://x.com/GuyOnWifi/status/2102046930188587292",
            after: "with ai agents",
        },
        {
            title: "named",
            company: "Schulich Leader",
            doodle: "schulich",
            icon: "/schulich.svg",
            link: "https://schulichleaders.com/nominees/?sq=Eason+Huang#students",
            after: "for uoft (declined)",
        },
        {
            title: "Co-founder & Technical Lead",
            company: "Factful",
            description:
                "llm fact-checker; 20k+ visits, a16z finalist, declined $150k to finish high school.",
            doodle: "factful",
            icon: "/factful.png",
            link: "https://factful.io",
        },
    ],
};

export const ABOUT_SECTIONS = [currently, recently, previously];
