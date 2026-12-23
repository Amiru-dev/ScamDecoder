"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { AnalysisRequestError, streamAnalysis } from "@/lib/client/stream";
import {
  addHistoryEntry,
  loadHistory,
  persistHistory,
  removeHistory,
  type HistoryEntry,
} from "@/lib/client/history";
import { createInitialStages, stagesFromResult, type StageState } from "@/lib/client/stages";
import { SAMPLE_MAP } from "@/lib/samples";
import type { AnalysisResult, AnalyzeInput, Channel, Language, StageId, StreamEvent } from "@/lib/types";
import { AnalyzerHeader, type EngineInfo } from "./AnalyzerHeader";
import { EmptyReport } from "./EmptyReport";
import { HistoryList } from "./HistoryList";
import { InputPanel } from "./InputPanel";
import { LoadingReport } from "./LoadingReport";
import { ResultView } from "./ResultView";

interface AnalyzerWorkspaceProps {
  initialSampleId?: string | null;
}

type RunStatus = "idle" | "loading" | "done" | "error";

export function AnalyzerWorkspace({ initialSampleId = null }: AnalyzerWorkspaceProps) {
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState<Channel>("sms");
  const [language, setLanguage] = useState<Language>("en");
  const [context, setContext] = useState("");
  const [status, setStatus] = useState<RunStatus>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stages, setStages] = useState<Record<StageId, StageState>>(createInitialStages);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [engineInfo, setEngineInfo] = useState<EngineInfo | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  // Engine status (hybrid vs local) for the header pill.
  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { engine?: string; provider?: string | null; model?: string | null } | null) => {
        if (!active || !data) return;
        if (data.engine === "hybrid" || data.engine === "local") {
          setEngineInfo({ engine: data.engine, provider: data.provider ?? null, model: data.model ?? null });
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // Load browser-only history after mount.
  useEffect(() => {
    setHistory(loadHistory());
    return () => abortRef.current?.abort();
  }, []);

  const scrollToResultsOnMobile = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 899px)").matches) {
      window.setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 90);
    }
  }, []);

  const runAnalysis = useCallback(
    async (rawInput: AnalyzeInput) => {
      const clean = {
        message: rawInput.message.trim(),
        channel: rawInput.channel ?? "sms",
        language: rawInput.language ?? "en",
        context: (rawInput.context ?? "").trim(),
      } satisfies AnalyzeInput;

      if (clean.message.length < 4) {
        setError("Please paste a message with at least 4 characters so there is something to analyze.");
        setResult(null);
        setStatus("error");
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setError(null);
      setResult(null);
      setStages(createInitialStages());
      setStatus("loading");
      scrollToResultsOnMobile();

      try {
        const response = await streamAnalysis(
          { ...clean, stream: true },
          (event: StreamEvent) => {
            if (event.type === "stage_start") {
              setStages((previous) => ({
                ...previous,
                [event.stage]: {
                  ...previous[event.stage],
                  name: event.name,
                  role: event.role,
                  engine: event.engine,
                  status: "running",
                  durationMs: undefined,
                  summary: undefined,
                },
              }));
            } else if (event.type === "stage_done") {
              setStages((previous) => ({
                ...previous,
                [event.stage]: {
                  id: event.stage,
                  name: event.step.name,
                  role: event.step.role,
                  status: event.step.status === "fallback" ? "fallback" : "done",
                  engine: event.step.engine,
                  durationMs: event.step.durationMs,
                  summary: event.step.summary,
                },
              }));
            }
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        setResult(response);
        setStages(stagesFromResult(response));
        setStatus("done");
        setHistory((previous) => {
          const next = addHistoryEntry(previous, response);
          persistHistory(next);
          return next;
        });
        scrollToResultsOnMobile();
      } catch (caught) {
        if (controller.signal.aborted || (caught instanceof DOMException && caught.name === "AbortError")) return;
        const messageText =
          caught instanceof AnalysisRequestError
            ? caught.message
            : "Something went wrong while decoding this message. Please try again.";
        setError(messageText);
        setStatus("error");
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [scrollToResultsOnMobile],
  );

  // Auto-load and auto-run a sample passed via /analyze?sample=...
  useEffect(() => {
    if (!initialSampleId) return;
    const sample = SAMPLE_MAP[initialSampleId];
    if (!sample) return;

    setMessage(sample.text);
    setChannel(sample.channel);
    setLanguage("en");
    setContext("");

    const timer = window.setTimeout(() => {
      void runAnalysis({ message: sample.text, channel: sample.channel, language: "en", context: "" });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [initialSampleId, runAnalysis]);

  const handleAnalyze = () => {
    void runAnalysis({ message, channel, language, context });
  };

  const handlePickSample = (sampleId: string) => {
    const sample = SAMPLE_MAP[sampleId];
    if (!sample) return;
    setMessage(sample.text);
    setChannel(sample.channel);
    setContext("");
    void runAnalysis({ message: sample.text, channel: sample.channel, language, context: "" });
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    setError(null);
    setStages(createInitialStages());
  };

  const handleNewCheck = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setResult(null);
    setError(null);
    setStatus("idle");
    setStages(createInitialStages());
    setMessage("");
    setContext("");
    window.setTimeout(() => {
      const input = document.getElementById("message-input");
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      input?.focus({ preventScroll: true });
    }, 60);
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessage(entry.result.input.message);
    setChannel(entry.result.input.channel);
    setLanguage(entry.result.input.language);
    setContext(entry.result.input.context);
    setResult(entry.result);
    setStages(stagesFromResult(entry.result));
    setError(null);
    setStatus("done");
    scrollToResultsOnMobile();
  };

  const handleClearHistory = () => {
    setHistory([]);
    removeHistory();
  };

  return (
    <div className="min-h-screen bg-paper">
      <AnalyzerHeader engineInfo={engineInfo} />

      <main className="container-x pb-16 pt-8 lg:pb-20 lg:pt-10">
        <div className="mb-7 flex flex-col gap-4 min-[900px]:flex-row min-[900px]:items-end min-[900px]:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2.5 text-signal">
              <span className="h-px w-7 bg-signal" />
              Analyzer
            </p>
            <h1 className="text-balance mt-3 max-w-[780px] font-display text-[clamp(2.3rem,4.7vw,3.7rem)] leading-[0.98] tracking-[-0.02em] text-ink">
              What does this message <span className="italic text-signal">really</span> want?
            </h1>
          </div>
          <p className="text-pretty max-w-[360px] text-[13.5px] leading-[1.75] text-ink-soft/65 min-[900px]:justify-self-end">
            Paste it or upload a screenshot. Four agents check the wording, the link, and the scam playbook — before you
            tap, pay, or reply.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 min-[900px]:grid-cols-[minmax(320px,0.82fr)_minmax(0,1.38fr)]">
          <div className="no-print min-w-0 space-y-4 min-[900px]:sticky min-[900px]:top-[84px]">
            <InputPanel
              message={message}
              onMessageChange={setMessage}
              channel={channel}
              onChannelChange={setChannel}
              language={language}
              onLanguageChange={setLanguage}
              context={context}
              onContextChange={setContext}
              loading={status === "loading"}
              onAnalyze={handleAnalyze}
              onPickSample={handlePickSample}
            />
            <HistoryList
              items={history}
              activeId={status === "done" && result ? result.id : null}
              disabled={status === "loading"}
              onSelect={handleSelectHistory}
              onClear={handleClearHistory}
            />
          </div>

          <div ref={resultsRef} className="print-full min-w-0 scroll-mt-24">
            {status === "loading" ? (
              <LoadingReport stages={stages} onCancel={handleCancel} />
            ) : status === "error" && error ? (
              <section className="card-surface rounded-[28px] p-7 text-center sm:p-10" role="alert">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-danger-soft text-danger">
                  <AlertCircle className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <h2 className="text-balance mt-5 font-display text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[1.04] tracking-[-0.015em] text-ink">
                  That check didn&apos;t go through.
                </h2>
                <p className="mx-auto mt-3 max-w-[460px] text-[14px] leading-[1.7] text-ink-soft/70">{error}</p>
                <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
                  <button type="button" onClick={handleAnalyze} className="btn-primary">
                    <RotateCcw className="h-4 w-4" />
                    Try again
                  </button>
                  <button type="button" onClick={handleCancel} className="btn-secondary">
                    Back to the preview
                  </button>
                </div>
                <p className="mt-4 text-[12px] text-muted/75">Your message is still in the box on the left, so you won&apos;t lose it.</p>
              </section>
            ) : status === "done" && result ? (
              <ResultView result={result} onNewCheck={handleNewCheck} />
            ) : (
              <EmptyReport />
            )}
          </div>
        </div>

        <p className="mt-8 text-center text-[11.5px] leading-relaxed text-muted/65">
          ScamDecoder is a decision aid, not a guarantee. If money was already sent, contact your bank immediately.
        </p>
      </main>
    </div>
  );
}
