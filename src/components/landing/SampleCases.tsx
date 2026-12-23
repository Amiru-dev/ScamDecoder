import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, Landmark, Package, ShieldAlert } from "lucide-react";
import { SAMPLES, type SampleCase } from "@/lib/samples";

const TONE_STYLES: Record<
  SampleCase["tone"],
  { pill: string; icon: typeof Landmark; accent: string }
> = {
  danger: { pill: "border-danger/20 bg-danger-soft text-danger", icon: ShieldAlert, accent: "bg-danger" },
  warning: { pill: "border-amber/25 bg-amber-soft text-amber", icon: Package, accent: "bg-amber" },
  safe: { pill: "border-teal/20 bg-teal-soft text-teal", icon: BadgeCheck, accent: "bg-teal" },
  info: { pill: "border-line bg-paper-dark text-ink-soft", icon: Landmark, accent: "bg-ink-soft" },
};

const SAMPLE_ICONS: Record<string, typeof Landmark> = {
  kyc: Landmark,
  parcel: Package,
  "digital-arrest": ShieldAlert,
  job: Briefcase,
  "legit-otp": BadgeCheck,
};

export function SampleCases() {
  return (
    <section id="samples" className="relative border-y border-line bg-paper-light py-20 lg:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
          <div>
            <p className="eyebrow flex items-center gap-2.5 text-signal">
              <span className="h-px w-7 bg-signal" />
              Try a real pattern
            </p>
            <h2 className="text-balance mt-5 max-w-[700px] font-display text-[clamp(2.7rem,5.2vw,4.4rem)] leading-[0.99] tracking-[-0.02em] text-ink">
              Start with a message that feels{" "}
              <span className="italic text-signal">familiar.</span>
            </h2>
          </div>
          <div className="lg:justify-self-end">
            <p className="text-pretty max-w-[430px] text-[15.5px] leading-[1.75] text-ink-soft/72">
              Four common scam scripts and one genuine OTP alert. Open any case to load it into the analyzer and watch the
              four agents work through it.
            </p>
            <Link
              href="/analyze"
              className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:text-signal"
            >
              Or paste your own message
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SAMPLES.map((sample) => {
            const tone = TONE_STYLES[sample.tone];
            const Icon = SAMPLE_ICONS[sample.id] ?? tone.icon;
            return (
              <Link
                key={sample.id}
                href={`/analyze?sample=${sample.id}`}
                className="card-surface group flex h-full flex-col rounded-[26px] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-float"
                aria-label={`Decode sample: ${sample.title}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${tone.pill}`}>
                    <Icon className="h-3.5 w-3.5" strokeWidth={2.3} />
                    {sample.tag}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted/45 transition-colors group-hover:text-signal" />
                </div>

                <h3 className="text-pretty mt-5 text-[19px] font-extrabold leading-[1.25] tracking-[-0.02em] text-ink">
                  {sample.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-[1.65] text-muted">{sample.blurb}</p>

                <p className="mt-4 line-clamp-3 rounded-2xl border border-line/75 bg-paper/70 px-4 py-3 font-mono text-[11.5px] leading-[1.65] text-ink-soft/78">
                  {sample.text}
                </p>

                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="text-[13px] font-bold text-ink transition-colors group-hover:text-signal">
                    Decode this message
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-ink/12 text-ink transition-all duration-200 group-hover:border-signal group-hover:bg-signal group-hover:text-white">
                    <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
                  </span>
                </div>
              </Link>
            );
          })}

          <div className="relative flex h-full min-h-[320px] flex-col overflow-hidden rounded-[26px] bg-signal p-6 text-white shadow-[0_24px_50px_-24px_rgba(226,74,42,0.75)]">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-5 -top-1 h-36 w-36 rounded-full border border-white/15" aria-hidden="true" />
            <p className="eyebrow text-white/70">Your turn</p>
            <h3 className="text-balance relative mt-4 font-display text-[36px] leading-[1.02] tracking-[-0.015em] sm:text-[40px]">
              Paste the message that feels off.
            </h3>
            <p className="relative mt-3 max-w-[300px] text-[14px] leading-[1.65] text-white/82">
              A screenshot, an SMS, a WhatsApp forward, or a call transcript. Nothing is stored.
            </p>
            <Link
              href="/analyze"
              className="relative mt-auto inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-bold text-paper-light transition-transform duration-200 hover:-translate-y-0.5"
            >
              Open the analyzer
              <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
