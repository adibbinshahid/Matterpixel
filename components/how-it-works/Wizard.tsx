"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { config } from "@/lib/how-it-works/config";
import { channels, fill, industries, problems, type ChannelId, type IndustryId, type ProblemId } from "@/lib/how-it-works/data";
import type { Answers } from "@/lib/how-it-works/engine";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const TOTAL = 4;

type Draft = {
  industry?: IndustryId;
  problem?: ProblemId;
  channels: ChannelId[];
  volume: number;
  staffCost: number;
};

/**
 * Four questions, one per screen: industry, problem, channels, volume (with
 * an optional staff cost). Native radios and checkboxes underneath, so
 * arrow keys, Space and Enter behave as a browser's own form does.
 */
export function Wizard({ initial, onDone }: { initial?: Answers | null; onDone: (a: Answers) => void }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [draft, setDraft] = useState<Draft>(
    initial ?? { channels: [], volume: config.volume.default, staffCost: config.staffCostPerHour },
  );
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const reduce = useReducedMotion();

  // Move focus to the new question so keyboard and screen-reader users
  // land on it, never on a button that just disappeared.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const industry = industries.find((i) => i.id === draft.industry) ?? industries[0];
  const problem = problems.find((p) => p.id === draft.problem);

  const valid = [!!draft.industry, !!draft.problem, draft.channels.length > 0, draft.volume > 0][step];

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    if (step < TOTAL - 1) return go(step + 1);
    onDone({
      industry: draft.industry!,
      problem: draft.problem!,
      channels: draft.channels,
      volume: draft.volume,
      staffCost: clampCost(draft.staffCost),
    });
  };

  const buildQuestions = (
    ghost: boolean,
    industry: (typeof industries)[number],
    problem: (typeof problems)[number] | undefined,
  ): { title: string; hint: string; body: ReactNode }[] => {
    const ctx = { labels: industry.labels, channel: "" };
    return [
    {
      title: "What kind of business are you?",
      hint: "We swap the wording to match: patients, guests, buyers.",
      body: (
        <ChoiceGrid>
          {industries.map((i) => (
            <Choice
              key={i.id}
              type="radio"
              name={ghost ? undefined : "industry"}
              checked={!ghost && draft.industry === i.id}
              onChange={() => setDraft((d) => ({ ...d, industry: i.id }))}
              title={i.label}
              sub={i.blurb}
            />
          ))}
        </ChoiceGrid>
      ),
    },
    {
      title: "Which job eats the most time?",
      hint: "Pick one. You can come back and try another.",
      body: (
        <ChoiceGrid>
          {problems.map((p) => (
            <Choice
              key={p.id}
              type="radio"
              name={ghost ? undefined : "problem"}
              checked={!ghost && draft.problem === p.id}
              onChange={() => setDraft((d) => ({ ...d, problem: p.id }))}
              title={p.label}
              sub={fill(p.blurb, ctx)}
            />
          ))}
        </ChoiceGrid>
      ),
    },
    {
      title: `How do ${industry.labels.customers} deal with you the most?`,
      hint: "Pick the main way. We build the workflow around it.",
      body: (
        <ChoiceGrid>
          {channels.map((c) => (
            <Choice
              key={c.id}
              type="radio"
              name={ghost ? undefined : "channel"}
              checked={!ghost && draft.channels[0] === c.id}
              onChange={() => setDraft((d) => ({ ...d, channels: [c.id] }))}
              title={c.label}
            />
          ))}
        </ChoiceGrid>
      ),
    },
    {
      title: problem ? fill(problem.volumeQuestion, ctx) : "How many per week?",
      hint: "A rough number is fine. It only scales the monthly totals.",
      body: (
        <div className="grid gap-6">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor={ghost ? undefined : "hiw-volume"} className="text-sm font-semibold text-ink">
                Per week
              </label>
              <output htmlFor={ghost ? undefined : "hiw-volume"} className="font-mono text-3xl font-semibold tabular-nums text-white">
                {draft.volume}
              </output>
            </div>
            <input
              id={ghost ? undefined : "hiw-volume"}
              type="range"
              min={config.volume.min}
              max={config.volume.max}
              step={config.volume.step}
              value={draft.volume}
              onChange={(e) => setDraft((d) => ({ ...d, volume: Number(e.target.value) }))}
              className="hiw-range mt-4 w-full accent-[var(--magenta)]"
              aria-valuetext={`${draft.volume} per week`}
            />
            <div className="mt-1 flex justify-between text-xs text-ink-soft" aria-hidden>
              <span>{config.volume.min}</span>
              <span>{config.volume.max}</span>
            </div>
          </div>
          <div>
            <label htmlFor={ghost ? undefined : "hiw-staff"} className="text-sm font-semibold text-ink">
              Staff cost per hour <span className="font-normal text-ink-soft">(optional)</span>
            </label>
            <div className="mt-2 flex max-w-[14rem] items-center rounded-xl border border-line bg-paper-2 px-3 focus-within:border-magenta">
              <span className="text-ink-soft" aria-hidden>
                $
              </span>
              <input
                id={ghost ? undefined : "hiw-staff"}
                type="number"
                inputMode="decimal"
                min={config.staffCostMin}
                max={config.staffCostMax}
                step="0.5"
                value={draft.staffCost}
                onChange={(e) => setDraft((d) => ({ ...d, staffCost: Number(e.target.value) }))}
                className="min-h-11 w-full bg-transparent px-2 text-base text-ink outline-none"
                aria-describedby={ghost ? undefined : "hiw-staff-hint"}
              />
              <span className="shrink-0 text-sm text-ink-soft">/ hour</span>
            </div>
            <p id={ghost ? undefined : "hiw-staff-hint"} className="mt-2 text-xs text-ink-soft">
              Default ${config.staffCostPerHour}. Include wages and overheads if you know them.
            </p>
          </div>
        </div>
      ),
    },
  ];
  };

  const questions = buildQuestions(false, industry, problem);
  // Worst case across every industry and problem: wording changes with the
  // answers, so ghosts cover each combination and the stage never resizes.
  const ghosts = [
    buildQuestions(true, industries[0], undefined)[0],
    ...industries.flatMap((ind) => buildQuestions(true, ind, undefined).slice(1, 3)),
    ...industries.flatMap((ind) => problems.map((p) => buildQuestions(true, ind, p)[3])),
  ];
  const q = questions[step];
  const slide = reduce ? 0 : 28;

  return (
    <form onSubmit={submit} className="grid-box rounded-[1.25rem] p-4 sm:p-6" noValidate>
      <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
        <span>
          Step {step + 1} of {TOTAL}
        </span>
        <span aria-hidden>{["Business", "Problem", "Channels", "Volume"][step]}</span>
      </div>
      <div
        className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]"
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={1}
        aria-valuemax={TOTAL}
        aria-valuenow={step + 1}
      >
        <div
          className="h-full origin-left rounded-full bg-magenta transition-transform duration-500"
          style={{ transform: `scaleX(${(step + 1) / TOTAL})` }}
        />
      </div>

      <div className="relative mt-5 grid">
        {/* Invisible copies of every step stack in one grid cell, so the
            stage is always as tall as the tallest step and never resizes. */}
        {ghosts.map((g, i) => (
          <div key={i} aria-hidden inert className="invisible col-start-1 row-start-1 min-w-0" >
            <h2 className="text-balance text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] font-bold leading-tight tracking-[-0.02em]">{g.title}</h2>
            <p className="mt-1 text-sm">{g.hint}</p>
            <div className="mt-4">{g.body}</div>
          </div>
        ))}
        <div className="col-start-1 row-start-1 min-w-0">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.fieldset
            key={step}
            initial={{ opacity: 0, x: dir * slide }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -dir * slide }}
            transition={{ duration: reduce ? 0.01 : 0.32, ease: EASE }}
            className="min-w-0"
          >
            <legend className="contents">
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="text-balance text-[clamp(1.375rem,1.1rem+1vw,1.875rem)] font-bold leading-tight tracking-[-0.02em] text-white outline-none"
              >
                {q.title}
              </h2>
            </legend>
            <p className="mt-1 text-sm text-ink-soft">{q.hint}</p>
            <div className="mt-4">{q.body}</div>
          </motion.fieldset>
        </AnimatePresence>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => go(step - 1)}
          disabled={step === 0}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft transition-colors hover:text-ink disabled:invisible"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back
        </button>
        <button type="submit" disabled={!valid} className="btn-brand group disabled:cursor-not-allowed disabled:opacity-40">
          {step < TOTAL - 1 ? "Next" : "See how it works"}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
        </button>
      </div>
    </form>
  );
}

function clampCost(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return config.staffCostPerHour;
  return Math.min(config.staffCostMax, Math.max(config.staffCostMin, n));
}

function ChoiceGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;
}

function Choice({
  type,
  name,
  checked,
  onChange,
  title,
  sub,
  order,
}: {
  type: "radio" | "checkbox";
  name?: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  sub?: string;
  order?: number;
}) {
  return (
    <label
      className={cn(
        "group relative flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-[border-color,background-color] duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-magenta",
        checked ? "border-magenta/70 bg-magenta/[0.08]" : "border-line bg-white/[0.02] hover:border-white/25",
      )}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        aria-hidden
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center border transition-colors duration-300",
          type === "radio" ? "rounded-full" : "rounded-md",
          checked ? "border-magenta bg-magenta text-white" : "border-white/25",
        )}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold leading-snug text-ink">{title}</span>
        {sub && <span className="mt-0.5 block text-[13px] leading-snug text-ink-soft">{sub}</span>}
      </span>
      {order && type === "checkbox" && (
        <span className="ml-auto shrink-0 font-mono text-[11px] text-ink-soft" aria-hidden>
          {order === 1 ? "used in flow" : `#${order}`}
        </span>
      )}
    </label>
  );
}
