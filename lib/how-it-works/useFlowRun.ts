"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { config } from "./config";
import type { ResolvedFlow, Step } from "./engine";

/**
 * Plays a path as a timeline of beats: for each step, a wire beat (data
 * travelling in) then a node beat (the node working). React re-renders only
 * when the beat changes; per-frame work (the liquid fill, the packet dot,
 * the timer) goes to subscribers that write straight to the DOM.
 */

export type Beat = { step: number; phase: "wire" | "node"; ms: number; start: number };
export type RunStatus = "idle" | "playing" | "paused" | "finished";
export type Frame = { beat: number; progress: number; simSec: number };
type Listener = (f: Frame) => void;

export function buildBeats(rf: ResolvedFlow, steps: Step[], reduced: boolean): Beat[] {
  const beats: Beat[] = [];
  let start = 0;
  steps.forEach((s, i) => {
    if (i > 0 && !reduced) {
      beats.push({ step: i, phase: "wire", ms: config.pacing.wireMs, start });
      start += config.pacing.wireMs;
    }
    const ms = reduced ? config.pacing.reducedStepMs : config.pacing.nodeMs[rf.byId[s.nodeId].type];
    beats.push({ step: i, phase: "node", ms, start });
    start += ms;
  });
  return beats;
}

export function useFlowRun(beats: Beat[], steps: Step[]) {
  const [beat, setBeat] = useState(-1);
  const [status, setStatus] = useState<RunStatus>("idle");
  const [speed, setSpeedState] = useState<number>(1);

  const elapsed = useRef(0);
  const last = useRef<number | null>(null);
  const raf = useRef(0);
  const speedRef = useRef(1);
  const beatRef = useRef(-1);
  const listeners = useRef(new Set<Listener>());
  const total = beats.length ? beats[beats.length - 1].start + beats[beats.length - 1].ms : 0;

  const frameAt = useCallback(
    (ms: number): Frame => {
      if (!beats.length) return { beat: -1, progress: 0, simSec: 0 };
      if (ms >= total) return { beat: beats.length - 1, progress: 1, simSec: steps.at(-1)?.endSec ?? 0 };
      // Beats are few (< 100): a linear scan from the current one is cheap.
      let i = Math.max(0, Math.min(beatRef.current, beats.length - 1));
      while (i > 0 && beats[i].start > ms) i--;
      while (i < beats.length - 1 && beats[i].start + beats[i].ms <= ms) i++;
      const b = beats[i];
      const progress = Math.min(1, Math.max(0, (ms - b.start) / b.ms));
      const s = steps[b.step];
      const simSec = b.phase === "node" ? s.startSec + (s.endSec - s.startSec) * progress : s.startSec;
      return { beat: i, progress, simSec };
    },
    [beats, steps, total],
  );

  const emit = useCallback(
    (f: Frame) => {
      if (f.beat !== beatRef.current) {
        beatRef.current = f.beat;
        setBeat(f.beat);
      }
      listeners.current.forEach((l) => l(f));
    },
    [],
  );

  const tick = useCallback(
    (now: number) => {
      // Clamp the step so a backgrounded tab doesn't jump the run ahead.
      const dt = last.current === null ? 0 : Math.min(64, now - last.current);
      last.current = now;
      elapsed.current += dt * speedRef.current;
      const f = frameAt(elapsed.current);
      emit(f);
      if (elapsed.current >= total) {
        setStatus("finished");
        return;
      }
      raf.current = requestAnimationFrame(tick);
    },
    [emit, frameAt, total],
  );

  const stop = () => {
    cancelAnimationFrame(raf.current);
    last.current = null;
  };

  const play = useCallback(() => {
    stop();
    if (elapsed.current >= total) {
      elapsed.current = 0;
      beatRef.current = -1;
    }
    setStatus("playing");
    raf.current = requestAnimationFrame(tick);
  }, [tick, total]);

  const pause = useCallback(() => {
    stop();
    setStatus("paused");
  }, []);

  const replay = useCallback(() => {
    stop();
    elapsed.current = 0;
    beatRef.current = -1;
    setBeat(-1);
    setStatus("playing");
    raf.current = requestAnimationFrame(tick);
  }, [tick]);

  const setSpeed = useCallback((s: number) => {
    speedRef.current = s;
    setSpeedState(s);
  }, []);

  const subscribe = useCallback((l: Listener) => {
    listeners.current.add(l);
    return () => {
      listeners.current.delete(l);
    };
  }, []);

  /** Latest frame, for a subscriber mounting mid-run. */
  const current = useCallback(() => frameAt(elapsed.current), [frameAt]);

  // New path (scenario or answers changed): start over from the top.
  useEffect(() => {
    stop();
    elapsed.current = 0;
    beatRef.current = -1;
    setBeat(-1);
    setStatus("idle");
    return stop;
  }, [beats]);

  return useMemo(
    () => ({ beat, status, speed, play, pause, replay, setSpeed, subscribe, current }),
    [beat, status, speed, play, pause, replay, setSpeed, subscribe, current],
  );
}

export type FlowRun = ReturnType<typeof useFlowRun>;

/** What each node and wire looks like at a given beat. */
export function runState(beats: Beat[], steps: Step[], beatIndex: number, status: RunStatus, reduced: boolean) {
  const lit = new Set<number>();
  const done = new Map<string, number>(); // node id → completed visits
  let running: string | null = null;
  let activeWire: number | null = null;
  const finished = status === "finished";
  const b = beatIndex >= 0 ? beats[beatIndex] : null;
  const cur = b ? b.step : -1;

  steps.forEach((s, i) => {
    const past = i < cur || (finished && i <= cur);
    const arriving = i === cur && b?.phase === "node";
    // Reduced motion: the whole path is lit from the start (no travel);
    // only the node highlight moves, step by step.
    if (s.edge !== null && (past || arriving || reduced)) lit.add(s.edge);
    if (past) done.set(s.nodeId, (done.get(s.nodeId) ?? 0) + 1);
  });
  if (b && !finished) {
    if (b.phase === "node") running = steps[b.step].nodeId;
    else activeWire = steps[b.step].edge;
  }
  /** Index of the last completed step (for the log). */
  const completed = finished ? steps.length : Math.max(0, cur);
  return { lit, done, running, activeWire, completed, currentStep: cur };
}
