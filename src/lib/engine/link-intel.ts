import type { LinkIntel, LinkSignal, RdapInfo, Severity } from "@/lib/types";
import { domainFromUrl } from "./extractors";

const SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "rb.gy", "is.gd", "cutt.ly", "shorturl.at", "tiny.cc",
  "rebrand.ly", "s.id", "bit.do", "ow.ly", "buff.ly", "bl.ink", "lnkd.in", "t.ly", "clck.ru", "shorturl.gg",
]);

const SUSPICIOUS_TLDS = new Set([
  "xyz", "top", "click", "online", "site", "live", "shop", "icu", "buzz", "monster", "rest", "cfd", "sbs",
  "cyou", "bond", "quest", "autos", "boats", "hair", "skin", "makeup", "lol", "tk", "ml", "ga", "cf", "gq",
  "work", "support", "vip", "win", "loan", "date", "review", "country", "stream", "download", "racing",
  "party", "science", "trade", "bid", "cam", "fit", "men", "zip", "mov", "mom", "dad", "prof", "ker",
]);

const SUSPICIOUS_KEYWORDS = new Set([
  "kyc", "verify", "verification", "update", "login", "signin", "secure", "security", "account", "wallet",
  "refund", "reward", "rewards", "claim", "otp", "blocked", "suspend", "suspended", "unlock", "reactivate",
  "recovery", "support", "helpdesk", "billing", "payment", "pay", "clearance", "customs", "parcel", "delivery",
  "redelivery", "track", "tracking", "gift", "prize", "winner", "bonus", "offer", "cashback", "loan", "approve",
  "release", "gasbill", "electricity", "billpay", "bill", "rewardspoints", "safe", "help", "alert", "notice",
]);

const BRANDS: Record<string, string[]> = {
  sbi: ["sbi.co.in", "onlinesbi.sbi", "sbiyono.sbi", "sbicard.com"],
  hdfc: ["hdfcbank.com", "hdfcsec.com", "hdfclife.com", "hdfcergo.com"],
  icici: ["icicibank.com", "icicidirect.com", "icicilombard.com"],
  axis: ["axisbank.com", "axisbank.co.in", "axismaxlife.com"],
  kotak: ["kotak.com", "kotakmahindra.com", "kotaklife.com"],
  paytm: ["paytm.com", "paytmmall.com", "paytmbank.com"],
  phonepe: ["phonepe.com"],
  googlepay: ["pay.google.com", "google.com"],
  amazon: ["amazon.in", "amazon.com", "amazon.co.uk", "amazonpay.in"],
  flipkart: ["flipkart.com"],
  netflix: ["netflix.com"],
  microsoft: ["microsoft.com", "microsoftonline.com", "live.com"],
  apple: ["apple.com", "icloud.com"],
  paypal: ["paypal.com"],
  whatsapp: ["whatsapp.com", "wa.me"],
  facebook: ["facebook.com", "fb.com"],
  instagram: ["instagram.com"],
  telegram: ["telegram.org", "t.me"],
  indiapost: ["indiapost.gov.in"],
  fedex: ["fedex.com"],
  dhl: ["dhl.com"],
  irctc: ["irctc.co.in", "irctc.com"],
  uidai: ["uidai.gov.in"],
  aadhaar: ["uidai.gov.in"],
  incometax: ["incometax.gov.in"],
  rbi: ["rbi.org.in"],
  npci: ["npci.org.in"],
  bhim: ["bhimupi.org.in"],
  bescom: ["bescom.karnataka.gov.in", "bescom.org"],
  airtel: ["airtel.in", "airtel.com"],
  jio: ["jio.com", "jiomart.com"],
  lic: ["licindia.in"],
  myntra: ["myntra.com"],
  swiggy: ["swiggy.com"],
  zomato: ["zomato.com"],
  uber: ["uber.com"],
  ola: ["olacabs.com", "olaelectric.com"],
  linkedin: ["linkedin.com"],
  icloud: ["icloud.com", "apple.com"],
  outlook: ["outlook.com", "live.com", "microsoft.com"],
  office365: ["office.com", "microsoft.com"],
  gst: ["gst.gov.in"],
  epfo: ["epfindia.gov.in"],
};

interface WeightedSignal extends LinkSignal {
  weight: number;
}

function signal(label: string, detail: string, severity: Severity, weight: number): WeightedSignal {
  return { label, detail, severity, weight };
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function isOfficialDomain(host: string, brand: string): boolean {
  const official = BRANDS[brand] ?? [];
  return official.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function isIpHost(host: string): boolean {
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":") || /^0x[0-9a-f]+$/i.test(host);
}

function labelVariants(value: string): string[] {
  return value
    .split(/[.\-_]+/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

function findBrandMentions(host: string): { brand: string; kind: "exact" | "typo" }[] {
  const labels = host.split(".").slice(0, -1);
  const tokens = labels.flatMap(labelVariants);
  const compact = labels.join("");
  const mentions: { brand: string; kind: "exact" | "typo" }[] = [];

  for (const brand of Object.keys(BRANDS)) {
    if (isOfficialDomain(host, brand)) continue;
    const exact = tokens.some((token) => token === brand || token.startsWith(brand)) || (brand.length >= 3 && compact.startsWith(brand));
    if (exact) {
      mentions.push({ brand, kind: "exact" });
      continue;
    }
    if (brand.length >= 5) {
      const typo = tokens.some((token) => token.length >= 4 && Math.abs(token.length - brand.length) <= 1 && levenshtein(token, brand) <= 1);
      if (typo) mentions.push({ brand, kind: "typo" });
    }
  }

  // Keep the most specific mention per brand.
  const deduped = new Map<string, { brand: string; kind: "exact" | "typo" }>();
  for (const mention of mentions) {
    if (!deduped.has(mention.brand) || mention.kind === "exact") deduped.set(mention.brand, mention);
  }
  return Array.from(deduped.values());
}

export interface HeuristicResult {
  domain: string;
  host: string;
  signals: WeightedSignal[];
  riskScore: number;
  verdict: Severity;
}

export function verdictFromRisk(riskScore: number): Severity {
  if (riskScore >= 60) return "high";
  if (riskScore >= 25) return "medium";
  return "low";
}

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function heuristicUrlSignals(url: string): HeuristicResult {
  const signals: WeightedSignal[] = [];
  let parsed: URL;
  try {
    parsed = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : `http://${url}`);
  } catch {
    return { domain: "", host: "", signals: [signal("Malformed link", "This link could not be parsed cleanly.", "medium", 20)], riskScore: 20, verdict: "low" };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  const domain = host.replace(/^www\./, "");
  const withoutWww = domain;
  const labels = withoutWww.split(".");
  const tld = labels[labels.length - 1] ?? "";
  const registrable = labels.slice(-2).join(".");
  const hostWithoutTld = labels.slice(0, -1).join(".");

  if (!domain) {
    return { domain, host, signals: [signal("Malformed link", "This link has no usable domain.", "high", 40)], riskScore: 40, verdict: "medium" };
  }

  if (isIpHost(host)) {
    signals.push(signal("Raw IP address instead of a domain", "Legitimate banks and brands use a named domain, not a bare IP address.", "high", 40));
  }

  if (host.startsWith("xn--") || host.includes(".xn--")) {
    signals.push(signal("Punycode / lookalike characters", "The domain uses encoded international characters that can imitate a familiar brand.", "high", 34));
  }

  if (SHORTENERS.has(registrable) || SHORTENERS.has(host)) {
    signals.push(signal("Link shortener hides the destination", "You cannot see where the link really goes until it is opened. We did not open it.", "medium", 28));
  }

  if (SUSPICIOUS_TLDS.has(tld)) {
    signals.push(signal(`High-risk domain ending .${tld}`, `.${tld} is cheap or free to register and is over-represented in phishing reports.`, "medium", 26));
  }

  const mentions = findBrandMentions(withoutWww);
  for (const mention of mentions) {
    if (mention.kind === "exact") {
      signals.push(signal(`Imitates the brand "${mention.brand}"`, `The domain contains "${mention.brand}" but is not an official ${mention.brand} domain.`, "high", 38));
    } else {
      signals.push(signal(`Misspelled version of "${mention.brand}"`, `The domain looks like a typo of "${mention.brand}" — a common lookalike trick.`, "high", 34));
    }
  }

  const hostTokens = labelVariants(hostWithoutTld);
  const matchedKeywords = hostTokens.filter((token) => SUSPICIOUS_KEYWORDS.has(token));
  const compactKeywords = Array.from(SUSPICIOUS_KEYWORDS).filter(
    (keyword) => keyword.length >= 5 && hostWithoutTld.includes(keyword) && !matchedKeywords.includes(keyword),
  );
  const keywordHits = Array.from(new Set([...matchedKeywords, ...compactKeywords]));
  if (keywordHits.length > 0) {
    signals.push(signal("Domain uses pressure or login words", `The domain contains ${keywordHits.slice(0, 4).map((k) => `"${k}"`).join(", ")} — words commonly used in phishing domains.`, "medium", 14));
  }

  if (parsed.protocol === "http:") {
    signals.push(signal("No HTTPS encryption", "The link uses plain HTTP, so anything you enter can be intercepted or altered.", "medium", 8));
  }

  if (parsed.username || parsed.password || url.includes("@")) {
    signals.push(signal("“@” trick in the link", "Text before the @ symbol can make a link look like a different site. The real destination is after the @.", "high", 32));
  }

  if (parsed.port && !["80", "443", ""].includes(parsed.port)) {
    signals.push(signal("Unusual network port", `The link points to port ${parsed.port}, which normal consumer websites do not use.`, "medium", 12));
  }

  const hyphenCount = (hostWithoutTld.match(/-/g) ?? []).length;
  if (hyphenCount >= 2) {
    signals.push(signal("Domain stuffed with hyphens", "Long, hyphenated domains are often assembled to look official at a glance.", "low", 6));
  }

  if (labels.length >= 4) {
    signals.push(signal("Many subdomains", "A long chain of subdomains can be used to bury the real domain.", "low", 8));
  }

  if (hostWithoutTld.length > 30) {
    signals.push(signal("Unusually long domain name", "Very long hostnames make it harder to spot the real domain.", "low", 6));
  }

  const digitCount = (hostWithoutTld.match(/\d/g) ?? []).length;
  if (digitCount >= 3) {
    signals.push(signal("Numbers mixed into the domain", "Digits in the domain can imitate an official name or version number.", "low", 5));
  }

  const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  if (/(?:login|signin|verify|verification|kyc|update|wallet|account|payment|pay|refund|claim|otp|blocked|unlock|secure)/.test(pathAndQuery)) {
    signals.push(signal("Path asks for login, KYC, or payment", "The URL path points to a login, verification, or payment step — a common phishing pattern.", "medium", 12));
  }
  if (/\.(?:apk|exe|scr|bat|cmd|msi|zip)(?:$|[?#])/.test(pathAndQuery)) {
    signals.push(signal("Downloads an executable file", "The link downloads an app or executable. Never install software from a message link.", "high", 34));
  }

  const rawScore = signals.reduce((sum, item) => sum + item.weight, 0);
  const riskScore = clampScore(rawScore);
  return { domain, host, signals, riskScore, verdict: verdictFromRisk(riskScore) };
}

interface RdapCacheEntry {
  info?: RdapInfo;
  status: LinkIntel["rdapStatus"];
  fetchedAt: number;
}

const rdapCache = new Map<string, RdapCacheEntry>();
const RDAP_TTL_MS = 24 * 60 * 60 * 1000;

function readVcardName(entity: Record<string, unknown>): string | undefined {
  const vcard = entity.vCardArray;
  if (!Array.isArray(vcard) || !Array.isArray(vcard[1])) return undefined;
  for (const entry of vcard[1] as unknown[]) {
    if (Array.isArray(entry) && entry[0] === "fn" && typeof entry[3] === "string" && entry[3].trim()) {
      return entry[3].trim();
    }
  }
  return undefined;
}

function parseRdapDate(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const time = Date.parse(value);
  return Number.isNaN(time) ? undefined : new Date(time).toISOString();
}

export function parseRdapResponse(data: unknown, now: number = Date.now()): RdapInfo | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  const events = Array.isArray(record.events) ? (record.events as Record<string, unknown>[]) : [];
  const entities = Array.isArray(record.entities) ? (record.entities as Record<string, unknown>[]) : [];

  let createdAt: string | undefined;
  let expiresAt: string | undefined;
  for (const event of events) {
    const action = String(event.eventAction ?? "").toLowerCase();
    const date = parseRdapDate(event.eventDate);
    if (!date) continue;
    if (action === "registration" && !createdAt) createdAt = date;
    if (action === "expiration" && !expiresAt) expiresAt = date;
  }

  let registrar: string | undefined;
  for (const entity of entities) {
    const roles = Array.isArray(entity.roles) ? (entity.roles as string[]).map((role) => role.toLowerCase()) : [];
    if (roles.includes("registrar")) {
      registrar = readVcardName(entity) ?? registrar;
    }
  }

  const statuses = Array.isArray(record.status) ? (record.status as unknown[]).filter((s): s is string => typeof s === "string") : [];
  if (!createdAt && !registrar && statuses.length === 0) return null;

  let ageDays: number | undefined;
  if (createdAt) {
    ageDays = Math.max(0, Math.floor((now - Date.parse(createdAt)) / (24 * 60 * 60 * 1000)));
  }

  return { registrar, createdAt, expiresAt, ageDays, statuses };
}

async function lookupRdap(
  domain: string,
  options: { fetchImpl: typeof fetch; timeoutMs: number; now: number; useCache: boolean; lookups: string[] },
): Promise<RdapCacheEntry> {
  const { fetchImpl, timeoutMs, now, useCache, lookups } = options;
  const cached = rdapCache.get(domain);
  if (useCache && cached && Date.now() - cached.fetchedAt < RDAP_TTL_MS) {
    return cached;
  }

  let entry: RdapCacheEntry;
  try {
    lookups.push(domain);
    const response = await fetchImpl(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: {
        Accept: "application/rdap+json, application/json",
        "User-Agent": "ScamDecoder/1.0 (domain registration check; never opens the target link)",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.status === 404) {
      entry = { status: "not_found", fetchedAt: now };
    } else if (!response.ok) {
      entry = { status: "unavailable", fetchedAt: now };
    } else {
      const data: unknown = await response.json();
      const info = parseRdapResponse(data, now);
      entry = info ? { info, status: "ok", fetchedAt: now } : { status: "unavailable", fetchedAt: now };
    }
  } catch {
    entry = { status: "unavailable", fetchedAt: now };
  }

  if (useCache) rdapCache.set(domain, entry);
  return entry;
}

async function lookupSafeBrowsing(
  urls: string[],
  apiKey: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<Map<string, string[]>> {
  const matches = new Map<string, string[]>();
  if (!apiKey || urls.length === 0) return matches;

  try {
    const response = await fetchImpl(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        client: { clientId: "scamdecoder", clientVersion: "1.0.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: urls.map((url) => ({ url })),
        },
      }),
    });
    if (!response.ok) return matches;
    const data = (await response.json()) as {
      matches?: { threatType?: string; threat?: { url?: string }; url?: string }[];
    };
    for (const match of data.matches ?? []) {
      const target = match.threat?.url ?? match.url;
      if (target && typeof match.threatType === "string") {
        matches.set(target, [...(matches.get(target) ?? []), match.threatType]);
      }
    }
  } catch {
    // Safe Browsing is an optional enrichment; never fail the analysis for it.
  }
  return matches;
}

export interface InspectLinksOptions {
  skipNetwork?: boolean;
  safeBrowsingApiKey?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: number;
  useCache?: boolean;
}

export async function inspectLinks(urls: string[], options: InspectLinksOptions = {}): Promise<LinkIntel[]> {
  const uniqueUrls = Array.from(new Set(urls));
  if (uniqueUrls.length === 0) return [];

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 3200;
  const now = options.now ?? Date.now();
  const useCache = options.useCache ?? true;

  const safeBrowsing = options.skipNetwork
    ? new Map<string, string[]>()
    : await lookupSafeBrowsing(uniqueUrls, options.safeBrowsingApiKey ?? "", fetchImpl, timeoutMs);

  const results: LinkIntel[] = [];
  for (const url of uniqueUrls) {
    const heuristic = heuristicUrlSignals(url);
    const signals: WeightedSignal[] = [...heuristic.signals];
    let rdap: RdapInfo | undefined;
    let rdapStatus: LinkIntel["rdapStatus"] = "skipped";

    if (!options.skipNetwork && heuristic.domain && !isIpHost(heuristic.host)) {
      const lookups: string[] = [];
      const entry = await lookupRdap(heuristic.domain, { fetchImpl, timeoutMs, now, useCache, lookups });
      rdapStatus = entry.status;
      rdap = entry.info;

      if (rdapStatus === "ok" && rdap?.ageDays !== undefined) {
        if (rdap.ageDays <= 30) {
          signals.push(signal("Domain is brand new", `Registration records show this domain was created ${rdap.ageDays} day${rdap.ageDays === 1 ? "" : "s"} ago.`, "high", 34));
        } else if (rdap.ageDays <= 90) {
          signals.push(signal("Domain is very new", `Registration records show this domain was created ${rdap.ageDays} days ago.`, "medium", 22));
        } else if (rdap.ageDays <= 365) {
          signals.push(signal("Domain is under a year old", `Registration records show this domain was created ${rdap.ageDays} days ago.`, "low", 8));
        }
      } else if (rdapStatus === "not_found") {
        signals.push(signal("No domain registration record found", "The domain does not appear in public registration records, so it may be unused or fake.", "medium", 10));
      }

      const sbMatches = safeBrowsing.get(url) ?? safeBrowsing.get(url.replace(/^https?:\/\//, "")) ?? [];
      if (sbMatches.length > 0) {
        signals.push(signal("Flagged by Google Safe Browsing", `Google lists this URL for: ${sbMatches.join(", ").replace(/_/g, " ").toLowerCase()}.`, "high", 60));
      }
    }

    const riskScore = clampScore(signals.reduce((sum, item) => sum + item.weight, 0));
    const sorted = signals.map(({ weight: _weight, ...rest }) => rest).sort((a, b) => {
      const rank: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
      return rank[a.severity] - rank[b.severity];
    });
    results.push({
      url,
      domain: heuristic.domain,
      riskScore,
      verdict: verdictFromRisk(riskScore),
      signals: sorted,
      rdap,
      rdapStatus,
      notOpened: true,
    });
  }
  return results;
}

export const linkIntelInternals = { SHORTENERS, SUSPICIOUS_TLDS, SUSPICIOUS_KEYWORDS, BRANDS, domainFromUrl };
