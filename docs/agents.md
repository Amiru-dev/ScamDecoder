# ScamDecoder — multi-agent design notes (Vixentio Prize)

The Vixentio Prize is awarded to *"the project that makes the best use of several AI coding agents working together, whether the team built it with multiple agents or the project itself coordinates them."*

ScamDecoder qualifies through the second route: **the product itself coordinates several agents on every message**, with explicit handoffs, structured outputs, a verifier that can overrule the analyst, stage-level fallbacks, and a trace the user can inspect.

## Agent map

| # | Agent | Engine | Receives | Produces | Can be overruled / fallback |
| --- | --- | --- | --- | --- | --- |
| 1 | **Evidence Collector** | Deterministic tools: extractors, URL heuristics, RDAP (optional Safe Browsing) | Raw message | Entities, text stats, per-link structural signals, RDAP age/registrar, `notOpened: true` | Always deterministic; a failed RDAP lookup degrades to "unavailable" without failing the report |
| 2 | **Scam Analyst** | Local rules + TF-IDF/logistic-regression classifier + playbook retrieval, **or** configured LLM | Message, evidence bundle, retrieved playbooks, local cross-check | Verdict draft, risk score, confidence, playbook id, tactics, verbatim-quoted red flags, audit summary | Quotes not found verbatim are dropped; any LLM error/timeout/invalid JSON falls back to the local analyst (`status: "fallback"` in trace) |
| 3 | **Skeptic / Verifier** | Deterministic verifier, **or** configured LLM | Message, evidence bundle, analyst draft, mitigating signals | Adjusted risk score, confidence, challenges, false-positive risks, notes, final verdict | Final verdict is derived from the adjusted score; analyst can be overruled; LLM verifier failure or low time budget falls back to the local verifier |
| 4 | **Family Explainer** | Bilingual deterministic templates (default), **or** LLM with `LLM_EXPLAINER=on` | Verified verdict, score, scam type, red flags, tactics, evidence | Plain-language summary, what the sender wants, actions, verification steps, "if already engaged" steps, localized explanations, limitations | LLM output failing schema or Hindi script checks falls back to templates; limitations always come from a fixed template |

## Handoffs

```
message
  └─▶ Evidence Collector
         ├─ evidence bundle (URLs, entities, stats)
         └─ link intelligence (signals, RDAP, notOpened)
              └─▶ Scam Analyst
                     ├─ verdict, riskScore, confidence, scamTypeId
                     ├─ tactics[] + redFlags[] (exact quotes)
                     └─ playbooks[] + local cross-check
                          └─▶ Skeptic / Verifier
                                 ├─ adjustedRiskScore (authoritative)
                                 ├─ verdict derived from adjusted score
                                 └─ challenges[], falsePositiveRisks[], notes[]
                                      └─▶ Family Explainer
                                             ├─ localized report fields
                                             └─ limitations[] (fixed template)
                                                  └─▶ AnalysisResult + trace[4]
```

Every handoff is represented by a typed object in [`src/lib/types.ts`](../src/lib/types.ts) and a trace step in `result.trace`. The client renders `stage_start` / `stage_done` events **live** as they stream from `POST /api/analyze` (NDJSON).

## Why this is real coordination, not four labels

1. **Sequential dependency.** The Analyst consumes the evidence bundle; the Verifier consumes the Analyst's structured draft; the Explainer consumes the verified score and verdict. A later agent changes what the user sees: the Skeptic's adjusted score sets the final verdict, and if it moves the verdict to "likely legit", high-severity flags are reconciled out of the displayed evidence.
2. **Disagreement is visible.** The LLM verifier returns `challenges` and an adjusted score. The local verifier has explicit guards (weak-only evidence penalty, quote support check, mitigations). The trace reports score changes, e.g. `Score: 88 → 84 (−4 points)`.
3. **Time-budgeted orchestration.** LLM stages share a 36-second budget (configurable via `LLM_BUDGET_MS`); the analyst gets at most 26 seconds, the verifier at most 14 seconds, and any remaining stage falls back rather than hanging the report.
4. **Prompt-injection-resistant inputs.** The message is JSON-encoded and marked as untrusted data for every LLM agent. Instructions inside a scam message are analyzed, never executed.
5. **Grounded output.** Analyst quotes are verified verbatim; link facts are authoritative from the deterministic evidence bundle, not model memory.
6. **The local path is also multi-agent.** With no API key, the four agents still run using a trained classifier, retrieval, rules, a deterministic verifier, and bilingual templates.

## How to show it in the demo

- Open the KYC sample (`/analyze?sample=kyc`) or any sample in `/analyze`.
- Point out the live loading panel: each agent flips from Waiting → Working → Done with its engine and duration.
- In the finished report, scroll to **"How the four agents decided"**:
  - expand **Agent notes** on the Scam Analyst (model, verdict, playbook, tactics count, deterministic cross-check);
  - expand **Agent notes** on the Skeptic (score adjustment, challenges, false-positive risks);
  - note the Family Explainer engine (`local-explainer` when templates are used, or the LLM model when `LLM_EXPLAINER=on`).
- Optional fallback demo: run the app with `SCAMDECODER_DISABLE_LLM=1` (or without an API key). The trace shows local engines; with an invalid key, the Analyst shows **Fallback** and the report still completes.

## Notes on development agents (be truthful)

If you also used Vixentio or another team of AI coding agents during development, add the real details here before submitting (which agents, what tasks, what they caught). Do **not** claim tool usage that did not happen. The product-side coordination above is already true and demoable without any extra claims.

## Short blurb for Devpost

> ScamDecoder coordinates four specialized agents on every message: an Evidence Collector that inspects entities and domain registration data without opening links; a Scam Analyst that fuses a TF-IDF + logistic-regression classifier, tactic rules, playbook retrieval, and an optional LLM; a Skeptic/Verifier that checks quotes, guards against false positives, and can overrule the analyst's score; and a Family Explainer that turns the verified result into an English or Hindi action plan. The handoffs are typed, streamed live, fully traced, and each LLM stage has a time-budgeted deterministic fallback.
