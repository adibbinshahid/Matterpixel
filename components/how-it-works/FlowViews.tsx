"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Check, Repeat } from "lucide-react";
import { formatDuration, formatNodeTime, type ResolvedFlow, type ResolvedNode, type Step } from "@/lib/how-it-works/engine";
import type { FlowEdge } from "@/lib/how-it-works/data";
import type { FlowRun, Frame, runState } from "@/lib/how-it-works/useFlowRun";
import { TriggerMark, toolIcons, typeIcons } from "./icons";

type RunView = ReturnType<typeof runState>;
type NodeState = "idle" | "running" | "done" | "skipped";

const PINK_A = "#ff2e93";
const PINK_B = "#ff9acb";

export function shortTool(name: string): string {
  return name.replace(/ Business API$| API$/, "");
}

/* ------------------------------------------------------------------ */
/* Node card                                                           */
/* ------------------------------------------------------------------ */

export function NodeCard({
  node,
  state,
  visits = 0,
  ports = true,
  badge = true,
  className,
  style,
}: {
  node: ResolvedNode;
  state: NodeState;
  visits?: number;
  ports?: boolean;
  badge?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const Icon = typeIcons[node.type] ?? toolIcons[node.icon];
  const done = state === "done";
  return (
    <div className={`hiw-node ${className ?? ""}`} data-type={node.type} data-state={state} style={style}>
      {ports && node.type !== "trigger" && <span className="hiw-port" style={{ left: -4.5 }} aria-hidden />}
      {ports && <span className="hiw-port" style={{ right: -4.5 }} aria-hidden />}
      {node.type === "trigger" && (
        <TriggerMark
          className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 fill-magenta text-magenta"
          strokeWidth={1.5}
          aria-hidden
        />
      )}
      <span className="hiw-tile" aria-hidden>
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block hyphens-auto text-[13.5px] font-semibold leading-[1.15] text-ink">{node.label}</span>
        <span className="mt-0.5 block truncate text-[11px] leading-tight text-ink-soft">{node.kind}</span>
      </span>
      {done && (
        <span className="hiw-tick" aria-hidden>
          <Check className="h-3 w-3" strokeWidth={3} />
        </span>
      )}
      {visits > 1 && (
        <span className="absolute -top-2 left-3 rounded-full border border-white/10 bg-[#1f2025] px-1.5 text-[10px] font-semibold leading-4 text-ink-soft">
          ×{visits}
        </span>
      )}
      {done && badge && (
        <span className="hiw-badge pointer-events-none absolute left-2 top-full mt-1.5 whitespace-nowrap rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] leading-none text-ink-soft">
          {shortTool(node.toolName)} · {formatNodeTime(node)}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Liquid flow: the one wire data is travelling along right now         */
/* ------------------------------------------------------------------ */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function LiquidFlow({ d, stroke, run, beat }: { d: string; stroke: string; run: FlowRun; beat: number }) {
  const flowRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const flow = flowRef.current;
    const glow = glowRef.current;
    const dot = dotRef.current;
    if (!flow || !glow || !dot) return;
    const len = flow.getTotalLength();
    const apply = (f: Frame) => {
      if (f.beat !== beat) return;
      const p = easeInOut(f.progress);
      const off = String(1 - p);
      flow.style.strokeDashoffset = off;
      glow.style.strokeDashoffset = off;
      const pt = flow.getPointAtLength(p * len);
      dot.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    };
    apply(run.current());
    return run.subscribe(apply);
  }, [d, run, beat]);

  return (
    <g aria-hidden>
      <path ref={glowRef} d={d} className="hiw-glow" stroke={stroke} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
      <path ref={flowRef} d={d} className="hiw-flow" stroke={stroke} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
      <g ref={dotRef}>
        <circle r={8} fill={PINK_A} opacity={0.28} />
        <circle r={3.5} fill="#fff" />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop: the node canvas                                            */
/* ------------------------------------------------------------------ */

/** Column and row pitch, square node size, label box width. */
const C = 118;
const R = 94;
const NS = 56;
const LW = C - 10;
const PAD_X = 52;
const PAD_TOP = 36;
const PAD_BOTTOM = 30;
const PAD_RIGHT = 70;

type Pt = { x: number; y: number };
type Geo = { d: string; a: Pt; b: Pt; label?: Pt };

function bez(a: Pt, c1: Pt, c2: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
  };
}

/** A polyline with rounded corners, the way n8n draws a wire that has to
 * go around something. */
function rounded(points: Pt[], r = 16): string {
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i - 1];
    const c = points[i];
    const n = points[i + 1];
    const inLen = Math.hypot(c.x - p.x, c.y - p.y);
    const outLen = Math.hypot(n.x - c.x, n.y - c.y);
    const k = Math.min(r, inLen / 2, outLen / 2);
    const s = { x: c.x - ((c.x - p.x) / inLen) * k, y: c.y - ((c.y - p.y) / inLen) * k };
    const e = { x: c.x + ((n.x - c.x) / outLen) * k, y: c.y + ((n.y - c.y) / outLen) * k };
    d += ` L${s.x} ${s.y} Q${c.x} ${c.y} ${e.x} ${e.y}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last.x} ${last.y}`;
}

function nodeBox(n: ResolvedNode): Pt {
  return { x: PAD_X + n.x * C + (C - NS) / 2, y: PAD_TOP + n.y * R };
}

function edgeGeometry(e: FlowEdge, from: ResolvedNode, to: ResolvedNode, laneY: number): Geo {
  const A = nodeBox(from);
  const B = nodeBox(to);
  // n8n wiring: out of the right side, into the left side.
  const a = { x: A.x + NS, y: A.y + NS / 2 };
  const b = { x: B.x, y: B.y + NS / 2 };

  if (e.wrap) {
    const x1 = a.x + 26;
    const x2 = b.x - 16;
    const pts = [a, { x: x1, y: a.y }, { x: x1, y: laneY }, { x: x2, y: laneY }, { x: x2, y: b.y }, b];
    return { d: rounded(pts, 18), a, b };
  }
  if (e.loop) {
    const top = Math.min(a.y, b.y) - (NS / 2 + 14);
    const x1 = a.x + 26;
    const x2 = b.x - 30;
    const pts = [a, { x: x1, y: a.y }, { x: x1, y: top }, { x: x2, y: top }, { x: x2, y: b.y }, b];
    return { d: rounded(pts, 14), a, b, label: { x: (x1 + x2) / 2, y: top } };
  }
  if (b.x - a.x < 30) {
    // Target straight below/above (or behind): route around the labels,
    // turning in the gap between the two nodes.
    const down = b.y > a.y;
    const gapY = down ? (A.y + NS + 36 + B.y) / 2 : (B.y + NS + 36 + A.y) / 2;
    const x1 = a.x + 20;
    const x2 = b.x - 20;
    const pts = [a, { x: x1, y: a.y }, { x: x1, y: gapY }, { x: x2, y: gapY }, { x: x2, y: b.y }, b];
    return { d: rounded(pts, 12), a, b, label: e.branch ? { x: (x1 + x2) / 2, y: gapY } : undefined };
  }
  const k = Math.max(30, (b.x - a.x) * 0.5);
  const c1 = { x: a.x + k, y: a.y };
  const c2 = { x: b.x - k, y: b.y };
  const room = Math.hypot(b.x - a.x, b.y - a.y) > 60;
  return {
    d: `M${a.x} ${a.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`,
    a,
    b,
    label: e.branch && room ? bez(a, c1, c2, b, 0.5) : undefined,
  };
}

function SquareNode({
  node,
  state,
  visits,
  style,
}: {
  node: ResolvedNode;
  state: NodeState;
  visits: number;
  style: CSSProperties;
}) {
  const Icon = typeIcons[node.type] ?? toolIcons[node.icon];
  const done = state === "done";
  const lit = state === "running" || done;
  return (
    <div className="absolute flex flex-col items-center text-center" style={{ ...style, width: LW }}>
      <div className="hiw-node hiw-sq" data-type={node.type} data-state={state} style={{ width: NS, height: NS }}>
        {node.type !== "trigger" && <span className="hiw-port" style={{ left: -4.5 }} aria-hidden />}
        <span className="hiw-port" style={{ right: -4.5 }} aria-hidden />
        {node.type === "trigger" && (
          <TriggerMark className="absolute -left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 fill-magenta text-magenta" strokeWidth={1.5} aria-hidden />
        )}
        <span className="hiw-tile" aria-hidden>
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </span>
        {done && (
          <span className="hiw-tick" aria-hidden>
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        )}
        {visits > 1 && (
          <span className="absolute -top-2 -left-2 rounded-full border border-white/10 bg-[#1f2025] px-1 text-[10px] font-semibold leading-4 text-ink-soft">
            ×{visits}
          </span>
        )}
        {done && (
          <span className="hiw-badge pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] leading-none text-[#3ddc97]">
            {formatDuration(node.durationSec)}
            {node.waitSec ? <span className="text-[#f5c46a]"> +{formatDuration(node.waitSec)} wait</span> : null}
          </span>
        )}
      </div>
      <span className="mt-1.5 line-clamp-2 text-[12px] font-semibold leading-[1.15] text-ink">{node.label}</span>
      <span className="mt-0.5 w-full truncate text-[10px] leading-tight text-ink-soft">{node.kind}</span>
      {node.subs && (
        <span className="mt-1 flex flex-wrap justify-center gap-1">
          {node.subs.map((s) => (
            <span
              key={s}
              className={`rounded-full border border-dashed px-1.5 text-[9px] leading-[15px] transition-colors duration-300 ${
                lit ? "border-[#8f9dff]/70 text-[#b7c0ff]" : "border-white/15 text-ink-soft"
              }`}
            >
              {s}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}

export function FlowCanvas({
  rf,
  steps,
  view,
  run,
  reduced,
  finished,
}: {
  rf: ResolvedFlow;
  steps: Step[];
  view: RunView;
  run: FlowRun;
  reduced: boolean;
  finished: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 1, x: 0, y: 0 });

  const { width, height, laneY, note } = useMemo(() => {
    const xs = rf.nodes.map((n) => n.x);
    const ys = rf.nodes.map((n) => n.y);
    const width = Math.max(...xs) * C + C + PAD_X + PAD_RIGHT;
    const height = Math.max(...ys) * R + NS + 64 + PAD_TOP + PAD_BOTTOM;
    // The lane a wrapping wire runs along: halfway across the gap between
    // the bands.
    const wrap = rf.edges.find((e) => e.wrap);
    let laneY = 0;
    if (wrap) {
      const fromY = rf.byId[wrap.from].y;
      const lower = rf.nodes.filter((n) => n.y > fromY + 1.6).map((n) => n.y);
      const upper = rf.nodes.filter((n) => n.y < Math.min(...lower)).map((n) => n.y);
      const bottomA = PAD_TOP + Math.max(...upper) * R + NS + 34;
      const topB = PAD_TOP + Math.min(...lower) * R - 14;
      laneY = (bottomA + topB) / 2;
    }
    // The sticky note sits in the free corner of the top band.
    const topBand = rf.nodes.filter((n) => n.y < 3);
    const note = wrap ? { x: PAD_X + (Math.max(...topBand.map((n) => n.x)) + 1.25) * C, y: PAD_TOP - 6 } : null;
    return { width, height, laneY, note };
  }, [rf]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      const scale = Math.min(1.25, w / width, h > 0 ? h / height : Infinity);
      setBox({ scale, x: Math.max(0, (w - width * scale) / 2), y: Math.max(0, (h - height * scale) / 2) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  const geos = useMemo(
    () => rf.edges.map((e) => edgeGeometry(e, rf.byId[e.from], rf.byId[e.to], laneY)),
    [rf, laneY],
  );
  const onPath = useMemo(() => new Set(steps.map((s) => s.nodeId)), [steps]);
  const stats = useMemo(() => {
    const decisions = rf.nodes.filter((n) => rf.edges.filter((e) => e.from === n.id && !e.side).length > 1).length;
    const loops = rf.edges.filter((e) => e.loop).length;
    const subs = rf.nodes.reduce((a, n) => a + (n.subs?.length ?? 0), 0);
    return { decisions, loops, subs };
  }, [rf]);

  const nodeState = (id: string): NodeState => {
    if (view.running === id) return "running";
    if (view.done.has(id)) return "done";
    if (finished && !onPath.has(id)) return "skipped";
    return "idle";
  };

  return (
    <div ref={wrapRef} className="hiw-canvas h-full w-full">
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width, height, transform: `translate(${box.x}px, ${box.y}px) scale(${box.scale})` }}
      >
        {note && (
          <div
            className="absolute rounded-xl border border-[#f5d76e]/25 bg-[#f5d76e]/[0.06] p-3 text-left"
            style={{ left: note.x, top: note.y, width: width - note.x - PAD_RIGHT + 30 }}
          >
            <p className="text-[12px] font-bold text-[#f5e3a1]">{rf.problem.label} · n8n workflow</p>
            <p className="mt-1 text-[11px] leading-snug text-[#d9cfa8]">
              {rf.nodes.length} nodes · {stats.subs} AI sub-nodes · {stats.decisions} decision points · {stats.loops} retry and wait loops.
              Every path is real; the canvas plays them one by one.
            </p>
          </div>
        )}
        <svg width={width} height={height} className="absolute inset-0 overflow-visible" aria-hidden>
          <defs>
            {geos.map((g, i) => (
              <linearGradient key={i} id={`${uid}-g${i}`} gradientUnits="userSpaceOnUse" x1={g.a.x} y1={g.a.y} x2={g.b.x} y2={g.b.y + 0.01}>
                <stop offset="0" stopColor={PINK_A} />
                <stop offset="1" stopColor={PINK_B} />
              </linearGradient>
            ))}
          </defs>
          {geos.map((g, i) => {
            const lit = view.lit.has(i);
            const e = rf.edges[i];
            return (
              <path
                key={i}
                d={g.d}
                className={`hiw-wire ${e.loop ? "hiw-wire-loop" : ""}`}
                data-lit={lit ? "" : undefined}
                style={lit ? { stroke: `url(#${uid}-g${i})` } : undefined}
                strokeOpacity={finished && !lit ? 0.45 : 1}
              />
            );
          })}
          {geos.map((g, i) => {
            const e = rf.edges[i];
            if (!g.label) return null;
            const text = e.branch ?? "loop";
            const w = text.length * 5.6 + 12;
            const lit = view.lit.has(i);
            return (
              <g key={`l${i}`} transform={`translate(${g.label.x - w / 2} ${g.label.y - 8})`}>
                <rect width={w} height={16} rx={8} fill="#0d0e11" stroke={lit ? PINK_A : "#2b2c33"} strokeOpacity={lit ? 0.6 : 1} />
                <text
                  x={w / 2}
                  y={11.5}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={600}
                  fill={lit ? "#ff9acb" : "#8e8f98"}
                  style={{ fontFamily: "var(--font-inter-tight), sans-serif" }}
                >
                  {text}
                </text>
              </g>
            );
          })}
          {!reduced && view.activeWire !== null && geos[view.activeWire] && (
            <LiquidFlow
              key={`${run.beat}`}
              d={geos[view.activeWire].d}
              stroke={`url(#${uid}-g${view.activeWire})`}
              run={run}
              beat={run.beat}
            />
          )}
        </svg>

        {rf.nodes.map((n) => {
          const p = nodeBox(n);
          return (
            <SquareNode
              key={n.id}
              node={n}
              state={nodeState(n.id)}
              visits={view.done.get(n.id) ?? 0}
              style={{ left: p.x - (LW - NS) / 2, top: p.y }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Phones: a vertical stepper of this run's path                        */
/* ------------------------------------------------------------------ */

const WIRE_H = 28;

export function FlowStepper({
  rf,
  steps,
  view,
  run,
  reduced,
  finished,
}: {
  rf: ResolvedFlow;
  steps: Step[];
  view: RunView;
  run: FlowRun;
  reduced: boolean;
  finished: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const d = `M12 0 L12 ${WIRE_H}`;
  return (
    <ol className="hiw-canvas hiw-stepper px-4 py-4 sm:px-6" aria-label="Workflow steps for this run">
      <svg width={0} height={0} className="absolute" aria-hidden>
        <defs>
          <linearGradient id={`${uid}-v`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={WIRE_H}>
            <stop offset="0" stopColor={PINK_A} />
            <stop offset="1" stopColor={PINK_B} />
          </linearGradient>
        </defs>
      </svg>
      {steps.map((s, i) => {
        const node = rf.byId[s.nodeId];
        const edge = s.edge !== null ? rf.edges[s.edge] : null;
        const prev = i > 0 ? steps[i - 1] : null;
        const state: NodeState =
          i < view.currentStep || (finished && i <= view.currentStep)
            ? "done"
            : i === view.currentStep && view.running
              ? "running"
              : "idle";
        const lit = s.edge !== null && view.lit.has(s.edge) && (i <= view.currentStep || reduced);
        const active = !reduced && view.activeWire !== null && i === view.currentStep && !view.running;
        const note = edge?.loop
          ? `Back to “${node.label}”`
          : edge?.branch && prev
            ? `${rf.byId[prev.nodeId].label} → ${edge.branch}`
            : null;
        return (
          <li key={i} className="relative">
            {i > 0 && (
              <div className="flex items-center gap-3 pl-[13px]" style={{ height: WIRE_H }}>
                <svg width={24} height={WIRE_H} className="shrink-0 overflow-visible" aria-hidden>
                  <path d={d} className={`hiw-wire ${edge?.loop ? "hiw-wire-loop" : ""}`} data-lit={lit ? "" : undefined} style={lit ? { stroke: `url(#${uid}-v)` } : undefined} />
                  {active && <LiquidFlow key={run.beat} d={d} stroke={`url(#${uid}-v)`} run={run} beat={run.beat} />}
                </svg>
                {note && (
                  <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${lit ? "text-[#ff9acb]" : "text-ink-soft"}`}>
                    {edge?.loop && <Repeat className="h-3 w-3" aria-hidden />}
                    {note}
                  </span>
                )}
              </div>
            )}
            <NodeCard node={node} state={state} ports={false} badge={false} className="pr-20" />
            {state === "done" && (
              <span className="hiw-badge pointer-events-none absolute right-3 top-auto bottom-[22px] whitespace-nowrap font-mono text-[10px] text-ink-soft" aria-hidden>
                {formatNodeTime(node)}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
