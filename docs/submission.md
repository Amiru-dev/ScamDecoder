# ScamDecoder — Devpost submission kit

Everything below is written to be pasted into Devpost. The live demo and GitHub fields are filled in; update the remaining bracketed fields (`[PUBLIC_VIDEO_URL]`, `[PRELINT_POST_URL]`, and the real user-testing findings) before submitting.

## At a glance

| Field | Value |
| --- | --- |
| **Title** | ScamDecoder — Don't guess. Decode. |
| **Track** | AI + Cybersecurity |
| **Team** | Solo |
| **Tagline** | Paste a suspicious SMS, WhatsApp, or email. Four AI agents decode the scammer's playbook, inspect links without opening them, and give you a calm plan in English or Hindi. |
| **Live demo** | https://scamdecoder.vercel.app/ |
| **GitHub** | https://github.com/Amiru-dev/ScamDecoder |
| **Video** | `[PUBLIC_VIDEO_URL]` |
| **Architecture diagram** | Upload `docs/architecture.png` |
| **Screenshots** | `docs/screenshots/landing.png`, `analyzer-result.png`, `mobile-result-top.png`, `methodology.png` |

**Short description (Devpost elevator pitch):**

> ScamDecoder turns a suspicious message into a clear, evidence-backed verdict and a calm next-step plan. Four agents — Evidence Collector, Scam Analyst, Skeptic, and Family Explainer — check the wording, inspect links without opening them, challenge their own conclusions, and explain the playbook in English or Hindi. It works without an API key, keeps messages out of storage, and streams a visible audit trace for every report.

## Manual steps still required (do these before the deadline)

Target: **submit by Dec 26 night IST**, and absolutely before **Dec 27, 10:30 PM IST / 12:00 PM ET**.

- [ ] **Rotate the LLM API key** you used during development, then put the new key only in `.env.local` / Vercel env vars. Never commit `.env.local`.
- [x] **Push to a public GitHub repo.** Done — https://github.com/Amiru-dev/ScamDecoder is public (single clean initial commit; `.env.local` is ignored and was not tracked).
- [x] **Deploy on Vercel.** Done — https://scamdecoder.vercel.app/ (Production env vars set, `NEXT_PUBLIC_GITHUB_URL` set; `/api/health` reports `hybrid` on TokenRouter `deepseek/deepseek-v4.1-flash-1214-free`). Optional polish: add `NEXT_PUBLIC_SITE_URL=https://scamdecoder.vercel.app` to Production and redeploy so metadata URLs use the live domain.
- [ ] **Run 3–5 quick user tests** (a classmate, a parent, a teacher). Show one scam sample and one genuine OTP alert. Note what confused them and one quote you have permission to use. Add the real findings below under "Validation with users". Do not invent quotes.
- [ ] **Record the demo video** using [`video-script.md`](video-script.md). Keep it under 3:00, upload it publicly to YouTube (or Vimeo), and open the link in an incognito window.
- [ ] **Prelint Best Catch:** set up Prelint on the repo with code `FORGEDEC26`, open pull requests as you polish, screenshot the most interesting bug/drift it catches, and post it on X or LinkedIn tagging Prelint **before Dec 27, 12:00 PM ET**. Save the post URL to add to your submission notes.
- [ ] **Claim Tin Computer credits** if still available (link on the hackathon page) and check `#participant-perks` in the Discord.
- [ ] **Submit the Devpost project** with title, short description, track, video, repo, full description, and screenshots.
- [ ] **Incognito-check** the video, live demo, and repo from the submitted links. Submit early; edit later only if needed.

## Full Devpost description (paste and adapt)

### Inspiration

Scams no longer look obviously fake. They look like a bank warning, a courier notice, a CBI officer on a video call, or a job offer that pays ₹3,000 a day. The message is engineered to make you panic *before* you think.

Spam filters make the problem worse in a way: they output a label ("Spam") without telling you what the sender wants, which words gave it away, whether the link is real, or what to do in the next five minutes. I built ScamDecoder for that gap — the pause between *"something feels off"* and *"what do I do now?"*

### What it does

Paste a suspicious SMS, WhatsApp forward, email, call transcript, or social DM — or upload a screenshot.

ScamDecoder returns one evidence report:

- **A calibrated verdict and risk score** (no strong signals / suspicious / likely scam / unclear), with confidence.
- **Exact phrase highlights.** Every red flag is tied to the words in the message and explained in plain language.
- **Link intelligence without clicking.** We extract URLs, normalize defanged forms like `hxxp` and `[.]`, check brand lookalikes, suspicious TLDs, shorteners, raw IPs, punycode, `@` tricks, login/KYC words, plain HTTP, RDAP registration age, and optional Google Safe Browsing. The destination is never opened.
- **Tactics and the closest scam playbook** from a knowledge base of 11 common scam families.
- **A next-step plan:** what the sender wants, 2–4 "do this now" steps you can tick off, independent verification steps, and a separate amber section for "if you already responded" (bank helpline, block card/change passwords, `cybercrime.gov.in` / 1930 in India, keep evidence).
- **A visible four-agent trace:** engine used, timing, summary, expandable notes, score adjustments, and fallbacks.
- **English or Hindi (Devanagari)** family explanation, including a Hindi action plan.
- **In-browser screenshot OCR** with Tesseract.js — the image never leaves the device.
- **A privacy-first workspace:** no server-side message storage, no database, optional browser-only history.

### Target users and real-world impact

- **Primary:** young people helping parents or grandparents check a message before they tap, pay, or call.
- **Also:** students and first-time smartphone users in India and elsewhere, and anyone who receives an unexpected financial, delivery, or legal-threat message.
- **Why it matters:** the report does not just say "spam". It teaches the user the playbook (urgency, authority, secrecy, upfront fees), gives them language to warn family, and puts the most important step first. A person who understands *why* a message is a scam is better protected next time, even when the wording changes.

**Accessibility and cost:** the full experience runs with no API key through a local classifier, rules, playbook retrieval, and bilingual templates. When an LLM is configured, the Analyst and Verifier upgrade to it, with an automatic fallback if the provider fails or runs out of time.

### How I built it

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, zod, lucide-react, tesseract.js, Vitest, tsx.

**Pipeline:**

1. **Evidence Collector (deterministic tools).** Extracts URLs (including defanged forms), domains, phone numbers, UPI IDs, emails, amounts, and text stats. Produces per-link structural signals and, when online, reads public RDAP registration records (plus optional Safe Browsing). It never visits the destination link.
2. **Scam Analyst.**
   - 13 weighted tactic rules + 5 mitigating-signal rules (e.g. "never share this OTP", "no fees required", refunds to the original payment method, official-app references). Delivery OTP handover and negated OTP warnings are handled without false positives.
   - A TF-IDF + class-balanced logistic-regression classifier trained at startup on 110 labeled synthetic messages (57 scam, 53 legitimate).
   - TF-IDF cosine retrieval over 11 scam playbooks, lightly boosted by rule hints.
   - Optional LLM analyst: receives the JSON-encoded untrusted message, deterministic evidence bundle, retrieved playbooks, and a local cross-check; returns schema-validated JSON. Quotes that do not appear verbatim in the message are dropped.
3. **Skeptic / Verifier.** Checks that quotes are actually present, looks for benign explanations, penalizes weak-only evidence, and can reduce the score. The final verdict is derived from its adjusted score. In LLM mode it returns structured challenges/adjustments; a deterministic verifier takes over on failure.
4. **Family Explainer.** Deterministic bilingual templates (default, instant) compose the summary, actions, verification steps, and recovery steps from the verified findings. An optional LLM explainer can be enabled with `LLM_EXPLAINER=on` and falls back on any schema or language check failure.

**Scoring (local):**

- No links: `0.60 × ruleScore + 0.40 × classifier × 100`
- With links: `0.52 × ruleScore + 0.33 × classifier × 100 + 0.15 × maxLinkRisk`
- Thresholds: 0–34 no strong signals, 35–67 suspicious, 68–100 likely scam; very short messages with no signals are labeled *unclear* instead of "likely legit".

**Reliability and safety details:**

- Streaming NDJSON events show each agent start/finish live in the UI.
- The LLM layer has structured prompts, JSON schemas, one repair retry, a 36-second total budget, per-call timeouts, and stage-level fallback. A demo never ends in a blank screen because a model timed out.
- User text is JSON-encoded and explicitly treated as data in prompts; prompt-injection text inside a message is analyzed as possible social engineering, never followed.
- Privacy: messages are processed in memory, never written to a database or application log; links are never opened; screenshot OCR happens in the browser.
- 31 automated tests cover extraction, link intelligence, RDAP parsing/"never fetch target", rule false-positive traps, local pipeline behaviour, streaming order, Hindi output, prompt injection, mocked LLM merge/filtering, and provider-failure fallback.

### Validation and evaluation

- **Held-out internal benchmark:** 46 curated messages (24 scams across 11 categories, 22 hard legitimate negatives including real OTP alerts, debits/credits, delivery OTPs, KYC completion notices, refunds to source, recruiter emails, and Hinglish "no OTP/PIN needed" messages).
- **Local engine (offline, no LLM, no RDAP):** flagged **24/24 scams** with **0/22 false alarms** and 100% accuracy/F1 on this benchmark. Rules-only: 95.7% accuracy, 91.7% recall, 0% FPR. Classifier-only: 95.7% accuracy, 95.8% recall, 4.5% FPR. The hybrid fuses them and benefits from link risk. Full per-case results are in `evaluation-results.json`.
- **Important caveat:** this benchmark is small, synthetic, and curated in-house. 100% here is optimistic and is **not** a claim of real-world accuracy. The classifier never trains on the held-out split, but the rules were designed with these patterns in mind.
- **Live provider checks (Dec 25, 2026):** tested against a real OpenAI-compatible provider (TokenRouter, `deepseek/deepseek-v4.1-flash-1214-free`) on scam, genuine OTP, and Hindi cases; LLM responses finished in about 6–30 seconds total (RDAP lookup and cold start vary) with instant local explanation — KYC `likely_scam` 92/100, genuine OTP in Hindi `likely_legit` 8/100.
- **Live deployment check (Jan 1, 2027):** https://scamdecoder.vercel.app/ — landing, analyzer, and the custom 404 page load correctly (invalid URLs return HTTP 404 with `noindex`); `/api/health` reports `hybrid` on TokenRouter `deepseek/deepseek-v4.1-flash-1214-free`. During this check the provider returned HTTP 429 rate-limit errors and a timeout, so the pipeline automatically fell back to the local engine: the KYC sample streamed NDJSON events and returned `likely_scam` 79/100 (~2.3 s, with one retry taking ~27 s before fallback), and the genuine OTP sample in Hindi returned `likely_legit` 11/100 in ~0.6 s with a Devanagari summary.
- **Product checks:** real RDAP lookups for established domains such as `sbi.co.in` and `google.com` worked; fake demo domains simply report unavailable/not-found. Screenshot OCR extracted the demo SMS in-browser. Desktop (1440 / 1000) and mobile (390 × 844) layouts were checked with no horizontal overflow.
- **User testing:** `[ADD 2–3 REAL FINDINGS HERE — e.g. "5 testers; 4/5 understood the verdict in under 10 seconds; the first tester asked what RDAP meant, so we added the plain-language link explanation." Only add what actually happened.]`

### Challenges I ran into

- **False positives on genuine alerts.** Naive keyword rules flag real OTP messages ("never share this OTP"), delivery OTP handovers, and genuine bank/refund alerts. I added negation-aware matching, delivery context filtering, five mitigating-signal rules, hard negatives in the classifier data, and a verifier that penalizes single weak clues.
- **LLM latency and reliability.** The free reasoning model was sometimes slow, and LLM-written explanations could take another 10–20 seconds. I tightened output schemas, switched the family explanation to instant deterministic bilingual templates by default, added a total LLM time budget with per-call caps, and made every stage fall back automatically. (An LLM explainer is still available with one env flag.)
- **Hallucinated quotes.** An LLM can claim a phrase is in the message when it is not. Every returned red-flag quote is checked against the raw message; unsupported phrases are removed, and authoritative link evidence is merged back in.
- **A demo that works without a key.** I did not want the project to be a thin API wrapper that dies when credits run out. The local classifier, playbook retrieval, rules, verifier, and templates are real, tested code.
- **Bilingual output.** Hindi needed a separate font, natural phrasing for verdicts/actions, and localized tactic labels and explanations across both local templates and the LLM path.

### Accomplishments I'm proud of

- A complete, polished product — landing page, analyzer, methodology page, streaming agent trace, OCR, browser history, Hindi mode — built and tested during the hackathon.
- A genuinely hybrid AI system with a real local ML component, retrieval, deterministic evidence tools, and an optional multi-agent LLM layer that degrades gracefully.
- A small benchmark that includes the exact messages naive detectors get wrong, plus a method page that states the limits instead of hiding them.
- Privacy properties that are true in code: no message storage, no link visits, server-side keys only, in-browser OCR.

### What I learned

- Agentic AI is more convincing when the verifier can visibly overrule the analyst — and when the product still works if the LLM is unavailable.
- False-positive prevention matters more than adding another scary-sounding keyword.
- A clear next step ("open the official app yourself; call the number on your card") is more useful than a confidence score alone.
- Streaming progress changes the feel of a 15-second LLM call from "broken" to "working".

### What's next

- Run a larger evaluation on public phishing/scam corpora and real, consented, redacted user submissions.
- Add more Indian languages and voice-note transcription for call recordings.
- A shareable family warning card and WhatsApp share-sheet / browser-extension entry points.
- More link intelligence (certificate transparency, redirect-chain preview without visiting) and a community reporting dashboard.

### Built with

`next.js` · `react` · `typescript` · `tailwindcss` · `zod` · `lucide-react` · `tesseract.js` · `vitest` · `tsx` · OpenAI-compatible LLM (optional; TokenRouter / DeepSeek in testing)

### Existing project disclosure

ScamDecoder is a new project built from scratch during ForgeHacks December 2026. No pre-existing project code was reused. Training and evaluation messages are synthetic; demo links and numbers are fake. Open-source libraries and fonts are used under their licenses (see `package.json` and the license file).

### Vixentio Prize note

ScamDecoder's product itself coordinates several agents working together (Evidence Collector → Scam Analyst → Skeptic/Verifier → Family Explainer), with explicit handoffs, a visible trace, a verifier that can overrule the analyst, and stage-level fallbacks. See [`agents.md`](agents.md) for the detailed agent map; the live trace in every report is the demo.

## Upload checklist

| Asset | Path |
| --- | --- |
| Architecture diagram | `docs/architecture.png` |
| Landing screenshot | `docs/screenshots/landing.png` |
| Analyzer result (desktop) | `docs/screenshots/analyzer-result.png` |
| Analyzer result (mobile) | `docs/screenshots/mobile-result-top.png` |
| Methodology page | `docs/screenshots/methodology.png` (replace with a screenshot of your deployed `/methodology` if you like) |
| Demo video | `[PUBLIC_VIDEO_URL]` |
| Optional Prelint post | `[PRELINT_POST_URL]` |
