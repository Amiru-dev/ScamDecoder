import { z } from "zod";
import { PLAYBOOKS } from "@/lib/knowledge/playbooks";

export const TACTIC_IDS = [
  "credential_request",
  "personal_data_request",
  "payment_request",
  "link_present",
  "threat",
  "urgency",
  "authority_impersonation",
  "secrecy_or_isolation",
  "too_good_to_be_true",
  "job_lure",
  "tech_support_bait",
  "callback_pressure",
  "generic_greeting",
  "suspicious_link",
  "other",
] as const;

const TACTIC_ID_SET = new Set<string>(TACTIC_IDS);
const PLAYBOOK_ID_SET = new Set<string>([...PLAYBOOKS.map((playbook) => playbook.id), "other", "none"]);

const scoreSchema = z
  .preprocess((value) => {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
      const cleaned = value.replace(/%/g, "").replace(/\/\s*100/g, "").trim();
      const parsed = Number(cleaned);
      return Number.isFinite(parsed) ? parsed : value;
    }
    return value;
  }, z.coerce.number().min(0).max(100))
  .transform((value) => Math.round(value));

const severitySchema = z.preprocess((value) => {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (["high", "critical", "severe"].includes(normalized)) return "high";
  if (["low", "minor"].includes(normalized)) return "low";
  return "medium";
}, z.enum(["high", "medium", "low"]));

const verdictSchema = z.preprocess((value) => {
  const normalized = String(value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  if (["likely_scam", "scam", "fraud", "malicious"].includes(normalized)) return "likely_scam";
  if (["likely_legit", "legit", "safe", "likely_safe", "benign", "no_scam", "not_scam", "probably_safe", "probably_legit"].includes(normalized)) return "likely_legit";
  if (["suspicious", "suspicious_verify", "uncertain", "needs_verification"].includes(normalized)) return "suspicious";
  if (["unclear", "unknown", "insufficient", "insufficient_evidence"].includes(normalized)) return "unclear";
  return normalized;
}, z.enum(["likely_scam", "suspicious", "likely_legit", "unclear"]));

const tacticIdSchema = z.preprocess((value) => {
  const normalized = String(value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  return TACTIC_ID_SET.has(normalized) ? normalized : "other";
}, z.string());

const playbookIdSchema = z.preprocess((value) => {
  const normalized = String(value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  return PLAYBOOK_ID_SET.has(normalized) ? normalized : "other";
}, z.string());

const booleanSchema = z.preprocess((value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return ["true", "yes", "1", "agree"].includes(value.trim().toLowerCase());
  return Boolean(value);
}, z.boolean());

const shortText = (min: number, max: number) => z.string().trim().min(min).max(max);

const TacticSchema = z.object({
  id: tacticIdSchema,
  label: shortText(2, 120),
  severity: severitySchema,
  evidence: shortText(2, 320),
  explanation: shortText(5, 700),
});

const RedFlagSchema = z.object({
  phrase: shortText(2, 320),
  tacticId: tacticIdSchema,
  label: shortText(2, 120),
  severity: severitySchema,
  explanation: shortText(5, 700),
});

export const AnalystResponseSchema = z.object({
  verdict: verdictSchema,
  riskScore: scoreSchema,
  confidence: scoreSchema,
  scamTypeId: playbookIdSchema,
  scamType: z.string().trim().min(2).max(120).catch("Unclassified scam pattern"),
  tactics: z.array(TacticSchema).max(8).catch([]),
  redFlags: z.array(RedFlagSchema).max(8).catch([]),
  summary: z.string().trim().max(600).catch(""),
});

export const VerifierResponseSchema = z.object({
  agrees: booleanSchema,
  adjustedRiskScore: scoreSchema,
  confidence: scoreSchema,
  challenges: z.array(shortText(3, 500)).max(6).catch([]),
  falsePositiveRisks: z.array(shortText(3, 500)).max(5).catch([]),
  notes: z.array(shortText(3, 500)).max(5).catch([]),
});

export const ExplainerResponseSchema = z.object({
  summary: shortText(20, 1200),
  whatTheyWant: shortText(5, 500),
  actions: z.array(shortText(5, 500)).max(6).catch([]),
  verificationSteps: z.array(shortText(5, 500)).max(5).catch([]),
  ifAlreadyEngaged: z.array(shortText(5, 600)).max(6).catch([]),
  redFlagExplanations: z.array(z.string().trim().max(700)).max(8).catch([]),
});

export type AnalystResponse = z.infer<typeof AnalystResponseSchema>;
export type VerifierResponse = z.infer<typeof VerifierResponseSchema>;
export type ExplainerResponse = z.infer<typeof ExplainerResponseSchema>;
