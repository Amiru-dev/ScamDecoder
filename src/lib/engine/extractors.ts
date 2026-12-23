import type { EvidenceBundle } from "@/lib/types";

const TRACKING_PUNCTUATION = /[.,;:!?)\]}>'"]+$/;

export function normalizeDefanged(text: string): string {
  return text
    .replace(/\bhxxp(s?):\/\//gi, "http$1://")
    .replace(/\bhxxp(s?)\[:\]\/\//gi, "http$1://")
    .replace(/\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)/gi, ".")
    .replace(/\[:\]/g, ":")
    .replace(/\[at\]|\(at\)/gi, "@");
}

function trimUrl(value: string): string {
  return value.replace(TRACKING_PUNCTUATION, "");
}

export function extractUrls(message: string): { urls: string[]; defanged: boolean } {
  const normalized = normalizeDefanged(message);
  const defanged = normalized !== message;
  const found: string[] = [];

  const schemeRegex = /\bhttps?:\/\/[^\s<>"'`]+/giu;
  for (const match of normalized.matchAll(schemeRegex)) {
    const url = trimUrl(match[0]);
    if (url.length > 8) found.push(url);
  }

  const wwwRegex = /(?<![@\w.])www\.[^\s<>"'`]+/giu;
  for (const match of normalized.matchAll(wwwRegex)) {
    const url = trimUrl(match[0]);
    if (!found.some((existing) => existing.toLowerCase().includes(url.toLowerCase()))) {
      found.push(`https://${url}`);
    }
  }

  // Bare domains are only extracted when they use a shortener or suspicious TLD,
  // which keeps normal prose from producing false links.
  const bareRegex =
    /(?<![@\w./-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:xyz|top|click|online|site|info|shop|live|icu|link|vip|win|loan|fit|monster|buzz|rest|cfd|sbs|cyou|bond|quest|autos|boats|hair|skin|makeup|lol|tk|ml|ga|cf|gq)(?:\/[^\s<>"'`]*)?/giu;
  for (const match of normalized.matchAll(bareRegex)) {
    const url = trimUrl(match[0]);
    if (!url.includes(".")) continue;
    // Skip if this exact host is already inside a scheme URL we captured.
    const host = url.split("/")[0].toLowerCase();
    if (found.some((existing) => existing.toLowerCase().includes(host))) continue;
    found.push(`http://${url}`);
  }

  const shortenerBareRegex =
    /(?<![@\w./-])(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|is\.gd|shorturl\.at|tiny\.cc|rebrand\.ly|s\.id|ow\.ly|buff\.ly|t\.ly|clck\.ru)\/[^\s<>"'`]*/giu;
  for (const match of normalized.matchAll(shortenerBareRegex)) {
    const url = trimUrl(match[0]);
    const host = url.split("/")[0].toLowerCase();
    if (found.some((existing) => existing.toLowerCase().includes(host))) continue;
    found.push(`https://${url}`);
  }

  const unique = Array.from(new Set(found.map((url) => trimUrl(url)).filter(Boolean)));
  return { urls: unique, defanged };
}

export function domainFromUrl(url: string): string {
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `http://${url}`;
    return new URL(withScheme).hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  } catch {
    return "";
  }
}

export function extractDomains(urls: string[]): string[] {
  const domains = urls.map(domainFromUrl).filter(Boolean);
  return Array.from(new Set(domains));
}

export function extractPhones(message: string): string[] {
  const normalized = normalizeDefanged(message);
  const results: string[] = [];

  const tollFree = /\b1800[\s-]?\d{3,4}[\s-]?\d{3,4}\b/g;
  for (const match of normalized.matchAll(tollFree)) results.push(match[0].trim());

  const intl = /\+\d{1,3}[\s-]?\d{4,5}[\s-]?\d{4,5}\b/g;
  for (const match of normalized.matchAll(intl)) results.push(match[0].trim());

  const local = /(?<![\d+])(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;
  for (const match of normalized.matchAll(local)) {
    const digits = match[0].replace(/\D/g, "");
    if (digits.length >= 10) results.push(match[0].trim());
  }

  return Array.from(new Set(results));
}

export function extractUpiIds(message: string): string[] {
  const regex = /\b[a-zA-Z0-9._-]{2,}@(?:upi|okaxis|okhdfcbank|okicici|oksbi|ybl|paytm|apl|axl|ibl|icici|hdfcbank|sbi)\b/gi;
  return Array.from(new Set(Array.from(message.matchAll(regex), (match) => match[0].toLowerCase())));
}

export function extractEmails(message: string): string[] {
  const regex = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi;
  const emails = Array.from(message.matchAll(regex), (match) => match[0].toLowerCase());
  return Array.from(new Set(emails)).filter((email) => !extractUpiIds(email).length);
}

export function extractAmounts(message: string): string[] {
  const regex = /(?:₹|rs\.?|inr|\$|usd)\s?\d[\d,]*(?:\.\d{1,2})?(?:\s?(?:lakh|lakhs|crore|crores|k|million|billion))?/gi;
  return Array.from(new Set(Array.from(message.matchAll(regex), (match) => match[0].replace(/\s+/g, " ").trim())));
}

export function collectEvidence(message: string): EvidenceBundle {
  const { urls, defanged } = extractUrls(message);
  const letters = message.match(/[a-zA-Z]/g) ?? [];
  const uppercase = message.match(/[A-Z]/g) ?? [];
  const words = message.trim().split(/\s+/).filter(Boolean);

  return {
    urls,
    domains: extractDomains(urls),
    phones: extractPhones(message),
    upiIds: extractUpiIds(message),
    emails: extractEmails(message),
    amounts: extractAmounts(message),
    defangedLinks: defanged,
    stats: {
      chars: message.length,
      words: words.length,
      uppercaseRatio: letters.length > 0 ? Math.round((uppercase.length / letters.length) * 100) / 100 : 0,
      exclamationCount: (message.match(/!/g) ?? []).length,
      digitCount: (message.match(/\d/g) ?? []).length,
    },
  };
}
