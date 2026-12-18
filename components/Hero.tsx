"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Gauge, KeyRound, Star, ShieldCheck, Wallet, type LucideIcon } from "lucide-react";
import { hero, trust } from "@/content/siteConfig";
import { CtaLink } from "@/components/CtaLink";
import { AI_STACK, WEB_STACK } from "@/components/TechMarquee";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { loadGsap, refreshScrollTrigger } from "@/lib/loadGsap";

/**
 * Text Reveal System (see Reveal.tsx) — the same blur-to-sharp + upward-
 * settle recipe, but authored in CSS (`.hero-rise` / `.hero-line` in
 * globals.css) rather than as framer-motion variants, and staggered via
 * animation-delay instead of `staggerChildren`.
 *
 * Everything in this hero is above the fold, so a mount animation is the
 * right trigger — but a JS-driven one leaves all of it at opacity:0 in the
 * server HTML until hydration runs. That made the subheadline the LCP
 * element with ~2.4s of pure render delay on a mid-range phone. CSS starts
 * the same motion off the browser's paint clock, so the text is on screen
 * immediately and the animation is decoration rather than a gate.
 */

const TRUST_BADGE_ICONS: Record<string, LucideIcon> = {
  "You Own Everything": KeyRound,
  "90+ Google PageSpeed Score": Gauge,
  "Fiverr Top Rated Seller": Star,
  "NDA Friendly": ShieldCheck,
  "No Surprise Budget Increase": Wallet,
};
/** Phones show only these two badges, on one row, under a short label. */
const PHONE_BADGES: Record<string, string> = {
  "You Own Everything": "You Own Everything",
  "NDA Friendly": "NDA Friendly",
};

/**
 * Homepage hero: one centred poster over the full-screen background clip —
 * eyebrow pill, three-line headline, subline, actions, stack and trust
 * badges, and the scroll cue at the foot of the first screen.
 *
 * Phones get the minimal cut: pill, headline, subline, both actions and
 * two badges, sized to its content rather than the full screen. The stack
 * row and scroll cue stay in the markup but are hidden there.
 */
export function Hero() {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  // Slow scroll-scrubbed push-in on the background clip.
  useEffect(() => {
    if (reduced || !videoRef.current) return;
    let cancelled = false;
    let tween: gsap.core.Tween | null = null;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !videoRef.current) return;
      tween = gsap.fromTo(
        videoRef.current,
        { scale: 1.05 },
        {
          scale: 1.12,
          ease: "none",
          scrollTrigger: { trigger: videoRef.current, start: "top top", end: "bottom top", scrub: true },
        },
      );
      refreshScrollTrigger();
    });

    return () => {
      cancelled = true;
      tween?.scrollTrigger?.kill();
    };
  }, [reduced]);

  // The clip is loaded by script, never by the HTML: on a phone a 1.4MB
  // first frame was the page's largest paint and put mobile LCP at 6–7s.
  // So every screen paints the 6KB poster first, and the clip arrives only
  // after it — the full 720p file on wide screens once the page is idle;
  // on phones a 284KB 432px-wide cut (HeroBG1-mobile.mp4, cropped toward
  // portrait, 24fps) requested straight away, so it is moving by the time
  // the hero has finished rising in (the poster is frame 0, so the hand-off
  // is seamless). Phones on Data Saver or a 2G-class connection keep the
  // poster. Reduced motion keeps the poster everywhere: a moving
  // background is exactly what it asks us to avoid.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (!wide && (conn?.saveData || /2g/.test(conn?.effectiveType ?? ""))) return;
    let done = false;
    const start = () => {
      if (done) return;
      done = true;
      video.src = wide ? "/videos/HeroBG1.mp4" : "/videos/HeroBG1-mobile.mp4";
      video.play().catch(() => undefined);
    };
    if (!wide) {
      start();
      return () => {
        done = true;
      };
    }
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 2500 })
      : window.setTimeout(start, 1200);
    return () => {
      done = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number);
      else window.clearTimeout(idle as number);
    };
  }, [reduced]);

  return (
    <section id="hero" data-nav-scrim="light" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          poster="/videos/HeroBG1-poster.webp"
          preload="none"
          aria-hidden="true"
          className="h-full w-full scale-105 object-cover opacity-70"
        />
        {/* Centred scrim: darkest behind the copy, opening toward the
            edges, then fading to the page ground at the foot. */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,rgba(10,11,16,0.78)_0%,rgba(10,11,16,0.45)_70%,rgba(10,11,16,0.3)_100%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(0deg,#0b0c0e_15%,transparent)]"
          aria-hidden="true"
        />
      </div>

      {/* Centred poster: the offer, the actions and the proof stack on one
          axis and fill the first screen, with the scroll cue at its foot. */}
      {/* Phones: the hero plus the one-row stats band below it fill exactly
          the first screen on any phone — 100svh (the height with the
          browser's bars showing) minus the band's fixed height — so nothing
          of the next section peeks in until the visitor scrolls. Content is
          centred in whatever room the phone has; very short screens (an SE
          with Safari's bars, under 620px tall) set it a step tighter. */}
      <div className="home-shell flex flex-col items-center justify-center pb-5 pt-[calc(4.25rem+env(safe-area-inset-top))] text-center max-md:min-h-[calc(100svh-var(--phone-stats-h))] md:min-h-[100svh] md:justify-start md:pb-6 md:pt-[10.5rem] md:[@media(max-height:760px)]:pt-[5.5rem] max-md:[@media(max-height:620px)]:pb-3 max-md:[@media(max-height:620px)]:pt-[calc(3.75rem+env(safe-area-inset-top))]">
        <p
          className="hero-rise inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] max-sm:gap-x-2 max-sm:px-3 max-sm:py-1.5 max-sm:text-[11px] max-sm:tracking-[0.05em] text-[#D1D5DB] backdrop-blur-xl sm:px-5 sm:py-2.5 sm:text-sm"
        >
          {/* A marker leads every item, so a wrapped line never opens on an
              orphaned separator. Under 400px "Fast Delivery" drops so the
              pill stays on one line. */}
          {hero.eyebrow.split(" · ").map((phrase) => (
            <span
              key={phrase}
              className={`inline-flex items-center gap-1.5 ${phrase === "Fast Delivery" ? "max-[399px]:hidden" : ""}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-magenta" aria-hidden="true" />
              {phrase}
            </span>
          ))}
        </p>

        {/* Two lines: a smaller lead-in, then the rotating word, set large,
            title case, bright brand pink (the hero's only pink text), tight
            leading so the two read as one sentence. Desktop keeps each line
            whole; phones
            size the word from --hero-head (globals.css) so "Automations"
            fills the width, and the lead-in scales with it. */}
        <h1 className="mt-5 md:mt-6 text-[clamp(2.5rem,1rem+4.2vw,5.5rem)] max-md:text-[length:var(--hero-head)] font-bold leading-[1] tracking-[-0.03em] text-white">
          {/* Screen readers get the whole sentence once; the rotating
              word below is visual only. */}
          <span className="sr-only">{hero.headline}</span>
          <span aria-hidden="true">
            <HeroLine delay="0.1s">
              <span className="block whitespace-nowrap text-[0.55em] leading-[1] tracking-[-0.02em]">We build AI-powered</span>
            </HeroLine>
            <HeroLine delay="0.16s">
              <span className="mt-[0.115em] block text-[1.25em] leading-[0.95] tracking-[-0.03em]">
                <WordSwap words={HERO_WORDS} />
              </span>
            </HeroLine>
          </span>
        </h1>

        <p
          className="hero-rise mt-[14px] md:mt-[21px] max-w-[40rem] text-balance text-[0.9375rem] font-normal leading-relaxed text-[#9CA3AF] sm:text-[1.0625rem] md:text-xl md:whitespace-nowrap max-md:[@media(max-height:620px)]:text-sm"
          style={{ animationDelay: "0.3s" }}
        >
          {hero.sub}
        </p>

        <div
          // Phones: the pill and the text link always on two centred lines.
          className="hero-rise mt-6 flex flex-wrap items-center justify-center gap-3 max-md:mt-[max(1.25rem,3.2svh)] max-md:flex-col max-md:gap-1.5 sm:mt-8 sm:gap-4 max-md:[@media(max-height:620px)]:mt-4 max-md:[@media(max-height:620px)]:gap-1"
          style={{ animationDelay: "0.4s" }}
        >
          <CtaLink section="hero" cta="book" />
          <CtaLink section="hero" cta="quote" variant="text" className="text-white" />
        </div>

        {/* The stack, monochrome and small, over a hairline. */}
        <div
          className="hero-rise mt-10 flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-7 gap-y-4 border-t border-white/10 pt-6 max-md:hidden"
          style={{ animationDelay: "0.5s" }}
          aria-label="Built with"
          role="img"
        >
          {/* AI automation tools lead, then the web stack. */}
          {[...AI_STACK, ...WEB_STACK].map(({ name, Icon }) => (
            <Icon key={name} title={name} className="h-7 w-7 shrink-0 text-white/40" />
          ))}
        </div>

        <ul
          className="hero-rise mt-6 flex flex-wrap justify-center gap-2 max-md:mt-[max(1rem,2.6svh)] md:mt-6 max-md:[@media(max-height:620px)]:mt-3"
          style={{ animationDelay: "0.6s" }}
          aria-label="Standards"
        >
          {trust.badges.map((badge) => {
            const Icon = TRUST_BADGE_ICONS[badge] ?? ShieldCheck;
            const phone = PHONE_BADGES[badge];
            return (
              <li
                key={badge}
                // Phones: only the two in PHONE_BADGES, side by side.
                className={`ico-host inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[0.8125rem] font-medium text-white/80 backdrop-blur-md md:px-3.5 ${
                  phone ? "" : "max-md:hidden"
                }`}
              >
                <Icon className="ico-glyph h-3.5 w-3.5 shrink-0 text-[var(--blue-ink)]" aria-hidden="true" />
                {phone && phone !== badge ? (
                  <>
                    <span className="md:hidden">{phone}</span>
                    <span className="max-md:hidden">{badge}</span>
                  </>
                ) : (
                  badge
                )}
              </li>
            );
          })}
        </ul>

        {/* Scroll cue: a slow breathing chevron, purely a hint. mt-auto pins
            it to the foot of the first screen whatever the screen's height;
            pt-8 keeps a minimum gap on short screens. */}
        <div
          className="hero-rise mt-auto flex flex-col items-center gap-2 pt-8 text-[#6B7280] max-md:hidden"
          style={{ animationDelay: "0.7s" }}
          aria-hidden="true"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.22em]">Scroll to explore</span>
          <span className="hero-cue">
            <ChevronDown className="h-4 w-4" />
          </span>
        </div>
      </div>

    </section>
  );
}

const HERO_WORDS = ["Automations", "Websites", "Apps"];
/** A new word swipes in every this-many ms: ~0.6s swipe, then 1s fully
 *  visible. */
const WORD_HOLD = 1600;

/**
 * Vertical swipe rotator: every word is stacked in one grid cell (so the
 * cell is as wide as the widest word and nothing around it reflows), the
 * cell clips, and on each tick the live word exits up while the next rises
 * from below. Words that are neither live nor leaving snap back under the
 * clip with no transition, ready for their turn. Reduced motion keeps the
 * first word still.
 */
function WordSwap({ words }: { words: string[] }) {
  const reduced = useReducedMotion();
  const [{ index, prev }, setTick] = useState<{ index: number; prev: number | null }>({ index: 0, prev: null });

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setTick(({ index: i }) => ({ index: (i + 1) % words.length, prev: i }));
    }, WORD_HOLD);
    return () => window.clearInterval(id);
  }, [reduced, words.length]);

  return (
    <span className="word-swap-clip text-[#FF3D9A]">
      {words.map((word, i) => {
        const state = i === index ? "live" : i === prev ? "out" : "wait";
        return (
          <span key={word} className="word-swap" data-state={state}>
            {word}
          </span>
        );
      })}
    </span>
  );
}

/** One wiped-in half of the headline (CSS clip-path wipe, `.hero-line`). */
function HeroLine({ children, delay }: { children: ReactNode; delay: string }) {
  return (
    <span className="hero-line block" style={{ animationDelay: delay }}>
      {children}
    </span>
  );
}
