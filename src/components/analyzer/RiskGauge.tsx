"use client";

import { BadgeCheck } from "lucide-react";
import type { Language, Verdict } from "@/lib/types";
import { RESULT_COPY, VERDICT_META } from "./result-utils";

interface RiskGaugeProps {
  score: number;
  verdict: Verdict;
  confidence: number;
  language: Language;
}

export function RiskGauge({ score, verdict, confidence, language }: RiskGaugeProps) {
  const meta = VERDICT_META[verdict];
  const copy = RESULT_COPY[language];
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center xl:items-end">
      <div
        className="relative h-[178px] w-[178px]"
        role="img"
        aria-label={`${copy.riskLabel}: ${clamped} / 100. ${copy.confidence}: ${confidence}%.`}
      >
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(251,249,244,0.09)" strokeWidth="11" />
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke={meta.gauge}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.16, 1, 0.3, 1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular font-display text-[68px] leading-[0.82] tracking-[-0.02em] text-paper-light">{clamped}</span>
          <span className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.13em] text-paper-light/45">/ 100 risk</span>
        </div>
      </div>

      <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.055] px-3 py-1.5 text-[11.5px] font-semibold text-paper-light/80">
        <BadgeCheck className="h-3.5 w-3.5" style={{ color: meta.gauge }} />
        <span className={language === "hi" ? "font-hi" : ""}>
          {copy.confidence} {confidence}%
        </span>
      </div>
    </div>
  );
}
