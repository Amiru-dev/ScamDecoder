import type { ZodType } from "zod";
import type { LlmConfig } from "./config";

export type LlmErrorKind = "network" | "http" | "empty" | "parse" | "schema";

export class LlmError extends Error {
  kind: LlmErrorKind;
  status?: number;
  detail?: string;

  constructor(kind: LlmErrorKind, message: string, options?: { status?: number; detail?: string }) {
    super(message);
    this.name = "LlmError";
    this.kind = kind;
    this.status = options?.status;
    this.detail = options?.detail;
  }
}

export interface CallLlmOptions<T> {
  config: LlmConfig;
  system: string;
  user: string;
  schema: ZodType<T>;
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
}

export interface CallLlmResult<T> {
  data: T;
  latencyMs: number;
  raw: string;
}

function extractProviderMessage(body: string): string {
  try {
    const parsed = JSON.parse(body) as { error?: { message?: string } | string; message?: string };
    if (typeof parsed.error === "string") return parsed.error;
    if (parsed.error && typeof parsed.error.message === "string") return parsed.error.message;
    if (typeof parsed.message === "string") return parsed.message;
  } catch {
    // Fall through to raw text.
  }
  return body.replace(/\s+/g, " ").trim().slice(0, 260);
}

export function parseJsonObject(content: string): unknown {
  let text = content.replace(/^\uFEFF/, "").trim();
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();

  try {
    return JSON.parse(text);
  } catch {
    const first = text.indexOf("{");
    const last = text.lastIndexOf("}");
    if (first !== -1 && last > first) {
      const candidate = text.slice(first, last + 1);
      try {
        return JSON.parse(candidate);
      } catch {
        // Report the original parse failure below.
      }
    }
  }
  throw new LlmError("parse", "The model response was not valid JSON.");
}

function schemaIssues(error: { issues?: { path?: PropertyKey[]; message?: string }[] }): string {
  const issues = error.issues ?? [];
  return issues
    .slice(0, 4)
    .map((issue) => `${(issue.path ?? []).map(String).join(".") || "(root)"}: ${issue.message ?? "invalid"}`)
    .join("; ");
}

function safeErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") return "The LLM request timed out.";
    return error.message.slice(0, 220);
  }
  return "Unknown network error.";
}

/**
 * Calls an OpenAI-compatible chat completions endpoint in JSON mode, validates
 * the parsed object with Zod, and returns timing metadata.
 */
export async function callLlmJson<T>(options: CallLlmOptions<T>): Promise<CallLlmResult<T>> {
  const { config, system, user, schema } = options;
  const maxTokens = options.maxTokens ?? 2400;
  const temperature = options.temperature ?? 0.1;
  const timeoutMs = options.timeoutMs ?? 45000;
  const started = performance.now();

  const requestBody = (useJsonMode: boolean, useReasoning: boolean) => ({
    model: config.model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature,
    max_tokens: maxTokens,
    stream: false,
    ...(useJsonMode ? { response_format: { type: "json_object" } } : {}),
    ...(useReasoning && config.reasoningEffort ? { reasoning_effort: config.reasoningEffort } : {}),
  });

  let response: Response | null = null;
  let useJsonMode = true;
  let useReasoning = Boolean(config.reasoningEffort);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody(useJsonMode, useReasoning)),
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
    } catch (error) {
      throw new LlmError("network", `LLM request failed: ${safeErrorMessage(error)}`);
    }

    if (response.ok) break;

    const body = await response.text().catch(() => "");
    const retryableStatus = response.status === 400 || response.status === 422;
    // Some OpenAI-compatible servers reject reasoning_effort; retry without it.
    if (useReasoning && retryableStatus && /reasoning/i.test(body)) {
      useReasoning = false;
      continue;
    }
    // Some OpenAI-compatible servers reject response_format; retry once without it.
    if (useJsonMode && retryableStatus && /response_format|json_object|json mode/i.test(body)) {
      useJsonMode = false;
      continue;
    }
    const providerMessage = extractProviderMessage(body);
    const friendly = response.status === 429
      ? "The LLM provider is rate-limiting requests right now."
      : response.status === 402 || response.status === 403
        ? `The LLM provider rejected the request (HTTP ${response.status}). Check model access or credits.`
        : `The LLM provider returned HTTP ${response.status}.`;
    throw new LlmError("http", `${friendly} ${providerMessage}`.trim(), { status: response.status, detail: providerMessage });
  }

  if (!response || !response.ok) {
    throw new LlmError("http", "The LLM provider did not return a successful response.");
  }

  let envelope: { choices?: { message?: { content?: string | null } }[] };
  try {
    envelope = (await response.json()) as typeof envelope;
  } catch {
    throw new LlmError("parse", "The LLM provider returned an unreadable response envelope.");
  }

  const content = envelope.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new LlmError("empty", "The LLM returned an empty response.");
  }

  const parsed = parseJsonObject(content);
  const validated = schema.safeParse(parsed);
  if (!validated.success) {
    const issues = schemaIssues(validated.error as { issues?: { path?: PropertyKey[]; message?: string }[] });
    throw new LlmError("schema", `The model response did not match the expected JSON shape (${issues}).`, { detail: issues });
  }

  return {
    data: validated.data,
    latencyMs: Math.max(1, Math.round(performance.now() - started)),
    raw: content,
  };
}
