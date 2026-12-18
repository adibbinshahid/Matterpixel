"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  Bell,
  CalendarCheck,
  Check,
  FilePen,
  FileSpreadsheet,
  Gauge,
  MessageSquareText,
  Phone,
  PhoneMissed,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/home/SectionHeading";
import { Hl } from "@/components/home/Hl";
import { CtaLink } from "@/components/CtaLink";
import { useReducedMotion } from "@/lib/useReducedMotion";
import "./problem-bento.css";

/**
 * The homepage's "What's slowing your business?" fold: six bottlenecks as a
 * bento of before → after targets, each with a small looping scene of the
 * fix at work. Nothing to click; the full packages with prices live on
 * /services (ProblemPicker).
 *
 * Every loop is CSS keyframes on transform/opacity, and every element's
 * base style is the loop's finished state. So reduced motion (animation:
 * none), no JS, and a paused loop all show the end result, never a blank
 * card. Script only pauses loops off-screen, rotates the chat samples,
 * stages the entrance, runs the counters, and drives the desktop tilt.
 */

type Target = {
  /** The before, as printed (struck through). */
  before: string;
  /** The before in the after's unit, so the counter runs from it. */
  from: number;
  to: number;
  unit: string;
  decimals?: number;
};

type Bottleneck = {
  id: string;
  icon: LucideIcon;
  title: string;
  caption: string;
  target: Target;
  scene: ReactNode;
};

const COUNT_MS = 1200;
const STRIKE_MS = 450;

const fmt = (n: number, decimals = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */

const CHATS = [
  { name: "Sarah", channel: "WhatsApp", msg: "Hi! Any slots this Friday?", reply: "Yes, 10am or 2pm Friday. Which suits you?" },
  { name: "James", channel: "Web form", msg: "Price for a full kitchen refit?", reply: "Most run $8–12k. Want a free site visit Tuesday?" },
  { name: "Amira", channel: "Live chat", msg: "Are you open on Saturday?", reply: "9am to 1pm Saturday. Shall I hold a spot?" },
];

/** Card 1: a mini phone. Message in, typing, reply, badge; three rotating chats. */
function ReplyScene() {
  const [i, setI] = useState(0);
  const chat = CHATS[i];
  return (
    <div className="pb-phone" aria-hidden="true">
      <div className="pb-phone-bar">
        <span className="pb-avatar">{chat.name[0]}</span>
        <span className="min-w-0">
          <span className="block truncate text-[0.8125rem] font-semibold text-ink">{chat.name}</span>
          <span className="block text-[0.6875rem] text-ink-soft">via {chat.channel}</span>
        </span>
      </div>
      <div className="pb-phone-body">
        {/* The loop's clock: each finished cycle swaps in the next chat while
            every bubble sits at opacity 0. */}
        <p className="pb-bubble pb-bubble-in pb-a-in" onAnimationIteration={() => setI((n) => (n + 1) % CHATS.length)}>
          {chat.msg}
        </p>
        {/* Typing dots sit where the reply lands, so swapping them shifts nothing. */}
        <span className="pb-out-wrap">
          <span className="pb-typing pb-a-typing">
            <i />
            <i />
            <i />
          </span>
          <p className="pb-bubble pb-bubble-out pb-a-out">{chat.reply}</p>
        </span>
        <span className="pb-badge pb-a-badge">
          Replied in 28s <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      </div>
    </div>
  );
}

/** Card 2: the phone rings out, then a text-back flies off with the link. */
function MissedScene() {
  return (
    <div className="pb-scene pb-missed" aria-hidden="true">
      <span className="pb-ring pb-a-ring">
        <Phone className="h-4 w-4" />
      </span>
      <span className="pb-tag-missed pb-a-missed">Missed</span>
      <span className="pb-sms pb-a-sms">
        <span className="pb-sms-line" />
        <span className="pb-sms-line w-3/5" />
      </span>
      <span className="pb-sent pb-a-sent">
        <Check className="h-3 w-3" strokeWidth={3} /> <span className="pb-sent-long">Booking link sent</span>
        <span className="pb-sent-short">Link sent</span>
      </span>
    </div>
  );
}

/** Card 3: five slots confirm one by one; the bell swings on each. */
function ReminderScene() {
  return (
    <div className="pb-scene pb-cal" aria-hidden="true">
      <Bell className="pb-bell pb-a-bell h-4 w-4" />
      <div className="pb-slots">
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
          <span key={d} className="pb-slot">
            <span className="pb-slot-day">{d}</span>
            <span className={`pb-slot-on pb-a-slot${i}`}>
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Card 4: an invoice drifts in, gets scanned, three figures fly to a row. */
function DataScene() {
  const cells = ["#1042", "Mar 4", "$1,280"];
  return (
    <div className="pb-scene pb-data" aria-hidden="true">
      <span className="pb-invoice pb-a-invoice">
        <span className="pb-inv-line w-2/3" />
        <span className="pb-inv-line w-1/2" />
        <span className="pb-inv-line w-4/5" />
        <span className="pb-inv-line w-1/3" />
        <span className="pb-scan pb-a-scan" />
      </span>
      <span className="pb-table">
        <span className="pb-row pb-row-head">
          <span />
          <span />
          <span />
        </span>
        <span className="pb-row">
          {cells.map((c, i) => (
            <span key={c} className={`pb-cell pb-a-cell${i}`}>
              {c}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}

/** Card 5: the quote writes itself, then Approve lights up. */
function QuoteScene() {
  return (
    <div className="pb-scene pb-quote" aria-hidden="true">
      <span className="pb-doc">
        {["w-3/4", "w-full", "w-5/6", "w-2/5"].map((w, i) => (
          <span key={i} className={`pb-doc-line ${w} pb-a-line${i}`} />
        ))}
      </span>
      <span className="pb-approve">
        <span className="pb-approve-glow pb-a-approve" />
        Approve
      </span>
    </div>
  );
}

/** Core Web Vitals before → after. Positions are % along a Good|Needs work|Poor scale. */
const VITALS = [
  { id: "LCP", name: "Main content shows", from: "6.2s", to: "0.8s", fromPos: "88%", toPos: "10%" },
  { id: "INP", name: "Taps respond", from: "480ms", to: "90ms", fromPos: "80%", toPos: "14%" },
  { id: "CLS", name: "Layout stays put", from: "0.31", to: "0.02", fromPos: "84%", toPos: "6%" },
];

/** Card 6: a Web Vitals report re-scores once, on arrival (tablet+); phones keep the gauge, which also settles once. */
function SpeedScene() {
  return (
    <div className="pb-scene pb-speed" aria-hidden="true">
      <div className="pb-vitals">
        <div className="pb-score">
          <svg viewBox="0 0 64 64" className="pb-score-ring">
            <circle cx="32" cy="32" r="26" className="pb-score-track" />
            <circle cx="32" cy="32" r="26" className="pb-score-arc" />
          </svg>
          <span className="pb-score-num" />
          <span className="pb-score-label">Performance</span>
        </div>
        <ul className="pb-vital-list">
          {VITALS.map((v, i) => (
            <li key={v.id} className="pb-vital" style={{ ["--d" as string]: i }}>
              <span className="pb-vital-name">
                <b>{v.id}</b>
                <i>{v.name}</i>
              </span>
              <span className="pb-vital-scale">
                <span className="pb-vital-zones" />
                <span className="pb-vital-pin" style={{ ["--from" as string]: v.fromPos, ["--to" as string]: v.toPos }}>
                  <span />
                </span>
              </span>
              <span className="pb-roll pb-vital-val">
                <span className="pb-roll-track">
                  <span className="pb-bad-txt">{v.from}</span>
                  <span className="pb-good-txt">{v.to}</span>
                </span>
              </span>
              <span className="pb-roll pb-vital-tag">
                <span className="pb-roll-track">
                  <span className="pb-tag-bad">Poor</span>
                  <span className="pb-tag-good">Good</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <svg viewBox="0 0 120 70" className="pb-gauge">
        <defs>
          <linearGradient id="pb-gauge-grad" x1="0" x2="1">
            <stop offset="0" stopColor="#2fd47b" />
            <stop offset="0.5" stopColor="#ffc24a" />
            <stop offset="1" stopColor="#ff4d5e" />
          </linearGradient>
        </defs>
        <path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" strokeLinecap="round" />
        <path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="url(#pb-gauge-grad)" strokeWidth="9" strokeLinecap="round" opacity="0.85" />
        <g className="pb-needle">
          <line x1="60" y1="62" x2="60" y2="24" stroke="#16161c" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="60" cy="62" r="5" fill="#16161c" />
      </svg>
      <span className="pb-gauge-read">
        <span className="pb-read-slow">6.2s</span>
        <span className="pb-read-fast">0.8s</span>
      </span>
    </div>
  );
}

const ITEMS: Bottleneck[] = [
  {
    id: "reply",
    icon: MessageSquareText,
    title: "Leads wait hours for a reply",
    caption: "AI answers every form, chat and WhatsApp instantly.",
    target: { before: "4 hours", from: 14400, to: 30, unit: "sec" },
    scene: <ReplyScene />,
  },
  {
    id: "missed",
    icon: PhoneMissed,
    title: "After-hours calls go unanswered",
    caption: "Missed call? Instant text-back with a booking link.",
    target: { before: "12h wait", from: 720, to: 1, unit: "min" },
    scene: <MissedScene />,
  },
  {
    id: "remind",
    icon: CalendarCheck,
    title: "Staff stuck on reminder calls",
    caption: "Bookings confirm and remind themselves.",
    target: { before: "2h/day", from: 120, to: 0, unit: "min" },
    scene: <ReminderScene />,
  },
  {
    id: "data",
    icon: FileSpreadsheet,
    title: "Team drowns in data entry",
    caption: "Invoices and forms flow straight into your sheets.",
    target: { before: "10h/week", from: 10, to: 1, unit: "h/week" },
    scene: <DataScene />,
  },
  {
    id: "quote",
    icon: FilePen,
    title: "Quotes take forever to write",
    caption: "AI drafts the quote, you just approve.",
    target: { before: "45 min", from: 45, to: 5, unit: "min" },
    scene: <QuoteScene />,
  },
  {
    id: "speed",
    icon: Gauge,
    title: "Site is slow or looks dated",
    caption: "Rebuilt to load fast and convert.",
    target: { before: "6.2s", from: 6.2, to: 0.8, unit: "s", decimals: 1 },
    scene: <SpeedScene />,
  },
];

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */

/** Fine pointer, desktop width, motion allowed: the only case that tilts. */
function canTilt() {
  return window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)").matches;
}

function BentoCard({ item, index }: { item: Bottleneck; index: number }) {
  const { target: t } = item;
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  // idle: server HTML / reduced motion, final numbers. armed: waiting for the
  // card to arrive, strike undrawn. run: strike draws, then the count.
  const [stage, setStage] = useState<"idle" | "armed" | "run">("idle");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced) {
      setStage("idle");
      return;
    }
    const card = cardRef.current;
    if (!card) return;
    setStage((s) => (s === "idle" ? "armed" : s));

    // Loops run only while the card is on screen.
    const loopIo = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting), { rootMargin: "80px" });
    loopIo.observe(card);

    // The count plays once, when most of the card is in.
    const countIo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        countIo.disconnect();
        setStage("run");
      },
      { threshold: 0.45 },
    );
    countIo.observe(card);
    return () => {
      loopIo.disconnect();
      countIo.disconnect();
    };
  }, [reduced]);

  // Written to the node directly: a 1.2s count would otherwise re-render the
  // card (and restart nothing, but still) ~70 times.
  useEffect(() => {
    const node = numRef.current;
    if (!node) return;
    const d = t.decimals ?? 0;
    if (stage === "idle") {
      node.textContent = fmt(t.to, d);
      return;
    }
    if (stage === "armed") {
      node.textContent = fmt(t.from, d);
      return;
    }
    let id = 0;
    const start = performance.now() + STRIKE_MS;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = fmt(t.from + (t.to - t.from) * eased, d);
      if (p < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [stage, t]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !canTilt()) return;
    const card = cardRef.current;
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const rx = (0.5 - y / r.height) * 6;
      const ry = (x / r.width - 0.5) * 6;
      card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      if (spotRef.current) spotRef.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(raf.current);
    if (cardRef.current) cardRef.current.style.transform = "";
  };

  const Icon = item.icon;
  const big = index === 0;
  const wide = item.id === "speed";
  const d = t.decimals ?? 0;

  return (
    <li
      className={`pb-item ico-host pb-item-${item.id}`}
      style={{ ["--i" as string]: index }}
    >
      <div
        ref={cardRef}
        className="pb-card"
        data-stage={stage}
        data-paused={paused ? "" : undefined}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <span aria-hidden="true" className="pb-streak">
          <span />
        </span>
        <span aria-hidden="true" className="pb-glow" />
        <span aria-hidden="true" className="pb-spot-clip">
          <span ref={spotRef} className="pb-spot" />
        </span>

        <div className={`pb-body ${big ? "pb-body-big" : wide ? "pb-body-wide" : ""}`}>
          <div className="pb-head">
            <span className="pb-icon ico-chip">
              <Icon className={big ? "h-5 w-5" : "h-4 w-4"} aria-hidden="true" />
            </span>
            <h3 className={big ? "pb-title-big" : "pb-title"}>{item.title}</h3>
          </div>

          <div className="pb-visual">{item.scene}</div>

          <div className="pb-foot">
            <p className="pb-nums">
              <span className="sr-only">
                Target: from {t.before} to {fmt(t.to, d)} {t.unit}.
              </span>
              <span aria-hidden="true" className="pb-before">
                {t.before}
              </span>
              <span aria-hidden="true" className={big ? "pb-after pb-after-big" : "pb-after"}>
                <span ref={numRef} className="tabular-nums">
                  {fmt(t.to, d)}
                </span>
                <span className="pb-unit">{t.unit === "s" || t.unit.startsWith("h/") ? t.unit : ` ${t.unit}`}</span>
              </span>
            </p>
            <p className="pb-caption">{item.caption}</p>
          </div>
        </div>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function ProblemBento() {
  const gridRef = useRef<HTMLUListElement>(null);
  const [reveal, setReveal] = useState<"none" | "staged" | "shown">("none");
  const shellRef = useRef<HTMLDivElement>(null);
  const orbsRef = useRef<HTMLDivElement>(null);

  // Perf: orbs pause off screen; weak devices get a lite mode (still orbs).
  useEffect(() => {
    const orbs = orbsRef.current;
    if (!orbs) return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const lite =
      (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || nav.connection?.saveData === true;
    const root = orbs.parentElement;
    if (lite) root?.setAttribute("data-pb-lite", "");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) orbs.removeAttribute("data-paused");
      else orbs.setAttribute("data-paused", "");
    });
    io.observe(orbs);
    return () => {
      io.disconnect();
      root?.removeAttribute("data-pb-lite");
    };
  }, []);

  // Desktop: the whole section must fit one viewport. Measure the content at
  // natural size, then zoom it down to the height left after section padding.
  // Phones and tablets keep natural size (they read as a story).
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const PAD = 120; // section padding-block (92 clears the fixed nav + 28), see .pb-section
    const fit = () => {
      shell.style.zoom = "";
      if (window.innerWidth < 1024) return;
      const target = window.innerHeight - PAD;
      let scale = 1;
      // Zoom reflows text, so converge over a few passes.
      for (let i = 0; i < 4; i++) {
        const h = shell.getBoundingClientRect().height;
        if (h <= target && i > 0) break;
        if (h <= target) return;
        scale = Math.max(0.6, scale * (target / h) * 0.995);
        shell.style.zoom = String(scale);
      }
    };
    fit();
    window.addEventListener("resize", fit);
    const fonts = document.fonts?.ready.then(fit);
    return () => {
      window.removeEventListener("resize", fit);
      void fonts;
    };
  }, []);

  // Cards rise in only if the grid is still below the fold on load; a deep
  // link or a failed script shows them as they are.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (grid.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setReveal("staged");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setReveal("shown");
      },
      { threshold: 0.12 },
    );
    io.observe(grid);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div ref={orbsRef} aria-hidden="true" className="pb-orbs">
        <span className="pb-orb pb-orb-1" />
        <span className="pb-orb pb-orb-2" />
        <span className="pb-orb pb-orb-3" />
      </div>

      <div ref={shellRef} className="home-shell relative">
        <div className="pb-top">
          <SectionHeading
            eyebrow="Start with the problem"
            title={
              <>
                What’s <Hl tone="magenta">slowing</Hl> your <Hl tone="blue">business</Hl>?
              </>
            }
            lede="Six bottlenecks we remove. Same work, a fraction of the time."
          />
          <CtaLink cta="book" section="home-problems" label="Find what to automate first" className="pb-cta-top" />
        </div>

        <ul ref={gridRef} className="pb-grid" data-reveal-state={reveal}>
          {ITEMS.map((item, i) => (
            <BentoCard key={item.id} item={item} index={i} />
          ))}
        </ul>

        <div className="pb-footer">
          <p className="text-sm text-ink-soft">Typical targets, not client results.</p>
          <CtaLink cta="book" section="home-problems" label="Find what to automate first" className="pb-cta-bottom" />
        </div>
      </div>
    </>
  );
}
