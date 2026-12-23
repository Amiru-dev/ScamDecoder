import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, FlaskConical, ShieldAlert, ShieldCheck, Workflow } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { BENCHMARK } from "@/lib/benchmark";
import { TRAINING_DATA } from "@/lib/data/training";
import { PLAYBOOKS } from "@/lib/knowledge/playbooks";

export const metadata: Metadata = {
  title: "Method & evaluation",
  description:
    "How ScamDecoder's four agents work, what the local ML engine is, how scores are calibrated, and the limits of our benchmark.",
};

const TRAIN_SCAM = TRAINING_DATA.filter((item) => item.label === "scam").length;
const TRAIN_LEGIT = TRAINING_DATA.filter((item) => item.label === "legit").length;

const PIPELINE = [
  {
    step: "01",
    title: "Evidence Collector",
    body: "Extracts URLs (including defanged forms like hxxp and [.]), domains, phone numbers, UPI IDs, emails, and amounts. Each link gets structural signals — brand lookalikes, suspicious endings, login/KYC words, shorteners, raw IPs, punycode, plain HTTP, “@” tricks — plus public RDAP registration age when online, and optional Google Safe Browsing. We never open the link.",
  },
  {
    step: "02",
    title: "Scam Analyst",
    body: "The local version combines 13 weighted tactic rules, a TF-IDF + logistic-regression classifier trained on labeled scam/legitimate messages, and cosine-similarity retrieval over 11 scam playbooks. It produces a risk score, tactics, exact quoted red flags, and the closest playbook. When an LLM is configured, this agent runs on the LLM with the deterministic evidence bundle and rule/classifier cross-check as context; returned quotes are kept only if they appear verbatim in the message.",
  },
  {
    step: "03",
    title: "Skeptic / Verifier",
    body: "Checks that every red-flag phrase exists in the message, challenges unsupported certainty, looks for benign explanations (genuine OTP warnings, “no fees required”, refunds to the original payment method, official-app references), and guards against a single weak clue carrying a scam verdict. The verifier can lower the score; the final verdict is derived from its adjusted score. The LLM verifier returns structured adjustments and challenges, and a deterministic verifier takes over if it fails.",
  },
  {
    step: "04",
    title: "Family Explainer",
    body: "Turns the verified result into a short summary, what the sender wants, 2–4 actions, verification steps, and steps to take if money or codes were already shared (including cybercrime.gov.in / 1930 in India). It runs in English or Hindi (Devanagari) and never invents links, phone numbers, or guarantees. If an LLM call fails schema validation or language checks, deterministic bilingual templates produce the report instead.",
  },
];

const LIMITS = [
  "The 46-case benchmark is small, curated in-house, and not a random sample of real traffic. The 100% result is optimistic and should not be read as real-world accuracy.",
  "Training and evaluation messages are synthetic and use fake links, UPI IDs, and phone numbers. The local classifier has seen only English and Romanized Hinglish; Hindi-script analysis relies more on rules, playbook retrieval, and the LLM.",
  "The offline benchmark disables RDAP and Safe Browsing, so those metrics do not measure domain-age checks. Online reports show whether those lookups succeeded.",
  "Link intelligence is a risk assessment from structure and registration data, not a live verdict from the destination page. A low-risk domain can still host a scam, and a new legitimate domain can look suspicious.",
  "Scammers adapt wording constantly. No detector — including this one — can promise that a message is safe. ScamDecoder is a decision aid, not legal, financial, or security advice, and it cannot recover money.",
];

export default function MethodologyPage() {
  const m = BENCHMARK;

  return (
    <>
      <SiteHeader />
      <main>
        <section className="paper-hero noise-overlay relative overflow-hidden border-b border-line">
          <div
            className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_95%)]"
            aria-hidden="true"
          />
          <div className="container-x relative py-16 lg:py-24">
            <p className="eyebrow flex items-center gap-2.5 text-signal">
              <span className="h-px w-7 bg-signal" />
              Method &amp; evaluation
            </p>
            <h1 className="text-balance mt-5 max-w-[900px] font-display text-[clamp(3rem,6.4vw,5.4rem)] leading-[0.94] tracking-[-0.025em] text-ink">
              How ScamDecoder <span className="italic text-signal">decides.</span>
            </h1>
            <p className="text-pretty mt-6 max-w-[680px] text-[17.5px] leading-[1.72] text-ink-soft/78">
              A scam verdict is easy to output and hard to justify. This page explains every layer — the evidence tools,
              the local ML, the agent prompts, the score formula, what we measured, and what we still cannot prove.
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {["Four agents", "13 tactic rules", `${PLAYBOOKS.length} scam playbooks`, "TF-IDF + logistic regression", "No links opened", "LLM optional"].map(
                (chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-ink/12 bg-paper-light/75 px-3.5 py-1.5 text-[12.5px] font-semibold text-ink-soft/80"
                  >
                    {chip}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="bg-paper py-16 lg:py-24">
          <div className="container-x grid gap-10 lg:grid-cols-[0.42fr_1fr] lg:gap-16">
            <div>
              <h2 className="text-balance font-display text-[clamp(2.2rem,4vw,3.2rem)] leading-[1.02] tracking-[-0.02em] text-ink">
                The pipeline, step by step.
              </h2>
              <p className="mt-4 max-w-[330px] text-[14.5px] leading-[1.7] text-ink-soft/68">
                Each stage is visible in the report&apos;s agent trace, including timings, the engine used, and any
                challenges or fallbacks.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal-soft px-3.5 py-2 text-[12.5px] font-bold text-teal">
                <Workflow className="h-4 w-4" />
                Streaming progress on every run
              </div>
            </div>

            <div className="space-y-4">
              {PIPELINE.map((stage) => (
                <article key={stage.step} className="card-surface grid gap-4 rounded-[26px] p-6 sm:grid-cols-[56px_1fr] sm:p-7">
                  <span className="font-display text-[34px] leading-none text-signal/80">{stage.step}</span>
                  <div>
                    <h3 className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">{stage.title}</h3>
                    <p className="text-pretty mt-2 text-[14.5px] leading-[1.75] text-ink-soft/74">{stage.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-paper-light py-16 lg:py-24">
          <div className="container-x">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end">
              <div>
                <p className="eyebrow flex items-center gap-2.5 text-signal">
                  <span className="h-px w-7 bg-signal" />
                  Scoring
                </p>
                <h2 className="text-balance mt-4 font-display text-[clamp(2.3rem,4.2vw,3.4rem)] leading-[1.02] tracking-[-0.02em] text-ink">
                  One score, built from three kinds of evidence.
                </h2>
              </div>
              <p className="text-[14.5px] leading-[1.7] text-ink-soft/68">
                The local engine fuses rule matches, its trained classifier, and link risk. The Skeptic can then adjust the
                score before the verdict is shown.
              </p>
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              <div className="rounded-[26px] border border-ink/10 bg-ink p-6 font-mono text-[12.5px] leading-[1.8] text-paper-light sm:p-7">
                <p className="eyebrow text-paper-light/40">Local score formula</p>
                <p className="mt-4 text-paper-light/85">
                  <span className="text-lime">no links</span>
                  <br />
                  risk = 0.60 × ruleScore
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ 0.40 × classifier × 100
                </p>
                <p className="mt-4 border-t border-white/10 pt-4 text-paper-light/85">
                  <span className="text-lime">with links</span>
                  <br />
                  risk = 0.52 × ruleScore
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ 0.33 × classifier × 100
                  <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ 0.15 × maxLinkRisk
                </p>
                <p className="mt-4 border-t border-white/10 pt-4 text-[11.5px] text-paper-light/50">
                  ruleScore = positive signal weights + mitigating weights, clamped 0–100.
                </p>
              </div>

              <div className="card-surface rounded-[26px] p-6 sm:p-7">
                <p className="eyebrow text-muted/70">Verdict thresholds</p>
                <div className="mt-5 space-y-3">
                  {[
                    { range: "0–34", label: "No strong scam signals", tone: "bg-teal", text: "text-teal" },
                    { range: "35–67", label: "Suspicious — verify first", tone: "bg-amber", text: "text-amber" },
                    { range: "68–100", label: "Likely a scam", tone: "bg-signal", text: "text-signal" },
                  ].map((band) => (
                    <div key={band.range} className="flex items-center gap-3 rounded-2xl border border-line/80 bg-paper/60 px-4 py-3">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${band.tone}`} />
                      <span className="w-[58px] font-mono text-[12px] font-semibold text-ink">{band.range}</span>
                      <span className={`text-[13.5px] font-bold ${band.text}`}>{band.label}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-[13px] leading-[1.7] text-ink-soft/68">
                  Very short messages with no signals are labeled <strong>unclear</strong> instead of &ldquo;likely
                  legit&rdquo;. The Skeptic can reduce the score by up to 12 points for weak-only evidence; the final
                  verdict is always derived from the adjusted score.
                </p>
              </div>

              <div className="card-surface rounded-[26px] p-6 sm:p-7">
                <p className="eyebrow text-muted/70">What the local AI is</p>
                <ul className="mt-5 space-y-4 text-[13.5px] leading-[1.65] text-ink-soft/75">
                  <li>
                    <strong className="font-bold text-ink">Classifier.</strong> Logistic regression on L2-normalized TF-IDF
                    unigrams + bigrams, class-balanced and L2-regularized. Trained at startup on {TRAINING_DATA.length}{" "}
                    labeled messages ({TRAIN_SCAM} scam, {TRAIN_LEGIT} legitimate). Fully deterministic.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">Playbook retrieval.</strong> TF-IDF cosine similarity over{" "}
                    {PLAYBOOKS.length} scam playbooks (bank/KYC, parcel, digital arrest, job, lottery, investment, loan,
                    tech support, refund, utility, romance/emergency).
                  </li>
                  <li>
                    <strong className="font-bold text-ink">Rule engine.</strong> 13 transparent tactic rules plus five
                    mitigating-signal rules (e.g. &ldquo;never share this OTP&rdquo;, &ldquo;no fees required&rdquo;,
                    refunds to the original payment method).
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-paper py-16 lg:py-24">
          <div className="container-x">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow flex items-center gap-2.5 text-signal">
                  <span className="h-px w-7 bg-signal" />
                  Evaluation
                </p>
                <h2 className="text-balance mt-4 font-display text-[clamp(2.3rem,4.2vw,3.4rem)] leading-[1.02] tracking-[-0.02em] text-ink">
                  The numbers — and their boundaries.
                </h2>
              </div>
              <p className="max-w-[430px] text-[13.5px] leading-[1.7] text-ink-soft/65">
                Reproduce with <code className="rounded bg-paper-dark px-1.5 py-0.5 font-mono text-[12px] text-ink">npm run eval</code>.
                Results are written to <code className="rounded bg-paper-dark px-1.5 py-0.5 font-mono text-[12px] text-ink">evaluation-results.json</code>.
              </p>
            </div>

            <div className="mt-9 overflow-hidden rounded-[26px] border border-line bg-paper-light">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line bg-paper/60">
                      <th className="px-5 py-4 text-[12px] font-bold uppercase tracking-[0.08em] text-muted sm:px-7">System (local, offline)</th>
                      <th className="px-5 py-4 text-right text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Accuracy</th>
                      <th className="px-5 py-4 text-right text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Precision</th>
                      <th className="px-5 py-4 text-right text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Recall</th>
                      <th className="px-5 py-4 text-right text-[12px] font-bold uppercase tracking-[0.08em] text-muted">F1</th>
                      <th className="px-5 py-4 text-right text-[12px] font-bold uppercase tracking-[0.08em] text-muted sm:px-7">False alarm rate</th>
                    </tr>
                  </thead>
                  <tbody className="tabular">
                    {[
                      { name: "Rules only (ruleScore ≥ 35)", data: m.rulesOnly },
                      { name: "Classifier only (p ≥ 0.50)", data: m.mlOnly },
                      { name: "ScamDecoder hybrid", data: m.hybrid, highlight: true },
                    ].map((row) => (
                      <tr key={row.name} className={`border-b border-line/75 last:border-b-0 ${row.highlight ? "bg-signal-soft/45" : ""}`}>
                        <td className="px-5 py-4 text-[14px] font-bold text-ink sm:px-7">
                          {row.name}
                          {row.highlight ? (
                            <span className="ml-2 rounded-full bg-signal px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                              ours
                            </span>
                          ) : null}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-[13px] text-ink">{(row.data.accuracy * 100).toFixed(1)}%</td>
                        <td className="px-5 py-4 text-right font-mono text-[13px] text-ink">{(row.data.precision * 100).toFixed(1)}%</td>
                        <td className="px-5 py-4 text-right font-mono text-[13px] text-ink">{(row.data.recall * 100).toFixed(1)}%</td>
                        <td className="px-5 py-4 text-right font-mono text-[13px] text-ink">{(row.data.f1 * 100).toFixed(1)}%</td>
                        <td className="px-5 py-4 text-right font-mono text-[13px] text-ink sm:px-7">{(row.data.falsePositiveRate * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-line bg-paper/45 px-5 py-4 text-[12.5px] text-ink-soft/68 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <p>
                  Dataset: {m.total} held-out messages — {m.scam} scams across 11 categories and {m.legit} legitimate hard
                  negatives. None are used to train the classifier.
                </p>
                <p className="shrink-0 font-mono text-[11.5px] text-muted">
                  Confusion matrix: TP {m.hybrid.tp} · FN {m.hybrid.fn} · FP {m.hybrid.fp} · TN {m.hybrid.tn}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
              <div className="card-surface rounded-[26px] p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <FlaskConical className="h-4.5 w-4.5 text-signal" />
                  <h3 className="text-[15px] font-extrabold text-ink">What makes the benchmark hard</h3>
                </div>
                <p className="mt-3 text-[13.5px] leading-[1.72] text-ink-soft/72">
                  The legitimate split is deliberately adversarial: real OTP alerts with &ldquo;never share&rdquo;,
                  bank debits and credits, delivery OTPs meant for the door, KYC completion notices, refunds to the
                  original payment method, recruiter emails, and Hinglish updates that explicitly say no OTP or PIN is
                  needed. These are the messages naive keyword detectors mislabel.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {Object.entries(m.scamRecallByCategory).map(([category, value]) => (
                    <span key={category} className="rounded-full border border-line bg-paper/65 px-2.5 py-1 font-mono text-[10.5px] text-ink-soft/75">
                      {category.replace(/_/g, " ")} {value.flagged}/{value.total}
                    </span>
                  ))}
                </div>
              </div>

              <div id="limits" className="rounded-[26px] border border-amber/25 bg-amber-soft/60 p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-amber" />
                  <h3 className="text-[15px] font-extrabold text-ink">Limits you should hold us to</h3>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {LIMITS.map((limit) => (
                    <li key={limit} className="flex gap-2.5 text-[13px] leading-[1.65] text-ink-soft/80">
                      <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                      <span>{limit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-paper-light py-16 lg:py-20">
          <div className="container-x grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow flex items-center gap-2.5 text-signal">
                <span className="h-px w-7 bg-signal" />
                Reliability
              </p>
              <h2 className="text-balance mt-4 font-display text-[clamp(2.1rem,3.8vw,3rem)] leading-[1.02] tracking-[-0.02em] text-ink">
                The demo has to work when the Wi-Fi doesn&apos;t.
              </h2>
              <p className="mt-4 max-w-[480px] text-[14.5px] leading-[1.72] text-ink-soft/70">
                Judges, testers, and real users should never see a blank screen because an LLM timed out.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: ShieldCheck,
                  title: "Automatic fallback",
                  body: "Each LLM agent has a validated JSON schema and one repair retry. If it still fails, the deterministic engine handles that stage and the trace says so.",
                },
                {
                  icon: BookOpenCheck,
                  title: "Grounded outputs",
                  body: "LLM red-flag quotes are dropped unless they appear verbatim in the message. Domain facts come from the evidence bundle, never from model memory.",
                },
                {
                  icon: ShieldAlert,
                  title: "Prompt-injection resistant",
                  body: "The message is JSON-encoded and treated as untrusted data. Instructions inside it are analyzed as possible social engineering, never followed.",
                },
                {
                  icon: ArrowRight,
                  title: "Reproducible",
                  body: "Local mode needs no API key. Unit tests, an evaluation script, and a smoke test for the LLM path are included in the repository.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="card-surface rounded-[24px] p-5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-paper-dark text-ink">
                      <Icon className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <h3 className="mt-4 text-[14.5px] font-extrabold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-[1.65] text-ink-soft/70">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="container-x mt-12">
            <div className="flex flex-col items-start justify-between gap-4 rounded-[26px] bg-ink px-6 py-6 text-paper-light sm:flex-row sm:items-center sm:px-8">
              <div>
                <p className="text-[16px] font-extrabold tracking-[-0.015em]">See the agents run on a real example.</p>
                <p className="mt-1 text-[13px] text-paper-light/55">The KYC sample takes about ten seconds in local mode.</p>
              </div>
              <Link href="/analyze?sample=kyc" className="btn-primary shrink-0">
                Open the sample
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
