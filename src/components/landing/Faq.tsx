import { Plus } from "lucide-react";
import { BENCHMARK } from "@/lib/benchmark";

const FAQS = [
  {
    question: "Is my message stored or used to train anything?",
    answer:
      "No. The server analyzes your message in memory to build the report and does not write it to a database or log it. Your optional recent-check history is kept only in your browser's localStorage, on your device.",
  },
  {
    question: "Do you open the links in my message?",
    answer:
      "Never. We extract URLs and inspect their structure — domain keywords, brand lookalikes, shorteners, and high-risk endings. When online, we also read public domain registration data (RDAP) and optionally Google Safe Browsing. We do not visit the link itself.",
  },
  {
    question: "What happens if the LLM is down or no API key is set?",
    answer:
      "The report still works. The Evidence Collector, TF-IDF classifier, playbook retrieval, rule engine, deterministic verifier, and plain-language templates all run locally. With an API key, the analyst, skeptic, and explainer agents upgrade to the configured LLM, with automatic fallback if a call fails or returns an invalid response.",
  },
  {
    question: "How accurate is ScamDecoder?",
    answer: `On our curated internal benchmark of ${BENCHMARK.total} held-out messages (${BENCHMARK.scam} scams, ${BENCHMARK.legit} legitimate hard negatives), the local engine flagged ${BENCHMARK.hybrid.flaggedScams}/${BENCHMARK.hybrid.totalScams} scams and raised ${BENCHMARK.hybrid.flaggedLegitimate} false alarms. That is a small internal test, not a real-world guarantee — new scams can evade any detector. Always verify high-stakes requests independently.`,
  },
  {
    question: "Can it read Hindi, Hinglish, or a screenshot?",
    answer:
      "Yes. It analyzes English, Hindi, and Hinglish messages, and can write the family explanation in English or Hindi (Devanagari). The screenshot tab runs OCR in your browser, then lets you edit the extracted text before analysis.",
  },
];

export function Faq() {
  return (
    <section className="relative border-t border-line bg-paper-light py-20 lg:py-24">
      <div className="container-x grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <div>
          <p className="eyebrow flex items-center gap-2.5 text-signal">
            <span className="h-px w-7 bg-signal" />
            Straight answers
          </p>
          <h2 className="text-balance mt-5 font-display text-[clamp(2.5rem,4.6vw,3.8rem)] leading-[1] tracking-[-0.02em] text-ink">
            Questions,
            <br />
            <span className="italic text-ink-soft/55">answered plainly.</span>
          </h2>
          <p className="mt-4 max-w-[300px] text-[14.5px] leading-[1.7] text-ink-soft/65">
            No fine print, no &ldquo;trust us&rdquo;. If something is not covered here, the methodology page goes deeper.
          </p>
        </div>

        <div className="border-t border-line">
          {FAQS.map((item) => (
            <details key={item.question} className="group border-b border-line">
              <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-4 py-5 text-left [&::-webkit-details-marker]:hidden">
                <span className="text-[16.5px] font-bold tracking-[-0.015em] text-ink sm:text-[17.5px]">{item.question}</span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/12 text-ink transition-transform duration-200 group-open:rotate-45 group-open:border-signal group-open:bg-signal group-open:text-white">
                  <Plus className="h-4 w-4" strokeWidth={2.3} />
                </span>
              </summary>
              <p className="text-pretty max-w-[760px] pb-6 pr-8 text-[14.5px] leading-[1.75] text-ink-soft/72">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
