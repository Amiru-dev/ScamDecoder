import Link from "next/link";
import {
  ArrowRight,
  Check,
  CircleCheck,
  FileSearch,
  Gavel,
  Languages,
  Link2Off,
  ListChecks,
  Quote,
  ShieldCheck,
} from "lucide-react";
import { BENCHMARK } from "@/lib/benchmark";

const PLAN_STEPS = [
  "Don't reply, pay, or open the link.",
  "Open the bank's official app yourself.",
  "Call the number on your card or bill.",
  "If you shared a code, call your bank now.",
];

const TRACE_ROWS = [
  { name: "Evidence Collector", time: "0.4s", note: "1 link inspected, never opened" },
  { name: "Scam Analyst", time: "9.6s", note: "KYC playbook · 6 red flags quoted" },
  { name: "Skeptic / Verifier", time: "4.9s", note: "Challenged 1 weak clue · score −6", highlight: true },
  { name: "Family Explainer", time: "6.2s", note: "English · 4 actions · 3 verification steps" },
];

export function TrustSection() {
  return (
    <section id="trust" className="relative overflow-hidden bg-paper py-20 lg:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
          <div>
            <p className="eyebrow flex items-center gap-2.5 text-signal">
              <span className="h-px w-7 bg-signal" />
              Built to be trusted
            </p>
            <h2 className="text-balance mt-5 max-w-[700px] font-display text-[clamp(2.7rem,5.2vw,4.4rem)] leading-[0.99] tracking-[-0.02em] text-ink">
              More than a verdict.
              <br />
              <span className="italic text-ink-soft/55">A clear line of reasoning.</span>
            </h2>
          </div>
          <p className="text-pretty max-w-[430px] text-[15.5px] leading-[1.75] text-ink-soft/72 lg:justify-self-end">
            A scary score is easy to fake. Showing the exact phrases, the domain evidence, the agent disagreement, and the
            next safe step is the hard part. That is what every ScamDecoder report gives you.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {/* Evidence card */}
          <article className="card-surface flex flex-col overflow-hidden rounded-[28px] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-signal-soft text-signal">
                <Quote className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <p className="eyebrow text-muted/70">Phrase-level evidence</p>
                <h3 className="mt-0.5 text-[20px] font-extrabold tracking-[-0.02em] text-ink">
                  Evidence you can point to.
                </h3>
              </div>
            </div>
            <p className="text-pretty mt-4 max-w-[560px] text-[14.5px] leading-[1.7] text-ink-soft/72">
              No vague &ldquo;this looks suspicious&rdquo;. Every red flag is tied to the exact words in your message and
              explained in plain language.
            </p>

            <div className="mt-6 rounded-[22px] border border-line/80 bg-paper/75 p-5">
              <p className="text-[14.5px] leading-[1.75] text-ink-soft">
                Dear Customer, your account{" "}
                <span className="rounded-[5px] bg-danger-soft px-1 py-0.5 font-semibold text-ink decoration-signal/60 decoration-2 underline-offset-[3px]">
                  will be blocked today
                </span>
                . Update your{" "}
                <span className="rounded-[5px] bg-danger-soft px-1 py-0.5 font-semibold text-ink decoration-signal/60 decoration-2 underline-offset-[3px]">
                  PAN and Aadhaar
                </span>{" "}
                at{" "}
                <span className="box-decoration-clone rounded-[5px] bg-ink px-1.5 py-0.5 font-mono text-[0.8em] text-lime">
                  sbi-kyc-update.xyz
                </span>
                .
              </p>
              <div className="mt-5 grid gap-2.5 border-t border-line/80 pt-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-2xl border border-line/75 bg-paper-light px-3.5 py-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-signal text-[10px] font-extrabold text-white">
                    1
                  </span>
                  <p className="text-[12.5px] leading-snug text-ink-soft/80">
                    <strong className="font-bold text-ink">Threat + data request.</strong> Banks never ask for PAN, Aadhaar,
                    or OTP through a link.
                  </p>
                </div>
                <div className="flex items-start gap-2.5 rounded-2xl border border-line/75 bg-paper-light px-3.5 py-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-extrabold text-lime">
                    2
                  </span>
                  <p className="text-[12.5px] leading-snug text-ink-soft/80">
                    <strong className="font-bold text-ink">Lookalike domain.</strong> Uses &ldquo;sbi&rdquo;, ends in .xyz,
                    and has no HTTPS.
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* Link card */}
          <article className="relative flex flex-col overflow-hidden rounded-[28px] bg-ink p-6 text-paper-light shadow-float sm:p-8 lg:col-span-5">
            <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-lime/25 bg-lime/10 text-lime">
                  <Link2Off className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <span className="rounded-full border border-lime/25 bg-lime/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-lime">
                  Not opened
                </span>
              </div>
              <h3 className="text-balance mt-5 text-[22px] font-extrabold leading-tight tracking-[-0.025em] text-paper-light">
                We check the link.
                <br />
                We never open it.
              </h3>
              <p className="mt-3 text-[14px] leading-[1.7] text-paper-light/60">
                Opening a scam link can leak your IP or trigger a fake login page. We inspect URL structure, domain
                keywords, brand lookalikes, and public RDAP registration data instead.
              </p>

              <div className="mt-6 rounded-[20px] border border-white/10 bg-white/[0.04] p-4 font-mono text-[12px]">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="truncate text-paper-light/85">sbi-kyc-update.xyz/verify</span>
                  <span className="shrink-0 rounded-full bg-signal px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-white">
                    High risk
                  </span>
                </div>
                <ul className="mt-3 space-y-2.5 text-[11.5px] text-paper-light/68">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Imitates the brand &ldquo;sbi&rdquo;
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-soft" /> High-risk .xyz ending
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-soft" /> Login / KYC words in domain and path
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-soft" /> No HTTPS encryption
                  </li>
                </ul>
              </div>
            </div>
          </article>

          {/* Plan card */}
          <article className="card-surface flex flex-col rounded-[28px] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-soft text-teal">
                <ListChecks className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <p className="eyebrow text-muted/70">Next steps, not just a label</p>
                <h3 className="mt-0.5 text-[20px] font-extrabold tracking-[-0.02em] text-ink">
                  A plan for the next five minutes.
                </h3>
              </div>
            </div>

            <ol className="mt-6 space-y-3">
              {PLAN_STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-3 rounded-2xl border border-line/75 bg-paper/60 px-4 py-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink font-mono text-[10.5px] font-bold text-paper-light">
                    {index + 1}
                  </span>
                  <span className="text-[13.5px] font-semibold leading-snug text-ink-soft">{step}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line/80 pt-5 text-[12px] text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-light px-2.5 py-1 font-semibold text-ink-soft">
                <Languages className="h-3.5 w-3.5 text-teal" /> English &amp; हिंदी
              </span>
              <span className="rounded-full border border-line bg-paper-light px-2.5 py-1">
                If money was sent: bank + cybercrime.gov.in / 1930
              </span>
            </div>
          </article>

          {/* Trace card */}
          <article className="card-surface flex flex-col rounded-[28px] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-paper-dark text-ink-soft">
                  <FileSearch className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="eyebrow text-muted/70">The agent trace</p>
                  <h3 className="mt-0.5 text-[20px] font-extrabold tracking-[-0.02em] text-ink">
                    See how the AI decided.
                  </h3>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/20 bg-teal-soft px-2.5 py-1 text-[11px] font-bold text-teal">
                <ShieldCheck className="h-3.5 w-3.5" /> Verifier can overrule
              </span>
            </div>

            <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="relative">
                <div className="absolute bottom-4 left-[15px] top-4 w-px bg-line" aria-hidden="true" />
                <div className="space-y-3.5">
                  {TRACE_ROWS.map((row, index) => (
                    <div key={row.name} className="relative flex items-start gap-3">
                      <span
                        className={`relative z-10 mt-0.5 grid h-[31px] w-[31px] shrink-0 place-items-center rounded-full border bg-paper-light ${
                          row.highlight ? "border-amber/35 text-amber" : "border-teal/25 text-teal"
                        }`}
                      >
                        {row.highlight ? <Gavel className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" strokeWidth={2.6} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-bold text-ink">{row.name}</p>
                          <span className="font-mono text-[10.5px] text-muted/70">{row.time}</span>
                        </div>
                        <p className={`mt-0.5 text-[12px] leading-snug ${row.highlight ? "font-semibold text-amber" : "text-muted"}`}>
                          {row.note}
                        </p>
                      </div>
                      {index === 2 ? <span className="sr-only">highlighted verifier step</span> : null}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-[20px] border border-amber/25 bg-amber-soft/70 p-4">
                  <p className="eyebrow text-amber/90">Skeptic&apos;s challenge</p>
                  <p className="mt-2 text-[13px] leading-[1.65] text-ink-soft/85">
                    &ldquo;The link is suspicious, but it is the only strong clue. Lower the score and keep the verdict at
                    &lsquo;suspicious&rsquo; until a second signal appears.&rdquo;
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-paper-light px-2.5 py-1 font-mono text-[10.5px] font-semibold text-amber">
                    score adjusted −6 · verdict changed
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-line/80 bg-paper/60 px-4 py-3 text-[12px] text-muted">
                  <CircleCheck className="h-4 w-4 shrink-0 text-teal" />
                  The full trace is included in every report — even when an agent disagrees.
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Benchmark band */}
        <div className="relative mt-5 overflow-hidden rounded-[30px] border border-ink/10 bg-ink px-6 py-8 text-paper-light sm:px-8 lg:px-10 lg:py-10">
          <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
            <div>
              <p className="eyebrow flex items-center gap-2.5 text-lime">
                <span className="h-px w-7 bg-lime" />
                Measured, not magic
              </p>
              <h3 className="text-balance mt-4 font-display text-[clamp(2rem,3.7vw,3rem)] leading-[1.02] tracking-[-0.015em] text-paper-light">
                Tested against the messages that look alarming but are real.
              </h3>
              <p className="mt-3 max-w-[500px] text-[14px] leading-[1.7] text-paper-light/62">
                A detector that shouts &ldquo;scam&rdquo; at every bank alert is useless. Our held-out benchmark is full of
                real OTP alerts, debit notices, delivery updates, refunds, and KYC confirmations.
              </p>
            </div>

            <div>
              <div className="grid grid-cols-3 gap-3 sm:gap-5">
                <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                  <p className="font-display text-[36px] leading-none text-paper-light sm:text-[46px]">
                    {BENCHMARK.hybrid.flaggedScams}/{BENCHMARK.hybrid.totalScams}
                  </p>
                  <p className="mt-2 text-[12px] leading-snug text-paper-light/55">scam messages flagged</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                  <p className="font-display text-[36px] leading-none text-paper-light sm:text-[46px]">
                    {BENCHMARK.hybrid.flaggedLegitimate}/{BENCHMARK.legit}
                  </p>
                  <p className="mt-2 text-[12px] leading-snug text-paper-light/55">false alarms on hard negatives</p>
                </div>
                <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                  <p className="font-display text-[36px] leading-none text-paper-light sm:text-[46px]">
                    {Math.round(BENCHMARK.hybrid.accuracy * 100)}%
                  </p>
                  <p className="mt-2 text-[12px] leading-snug text-paper-light/55">accuracy on {BENCHMARK.total} cases</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-paper-light/45">
                <p className="max-w-[430px] leading-relaxed">
                  Curated internal benchmark: {BENCHMARK.scam} scams + {BENCHMARK.legit} legitimate messages, local engine,
                  link checks offline. Small and not a guarantee.
                </p>
                <Link
                  href="/methodology"
                  className="inline-flex items-center gap-1.5 font-bold text-paper-light transition-colors hover:text-lime"
                >
                  Read the methodology
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
