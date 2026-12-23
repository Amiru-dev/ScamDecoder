import { writeFileSync } from "node:fs";
import path from "node:path";
import { EVALUATION_DATA } from "../src/lib/data/evaluation";
import { analyzeMessage } from "../src/lib/engine/pipeline";
import { applySignals } from "../src/lib/engine/signals";
import { getScamClassifier } from "../src/lib/ml/classifier";
import type { Verdict } from "../src/lib/types";

process.env.SCAMDECODER_DISABLE_LLM = "1";

interface Metrics {
  total: number;
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  falsePositiveRate: number;
  flaggedScams: number;
  totalScams: number;
  flaggedLegitimate: number;
  totalLegitimate: number;
}

function ratio(numerator: number, denominator: number): number {
  return denominator === 0 ? 0 : numerator / denominator;
}

function round(value: number, digits = 3): number {
  return Number(value.toFixed(digits));
}

function computeMetrics(cases: { label: "scam" | "legit"; flagged: boolean }[]): Metrics {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  let totalScams = 0;
  let totalLegitimate = 0;

  for (const item of cases) {
    if (item.label === "scam") {
      totalScams += 1;
      if (item.flagged) tp += 1;
      else fn += 1;
    } else {
      totalLegitimate += 1;
      if (item.flagged) fp += 1;
      else tn += 1;
    }
  }

  const accuracy = ratio(tp + tn, cases.length);
  const precision = ratio(tp, tp + fp);
  const recall = ratio(tp, tp + fn);
  const f1 = ratio(2 * precision * recall, precision + recall);
  const falsePositiveRate = ratio(fp, fp + tn);

  return {
    total: cases.length,
    tp,
    fp,
    tn,
    fn,
    accuracy: round(accuracy),
    precision: round(precision),
    recall: round(recall),
    f1: round(f1),
    falsePositiveRate: round(falsePositiveRate),
    flaggedScams: tp,
    totalScams,
    flaggedLegitimate: fp,
    totalLegitimate,
  };
}

function pct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

async function main(): Promise<void> {
  const classifier = getScamClassifier();

  const rows: {
    id: string;
    label: "scam" | "legit";
    category: string;
    note?: string;
    text: string;
    verdict: Verdict;
    riskScore: number;
    confidence: number;
    scamTypeId: string;
    flagged: boolean;
    mlProbability: number;
    ruleScore: number;
    topTactics: string[];
    latencyMs: number;
  }[] = [];

  const ruleCases: { label: "scam" | "legit"; flagged: boolean }[] = [];
  const mlCases: { label: "scam" | "legit"; flagged: boolean }[] = [];
  const hybridCases: { label: "scam" | "legit"; flagged: boolean }[] = [];
  const latencies: number[] = [];

  for (const item of EVALUATION_DATA) {
    const signals = applySignals(item.text);
    const mlProbability = classifier.predictProbability(item.text);
    const ruleFlagged = signals.ruleScore >= 35;
    const mlFlagged = mlProbability >= 0.5;

    const started = performance.now();
    const result = await analyzeMessage(
      { message: item.text, channel: "sms", language: "en" },
      { skipNetwork: true, disableLlm: true, useCache: false },
    );
    const latencyMs = Math.round((performance.now() - started) * 10) / 10;
    latencies.push(latencyMs);

    const flagged = result.verdict === "likely_scam" || result.verdict === "suspicious";

    ruleCases.push({ label: item.label, flagged: ruleFlagged });
    mlCases.push({ label: item.label, flagged: mlFlagged });
    hybridCases.push({ label: item.label, flagged });

    rows.push({
      id: item.id,
      label: item.label,
      category: item.category ?? "unknown",
      note: item.note,
      text: item.text,
      verdict: result.verdict,
      riskScore: result.riskScore,
      confidence: result.confidence,
      scamTypeId: result.scamTypeId,
      flagged,
      mlProbability: round(mlProbability),
      ruleScore: signals.ruleScore,
      topTactics: result.tactics.slice(0, 4).map((tactic) => tactic.id),
      latencyMs,
    });
  }

  const hybrid = computeMetrics(hybridCases);
  const rulesOnly = computeMetrics(ruleCases);
  const mlOnly = computeMetrics(mlCases);

  const scamRecallByCategory: Record<string, { total: number; flagged: number; recall: number }> = {};
  for (const row of rows.filter((item) => item.label === "scam")) {
    const bucket = scamRecallByCategory[row.category] ?? { total: 0, flagged: 0, recall: 0 };
    bucket.total += 1;
    if (row.flagged) bucket.flagged += 1;
    bucket.recall = round(ratio(bucket.flagged, bucket.total));
    scamRecallByCategory[row.category] = bucket;
  }

  const sortedLatencies = [...latencies].sort((a, b) => a - b);
  const avgLatency = latencies.reduce((sum, value) => sum + value, 0) / latencies.length;
  const p95Latency = sortedLatencies[Math.min(sortedLatencies.length - 1, Math.floor(sortedLatencies.length * 0.95))];

  const output = {
    generatedAt: new Date().toISOString(),
    dataset: {
      total: EVALUATION_DATA.length,
      scam: EVALUATION_DATA.filter((item) => item.label === "scam").length,
      legit: EVALUATION_DATA.filter((item) => item.label === "legit").length,
      description:
        "Curated internal held-out evaluation split. None of these messages are used to train the local TF-IDF + logistic-regression classifier. Link checks run offline (structure heuristics, no RDAP). 'Flagged' means verdict is likely_scam or suspicious.",
    },
    engine: "local (rules + TF-IDF logistic regression + structural link heuristics; no LLM, no network)",
    metrics: { hybrid, rulesOnly, mlOnly },
    latencyMs: { avg: round(avgLatency, 1), p95: round(p95Latency, 1) },
    scamRecallByCategory,
    perCase: rows,
  };

  const outputPath = path.join(process.cwd(), "evaluation-results.json");
  writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

  const table = [
    { name: "Rules only (score ≥ 35)", metrics: rulesOnly },
    { name: "Classifier only (p ≥ 0.50)", metrics: mlOnly },
    { name: "ScamDecoder hybrid", metrics: hybrid },
  ];

  console.log(`\nScamDecoder — local engine evaluation (held-out internal benchmark)`);
  console.log(`Dataset: ${output.dataset.total} messages (${output.dataset.scam} scam, ${output.dataset.legit} legitimate). LLM + network disabled.\n`);
  console.log(`${"System".padEnd(30)} ${"Acc".padStart(7)} ${"Prec".padStart(7)} ${"Recall".padStart(7)} ${"F1".padStart(7)} ${"FPR".padStart(7)}`);
  console.log("-".repeat(72));
  for (const row of table) {
    console.log(
      `${row.name.padEnd(30)} ${pct(row.metrics.accuracy).padStart(7)} ${pct(row.metrics.precision).padStart(7)} ${pct(row.metrics.recall).padStart(7)} ${pct(row.metrics.f1).padStart(7)} ${pct(row.metrics.falsePositiveRate).padStart(7)}`,
    );
  }
  console.log(`\nConfusion matrix (hybrid): TP=${hybrid.tp} FN=${hybrid.fn} FP=${hybrid.fp} TN=${hybrid.tn}`);
  console.log(`Latency: avg ${output.latencyMs.avg} ms, p95 ${output.latencyMs.p95} ms (offline, no RDAP)`);
  console.log("\nScam recall by category:");
  for (const [category, value] of Object.entries(scamRecallByCategory)) {
    console.log(`  ${category.padEnd(24)} ${value.flagged}/${value.total} (${pct(value.recall)})`);
  }

  const missed = rows.filter((row) => row.label === "scam" && !row.flagged);
  const falsePositives = rows.filter((row) => row.label === "legit" && row.flagged);
  console.log(`\nMissed scams: ${missed.length}${missed.length ? ` (${missed.map((row) => row.id).join(", ")})` : ""}`);
  console.log(`False positives: ${falsePositives.length}${falsePositives.length ? ` (${falsePositives.map((row) => row.id).join(", ")})` : ""}`);
  console.log(`\nWrote ${outputPath}\n`);
}

main().catch((error) => {
  console.error("Evaluation failed:", error);
  process.exit(1);
});
