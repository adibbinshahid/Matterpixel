"use client";

import { useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Pause, Play, Workflow, X } from "lucide-react";
import { channels, fill } from "@/lib/how-it-works/data";
import { buildPath, computeMetrics, formatNodeTime, resolveFlow, type Answers, type ResolvedFlow, type Step } from "@/lib/how-it-works/engine";
import { buildBeats, runState, useFlowRun } from "@/lib/how-it-works/useFlowRun";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { Wizard } from "./Wizard";
import { FlowCanvas, FlowStepper } from "./FlowViews";
import { Comparison, ExecutionPanel, LiveMetrics } from "./Panels";
import { HowItWorksCta } from "./HowItWorksCta";
import { typeLabel } from "./icons";
import "./how-it-works.css";

/** Pause between one finished run and the next scenario starting. */
const LOOP_GAP_MS = 1600;

function useIsDesktop(): boolean {
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setDesktop(mq.matches);
    const on = (e: MediaQueryListEvent) => setDesktop(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return desktop;
}

/**
 * The wizard sits on the page; its answer opens the flow in a full-screen
 * popup: canvas on top, the execution log, live numbers, the comparison and
 * the call to action in one strip underneath. From 1280px wide it all fits
 * one screen; narrower screens scroll inside the popup.
 */
export function HowItWorksExplorer() {
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div>
        <Wizard
          initial={answers}
          onDone={(a) => {
            setAnswers(a);
            setOpen(true);
          }}
        />
        {answers && !open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline underline-offset-4 [text-decoration-color:color-mix(in_srgb,currentColor_40%,transparent)] hover:decoration-magenta"
          >
            <Workflow className="h-4 w-4" aria-hidden />
            Open the workflow again
          </button>
        )}
      </div>

      <Dialog.Root open={open && !!answers} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/70" />
          <Dialog.Content
            data-lenis-prevent
            aria-describedby={undefined}
            className="home fixed inset-0 z-[100] flex flex-col overflow-y-auto overscroll-contain bg-[#0b0c0e] xl:overflow-hidden"
          >
            {answers && <Result answers={answers} setAnswers={setAnswers} onClose={() => setOpen(false)} />}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function Result({
  answers,
  setAnswers,
  onClose,
}: {
  answers: Answers;
  setAnswers: (a: Answers) => void;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [userPaused, setUserPaused] = useState(false);

  const rf = useMemo(() => resolveFlow(answers), [answers.industry, answers.problem, answers.channels]); // eslint-disable-line react-hooks/exhaustive-deps
  const scenarios = rf.flow.scenarios;
  const count = Math.max(1, scenarios.length);
  const scenario = scenarios[scenarioIdx % count];
  const steps = useMemo(() => buildPath(rf, scenario), [rf, scenario]);
  const beats = useMemo(() => buildBeats(rf, steps, reduced), [rf, steps, reduced]);
  const run = useFlowRun(beats, steps);
  const view = runState(beats, steps, run.beat, run.status, reduced);

  // The comparison holds still on the typical run (the first scenario);
  // only the live card follows the loop.
  const typicalSteps = useMemo(() => buildPath(rf, scenarios[0]), [rf, scenarios]);
  const metrics = useMemo(
    () => computeMetrics(rf, typicalSteps, answers.volume, answers.staffCost),
    [rf, typicalSteps, answers.volume, answers.staffCost],
  );
  const liveMetrics = useMemo(
    () => computeMetrics(rf, steps, answers.volume, answers.staffCost),
    [rf, steps, answers.volume, answers.staffCost],
  );

  const { status, play, pause } = run;
  useEffect(() => {
    if (!userPaused && (status === "idle" || status === "paused")) play();
    if (userPaused && status === "playing") pause();
  }, [userPaused, status, play, pause, beats]);

  // Loop for ever through the scenarios: every branch gets its turn.
  useEffect(() => {
    if (status !== "finished" || userPaused) return;
    const t = setTimeout(() => setScenarioIdx((i) => i + 1), LOOP_GAP_MS);
    return () => clearTimeout(t);
  }, [status, userPaused, beats]);

  const finished = status === "finished";
  const channelLabels = answers.channels.map((c) => channels.find((x) => x.id === c)?.label).join(", ");
  const scenarioLabel = scenario ? fill(scenario.label, rf.ctx) : "Default";
  const iconBtn =
    "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-ink transition-colors hover:border-white/30";

  return (
    <>
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-3 py-2 sm:px-4">
        <div className="min-w-0 flex-1">
          <Dialog.Title className="truncate text-[15px] font-bold text-white sm:text-base">
            {rf.problem.label}, for a {rf.ctx.labels.business}
          </Dialog.Title>
          <p className="truncate text-[11px] text-ink-soft">
            {rf.industryLabel} · {channelLabels} · {answers.volume} a week
            {rf.flow.status === "draft" && process.env.NODE_ENV === "development" ? " · draft content" : ""}
          </p>
        </div>
        <p className="order-last w-full truncate rounded-full border border-white/10 px-3 py-1 text-xs text-ink-soft sm:order-none sm:w-auto sm:max-w-[45%]" aria-live="polite">
          <span className="font-mono text-[11px] tabular-nums">
            {(scenarioIdx % count) + 1}/{count}
          </span>{" "}
          <span className="font-semibold text-ink">{scenarioLabel}</span>
        </p>
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Play the animation" : "Pause the animation"}
          className={iconBtn}
        >
          {userPaused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </button>
        <button type="button" onClick={onClose} className="min-h-9 text-sm font-semibold text-ink-soft hover:text-white">
          Edit answers
        </button>
        <Dialog.Close aria-label="Close" className={iconBtn}>
          <X className="h-4 w-4" aria-hidden />
        </Dialog.Close>
      </header>

      <div className="relative shrink-0 p-2 sm:p-3 lg:h-[64vh] xl:h-auto xl:min-h-0 xl:flex-1 xl:pb-0">
        {desktop ? (
          <FlowCanvas rf={rf} steps={steps} view={view} run={run} reduced={reduced} finished={finished} />
        ) : (
          <FlowStepper rf={rf} steps={steps} view={view} run={run} reduced={reduced} finished={finished} />
        )}
        <p className="pointer-events-none mt-1 text-[10px] leading-snug text-ink-soft xl:absolute xl:bottom-2 xl:left-5 xl:mt-0">
          Illustrated explainer, not a live demo: sample data, nothing is sent, sped up. Logos and names belong to their owners.
        </p>
        <FlowList rf={rf} steps={steps} scenarioLabel={scenarioLabel} />
      </div>

      <div className="grid shrink-0 gap-2 p-2 sm:grid-cols-2 sm:p-3 xl:h-[212px] xl:grid-cols-[1.4fr_0.8fr_1fr_0.95fr] xl:grid-rows-[100%] xl:[&>*]:min-h-0">
        <ExecutionPanel rf={rf} steps={steps} completed={view.completed} />
        <LiveMetrics rf={rf} steps={steps} completed={view.completed} run={run} status={status} metrics={liveMetrics} />
        <Comparison
          rf={rf}
          metrics={metrics}
          volume={answers.volume}
          staffCost={answers.staffCost}
          onStaffCost={(n) => setAnswers({ ...answers, staffCost: n })}
          scenarioLabel={scenarios[0] ? fill(scenarios[0].label, rf.ctx) : "default"}
        />
        <div className="sticky bottom-2 sm:static xl:h-full">
          <HowItWorksCta answers={answers} business={rf.ctx.labels.business} />
        </div>
      </div>
    </>
  );
}

/** The text alternative for screen readers: this run's path as an ordered
 * list, naming the branches it didn't take at each fork. */
function FlowList({ rf, steps, scenarioLabel }: { rf: ResolvedFlow; steps: Step[]; scenarioLabel: string }) {
  return (
    <div className="sr-only">
      <h3>Workflow steps, as text. This run: {scenarioLabel}</h3>
      <ol>
        {steps.map((s, i) => {
          const n = rf.byId[s.nodeId];
          const forks = rf.edges.filter((e) => e.from === s.nodeId && e.branch);
          const edge = s.edge !== null ? rf.edges[s.edge] : null;
          return (
            <li key={i}>
              {edge?.loop ? "Loops back: " : ""}
              {n.label} ({typeLabel[n.type]}, {n.kind}, {formatNodeTime(n)}). {n.subtitle}.
              {forks.length > 1 && ` Branches: ${forks.map((f) => f.branch).join(" / ")}. This run takes ${s.branch}.`}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
