import type { AnalysisResult, StageId } from "@/lib/types";

export type StageStatus = "pending" | "running" | "done" | "fallback";

export interface StageState {
  id: StageId;
  name: string;
  role: string;
  status: StageStatus;
  engine?: string;
  durationMs?: number;
  summary?: string;
}

export const STAGE_ORDER: StageId[] = ["evidence", "analyst", "skeptic", "explainer"];

export const STAGE_DEFAULTS: Record<StageId, { name: string; role: string }> = {
  evidence: {
    name: "Evidence Collector",
    role: "Extracts entities and checks links without opening them",
  },
  analyst: {
    name: "Scam Analyst",
    role: "Weighs scam tactics, playbooks, and the local classifier",
  },
  skeptic: {
    name: "Skeptic / Verifier",
    role: "Challenges weak claims and guards against false positives",
  },
  explainer: {
    name: "Family Explainer",
    role: "Turns verified findings into a calm, plain-language plan",
  },
};

export function createInitialStages(): Record<StageId, StageState> {
  return {
    evidence: { id: "evidence", ...STAGE_DEFAULTS.evidence, status: "pending" },
    analyst: { id: "analyst", ...STAGE_DEFAULTS.analyst, status: "pending" },
    skeptic: { id: "skeptic", ...STAGE_DEFAULTS.skeptic, status: "pending" },
    explainer: { id: "explainer", ...STAGE_DEFAULTS.explainer, status: "pending" },
  };
}

export function stagesFromResult(result: AnalysisResult): Record<StageId, StageState> {
  const stages = createInitialStages();
  for (const step of result.trace) {
    stages[step.id] = {
      id: step.id,
      name: step.name,
      role: step.role,
      status: step.status === "fallback" ? "fallback" : "done",
      engine: step.engine,
      durationMs: step.durationMs,
      summary: step.summary,
    };
  }
  return stages;
}
