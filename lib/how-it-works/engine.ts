/**
 * Turns the wizard's answers and a flow from data.ts into what the page
 * draws: filled-in nodes, the path one scenario takes through the graph
 * (branches and loops resolved), and the manual-vs-automated numbers.
 * Pure functions, no React.
 */

import { config } from "./config";
import {
  channels,
  fill,
  fillDeep,
  flows,
  industries,
  problems,
  tools,
  type ChannelId,
  type CostGroup,
  type FillContext,
  type Flow,
  type FlowEdge,
  type FlowNode,
  type IconKey,
  type IndustryId,
  type ProblemId,
  type Scenario,
} from "./data";

export type Answers = {
  industry: IndustryId;
  problem: ProblemId;
  channels: ChannelId[];
  volume: number;
  staffCost: number;
};

export type ResolvedNode = Omit<FlowNode, "tool" | "output" | "icon" | "kind"> & {
  toolName: string;
  /** The n8n node type shown on the canvas. */
  kind: string;
  icon: IconKey;
  costGroup: CostGroup;
  cost: number;
  log: string;
  output?: Record<string, unknown>;
};

export type ResolvedFlow = {
  flow: Flow;
  nodes: ResolvedNode[];
  byId: Record<string, ResolvedNode>;
  edges: FlowEdge[];
  ctx: FillContext;
  problem: (typeof problems)[number];
  industryLabel: string;
};

export function resolveFlow(a: Answers): ResolvedFlow {
  const flow = flows[a.problem];
  const industry = industries.find((i) => i.id === a.industry) ?? industries[0];
  const problem = problems.find((p) => p.id === a.problem) ?? problems[0];
  const channel = channels.find((c) => c.id === a.channels[0]) ?? channels[0];
  const ctx: FillContext = { labels: industry.labels, channel: tools[channel.tool].name };

  const nodes = flow.nodes.map((n): ResolvedNode => {
    const tool = tools[n.tool === "channel" ? channel.tool : n.tool];
    return {
      ...n,
      label: fill(n.label, ctx),
      subtitle: fill(n.subtitle, ctx),
      log: fill(n.log ?? n.label, ctx),
      toolName: tool.name,
      kind: n.kind ?? tool.name,
      icon: n.icon ?? tool.icon,
      costGroup: n.costGroup ?? tool.costGroup,
      cost: n.costFrom === "channel" ? config.channelFeeUsd[channel.id] : n.costUsd,
      output: n.output ? fillDeep(n.output, ctx) : undefined,
    };
  });

  return {
    flow,
    nodes,
    byId: Object.fromEntries(nodes.map((n) => [n.id, n])),
    edges: flow.edges,
    ctx,
    problem: { ...problem, blurb: fill(problem.blurb, ctx), volumeQuestion: fill(problem.volumeQuestion, ctx) },
    industryLabel: industry.label,
  };
}

/** One beat of a run: arrive at a node (over an edge), do its work. */
export type Step = {
  nodeId: string;
  /** Index into flow.edges of the wire that led here; null for the trigger. */
  edge: number | null;
  /** Branch taken out of this node, when it had a choice. */
  branch?: string;
  /** Which visit to this node this is (0-based); loops revisit. */
  visit: number;
  startSec: number;
  endSec: number;
};

const MAX_STEPS = 40;

/** The trigger: the first trigger node, else the first node nothing points to. */
function startNode(flow: Flow): string {
  const trigger = flow.nodes.find((n) => n.type === "trigger");
  if (trigger) return trigger.id;
  const targets = new Set(flow.edges.filter((e) => !e.loop).map((e) => e.to));
  return (flow.nodes.find((n) => !targets.has(n.id)) ?? flow.nodes[0]).id;
}

/** Walk the graph the way one scenario goes. */
export function buildPath(rf: ResolvedFlow, scenario: Scenario | undefined): Step[] {
  const steps: Step[] = [];
  const visits: Record<string, number> = {};
  let current: string | undefined = startNode(rf.flow);
  let edge: number | null = null;
  let t = 0;

  while (current && steps.length < MAX_STEPS) {
    const node = rf.byId[current];
    if (!node) break;
    const visit = visits[current] ?? 0;
    visits[current] = visit + 1;

    const all = rf.edges.map((e, i) => ({ e, i })).filter(({ e }) => e.from === current);
    const out = all.filter(({ e }) => !e.side);
    const choices = scenario?.choices[current];
    let next = out[0];
    let branch: string | undefined;
    if (choices?.length) {
      branch = choices[Math.min(visit, choices.length - 1)];
      next = out.find(({ e }) => e.branch === branch) ?? out[0];
    } else if (next?.e.branch) {
      branch = next.e.branch;
    }

    steps.push({ nodeId: current, edge, branch, visit, startSec: t, endSec: t + node.durationSec });
    t += node.durationSec;
    // Side outputs (acknowledge, mark as read, log) run, then the main
    // path carries on from this node.
    for (const { e, i } of all.filter(({ e }) => e.side)) {
      const side = rf.byId[e.to];
      if (!side) continue;
      steps.push({ nodeId: e.to, edge: i, visit: 0, startSec: t, endSec: t + side.durationSec });
      t += side.durationSec;
    }
    current = next?.e.to;
    edge = next ? next.i : null;
  }
  return steps;
}

export type Metrics = {
  /** Trigger to final node, seconds. */
  autoSeconds: number;
  /** Until the customer hears back, seconds. */
  autoCustomerWaitSec: number;
  autoToolCost: number;
  breakdown: { group: CostGroup; usd: number }[];
  /** Staff minutes still spent per item (human-approval steps). */
  autoStaffMinutes: number;
  autoCostPerItem: number;
  manualMinutes: number;
  manualCostPerItem: number;
  manualCustomerWaitMin: number;
  perMonth: number;
  manualMonthlyHours: number;
  manualMonthlyCost: number;
  autoMonthlyHours: number;
  autoMonthlyCost: number;
  savedHours: number;
  savedUsd: number;
};

export function computeMetrics(rf: ResolvedFlow, steps: Step[], volume: number, staffCost: number): Metrics {
  const groups: Record<CostGroup, number> = { Claude: 0, n8n: 0, Channel: 0, Apps: 0 };
  let autoStaffSec = 0;
  for (const s of steps) {
    const n = rf.byId[s.nodeId];
    groups[n.costGroup] += n.cost;
    if (n.type === "human") autoStaffSec += n.durationSec;
  }
  const autoToolCost = Object.values(groups).reduce((a, b) => a + b, 0);
  const autoSeconds = steps.at(-1)?.endSec ?? 0;
  const first = rf.flow.firstResponseNodeId
    ? steps.find((s) => s.nodeId === rf.flow.firstResponseNodeId && !isRetried(rf, steps, s))
    : undefined;
  const autoStaffMinutes = autoStaffSec / 60;
  const autoCostPerItem = autoToolCost + (autoStaffMinutes / 60) * staffCost;

  const manualMinutes = rf.flow.manualSteps.reduce((a, s) => a + s.minutes, 0);
  const manualCostPerItem = (manualMinutes / 60) * staffCost;
  const perMonth = volume * config.weeksToMonth;

  const manualMonthlyHours = (manualMinutes * perMonth) / 60;
  const autoMonthlyHours = (autoStaffMinutes * perMonth) / 60;
  const manualMonthlyCost = manualCostPerItem * perMonth;
  const autoMonthlyCost = autoCostPerItem * perMonth;

  return {
    autoSeconds,
    autoCustomerWaitSec: first ? first.endSec : autoSeconds,
    autoToolCost,
    breakdown: (Object.keys(groups) as CostGroup[]).map((group) => ({ group, usd: groups[group] })),
    autoStaffMinutes,
    autoCostPerItem,
    manualMinutes,
    manualCostPerItem,
    manualCustomerWaitMin: rf.flow.manualCustomerWaitMinutes,
    perMonth,
    manualMonthlyHours,
    manualMonthlyCost,
    autoMonthlyHours,
    autoMonthlyCost,
    savedHours: Math.max(0, manualMonthlyHours - autoMonthlyHours),
    savedUsd: Math.max(0, manualMonthlyCost - autoMonthlyCost),
  };
}

/** A send that failed and was retried doesn't count as the reply landing. */
function isRetried(rf: ResolvedFlow, steps: Step[], s: Step): boolean {
  const next = rf.edges.find((e) => e.from === s.nodeId && e.branch === s.branch);
  return !!next && rf.byId[next.to]?.type === "error";
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatDuration(sec: number): string {
  if (sec < 0.1) return `${Number(sec.toFixed(2))} s`;
  if (sec < 60) return `${sec < 10 ? sec.toFixed(1) : Math.round(sec)} s`;
  if (sec < 3600) {
    const m = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    return s ? `${m} min ${s} s` : `${m} min`;
  }
  if (sec < 86400) {
    const h = Math.floor(sec / 3600);
    const m = Math.round((sec % 3600) / 60);
    return m ? `${h} h ${m} min` : `${h} h`;
  }
  const d = sec / 86400;
  return `${Number.isInteger(d) ? d : d.toFixed(1)} day${d === 1 ? "" : "s"}`;
}

/** "0.01 s", or "0.01 s + waits 1 day" for a Wait node. */
export function formatNodeTime(n: { durationSec: number; waitSec?: number }): string {
  return n.waitSec ? `${formatDuration(n.durationSec)} + waits ${formatDuration(n.waitSec)}` : formatDuration(n.durationSec);
}

export function formatMinutes(min: number): string {
  if (min === 0) return "0 min";
  if (min < 1) return `${Math.round(min * 60)} s`;
  return formatDuration(min * 60);
}

/** Clock-style readout for the live timer: 00:01.4, 15:02.3, 1:00:02. */
export function formatClock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const ss = s.toFixed(1).padStart(4, "0");
  if (h) return `${h}:${String(m).padStart(2, "0")}:${ss.slice(0, 2)}`;
  return `${String(m).padStart(2, "0")}:${ss}`;
}

/** Small amounts keep their fractions of a cent ($0.0151); big ones round. */
export function formatUsd(usd: number): string {
  if (usd === 0) return "$0";
  if (usd < 0.1) return `$${usd.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
  if (usd < 100) return `$${usd.toFixed(2)}`;
  return `$${Math.round(usd).toLocaleString("en-US")}`;
}

export function formatHours(h: number): string {
  if (h < 10) return `${h.toFixed(1).replace(/\.0$/, "")} h`;
  return `${Math.round(h).toLocaleString("en-US")} h`;
}
