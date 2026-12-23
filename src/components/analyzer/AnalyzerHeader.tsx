import Link from "next/link";
import { ArrowLeft, BookOpen, Cpu, Sparkles } from "lucide-react";
import { Logo } from "@/components/site/Logo";

export interface EngineInfo {
  engine: "hybrid" | "local";
  provider?: string | null;
  model?: string | null;
}

interface AnalyzerHeaderProps {
  engineInfo: EngineInfo | null;
}

export function AnalyzerHeader({ engineInfo }: AnalyzerHeaderProps) {
  const isHybrid = engineInfo?.engine === "hybrid";
  const label = !engineInfo ? "Checking engine…" : isHybrid ? "Multi-agent AI online" : "Local engine ready";
  const title = !engineInfo
    ? "Checking which analysis engine is configured"
    : isHybrid
      ? `${engineInfo.provider ?? "LLM"} · ${engineInfo.model ?? ""} with automatic local fallback`
      : "Built-in TF-IDF classifier, tactic rules, playbook retrieval, and deterministic templates";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-paper/88 backdrop-blur-xl">
      <div className="container-x flex h-[64px] items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Logo />
          <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
          <span className="hidden text-[13px] font-semibold text-ink-soft/60 sm:block">Analyzer</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <span
            title={title}
            className={`inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11.5px] font-bold sm:px-3 ${
              isHybrid
                ? "border-signal/20 bg-signal-soft/70 text-signal-dark"
                : "border-teal/20 bg-teal-soft/70 text-teal"
            }`}
          >
            {isHybrid ? <Sparkles className="h-3.5 w-3.5" /> : <Cpu className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{!engineInfo ? "Checking…" : isHybrid ? "Hybrid AI" : "Local engine"}</span>
          </span>

          <Link
            href="/methodology"
            className="hidden min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-ink-soft/70 transition-colors hover:bg-paper-dark/60 hover:text-ink md:inline-flex"
          >
            <BookOpen className="h-4 w-4" />
            Method
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13px] font-semibold text-ink-soft/70 transition-colors hover:bg-paper-dark/60 hover:text-ink sm:px-3"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to site</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
