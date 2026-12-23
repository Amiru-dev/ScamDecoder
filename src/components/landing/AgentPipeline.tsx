import Link from "next/link";
import { ArrowRight, Binoculars, FileSearch, Gavel, HeartHandshake } from "lucide-react";

const AGENTS = [
  {
    number: "01",
    name: "Evidence Collector",
    icon: Binoculars,
    accent: "bg-lime/15 text-lime border-lime/25",
    description:
      "Pulls out links, UPI IDs, phone numbers, and amounts. Checks each domain using its structure and public RDAP registration records — without opening a single link.",
    output: "outputs → links · domains · entities",
  },
  {
    number: "02",
    name: "Scam Analyst",
    icon: FileSearch,
    accent: "bg-signal/20 text-signal border-signal/30",
    description:
      "Matches the message against 11 scam playbooks and a TF-IDF classifier trained on scam vs. legitimate messages. Names the tactics and quotes the exact phrases.",
    output: "outputs → verdict · tactics · playbook",
  },
  {
    number: "03",
    name: "Skeptic / Verifier",
    icon: Gavel,
    accent: "bg-amber/25 text-amber-soft border-amber/30",
    description:
      "Challenges the analyst: Are the quotes real? Is there a benign explanation? Is one weak clue carrying the whole verdict? Lowers the score when it should.",
    output: "outputs → adjusted score · challenges",
  },
  {
    number: "04",
    name: "Family Explainer",
    icon: HeartHandshake,
    accent: "bg-teal/25 text-teal-soft border-teal/35",
    description:
      "Turns the verified findings into a calm explanation a worried parent can follow — in English or Hindi — with steps to verify, act, and report.",
    output: "outputs → summary · actions · next steps",
  },
];

export function AgentPipeline() {
  return (
    <section id="how-it-works" className="relative overflow-hidden bg-ink py-20 text-paper-light lg:py-28">
      <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-signal/16 blur-[110px]"
        aria-hidden="true"
      />
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <p className="eyebrow flex items-center gap-2.5 text-lime">
              <span className="h-px w-7 bg-lime" />
              Inside every report
            </p>
            <h2 className="text-balance mt-5 max-w-[760px] font-display text-[clamp(2.7rem,5.2vw,4.6rem)] leading-[0.98] tracking-[-0.02em] text-paper-light">
              One message. Four agents.
              <br />
              <span className="italic text-paper-light/50">No blind trust.</span>
            </h2>
          </div>
          <p className="text-pretty max-w-[430px] text-[15.5px] leading-[1.75] text-paper-light/62 lg:justify-self-end">
            Each agent has one job, sees the previous step&apos;s work, and can be overruled. You see the whole trace —
            including where the Skeptic pushed back and why the score changed.
          </p>
        </div>

        <div className="relative mt-14">
          <div
            className="absolute left-12 right-12 top-[52px] hidden border-t border-dashed border-white/15 lg:block"
            aria-hidden="true"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AGENTS.map((agent) => {
              const Icon = agent.icon;
              return (
                <article
                  key={agent.number}
                  className="group relative flex flex-col rounded-[26px] border border-white/10 bg-white/[0.035] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between">
                    <span className={`relative z-10 grid h-12 w-12 place-items-center rounded-2xl border bg-ink ${agent.accent}`}>
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="font-mono text-[12px] tracking-[0.12em] text-paper-light/35">{agent.number}</span>
                  </div>
                  <h3 className="mt-7 text-[19px] font-extrabold tracking-[-0.02em] text-paper-light">{agent.name}</h3>
                  <p className="text-pretty mt-3 flex-1 text-[14px] leading-[1.72] text-paper-light/62">{agent.description}</p>
                  <p className="mt-6 border-t border-white/10 pt-4 font-mono text-[10.5px] uppercase tracking-[0.09em] text-paper-light/42">
                    {agent.output}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-[24px] border border-white/10 bg-white/[0.03] px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex shrink-0 items-center rounded-full border border-lime/30 bg-lime/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-lime">
              LLM optional
            </span>
            <p className="max-w-[720px] text-[13.5px] leading-relaxed text-paper-light/60">
              No API key? The report still works. Rules, classifier, playbook retrieval, the verifier, and plain-language
              templates run locally. With an LLM configured, three agents upgrade to it — and fall back automatically if a
              call fails.
            </p>
          </div>
          <Link
            href="/methodology"
            className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-bold text-paper-light transition-colors hover:text-lime"
          >
            See the method
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
