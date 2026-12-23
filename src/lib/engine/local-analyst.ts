import { PLAYBOOK_MAP } from "@/lib/knowledge/playbooks";
import { applySignals } from "@/lib/engine/signals";
import { getScamClassifier } from "@/lib/ml/classifier";
import { retrievePlaybooks } from "@/lib/ml/playbook-search";
import type {
  EvidenceBundle,
  HighlightSpan,
  Language,
  LinkIntel,
  PlaybookMatch,
  RedFlag,
  TacticFinding,
  Verdict,
} from "@/lib/types";
import { clampScore, confidenceFromSignals, verdictFromRiskScore, VERDICT_LABELS } from "./verdict";

export interface AnalystDraft {
  verdict: Verdict;
  riskScore: number;
  confidence: number;
  scamTypeId: string;
  scamType: string;
  tactics: TacticFinding[];
  redFlags: RedFlag[];
  highlights: HighlightSpan[];
  playbooks: PlaybookMatch[];
  summaries: string[];
  signalIds: string[];
  mitigatorIds: string[];
  mitigatorLabels: string[];
  mitigatorEvidence: string[];
  mlProbability: number;
  ruleScore: number;
  rawRuleScore: number;
  linkRiskScore: number;
  unclear: boolean;
  summary: string;
  details: string[];
  engine: string;
}

export interface LocalAnalystOptions {
  message: string;
  evidence: EvidenceBundle;
  links: LinkIntel[];
  language?: Language;
}

export function computeHighlights(message: string, redFlags: RedFlag[]): HighlightSpan[] {
  const lowerMessage = message.toLowerCase();
  const candidates: { start: number; end: number; severity: RedFlag["severity"]; flagIndex: number; length: number }[] = [];

  redFlags.forEach((flag, flagIndex) => {
    const phrase = flag.phrase.trim();
    if (phrase.length < 2) return;
    const start = lowerMessage.indexOf(phrase.toLowerCase());
    if (start === -1) return;
    candidates.push({ start, end: start + phrase.length, severity: flag.severity, flagIndex, length: phrase.length });
  });

  const severityRank: Record<RedFlag["severity"], number> = { high: 0, medium: 1, low: 2 };
  candidates.sort((a, b) => severityRank[a.severity] - severityRank[b.severity] || b.length - a.length || a.start - b.start);

  const accepted: HighlightSpan[] = [];
  for (const candidate of candidates) {
    const overlaps = accepted.some((span) => candidate.start < span.end && candidate.end > span.start);
    if (!overlaps) {
      accepted.push({ start: candidate.start, end: candidate.end, severity: candidate.severity, flagIndex: candidate.flagIndex });
    }
  }
  return accepted.sort((a, b) => a.start - b.start);
}

export function runLocalAnalyst({ message, evidence, links }: LocalAnalystOptions): AnalystDraft {
  const signals = applySignals(message);
  const classifier = getScamClassifier();
  const mlProbability = Math.max(0, Math.min(1, classifier.predictProbability(message)));
  const ruleScore = signals.ruleScore;
  const linkRiskScore = links.reduce((max, link) => Math.max(max, link.riskScore), 0);
  const hasLinks = links.length > 0;

  const trimmed = message.trim();
  const unclear =
    signals.findings.length === 0 &&
    evidence.stats.words < 2 &&
    mlProbability < 0.75;

  const rawScore = hasLinks
    ? 0.52 * ruleScore + 0.33 * mlProbability * 100 + 0.15 * linkRiskScore
    : 0.6 * ruleScore + 0.4 * mlProbability * 100;
  const riskScore = clampScore(rawScore);
  const verdict: Verdict = unclear ? "unclear" : verdictFromRiskScore(riskScore);
  const confidence = unclear ? 38 : confidenceFromSignals(mlProbability, ruleScore, riskScore);

  const findings = [...signals.findings].sort((a, b) => b.weight - a.weight);
  const tactics: TacticFinding[] = findings.map((finding) => ({
    id: finding.id,
    label: finding.label,
    severity: finding.severity,
    evidence: finding.evidence,
    explanation: finding.explanation,
  }));
  const redFlags: RedFlag[] = findings.map((finding) => ({
    phrase: finding.evidence,
    tacticId: finding.id,
    label: finding.label,
    severity: finding.severity,
    explanation: finding.explanation,
  }));

  // Link-level findings: never open the URL — report only structural / RDAP evidence.
  const sortedLinks = [...links].sort((a, b) => b.riskScore - a.riskScore);
  for (const link of sortedLinks) {
    if (link.verdict === "low") continue;
    const topSignals = link.signals.filter((item) => item.severity !== "low").slice(0, link.verdict === "high" ? 2 : 1);
    if (topSignals.length === 0) continue;
    const explanation = `The link points to ${link.domain || "an unknown host"} and shows: ${topSignals
      .map((item) => item.label.toLowerCase())
      .join("; ")}. We did not open the link.`;
    tactics.push({
      id: "suspicious_link",
      label: "Link destination looks suspicious",
      severity: link.verdict,
      evidence: link.url,
      explanation,
    });
    topSignals.forEach((item) => {
      redFlags.push({
        phrase: link.url,
        tacticId: "suspicious_link",
        label: item.label,
        severity: item.severity,
        explanation: `${item.detail} We did not open the link.`,
      });
    });
  }

  // Retrieval over scam playbooks, lightly boosted by rule hints.
  const hintWeights = new Map<string, number>();
  for (const finding of findings) {
    if (finding.playbookId) {
      hintWeights.set(finding.playbookId, (hintWeights.get(finding.playbookId) ?? 0) + finding.weight);
    }
  }
  const hits = retrievePlaybooks(message, 4).map((hit) => ({
    ...hit,
    adjusted: hit.score + 0.005 * (hintWeights.get(hit.playbook.id) ?? 0),
  }));
  const ranked = [...hits].sort((a, b) => b.adjusted - a.adjusted);
  const top = ranked[0];
  const usePlaybook = verdict === "likely_scam" || verdict === "suspicious";

  let scamTypeId = "none";
  let scamType = "No clear scam pattern";
  let playbooks: PlaybookMatch[] = [];
  if (usePlaybook) {
    const chosen = top && top.adjusted >= 0.07 ? top.playbook : null;
    if (chosen) {
      scamTypeId = chosen.id;
      scamType = chosen.title;
      playbooks = hits
        .filter((hit) => hit.score > 0.03)
        .sort((a, b) => b.adjusted - a.adjusted)
        .slice(0, 3)
        .map((hit) => ({ id: hit.playbook.id, title: hit.playbook.title, score: Math.round(hit.score * 100) / 100 }));
    } else {
      scamTypeId = "other";
      scamType = "Unclassified scam pattern";
      playbooks = hits.slice(0, 3).map((hit) => ({ id: hit.playbook.id, title: hit.playbook.title, score: Math.round(hit.score * 100) / 100 }));
    }
  }

  const highlights = computeHighlights(message, redFlags);
  const verdictLabel = VERDICT_LABELS[verdict].en;
  const scoreBreakdown = hasLinks
    ? `Score ${riskScore}/100 = 0.52 × ${ruleScore} rules + 0.33 × ${Math.round(mlProbability * 100)} classifier + 0.15 × ${linkRiskScore} link risk.`
    : `Score ${riskScore}/100 = 0.60 × ${ruleScore} rules + 0.40 × ${Math.round(mlProbability * 100)} classifier.`;

  const details: string[] = [
    `Rule engine: ${findings.length} signal${findings.length === 1 ? "" : "s"} matched${findings.length ? ` (${findings.map((f) => f.id).join(", ")})` : ""}; ${signals.mitigators.length} mitigating signal${signals.mitigators.length === 1 ? "" : "s"}.`,
    `TF-IDF + logistic regression: P(scam) = ${mlProbability.toFixed(2)}.`,
    top
      ? `Playbook retrieval: ${ranked.slice(0, 3).map((hit) => `${hit.playbook.title} (${hit.score.toFixed(2)})`).join(", ")}.`
      : "Playbook retrieval: no matches.",
    hasLinks ? `Link intelligence: ${links.length} link${links.length === 1 ? "" : "s"} checked; highest risk ${linkRiskScore}/100.` : "Link intelligence: no links found.",
    scoreBreakdown,
  ];
  if (unclear) details.push("Message is very short and matched no signals, so the verdict is 'unclear' rather than 'likely legit'.");

  return {
    verdict,
    riskScore,
    confidence,
    scamTypeId,
    scamType,
    tactics,
    redFlags,
    highlights,
    playbooks,
    summaries: findings.map((finding) => finding.label),
    signalIds: findings.map((finding) => finding.id),
    mitigatorIds: signals.mitigators.map((mitigator) => mitigator.id),
    mitigatorLabels: signals.mitigators.map((mitigator) => mitigator.label),
    mitigatorEvidence: signals.mitigators.map((mitigator) => mitigator.evidence),
    mlProbability,
    ruleScore,
    rawRuleScore: signals.rawPositiveScore,
    linkRiskScore,
    unclear,
    summary: `${verdictLabel} — risk ${riskScore}/100. ${findings.length} tactic signal${findings.length === 1 ? "" : "s"} + classifier ${Math.round(mlProbability * 100)}%${hasLinks ? ` + link risk ${linkRiskScore}/100` : ""}.`,
    details,
    engine: "local-ml+evidence",
  };
}

export function localScamTypeTitle(scamTypeId: string, fallback: string): string {
  return PLAYBOOK_MAP[scamTypeId]?.title ?? fallback;
}
