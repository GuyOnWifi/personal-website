import Hero from "@/components/Hero";
import ExperienceList from "@/components/ExperienceList";

export default function Home() {
  const currentItems = [
    {
      title: "CS @",
      company: "Waterloo",
      icon: "/waterloo.svg",
      link: "https://uwaterloo.ca",
      type: "job" as const,
    },
    {
      title: "Research Engineer @",
      company: "WAT.ai",
      description:
        "adaptive inference for tts models: teaching them to think hard only when they need to.",
      icon: "/watai.png",
      link: "https://watai.ca",
      type: "job" as const,
    },
  ];

  const buildingItems = [
    {
      title: "Full-Stack & AI/ML Developer",
      company: "Nokia",
      description: "multi-agent LLMs to automate 5G network management.",
      icon: "/nokia.svg",
      link: "https://nokia.com",
      type: "job" as const,
    },
    {
      title: "President & Full-Stack Developer",
      company: "EurekaHacks",
      description:
        "application portal for canada's largest high school hackathon (400+ applicants).",
      icon: "/eurekahacks-logo.webp",
      link: "https://eurekahacks.ca",
      type: "job" as const,
    },
  ];

  const previousItems = [
    {
      title: "Building an LLM Inference Engine",
      company: "Writeup",
      description: (
        <>
          vllm-style engine: 14x throughput, ~98% of vllm on an rtx 3060 (
          <a
            href="https://x.com/GuyOnWifi/status/2127794447152795796"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-foreground/30 underline-offset-2 hover:text-accent hover:decoration-accent transition-colors"
          >
            250k views
          </a>
          ).
        </>
      ),
      icon: "/qwen.svg",
      iconMono: true,
      link: "/blog/llm_inference_engine",
      type: "job" as const,
    },
    {
      title: "beat OpenBLAS by 3%",
      company: "Writeup",
      icon: "/amd.svg",
      iconMono: true,
      link: "/blog/optimizing_matmul",
      type: "job" as const,
    },
    {
      title: "0 → 110% of cuBLAS on an RTX 3060",
      company: "Writeup",
      icon: "/nvidia.svg",
      link: "/blog/gpu_matmul",
      type: "job" as const,
    },
    {
      title: "won",
      company: "Hack the North",
      icon: "/htn.svg",
      iconMono: true,
      link: "https://x.com/GuyOnWifi/status/2102046930188587292",
      after: "with ai agents",
      type: "job" as const,
    },
    {
      title: "named",
      company: "Schulich Leader",
      icon: "/schulich.svg",
      link: "https://schulichleaders.com/nominees/?sq=Eason+Huang#students",
      after: "for uoft (declined)",
      type: "job" as const,
    },
    {
      title: "Co-founder & Technical Lead",
      company: "Factful",
      description:
        "llm fact-checker; 20k+ visits, a16z finalist, declined $150k to finish high school.",
      icon: "/factful.png",
      link: "https://factful.io",
      type: "job" as const,
    },
  ];

  return (
    <div className="py-2 pb-2">
      <h1 className="sr-only">eason huang, software engineer</h1>
      <Hero />

      <div className="mt-3">
        <ExperienceList sectionTitle="currently:" items={currentItems} />

        <ExperienceList sectionTitle="recently:" items={buildingItems} />

        <ExperienceList
          sectionTitle="previously & projects:"
          items={previousItems}
        />
      </div>
    </div>
  );
}
