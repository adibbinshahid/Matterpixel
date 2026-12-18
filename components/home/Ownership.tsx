"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Check, DoorOpen, KeyRound, Receipt, ShieldCheck, type LucideIcon } from "lucide-react";
import { ownership } from "@/content/siteConfig";
import { PixelSection } from "@/components/home/PixelSection";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Hl } from "@/components/home/Hl";
import { prefersReducedMotion } from "@/lib/pixels";

/** One icon per point, in the order `ownership.points` lists them. Each
 * icon has its own gesture (.own-ico-0..3 in globals.css): the shield
 * seals, the key turns, the door swings, the receipt prints. */
const ICONS: LucideIcon[] = [ShieldCheck, KeyRound, DoorOpen, Receipt];

/**
 * Who owns the build, stated as four terms (each with a line of detail)
 * right after the packages, so the price a visitor just saw reads as a
 * one-off purchase, not a lease.
 *
 * The one idea: "The keys change hands." On arrival a handover rail draws
 * left to right across the cards (desktop); as it reaches each card the
 * card lands, its icon does its gesture and its owner tag flips from
 * Matterpixel to You. Under the pointer a card tilts toward it and a
 * light follows the cursor around its edge.
 *
 * The server HTML is the finished state (every tag reads You): staging
 * happens in script, only when the cards are still below the fold, and
 * never under reduced motion. Phones get the flip without the stagger.
 * Also rendered on /services/ai-automation, so it carries no page copy.
 */
export function Ownership({
  className = "home-section",
  tone = "dark",
}: {
  className?: string;
  /** The ground: light on the homepage, where it holds the slot the
   * concept builds used; dark wherever else it is dropped in. */
  tone?: "dark" | "light";
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const at = ownership.heading.indexOf(ownership.highlight);

  useEffect(() => {
    const list = listRef.current;
    if (!list || prefersReducedMotion()) return;
    if (list.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    const items = [...list.querySelectorAll<HTMLElement>("[data-own-item]")];
    // Desktop: the four cards share a row, so they hand over together,
    // paced by the rail (--d), not by when each one crosses the line.
    const row = window.matchMedia("(min-width: 1024px)").matches;
    const own = (el: HTMLElement) => {
      el.dataset.owned = "";
      io.unobserve(el);
    };
    list.dataset.stage = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          own(e.target as HTMLElement);
          if (row && e.target === list) items.forEach(own);
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    [list, ...items].forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <PixelSection tone={tone} className={className} labelledBy="ownership-title">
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

        <div ref={listRef} className="own-list mt-6 md:mt-8">
          {/* The handover rail: desktop only, where the four cards share a row. */}
          <div aria-hidden="true" className="own-rail mb-4 hidden grid-cols-4 gap-4 lg:grid">
            <span className="own-rail-line" />
            {ownership.points.map((point, i) => (
              <span key={point.title} className="own-node" style={{ "--i": i } as CSSProperties} />
            ))}
          </div>

          <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-4">
            {ownership.points.map((point, i) => {
              const Icon = ICONS[i] ?? ShieldCheck;
              return (
                <li
                  key={point.title}
                  data-own-item=""
                  className="own-item ico-host"
                  style={{ "--i": i } as CSSProperties}
                >
                  <OwnCard index={i}>
                    <span className="flex items-start justify-between">
                      <span className="own-badge ico-chip h-9 w-9 sm:h-10 sm:w-10 lg:h-12 lg:w-12">
                        <Icon className={`own-ico own-ico-${i} h-[18px] w-[18px] lg:h-5 lg:w-5`} aria-hidden="true" />
                      </span>
                      <span aria-hidden="true" className="own-num text-xs font-medium tabular-nums tracking-[0.14em] text-ink-soft">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </span>
                    <span className="flex flex-col gap-1.5 sm:gap-2">
                      <span className="text-[0.9375rem] font-semibold leading-snug text-ink sm:text-base lg:text-lg">{point.title}</span>
                      <span className="text-[0.8125rem] leading-snug text-ink-soft sm:text-[0.9375rem] sm:leading-relaxed">{point.detail}</span>
                    </span>
                    <span className="own-tag mt-auto">
                      <span className="own-tag-label">Owner</span>
                      <span className="own-flip">
                        <span className="own-flip-from" aria-hidden="true">
                          Matterpixel
                        </span>
                        <span className="own-flip-to">
                          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                          You
                        </span>
                      </span>
                    </span>
                  </OwnCard>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft md:mt-8">
          {ownership.note}{" "}
          <br className="sm:hidden" />
          <Link
            href={ownership.noteLink.href}
            className="font-semibold underline underline-offset-4 transition-colors hover:text-ink"
          >
            {ownership.noteLink.label}
          </Link>
        </p>
      </div>
    </PixelSection>
  );
}

/** The card face: tilts toward the pointer and carries the cursor light
 * (--mx/--my, --rx/--ry read by .own-card in globals.css). Fine pointers
 * only; touch never sets the vars, so the card stays flat. */
function OwnCard({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--ry", `${(x - 0.5) * 7}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      data-card={index}
      className="own-card grid-box relative flex h-full flex-col gap-3 rounded-[18px] p-3.5 sm:gap-4 sm:rounded-[20px] sm:p-5 lg:gap-5 lg:p-6"
    >
      <span aria-hidden="true" className="own-glow" />
      {children}
    </div>
  );
}
