import type { Verdict } from "@/lib/types";
import type { AnalystDraft } from "./local-analyst";
import { clampScore, verdictFromRiskScore, VERDICT_LABELS, VERDICT_THRESHOLDS } from "./verdict";

export interface VerifierReview {
  agrees: boolean;
  verdict: Verdict;
  adjustedRiskScore: number;
  confidence: number;
  adjustment: number;
  challenges: string[];
  falsePositiveRisks: string[];
  notes: string[];
  summary: string;
  details: string[];
  engine: string;
}

const WEAK_ONLY_IDS = new Set(["generic_greeting", "link_present", "callback_pressure"]);
const STRONG_ASK_IDS = new Set([
  "credential_request",
  "payment_request",
  "secrecy_or_isolation",
  "threat",
  "tech_support_bait",
]);

export function runLocalVerifier(message: string, analyst: AnalystDraft): VerifierReview {
  const lowerMessage = message.toLowerCase();
  const supported = analyst.redFlags.filter((flag) => {
    const phrase = flag.phrase.trim().toLowerCase();
    if (!phrase) return false;
    return lowerMessage.includes(phrase) || lowerMessage.includes(phrase.replace(/^https?:\/\//, "").replace(/^www\./, ""));
  }).length;

  const challenges: string[] = [];
  const falsePositiveRisks: string[] = [];
  const notes: string[] = [];
  let adjustment = 0;

  const substantive = analyst.signalIds.filter((id) => !WEAK_ONLY_IDS.has(id));
  const hasStrongAsk = analyst.signalIds.some((id) => STRONG_ASK_IDS.has(id));
  const hasUnsupported = supported < analyst.redFlags.length;

  if (hasUnsupported) {
    challenges.push(
      `${analyst.redFlags.length - supported} flagged phrase${analyst.redFlags.length - supported === 1 ? " was" : "s were"} not found verbatim in the message (for example, a normalized defanged link). It was not treated as independent proof.`,
    );
  } else if (analyst.redFlags.length > 0) {
    notes.push(`All ${supported} flagged phrase${supported === 1 ? " was" : "s were"} found in the message.`);
  }

  if (!analyst.unclear) {
    if (substantive.length === 0 && analyst.riskScore >= VERDICT_THRESHOLDS.suspicious) {
      adjustment -= 10;
      challenges.push(
        analyst.mlProbability >= 0.8
          ? "The classifier is confident, but no explicit tactic rule matched. The score was reduced and kept at 'suspicious' rather than a definitive scam verdict."
          : "No substantive tactic rule matched, so the score was reduced to avoid a false positive.",
      );
    } else if (substantive.length === 1 && !hasStrongAsk) {
      adjustment -= 8;
      challenges.push(
        "Only one substantive signal matched and there was no direct request for money, codes, or secrecy; the score was lowered to avoid over-reading a single clue.",
      );
    }

    if (analyst.mitigatorIds.length > 0) {
      if (hasStrongAsk) {
        challenges.push(
          `The message includes genuine-sounding wording (${analyst.mitigatorLabels.join("; ")}), but it does not cancel the explicit high-risk ask.`,
        );
      } else {
        notes.push(`Mitigating context applied: ${analyst.mitigatorLabels.join("; ")}.`);
      }
    }

    if (analyst.riskScore < VERDICT_THRESHOLDS.likely_scam && analyst.riskScore >= VERDICT_THRESHOLDS.likely_scam - 7) {
      notes.push("The score sits just below the 'likely scam' boundary; the safer label is 'suspicious'.");
    }
  } else {
    notes.push("Message is too short and matched no signals; kept as 'unclear'.");
  }

  adjustment = Math.max(-12, Math.min(0, adjustment));
  const adjustedRiskScore = analyst.unclear ? analyst.riskScore : clampScore(analyst.riskScore + adjustment);
  const verdict: Verdict = analyst.unclear ? "unclear" : verdictFromRiskScore(adjustedRiskScore);
  const agrees = verdict === analyst.verdict;
  let confidence = analyst.confidence + (agrees ? 2 : -3);
  if (substantive.length <= 1 && !analyst.unclear) confidence -= 4;
  if (hasUnsupported) confidence -= 3;
  confidence = Math.max(35, Math.min(96, Math.round(confidence)));

  if (analyst.mitigatorIds.length > 0) {
    falsePositiveRisks.push(`Genuine-message wording is present: ${analyst.mitigatorLabels.join("; ")}.`);
  }
  if (/\b(?:bank|account|otp|pin|refund|delivery|parcel|kyc|payment|prize|upi)\b/i.test(message)) {
    falsePositiveRisks.push("Common words such as bank, OTP, refund, or delivery also appear in real alerts; only the combination of signals drove this verdict.");
  }
  if (analyst.linkRiskScore >= 25 && substantive.length <= 1) {
    falsePositiveRisks.push("Some of the risk comes from the link's structure. We did not open it, so the domain is suspicious rather than confirmed malicious.");
  }

  const verdictLabel = VERDICT_LABELS[verdict].en.toLowerCase();
  const summary = agrees
    ? `Upholds "${verdictLabel}" at ${adjustedRiskScore}/100. Checked ${analyst.redFlags.length} red flag${analyst.redFlags.length === 1 ? "" : "s"} against the message; ${challenges.length} challenge${challenges.length === 1 ? "" : "s"} logged.`
    : `Adjusted the analyst's verdict to "${verdictLabel}" at ${adjustedRiskScore}/100 (${adjustment > 0 ? "+" : ""}${adjustment} points). ${challenges[0] ?? "The evidence did not support the original label."}`;

  const details: string[] = [
    analyst.redFlags.length > 0
      ? `Phrase check: ${supported}/${analyst.redFlags.length} flagged phrases matched the message.`
      : "Phrase check: no red-flag phrases were claimed.",
    adjustment !== 0
      ? `False-positive guard: adjusted the score by ${adjustment} point${adjustment === 1 ? "" : "s"} (${analyst.riskScore} → ${adjustedRiskScore}).`
      : "False-positive guard: no score adjustment was needed.",
    analyst.mitigatorIds.length > 0
      ? `Mitigating signals: ${analyst.mitigatorLabels.join("; ")}.`
      : "Mitigating signals: none found.",
    `Final check: ${adjustedRiskScore}/100 → ${verdictLabel}; confidence ${confidence}%.`,
  ];

  return {
    agrees,
    verdict,
    adjustedRiskScore,
    confidence,
    adjustment,
    challenges,
    falsePositiveRisks,
    notes,
    summary,
    details,
    engine: "local-verifier",
  };
}
