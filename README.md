# ScamDecoder

**Don't guess. Decode.**

ScamDecoder is a privacy-first AI scam analyst for the message that feels off — the "KYC will expire today" SMS, the customs-fee parcel text, the CBI officer on a video call, or the job offer that asks you to pay first.

Paste a message or upload a screenshot. Four agents check the wording, inspect links **without opening them**, challenge their own conclusions, and turn the verified findings into a calm, plain-language plan in English or Hindi.

Built solo for **ForgeHacks December 2026** · Track: **AI + Cybersecurity**

**Live demo:** [scamdecoder.vercel.app](https://scamdecoder.vercel.app/) · **Code:** [github.com/Amiru-dev/ScamDecoder](https://github.com/Amiru-dev/ScamDecoder)

[![Next.js 16](https://img.shields.io/badge/Next.js-16.5-14191d?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tests](https://img.shields.io/badge/tests-31%20passing-0c6b60?style=flat-square)](#testing)
[![License: MIT](https://img.shields.io/badge/license-MIT-e24a2a?style=flat-square)](LICENSE)

![ScamDecoder landing page](docs/screenshots/landing.png)

## Why ScamDecoder

Spam filters output a label. A worried parent needs an explanation: *What is the sender trying to get? Which words gave it away? Is this link real? What should I do in the next five minutes?*

ScamDecoder is built for that gap.

- **Shows the playbook, not just a label.** Verdict, risk score, confidence, scam-family match, and the exact quoted phrases that triggered each red flag.
- **Checks links without clicking them.** URL structure, brand lookalikes, suspicious endings, shorteners, raw IPs, punycode, `@` tricks, login/KYC path words, public RDAP registration age, and optional Google Safe Browsing. The destination is **never visited**.
- **Argues with itself before you see the answer.** A Skeptic agent verifies quotes, looks for genuine explanations (real OTP alerts, refunds to source, official-app reminders), blocks single weak clues from carrying a scam verdict, and adjusts the score.
- **Gives a plan you can act on.** What the sender wants, 2–4 actions, independent verification steps, and separate steps for "I already responded" (bank helpline, `cybercrime.gov.in` / `1930` in India, evidence to keep).
- **English & हिंदी.** Analyze messages in English, Hindi, or Hinglish, and generate the family explanation in English or Hindi (Devanagari).
- **Screenshots, read on your device.** OCR runs in the browser with Tesseract.js; the image is never uploaded.
- **Works with no API key.** Rules, a trained classifier, playbook retrieval, link heuristics, the verifier, and bilingual templates all run locally in TypeScript. An optional LLM upgrades the Analyst and Verifier agents — and falls back automatically if a call fails or runs out of budget.
- **Visible audit trail.** Every report shows each agent's engine, timing, summary, raw notes, and any fallback or challenge.

| Analyzer result | Mobile result |
| --- | --- |
| ![Analyzer result](docs/screenshots/analyzer-result.png) | <img src="docs/screenshots/mobile-result-top.png" width="300" alt="ScamDecoder on mobile" /> |

## How it works

![ScamDecoder architecture](docs/architecture.png)

> Editable source: [`docs/architecture.svg`](docs/architecture.svg)

```
message + channel + language
        │
        ▼
[1] Evidence Collector ── extracts URLs/entities, domain heuristics, RDAP (+ optional Safe Browsing)
        │                  never opens the link
        ▼
[2] Scam Analyst ─────── 13 weighted tactic rules + 5 mitigating rules
        │                 TF-IDF + logistic-regression classifier
        │                 TF-IDF cosine retrieval over 11 scam playbooks
        │                 optional LLM analyst with the evidence bundle as context
        ▼
[3] Skeptic / Verifier ─ verifies quotes, checks benign explanations, adjusts score
        │                 final verdict is derived from the adjusted score
        ▼
[4] Family Explainer ─── summary, what they want, actions, verification & recovery steps
        │                 bilingual templates (default) or optional LLM explainer
        ▼
report + full agent trace  (streamed to the browser as NDJSON events)
```

### The four agents

| Agent | Default engine | What it produces |
| --- | --- | --- |
| **Evidence Collector** | Deterministic tools | URLs (including defanged `hxxp` / `[.]` forms), domains, phone numbers, UPI IDs, emails, amounts, text stats; per-link structural signals; RDAP registration age; optional Safe Browsing matches. Marks every link `notOpened: true`. |
| **Scam Analyst** | Local rules + ML; optional LLM | Verdict draft, risk score, confidence, closest playbook, tactics, exact red-flag quotes, audit summary. LLM output is schema-validated and quotes are dropped unless they appear verbatim in the message. |
| **Skeptic / Verifier** | Local rules; optional LLM | Quote check, false-positive guard (weak-only evidence is penalized), mitigation review, adjusted risk score, challenges, notes. |
| **Family Explainer** | Bilingual templates; optional LLM | Summary, "what they're after", action checklist, verification steps, "if you already responded" steps, limitations. |

### What "AI" means here

ScamDecoder is not a single prompt wrapped in a text box.

1. **Trained local classifier.** A dependency-free logistic regression on L2-normalized TF-IDF unigrams + bigrams, class-balanced and L2-regularized, trained at startup on **110 labeled synthetic messages** (57 scam, 53 legitimate). Deterministic and inspectable in [`src/lib/ml`](src/lib/ml).
2. **Playbook retrieval.** TF-IDF cosine similarity over **11 scam playbooks** (bank/KYC, parcel/customs, digital arrest, fake job, lottery, investment, loan, tech support, refund/cashback, utility cutoff, romance/emergency), lightly boosted by rule hints.
3. **Transparent tactic rules.** 13 weighted rules (credential requests, payment demands, threats, urgency, authority impersonation, secrecy/isolation, too-good-to-be-true, job lures, tech-support bait, callback pressure, link presence, generic greetings, personal-data requests) plus 5 mitigating-signal rules. Negation and delivery-OTP context are handled (e.g. "do not share this OTP" and "share the delivery OTP with the rider" are not treated as credential theft).
4. **Optional multi-agent LLM layer.** With an OpenAI-compatible key configured, the Analyst and Verifier run on an LLM with structured JSON schemas, one repair retry, prompt-injection-resistant data framing, quote filtering, a 36-second total budget, per-call timeouts, and automatic stage-level fallback. The Explainer can also run on the LLM with `LLM_EXPLAINER=on`.

#### Score formula (local engine)

```
no links:   risk = 0.60 × ruleScore + 0.40 × classifierProbability × 100
with links: risk = 0.52 × ruleScore + 0.33 × classifierProbability × 100 + 0.15 × maxLinkRisk
```

`ruleScore = clamp(sum(positive signal weights) + sum(mitigating weights), 0, 100)`.

| Adjusted risk score | Verdict |
| --- | --- |
| 0–34 | No strong scam signals (`likely_legit`) |
| 35–67 | Suspicious — verify first (`suspicious`) |
| 68–100 | Likely a scam (`likely_scam`) |
| — | `unclear` when the message is too short to assess safely |

The verifier's adjusted score is authoritative. Its local false-positive guard subtracts up to 12 points when the evidence is just one weak clue or classifier-only confidence.

## Evaluation

`npm run eval` runs the **local engine offline** (no LLM, no network) against a curated internal **held-out** benchmark of 46 messages: 24 scams across 11 categories and 22 deliberately hard legitimate negatives (real OTP alerts, bank debits/credits, delivery OTPs for the door, KYC completion notices, refunds to the original payment method, recruiter emails, and Hinglish messages that explicitly say no OTP/PIN is needed).

| System (local, offline) | Accuracy | Precision | Recall | F1 | False alarm rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rules only (`ruleScore ≥ 35`) | 95.7% | 100.0% | 91.7% | 95.7% | 0.0% |
| Classifier only (`p ≥ 0.50`) | 95.7% | 95.8% | 95.8% | 95.8% | 4.5% |
| **ScamDecoder hybrid** | **100.0%** | **100.0%** | **100.0%** | **100.0%** | **0.0%** |

Confusion matrix (hybrid): **TP 24 · FN 0 · FP 0 · TN 22**. Offline latency: avg ~1.2 ms, p95 ~1.8 ms (no RDAP).

Full per-case output lives in [`evaluation-results.json`](evaluation-results.json) and the public method page at `/methodology`.

**Read this before quoting the number:** the benchmark is small (46 cases), curated in-house, and synthetic (fake links, phone numbers, UPI IDs). It is not a random sample of real traffic, and 100% here is optimistic — not a claim of real-world accuracy. The locally trained classifier never sees the evaluation split, but the rules and playbooks were designed with similar patterns in mind. New scams can evade any detector. ScamDecoder is a decision aid, not a guarantee.

### What was actually tested

- **31 automated tests** (Vitest): URL/extractor edge cases, domain heuristics, RDAP parsing and "never fetch target" behaviour, false-positive rules on real OTP/delivery/refund wording, local pipeline behaviour, streaming event order, Hindi output, prompt-injection text, mocked LLM merge/filtering, and provider-failure fallback.
- **Real-provider smoke test** against TokenRouter (`deepseek/deepseek-v4.1-flash-1214-free`):
  - KYC scam sample: hybrid, roughly 13–30 s end-to-end (RDAP lookup, cold start, and provider latency vary); Analyst and Verifier via LLM, instant bilingual Explainer; `likely_scam` (92/100 in testing).
  - Genuine HDFC OTP sample (Hindi request): hybrid, roughly 6–13 s; `likely_legit` with no false alarm (8/100 in testing), summary in Devanagari.
  - Hindi output: Devanagari summary, actions, tactic labels, and limitations verified.
  - **Automatic fallback observed live:** when the provider rate-limited requests (HTTP 429) or timed out, the pipeline fell back to the local engine and still returned complete reports (KYC `likely_scam` 79/100, genuine OTP `likely_legit` 11/100 with a Devanagari summary).
- **RDAP live check:** `sbi.co.in` and `google.com` resolve to public registration records (age computed in days); our fake demo domains return unavailable/not-found and are handled without failing the report.
- **Screenshot OCR:** Tesseract.js read the demo SMS screenshot in-browser and moved the extracted text into the editable input.
- **Browser checks:** desktop (1440 / 1000) and mobile (390 × 844 emulation) layouts; no horizontal overflow.

## Quick start

Requirements: **Node.js 20.9+** (tested on Node 22), npm.

```bash
npm install
cp .env.example .env.local   # optional — the app works with no keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Good first clicks:

- **See a decoded example** → `/analyze?sample=kyc` (auto-runs the KYC sample)
- **Screenshot tab → Try sample screenshot** → runs OCR in the browser
- **हिंदी** toggle → Hindi family explanation
- **`/methodology`** → scoring, formula, benchmark, and limits

### Environment variables

All are optional. Copy `.env.example` to `.env.local`; `.env.local` is git-ignored.

| Variable | Purpose |
| --- | --- |
| `LLM_API_KEY` | Enables the optional LLM layer. Without it, every agent runs locally. |
| `LLM_BASE_URL` | OpenAI-compatible base URL, e.g. `https://api.openai.com/v1`, `https://openrouter.ai/api/v1`, `https://api.groq.com/openai/v1`, `https://api.tokenrouter.com/v1`, or a local Ollama endpoint. |
| `LLM_MODEL` | Model id, e.g. `gpt-4o-mini`, `openai/gpt-4o-mini`, `llama-3.3-70b-versatile`, or a free TokenRouter model such as `deepseek/deepseek-v4.1-flash-1214-free`. |
| `LLM_REASONING_EFFORT` | Optional provider-specific setting (`none`, `low`, …). The client retries without it if the provider rejects it. |
| `LLM_BUDGET_MS` | Total time budget for LLM stages before deterministic fallback (default `36000`). |
| `LLM_EXPLAINER` | `off` by default. Set `on` to let the LLM write the family explanation (slower; templates are instant and still localize verified LLM findings). |
| `SAFE_BROWSING_API_KEY` | Optional Google Safe Browsing URL reputation check. |
| `RATE_LIMIT_PER_MINUTE` | Per-IP limit for `/api/analyze` (default `20`; in-memory, best-effort on serverless). |
| `NEXT_PUBLIC_GITHUB_URL` | Optional GitHub link shown in the footer once the repo is public. |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for metadata after deployment. |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js dev server. |
| `npm run build` | Production build (includes TypeScript checks). |
| `npm run start` | Serve the production build. |
| `npm run typecheck` | `tsc --noEmit`. |
| `npm test` | Run the Vitest suite (31 tests). |
| `npm run eval` | Run the held-out local benchmark; writes `evaluation-results.json`. |
| `npm run smoke:llm -- kyc` | Run the real LLM pipeline on a sample (uses `.env.local`); add `--hi` for Hindi. Samples: `kyc`, `parcel`, `digital-arrest`, `job`, `legit-otp`. |

## API

### `POST /api/analyze`

```jsonc
{
  "message": "SBI-KYC ALERT: your account will be blocked today…", // 4–5,000 chars
  "channel": "sms",          // sms | whatsapp | email | call | social | other
  "language": "en",          // en | hi (family explanation language)
  "context": "",             // optional, ≤300 chars
  "stream": true             // NDJSON events when true, plain JSON result otherwise
}
```

When `stream` is `true`, the response is `application/x-ndjson`, one JSON object per line:

```jsonc
{"type":"stage_start","stage":"evidence","name":"Evidence Collector","role":"…","engine":"evidence-tools"}
{"type":"stage_done","stage":"evidence","step":{ /* AgentTraceStep */ }}
// … analyst, skeptic, explainer …
{"type":"result","result":{ /* AnalysisResult */ }}
```

Errors are returned as `{ "error": "…" }` with 400 (validation), 429 (rate limit), or 500. The full `AnalysisResult` shape is defined in [`src/lib/types.ts`](src/lib/types.ts).

### `GET /api/health`

```json
{ "status": "ok", "engine": "hybrid", "provider": "TokenRouter", "model": "deepseek/deepseek-v4.1-flash-1214-free", "version": "1.0.0" }
```

`engine` is `"local"` when no LLM key is configured.

## Privacy & safety

- **No persistence.** The server analyzes messages in memory and does not write them to a database or application log. Optional recent history lives only in the browser's `localStorage` (max 6 entries, clearable).
- **No link visits.** Only `rdap.org` domain lookups and (if configured) Google Safe Browsing are called. The app never requests a URL from your message.
- **No raw-message logging.** Error logs contain error messages only.
- **Secrets stay server-side.** API keys are read from environment variables in route handlers; nothing sensitive is sent to the browser.
- **Prompt-injection framing.** User text is JSON-encoded and explicitly treated as untrusted data in LLM prompts; instructions inside a message are analyzed as possible social engineering, never followed.
- **Grounded output.** LLM red-flag quotes are kept only if they appear verbatim in the message; domain facts come from the evidence bundle; limitations are appended from a fixed template.
- **Calibrated language.** The UI says "No strong scam signals" / "Likely a scam", never "safe" or "100% scam".
- **Screenshot OCR is local.** Tesseract.js runs in the browser; the image never leaves the device (the first run downloads the OCR engine/model from a CDN).

### Limitations

- The 46-case benchmark is small and synthetic; it is not evidence of real-world accuracy.
- Scammers adapt wording. Unknown patterns may be missed.
- Link risk is based on structure and public registration data, not a live visit. A new legitimate domain can look suspicious; a low-risk domain can still host a scam.
- The local classifier is trained on English and Romanized Hinglish; Hindi-script messages rely more on rules, playbooks, and the LLM.
- RDAP coverage varies by registry and can be unavailable; the report says so when that happens.
- This is not legal, financial, or security advice, and it cannot recover money.

## Project structure

```
src/
  app/
    page.tsx                 Landing page
    analyze/page.tsx         Analyzer workspace
    methodology/page.tsx     Method, formula, benchmark, limits
    api/analyze/route.ts     Validation, rate limit, NDJSON streaming
    api/health/route.ts      Engine status
    globals.css              Tailwind 4 theme + design system
  components/
    site/                    Header, footer, logo
    landing/                 Hero, problem, pipeline, samples, trust, FAQ, CTA
    analyzer/                Workspace, input, OCR, loading, result views, trace
  lib/
    engine/                  Extractors, link intel, signals, local agents, pipeline
    llm/                     Provider client, Zod schemas, prompts, LLM agents
    ml/                      TF-IDF vectorizer, logistic regression, playbook search
    knowledge/playbooks.ts   11 scam playbooks
    data/                    Training split + held-out evaluation split
    client/                  Streaming fetch, browser history, stage state
scripts/
  evaluate.ts                Held-out benchmark -> evaluation-results.json
  smoke-llm.ts               Real-provider smoke test
tests/                       Vitest suite (31 tests)
docs/                        Architecture, screenshots, submission kit
```

## Testing

```bash
npm run typecheck
npm test
npm run eval
npm run build
```

The LLM success and fallback paths are covered with a mocked provider in [`tests/pipeline.test.ts`](tests/pipeline.test.ts); `scripts/smoke-llm.ts` exercises a real provider manually.

## Hackathon kit

- [`docs/submission.md`](docs/submission.md) — ready-to-paste Devpost description, checklist, and manual steps before submitting.
- [`docs/video-script.md`](docs/video-script.md) — 2:40 shot-by-shot demo script.
- [`docs/agents.md`](docs/agents.md) — multi-agent coordination notes for the Vixentio prize.
- [`docs/architecture.png`](docs/architecture.png) / [`.svg`](docs/architecture.svg) — upload-ready architecture diagram.
- `evaluation-results.json` — full per-case evaluation output.

### Built during the hackathon

ScamDecoder was written from scratch during ForgeHacks December 2026 (starting December 23, 2026) as a new repository. There is no pre-existing project code. The training and evaluation messages are synthetic and use fake links, phone numbers, and UPI IDs. Training examples are in [`src/lib/data/training.ts`](src/lib/data/training.ts); the held-out set is never used for training.

The repo is public at [github.com/Amiru-dev/ScamDecoder](https://github.com/Amiru-dev/ScamDecoder) and deployed at [scamdecoder.vercel.app](https://scamdecoder.vercel.app/). Before submitting, the repo owner still needs to: rotate the development API key if not already done, add real user-test findings to the submission notes, record and publish the demo video, complete the Devpost form, and post the Prelint catch on X/LinkedIn. Those steps are listed in [`docs/submission.md`](docs/submission.md). Never commit `.env.local`.

## License

[MIT](LICENSE)
