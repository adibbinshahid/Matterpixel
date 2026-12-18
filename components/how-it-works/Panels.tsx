"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { config } from "@/lib/how-it-works/config";
import {
  formatClock,
  formatDuration,
  formatHours,
  formatMinutes,
  formatUsd,
  type Metrics,
  type ResolvedFlow,
  type Step,
} from "@/lib/how-it-works/engine";
import type { CostGroup } from "@/lib/how-it-works/data";
import type { FlowRun, RunStatus } from "@/lib/how-it-works/useFlowRun";
import { cn } from "@/lib/utils";

const PANEL = "rounded-[1.25rem] border border-line bg-paper-2/80";

/* ------------------------------------------------------------------ */
/* Execution log + JSON preview                                        */
/* ------------------------------------------------------------------ */

/** A step whose next stop is an error handler failed. */
function failedAt(rf: ResolvedFlow, steps: Step[], i: number): boolean {
  const next = steps[i + 1];
  return !!next && rf.byId[next.nodeId].type === "error";
}

function outputFor(rf: ResolvedFlow, steps: Step[], i: number): Record<string, unknown> {
  const s = steps[i];
  const n = rf.byId[s.nodeId];
  if (failedAt(rf, steps, i)) return { status: "failed", error: "timeout", handledBy: "error branch" };
  const base = n.output ?? { ok: true };
  if (n.type === "if" || n.type === "switch") return { ...base, branch: s.branch };
  if (n.type === "error") return { ...base, attempt: s.visit + 1 };
  return base;
}

export function ExecutionPanel({ rf, steps, completed }: { rf: ResolvedFlow; steps: Step[]; completed: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const lines = steps.slice(0, completed);
  const selected = picked !== null && picked < completed ? picked : completed - 1;

  // A new run clears the pick; a new line follows the tail.
  useEffect(() => {
    if (completed === 0) setPicked(null);
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [completed]);

  const json = selected >= 0 ? JSON.stringify(outputFor(rf, steps, selected), null, 2) : null;

  return (
    <div className={cn(PANEL, "flex h-full min-w-0 flex-col overflow-hidden")}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-1.5">
        <h3 className="text-[13px] font-bold text-ink">Execution</h3>
        <span className="text-[10.5px] text-ink-soft">Sample data, not real</span>
      </div>
      <div className="grid min-h-0 flex-1 sm:grid-cols-[1.45fr_1fr]">
      <ol
        ref={listRef}
        data-lenis-prevent
        className="h-36 overflow-y-auto overscroll-contain px-1.5 py-1.5 font-mono text-[10.5px] leading-[1.55] sm:h-full"
        aria-label="Execution log"
      >
        {lines.length === 0 && <li className="px-2 py-1 text-ink-soft">Waiting for the trigger…</li>}
        {lines.map((s, i) => {
          const n = rf.byId[s.nodeId];
          const failed = failedAt(rf, steps, i);
          const tone =
            n.type === "error" || failed ? "text-[#ff8f8f]" : n.type === "human" ? "text-[#f7c66c]" : n.type === "wait" ? "text-ink-soft" : "text-[#3ddc97]";
          const mark = n.type === "error" || failed ? "✕" : n.type === "wait" ? "…" : "✓";
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => setPicked(i)}
                aria-pressed={i === selected}
                className={cn(
                  "flex w-full gap-1.5 rounded px-1.5 text-left transition-colors",
                  i === selected ? "bg-white/[0.06]" : "hover:bg-white/[0.03]",
                )}
              >
                <span className="shrink-0 tabular-nums text-ink-soft">{formatClock(s.endSec)}</span>
                <span className={cn("shrink-0", tone)} aria-hidden>
                  {mark}
                </span>
                <span className="min-w-0 truncate text-ink" title={n.log}>
                  {failed ? `${n.label}: failed` : n.log}
                  {s.branch && (n.type === "if" || n.type === "switch") && <span className="text-[#ff9acb]"> → {s.branch}</span>}
                  <span className="text-ink-soft"> · {shortName(n.toolName)} {formatDuration(n.durationSec)}{n.waitSec ? ` (waits ${formatDuration(n.waitSec)}, not counted)` : ""}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="flex min-h-0 flex-col border-t border-line p-2 sm:border-l sm:border-t-0">
        <div className="flex items-center justify-between gap-2 text-[10.5px] text-ink-soft">
          <span className="truncate">{selected >= 0 ? `Output · ${rf.byId[steps[selected].nodeId].label}` : "Output"}</span>
          <span>JSON</span>
        </div>
        <pre
          data-lenis-prevent
          className="mt-1 h-28 overflow-auto rounded-md bg-black/40 p-2 font-mono text-[10px] leading-snug text-[#c9cad2] sm:h-auto sm:min-h-0 sm:flex-1"
        >
          {json ?? "{ }"}
        </pre>
      </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live metrics                                                        */
/* ------------------------------------------------------------------ */

export function LiveMetrics({
  rf,
  steps,
  completed,
  run,
  status,
  metrics,
}: {
  rf: ResolvedFlow;
  steps: Step[];
  completed: number;
  run: FlowRun;
  status: RunStatus;
  metrics: Metrics;
}) {
  const timerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = timerRef.current;
    if (!el) return;
    let last = "";
    const apply = (f: { simSec: number }) => {
      const t = formatClock(f.simSec);
      if (t !== last) el.textContent = last = t;
    };
    apply(run.current());
    return run.subscribe(apply);
  }, [run]);

  const live = useMemo(() => {
    const groups: Record<CostGroup, number> = { Claude: 0, n8n: 0, Channel: 0, Apps: 0 };
    let heardBack: number | null = null;
    steps.slice(0, completed).forEach((s, i) => {
      const n = rf.byId[s.nodeId];
      groups[n.costGroup] += n.cost;
      const next = steps[i + 1];
      const failed = next && rf.byId[next.nodeId].type === "error" && s.nodeId === rf.flow.firstResponseNodeId;
      if (heardBack === null && s.nodeId === rf.flow.firstResponseNodeId && !failed) heardBack = s.endSec;
    });
    return { groups, total: Object.values(groups).reduce((a, b) => a + b, 0), heardBack };
  }, [rf, steps, completed]);

  const finished = status === "finished";
  const unit = rf.problem.unit;

  return (
    <div className={cn(PANEL, "h-full min-w-0 p-3")}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-ink">This run, live</h3>
        <span className="rounded-full border border-line px-1.5 text-[10px] font-semibold leading-5 text-ink-soft">Sped up</span>
      </div>

      <dl className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5">
        <div className="col-span-2">
          <dt className="text-[11px] text-ink-soft">Working time · waits not counted</dt>
          <dd className="flex items-baseline gap-2">
            <span ref={timerRef} className="font-mono text-[1.625rem] font-semibold tabular-nums tracking-tight text-white" aria-hidden>
              00:00.0
            </span>
            <span className={cn("text-xs font-semibold", finished ? "text-[#3ddc97]" : "text-ink-soft")}>
              {finished ? "done" : status === "playing" ? "running" : status === "paused" ? "paused" : ""}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-ink-soft">Cost per {unit}</dt>
          <dd className="font-mono text-base font-semibold tabular-nums text-white">{formatUsd(live.total)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-ink-soft">{rf.flow.firstResponseNodeId ? `${cap(rf.ctx.labels.customer)} hears back in` : "Staff time"}</dt>
          <dd className="font-mono text-base font-semibold tabular-nums text-white">
            {rf.flow.firstResponseNodeId
              ? live.heardBack !== null
                ? formatDuration(live.heardBack)
                : finished
                  ? "no reply"
                  : "…"
              : formatMinutes(metrics.autoStaffMinutes)}
          </dd>
        </div>
      </dl>
      <p className="mt-2 border-t border-line pt-1.5 font-mono text-[10px] leading-snug text-ink-soft">
        {(["Claude", "n8n", "Channel", "Apps"] as CostGroup[])
          .map((g) => `${g === "Channel" ? "channel fee" : g} ${formatUsd(live.groups[g])}`)
          .join(" · ")}
      </p>

      {/* One announcement per run, not one per frame. */}
      <p className="sr-only" aria-live="polite">
        {finished
          ? `Run finished. Automated: ${formatDuration(metrics.autoSeconds)} of working time, waits not counted, ${formatUsd(metrics.autoCostPerItem)} per ${unit}. By hand: ${formatMinutes(metrics.manualMinutes)} of work and ${formatUsd(metrics.manualCostPerItem)} per ${unit}.`
          : ""}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Manual vs automated                                                 */
/* ------------------------------------------------------------------ */

export function Comparison({
  rf,
  metrics: m,
  volume,
  staffCost,
  onStaffCost,
  scenarioLabel,
}: {
  rf: ResolvedFlow;
  metrics: Metrics;
  volume: number;
  staffCost: number;
  onStaffCost: (n: number) => void;
  scenarioLabel: string;
}) {
  const [text, setText] = useState(String(staffCost));
  useEffect(() => setText(String(staffCost)), [staffCost]);

  const unit = rf.problem.unit;
  const hasWait = rf.flow.manualCustomerWaitMinutes > 0 && !!rf.flow.firstResponseNodeId;
  const monthly = Math.round(m.perMonth);

  const rows: [string, string, string][] = [
    [`Cost / ${unit}`, formatUsd(m.manualCostPerItem), formatUsd(m.autoCostPerItem)],
    ...(hasWait
      ? [[`${cap(rf.ctx.labels.customer)} waits`, formatMinutes(m.manualCustomerWaitMin), formatDuration(m.autoCustomerWaitSec)] as [string, string, string]]
      : []),
    [`Cost / month`, formatUsd(m.manualMonthlyCost), formatUsd(m.autoMonthlyCost)],
  ];

  return (
    <section aria-labelledby="hiw-compare" className={cn(PANEL, "h-full min-w-0 p-3")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id="hiw-compare" className="text-[13px] font-bold text-ink">
            By hand vs automated
          </h3>
          <p className="text-[10px] leading-tight text-ink-soft" title={`Typical run: ${scenarioLabel}`}>
            {volume}/wk ≈ {monthly.toLocaleString("en-US")}/mo · typical estimates, not client results
          </p>
        </div>
        <label className="flex shrink-0 items-center rounded-lg border border-line bg-paper-2 px-2 text-sm focus-within:border-magenta">
          <span className="sr-only">Staff cost per hour, US dollars</span>
          <span className="text-ink-soft" aria-hidden>
            $
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={config.staffCostMin}
            max={config.staffCostMax}
            step="0.5"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              const n = Number(e.target.value);
              if (Number.isFinite(n) && n >= config.staffCostMin && n <= config.staffCostMax) onStaffCost(n);
            }}
            className="min-h-8 w-11 bg-transparent px-1 text-ink outline-none"
          />
          <span className="text-[11px] text-ink-soft" aria-hidden>
            /h
          </span>
        </label>
      </div>

      <div aria-live="polite">
        <table className="mt-1 w-full text-sm">
          <thead>
            <tr className="text-[10px] uppercase tracking-[0.1em]">
              <th scope="col" className="pb-0.5 text-left font-semibold text-ink-soft">
                <span className="sr-only">Measure</span>
              </th>
              <th scope="col" className="pb-0.5 text-right font-semibold text-ink-soft">
                By hand
              </th>
              <th scope="col" className="pb-0.5 text-right font-semibold text-magenta">
                Automated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(([k, a, b]) => (
              <tr key={k}>
                <th scope="row" className="py-[3px] text-left text-[12px] font-normal text-ink-soft">
                  {k}
                </th>
                <td className="py-[3px] pl-2 text-right font-mono text-[12px] tabular-nums text-white">{a}</td>
                <td className="py-[3px] pl-2 text-right font-mono text-[12px] font-semibold tabular-nums text-white">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1.5 rounded-lg border border-magenta/40 bg-magenta/[0.08] px-2.5 py-1 text-[13px] font-semibold text-white">
          Saved: {formatHours(m.savedHours).replace(" h", " hours")} and {formatUsd(m.savedUsd)} per month
        </p>
      </div>

    </section>
  );
}

function shortName(name: string): string {
  return name.replace(/ Business API$| API$/, "");
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
