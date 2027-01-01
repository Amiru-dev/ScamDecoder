# ScamDecoder — demo video script (2:40)

Target length: **2:35–2:45** (hard limit is 3:00). Record at 1080p, browser zoom 100% on a 1440-wide window, with a clean browser profile (no bookmarks bar, no other tabs in frame). Use a clear microphone; no background music needed.

**Before recording (15 minutes):**
1. Open the live deployment at **https://scamdecoder.vercel.app/** in a normal browser window (or run `npm run build && npm run start` locally). Pre-warm one KYC request and check the trace: the Scam Analyst should show `TokenRouter · deepseek/...`. If it shows **Fallback** (the free provider can rate-limit with HTTP 429 or time out), wait a few minutes and retry, or use a different key/provider. If it still falls back, record the local path honestly and adjust the narration: the trace shows `local-ml+evidence (LLM fallback)` and the KYC verdict is ~79/100 instead of 92/100.
2. Open these tabs in order: landing page, `/analyze?sample=kyc` (let it finish once, then reload so you can show the loading state if you want), `/analyze?sample=legit-otp`, `/analyze?sample=digital-arrest` (set Hindi once and run it ahead of time if you want to show the Hindi result without waiting), `/methodology`.
3. Do a 10-second test recording to check audio level and that text is readable at 1080p.
4. If the LLM takes 15+ seconds on camera, show 2–3 seconds of the live agent progress, then **jump-cut** to the finished report. Say "while the agents work" or use a simple "a few seconds later…" caption. Do not fake output.

---

## 0:00–0:20 — Hook

**On screen:** Landing hero (`/`), then slowly scroll so the highlighted KYC message and the "92 / 100 risk — Likely scam" card fill the frame. No logo intro.

**Voiceover:**
> "This is the message that showed up at 2:14 AM. Your account will be blocked today. Update your KYC now. A spam filter might say 'spam' — and that's it. But what does the sender actually want? Is the link real? And what should you do in the next five minutes? ScamDecoder answers those questions."

**On-screen caption:** `Don't guess. Decode.` · `ForgeHacks December 2026 · AI + Cybersecurity`

---

## 0:20–0:35 — What it is

**On screen:** Click **Analyze a message**, or switch to the `/analyze?sample=kyc` tab. Show the analyzer loading state with the four agents (Evidence Collector done, Scam Analyst working, etc.). Keep this short.

**Voiceover:**
> "ScamDecoder is a free, privacy-first scam analyst built for the moment before you tap, pay, or reply. Four agents check one message: an Evidence Collector, a Scam Analyst, a Skeptic that tries to prove the analyst wrong, and a Family Explainer that turns the result into plain language. Every report shows its whole audit trail."

---

## 0:35–1:12 — Demo 1: the KYC scam

**On screen:** Jump-cut to the finished KYC report. Slowly scroll through the verdict card. Hover a highlighted phrase in "Inside the message" so the matching flag card lights up; then hover the URL. Continue to Link intelligence, pausing on `sbi-kyc-update.xyz`, "High risk · 100/100", and "Not opened".

**Voiceover:**
> "Here's the report. Likely a scam — ninety-two out of one hundred — matching a bank KYC impersonation playbook. The exact phrases are highlighted: the block threat, the PAN and Aadhaar request, the time pressure. The link is checked without ever opening it: it imitates SBI, uses a dot-xyz ending, has no HTTPS, and asks for KYC in the path. We looked at domain structure and public registration data — the link itself was never visited."

**On-screen caption:** `Never opens the link` · `Phrase-level evidence` · `English & हिंदी`

**Tip:** If the LLM mode chip says "Hybrid: LLM agents + evidence", briefly point at the Family Explainer's "Agent notes" later. Do not read every flag; show two.

---

## 1:12–1:42 — Demo 2: the false-positive guard (genuine OTP)

**On screen:** Switch to the `/analyze?sample=legit-otp` tab (pre-run if needed; or show the loading briefly and jump-cut). Show the teal verdict card: "No strong scam signals", risk 8/100, confidence ~92%. Then advance to the "Do this now" and "Verify before you trust" sections.

**Voiceover:**
> "A detector that screams 'scam' at every bank message is useless. So I tested the messages that look scary but are real. This is an actual HDFC OTP alert. It says 'never share this OTP' — so the credential rule does not fire, a mitigating signal is applied, and the verdict is 'no strong scam signals', with a low risk score. The report still tells you how to verify, and what to do if you didn't request it."

**On-screen caption:** `Designed for hard negatives` · `No false alarm on a genuine OTP`

**Tip:** Also mention: "A genuine-OTP check should be fast in hybrid mode — if it's pre-run, just show the result."

---

## 1:42–2:05 — The agent trace and the Skeptic

**On screen:** Switch back to the KYC report or scroll to "How the four agents decided". Expand "Agent notes" for Scam Analyst and Skeptic. Show the engine labels (`TokenRouter · deepseek-...`, `local-explainer`) and timings. Scroll to `/analyze?sample=digital-arrest` pre-run result and open the Skeptic notes if it shows a challenge or score adjustment; otherwise show the CTA "If you already responded" amber card instead.

**Voiceover:**
> "This is the part that makes it more than a wrapper. The Evidence Collector runs deterministic tools. The Analyst combines thirteen tactic rules, a TF-IDF logistic-regression classifier trained on labeled messages, and retrieval over eleven scam playbooks — with an optional LLM in the loop. Then the Skeptic checks every quote exists verbatim, looks for benign explanations, and can lower the score. The final verdict comes from the adjusted score. If the LLM is slow, fails, or returns invalid JSON, the deterministic engine takes over and the trace says so."

**On-screen caption:** `Evidence Collector → Scam Analyst → Skeptic → Family Explainer`

---

## 2:05–2:22 — Bilingual + if you already responded

**On screen:** Show the pre-run Hindi digital-arrest or KYC report (`हिंदी` selected). Scroll from the Hindi verdict to "अब क्या करें" and highlight the amber "अगर आपने पहले ही जवाब दे दिया है" section with the cybercrime.gov.in / 1930 steps. Alternatively, toggle `हिंदी` live on a sample if you have enough time.

**Voiceover:**
> "Scams don't only happen in English. One toggle switches the family explanation to Hindi — summary, actions, tactic labels, and limits. And if someone has already paid or shared an OTP, the report doesn't stop at 'this is a scam'. It gives immediate steps: stop contact, call the bank's official helpline, report at cybercrime dot gov dot in or call 1930 in India, and keep the evidence."

**On-screen caption:** `English & हिंदी` · `If you already responded: act now`

---

## 2:22–2:35 — Evaluation, architecture, and trust

**On screen:** Show `docs/architecture.png` full-screen, then cut to `/methodology` and scroll to the evaluation table and limits card.

**Voiceover:**
> "On a curated held-out benchmark of forty-six messages — twenty-four scams and twenty-two deliberately tricky legitimate ones — the local engine flagged all twenty-four scams with zero false alarms. That's a small internal benchmark, not a real-world guarantee, and the methodology page says so. Thirty-one automated tests cover extraction, link checks, the pipeline, Hindi, and LLM fallback. And the whole local pipeline works with no API key. Messages aren't stored, screenshots are read on-device, and links are never opened."

**On-screen caption:** `24/24 scams flagged · 0/22 false alarms · 46-case internal benchmark (not a guarantee)` · `31 tests`

---

## 2:35–2:42 — Close

**On screen:** Cut back to the landing hero, then the orange "That message feels off? Decode it before you act." CTA with the live URL visible in the address bar if deployed.

**Voiceover:**
> "ScamDecoder doesn't replace your bank, your judgment, or your family. It gives you thirty seconds of clarity before you act. Don't guess — decode."

**End card (optional 3 seconds):** "ScamDecoder — Don't guess. Decode." · https://scamdecoder.vercel.app/ · https://github.com/Amiru-dev/ScamDecoder · "Built for ForgeHacks December 2026 — AI + Cybersecurity".

---

## Export checklist

- [ ] Runtime **≤ 2:55** (hard cap 3:00).
- [ ] 1080p or 720p; audio is clear; no copyrighted music.
- [ ] Shows the **problem**, the **working product** (verdict + highlights + link intel), and the **trace**.
- [ ] Mentions the benchmark caveat honestly.
- [ ] Uploaded **publicly** to YouTube/Vimeo; title includes "ScamDecoder — ForgeHacks 2026"; description includes live demo + GitHub links.
- [ ] Link opened in an incognito window to confirm it plays for judges.
