import evaluation from "../../evaluation-results.json";

export const BENCHMARK = {
  generatedAt: evaluation.generatedAt,
  total: evaluation.dataset.total,
  scam: evaluation.dataset.scam,
  legit: evaluation.dataset.legit,
  hybrid: evaluation.metrics.hybrid,
  rulesOnly: evaluation.metrics.rulesOnly,
  mlOnly: evaluation.metrics.mlOnly,
  latency: evaluation.latencyMs,
  scamRecallByCategory: evaluation.scamRecallByCategory,
};
