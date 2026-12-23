"use client";

import {
  Binoculars,
  Check,
  ChevronDown,
  Cpu,
  FileSearch,
  Gavel,
  HeartHandshake,
  Server,
  Sparkles,
  TriangleAlert,
  Workflow,
} from "lucide-react";
import type { AgentTraceStep, Language, StageId } from "@/lib/types";
import { RESULT_COPY, formatDuration } from "./result-utils";

interface AgentTraceProps {
  trace: AgentTraceStep[];
  mode: "local" | "hybrid";
  language: Language;
}

const STEP_ICONS: Record<StageId, typeof Binoculars> = {
  evidence: Binoculars,
  analyst: FileSearch,
  skeptic: Gavel,
  explainer: HeartHandshake,
};

const STEP_ACCENT: Record<StageId, string> = {
  evidence: "border-teal/20 bg-teal-soft text-teal",
  analyst: "border-signal/20 bg-signal-soft text-signal",
  skeptic: "border-amber/25 bg-amber-soft text-amber",
  explainer: "border-ink/10 bg-paper-dark text-ink-soft",
};

export function AgentTrace({ trace, mode, language }: AgentTraceProps) {
  const copy = RESULT_COPY[language];
  const hiClass = language === "hi" ? "font-hi" : "";

  return (
    <section className="card-surface rounded-[26px] p-5 sm:p-6" aria-label={copy.trace}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-paper-dark text-ink-soft">
            <Workflow className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div>
            <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>{copy.trace}</h3>
            <p className={`mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-muted ${hiClass}`}>{copy.traceSub}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
            mode === "hybrid"
              ? "border-signal/20 bg-signal-soft/70 text-signal-dark"
              : "border-teal/20 bg-teal-soft/70 text-teal"
          } ${hiClass}`}
        >
          {mode === "hybrid" ? <Sparkles className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}
          {mode === "hybrid" ? copy.hybridEngine : copy.localEngine}
        </span>
      </div>

      <ol className="relative mt-5 space-y-2.5">
        {trace.map((step) => {
          const Icon = STEP_ICONS[step.id];
          const fallback = step.status === "fallback";
          return (
            <li key={step.id} className="rounded-2xl border border-line/80 bg-paper/45 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${STEP_ACCENT[step.id]}`}>
                    <Icon className="h-4 w-4" strokeWidth={2.1} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-[14px] font-extrabold tracking-[-0.01em] text-ink">{step.name}</h4>
                      {fallback ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-0.5 text-[10px] font-bold text-amber">
                          <TriangleAlert className="h-3 w-3" /> Fallback
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2 py-0.5 text-[10px] font-bold text-teal">
                          <Check className="h-3 w-3" strokeWidth={2.8} /> Done
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] leading-snug text-muted">{step.role}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10.5px] text-muted/65">{formatDuration(step.durationMs)}</span>
              </div>

              <div className="mt-3 sm:pl-12">
                <p className="text-[13px] font-semibold leading-[1.65] text-ink-soft/82">{step.summary}</p>

                {step.details.length > 0 ? (
                  <details className="group mt-2.5">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-full py-1 text-[11.5px] font-bold text-ink-soft/65 transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
                      Agent notes ({step.details.length})
                      <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                    </summary>
                    <ul className="mt-1.5 space-y-1.5 rounded-xl border border-line/75 bg-paper-light px-3.5 py-3">
                      {step.details.map((detail, index) => (
                        <li key={index} className="flex gap-2 text-[12px] leading-[1.65] text-ink-soft/72">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-muted/60" />
                          <span className="min-w-0 break-words">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}

                <p
                  title={step.engine}
                  className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full border border-line/70 bg-paper-light px-2.5 py-1 font-mono text-[10px] text-muted/70"
                >
                  <Server className="h-3 w-3 shrink-0" />
                  <span className="truncate">{step.engine}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
