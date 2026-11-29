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
        "compute team: profiling and speeding up tts inference. moved the vocoder to bf16 for 13% faster time-to-first-audio.",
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
        "built application portal for Canada's largest high school hackathon serving 400+ applicants.",
      icon: "/eurekahacks-logo.webp",
      link: "https://eurekahacks.ca",
      type: "job" as const,
    },
  ];

  const previousItems = [
    {
      title: "won",
      company: "Hack the North",
      icon: "/htn.svg",
      iconMono: true,
      link: "https://x.com/GuyOnWifi/status/2102046930188587292",
      description:
        "bricked: ai agents to turn natural language into lego designs (inbound vc interest)",
      type: "job" as const,
    },
    {
      title: "named",
      company: "Schulich Leader",
      icon: "/schulich.svg",
      link: "https://schulichleaders.com/nominees/?sq=Eason+Huang#students",
      description: "for computer engineering at uoft (declined)",
      type: "job" as const,
    },
    {
      title: "Co-founder & Technical Lead",
      company: "Factful",
      description:
        "developed LLM powered fact checking tool; scaled to 20k+ visits; declined $150k to continue high school; finalist a16z",
      icon: "/factful.png",
      link: "https://factful.io",
      type: "job" as const,
    },
    {
      title: "Built",
      company: "Heartwood",
      description:
        "open-source android dashboard for health connect; 2,400+ downloads on f-droid and github.",
      link: "https://github.com/GuyOnWifi/heartwood",
      type: "job" as const,
    },
    {
      title: "Top 100 worldwide in",
      company: "picoCTF 2025",
      description: "started my love for arch linux",
      icon: "/picoctf.svg",
      link: "https://picoctf.org",
      type: "job" as const,
    },
    {
      title: "Optimizing Matmul",
      company: "Writeup",
      description:
        "beat OpenBLAS by 3% on a Ryzen 9950X with AVX-512, cache tiling and multithreading.",
      link: "/blog/optimizing_matmul",
      type: "job" as const,
    },
    {
      title: "CUDA SGEMM on an RTX 3060",
      company: "Writeup",
      description:
        "0 → 110% of cuBLAS on a consumer card, and the ncu work it took.",
      link: "/blog/gpu_matmul",
      type: "job" as const,
    },
    {
      title: "Building an LLM Inference Engine",
      company: "Writeup",
      description:
        "vllm-style engine serving qwen3: continuous batching, paged kv cache and prefix caching for 2.1x throughput.",
      link: "/blog/llm_inference_engine",
      type: "job" as const,
    },
  ];

  return (
    <div className="py-2 pb-12">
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
