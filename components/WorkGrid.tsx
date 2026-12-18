"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, type Variants } from "motion/react";
import { ArrowRight, ArrowUpRight, Bot, FileText, Images, MousePointerClick, Play, Sparkles, Workflow, Zap } from "lucide-react";
import { LighthouseScores } from "@/components/LighthouseScores";
import { SpecStrip } from "@/components/ProjectMedia";
/* Type-only, so none of the project content follows this import into the
   client bundle — the cards and the lane labels both arrive as props. */
import type { WorkCard, WorkLane } from "@/content/projects";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { EASE, cn } from "@/lib/utils";

type Filter = WorkLane | "all";

type Lane = { id: WorkLane; label: string; empty: string };

/**
 * The whole result set animates as one keyed lane, driven from the parent
 * rather than per-card.
 *
 * Two earlier approaches both glitched on a filter switch and are worth
 * naming so they don't come back:
 *
 *  - `layout` on each card under `AnimatePresence mode="popLayout"`. Pop
 *    layout takes the exiting node out of flow, so layout projection
 *    measured every entering card against the *outgoing* lane's geometry —
 *    switching in from the empty state flung the cards in from wherever
 *    that centred notice had been sitting.
 *  - `whileInView` for the entry. On a filter switch the cards mount
 *    already on screen, so the reveal waited a frame or two on an
 *    IntersectionObserver callback that had nothing to observe — which read
 *    as the grid freezing before it appeared.
 *
 * So: no layout projection, no observer in the switch path. `mode="wait"`
 * lets the old lane clear before the new one builds, which keeps the two
 * sets from ever overlapping mid-flight.
 */
const laneVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease: EASE } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

/** Reduced motion keeps the cross-fade legible but strips travel and
 * stagger, so a switch is a single instant swap. */
const reducedLaneVariants: Variants = {
  hidden: {},
  visible: {},
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

const reducedCardVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.12 } },
};

/**
 * What sits in the card's well.
 *
 * A website is a screenshot and stays one. A film is a film: the card holds
 * its poster frame at rest and plays the lead cut on hover, muted and
 * looping, so a lane of AI video is a lane of stills until a pointer picks
 * one out. Autoplaying six clips in a grid is six decoders, a scroll that
 * drops frames, and six loops at six different points — noise, not work.
 *
 * It borrows the website card's own classes (`.project-card-shot`, and the
 * veil and rake below it) rather than the richer `.media-tile` cascade used
 * on the case study. At grid scale every card should light up the same way
 * whatever is inside it; the medium changes the content, not the choreography.
 *
 * `preload="none"` is load-bearing — without it every clip in the lane is
 * fetched on mount to display a poster the browser already has.
 */
function CardWell({ project, index }: { project: WorkCard; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lead = project.leadVideo;

  const play = useCallback(() => {
    /* Swallowed: play() rejects on a backgrounded tab or a busy decoder, and
       a fast pointer sweep across the grid would otherwise log one unhandled
       rejection per card it crossed. */
    void videoRef.current?.play().catch(() => {});
  }, []);
  const stop = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  }, []);

  if (project.medium === "automation") return <AutomationWell />;

  if (!lead) {
    return (
      <Image
        src={project.cover}
        alt={project.medium === "website" ? `${project.name} homepage` : `${project.name} — lead frame`}
        fill
        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
        className="project-card-shot origin-top object-cover object-top will-change-[scale]"
        priority={index < 3}
      />
    );
  }

  return (
    <>
      <video
        ref={videoRef}
        src={lead.src}
        poster={lead.poster ?? project.cover}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${project.name} — ${lead.caption}`}
        onMouseEnter={play}
        onMouseLeave={stop}
        className="project-card-shot h-full w-full origin-top object-cover object-top will-change-[scale]"
      />
      {/* Says "this moves" before anyone hovers to find out — the only cue a
          poster frame cannot give on its own. */}
      <span className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[rgba(15,15,19,0.72)] px-2.5 py-1 font-mono text-xs tracking-tight text-[#f5f3ee] backdrop-blur-sm">
        <Play className="h-3 w-3" aria-hidden="true" />
        {lead.duration ?? "film"}
      </span>
    </>
  );
}

/** The automation card has no screenshot to show, so its well draws the
 * thing itself: three steps of a workflow on the same paper ground the
 * captures sit on, joined by one rule. Static at rest; it takes the card's
 * shared push-in on hover like every other well. */
const AUTOMATION_STEPS = [
  { icon: Zap, label: "Trigger" },
  { icon: Bot, label: "AI step" },
  { icon: Workflow, label: "Action" },
] as const;

function AutomationWell() {
  return (
    <div className="project-card-shot absolute inset-0 flex origin-top items-center justify-center bg-[radial-gradient(circle_at_1px_1px,rgba(22,22,28,0.09)_1px,transparent_0)] [background-size:18px_18px] will-change-[scale]">
      <ol className="relative flex items-center gap-3 sm:gap-4" aria-label="Trigger, AI step, action">
        <span aria-hidden="true" className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-[var(--accent)] opacity-40" />
        {AUTOMATION_STEPS.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="ico-host relative flex flex-col items-center gap-2 rounded-[0.875rem] border border-line bg-paper px-3.5 py-3 shadow-[0_6px_18px_-10px_rgba(22,22,28,0.35)]"
          >
            <Icon className="ico-glyph h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span className="font-mono text-[11px] tracking-tight text-ink-soft">{label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * One project as a grid card: framed screenshot, sector, name, one line of
 * copy, the four Lighthouse scores as a 2x2 block beside that copy, and two
 * actions under a rule.
 *
 * The copy and the scores run as two columns rather than stacked, which is
 * the whole shape of the card: the sentence says what the build is, the
 * block beside it says how it measured, and the visitor reads both in one
 * pass instead of scrolling one past the other. Stacking put ~120px of
 * gauges between the name and the actions and made every card a column of
 * unrelated strips.
 *
 * No browser chrome around the screenshot. The address bar earns its place
 * on the case study, where it sits under a live URL the visitor is about to
 * click; at grid scale it added a dark 40px band above every capture and
 * four hostnames in 11px mono that nobody reads, and it made the card's
 * lightest element its heaviest one.
 *
 * HOVER — one cascade, not six tricks. The card is a light box and the
 * pointer is what switches it on, so the beats run in the order light would
 * actually reach things, each one handing off to the next:
 *
 *   0ms     the card lifts 7px and blooms a shadow in its OWN accent — the
 *           same hue as its sector label, so the lit card is lit in its
 *           colour rather than in a generic blue that belongs to no build
 *   0ms     the resting veil over the capture clears (500ms)
 *   0ms     the capture pushes in ~4.5% from its top edge, over 900ms — the
 *           slowest thing on the card, so it is still settling when
 *           everything else has arrived
 *   120ms   a specular rake sweeps across the capture, one pass, 1s
 *   60ms    the rule draws under the name, left to right
 *   90ms +  the four score boxes lift and take their band colour, 60ms
 *   60ms ea apart (see LighthouseScores) — the last beat, and the one that
 *           makes the whole move read as the audit lighting up
 *
 * Everything animates transform, opacity, colour or shadow only; nothing in
 * the cascade touches layout, so four cards' worth of it composites without
 * a reflow even while the grid is easing its own height on a filter switch.
 *
 * The zoom scales from `origin-top`, which matters: the crop the visitor was
 * reading stays the crop under their cursor, only closer. That is the whole
 * difference from the hover *pan* this card used to have — object-position
 * travelling top->bottom across a tall full-page capture, which swapped the
 * frame to an unrecognisable mid-page slice at the exact moment they
 * reached for it. Panning is gone for good; pushing in is not panning.
 *
 * Scroll parallax on the screenshot is also deliberately absent: drift
 * loosens a tight grid, where the cards need one firm baseline.
 */
function ProjectCard({ project, index, reduced }: { project: WorkCard; index: number; reduced: boolean }) {
  return (
    <motion.article
      variants={reduced ? reducedCardVariants : cardVariants}
      /* Published as a variable rather than applied directly because the
         accent has to reach a border colour, a shadow colour and a gradient
         — all of them hover states, none of them settable inline. */
      style={
        {
          "--accent": project.accent === "magenta" ? "var(--magenta)" : "var(--blue)",
        } as React.CSSProperties
      }
      className={cn(
        "project-card grid-box group relative flex w-full flex-col rounded-[1.25rem] p-3 will-change-[translate]",
        "sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]",
      )}
    >
      <div className="relative aspect-[16/11] overflow-hidden rounded-[0.875rem] bg-paper-2">
        <CardWell project={project} index={index} />
        {/* Resting veil. A hair of ink over the capture keeps the four
            screenshots reading as one set at grid scale — they are four
            different sites with four different palettes — and clearing it
            on hover is what makes the hovered card look lit rather than
            merely moved. */}
        <div
          aria-hidden="true"
          className="project-card-veil pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(22,22,28,0.16)] via-[rgba(22,22,28,0.04)] to-transparent"
        />
        {/* Specular rake — a single pass of light across the capture, the
            way a sheet of glass catches a lamp when you lean towards it.
            The bar lives off the left edge at rest, so there is nothing to
            fade in or out; `duration-0` at rest is what makes the return
            trip free, since an un-hover snaps it back to a position the
            well already clips. That is the whole reason this is a slide and
            not the usual opacity pulse: a pulse has to animate in BOTH
            directions and the reverse sweep always reads as a mistake. */}
        <div
          aria-hidden="true"
          className="project-card-rake pointer-events-none absolute -inset-y-1/2 left-[-45%] w-[38%] rotate-[18deg] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.34),transparent)] blur-[3px] will-change-[translate] motion-reduce:hidden"
        />
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-0.5 pt-5">
        {/* Two columns only at lg, where the grid's three-across card is
            ~440px and both halves have room. Below that the card is 260-360px
            wide, and holding the split there gave a ~150px score block beside
            a ~130px sentence — the summary ran seven lines and "L'Cinco
            Pizza" broke across two. So the block drops under the copy and
            spans the card. */}
        <div className="flex flex-1 flex-col items-start gap-4 lg:flex-row">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase leading-none tracking-[0.1em] text-[var(--accent)]">
              {project.sector}
              {project.medium === "website" && " · Concept build"}
            </p>

            {/* Underline wipes in from the left on hover — see
                .project-card-rule in globals.css for how, and why the whole
                cascade lives there rather than in hover utilities here.
                `w-fit` keeps the rule the width of the name, and it paints
                in the accent so it matches the label above it and the glow
                under the card. */}
            <h3 className="project-card-rule mt-2.5 w-fit pb-0.5 text-xl font-bold tracking-tight text-ink">
              {project.name}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{project.oneLiner}</p>
            {project.tags && project.tags.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.tags.map((t) => (
                  <li
                    key={t}
                    className="rounded-full border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] px-2.5 py-1 text-xs font-semibold leading-none text-[var(--accent)]"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* The card's real argument, and the reason all four categories
              show — including a build's weakest: showing the short one is
              what makes the hundreds credible, and naming each category in
              full is what makes them checkable. Fixed width at lg so the
              four boxes stay square-ish and every card's block lines up
              across the row regardless of how long its summary runs. */}
          {project.medium === "automation" ? null : project.lighthouse ? (
            <LighthouseScores
              scores={project.lighthouse}
              size="sm"
              className="w-full lg:w-[11rem] lg:shrink-0"
            />
          ) : (
            /* Same 2x2, same width, same hover beat — see SpecStrip. What
               changes is what a number can honestly be: a Lighthouse score
               is reproducible by the visitor, a shot count is only
               reproducible by us, so these are stated as delivery facts and
               never dressed up as an audit. */
            <SpecStrip specs={project.specs ?? []} className="w-full lg:w-[11rem] lg:shrink-0" />
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-1">
          {/* Stretched link: the whole card is the case-study target, which
              leaves the live-site pill as the only other hit area — hence
              the z-10, which lifts it back above that ::after overlay. */}
          <Link
            href={project.href ?? `/projects/${project.slug}`}
            className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-ink transition-colors duration-300 after:absolute after:inset-0 after:content-[''] group-hover:text-blue"
          >
            {project.href ? (
              <MousePointerClick className="ico-glyph h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <FileText className="ico-glyph h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            {project.hrefLabel ?? "Case study"}
            <ArrowRight className="project-card-arrow h-4 w-4" />
          </Link>
          {project.liveDemoUrl ? (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline btn-sm group/live relative z-10 min-h-11"
            >
              Live site
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-[var(--ease-site)] group-hover/live:translate-x-0.5 group-hover/live:-translate-y-0.5" />
            </a>
          ) : project.medium === "automation" ? null : (
            /* Deliberately not a link. A media project's only destination is
               the case study the whole card already points at, and a second
               button going to the same place is a decision the visitor has
               to make twice. This states the size of the set instead — the
               one thing the card cannot show. */
            <span className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold text-ink-soft">
              <Images className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {project.mediaCount} {project.medium === "ai-video" ? "cuts" : "stills"}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/** Honest state for a filter that has nothing published yet — says what is
 * coming and where to read about the discipline meanwhile, rather than
 * rendering an empty grid or hiding the tab. */
function EmptyLane({ lane, reduced }: { lane?: Lane; reduced: boolean }) {
  if (!lane) return null;
  return (
    <motion.div
      variants={reduced ? reducedCardVariants : cardVariants}
      className="ico-host card mx-auto max-w-2xl text-center"
    >
      <span className="ico-chip mx-auto !grid h-12 w-12"><Sparkles className="h-6 w-6" aria-hidden="true" /></span>
      <p className="mt-4 text-h3 text-ink">{lane.label} — publishing soon</p>
      <p className="mx-auto mt-3 max-w-lg leading-relaxed text-ink-soft">{lane.empty}</p>
      <Link
        href="/services"
        className="group mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue transition-transform duration-300 hover:scale-105"
      >
        See the services
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </motion.div>
  );
}

export function WorkGrid({ cards, lanes }: { cards: WorkCard[]; lanes: Lane[] }) {
  const reduced = useReducedMotion();
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...lanes.map((l) => ({ id: l.id as Filter, label: l.label })),
  ];
  /** All, now that the AI lanes carry most of the work. This used to open on
   * Websites, back when the other two lanes were empty and landing on them
   * would have shown a visitor a notice instead of a portfolio. With every
   * lane published, opening on Websites would hide two thirds of the shelf
   * behind a tab — so the wide view is the default and the lanes are the
   * filter, which is the way round a filter is supposed to work. */
  const [active, setActive] = useState<Filter>("all");
  const visible = active === "all" ? cards : cards.filter((p) => p.medium === active);

  /** Live height of whatever lane is currently mounted. A ResizeObserver
   * rather than a measurement keyed off `active`: under `mode="wait"` the
   * new lane does not exist yet when `active` changes, so anything measured
   * then is still the outgoing set. */
  const laneRef = useRef<HTMLDivElement>(null);
  const [laneHeight, setLaneHeight] = useState<number | null>(null);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const el = laneRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setLaneHeight(Math.round(entry.contentRect.height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Only a tab press animates the height. Every other height change —
   * window resize, a late web font reflowing a summary to two lines —
   * should land instantly, the way it would with no wrapper at all. */
  const selectFilter = (id: Filter) => {
    if (id === active) return;
    setSwitching(true);
    setActive(id);
  };

  return (
    <div>
      {/* Phones: one swipeable row that pins under the nav (and rides up
          into its space when the nav tucks away), so the filter is always a
          thumb away in a lane that runs a dozen screens. */}
      <div className="z-30 -mx-6 bg-[color-mix(in_srgb,var(--paper)_82%,transparent)] py-2 backdrop-blur-xl transition-[top] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] max-sm:sticky max-sm:top-[var(--nav-offset)] sm:mx-0 sm:bg-transparent sm:py-0 sm:backdrop-blur-none">
      <div
        className="no-scrollbar flex gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain px-6 sm:flex-wrap sm:overflow-visible sm:px-0"
        role="tablist"
        aria-label="Filter builds by medium"
      >
        {filters.map((f) => {
          const count = f.id === "all" ? cards.length : cards.filter((p) => p.medium === f.id).length;
          const isActive = active === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => selectFilter(f.id)}
              // The active filter sits above its neighbours, so their black grid-box
              // glow never paints over the blue pill.
              className={`relative inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-sm transition-[color,scale] duration-300 active:scale-[0.97] ${isActive ? "z-10" : "z-0"}`}
            >
              {/* Shared-layout pill: one element that travels between tabs
                  rather than four that cross-fade, so the selection reads as
                  a single object moving. */}
              {isActive && (
                <motion.span
                  layoutId="medium-filter-pill"
                  className="absolute inset-0 rounded-full bg-blue"
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span
                className={`font-avenir relative z-10 ${isActive ? "text-white" : "text-ink-soft"}`}
              >
                {f.label}
              </span>
              <span
                className={`relative z-10 text-xs tabular-nums ${
                  isActive ? "text-white/70" : "text-ink-soft/60"
                }`}
              >
                {count}
              </span>
              {!isActive && (
                <span className="grid-box absolute inset-0 rounded-full transition-colors duration-300" />
              )}
            </button>
          );
        })}
      </div>
      </div>

      {/* Four builds and the empty notice are ~800px apart in height, so a
          bare swap teleported the closing CTA and the footer up the page the
          instant the lane changed. This outer box owns the height and eases
          between the two, which keeps everything below the grid travelling
          instead of jumping.

          `overflow` is clipped only while that height is in flight — at rest
          the box must not clip, or it would cut off the cards' hover lift
          and their resting shadow. */}
      <motion.div
        className="mt-6 sm:mt-10"
        style={{ overflow: switching ? "hidden" : "visible" }}
        animate={{ height: laneHeight ?? "auto" }}
        transition={switching && !reduced ? { duration: 0.4, ease: EASE } : { duration: 0 }}
        onAnimationComplete={() => setSwitching(false)}
      >
        {/* Flex rather than grid so a short final row centres itself — with
            four builds in three columns the last card would otherwise hang
            off the left edge, and the count changes per filter. */}
        <div ref={laneRef}>
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              variants={reduced ? reducedLaneVariants : laneVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="flex flex-wrap justify-center gap-5"
            >
              {visible.length > 0 ? (
                visible.map((project, i) => (
                  <ProjectCard key={project.slug} project={project} index={i} reduced={reduced} />
                ))
              ) : (
                <EmptyLane lane={lanes.find((l) => l.id === active)} reduced={reduced} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
