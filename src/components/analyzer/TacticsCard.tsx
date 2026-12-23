"use client";

import { Layers } from "lucide-react";
import { PLAYBOOK_MAP } from "@/lib/knowledge/playbooks";
import type { Language, PlaybookMatch, TacticFinding } from "@/lib/types";
import { RESULT_COPY, SEVERITY_DOT } from "./result-utils";

interface TacticsCardProps {
  tactics: TacticFinding[];
  playbooks: PlaybookMatch[];
  language: Language;
}

export function TacticsCard({ tactics, playbooks, language }: TacticsCardProps) {
  if (tactics.length === 0 && playbooks.length === 0) return null;
  const copy = RESULT_COPY[language];
  const hiClass = language === "hi" ? "font-hi" : "";

  return (
    <section className="card-surface rounded-[26px] p-5 sm:p-6" aria-label={copy.tactics}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-soft text-amber">
          <Layers className="h-4.5 w-4.5" strokeWidth={2.2} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>{copy.tactics}</h3>
            <span className="rounded-full border border-line bg-paper/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-muted">
              {tactics.length}
            </span>
          </div>
          <p className={`mt-1 text-[12.5px] leading-relaxed text-muted ${hiClass}`}>{copy.tacticsSub}</p>
        </div>
      </div>

      {tactics.length > 0 ? (
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {tactics.map((tactic, index) => (
            <li
              key={`${tactic.id}-${index}-${tactic.evidence.slice(0, 16)}`}
              className="flex h-full items-start gap-3 rounded-2xl border border-line/80 bg-paper/45 px-4 py-3.5"
            >
              <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${SEVERITY_DOT[tactic.severity]}`} />
              <div className="min-w-0">
                <p className={`text-[13px] font-extrabold leading-snug text-ink ${hiClass}`}>{tactic.label}</p>
                <p className="mt-1 break-words font-mono text-[10.5px] leading-relaxed text-muted/75">&ldquo;{tactic.evidence}&rdquo;</p>
                <p className={`mt-1.5 text-[12.5px] leading-[1.7] text-ink-soft/70 ${hiClass}`}>{tactic.explanation}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {playbooks.length > 0 ? (
        <div className="mt-5 border-t border-line/80 pt-4">
          <p className={`text-[11.5px] font-bold text-ink-soft/55 ${hiClass}`}>{copy.closestPlaybooks}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {playbooks.map((playbook) => {
              const match = PLAYBOOK_MAP[playbook.id];
              const title = language === "hi" ? (match?.titleHi ?? playbook.title) : (match?.title ?? playbook.title);
              return (
                <span
                  key={playbook.id}
                  className={`inline-flex items-center gap-2 rounded-full border border-line bg-paper-light px-3 py-1.5 text-[11.5px] font-semibold text-ink-soft/80 ${hiClass}`}
                >
                  {title}
                  <span className="font-mono text-[10px] text-muted/65">{Math.round(playbook.score * 100)}%</span>
                </span>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
