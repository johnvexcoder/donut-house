import { Hero } from "@/components/home/Hero";
import { FlavorMarquee } from "@/components/home/FlavorMarquee";
import { CounterGrid } from "@/components/home/CounterGrid";
import { ProcessStory } from "@/components/home/ProcessStory";
import { Reviews } from "@/components/home/Reviews";
import { NightCta } from "@/components/home/NightCta";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FlavorMarquee />
      <CounterGrid />
      <ProcessStory />
      <Reviews />
      <NightCta />
    </>
  );
}
