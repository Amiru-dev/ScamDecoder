"use client";

import { History, Trash2 } from "lucide-react";
import { formatRelativeTime, type HistoryEntry } from "@/lib/client/history";
import type { Verdict } from "@/lib/types";

interface HistoryListProps {
  items: HistoryEntry[];
  activeId: string | null;
  disabled?: boolean;
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
}

const VERDICT_DOT: Record<Verdict, string> = {
  likely_scam: "bg-signal",
  suspicious: "bg-amber",
  likely_legit: "bg-teal",
  unclear: "bg-muted",
};

export function HistoryList({ items, activeId, disabled = false, onSelect, onClear }: HistoryListProps) {
  if (items.length === 0) return null;

  return (
    <section className="no-print rounded-[24px] border border-line/85 bg-paper-light/65 p-4" aria-label="Recent checks on this device">
      <div className="flex items-center justify-between gap-2 px-1">
        <p className="inline-flex items-center gap-1.5 text-[12px] font-extrabold text-ink-soft">
          <History className="h-3.5 w-3.5 text-muted" />
          Recent on this device
        </p>
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-muted transition-colors hover:bg-paper-dark hover:text-ink disabled:opacity-50"
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </button>
      </div>

      <div className="mt-2.5 space-y-1.5">
        {items.map((entry) => (
          <button
            key={entry.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(entry)}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50 ${
              activeId === entry.id
                ? "border-ink/25 bg-paper-light text-ink shadow-sm"
                : "border-transparent text-ink-soft/80 hover:border-line hover:bg-paper-light"
            }`}
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${VERDICT_DOT[entry.verdict]}`} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-semibold">{entry.preview || "(no preview)"}</span>
              <span className="mt-0.5 block font-mono text-[10.5px] text-muted/75">
                risk {entry.riskScore}/100 · {formatRelativeTime(entry.createdAt)}
              </span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2.5 px-1 text-[10.5px] leading-relaxed text-muted/70">
        Saved only in this browser so you can revisit a report. Nothing is sent back to the server.
      </p>
    </section>
  );
}
