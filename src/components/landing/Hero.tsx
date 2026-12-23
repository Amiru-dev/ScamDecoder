import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Link2Off, ShieldCheck } from "lucide-react";
import { BENCHMARK } from "@/lib/benchmark";

const TICKER_ITEMS = [
  "KYC expiry",
  "Parcel held at customs",
  "Digital arrest",
  "Fake job offer",
  "Lottery win",
  "Loan processing fee",
  "Tech support alert",
  "Refund flip",
  "Electricity cutoff",
];

export function Hero() {
  return (
    <section className="paper-hero noise-overlay relative overflow-hidden">
      <div
        className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
        aria-hidden="true"
      />
      <div className="container-x relative grid items-center gap-12 pb-16 pt-10 min-[900px]:grid-cols-[1.03fr_0.97fr] min-[900px]:gap-6 lg:gap-8 lg:pb-24 lg:pt-16">
        <div className="relative z-10 max-w-[660px]">
          <div className="anim-fade-up flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-paper-light/85 px-3 py-1.5 text-[11.5px] font-semibold text-ink-soft backdrop-blur">
              <span className="anim-pulse-dot inline-block h-2 w-2 rounded-full bg-signal" />
              ForgeHacks December 2026
            </span>
            <span className="eyebrow rounded-full border border-line bg-paper-light/60 px-3 py-1.5 text-ink-soft/70">
              AI + Cybersecurity
            </span>
          </div>

          <h1 className="anim-fade-up anim-delay-1 mt-7 font-display text-[clamp(3.7rem,8.6vw,6.9rem)] leading-[0.89] tracking-[-0.028em] text-ink">
            Don&apos;t guess.
            <br />
            <span className="relative inline-block italic text-signal">
              Decode.
              <svg
                viewBox="0 0 260 18"
                className="absolute -bottom-2 left-0 h-[14px] w-full text-signal/45 sm:-bottom-3"
                fill="none"
                aria-hidden="true"
              >
                <path d="M4 12C58 3 144 3 256 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="text-pretty anim-fade-up anim-delay-2 mt-8 max-w-[560px] text-[17px] leading-[1.7] text-ink-soft/82 sm:text-[18.5px]">
            Paste the suspicious SMS, WhatsApp, or email you&apos;re unsure about. ScamDecoder shows you{" "}
            <strong className="font-bold text-ink">what the scammer is trying to do</strong>, the evidence behind it,
            and exactly what to do next.
          </p>

          <div className="anim-fade-up anim-delay-3 mt-8 flex flex-wrap gap-2.5 sm:items-center">
            <Link href="/analyze" className="btn-primary whitespace-nowrap !min-h-[54px] !px-6 !text-[15.5px]">
              Analyze a message
              <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.4} />
            </Link>
            <Link href="/analyze?sample=kyc" className="btn-secondary whitespace-nowrap !min-h-[54px] !bg-paper-light/65 !px-5 !text-[15px]">
              See a decoded example
              <ArrowUpRight className="h-[17px] w-[17px]" strokeWidth={2.2} />
            </Link>
          </div>

          <div className="anim-fade-up anim-delay-4 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink-soft/65">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-teal" strokeWidth={2.6} /> No sign-up
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-teal" strokeWidth={2.6} /> Messages never stored
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-teal" strokeWidth={2.6} /> English &amp; हिंदी
            </span>
          </div>

          <div className="anim-fade-up anim-delay-4 mt-9 grid max-w-[520px] grid-cols-3 gap-4 border-t border-ink/12 pt-6 sm:gap-6">
            <div>
              <p className="font-display text-[30px] leading-none text-ink">
                {BENCHMARK.hybrid.flaggedScams}/{BENCHMARK.hybrid.totalScams}
              </p>
              <p className="mt-1.5 text-[11.5px] leading-snug text-muted">
                scams flagged on our {BENCHMARK.total}-case benchmark
              </p>
            </div>
            <div className="border-l border-ink/10 pl-4 sm:pl-6">
              <p className="font-display text-[30px] leading-none text-ink">{BENCHMARK.hybrid.flaggedLegitimate}</p>
              <p className="mt-1.5 text-[11.5px] leading-snug text-muted">
                false alarms on {BENCHMARK.legit} hard negatives
              </p>
            </div>
            <div className="border-l border-ink/10 pl-4 sm:pl-6">
              <p className="font-display text-[30px] leading-none text-ink">4</p>
              <p className="mt-1.5 text-[11.5px] leading-snug text-muted">
                agents checking every message
              </p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-muted/80">
            Small curated internal benchmark —{" "}
            <Link href="/methodology" className="underline decoration-muted/40 underline-offset-2 hover:text-ink">
              see method &amp; limits
            </Link>
            .
          </p>
        </div>

        <div className="anim-fade-up anim-delay-2 relative mx-auto h-[550px] w-full max-w-[560px] sm:h-[620px]">
          {/* decorative geometry */}
          <div className="absolute -right-8 top-2 hidden h-64 w-64 rounded-full border border-ink/10 sm:block" aria-hidden="true" />
          <div className="bg-dots absolute -right-2 top-16 hidden h-36 w-36 rounded-full opacity-50 sm:block" aria-hidden="true" />
          <div className="absolute bottom-24 left-8 h-40 w-40 rounded-full bg-signal/10 blur-3xl" aria-hidden="true" />

          <span className="eyebrow absolute -left-7 top-1/2 hidden -translate-y-1/2 -rotate-90 text-ink/35 xl:block">
            Evidence 001 / SMS
          </span>

          {/* incoming message */}
          <div className="absolute left-0 top-2 z-10 w-[88%] max-w-[470px] -rotate-[2.2deg] rounded-[26px] border border-ink/10 bg-paper-light p-5 shadow-float sm:top-24 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-line/80 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-paper-dark text-[11px] font-extrabold text-ink-soft">
                  ?
                </span>
                <div>
                  <p className="text-[12.5px] font-bold leading-none text-ink">SMS · Unknown sender</p>
                  <p className="mt-1 font-mono text-[10.5px] text-muted">+91 90000 00000 · 2:14 AM</p>
                </div>
              </div>
              <span className="rounded-full border border-danger/25 bg-danger-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-danger">
                Unknown
              </span>
            </div>

            <p className="mt-4 text-[15.5px] leading-[1.72] text-ink-soft sm:text-[16.5px]">
              <span className="font-bold text-ink">SBI-KYC ALERT:</span> Dear Customer, your SBI account{" "}
              <span className="rounded-[5px] bg-danger-soft px-1 py-0.5 font-semibold text-ink decoration-signal/60 decoration-2 underline-offset-[3px]">
                will be blocked today
              </span>{" "}
              because your{" "}
              <span className="rounded-[5px] bg-danger-soft px-1 py-0.5 font-semibold text-ink decoration-signal/60 decoration-2 underline-offset-[3px]">
                KYC is incomplete
              </span>
              .{" "}
              <span className="rounded-[5px] bg-danger-soft px-1 py-0.5 font-semibold text-ink decoration-signal/60 decoration-2 underline-offset-[3px]">
                Update your PAN and Aadhaar
              </span>{" "}
              immediately at{" "}
              <span className="box-decoration-clone rounded-[5px] bg-ink px-1.5 py-0.5 font-mono text-[0.8em] font-medium text-lime">
                http://sbi-kyc-update.xyz/verify
              </span>{" "}
              or your account will be frozen.
            </p>
          </div>

          {/* brand lookalike chip */}
          <div className="anim-float absolute right-[-4px] top-0 z-20 hidden w-[228px] rounded-2xl border border-ink/10 bg-ink px-4 py-3.5 text-paper-light shadow-float [--float-rotate:2.5deg] sm:block">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-signal/20 text-signal">
                <Link2Off className="h-3.5 w-3.5" strokeWidth={2.4} />
              </span>
              <div>
                <p className="text-[12px] font-bold leading-tight">Brand lookalike detected</p>
                <p className="mt-1 font-mono text-[10.5px] text-paper-light/60">sbi-kyc-update.xyz · not opened</p>
              </div>
            </div>
          </div>

          {/* verdict card */}
          <div className="anim-float-slow absolute bottom-0 right-0 z-20 w-[74%] max-w-[330px] rounded-[24px] border border-white/10 bg-ink p-5 text-paper-light shadow-float [--float-rotate:2deg] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow text-paper-light/45">Scam verdict</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-signal px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wide text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white" /> Likely scam
              </span>
            </div>

            <div className="mt-4 flex items-end gap-2.5">
              <span className="font-display text-[64px] leading-[0.8] tracking-[-0.02em] text-paper-light">92</span>
              <div className="pb-1">
                <p className="text-[12px] font-bold text-paper-light">/ 100 risk</p>
                <p className="text-[10.5px] text-paper-light/50">High confidence</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                <div className="absolute inset-y-0 left-0 w-[92%] rounded-full bg-gradient-to-r from-teal via-amber to-signal" />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-[0.1em] text-paper-light/38">
                <span>Routine</span>
                <span>Verify</span>
                <span>Scam</span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-paper-light/78">
                Bank / KYC impersonation
              </span>
              <span className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-paper-light/78">
                4 agents verified
              </span>
            </div>
          </div>

          {/* shield chip */}
          <div className="anim-float absolute bottom-5 left-0 z-30 hidden items-center gap-2.5 rounded-2xl border border-ink/10 bg-paper-light px-4 py-3 shadow-float [--float-rotate:-2deg] xl:flex">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-soft text-teal">
              <ShieldCheck className="h-4 w-4" strokeWidth={2.4} />
            </span>
            <div>
              <p className="text-[12px] font-bold leading-none text-ink">Link checked, never opened</p>
              <p className="mt-1 text-[10.5px] text-muted">Domain structure + RDAP only</p>
            </div>
          </div>
        </div>
      </div>

      {/* pattern ticker */}
      <div className="relative overflow-hidden border-y border-ink/10 bg-paper-light/55 py-3.5" aria-label="Scam patterns ScamDecoder recognizes">
        <div className="ticker-track gap-8 pr-8">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-8" aria-hidden={copy === 1}>
              {TICKER_ITEMS.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center gap-8">
                  <span className="eyebrow whitespace-nowrap text-ink-soft/62">{item}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-signal/65" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
