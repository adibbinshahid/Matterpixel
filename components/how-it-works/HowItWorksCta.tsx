"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ctaHref, ctas, type CtaKind } from "@/content/siteConfig";
import { sourceFor, trackEvent } from "@/lib/analytics";
import { config } from "@/lib/how-it-works/config";
import { channels, industries, problems } from "@/lib/how-it-works/data";
import type { Answers } from "@/lib/how-it-works/engine";

/**
 * Links into /contact that carry the wizard's answers (ids and a number
 * only, never anything personal). The quote form already reads `details`
 * and `service`, so the answers land in the brief; the raw ids ride along
 * for whoever reads the link.
 */
function useAnswerLinks(a: Answers, section: string) {
  const src = sourceFor(usePathname(), section);
  const industry = industries.find((i) => i.id === a.industry)?.label;
  const problem = problems.find((p) => p.id === a.problem)?.label;
  const chans = a.channels.map((c) => channels.find((x) => x.id === c)?.label).filter(Boolean).join(", ");
  const base = {
    industry: a.industry,
    problem: a.problem,
    channels: a.channels.join(","),
    volume: String(a.volume),
    src,
  };
  const details = `From the How it works page: ${industry}. Wants help with: ${problem}. Channels: ${chans}. About ${a.volume} a week.`;
  return {
    src,
    book: ctaHref("book", base),
    quote: ctaHref("quote", { ...base, service: "ai-automation", details }),
  };
}

function track(cta: CtaKind, src: string) {
  trackEvent("cta_click", { cta, src });
}

export function HowItWorksCta({ answers, business }: { answers: Answers; business: string }) {
  const links = useAnswerLinks(answers, "flow-cta");
  return (
    <section
      aria-labelledby="hiw-cta"
      className="flex h-full flex-col justify-between gap-2 rounded-[1.25rem] border border-magenta/35 bg-paper-2/80 p-3"
    >
      <div>
        <h2 id="hiw-cta" className="text-[15px] font-bold leading-tight text-white">
          Want this running in your {business}?
        </h2>
        <p className="mt-0.5 text-[11px] leading-snug text-ink-soft xl:hidden min-[1400px]:block">Free call, upfront price, built in accounts you own.</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Link
          href={links.book}
          className="btn-brand group !min-h-10 justify-center !px-4 !py-2 !text-sm"
          onClick={() => track("book", links.src)}
        >
          {ctas.book.label}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </Link>
        <Link
          href={links.quote}
          className="inline-flex min-h-9 items-center justify-center rounded-full border border-line text-sm font-semibold text-white transition-colors hover:border-white/30"
          onClick={() => track("quote", links.src)}
        >
          {ctas.quote.label}
        </Link>
      </div>
      <p className="text-[10.5px] leading-snug text-ink-soft">
        See a real one:{" "}
        {config.chatbotHref && (
          <>
            <a href={config.chatbotHref} className="font-semibold text-white underline underline-offset-2">
              chat with our bot
            </a>{" "}
            or{" "}
          </>
        )}
        <Link href="/contact?tab=inquiry" className="font-semibold text-white underline underline-offset-2">
          send our contact form
        </Link>
        , you will get an instant reply.
      </p>
    </section>
  );
}
