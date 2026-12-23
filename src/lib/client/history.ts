import type { AnalysisResult, Verdict } from "@/lib/types";

export interface HistoryEntry {
  id: string;
  createdAt: string;
  preview: string;
  verdict: Verdict;
  riskScore: number;
  result: AnalysisResult;
}

const STORAGE_KEY = "scamdecoder.history.v1";
const MAX_ENTRIES = 6;

const VALID_VERDICTS = new Set<Verdict>(["likely_scam", "suspicious", "likely_legit", "unclear"]);

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is HistoryEntry => {
        if (!entry || typeof entry !== "object") return false;
        const candidate = entry as Partial<HistoryEntry>;
        return (
          typeof candidate.id === "string" &&
          typeof candidate.preview === "string" &&
          typeof candidate.riskScore === "number" &&
          typeof candidate.verdict === "string" &&
          VALID_VERDICTS.has(candidate.verdict as Verdict) &&
          Boolean(candidate.result) &&
          typeof candidate.result === "object" &&
          typeof (candidate.result as AnalysisResult).summary === "string" &&
          Array.isArray((candidate.result as AnalysisResult).actions)
        );
      })
      .slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

export function persistHistory(entries: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    // Storage can be unavailable (private mode / quota). History is best-effort only.
  }
}

export function addHistoryEntry(entries: HistoryEntry[], result: AnalysisResult): HistoryEntry[] {
  const preview = result.input.message.replace(/\s+/g, " ").trim().slice(0, 110);
  const entry: HistoryEntry = {
    id: result.id,
    createdAt: result.createdAt,
    preview,
    verdict: result.verdict,
    riskScore: result.riskScore,
    result,
  };
  return [entry, ...entries.filter((item) => item.id !== result.id)].slice(0, MAX_ENTRIES);
}

export function removeHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}

export function formatRelativeTime(iso: string): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return "";
  const diffMinutes = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  try {
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(timestamp));
  } catch {
    return "";
  }
}
