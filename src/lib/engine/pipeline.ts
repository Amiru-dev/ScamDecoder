import { randomUUID } from "node:crypto";
import { PLAYBOOK_MAP } from "@/lib/knowledge/playbooks";
import { getLlmConfig, getSafeBrowsingKey, type LlmConfig } from "@/lib/llm/config";
import { runLlmAnalyst, runLlmExplainer, runLlmVerifier } from "@/lib/llm/agents";
import type { AnalystResponse, VerifierResponse } from "@/lib/llm/schemas";
import type {
  AgentTraceStep,
  AnalysisResult,
  AnalyzeInput,
  Channel,
  EvidenceBundle,
  HighlightSpan,
  Language,
  LinkIntel,
  PlaybookMatch,
  RedFlag,
  StageId,
  StreamEvent,
  TacticFinding,
  Verdict,
} from "@/lib/types";
import { collectEvidence } from "./extractors";
import { inspectLinks } from "./link-intel";
import { computeHighlights, runLocalAnalyst, type AnalystDraft } from "./local-analyst";
import { runLocalExplainer, standardLimitations, localizeTactics, type ExplainerOutput } from "./local-explainer";
import { runLocalVerifier, type VerifierReview } from "./local-verifier";
import { clampScore, verdictFromRiskScore, VERDICT_LABELS } from "./verdict";

export const STAGE_META: Record<StageId, { name: string; role: string }> = {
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

export interface PipelineOptions {
  onEvent?: (event: StreamEvent) => void | Promise<void>;
  skipNetwork?: boolean;
  disableLlm?: boolean;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: number;
  useCache?: boolean;
}

interface NormalizedInput {
  message: string;
  channel: Channel;
  language: Language;
  context: string;
}

function normalizeInput(input: AnalyzeInput): NormalizedInput {
  return {
    message: input.message.trim(),
    channel: input.channel ?? "other",
    language: input.language === "hi" ? "hi" : "en",
    context: input.context?.trim().slice(0, 300) ?? "",
  };
}

function engineLabel(config: LlmConfig): string {
  return `${config.providerLabel} · ${config.model}`;
}

function elapsedMs(started: number): number {
  return Math.max(1, Math.round(performance.now() - started));
}

function shortError(error: unknown): string {
  if (error instanceof Error) return error.message.replace(/\s+/g, " ").trim().slice(0, 220);
  return "Unknown error";
}

function localizedScamType(scamTypeId: string, fallback: string, language: Language): string {
  const playbook = PLAYBOOK_MAP[scamTypeId];
  if (scamTypeId === "none") return language === "hi" ? "स्कैम का कोई साफ पैटर्न नहीं" : "No clear scam pattern";
  if (scamTypeId === "other") {
    return language === "hi" ? "अन्य स्कैम पैटर्न" : fallback || "Unclassified scam pattern";
  }
  if (playbook) return language === "hi" ? playbook.titleHi : playbook.title;
  return fallback;
}

function localScamTypeIdForUse(localDraft: AnalystDraft): string {
  if (localDraft.scamTypeId && localDraft.scamTypeId !== "none") return localDraft.scamTypeId;
  return "other";
}

function buildLlmDraft(params: {
  data: AnalystResponse;
  config: LlmConfig;
  language: Language;
  message: string;
  localDraft: AnalystDraft;
  latencyMs: number;
  evidence: EvidenceBundle;
}): AnalystDraft {
  const { data, config, message, localDraft, latencyMs } = params;
  const verdict = data.verdict;
  const riskScore = clampScore(data.riskScore);
  const confidence = clampScore(data.confidence);
  const lowerMessage = message.toLowerCase();
  const isScamLike = verdict === "likely_scam" || verdict === "suspicious";

  // 1. Filter red flags to verbatim quotes, then backfill authoritative link flags.
  let unsupportedPhrases = 0;
  const seenFlags = new Set<string>();
  const redFlags: RedFlag[] = [];
  for (const flag of data.redFlags) {
    const phrase = flag.phrase.trim();
    if (phrase.length < 2 || !lowerMessage.includes(phrase.toLowerCase())) {
      unsupportedPhrases += 1;
      continue;
    }
    const key = `${flag.tacticId}|${phrase.toLowerCase()}`;
    if (seenFlags.has(key)) continue;
    seenFlags.add(key);
    redFlags.push({
      phrase,
      tacticId: flag.tacticId,
      label: flag.label,
      severity: flag.severity,
      explanation: flag.explanation,
    });
  }

  const localLinkFlags = localDraft.redFlags.filter((flag) => flag.tacticId === "suspicious_link");
  if (localLinkFlags.length > 0 && !redFlags.some((flag) => flag.tacticId === "suspicious_link")) {
    for (const flag of localLinkFlags.slice(0, 3)) {
      if (redFlags.length >= 8) break;
      redFlags.push(flag);
    }
  }
  if (redFlags.length === 0 && isScamLike) {
    redFlags.push(...localDraft.redFlags.slice(0, 6));
  }

  // 2. Normalize tactics (dedupe) and ensure link tactics are represented.
  const seenTactics = new Set<string>();
  const tactics: TacticFinding[] = [];
  for (const tactic of data.tactics) {
    const key = `${tactic.id}|${tactic.evidence.trim().toLowerCase().slice(0, 80)}`;
    if (seenTactics.has(key)) continue;
    seenTactics.add(key);
    tactics.push({
      id: tactic.id,
      label: tactic.label,
      severity: tactic.severity,
      evidence: tactic.evidence.trim(),
      explanation: tactic.explanation,
    });
    if (tactics.length >= 8) break;
  }
  if (tactics.length === 0 && isScamLike) {
    tactics.push(...localDraft.tactics.slice(0, 6));
  }
  if (localDraft.tactics.some((tactic) => tactic.id === "suspicious_link") && !tactics.some((tactic) => tactic.id === "suspicious_link")) {
    for (const linkTactic of localDraft.tactics.filter((tactic) => tactic.id === "suspicious_link")) {
      if (tactics.length >= 8) break;
      tactics.push(linkTactic);
    }
  }

  // 3. Resolve playbook id and title.
  let scamTypeId = data.scamTypeId;
  if (!isScamLike) {
    scamTypeId = "none";
  } else if (scamTypeId === "none") {
    scamTypeId = localScamTypeIdForUse(localDraft);
  }
  let scamType = localizedScamType(scamTypeId, data.scamType, "en");
  if (scamTypeId === "other" && data.scamType?.trim()) {
    scamType = data.scamType.trim().slice(0, 100);
  }
  const playbooks: PlaybookMatch[] = isScamLike ? localDraft.playbooks : [];

  const highlights = computeHighlights(message, redFlags);
  const verdictLabel = VERDICT_LABELS[verdict].en;
  const summary =
    data.summary.trim() ||
    `${verdictLabel} — risk ${riskScore}/100 at ${confidence}% confidence.`;

  const details: string[] = [
    `Model: ${config.providerLabel} / ${config.model} (${latencyMs} ms).`,
    `LLM analyst: ${verdictLabel} at ${riskScore}/100, confidence ${confidence}%.`,
    `Playbook: ${scamTypeId === "none" ? "none" : `${scamTypeId} (${scamType})`}.`,
    `Tactics: ${tactics.length}; red flags kept: ${redFlags.length}${unsupportedPhrases > 0 ? `; ${unsupportedPhrases} unsupported phrase${unsupportedPhrases === 1 ? "" : "s"} removed` : ""}.`,
    `Deterministic cross-check: local verdict ${localDraft.verdict}; rules ${localDraft.ruleScore}/100; classifier ${Math.round(localDraft.mlProbability * 100)}%; link risk ${localDraft.linkRiskScore}/100.`,
  ];
  if (verdict !== localDraft.verdict) {
    details.push(`LLM analyst overrode the local verdict (${localDraft.verdict} → ${verdict}); the Skeptic reviews this disagreement.`);
  }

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
    summaries: tactics.map((tactic) => tactic.label),
    signalIds: localDraft.signalIds,
    mitigatorIds: localDraft.mitigatorIds,
    mitigatorLabels: localDraft.mitigatorLabels,
    mitigatorEvidence: localDraft.mitigatorEvidence,
    mlProbability: localDraft.mlProbability,
    ruleScore: localDraft.ruleScore,
    rawRuleScore: localDraft.rawRuleScore,
    linkRiskScore: localDraft.linkRiskScore,
    unclear: verdict === "unclear",
    summary,
    details,
    engine: engineLabel(config),
  };
}

function buildLlmReview(params: {
  data: VerifierResponse;
  analyst: AnalystDraft;
  config: LlmConfig;
  latencyMs: number;
}): VerifierReview {
  const { data, analyst, config, latencyMs } = params;
  const adjustedRiskScore = clampScore(data.adjustedRiskScore);
  const verdict: Verdict =
    analyst.unclear && adjustedRiskScore < 35 ? "unclear" : verdictFromRiskScore(adjustedRiskScore);
  const agrees = verdict === analyst.verdict;
  const confidence = clampScore(data.confidence);
  const adjustment = adjustedRiskScore - analyst.riskScore;
  const verdictLabel = VERDICT_LABELS[verdict].en.toLowerCase();
  const summary = agrees
    ? `Upholds "${verdictLabel}" at ${adjustedRiskScore}/100 after LLM verification.`
    : `Adjusted the analyst's call to "${verdictLabel}" at ${adjustedRiskScore}/100 (${adjustment >= 0 ? "+" : ""}${adjustment} points).`;

  const details: string[] = [
    `Model: ${config.providerLabel} / ${config.model} (${latencyMs} ms).`,
    `Score: ${analyst.riskScore} → ${adjustedRiskScore} (${adjustment >= 0 ? "+" : ""}${adjustment} points); verdict: ${analyst.verdict} → ${verdict}.`,
    `Challenges: ${data.challenges.length}; false-positive risks: ${data.falsePositiveRisks.length}; notes: ${data.notes.length}.`,
    ...data.challenges.slice(0, 2).map((challenge) => `Challenge: ${challenge}`),
  ];

  return {
    agrees,
    verdict,
    adjustedRiskScore,
    confidence,
    adjustment,
    challenges: data.challenges,
    falsePositiveRisks: data.falsePositiveRisks,
    notes: data.notes,
    summary,
    details,
    engine: engineLabel(config),
  };
}

/**
 * Keeps the displayed evidence consistent with the final verdict after the
 * verifier has spoken (e.g. clears high-severity flags if the verdict became
 * "likely legit", or clears everything if it became "unclear").
 */
function reconcileDraftWithVerdict(draft: AnalystDraft, verdict: Verdict, riskScore: number, confidence: number, message: string): AnalystDraft {
  if (verdict === "unclear") {
    return {
      ...draft,
      verdict,
      riskScore,
      confidence,
      unclear: true,
      scamTypeId: "none",
      scamType: "No clear scam pattern",
      tactics: [],
      redFlags: [],
      highlights: [],
      playbooks: [],
    };
  }

  if (verdict === "likely_legit") {
    const tactics = draft.tactics.filter(
      (tactic) => tactic.severity === "low" && !["link_present", "generic_greeting", "callback_pressure"].includes(tactic.id),
    );
    const allowedIds = new Set(tactics.map((tactic) => tactic.id));
    const redFlags = draft.redFlags.filter((flag) => flag.severity === "low" && allowedIds.has(flag.tacticId));
    return {
      ...draft,
      verdict,
      riskScore,
      confidence,
      unclear: false,
      scamTypeId: "none",
      scamType: "No clear scam pattern",
      tactics,
      redFlags,
      highlights: computeHighlights(message, redFlags),
      playbooks: [],
    };
  }

  let scamTypeId = draft.scamTypeId;
  if (scamTypeId === "none") scamTypeId = "other";
  const scamType = localizedScamType(scamTypeId, draft.scamType, "en");
  return { ...draft, verdict, riskScore, confidence, unclear: false, scamTypeId, scamType };
}

function buildEvidenceStep(
  evidence: EvidenceBundle,
  links: LinkIntel[],
  durationMs: number,
  skipNetwork: boolean,
): AgentTraceStep {
  const details: string[] = [];
  details.push(
    `Parsed ${evidence.stats.words} word${evidence.stats.words === 1 ? "" : "s"}: ${evidence.urls.length} link${evidence.urls.length === 1 ? "" : "s"}, ${evidence.phones.length} phone number${evidence.phones.length === 1 ? "" : "s"}, ${evidence.upiIds.length} UPI ID${evidence.upiIds.length === 1 ? "" : "s"}, ${evidence.amounts.length} amount${evidence.amounts.length === 1 ? "" : "s"}.`,
  );
  if (evidence.defangedLinks) {
    details.push("Defanged link formatting (e.g. hxxp or [.]) was normalized for checking only; the original message was not changed.");
  }
  if (links.length === 0) {
    details.push("No links found, so no domain checks were needed.");
  } else {
    for (const link of links) {
      const topSignals = link.signals.slice(0, 3).map((signal) => signal.label).join("; ") || "no structural red flags";
      let rdapNote = "";
      if (link.rdapStatus === "ok" && link.rdap) {
        const age = link.rdap.ageDays !== undefined ? `registered ${link.rdap.ageDays} day${link.rdap.ageDays === 1 ? "" : "s"} ago` : "registration date unavailable";
        rdapNote = ` RDAP: ${age}${link.rdap.registrar ? `, registrar ${link.rdap.registrar}` : ""}.`;
      } else if (link.rdapStatus === "not_found") {
        rdapNote = " RDAP: no registration record found.";
      } else if (link.rdapStatus === "unavailable") {
        rdapNote = " RDAP lookup was unavailable.";
      } else if (link.rdapStatus === "skipped") {
        rdapNote = skipNetwork ? " Online RDAP lookup skipped for offline evaluation." : " RDAP lookup skipped.";
      }
      details.push(`Link ${link.domain || link.url}: risk ${link.riskScore}/100 (${link.verdict}); ${topSignals}.${rdapNote} Not opened.`);
    }
    details.push("No link was opened or visited. Domain checks used URL structure and public registration data only.");
  }
  if (skipNetwork && links.length > 0) {
    details.push("Network checks were disabled in this run (offline evaluation mode).");
  }

  const summary =
    links.length > 0
      ? `Extracted ${links.length} link${links.length === 1 ? "" : "s"} and inspected ${links.length === 1 ? "its domain" : "their domains"} without opening ${links.length === 1 ? "it" : "them"}.`
      : "Parsed the message and found no links to inspect.";

  return {
    id: "evidence",
    name: STAGE_META.evidence.name,
    role: STAGE_META.evidence.role,
    status: "done",
    engine: skipNetwork ? "evidence-tools (offline)" : "evidence-tools + RDAP",
    durationMs,
    summary,
    details,
  };
}

function localExplainerStep(
  output: ExplainerOutput,
  durationMs: number,
  params: { status: "done" | "fallback"; engine: string; extraDetails?: string[]; language: Language },
): AgentTraceStep {
  const languageName = params.language === "hi" ? "Hindi (Devanagari)" : "English";
  return {
    id: "explainer",
    name: STAGE_META.explainer.name,
    role: STAGE_META.explainer.role,
    status: params.status,
    engine: params.engine,
    durationMs,
    summary: `Wrote ${params.language === "en" ? "an" : "a"} ${languageName} family explanation with ${output.actions.length} action${output.actions.length === 1 ? "" : "s"} and ${output.verificationSteps.length} verification step${output.verificationSteps.length === 1 ? "" : "s"}.`,
    details: [
      ...(params.extraDetails ?? []),
      `Engine: deterministic plain-language templates (${params.engine}).`,
      `Language: ${languageName}; localized ${output.redFlags.length} red flag${output.redFlags.length === 1 ? "" : "s"} and ${output.tactics.length} tactic${output.tactics.length === 1 ? "" : "s"}.`,
      "Safety limitations appended from a fixed template so they are always present.",
    ],
  };
}

export async function analyzeMessage(rawInput: AnalyzeInput, options: PipelineOptions = {}): Promise<AnalysisResult> {
  const input = normalizeInput(rawInput);
  const { message, channel, language, context } = input;
  const skipNetwork = options.skipNetwork ?? false;

  const emit = async (event: StreamEvent) => {
    if (options.onEvent) await options.onEvent(event);
  };

  const trace: AgentTraceStep[] = [];

  // ------------------------------ 1. Evidence Collector ------------------------------
  const evidenceStart = performance.now();
  await emit({ type: "stage_start", stage: "evidence", ...STAGE_META.evidence, engine: "evidence-tools" });
  const evidence = collectEvidence(message);
  const links = await inspectLinks(evidence.urls, {
    skipNetwork,
    safeBrowsingApiKey: skipNetwork ? undefined : getSafeBrowsingKey(),
    fetchImpl: options.fetchImpl,
    timeoutMs: options.timeoutMs ?? 3200,
    now: options.now,
    useCache: options.useCache,
  });
  const evidenceStep = buildEvidenceStep(evidence, links, elapsedMs(evidenceStart), skipNetwork);
  trace.push(evidenceStep);
  await emit({ type: "stage_done", stage: "evidence", step: evidenceStep });

  // ------------------------------ 2. Scam Analyst ------------------------------------
  const config = options.disableLlm ? null : getLlmConfig();
  const parsedBudget = Number(process.env.LLM_BUDGET_MS);
  const llmBudgetMs = Number.isFinite(parsedBudget) && parsedBudget >= 12000 ? Math.min(parsedBudget, 52000) : 36000;
  const llmDeadline = Date.now() + llmBudgetMs;
  const remainingLlmMs = () => llmDeadline - Date.now();
  const llmExplainerEnabled = ["1", "true", "on", "yes"].includes((process.env.LLM_EXPLAINER ?? "").trim().toLowerCase());
  const analystEngineStart = config ? engineLabel(config) : "local-ml+evidence";
  await emit({ type: "stage_start", stage: "analyst", ...STAGE_META.analyst, engine: analystEngineStart });

  const analystStart = performance.now();
  const localDraft = runLocalAnalyst({ message, evidence, links, language });
  let analystDraft: AnalystDraft = localDraft;
  let analystStep: AgentTraceStep;
  let analystSucceededWithLlm = false;
  let analystResponse: AnalystResponse | null = null;
  let llmFailure: string | null = null;

  if (config) {
    try {
      if (remainingLlmMs() < 7000) {
        throw new Error("Not enough LLM time budget left for the analyst stage.");
      }
      const llmStart = performance.now();
      const { data, latencyMs } = await runLlmAnalyst({
        config,
        input,
        evidence,
        links,
        localDraft,
        timeoutMs: Math.min(26000, Math.max(6000, remainingLlmMs() - 4000)),
      });
      analystResponse = data;
      analystDraft = buildLlmDraft({ data, config, language, message, localDraft, latencyMs, evidence });
      analystSucceededWithLlm = true;
      analystStep = {
        id: "analyst",
        name: STAGE_META.analyst.name,
        role: STAGE_META.analyst.role,
        status: "done",
        engine: engineLabel(config),
        durationMs: elapsedMs(llmStart),
        summary: analystDraft.summary,
        details: analystDraft.details,
      };
    } catch (error) {
      llmFailure = shortError(error);
      analystStep = {
        id: "analyst",
        name: STAGE_META.analyst.name,
        role: STAGE_META.analyst.role,
        status: "fallback",
        engine: "local-ml+evidence (LLM fallback)",
        durationMs: elapsedMs(analystStart),
        summary: localDraft.summary,
        details: [
          `LLM analyst was unavailable (${llmFailure}). The deterministic rule + classifier analyst handled this message instead.`,
          ...localDraft.details,
        ],
      };
    }
  } else {
    analystStep = {
      id: "analyst",
      name: STAGE_META.analyst.name,
      role: STAGE_META.analyst.role,
      status: "done",
      engine: "local-ml+evidence",
      durationMs: elapsedMs(analystStart),
      summary: localDraft.summary,
      details: localDraft.details,
    };
  }
  trace.push(analystStep);
  await emit({ type: "stage_done", stage: "analyst", step: analystStep });

  // ------------------------------ 3. Skeptic / Verifier ------------------------------
  const canUseLlm = Boolean(config && analystSucceededWithLlm);
  const skepticEngineStart = canUseLlm && config ? engineLabel(config) : "local-verifier";
  await emit({ type: "stage_start", stage: "skeptic", ...STAGE_META.skeptic, engine: skepticEngineStart });

  const skepticStart = performance.now();
  let review: VerifierReview;
  let skepticStep: AgentTraceStep;
  let verifierUsedLlm = false;

  if (canUseLlm && config && analystResponse) {
    if (remainingLlmMs() < 4500) {
      review = runLocalVerifier(message, analystDraft);
      skepticStep = {
        id: "skeptic",
        name: STAGE_META.skeptic.name,
        role: STAGE_META.skeptic.role,
        status: "fallback",
        engine: "local-verifier (time-budget fallback)",
        durationMs: elapsedMs(skepticStart),
        summary: review.summary,
        details: ["The LLM verifier was skipped because the time budget was nearly exhausted; the deterministic verifier reviewed the analyst's draft.", ...review.details],
      };
    } else {
      try {
        const llmStart = performance.now();
        const { data, latencyMs } = await runLlmVerifier({
          config,
          input,
          evidence,
          links,
          localDraft,
          analyst: analystResponse,
          timeoutMs: Math.min(14000, Math.max(3500, remainingLlmMs() - 500)),
        });
        review = buildLlmReview({ data, analyst: analystDraft, config, latencyMs });
        verifierUsedLlm = true;
        skepticStep = {
          id: "skeptic",
          name: STAGE_META.skeptic.name,
          role: STAGE_META.skeptic.role,
          status: "done",
          engine: engineLabel(config),
          durationMs: elapsedMs(llmStart),
          summary: review.summary,
          details: review.details,
        };
      } catch (error) {
        llmFailure = shortError(error);
        review = runLocalVerifier(message, analystDraft);
        skepticStep = {
          id: "skeptic",
          name: STAGE_META.skeptic.name,
          role: STAGE_META.skeptic.role,
          status: "fallback",
          engine: "local-verifier (LLM fallback)",
          durationMs: elapsedMs(skepticStart),
          summary: review.summary,
          details: [`LLM verifier was unavailable (${llmFailure}); the deterministic verifier reviewed the LLM analyst's draft.`, ...review.details],
        };
      }
    }
  } else {
    review = runLocalVerifier(message, analystDraft);
    skepticStep = {
      id: "skeptic",
      name: STAGE_META.skeptic.name,
      role: STAGE_META.skeptic.role,
      status: "done",
      engine: "local-verifier",
      durationMs: elapsedMs(skepticStart),
      summary: review.summary,
      details: review.details,
    };
  }
  trace.push(skepticStep);
  await emit({ type: "stage_done", stage: "skeptic", step: skepticStep });

  const finalVerdict = review.verdict;
  analystDraft = reconcileDraftWithVerdict(analystDraft, finalVerdict, review.adjustedRiskScore, review.confidence, message);

  // ------------------------------ 4. Family Explainer --------------------------------
  // The Family Explainer defaults to deterministic bilingual templates: they are instant,
  // safe, and localize the verified LLM findings. Set LLM_EXPLAINER=on to use the LLM
  // explainer instead (slower; still falls back to templates on any validation failure).
  const useLlmExplainer = Boolean(canUseLlm && config && llmExplainerEnabled && remainingLlmMs() > 6000);
  const explainerEngineStart = useLlmExplainer && config ? engineLabel(config) : "local-explainer";
  await emit({ type: "stage_start", stage: "explainer", ...STAGE_META.explainer, engine: explainerEngineStart });

  const explainerStart = performance.now();
  let explained: ExplainerOutput;
  let explainerStep: AgentTraceStep;
  let explainerUsedLlm = false;

  const fallbackExplain = (extraDetails: string[], status: "done" | "fallback", engine: string) => {
    const local = runLocalExplainer({
      evidence,
      analyst: analystDraft,
      review,
      language,
      skipNetwork,
    });
    return {
      output: local,
      step: localExplainerStep(local, elapsedMs(explainerStart), {
        status,
        engine,
        extraDetails,
        language,
      }),
    };
  };

  if (useLlmExplainer && config) {
    try {
      const llmStart = performance.now();
      const { data, latencyMs } = await runLlmExplainer({
        config,
        input,
        language,
        evidence,
        links,
        verdict: finalVerdict,
        riskScore: review.adjustedRiskScore,
        confidence: review.confidence,
        scamTypeId: analystDraft.scamTypeId,
        scamType: analystDraft.scamType,
        tactics: analystDraft.tactics,
        redFlags: analystDraft.redFlags,
      });

      const missingFields = data.actions.length === 0 || data.verificationSteps.length === 0 || data.ifAlreadyEngaged.length === 0;
      const languageMismatch = language === "hi" && !/[\u0900-\u097F]/.test(`${data.summary} ${data.actions.join(" ")}`);
      if (missingFields || languageMismatch) {
        const reason = languageMismatch
          ? "LLM explainer did not return Hindi (Devanagari) text, so deterministic Hindi templates were used."
          : "LLM explainer omitted required action fields, so deterministic templates were used.";
        const fallback = fallbackExplain([reason], "fallback", "local-explainer (validation fallback)");
        explained = fallback.output;
        explainerStep = fallback.step;
      } else {
        const localized = localizeTactics(analystDraft.tactics, analystDraft.redFlags, language, {
          redFlags: data.redFlagExplanations,
        });
        explained = {
          summary: data.summary,
          whatTheyWant: data.whatTheyWant,
          actions: data.actions.slice(0, 5),
          verificationSteps: data.verificationSteps.slice(0, 4),
          ifAlreadyEngaged: data.ifAlreadyEngaged.slice(0, 5),
          limitations: standardLimitations(language, links.length > 0, skipNetwork),
          tactics: localized.tactics,
          redFlags: localized.redFlags,
          scamType: localizedScamType(analystDraft.scamTypeId, analystDraft.scamType, language),
        };
        explainerUsedLlm = true;
        const languageName = language === "hi" ? "Hindi (Devanagari)" : "English";
        explainerStep = {
          id: "explainer",
          name: STAGE_META.explainer.name,
          role: STAGE_META.explainer.role,
          status: "done",
          engine: engineLabel(config),
          durationMs: elapsedMs(llmStart),
          summary: `Wrote ${language === "en" ? "an" : "a"} ${languageName} family explanation with ${explained.actions.length} actions and ${explained.verificationSteps.length} verification steps.`,
          details: [
            `Model: ${config.providerLabel} / ${config.model} (${latencyMs} ms).`,
            `Language: ${languageName}; localized ${explained.redFlags.length} red flag${explained.redFlags.length === 1 ? "" : "s"} and ${explained.tactics.length} tactic${explained.tactics.length === 1 ? "" : "s"}.`,
            "Safety limitations appended from a fixed template so they are always present.",
          ],
        };
      }
    } catch (error) {
      llmFailure = shortError(error);
      const fallback = fallbackExplain(
        [`LLM explainer was unavailable (${llmFailure}); deterministic plain-language templates were used.`],
        "fallback",
        "local-explainer (LLM fallback)",
      );
      explained = fallback.output;
      explainerStep = fallback.step;
    }
  } else {
    const note = canUseLlm
      ? ["Deterministic bilingual templates composed the family explanation from the verified LLM findings (LLM_EXPLAINER is off, so the explainer is instant)."]
      : [];
    const fallback = fallbackExplain(note, "done", "local-explainer");
    explained = fallback.output;
    explainerStep = fallback.step;
  }
  trace.push(explainerStep);
  await emit({ type: "stage_done", stage: "explainer", step: explainerStep });

  const highlights: HighlightSpan[] = computeHighlights(message, explained.redFlags);
  const usedAnyLlm = analystSucceededWithLlm || verifierUsedLlm || explainerUsedLlm;

  const result: AnalysisResult = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    input,
    verdict: finalVerdict,
    riskScore: review.adjustedRiskScore,
    confidence: review.confidence,
    scamType: explained.scamType,
    scamTypeId: analystDraft.scamTypeId,
    summary: explained.summary,
    whatTheyWant: explained.whatTheyWant,
    actions: explained.actions,
    verificationSteps: explained.verificationSteps,
    ifAlreadyEngaged: explained.ifAlreadyEngaged,
    redFlags: explained.redFlags,
    tactics: explained.tactics,
    highlights,
    links,
    playbooks: analystDraft.playbooks,
    evidence,
    trace,
    limitations: explained.limitations,
    model: {
      mode: usedAnyLlm ? "hybrid" : "local",
      analyst: analystStep.engine,
      verifier: skepticStep.engine,
      explainer: explainerStep.engine,
    },
  };

  await emit({ type: "result", result });
  return result;
}
