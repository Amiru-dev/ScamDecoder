export interface LlmConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  providerLabel: string;
  /** Optional provider-specific reasoning setting, e.g. "none" or "low". */
  reasoningEffort?: string;
}

export function providerLabelForUrl(baseUrl: string): string {
  try {
    const host = new URL(baseUrl).hostname.toLowerCase();
    if (host.includes("tokenrouter")) return "TokenRouter";
    if (host.includes("openrouter")) return "OpenRouter";
    if (host.includes("openai.com")) return "OpenAI";
    if (host.includes("groq.com")) return "Groq";
    if (host.includes("together")) return "Together";
    if (host.includes("generativelanguage.googleapis.com")) return "Google AI";
    if (host === "localhost" || host === "127.0.0.1" || host === "host.docker.internal") return "local LLM";
    return host;
  } catch {
    return "LLM";
  }
}

/**
 * Returns the LLM configuration when a key + model are configured.
 * Set SCAMDECODER_DISABLE_LLM=1 to force the local engine (useful for
 * deterministic tests and offline evaluation).
 */
export function getLlmConfig(): LlmConfig | null {
  if (process.env.SCAMDECODER_DISABLE_LLM === "1") return null;

  const apiKey = process.env.LLM_API_KEY?.trim();
  const model = process.env.LLM_MODEL?.trim();
  if (!apiKey || !model) return null;

  const baseUrl = (process.env.LLM_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
  return {
    apiKey,
    baseUrl,
    model,
    providerLabel: providerLabelForUrl(baseUrl),
    reasoningEffort: process.env.LLM_REASONING_EFFORT?.trim() || undefined,
  };
}

export function getSafeBrowsingKey(): string | undefined {
  return process.env.SAFE_BROWSING_API_KEY?.trim() || undefined;
}
