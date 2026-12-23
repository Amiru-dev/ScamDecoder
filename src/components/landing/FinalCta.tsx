import Link from "next/link";
import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";

export function FinalCta() {
  return (
    <section className="bg-paper-light pb-16 pt-8 lg:pb-24 lg:pt-12">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[34px] bg-signal px-6 py-12 text-white shadow-[0_34px_70px_-34px_rgba(226,74,42,0.85)] sm:px-10 lg:px-16 lg:py-16">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-[360px] w-[360px] rounded-full border border-white/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-4 -top-8 h-[220px] w-[220px] rounded-full border border-white/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 right-24 h-[300px] w-[300px] rounded-full bg-ink/10 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative grid items-end gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <p className="eyebrow text-white/70">The next message can wait thirty seconds</p>
              <h2 className="text-balance mt-4 max-w-[760px] font-display text-[clamp(2.7rem,5.8vw,5rem)] leading-[0.95] tracking-[-0.02em] text-white">
                That message feels off?
                <br />
                <span className="italic text-white/85">Decode it before you act.</span>
              </h2>
            </div>

            <div className="lg:justify-self-end">
              <p className="max-w-[340px] text-[15px] leading-[1.7] text-white/82">
                Paste it, upload a screenshot, or start with a sample case. You&apos;ll have a clear answer in seconds.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link
                  href="/analyze"
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-ink px-7 text-[15.5px] font-bold text-paper-light shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Analyze a message
                  <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.4} />
                </Link>
                <Link
                  href="/analyze?sample=digital-arrest"
                  className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 text-[14.5px] font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/18"
                >
                  <ShieldCheck className="h-[17px] w-[17px]" />
                  Try a sample
                </Link>
              </div>
              <p className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-white/70">
                <LockKeyhole className="h-3.5 w-3.5" />
                Free · No sign-up · Messages never stored
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
