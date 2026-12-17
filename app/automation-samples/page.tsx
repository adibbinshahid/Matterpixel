import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DarkPage } from "@/components/DarkPage";
import { PageHero } from "@/components/PageHero";
import { CtaLink } from "@/components/CtaLink";
import { ClosingCta } from "@/components/home/ClosingCta";
import { pageMetadata } from "@/lib/seo";

/**
 * Placeholder until the live automation samples ship. Linked from
 * /services/ai-automation and the Automations card on /projects, so the
 * links land somewhere honest instead of a 404. Kept out of the index and
 * the sitemap until it holds the real samples.
 */
export const metadata: Metadata = pageMetadata({
  title: "Automation samples",
  description:
    "Live automation samples you can trigger yourself are on the way. Until then, book a free audit call and we will walk you through one.",
  path: "/automation-samples",
  eyebrow: "Automation samples",
  noindex: true,
});

export default function AutomationSamplesPage() {
  return (
    <DarkPage>
      <PageHero
        eyebrow="Automation samples"
        lines={["Live samples are on the way."]}
        lede="Soon you’ll be able to trigger our sample workflows yourself: an instant lead reply, a missed-call text-back, a document read into a spreadsheet. Until then, book a free audit call and we’ll show you one running."
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <CtaLink section="hero" cta="book" />
          <CtaLink section="hero" cta="quote" params={{ service: "ai-automation" }} variant="text" className="text-white" />
        </div>
        <Link
          href="/services/ai-automation"
          className="group mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors duration-300 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-1" />
          AI automation
        </Link>
      </PageHero>

      <ClosingCta service="ai-automation" />
    </DarkPage>
  );
}
