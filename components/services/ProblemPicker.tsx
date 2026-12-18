"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardList,
  Clock,
  Gauge,
  Hourglass,
  Images,
  PhoneMissed,
  type LucideIcon,
} from "lucide-react";
import { motion, useInView } from "motion/react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Hl } from "@/components/home/Hl";
import { prefersReducedMotion } from "@/lib/pixels";
import { SWEEP_MS, sweep } from "@/lib/sweep";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CtaLink } from "@/components/CtaLink";
import { usd, type ProblemPackage, type Stat } from "@/content/packages";

export type ResolvedProof = {
  href: string;
  name: string;
  cover: string;
  metric: { value: string; label: string };
};

/** One drawn glyph per problem, so the rail scans by shape before words. */
const PROBLEM_ICON: Record<string, LucideIcon> = {
  "lead-engine": Hourglass,
  "ops-automation": ClipboardList,
  "starter-workflow": PhoneMissed,
  "fast-site": Gauge,
};

const COUNT_MS = 900;

/**
 * Counts 0 → value when `play` turns true. Renders the final value until
 * then (server HTML and no-JS included), and under reduced motion never
 * animates at all. Tabular numerals keep the digits from jittering while
 * they run.
 */
function CountUp({ stat, play, delay = 0 }: { stat: Stat; play: boolean; delay?: number }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const decimals = stat.decimals ?? 0;

  // Written straight to the node rather than through state: a 900ms
  // count would otherwise re-render the whole panel ~55 times.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!play || reduced) {
      node.textContent = stat.value.toFixed(decimals);
      return;
    }
    let raf = 0;
    const start = performance.now() + delay;
    node.textContent = (0).toFixed(decimals);
    const tick = (now: number) => {
      // rAF's timestamp can land a hair before `start`, so clamp at 0 too —
      // otherwise the first frame renders "-0.1".
      const p = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = (stat.value * eased).toFixed(decimals);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, reduced, stat.value, decimals, delay]);

  return (
    <span ref={ref} className="tabular-nums">
      {stat.value.toFixed(decimals)}
    </span>
  );
}

/** Seconds per unit, so a before and an after in different units compare. */
const SECONDS: Record<string, number> = { s: 1, min: 60, h: 3600, "h/week": 3600 };
const seconds = (s: Stat) => s.value * (SECONDS[s.unit] ?? 1);

/**
 * The before → after as a magnitude, not two boxes: the "before" bar fills
 * the track, then the "after" bar starts at the same length and collapses
 * to its true share, so the visitor watches the wait shrink. The ratio
 * reads off the top as "480× faster replies".
 *
 * Bars are clipped, not scaled, so their round ends never squash. The
 * resting (end) state is the default in the server HTML; the start state is
 * only armed on the client, and only when motion is allowed.
 */
function Meter({ pkg, play }: { pkg: ProblemPackage; play: boolean }) {
  const ba = pkg.beforeAfter;
  const reduced = useReducedMotion();
  const [armed, setArmed] = useState(false);
  useEffect(() => setArmed(true), []);

  if (ba.kind === "image") {
    return (
      <figure data-m="swap" className="[grid-area:meter]">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-line">
          <Image src={ba.src} alt={ba.alt} fill loading="lazy" sizes="(min-width: 1024px) 520px, 100vw" className="object-cover object-[50%_38%]" />
        </div>
        <figcaption className="mt-3 flex items-center gap-2 text-sm font-semibold text-ink">
          <span className="text-ink-soft">{ba.before}</span>
          <ArrowRight className="h-4 w-4 text-magenta" aria-hidden="true" />
          <span>{ba.after}</span>
        </figcaption>
      </figure>
    );
  }

  const ratio = seconds(ba.before) / seconds(ba.after);
  const times: Stat = { value: ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10, decimals: ratio >= 10 ? 0 : 1, unit: "×", label: ba.gain };
  // A floor keeps a 0.2% share visible as a bead rather than nothing.
  const share = Math.max(1 / ratio, 0.03);
  const state = armed && !reduced && !play ? "start" : "end";
  const fmt = (st: Stat) => st.value.toFixed(st.decimals ?? 0);

  return (
    <figure
      data-m="fade"
      data-state={state}
      className="pp-meter [grid-area:meter]"
      aria-label={`Target: ${fmt(ba.before)}${ba.before.unit} ${ba.before.label} today, ${fmt(ba.after)}${ba.after.unit} with ${pkg.name}`}
    >
      <div className="overflow-hidden rounded-2xl border border-line">
        {/* Today: the dim half. Muted numbers, a full grey bar. */}
        <div className="bg-black/20 px-4 pb-5 pt-4 sm:px-5 short:lg:pb-4 short:lg:pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-ink-soft">Today</span>
            <span className="text-sm text-ink-soft">
              <span className="font-avenir text-xl font-extrabold">
                {fmt(ba.before)}
                <span className="text-sm">{ba.before.unit}</span>
              </span>{" "}
              {ba.before.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-soft">{ba.today}</p>
          <div className="pp-track mt-3">
            <span data-bar="before" className="pp-bar pp-bar-before" style={{ clipPath: "inset(0 0 0 0 round 9999px)" }} />
          </div>
        </div>

        {/* The seam, carrying the ratio: what the switch is worth. */}
        <div className="relative h-px bg-line">
          <span className="pp-gain absolute left-4 top-1/2 z-10 flex -translate-y-1/2 items-baseline gap-1.5 rounded-full px-3 py-1 sm:left-5">
            <span className="font-avenir text-base font-extrabold leading-none text-white">
              <CountUp stat={times} play={play} delay={350} />×
            </span>
            <span className="text-xs font-semibold text-white/85">{ba.gain}</span>
          </span>
        </div>

        {/* With the package: the lit half. */}
        <div className="relative bg-[color-mix(in_srgb,var(--blue)_9%,transparent)] px-4 pb-4 pt-6 sm:px-5 short:lg:pb-3 short:lg:pt-5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-ink">With {pkg.name}</span>
            <span className="text-sm text-ink">
              <span className="font-avenir text-2xl font-extrabold text-[var(--blue-ink)]">
                {fmt(ba.after)}
                <span className="text-sm">{ba.after.unit}</span>
              </span>{" "}
              {ba.after.label}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-ink">{ba.outcome}</p>
          <div className="pp-track mt-3">
            <span data-bar="after" className="pp-bar pp-bar-after" style={{ clipPath: `inset(0 ${((1 - share) * 100).toFixed(2)}% 0 0 round 9999px)` }} />
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-xs text-ink-soft">Target for this package, not a client result.</figcaption>
    </figure>
  );
}

function ProofCard({ proof }: { proof: ResolvedProof }) {
  return (
    <Link
      href={proof.href}
      className="group flex items-center gap-4 rounded-2xl border border-line bg-white/[0.02] p-3 pr-4 transition-colors duration-300 hover:border-[var(--blue-ink)]"
    >
      <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-paper-2">
        <Image src={proof.cover} alt="" fill loading="lazy" sizes="64px" className="object-cover object-top" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-bold text-ink">{proof.name}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-soft">
          {proof.metric.label === "Lighthouse performance" ? (
            <Gauge className="ico-glyph h-3.5 w-3.5 text-[#0cce6b]" aria-hidden="true" />
          ) : (
            <Images className="ico-glyph h-3.5 w-3.5 text-[var(--blue-ink)]" aria-hidden="true" />
          )}
          <span className="font-bold text-ink">{proof.metric.value}</span> {proof.metric.label}
        </span>
      </span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
        aria-hidden="true"
      />
    </Link>
  );
}

function PackagePanel({
  pkg,
  proof,
  shown,
  leaving,
  play,
  tabId,
  panelId,
  level,
  panelRef,
}: {
  panelRef: (el: HTMLDivElement | null) => void;
  pkg: ProblemPackage;
  proof?: ResolvedProof;
  shown: boolean;
  /** Painted but inert: the outgoing package during a switch. */
  leaving: boolean;
  play: boolean;
  tabId: string;
  panelId: string;
  level: 2 | 3;
}) {
  // Headings step down from the section heading (h1 at the top of
  // /services, h2 on the homepage) so the outline never skips.
  const Title = level === 2 ? "h2" : "h3";
  const Sub = level === 2 ? "h3" : "h4";
  return (
    <div
      ref={panelRef}
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      // All panels share one grid cell, so the card is always as tall as the
      // tallest package and never changes size on a switch. The inactive
      // ones are invisible (out of the tab order and the accessibility
      // tree) and inert.
      aria-hidden={!shown}
      inert={!shown}
      style={{ gridArea: "1 / 1" }}
      className={`pp-panel isolate relative overflow-hidden bg-paper-2 p-5 sm:p-7 lg:px-9 lg:py-8 short:lg:px-8 short:lg:py-5 ${shown || leaving ? "visible" : "invisible"}`}
    >
      {/* Light pool behind the result: the brand's blue as light, not fill. */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-blue/20 blur-[120px]" />

      <div className="[grid-area:head]">
        <Title data-m="roll" className="text-balance text-2xl font-bold leading-[1.12] tracking-[-0.025em] text-ink sm:text-3xl lg:text-[2rem] short:lg:text-[1.75rem]">
          {pkg.headline}
        </Title>
        <p data-m="roll" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
          <span className="flex items-center gap-2 text-magenta">
            <span className="h-1.5 w-1.5 bg-magenta" aria-hidden="true" />
            {pkg.name} package
          </span>
          <span className="ico-host flex items-center gap-1.5 text-ink-soft">
            <Clock className="ico-glyph h-3.5 w-3.5 text-[var(--blue-ink)]" aria-hidden="true" />
            {pkg.timeline}
          </span>
        </p>
      </div>

      <Meter pkg={pkg} play={play} />

      <div className="[grid-area:list]">
        <Sub data-m="fade" className="text-sm font-semibold text-ink-soft">
          What you get
        </Sub>
        <ul className="mt-2.5 grid gap-x-5 gap-y-2 sm:grid-cols-2 short:lg:gap-y-1.5">
          {pkg.items.map((item) => (
            <li key={item} data-m="roll" className="ico-host flex items-start gap-2 text-[0.9375rem] leading-snug text-ink">
              <span className="ico-chip ico-chip--dark mt-px h-5 w-5"><Check className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" /></span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div data-m="fade" className="pp-cta [grid-area:cta]">
        <p className="text-ink-soft">
          From <span className="font-avenir text-2xl font-extrabold tracking-tight text-ink">{usd(pkg.priceFrom)}</span>
          <span> · upfront quote</span>
          {pkg.addOn && <span className="mt-0.5 block text-sm">{pkg.addOn}</span>}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 max-sm:[&>a:first-child]:w-full max-sm:[&>a:first-child]:justify-center">
          <CtaLink section="packages" cta="quote" params={{ package: pkg.slug }} />
          {/* Phones: the sticky bar already carries "Book a free audit call". */}
          <CtaLink section="packages" cta="book" variant="text" className="text-ink max-sm:hidden" />
        </div>
      </div>

      <div className="[grid-area:proof] self-center">
        {pkg.proofLink ? (
          <Link
            href={pkg.proofLink.href}
            data-m="swap"
            className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline decoration-line underline-offset-4 transition-colors duration-300 hover:decoration-[var(--blue-ink)]"
          >
            <span className="h-1.5 w-1.5 shrink-0 bg-magenta" aria-hidden="true" />
            {pkg.proofLink.text}
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
              aria-hidden="true"
            />
          </Link>
        ) : proof ? (
          <div data-m="swap">
            <ProofCard proof={proof} />
          </div>
        ) : (
          pkg.noProofNote && (
            <p data-m="swap" className="text-sm leading-relaxed text-ink-soft">
              {pkg.noProofNote}
            </p>
          )
        )}
      </div>
    </div>
  );
}

/**
 * Part 1 of the service finder. The problems are a WAI-ARIA tablist set in
 * one segmented rail — a stacked list on phones, 2×2 on tablets, four
 * across on desktop — so every problem is visible at once at every size.
 * Arrow keys, Home and End move between them and select as they go; a
 * single blue pill slides to the selection.
 *
 * The card is sized by its tallest package, so a switch never moves the
 * page. A sideways swipe across the card steps through the problems.
 * Reduced motion swaps instantly (the pill too, via the site's
 * MotionConfig).
 */
export function ProblemPicker({
  packages,
  proofs,
  firstSection = false,
}: {
  packages: ProblemPackage[];
  proofs: Record<string, ResolvedProof>;
  firstSection?: boolean;
}) {
  const [shown, setShown] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const dirRef = useRef<1 | -1>(1);
  const edgeRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelEls = useRef<(HTMLDivElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const seen = useInView(cardRef, { once: true, amount: 0.35 });

  // Runs after the swap commits and before it paints, so the first
  // painted frame is already the first frame of the morph.
  useLayoutEffect(() => {
    if (leaving === null) return;
    const out = panelEls.current[leaving];
    const into = panelEls.current[shown];
    const edge = edgeRef.current;
    if (!out || !into || !edge) return;
    out.style.zIndex = "1";
    into.style.zIndex = "2";
    const anims = sweep(out, into, edge, dirRef.current);
    let live = true;
    Promise.all(anims.map((a) => a.finished))
      .then(() => live && setLeaving(null))
      .catch(() => undefined);
    return () => {
      live = false;
      anims.forEach((a) => a.cancel());
      edge.hidden = true;
      out.style.zIndex = "";
      into.style.zIndex = "";
    };
  }, [shown, leaving]);

  const select = (i: number, focus = false) => {
    const next = (i + packages.length) % packages.length;
    if (focus) tabRefs.current[next]?.focus({ preventScroll: true });
    if (next === shown) return;
    dirRef.current = next > shown ? 1 : -1;
    setLeaving(prefersReducedMotion() ? null : shown);
    setShown(next);
  };

  // A horizontal swipe across the card steps to the next or previous
  // problem, the way a phone user expects a paged card to behave. Only a
  // clearly sideways flick counts; anything steeper is the page scrolling.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) select(shown + (dx < 0 ? 1 : -1));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: shown + 1,
      ArrowDown: shown + 1,
      ArrowLeft: shown - 1,
      ArrowUp: shown - 1,
      Home: 0,
      End: packages.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    select(keys[e.key], true);
  };

  return (
    <div className="home-shell">
      <SectionHeading
        as={firstSection ? "h1" : "h2"}
        eyebrow="Start with the problem"
        title={
          <>
            What’s <Hl tone="magenta">slowing</Hl> your <Hl tone="blue">business</Hl>?
          </>
        }
      />

      <div
        role="tablist"
        data-reveal="block"
        aria-label="Pick the problem closest to yours"
        onKeyDown={onKeyDown}
        className="grid-box mt-5 grid gap-1 rounded-[20px] p-1.5 sm:grid-cols-2 md:mt-7 lg:grid-cols-4 short:md:mt-5"
      >
        {packages.map((pkg, i) => {
          const isSelected = i === shown;
          const Icon = PROBLEM_ICON[pkg.slug];
          return (
            <button
              key={pkg.slug}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`problem-tab-${pkg.slug}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`problem-panel-${pkg.slug}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => select(i)}
              className={`group relative flex min-h-12 items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-left text-[0.9375rem] font-semibold leading-snug transition-[color,background-color,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue-ink)] active:scale-[0.985] lg:min-h-[4.25rem] lg:px-4 short:lg:min-h-12 short:lg:py-2 ${
                isSelected ? "text-white" : "text-ink-soft hover:bg-white/[0.04] hover:text-ink"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="problem-chip-pill"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[14px] bg-blue shadow-[0_10px_28px_-10px_rgba(44,75,255,0.8)]"
                  // Same curve and length as the panel sweep, so the pill
                  // and the card move as one shot.
                  transition={{ duration: SWEEP_MS / 1000, ease: [0.77, 0, 0.175, 1] }}
                />
              )}
              {Icon && (
                <span
                  aria-hidden="true"
                  className={`ico-chip ico-chip--dark h-8 w-8 ${isSelected ? "ico-chip--on" : ""}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              )}
              <span className="relative">{pkg.problem}</span>
            </button>
          );
        })}
      </div>

      <div
        ref={cardRef}
        data-reveal="block"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
        className="grid-box relative mt-3 grid touch-pan-y overflow-hidden rounded-[22px] md:rounded-[28px]"
      >
        {packages.map((pkg, i) => (
          <PackagePanel
            key={pkg.slug}
            panelRef={(el) => {
              panelEls.current[i] = el;
            }}
            pkg={pkg}
            proof={proofs[pkg.slug]}
            shown={i === shown}
            leaving={i === leaving}
            play={seen && i === shown}
            tabId={`problem-tab-${pkg.slug}`}
            panelId={`problem-panel-${pkg.slug}`}
            level={firstSection ? 2 : 3}
          />
        ))}
        <div ref={edgeRef} hidden aria-hidden="true" className="sweep-edge" />
        {/* Phones: where the swipe goes, and how far along it is. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-3 z-[4] flex justify-center gap-1.5 sm:hidden">
          {packages.map((pkg, i) => (
            <span key={pkg.slug} className={`h-1.5 transition-[width,background-color] duration-300 ${i === shown ? "w-5 bg-[var(--blue-ink)]" : "w-1.5 bg-white/20"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
