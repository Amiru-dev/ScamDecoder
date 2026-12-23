"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CircleCheck,
  Copy,
  Cpu,
  Info,
  ListChecks,
  PhoneCall,
  Printer,
  RotateCcw,
  ScanLine,
  ShieldQuestion,
  Sparkles,
} from "lucide-react";
import type { AnalysisResult } from "@/lib/types";
import { AgentTrace } from "./AgentTrace";
import { HighlightedMessage } from "./HighlightedMessage";
import { LinkIntelCard } from "./LinkIntelCard";
import { RiskGauge } from "./RiskGauge";
import { TacticsCard } from "./TacticsCard";
import {
  RESULT_COPY,
  VERDICT_META,
  buildReportText,
  getChannelLabel,
  getVerdictShort,
  getVerdictTitle,
} from "./result-utils";

interface ResultViewProps {
  result: AnalysisResult;
  onNewCheck: () => void;
}

function fallbackCopy(text: string): void {
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  } catch {
    // Copying is a convenience; ignore failures in restricted browsers.
  }
}

export function ResultView({ result, onNewCheck }: ResultViewProps) {
  const isHi = result.input.language === "hi";
  const copy = RESULT_COPY[isHi ? "hi" : "en"];
  const hiClass = isHi ? "font-hi" : "";
  const language = isHi ? "hi" : "en";
  const meta = VERDICT_META[result.verdict];
  const title = getVerdictTitle(result);
  const short = getVerdictShort(result);
  const channel = getChannelLabel(result);
  const isScamLike = result.verdict === "likely_scam" || result.verdict === "suspicious";

  const [activeFlag, setActiveFlag] = useState<number | null>(null);
  const [doneActions, setDoneActions] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveFlag(null);
    setDoneActions(new Set());
    setCopied(false);
  }, [result.id]);

  const toggleAction = (index: number) => {
    setDoneActions((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleCopy = async () => {
    const text = buildReportText(result);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        fallbackCopy(text);
      }
    } catch {
      fallbackCopy(text);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const titleClass = isHi
    ? "font-hi text-[clamp(1.7rem,3.3vw,2.6rem)] font-bold leading-[1.3]"
    : "font-display text-[clamp(2.5rem,4.8vw,3.9rem)] leading-[0.95] tracking-[-0.02em]";

  return (
    <div className="anim-fade-up space-y-4">
      {/* ------------------------------- Verdict card ------------------------------- */}
      <section className="relative overflow-hidden rounded-[28px] bg-ink text-paper-light shadow-float" aria-label="Scam verdict">
        <div className={`absolute inset-x-0 top-0 h-1.5 ${meta.bar}`} aria-hidden="true" />
        <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-55" aria-hidden="true" />
        <div className={`pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-[90px] ${meta.glow}`} aria-hidden="true" />

        <div className="relative p-5 pt-7 sm:p-8 sm:pt-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow text-paper-light/45">{copy.verdict}</span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wide ${meta.pill} ${hiClass}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                {short}
              </span>
              <span className="rounded-full border border-white/12 bg-white/[0.045] px-2.5 py-1 text-[10.5px] font-semibold text-paper-light/65">
                {channel}
              </span>
              {result.scamTypeId !== "none" ? (
                <span className={`rounded-full border border-white/12 bg-white/[0.045] px-2.5 py-1 text-[10.5px] font-semibold text-paper-light/65 ${hiClass}`}>
                  {result.scamType}
                </span>
              ) : null}
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${meta.chip} ${hiClass}`}
                title={result.model.analyst}
              >
                {result.model.mode === "hybrid" ? <Sparkles className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}
                {result.model.mode === "hybrid" ? copy.hybridEngine : copy.localEngine}
              </span>
            </div>

            <div className="no-print flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.055] px-3 py-1.5 text-[11.5px] font-bold text-paper-light/80 transition-colors hover:bg-white/[0.11] hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? copy.copied : copy.copy}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.055] px-3 py-1.5 text-[11.5px] font-bold text-paper-light/80 transition-colors hover:bg-white/[0.11] hover:text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                {copy.print}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-7 xl:grid-cols-[minmax(0,1fr)_200px] xl:items-start">
            <div className="min-w-0">
              <h2 className={`text-balance ${titleClass} ${meta.title}`}>{title}</h2>
              <p className={`text-pretty mt-4 max-w-[640px] text-[15.5px] leading-[1.8] text-paper-light/82 ${hiClass}`}>
                {result.summary}
              </p>
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-3.5">
                <p className={`eyebrow text-paper-light/40 ${hiClass}`}>{copy.whatTheyWant}</p>
                <p className={`mt-1.5 text-[13.5px] leading-[1.75] text-paper-light/82 ${hiClass}`}>{result.whatTheyWant}</p>
              </div>
            </div>

            <div className="justify-self-center xl:justify-self-end">
              <RiskGauge score={result.riskScore} verdict={result.verdict} confidence={result.confidence} language={language} />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- Do this now ------------------------------- */}
      <section className="card-surface rounded-[26px] p-5 sm:p-6" aria-label={copy.doThisNow}>
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-signal-soft text-signal">
            <ListChecks className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div>
            <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>{copy.doThisNow}</h3>
            <p className={`mt-1 text-[12.5px] leading-relaxed text-muted ${hiClass}`}>{copy.doThisNowSub}</p>
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {result.actions.map((action, index) => {
            const done = doneActions.has(index);
            return (
              <li key={index}>
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={() => toggleAction(index)}
                  className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
                    done
                      ? "border-teal/25 bg-teal-soft/35"
                      : "border-line/80 bg-paper/45 hover:border-ink/20 hover:bg-paper/80"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                      done ? "border-teal bg-teal text-white" : "border-ink/25 bg-paper-light text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span
                    className={`text-[13.5px] font-semibold leading-[1.68] ${
                      done ? "text-muted line-through decoration-muted/35" : "text-ink-soft/88"
                    } ${hiClass}`}
                  >
                    {action}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------- Verify + if engaged ------------------------------- */}
      <div className="space-y-4">
        <section className="card-surface rounded-[26px] p-5 sm:p-6" aria-label={copy.verify}>
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-soft text-teal">
              <ShieldQuestion className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>{copy.verify}</h3>
            </div>
          </div>
          <ul className="mt-4 space-y-3">
            {result.verificationSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" strokeWidth={2.2} />
                <p className={`text-[13px] leading-[1.7] text-ink-soft/78 ${hiClass}`}>{step}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[26px] border border-amber/30 bg-amber-soft/65 p-5 sm:p-6" aria-label={copy.ifEngaged}>
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-paper-light/70 text-amber">
              <PhoneCall className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>{copy.ifEngaged}</h3>
              <p className={`mt-1 text-[12.5px] leading-relaxed text-ink-soft/65 ${hiClass}`}>{copy.ifEngagedSub}</p>
            </div>
          </div>
          <ol className="mt-4 space-y-3">
            {result.ifAlreadyEngaged.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber font-mono text-[10px] font-extrabold text-white">
                  {index + 1}
                </span>
                <p className={`text-[13px] font-medium leading-[1.7] text-ink-soft/85 ${hiClass}`}>{step}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* ------------------------------- Inside the message ------------------------------- */}
      <section className="card-surface rounded-[26px] p-5 sm:p-6" aria-label={copy.insideMessage}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-signal-soft text-signal">
              <ScanLine className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div>
              <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>
                {result.redFlags.length > 0 ? copy.insideMessage : copy.messageChecked}
              </h3>
              <p className="mt-1 text-[12.5px] text-muted">
                {isHi ? "जिस संदेश की जाँच हुई" : "The exact message you submitted, with every quoted red flag marked."}
              </p>
            </div>
          </div>
          {result.redFlags.length > 0 ? (
            <span className={`rounded-full border border-line bg-paper/70 px-2.5 py-1 text-[11px] font-bold text-ink-soft/70 ${hiClass}`}>
              {result.redFlags.length} {copy.redFlags}
            </span>
          ) : null}
        </div>

        <div className="mt-4">
          <HighlightedMessage
            message={result.input.message}
            highlights={result.highlights}
            redFlags={result.redFlags}
            language={language}
            activeFlag={activeFlag}
            onActiveFlag={setActiveFlag}
          />
        </div>
      </section>

      {result.links.length > 0 ? <LinkIntelCard links={result.links} language={language} /> : null}

      <TacticsCard tactics={result.tactics} playbooks={result.playbooks} language={language} />

      <AgentTrace trace={result.trace} mode={result.model.mode} language={language} />

      {/* ------------------------------- Limitations ------------------------------- */}
      <section className="rounded-[24px] border border-line/80 bg-paper-dark/40 p-5 sm:p-6" aria-label={copy.goodToKnow}>
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-muted" />
          <h3 className={`text-[13.5px] font-extrabold text-ink-soft/80 ${hiClass}`}>{copy.goodToKnow}</h3>
        </div>
        <ul className="mt-3 space-y-2">
          {result.limitations.map((limitation, index) => (
            <li key={index} className={`flex gap-2.5 text-[12.5px] leading-[1.7] text-ink-soft/68 ${hiClass}`}>
              <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-muted/55" />
              <span>{limitation}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------- Bottom actions ------------------------------- */}
      <div className="no-print flex flex-col items-stretch justify-between gap-3 rounded-[24px] border border-line bg-paper-light/70 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
        <p className={`text-[12.5px] leading-relaxed text-muted ${hiClass}`}>
          {isScamLike
            ? isHi
              ? "संदेश साझा करने से पहले उसकी जाँच ज़रूर करें — स्कैमर दबाव बनाकर आपको जल्दी फैसला करने पर मजबूर करते हैं।"
              : "When in doubt, get a second opinion before you pay, reply, or share a code."
            : isHi
              ? "कोई भी संदेश पूरी तरह सुरक्षित नहीं माना जा सकता — OTP, PIN या पैसे की मांग हमेशा आधिकारिक ऐप में जाँचें।"
              : "No message is guaranteed safe. If anything later asks for money, codes, or personal details, verify it in the official app."}
        </p>
        <button type="button" onClick={onNewCheck} className="btn-dark shrink-0 !min-h-[44px] !px-4 !text-[13px]">
          <RotateCcw className="h-3.5 w-3.5" />
          {copy.checkAnother}
        </button>
      </div>
    </div>
  );
}
