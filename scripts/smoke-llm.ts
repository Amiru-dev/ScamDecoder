import { loadEnvConfig } from "@next/env";
import { analyzeMessage } from "../src/lib/engine/pipeline";
import { SAMPLE_MAP } from "../src/lib/samples";

loadEnvConfig(process.cwd());

const args = process.argv.slice(2);
const sampleId = args.find((arg) => !arg.startsWith("--")) ?? "kyc";
const language = args.includes("--hi") ? "hi" : "en";
const sample = SAMPLE_MAP[sampleId];

if (!sample) {
  console.error(`Unknown sample "${sampleId}". Available: ${Object.keys(SAMPLE_MAP).join(", ")}`);
  process.exit(1);
}

async function main(): Promise<void> {
  const started = performance.now();
  const result = await analyzeMessage({ message: sample.text, channel: sample.channel, language });
  const totalMs = Math.round(performance.now() - started);
  console.log(`\nSample: ${sample.id} | language: ${language} | total: ${totalMs} ms`);
  console.log(`Mode: ${result.model.mode} | analyst: ${result.model.analyst}`);
  console.log(`Verdict: ${result.verdict} | risk ${result.riskScore}/100 | confidence ${result.confidence}% | scamType: ${result.scamType}`);
  console.log(`\nSummary (${language}):\n${result.summary}`);
  console.log(`\nWhat they want:\n${result.whatTheyWant}`);
  console.log("\nActions:");
  result.actions.forEach((action, index) => console.log(`  ${index + 1}. ${action}`));
  console.log("\nTrace:");
  for (const step of result.trace) {
    console.log(`  [${step.status}] ${step.name} (${step.engine}, ${step.durationMs} ms): ${step.summary}`);
    for (const detail of step.details) console.log(`      - ${detail}`);
  }
  console.log("\nRed flags:");
  result.redFlags.forEach((flag, index) => console.log(`  ${index + 1}. [${flag.severity}] "${flag.phrase}" — ${flag.label}: ${flag.explanation}`));
  console.log("\nLinks:");
  for (const link of result.links) {
    console.log(`  ${link.domain} | risk ${link.riskScore} | verdict ${link.verdict} | RDAP ${link.rdapStatus}${link.rdap?.ageDays !== undefined ? ` (${link.rdap.ageDays} days old)` : ""}`);
    link.signals.forEach((signal) => console.log(`      - [${signal.severity}] ${signal.label}: ${signal.detail}`));
  }
}

main().catch((error) => {
  console.error("Smoke test failed:", error);
  process.exit(1);
});
