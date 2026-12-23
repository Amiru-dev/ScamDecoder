"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ImageUp,
  LoaderCircle,
  LockKeyhole,
  MessageSquareText,
  Sparkles,
  X,
} from "lucide-react";
import { SAMPLES, type SampleCase } from "@/lib/samples";
import { CHANNELS, type Channel, type Language } from "@/lib/types";
import { ScreenshotOcr } from "./ScreenshotOcr";

interface InputPanelProps {
  message: string;
  onMessageChange: (value: string) => void;
  channel: Channel;
  onChannelChange: (value: Channel) => void;
  language: Language;
  onLanguageChange: (value: Language) => void;
  context: string;
  onContextChange: (value: string) => void;
  loading: boolean;
  onAnalyze: () => void;
  onPickSample: (id: string) => void;
}

const TONE_DOT: Record<SampleCase["tone"], string> = {
  danger: "bg-signal",
  warning: "bg-amber",
  safe: "bg-teal",
  info: "bg-muted",
};

const MAX_CHARS = 5000;

export function InputPanel({
  message,
  onMessageChange,
  channel,
  onChannelChange,
  language,
  onLanguageChange,
  context,
  onContextChange,
  loading,
  onAnalyze,
  onPickSample,
}: InputPanelProps) {
  const [tab, setTab] = useState<"message" | "screenshot">("message");
  const [notice, setNotice] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const trimmed = message.trim();
  const canAnalyze = trimmed.length >= 4 && !loading;

  const handleMessageChange = (value: string) => {
    setNotice(null);
    onMessageChange(value.slice(0, MAX_CHARS));
  };

  const handleExtracted = (text: string) => {
    onMessageChange(text.slice(0, MAX_CHARS));
    setNotice("Screenshot text extracted. Check it for OCR mistakes, then decode it.");
    setTab("message");
    window.setTimeout(() => textareaRef.current?.focus(), 60);
  };

  const submit = () => {
    if (canAnalyze) onAnalyze();
  };

  return (
    <section className="card-surface overflow-hidden rounded-[28px]" aria-label="Message input">
      <div className="border-b border-line/80 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-muted/70">Step 1</p>
            <h2 className="mt-1 text-[19px] font-extrabold tracking-[-0.025em] text-ink">Share the suspicious message</h2>
          </div>
          <span className="hidden rounded-full border border-line bg-paper/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted xl:inline-block">
            Private
          </span>
        </div>

        <div role="tablist" aria-label="Input method" className="mt-4 grid grid-cols-2 gap-1 rounded-full border border-line/80 bg-paper-dark/60 p-1">
          <button
            type="button"
            role="tab"
            id="tab-message"
            aria-selected={tab === "message"}
            aria-controls="panel-message"
            onClick={() => setTab("message")}
            disabled={loading}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold transition-all ${
              tab === "message" ? "bg-paper-light text-ink shadow-sm" : "text-ink-soft/60 hover:text-ink"
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Paste message
          </button>
          <button
            type="button"
            role="tab"
            id="tab-screenshot"
            aria-selected={tab === "screenshot"}
            aria-controls="panel-screenshot"
            onClick={() => setTab("screenshot")}
            disabled={loading}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold transition-all ${
              tab === "screenshot" ? "bg-paper-light text-ink shadow-sm" : "text-ink-soft/60 hover:text-ink"
            }`}
          >
            <ImageUp className="h-3.5 w-3.5" />
            Screenshot
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {tab === "message" ? (
          <div id="panel-message" role="tabpanel" aria-labelledby="tab-message">
            {notice ? (
              <div className="mb-3 flex items-start justify-between gap-2 rounded-xl border border-teal/20 bg-teal-soft/70 px-3.5 py-2.5 text-[12.5px] font-medium leading-relaxed text-teal">
                <span>{notice}</span>
                <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice" className="mt-0.5 shrink-0">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}

            <div className="relative">
              <label htmlFor="message-input" className="sr-only">
                Paste the suspicious message
              </label>
              <textarea
                ref={textareaRef}
                id="message-input"
                value={message}
                onChange={(event) => handleMessageChange(event.target.value)}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                    event.preventDefault();
                    submit();
                  }
                }}
                disabled={loading}
                maxLength={MAX_CHARS}
                rows={8}
                spellCheck={false}
                placeholder="Paste the SMS, WhatsApp forward, email, or call transcript here…"
                className="thin-scrollbar min-h-[196px] w-full resize-y rounded-2xl border border-line bg-paper/55 px-4 pb-9 pt-4 pr-11 text-[15px] leading-[1.7] text-ink placeholder:text-muted/60 transition-colors focus:border-signal/70 focus:bg-paper-light focus:outline-none disabled:opacity-70"
              />
              {message.length > 0 && !loading ? (
                <button
                  type="button"
                  onClick={() => handleMessageChange("")}
                  aria-label="Clear message"
                  className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full border border-line bg-paper-light text-muted transition-colors hover:border-signal/40 hover:text-signal"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-2 text-[11px] text-muted/65">
                <span className="hidden sm:inline">⌘ / Ctrl + Enter to decode</span>
                <span className="sm:hidden">Tap “Decode” below</span>
              </div>
              <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10.5px] text-muted/55">
                {message.length}/{MAX_CHARS}
              </span>
            </div>

            {trimmed.length > 0 && trimmed.length < 4 ? (
              <p className="mt-2 text-[12px] font-medium text-danger">Paste at least 4 characters so there is something to analyze.</p>
            ) : null}

            <div className="mt-4">
              <p className="text-[11.5px] font-bold text-ink-soft/60">No message handy? Try a sample:</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SAMPLES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={loading}
                    onClick={() => onPickSample(sample.id)}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-line bg-paper-light px-2.5 py-1.5 text-[12px] font-semibold text-ink-soft/80 transition-all hover:-translate-y-0.5 hover:border-ink/30 hover:text-ink disabled:pointer-events-none disabled:opacity-50"
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${TONE_DOT[sample.tone]}`} />
                    {sample.chipLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div id="panel-screenshot" role="tabpanel" aria-labelledby="tab-screenshot">
            <ScreenshotOcr onExtracted={handleExtracted} disabled={loading} />
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="channel-select" className="mb-1.5 block text-[11.5px] font-bold text-ink-soft/65">
              Where did it come from?
            </label>
            <div className="relative">
              <select
                id="channel-select"
                value={channel}
                onChange={(event) => onChannelChange(event.target.value as Channel)}
                disabled={loading}
                className="min-h-11 w-full appearance-none rounded-xl border border-line bg-paper-light px-3.5 pr-9 text-[13.5px] font-semibold text-ink transition-colors focus:border-signal/70 focus:outline-none disabled:opacity-60"
              >
                {CHANNELS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[11.5px] font-bold text-ink-soft/65">Family explanation language</span>
            <div className="grid min-h-11 grid-cols-2 gap-1 rounded-xl border border-line bg-paper-light p-1" role="group" aria-label="Family explanation language">
              {(
                [
                  { id: "en", label: "English" },
                  { id: "hi", label: "हिंदी" },
                ] as { id: Language; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={language === item.id}
                  disabled={loading}
                  onClick={() => onLanguageChange(item.id)}
                  className={`rounded-lg px-2 py-1.5 text-[12.5px] font-bold transition-all ${
                    language === item.id ? "bg-ink text-paper-light shadow-sm" : "text-ink-soft/65 hover:bg-paper-dark/60 hover:text-ink"
                  } ${item.id === "hi" ? "font-hi" : ""}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <details className="group mt-3 rounded-xl border border-line/75 bg-paper/50 px-3.5 py-2.5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12px] font-bold text-ink-soft/70 [&::-webkit-details-marker]:hidden">
            Add context for the agents (optional)
            <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
          </summary>
          <div className="pt-2.5">
            <label htmlFor="context-input" className="sr-only">
              Optional context
            </label>
            <input
              id="context-input"
              type="text"
              value={context}
              onChange={(event) => onContextChange(event.target.value.slice(0, 300))}
              disabled={loading}
              maxLength={300}
              placeholder="e.g. I already shared the OTP, or I haven't clicked anything yet."
              className="min-h-10 w-full rounded-lg border border-line bg-paper-light px-3 text-[12.5px] text-ink placeholder:text-muted/60 focus:border-signal/70 focus:outline-none disabled:opacity-60"
            />
            <p className="mt-1.5 text-[11px] text-muted/70">Used by LLM agents for context; the local fallback always includes “if you already responded” steps.</p>
          </div>
        </details>

        <button
          type="button"
          onClick={submit}
          disabled={!canAnalyze}
          className="btn-primary mt-5 !min-h-[52px] w-full !justify-between !rounded-2xl !px-5 !text-[15px]"
        >
          <span className="inline-flex items-center gap-2">
            {loading ? <LoaderCircle className="h-[18px] w-[18px] animate-spin" /> : <Sparkles className="h-[18px] w-[18px]" />}
            {loading ? "Decoding the message…" : "Decode this message"}
          </span>
          {loading ? (
            <span className="font-mono text-[11px] font-medium text-white/75">4 agents</span>
          ) : (
            <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.4} />
          )}
        </button>

        <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[11.5px] leading-relaxed text-muted/80">
          <LockKeyhole className="mt-0.5 h-3 w-3 shrink-0" />
          Messages are processed in memory and never stored. A decision aid, not a guarantee.
        </p>
      </div>
    </section>
  );
}
