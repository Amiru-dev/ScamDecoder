import { MessageSquareWarning } from "lucide-react";

const POINTS = [
  {
    number: "01",
    title: "They borrow trust.",
    body: "A real bank name. A courier you have used. A sender ID that looks official, and a domain that is one letter off.",
  },
  {
    number: "02",
    title: "They manufacture a deadline.",
    body: "The account blocks tonight. The parcel is destroyed in 24 hours. The fee expires before 5 PM. Urgency is the product.",
  },
  {
    number: "03",
    title: "They isolate you.",
    body: "Don't tell your family. Don't hang up the video call. Don't check the app. Secrecy keeps the victim from getting a second opinion.",
  },
];

export function ProblemSection() {
  return (
    <section id="why-it-matters" className="relative overflow-hidden bg-paper py-20 lg:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow flex items-center gap-2.5 text-signal">
            <span className="h-px w-7 bg-signal" />
            The moment before you tap
          </p>
          <h2 className="text-balance mt-5 font-display text-[clamp(2.7rem,5.2vw,4.4rem)] leading-[0.99] tracking-[-0.02em] text-ink">
            Scams don&apos;t look fake anymore.
            <br />
            <span className="italic text-ink-soft/55">They look like a deadline.</span>
          </h2>

          <div className="mt-9 hidden max-w-[430px] rounded-[26px] border border-ink/10 bg-ink p-6 text-paper-light shadow-float lg:block">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-signal/20 text-signal">
                <MessageSquareWarning className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <p className="eyebrow text-paper-light/45">A spam label is not an answer</p>
            </div>
            <p className="mt-5 font-display text-[28px] leading-[1.15] text-paper-light">
              &ldquo;Spam&rdquo; tells you something is wrong. It doesn&apos;t tell you what the sender wants, or what to
              do in the next five minutes.
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-paper-light/55">
              ScamDecoder is built for that gap: between noticing something is off and knowing what to do next.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-pretty max-w-[580px] text-[19px] leading-[1.7] text-ink-soft/82 sm:text-[21px]">
            A blocked account. A parcel with your name on it. A police officer on a video call. A scam is engineered to
            make you panic <em className="font-display text-[1.22em] not-italic text-ink">before</em> you think.
          </p>

          <div className="mt-9">
            {POINTS.map((point) => (
              <div
                key={point.number}
                className="group grid gap-3 border-t border-ink/12 py-6 transition-colors last:border-b sm:grid-cols-[64px_1fr] sm:gap-6 sm:py-7"
              >
                <span className="eyebrow pt-1 text-signal/80">{point.number}</span>
                <div>
                  <h3 className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">{point.title}</h3>
                  <p className="text-pretty mt-2 max-w-[540px] text-[15.5px] leading-[1.7] text-ink-soft/72">{point.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
