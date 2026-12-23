import type { AnalysisResult, AnalyzeInput, StreamEvent } from "@/lib/types";

export class AnalysisRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnalysisRequestError";
  }
}

/**
 * Calls /api/analyze in streaming (NDJSON) mode so the UI can show each agent
 * as it starts and finishes. Falls back cleanly if the server returns plain JSON.
 */
export async function streamAnalysis(
  input: AnalyzeInput & { stream: true },
  onEvent: (event: StreamEvent) => void | Promise<void>,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  let response: Response;
  try {
    response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new AnalysisRequestError("Could not reach the analyzer. Check your connection and try again.");
  }

  if (!response.ok) {
    let message = `The analyzer returned an error (${response.status}). Please try again.`;
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // Keep the status-based message.
    }
    throw new AnalysisRequestError(message);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!response.body || !contentType.includes("ndjson")) {
    const data = (await response.json().catch(() => null)) as AnalysisResult | { error?: string } | null;
    if (data && "verdict" in data) {
      await onEvent({ type: "result", result: data });
      return data;
    }
    throw new AnalysisRequestError((data && "error" in data && data.error) || "Unexpected response from the analyzer.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult: AnalysisResult | null = null;

  const handleLine = async (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    let event: StreamEvent;
    try {
      event = JSON.parse(line) as StreamEvent;
    } catch {
      return;
    }
    if (event.type === "error") {
      throw new AnalysisRequestError(event.message);
    }
    await onEvent(event);
    if (event.type === "result") {
      finalResult = event.result;
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newlineIndex = buffer.indexOf("\n");
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex);
        buffer = buffer.slice(newlineIndex + 1);
        await handleLine(line);
        newlineIndex = buffer.indexOf("\n");
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) await handleLine(buffer);
  } finally {
    reader.releaseLock();
  }

  if (!finalResult) {
    throw new AnalysisRequestError("The analysis ended before a report was produced. Please try again.");
  }
  return finalResult;
}
