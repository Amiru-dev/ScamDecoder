import { Binoculars, FileSearch, Gavel, HeartHandshake, Link2Off, LockKeyhole, ScanLine } from "lucide-react";

const PREVIEW_STEPS = [
  {
    icon: Binoculars,
    title: "Read the wording",
    body: "Tactics, threats, urgency, and exact phrases.",
  },
  {
    icon: FileSearch,
    title: "Check the link",
    body: "Domain structure and RDAP, without opening it.",
  },
  {
    icon: Gavel,
    title: "Challenge the call",
    body: "A Skeptic looks for false positives before you see it.",
  },
  {
    icon: HeartHandshake,
    title: "Explain what to do",
    body: "Plain-language steps in English or Hindi.",
  },
];

export function EmptyReport() {
  return (
    <section className="card-surface relative flex min-h-[620px] flex-col overflow-hidden rounded-[28px] p-6 sm:p-8" aria-label="Report preview">
      <div className="bg-dots pointer-events-none absolute -right-8 -top-10 h-48 w-48 rounded-full opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-24 top-1/3 h-64 w-64 rounded-full bg-signal/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow text-muted/70">Your evidence report</p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-light/80 px-2.5 py-1 text-[11px] font-semibold text-ink-soft/70">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          Waiting for a message
        </span>
      </div>

      <div className="relative mx-auto mt-8 w-full max-w-[420px]">
        <div className="relative overflow-hidden rounded-[24px] border border-ink/10 bg-paper-light p-5 shadow-card">
          <div className="flex items-center justify-between border-b border-line/80 pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted/65">Incoming message</span>
            <span className="rounded-full bg-danger-soft px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wide text-danger">
              Unverified
            </span>
          </div>

          <div className="relative mt-4 space-y-2.5" aria-hidden="true">
            <div className="h-2.5 w-[92%] rounded-full bg-ink/10" />
            <div className="h-2.5 w-[100%] rounded-full bg-ink/10" />
            <div className="flex gap-2">
              <div className="h-2.5 w-[30%] rounded-full bg-signal/30" />
              <div className="h-2.5 w-[24%] rounded-full bg-ink/10" />
            </div>
            <div className="h-2.5 w-[78%] rounded-full bg-ink/10" />
            <div className="flex gap-2">
              <div className="h-2.5 w-[38%] rounded-full bg-amber/35" />
              <div className="h-2.5 w-[30%] rounded-full bg-ink/10" />
            </div>
            <div className="h-2.5 w-[64%] rounded-full bg-ink/10" />
            <div className="h-7 w-[58%] rounded-lg bg-ink/85" />
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 overflow-hidden" aria-hidden="true">
            <div className="scan-line h-20 w-full bg-gradient-to-b from-transparent via-signal/20 to-transparent" />
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-line/80 pt-3.5">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-soft/65">
              <ScanLine className="h-3.5 w-3.5 text-signal" />
              Scanning for tactics, links &amp; pressure
            </span>
            <span className="inline-flex items-center gap-1 text-[10.5px] text-muted/65">
              <LockKeyhole className="h-3 w-3" /> not stored
            </span>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-8 max-w-[560px] text-center">
        <h2 className="text-balance font-display text-[clamp(2rem,3.8vw,2.9rem)] leading-[1.02] tracking-[-0.015em] text-ink">
          Paste a message.
          <br />
          <span className="italic text-signal">We&apos;ll show you the playbook.</span>
        </h2>
        <p className="text-pretty mx-auto mt-3 max-w-[470px] text-[14px] leading-[1.7] text-ink-soft/68">
          You&apos;ll get a risk score, the exact phrases that gave it away, link evidence, and a calm plan for what to do
          next — all in one report.
        </p>
      </div>

      <div className="relative mt-8 grid gap-2.5 sm:grid-cols-2">
        {PREVIEW_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.title} className="flex items-start gap-3 rounded-2xl border border-line/75 bg-paper/55 px-4 py-3.5">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-line/80 bg-paper-light text-ink-soft">
                <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
              <div>
                <p className="text-[13px] font-bold text-ink">{step.title}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-muted">{step.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative mt-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-line/80 pt-6 text-[11.5px] font-semibold text-muted/75">
        <span className="inline-flex items-center gap-1.5">
          <Link2Off className="h-3.5 w-3.5 text-teal" /> Links never opened
        </span>
        <span className="h-1 w-1 rounded-full bg-line" />
        <span>Works without an API key</span>
        <span className="h-1 w-1 rounded-full bg-line" />
        <span>English &amp; हिंदी</span>
      </div>
    </section>
  );
}
