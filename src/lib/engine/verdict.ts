import type { Verdict } from "@/lib/types";

export const VERDICT_THRESHOLDS = {
  likely_scam: 68,
  suspicious: 35,
} as const;

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function verdictFromRiskScore(score: number): Exclude<Verdict, "unclear"> {
  if (score >= VERDICT_THRESHOLDS.likely_scam) return "likely_scam";
  if (score >= VERDICT_THRESHOLDS.suspicious) return "suspicious";
  return "likely_legit";
}

export function confidenceFromSignals(mlProbability: number, ruleScore: number, finalScore: number): number {
  const agreement = 1 - Math.abs(mlProbability - ruleScore / 100);
  const distance = Math.abs(finalScore - 50) / 50;
  return Math.max(40, Math.min(95, Math.round(48 + 28 * agreement + 24 * distance)));
}

export const VERDICT_LABELS: Record<Verdict, { en: string; hi: string; enShort: string; hiShort: string }> = {
  likely_scam: { en: "Likely a scam", hi: "स्कैम होने की संभावना बहुत ज़्यादा", enShort: "Likely scam", hiShort: "संभावित स्कैम" },
  suspicious: { en: "Suspicious — verify first", hi: "संदिग्ध — पहले पुष्टि करें", enShort: "Suspicious", hiShort: "संदिग्ध" },
  likely_legit: { en: "No strong scam signals", hi: "स्कैम के मजबूत संकेत नहीं", enShort: "Looks routine", hiShort: "सामान्य लगता है" },
  unclear: { en: "Not enough to tell", hi: "फैसले के लिए पर्याप्त जानकारी नहीं", enShort: "Unclear", hiShort: "अस्पष्ट" },
};
