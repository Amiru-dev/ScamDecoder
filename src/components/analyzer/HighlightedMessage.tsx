"use client";

import type { ReactNode } from "react";
import type { HighlightSpan, Language, RedFlag } from "@/lib/types";
import { RESULT_COPY, SEVERITY_BADGE, SEVERITY_MARK } from "./result-utils";

interface HighlightedMessageProps {
  message: string;
  highlights: HighlightSpan[];
  redFlags: RedFlag[];
  language: Language;
  activeFlag: number | null;
  onActiveFlag: (index: number | null) => void;
}

export function HighlightedMessage({
  message,
  highlights,
  redFlags,
  language,
  activeFlag,
  onActiveFlag,
}: HighlightedMessageProps) {
  const copy = RESULT_COPY[language];
  const hiClass = language === "hi" ? "font-hi" : "";

  const segments: ReactNode[] = [];
  let cursor = 0;
  const sorted = [...highlights].sort((a, b) => a.start - b.start);
  for (const span of sorted) {
    if (span.start < cursor || span.end > message.length) continue;
    if (span.start > cursor) segments.push(message.slice(cursor, span.start));
    const flag = redFlags[span.flagIndex];
    const active = activeFlag === span.flagIndex;
    segments.push(
      <mark
        key={`${span.start}-${span.end}`}
        title={flag ? `${span.flagIndex + 1}. ${flag.label}` : undefined}
        onMouseEnter={() => onActiveFlag(span.flagIndex)}
        onMouseLeave={() => onActiveFlag(null)}
        onClick={() => onActiveFlag(active ? null : span.flagIndex)}
        className={`cursor-pointer rounded-[5px] px-0.5 py-0.5 font-semibold text-ink decoration-2 underline-offset-[4px] transition-shadow ${SEVERITY_MARK[span.severity]} ${
          active ? "ring-2 ring-signal/55 ring-offset-2 ring-offset-paper" : ""
        }`}
      >
        {message.slice(span.start, span.end)}
        <sup className="ml-0.5 align-super font-mono text-[9.5px] font-extrabold not-italic text-ink-soft/75">
          {span.flagIndex + 1}
        </sup>
      </mark>,
    );
    cursor = span.end;
  }
  if (cursor < message.length) segments.push(message.slice(cursor));

  return (
    <div>
      <div className="relative rounded-[22px] border border-line/85 bg-paper/65 p-5 sm:p-6">
        <span
          className="pointer-events-none absolute right-5 top-3 font-display text-[56px] leading-none text-ink/[0.07]"
          aria-hidden="true"
        >
          &rdquo;
        </span>
        <p
          className={`text-pretty relative whitespace-pre-wrap break-words text-[15.5px] leading-[1.9] text-ink-soft ${
            language === "hi" ? "font-hi text-[15px]" : ""
          }`}
        >
          {segments.length > 0 ? segments : message}
        </p>
      </div>

      {redFlags.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-line/80 bg-paper/45 px-4 py-3.5 text-[13px] leading-relaxed text-muted">
          {copy.noFlags}
        </p>
      ) : (
        <div className="mt-5">
          <p className="mb-2.5 text-[11.5px] font-bold text-ink-soft/55">
            Hover or tap a highlight to connect it with the explanation.
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {redFlags.map((flag, index) => {
              const active = activeFlag === index;
              return (
                <button
                  key={`${flag.tacticId}-${index}-${flag.phrase.slice(0, 12)}`}
                  type="button"
                  id={`flag-${index}`}
                  onMouseEnter={() => onActiveFlag(index)}
                  onMouseLeave={() => onActiveFlag(null)}
                  onFocus={() => onActiveFlag(index)}
                  onBlur={() => onActiveFlag(null)}
                  onClick={() => onActiveFlag(active ? null : index)}
                  className={`flex h-full flex-col rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 ${
                    active
                      ? "border-signal/45 bg-signal-soft/35 shadow-[0_10px_24px_-18px_rgba(226,74,42,0.8)]"
                      : "border-line/80 bg-paper/45 hover:border-ink/20 hover:bg-paper/80"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full font-mono text-[10px] font-extrabold ${SEVERITY_BADGE[flag.severity]}`}
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-[12.5px] font-extrabold leading-snug text-ink ${hiClass}`}>{flag.label}</span>
                      <span className={`mt-1 block break-words text-[12px] font-semibold italic leading-snug text-ink-soft/70 ${hiClass}`}>
                        &ldquo;{flag.phrase}&rdquo;
                      </span>
                    </span>
                  </span>
                  <span className={`mt-2.5 block text-[12.5px] leading-[1.72] text-ink-soft/70 ${hiClass}`}>{flag.explanation}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
