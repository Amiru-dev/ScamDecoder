import type { Metadata } from "next";
import { AnalyzerWorkspace } from "@/components/analyzer/AnalyzerWorkspace";

export const metadata: Metadata = {
  title: "Analyzer",
  description:
    "Paste a suspicious SMS, WhatsApp, or email. Four AI agents decode the scam, inspect links without opening them, and give you a calm plan for what to do next.",
};

interface AnalyzePageProps {
  searchParams: Promise<{ sample?: string | string[] }>;
}

export default async function AnalyzePage({ searchParams }: AnalyzePageProps) {
  const params = await searchParams;
  const rawSample = params.sample;
  const initialSampleId = typeof rawSample === "string" ? rawSample : Array.isArray(rawSample) ? rawSample[0] : null;

  return <AnalyzerWorkspace initialSampleId={initialSampleId ?? null} />;
}
