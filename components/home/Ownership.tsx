import { DoorOpen, KeyRound, Receipt, ShieldCheck, type LucideIcon } from "lucide-react";
import { ownership } from "@/content/siteConfig";
import { PixelSection } from "@/components/home/PixelSection";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Hl } from "@/components/home/Hl";

/** One icon per point, in the order `ownership.points` lists them. */
const ICONS: LucideIcon[] = [ShieldCheck, KeyRound, DoorOpen, Receipt];

/**
 * Who owns the build, stated as four terms right after the packages, so
 * the price a visitor just saw reads as a one-off purchase, not a lease.
 * Built from the homepage's own pieces (section heading, grid boxes); also
 * rendered on /services/ai-automation, so it carries no page-specific copy.
 */
export function Ownership({ className = "home-section" }: { className?: string }) {
  const at = ownership.heading.indexOf(ownership.highlight);
  return (
    <PixelSection className={className} labelledBy="ownership-title">
      <div className="home-shell">
        <SectionHeading
          id="ownership-title"
          eyebrow={ownership.eyebrow}
          title={
            at < 0 ? (
              ownership.heading
            ) : (
              <>
                {ownership.heading.slice(0, at)}
                <Hl tone="magenta">{ownership.highlight}</Hl>
                {ownership.heading.slice(at + ownership.highlight.length)}
              </>
            )
          }
        />
        <ul className="mt-6 grid grid-cols-2 gap-3 md:mt-8 lg:grid-cols-4 lg:gap-4">
          {ownership.points.map((point, i) => {
            const Icon = ICONS[i] ?? ShieldCheck;
            return (
              <li
                key={point}
                data-reveal="block"
                className="grid-box flex flex-col gap-3 rounded-[20px] p-4 sm:p-5 lg:gap-4 lg:p-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue/20 text-[var(--blue-ink)] lg:h-10 lg:w-10">
                  <Icon className="h-4 w-4 lg:h-5 lg:w-5" aria-hidden="true" />
                </span>
                <span className="text-[0.9375rem] font-semibold leading-snug text-ink sm:text-base lg:text-lg">{point}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </PixelSection>
  );
}
