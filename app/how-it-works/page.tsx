import type { Metadata } from "next";
import { DarkPage } from "@/components/DarkPage";
import { PageHero } from "@/components/PageHero";
import { Hl } from "@/components/home/Hl";
import { HowItWorksExplorer } from "@/components/how-it-works/HowItWorksExplorer";
import { pageMetadata } from "@/lib/seo";

/**
 * An illustrated explainer: four questions, then a node canvas that plays
 * one workflow for the visitor's business with time and cost against doing
 * it by hand. Nothing runs and nothing is sent; content lives in
 * lib/how-it-works. Replaces /automation-samples (301 in next.config.ts).
 */
export const metadata: Metadata = pageMetadata({
  title: "How AI automation works, step by step",
  description:
    "Answer four questions and watch an automation run for your business: each step, how long it takes and what it costs, next to doing it by hand.",
  path: "/how-it-works",
  eyebrow: "How it works",
});

export default function HowItWorksPage() {
  return (
    <DarkPage>
      <PageHero
        eyebrow="How it works"
        lines={[
          "Watch an automation",
          <>
            run on <Hl tone="magenta">your business.</Hl>
          </>,
        ]}
        lede="Four quick questions, then a real workflow plays out for you: every branch, retry and approval, with the time and cost next to doing it by hand. Sample data, not a live demo."
        aside={<HowItWorksExplorer />}
        split="lg:grid-cols-[0.8fr_1.2fr]"
      />
    </DarkPage>
  );
}
