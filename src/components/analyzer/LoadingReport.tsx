"use client";

import { useEffect, useState } from "react";
import {
  Binoculars,
  Check,
  Circle,
  FileSearch,
  Gavel,
  HeartHandshake,
  LoaderCircle,
  ScanLine,
  ShieldCheck,
  TriangleAlert,
  X,
} from "lucide-react";
import { STAGE_ORDER, type StageState } from "@/lib/client/stages";
import type { StageId } from "@/lib/types";

interface LoadingReportProps {
  stages: Record<StageId, StageState>;
  onCancel: () => void;
}

const STAGE_ICONS = {
  evidence: Binoculars,
  analyst: FileSearch,
  skeptic: Gavel,
  explainer: HeartHandshake,
} as const;

export function LoadingReport({ stages, onCancel }: LoadingReportProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 500);
    return () => window.clearInterval(timer);
  }, []);

  const activeStages = STAGE_ORDER.map((id) => stages[id]);
  const completed = activeStages.filter((stage) => stage.status === "done" || stage.status === "fallback").length;
  const running = activeStages.find((stage) => stage.status === "running");
  const progress = Math.round((completed / STAGE_ORDER.length) * 100);

  return (
    <section
      className="card-surface relative overflow-hidden rounded-[28px] p-6 sm:p-8"
      aria-live="polite"
      aria-busy="true"
      aria-label="Analysis in progress"
    >
      <div className="bg-dots pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-full opacity-40" aria-hidden="true" />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-signal/20 bg-signal-soft text-signal">
            <ScanLine className="h-5 w-5" strokeWidth={2.2} />
            <span className="scan-line pointer-events-none absolute inset-x-1 top-1 h-4 rounded-full bg-signal/25 blur-[2px]" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow text-signal">Analysis in progress</p>
            <h2 className="mt-1 font-display text-[clamp(1.9rem,3.2vw,2.5rem)] leading-[1.02] tracking-[-0.015em] text-ink">
              Reading between the lines.
            </h2>
            <p className="mt-2 max-w-[460px] text-[13.5px] leading-relaxed text-ink-soft/68">
              {running
                ? `${running.name} is working. Four agents check the wording, the link, and the context.`
                : completed === STAGE_ORDER.length
                  ? "Finishing the report…"
                  : "Warming up the four agents…"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-line bg-paper/70 px-3 py-1.5 font-mono text-[11px] font-semibold text-ink-soft/70">
            {elapsed}s elapsed
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-line bg-paper-light px-3 text-[12px] font-bold text-ink-soft/75 transition-colors hover:border-ink/25 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
        </div>
      </div>

      <div className="relative mt-6">
        <div className="flex items-center justify-between text-[11.5px] font-semibold text-muted">
          <span>{completed} of {STAGE_ORDER.length} agents finished</span>
          <span className="font-mono">{progress}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-signal transition-[width] duration-500" style={{ width: `${Math.max(4, progress)}%` }} />
        </div>
      </div>

      <ol className="relative mt-6 space-y-2.5">
        {activeStages.map((stage) => {
          const Icon = STAGE_ICONS[stage.id];
          const isRunning = stage.status === "running";
          const isDone = stage.status === "done";
          const isFallback = stage.status === "fallback";
          return (
            <li
              key={stage.id}
              className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 transition-colors ${
                isRunning
                  ? "border-signal/30 bg-signal-soft/35"
                  : isFallback
                    ? "border-amber/30 bg-amber-soft/45"
                    : isDone
                      ? "border-line/80 bg-paper/55"
                      : "border-line/60 bg-transparent"
              }`}
            >
              <span
                className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
                  isRunning
                    ? "border-signal/25 bg-paper-light text-signal"
                    : isDone || isFallback
                      ? "border-line bg-paper-light text-ink-soft"
                      : "border-line/70 bg-paper/50 text-muted/45"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2.1} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className={`text-[14px] font-extrabold ${stage.status === "pending" ? "text-muted/50" : "text-ink"}`}>
                    {stage.name}
                  </p>
                  {isRunning ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-signal/10 px-2 py-0.5 text-[10.5px] font-bold text-signal">
                      <LoaderCircle className="h-3 w-3 animate-spin" /> Working
                    </span>
                  ) : null}
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2 py-0.5 text-[10.5px] font-bold text-teal">
                      <Check className="h-3 w-3" strokeWidth={2.8} /> Done
                    </span>
                  ) : null}
                  {isFallback ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-0.5 text-[10.5px] font-bold text-amber">
                      <TriangleAlert className="h-3 w-3" /> Fallback used
                    </span>
                  ) : null}
                  {stage.status === "pending" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-paper-dark/70 px-2 py-0.5 text-[10.5px] font-semibold text-muted/65">
                      <Circle className="h-2.5 w-2.5" /> Waiting
                    </span>
                  ) : null}
                </div>
                <p className={`mt-0.5 text-[12.5px] leading-snug ${stage.status === "pending" ? "text-muted/45" : "text-muted"}`}>
                  {isDone || isFallback ? (stage.summary ?? stage.role) : stage.role}
                </p>
                {isRunning && stage.engine ? (
                  <p className="mt-1.5 truncate font-mono text-[10.5px] text-ink-soft/55">engine: {stage.engine}</p>
                ) : null}
              </div>

              {isDone || isFallback ? (
                <span className="mt-1 shrink-0 font-mono text-[10.5px] text-muted/65">
                  {stage.durationMs !== undefined ? (stage.durationMs >= 1000 ? `${(stage.durationMs / 1000).toFixed(1)}s` : `${stage.durationMs}ms`) : ""}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="relative mt-6 grid gap-3 sm:grid-cols-[1.25fr_0.75fr]" aria-hidden="true">
        <div className="rounded-2xl border border-line/75 bg-paper/50 p-4">
          <div className="shimmer h-2.5 w-20 rounded-full" />
          <div className="shimmer mt-3 h-8 w-2/3 rounded-lg" />
          <div className="shimmer mt-4 h-2.5 w-full rounded-full" />
          <div className="shimmer mt-2 h-2.5 w-[86%] rounded-full" />
          <div className="shimmer mt-2 h-2.5 w-[62%] rounded-full" />
        </div>
        <div className="grid place-items-center rounded-2xl border border-line/75 bg-paper/50 p-4">
          <div>
            <div className="shimmer mx-auto h-20 w-20 rounded-full" />
            <div className="shimmer mx-auto mt-3 h-2.5 w-20 rounded-full" />
          </div>
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 pt-4 text-[12px] text-muted/75">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-teal" />
          No links are opened while you wait.
        </span>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.1em]">Local mode ≈ instant · LLM mode 10–30s</span>
      </div>
    </section>
  );
}
