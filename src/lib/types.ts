export type Verdict = "likely_scam" | "suspicious" | "likely_legit" | "unclear";
export type Severity = "high" | "medium" | "low";
export type Language = "en" | "hi";
export type Channel = "sms" | "whatsapp" | "email" | "call" | "social" | "other";
export type StageId = "evidence" | "analyst" | "skeptic" | "explainer";
export type EngineMode = "local" | "hybrid";

export const CHANNELS: { id: Channel; label: string }[] = [
  { id: "sms", label: "SMS" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "email", label: "Email" },
  { id: "call", label: "Call transcript" },
  { id: "social", label: "Social media DM" },
  { id: "other", label: "Other / not sure" },
];

export interface AnalyzeInput {
  message: string;
  channel?: Channel;
  language?: Language;
  context?: string;
}

export interface EvidenceBundle {
  urls: string[];
  domains: string[];
  phones: string[];
  upiIds: string[];
  emails: string[];
  amounts: string[];
  defangedLinks: boolean;
  stats: {
    chars: number;
    words: number;
    uppercaseRatio: number;
    exclamationCount: number;
    digitCount: number;
  };
}

export interface LinkSignal {
  label: string;
  detail: string;
  severity: Severity;
}

export interface RdapInfo {
  registrar?: string;
  createdAt?: string;
  ageDays?: number;
  expiresAt?: string;
  statuses?: string[];
}

export interface LinkIntel {
  url: string;
  domain: string;
  riskScore: number;
  verdict: Severity;
  signals: LinkSignal[];
  rdap?: RdapInfo;
  rdapStatus: "ok" | "not_found" | "unavailable" | "skipped";
  notOpened: true;
}

export interface TacticFinding {
  id: string;
  label: string;
  severity: Severity;
  evidence: string;
  explanation: string;
}

export interface RedFlag {
  phrase: string;
  tacticId: string;
  label: string;
  severity: Severity;
  explanation: string;
}

export interface HighlightSpan {
  start: number;
  end: number;
  severity: Severity;
  flagIndex: number;
}

export interface PlaybookMatch {
  id: string;
  title: string;
  score: number;
}

export interface AgentTraceStep {
  id: StageId;
  name: string;
  role: string;
  status: "done" | "fallback";
  engine: string;
  durationMs: number;
  summary: string;
  details: string[];
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  input: {
    message: string;
    channel: Channel;
    language: Language;
    context: string;
  };
  verdict: Verdict;
  riskScore: number;
  confidence: number;
  scamType: string;
  scamTypeId: string;
  summary: string;
  whatTheyWant: string;
  actions: string[];
  verificationSteps: string[];
  ifAlreadyEngaged: string[];
  redFlags: RedFlag[];
  tactics: TacticFinding[];
  highlights: HighlightSpan[];
  links: LinkIntel[];
  playbooks: PlaybookMatch[];
  evidence: EvidenceBundle;
  trace: AgentTraceStep[];
  limitations: string[];
  model: {
    mode: EngineMode;
    analyst: string;
    verifier: string;
    explainer: string;
  };
}

export interface StageStartEvent {
  type: "stage_start";
  stage: StageId;
  name: string;
  role: string;
  engine: string;
}

export interface StageDoneEvent {
  type: "stage_done";
  stage: StageId;
  step: AgentTraceStep;
}

export interface ResultEvent {
  type: "result";
  result: AnalysisResult;
}

export interface ErrorEvent {
  type: "error";
  message: string;
}

export type StreamEvent = StageStartEvent | StageDoneEvent | ResultEvent | ErrorEvent;

export interface ApiError {
  error: string;
  details?: string;
}
