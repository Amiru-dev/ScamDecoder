"use client";

import { Globe, Info, Link2Off, LockKeyhole } from "lucide-react";
import type { Language, LinkIntel } from "@/lib/types";
import { RESULT_COPY, RISK_LABEL, SEVERITY_DOT, formatIsoDate } from "./result-utils";

interface LinkIntelCardProps {
  links: LinkIntel[];
  language: Language;
}

export function LinkIntelCard({ links, language }: LinkIntelCardProps) {
  const copy = RESULT_COPY[language];
  const hiClass = language === "hi" ? "font-hi" : "";

  return (
    <section className="card-surface rounded-[26px] p-5 sm:p-6" aria-label={copy.linkIntel}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-soft text-teal">
            <Link2Off className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className={`text-[17px] font-extrabold tracking-[-0.02em] text-ink ${hiClass}`}>{copy.linkIntel}</h3>
              <span className="rounded-full border border-line bg-paper/70 px-2 py-0.5 font-mono text-[10px] font-semibold text-muted">
                {links.length}
              </span>
            </div>
            <p className={`mt-1 max-w-[560px] text-[12.5px] leading-relaxed text-muted ${hiClass}`}>{copy.linkIntelSub}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/20 bg-teal-soft/70 px-2.5 py-1 text-[11px] font-bold text-teal">
          <LockKeyhole className="h-3 w-3" />
          {copy.notOpened}
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {links.map((link) => {
          const risk = RISK_LABEL[link.verdict];
          const rdap = link.rdap;
          return (
            <article key={link.url} className="rounded-2xl border border-line/80 bg-paper/45 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-start gap-2">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                    <p className="break-all font-mono text-[13px] font-bold leading-snug text-ink">{link.domain || link.url}</p>
                  </div>
                  <p className="mt-1 break-all pl-6 font-mono text-[10.5px] leading-relaxed text-muted/70">{link.url}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold ${risk.pill} ${hiClass}`}>
                    {risk[language]} · {link.riskScore}/100
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-full border border-line bg-paper-light px-2.5 py-1 text-[10.5px] font-bold text-ink-soft/70 ${hiClass}`}>
                    <LockKeyhole className="h-3 w-3" />
                    {copy.notOpened}
                  </span>
                </div>
              </div>

              {link.signals.length > 0 ? (
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {link.signals.map((signal, index) => (
                    <li
                      key={`${signal.label}-${index}`}
                      className="flex items-start gap-2.5 rounded-xl border border-line/70 bg-paper-light px-3 py-2.5"
                    >
                      <span className={`mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full ${SEVERITY_DOT[signal.severity]}`} />
                      <div className="min-w-0">
                        <p className="text-[12px] font-extrabold leading-snug text-ink">{signal.label}</p>
                        <p className="mt-0.5 text-[11.5px] leading-[1.6] text-ink-soft/65">{signal.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`mt-4 rounded-xl border border-line/70 bg-paper-light px-3.5 py-2.5 text-[12.5px] text-muted ${hiClass}`}>
                  {copy.noLinkSignals}
                </p>
              )}

              <div className={`mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line/70 pt-3 text-[11.5px] leading-relaxed text-muted ${hiClass}`}>
                {link.rdapStatus === "ok" && rdap ? (
                  <>
                    {rdap.createdAt ? (
                      <span>
                        <strong className="font-bold text-ink-soft/75">{copy.rdapRegistered}:</strong>{" "}
                        {formatIsoDate(rdap.createdAt, language)}
                        {rdap.ageDays !== undefined ? ` (${rdap.ageDays} ${language === "hi" ? "दिन पुराना" : `day${rdap.ageDays === 1 ? "" : "s"} old`})` : ""}
                      </span>
                    ) : null}
                    {rdap.registrar ? (
                      <span>
                        <strong className="font-bold text-ink-soft/75">{copy.rdapRegistrar}:</strong> {rdap.registrar}
                      </span>
                    ) : null}
                    {!rdap.createdAt && !rdap.registrar ? <span>RDAP: {link.rdapStatus}</span> : null}
                  </>
                ) : (
                  <span className="inline-flex items-start gap-1.5">
                    <Info className="mt-0.5 h-3 w-3 shrink-0" />
                    {link.rdapStatus === "not_found"
                      ? copy.rdapNotFound
                      : link.rdapStatus === "skipped"
                        ? copy.rdapSkipped
                        : copy.rdapUnavailable}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
