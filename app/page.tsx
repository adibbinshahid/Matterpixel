import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { ProblemBento } from "@/components/home/ProblemBento";
import { FounderStrip } from "@/components/home/FounderStrip";
import { PixelSection } from "@/components/home/PixelSection";
import { HomeFaq } from "@/components/home/HomeFaq";
import { Ownership } from "@/components/home/Ownership";
import { ClosingCta } from "@/components/home/ClosingCta";
import { DriftGrid } from "@/components/home/DriftGrid";
import { StoryChapters, type Chapter } from "@/components/home/StoryChapters";
import { Process } from "@/components/Process";
import { EngagementModels } from "@/components/EngagementModels";
import { WhoWeWorkFor } from "@/components/WhoWeWorkFor";
import { WhiteLabel } from "@/components/WhiteLabel";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Matterpixel — AI Automation, Websites & Apps Studio",
  absoluteTitle: true,
  description:
    "We build AI-powered automations, websites and apps for service businesses. Upfront pricing. You own everything.",
  path: "/",
});

/** The homepage's story on a phone, in reading order: the problem, what you own,
 * the person who solves it, what it costs, how it runs,
 * whether it fits your business, the agency route, and the questions
 * left. Each anchor is an element inside that chapter's section. */
const CHAPTERS: Chapter[] = [
  { label: "The problem", anchor: '[aria-label="Start with the problem"]' },
  { label: "What you own", anchor: "#ownership-title" },
  { label: "The person", anchor: "#founder-strip-title" },
  { label: "The price", anchor: "#engagement-title" },
  { label: "The process", anchor: "#process-title" },
  { label: "Your industry", anchor: "#industries-title" },
  { label: "For agencies", anchor: "#white-label-title" },
  { label: "Questions", anchor: "#faq-title" },
];

export default function Home() {
  return (
    <div className="home relative">
      <DriftGrid />
      <StoryChapters chapters={CHAPTERS} />
      <Hero />
      <Stats />

      <PixelSection className="home-section pb-section overflow-hidden" label="Start with the problem">
        <ProblemBento />
      </PixelSection>
      <Ownership tone="light" />

      <FounderStrip />

      <EngagementModels />
      <Process />
      <WhoWeWorkFor />
      <WhiteLabel />
      <HomeFaq />
      <ClosingCta />
    </div>
  );
}
