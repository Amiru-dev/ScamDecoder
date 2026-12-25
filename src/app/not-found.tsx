import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Check, Home, Landmark, ScanText } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata: Metadata = {
  title: "404 — Page not found",
  description:
    "This page isn't in the playbook. Open the ScamDecoder analyzer to check a suspicious message, try a sample case, or read how the verdict is built.",
};

const DESTINATIONS = [
  {
    href: "/analyze",
    icon: ScanText,
    title: "Decode a message",
    description:
      "Paste an SMS, WhatsApp forward, email, or screenshot. Four agents return an evidence-backed verdict and a calm next step.",
    cta: "Open the analyzer",
  },
  {
    href: "/analyze?sample=kyc",
    icon: Landmark,
    title: "See a sample decoded",
    description:
      "Watch a fake SBI KYC alert get flagged, phrase by phrase, with link intelligence that never opens the URL.",
    cta: "Try the KYC sample",
  },
  {
    href: "/methodology",
    icon: BookOpen,
    title: "Read the method",
    description:
      "How the rules, local classifier, playbook retrieval, scoring, and benchmark fit together — and what they can't promise.",
    cta: "Read the method",
  },
] as const;

export default function NotFound() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/88 backdrop-blur-xl">
        <div className="container-x flex h-[70px] items-center justify-between gap-4">
          <Logo />
          <nav className="flex items-center gap-5" aria-label="Primary navigation">
            <Link
              href="/"
              className="hidden text-[13.5px] font-semibold text-ink-soft/78 transition-colors hover:text-ink sm:inline"
            >
              Home
            </Link>
            <Link
              href="/methodology"
              className="hidden text-[13.5px] font-semibold text-ink-soft/78 transition-colors hover:text-ink sm:inline"
            >
              Method
            </Link>
            <Link
              href="/analyze"
              className="btn-primary whitespace-nowrap !min-h-[42px] !px-4 !py-2.5 !text-[13.5px] sm:!px-5"
            >
              <span className="sm:hidden">Analyze</span>
              <span className="hidden sm:inline">Open analyzer</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="paper-hero noise-overlay relative overflow-hidden">
          <div
            className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_95%)]"
            aria-hidden="true"
          />
          <div className="container-x relative grid items-center gap-12 pb-16 pt-12 min-[900px]:grid-cols-[1.04fr_0.96fr] min-[900px]:gap-8 lg:gap-12 lg:pb-24 lg:pt-16">
            <div className="relative z-10 max-w-[650px]">
              <div className="anim-fade-up flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-paper-light/85 px-3 py-1.5 text-[11.5px] font-semibold text-ink-soft backdrop-blur">
                  <span className="anim-pulse-dot inline-block h-2 w-2 rounded-full bg-signal" />
                  Error 404
                </span>
                <span className="eyebrow rounded-full border border-line bg-paper-light/60 px-3 py-1.5 text-ink-soft/70">
                  Page not found
                </span>
              </div>

              <h1 className="anim-fade-up anim-delay-1 mt-7 font-display text-[clamp(2.85rem,6.6vw,5.6rem)] leading-[0.93] tracking-[-0.028em] text-ink">
                This page isn&apos;t
                <br />
                <span className="italic text-signal">in the playbook.</span>
              </h1>

              <p className="text-pretty anim-fade-up anim-delay-2 mt-6 max-w-[540px] text-[16.5px] leading-[1.72] text-ink-soft/80 sm:text-[17.5px]">
                The address you followed doesn&apos;t match a page on ScamDecoder. It may be mistyped, moved, or retired
                — a harmless dead end, not a scam link. Pick a destination below and we&apos;ll get you back on track.
              </p>

              <div className="anim-fade-up anim-delay-3 mt-8 flex flex-wrap gap-2.5 sm:items-center">
                <Link href="/analyze" className="btn-primary whitespace-nowrap !min-h-[54px] !px-6 !text-[15.5px]">
                  Open the analyzer
                  <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.4} />
                </Link>
                <Link
                  href="/"
                  className="btn-secondary whitespace-nowrap !min-h-[54px] !bg-paper-light/65 !px-5 !text-[15px]"
                >
                  <Home className="h-[17px] w-[17px]" strokeWidth={2.2} />
                  Back to home
                </Link>
              </div>

              <div className="anim-fade-up anim-delay-4 mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink-soft/65">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal" strokeWidth={2.6} /> Free, no sign-up
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal" strokeWidth={2.6} /> Messages never stored
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal" strokeWidth={2.6} /> English &amp; हिंदी
                </span>
              </div>
            </div>

            <div className="anim-fade-up anim-delay-2 relative mx-auto w-full max-w-[470px]">
              <div
                className="absolute -right-2 -top-6 hidden h-44 w-44 rounded-full border border-ink/10 sm:block"
                aria-hidden="true"
              />
              <div
                className="bg-dots absolute -bottom-6 -left-4 hidden h-28 w-28 rounded-full opacity-50 sm:block"
                aria-hidden="true"
              />
              <div
                className="absolute -bottom-8 left-10 h-40 w-40 rounded-full bg-signal/12 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-ink p-7 text-paper-light shadow-float sm:p-9">
                <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
                <div
                  className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-signal/25 blur-3xl"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute -bottom-24 -left-16 h-52 w-52 rounded-full bg-teal/25 blur-3xl"
                  aria-hidden="true"
                />

                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <p className="eyebrow text-paper-light/45">Route check</p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wide text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" /> Dead end
                    </span>
                  </div>

                  <p className="mt-6 font-display text-[clamp(6.5rem,16vw,9.5rem)] leading-[0.78] tracking-[-0.04em] text-paper-light">
                    4<span className="text-signal">0</span>4
                  </p>

                  <p className="mt-5 text-[15.5px] font-semibold leading-snug text-paper-light">
                    No page lives at this address.
                  </p>

                  <div className="mt-6 grid gap-2.5 border-t border-white/10 pt-6">
                    {["Nothing was opened", "Nothing was stored", "No harm done — just a wrong turn"].map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-[13px] text-paper-light/70">
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime/15 text-lime">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="destinations-heading" className="border-t border-line bg-paper-light py-14 lg:py-20">
          <div className="container-x">
            <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="eyebrow flex items-center gap-2.5 text-signal">
                  <span className="h-px w-7 bg-signal" />
                  Where to next
                </p>
                <h2
                  id="destinations-heading"
                  className="mt-4 font-display text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[1] tracking-[-0.02em] text-ink"
                >
                  Pick up where you <span className="italic text-signal">meant to go.</span>
                </h2>
              </div>
              <p className="max-w-[360px] text-[14.5px] leading-[1.7] text-ink-soft/70 lg:justify-self-end">
                Three useful places on ScamDecoder — no account, no downloads, no link ever opened.
              </p>
            </div>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {DESTINATIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="card-surface group flex h-full flex-col rounded-[24px] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-float"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-lime">
                        <Icon className="h-5 w-5" strokeWidth={2.1} />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted/45 transition-colors group-hover:text-signal" />
                    </div>
                    <h3 className="mt-5 text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.65] text-muted">{item.description}</p>
                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="text-[13px] font-bold text-ink transition-colors group-hover:text-signal">
                        {item.cta}
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full border border-ink/12 text-ink transition-all duration-200 group-hover:border-signal group-hover:bg-signal group-hover:text-white">
                        <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
